"""Bake a continuous appearance atlas on reconstructed geometry (offline only).

Requires numpy, trimesh, xatlas, Pillow and moderngl in the local modeling env.
The original illustration restores frontal facial detail; inferred colors supply
the sides/back. Smooth geometric weights avoid material seams during head turns.
"""
import sys
import json
from pathlib import Path
import numpy as np
import trimesh
import xatlas
import moderngl
from PIL import Image

source, reference, output = sys.argv[1:4]
hand = '--hand' in sys.argv
profile = json.loads(Path(sys.argv[sys.argv.index('--profile')+1]).read_text()) if '--profile' in sys.argv else {}
mesh = trimesh.load(source, force='mesh', process=False)
vertices = np.asarray(mesh.vertices)[:, [1, 2, 0]].copy()
low, high = vertices.min(0), vertices.max(0)
height = high[1] - low[1]
vertices -= [(low[0]+high[0])/2, low[1], (low[2]+high[2])/2]
vertices /= height
def ramp(a, b, value):
    t = np.clip((value-a)/(b-a), 0, 1)
    return t*t*(3-2*t)

# Single-view reconstruction over-projects the pinnae. Sculpt only the outer
# ear shells with continuous spatial falloff; preserve the face and skull.
if '--refine-ears' in sys.argv:
    original = vertices.copy()
    x, y, z = original.T
    weight = ramp(.205, .245, np.abs(x))
    weight *= ramp(.45, .52, y)*(1-ramp(.68, .74, y))
    weight *= ramp(-.22, -.15, z)*(1-ramp(-.01, .07, z))
    vertices[:, 0] -= np.sign(x)*(np.abs(x)-.205)*.55*weight
    vertices[:, 1] -= (y-.595)*.25*weight
    vertices[:, 2] -= (z+.08)*.15*weight
    print('Refined ear shells:', int((weight>.01).sum()), 'vertices', flush=True)
# Match the upper-face surface on both sides before assigning appearance. The
# reflection is local and softly blended, leaving the hair, ears and torso alone.
if '--balance-eyes' in sys.argv:
    from scipy.spatial import cKDTree
    reflected = vertices.copy()
    reflected[:, 0] *= -1
    distance, counterpart = cKDTree(vertices).query(reflected)
    paired = vertices[counterpart].copy()
    paired[:, 0] *= -1
    weight = ramp(.56,.62,vertices[:,1])*(1-ramp(.78,.84,vertices[:,1]))
    weight *= (1-ramp(.14,.20,np.abs(vertices[:,0])))*ramp(-.01,.05,vertices[:,2])
    weight *= 1-ramp(.025,.05,distance)
    vertices += (paired-vertices)*(.5*weight[:,None])

if profile.get('repairHiddenSurfaces') or profile.get('shapeRepair'):
    from scipy.sparse import coo_matrix
    edges = np.asarray(mesh.edges_unique)
    row = np.r_[edges[:,0], edges[:,1]]
    col = np.r_[edges[:,1], edges[:,0]]
    degree = np.bincount(row, minlength=len(vertices))
    laplace = coo_matrix((1.0/degree[row],(row,col)),shape=(len(vertices),len(vertices))).tocsr()

if profile.get('repairHiddenSurfaces'):
    # Smooth the small inferred collar protrusions behind the neck. The approved
    # front face lies outside these volumes. Temple smoothing changes depth only.
    original = vertices.copy()
    neck_distance = np.linalg.norm((np.c_[np.abs(vertices[:,0]),vertices[:,1:]]-[.155,.40,.015])/[.055,.05,.07],axis=1)
    neck_mask = 1-ramp(.45,1.0,neck_distance)
    temple_distance = np.linalg.norm((np.c_[np.abs(vertices[:,0]),vertices[:,1:]]-[.18,.65,.075])/[.04,.16,.085],axis=1)
    temple_mask = (1-ramp(.45,1.0,temple_distance))*.65
    axes = np.c_[neck_mask,neck_mask,np.maximum(neck_mask,temple_mask)]
    for _ in range(16):
        for strength in [.5,-.53]:
            vertices += strength*axes*(laplace@vertices-vertices)
    print('Hidden surface smoothing max displacement:',float(np.linalg.norm(vertices-original,axis=1).max()),flush=True)

# Preserve the registered side appearance on its original surface coordinates
# while sculpting the underlying anatomy; it must not slide over the new shape.
appearance_vertices = vertices.copy()
shape = profile.get('shapeRepair')
if shape:
    original = vertices.copy()
    x,y,z = original.T
    # Fair the existing underside rather than fitting a second chin surface.
    # Continuous three-axis relaxation rounds the planar inferred jaw ledge;
    # the illustrated mouth, eyes and outer facial features are outside the mask.
    jaw = ramp(.29,.34,y)*(1-ramp(.405,.49,y))
    jaw *= ramp(.005,.055,z)*(1-ramp(.30,.36,z))
    jaw *= 1-ramp(.18,.235,np.abs(x))
    for _ in range(shape['jawSmoothingIterations']):
        vertices += .4*jaw[:,None]*(laplace@vertices-vertices)

    # An elliptical posterior neck profile joins the skull to the upper back;
    # retain the front neck and the width of the shoulders.
    lower = shape['neckBack']+(shape['bodyBack']-shape['neckBack'])*(1-ramp(.20,.38,y))
    upper = shape['neckBack']+(shape['skullBack']-shape['neckBack'])*ramp(.40,.57,y)
    back = np.where(y<.40,lower,upper)+.055*(x/.20)**2
    excess = np.maximum(back-z,0)
    nape = ramp(.17,.24,y)*(1-ramp(.54,.60,y))*(1-ramp(.12,.24,np.abs(x)))
    nape *= 1-ramp(-.02,.04,z)
    vertices[:,2] += excess*ramp(0,.035,excess)*nape

    # Fair the cap transition without moving the front neck or shoulders.
    nape_smoothing=nape*ramp(0,.035,excess)
    for _ in range(60):
        vertices += .35*nape_smoothing[:,None]*(laplace@vertices-vertices)
    metrics={'jawVertices':int((jaw>.1).sum()),'napeVertices':int((nape>.1).sum()),
             'maxJawShift':float(np.abs(vertices[:,1]-original[:,1]).max()),
             'maxNapeShift':float(np.abs(vertices[:,2]-original[:,2]).max())}
    Path(str(Path(output).with_suffix(''))+'-shape.json').write_text(json.dumps(metrics,indent=2)+'\n')
    print('Anatomy sculpt:',json.dumps(metrics),flush=True)
faces = np.asarray(mesh.faces)[:, [0, 2, 1]].copy()
colors = np.asarray(mesh.visual.vertex_colors).astype('f4') / 255
normalized = trimesh.Trimesh(vertices=vertices, faces=faces, process=False)
normals = np.asarray(normalized.vertex_normals).astype('f4')
print('Unwrapping', len(faces), 'triangles...', flush=True)
atlas = xatlas.Atlas()
atlas.add_mesh(vertices.astype('f4'), faces.astype('u4'))
packing = xatlas.PackOptions()
packing.resolution = 2048
packing.padding = 6
atlas.generate(pack_options=packing)
mapping, indices, uv = atlas[0]

photo = np.array(Image.open(reference).convert('RGBA'))
ys, xs = np.where(photo[:, :, 3] > 128)
bounds = (xs.min()/photo.shape[1], ys.min()/photo.shape[0], xs.max()/photo.shape[1], ys.max()/photo.shape[0])
side_profile = profile.get('sideReference') if profile.get('repairHiddenSurfaces') else None
def side_pose(points, reference_profile=None):
    from scipy.spatial.transform import Rotation
    reference_profile = reference_profile or side_profile
    rotation = Rotation.from_euler('YXZ',reference_profile['poseYXZ'])
    nr = Rotation.from_rotvec(rotation.as_rotvec()*.35)
    hr = Rotation.from_rotvec(rotation.as_rotvec()*.65)
    npivot = np.array([0,profile['neckPivot'],profile['headDepth']])
    hpivot = np.array([0,profile['headPivot'],profile['headDepth']])
    face = ramp(*profile['fullHeadBlend'],points[:,1])
    neck = (1-face)*ramp(*profile['neckBlend'],points[:,1])*(1-ramp(*profile['shoulderMask'],np.abs(points[:,0])))
    n = nr.apply(points-npivot)+npivot
    h = nr.apply(hr.apply(points-hpivot)+hpivot-npivot)+npivot
    return points*(1-face-neck)[:,None]+n*neck[:,None]+h*face[:,None]
repair_positions = np.zeros_like(vertices)
if side_profile:
    mirrored = appearance_vertices.copy(); mirrored[:,0] = np.abs(mirrored[:,0])
    repair_positions = side_pose(mirrored)
beard_profile=profile.get('beardReference')
beard_positions=side_pose(vertices,beard_profile) if beard_profile else np.zeros_like(vertices)
ctx = moderngl.create_context(standalone=True)
# A front-depth prepass prevents painting the beard/face a second time on
# occluded neck, ear or back-of-head surfaces that appear during a turn.
model_width = (vertices[:,0].max()-vertices[:,0].min())
depth_program = ctx.program(vertex_shader='''#version 330
in vec3 position; uniform float modelWidth; out float z;
void main(){z=position.z;gl_Position=vec4(position.x/modelWidth*2.0,position.y*2.0-1.0,-position.z,1.0);}
''', fragment_shader='''#version 330
in float z; out float result; void main(){result=z;}
''')
depth_texture = ctx.texture((2048,2048),1,dtype='f4')
depth_buffer = ctx.depth_renderbuffer((2048,2048))
depth_frame = ctx.framebuffer(color_attachments=[depth_texture],depth_attachment=depth_buffer)
depth_vbo = ctx.buffer(vertices.astype('f4').tobytes())
depth_ibo = ctx.buffer(faces.astype('u4').tobytes())
depth_vao = ctx.vertex_array(depth_program,[(depth_vbo,'3f','position')],depth_ibo)
depth_program['modelWidth']=model_width
depth_frame.use(); depth_frame.clear(-1,0,0,0)
ctx.enable(moderngl.DEPTH_TEST); ctx.disable(moderngl.CULL_FACE)
depth_vao.render()
depth_texture.use(1)
projection_depth_program=ctx.program(vertex_shader="""#version 330
in vec3 position; uniform vec2 framing; out float z;
void main(){z=position.z;gl_Position=vec4(position.x/framing.x,position.y/framing.y*2.0-1.0,-position.z,1.0);}
""",fragment_shader="""#version 330
in float z; out float result; void main(){result=z;}
""")
projection_resources=[]
def project_depth(points, reference_profile, slot):
    if not reference_profile:
        depth_texture.use(slot)
        return
    projection_texture=ctx.texture((2048,2048),1,dtype='f4')
    projection_buffer=ctx.depth_renderbuffer((2048,2048))
    projection_frame=ctx.framebuffer(color_attachments=[projection_texture],depth_attachment=projection_buffer)
    projection_vbo=ctx.buffer(points.astype('f4').tobytes())
    projection_vao=ctx.vertex_array(projection_depth_program,[(projection_vbo,'3f','position')],depth_ibo)
    projection_depth_program['framing']=(reference_profile['halfWidth'],reference_profile['height'])
    projection_frame.use();projection_frame.clear(-1,0,0,0);projection_vao.render()
    projection_texture.use(slot)
    projection_resources.extend([projection_vao,projection_vbo,projection_frame,projection_texture,projection_buffer])
project_depth(side_pose(appearance_vertices) if side_profile else None,side_profile,3)
project_depth(beard_positions,beard_profile,5)
program = ctx.program(vertex_shader='''#version 330
in vec2 uv; in vec3 position; in vec3 normal; in vec4 color; in vec3 repairPosition; in vec3 referencePosition; in vec3 beardProjection;
out vec3 p; out vec3 n; out vec3 c; out vec3 sidePosition; out vec3 region; out vec3 beardPosition;
void main(){p=position;n=normal;c=color.rgb;sidePosition=repairPosition;region=referencePosition;beardPosition=beardProjection;gl_Position=vec4(uv*2.0-1.0,0,1);}
''', fragment_shader='''#version 330
uniform sampler2D reference; uniform sampler2D frontDepth; uniform vec4 bounds; uniform float modelWidth; uniform bool hand; uniform vec3 upperFaceWarp; uniform bool registeredReference;
uniform bool repairHiddenSurfaces; uniform bool repairBeard; uniform sampler2D beardReference; uniform sampler2D beardDepth; uniform vec2 beardFraming;
uniform sampler2D sideReference; uniform sampler2D sideDepth; uniform vec2 sideFraming; uniform vec3 sideColorGain;
in vec3 p; in vec3 n; in vec3 c; in vec3 sidePosition; in vec3 region; in vec3 beardPosition; out vec4 result;
void main(){
 // Register illustrated eyes and eyebrows to the reconstructed eye sockets.
 // A local smooth correction leaves the nose, mouth and silhouette unchanged.
 float sourceY=p.y+upperFaceWarp.x*exp(-pow((p.y-upperFaceWarp.y)/upperFaceWarp.z,2.0));
 vec2 photoUV=vec2(mix(bounds.x,bounds.z,p.x/modelWidth+.5),mix(bounds.w,bounds.y,sourceY));
 vec4 original=texture(reference,photoUV);
 float front=hand?smoothstep(.2,.85,normalize(n).z):smoothstep(-.02,.06,p.z);
 // Keep photographic detail away from the reconstructed ears and jaw edge.
 // Those surfaces use their own inferred albedo instead of a second painted ear.
 float middle=1.0-smoothstep(.13,.18,abs(p.x));
 float face=smoothstep(.37,.44,p.y)*(1.0-smoothstep(.75,.80,p.y));
 float weight=front*(hand?1.0:middle*face)*smoothstep(.94,.99,original.a);
 // Registered geometry shares the reference's frontal coordinates. Preserve the
 // whole illustrated front instead of mixing mismatched inferred facial detail.
 if(registeredReference){
  float depth=texture(frontDepth,vec2(p.x/modelWidth+.5,p.y)).r;
  float visible=step(-.9,depth)*(1.0-smoothstep(.003,.012,depth-p.z));
  weight=visible*smoothstep(-.1,.35,normalize(n).z)*smoothstep(.94,.99,original.a);
 }
 vec3 surface=mix(c,original.rgb,weight);
 if(repairHiddenSurfaces){
  // Project a repaired, registered turn only onto the faulty temple/jaw/nape
  // regions. The frontal identity, eyes, nose, mouth and silhouette stay intact.
  vec2 sideUV=vec2(sidePosition.x/(sideFraming.x*2.0)+.5,sidePosition.y/sideFraming.y);
  vec4 repair=texture(sideReference,vec2(sideUV.x,1.0-sideUV.y));
  float depth=texture(sideDepth,sideUV).r;
  float visible=step(-.9,depth)*(1.0-smoothstep(.005,.020,depth-sidePosition.z));
  float side=smoothstep(.135,.175,abs(region.x))*(1.0-smoothstep(.20,.23,abs(region.x)));
  side*=smoothstep(-.075,-.025,region.z)*(1.0-smoothstep(.16,.22,region.z));
  side*=smoothstep(.43,.48,region.y)*(1.0-smoothstep(.78,.83,region.y));
  float brow=(1.0-smoothstep(.16,.18,abs(region.x)))*smoothstep(.08,.13,region.z);
  brow*=smoothstep(.65,.68,region.y)*(1.0-smoothstep(.72,.75,region.y));
  side*=1.0-brow;
  vec3 symmetric=vec3(abs(region.x),region.yz);
  float neck=1.0-smoothstep(.5,1.0,length((symmetric-vec3(.155,.405,.020))/vec3(.065,.060,.105)));
  float jaw=1.0-smoothstep(.5,1.0,length((symmetric-vec3(.13,.405,.16))/vec3(.075,.055,.095)));
  float mask=max(side,max(neck,jaw))*visible*smoothstep(.92,.99,repair.a);
  surface=mix(surface,repair.rgb*sideColorGain,mask);
 }
 if(repairBeard){
  // The upward reference exposes the unpainted jaw underside. The visibility
  // check and feathered anatomical mask leave the frontal beard and neck alone.
  vec2 beardUV=vec2(beardPosition.x/(beardFraming.x*2.0)+.5,beardPosition.y/beardFraming.y);
  vec4 repair=texture(beardReference,vec2(beardUV.x,1.0-beardUV.y));
  float depth=texture(beardDepth,beardUV).r;
  float visible=step(-.9,depth)*(1.0-smoothstep(.004,.016,depth-beardPosition.z));
  float underside=smoothstep(-.08,.28,-normalize(n).y);
  float area=smoothstep(.335,.36,p.y)*(1.0-smoothstep(.48,.53,p.y));
  area*=smoothstep(.005,.045,p.z)*(1.0-smoothstep(.27,.32,p.z))*(1.0-smoothstep(.18,.21,abs(p.x)));
  float hair=1.0-smoothstep(.34,.54,dot(repair.rgb,vec3(.2126,.7152,.0722)));
  float mask=underside*area*visible*hair*smoothstep(.92,.99,repair.a);
  surface=mix(surface,repair.rgb,mask);
 }
 result=vec4(surface,1.0);
}
''')
data = np.concatenate([uv, vertices[mapping], normals[mapping], colors[mapping],repair_positions[mapping],appearance_vertices[mapping],beard_positions[mapping]], axis=1).astype('f4')
vbo = ctx.buffer(data.tobytes())
ibo = ctx.buffer(indices.astype('u4').tobytes())
vao = ctx.vertex_array(program, [(vbo, '2f 3f 3f 4f 3f 3f 3f', 'uv','position','normal','color','repairPosition','referencePosition','beardProjection')], ibo)
texture = ctx.texture((photo.shape[1],photo.shape[0]),4,photo.tobytes())
texture.use(0)
if side_profile:
    side_image = Image.open(side_profile['file']).convert('RGBA')
    side_texture = ctx.texture(side_image.size,4,side_image.tobytes())
    side_texture.use(2)
else:
    texture.use(2)
if beard_profile:
    beard_image=Image.open(beard_profile['file']).convert('RGBA')
    beard_texture=ctx.texture(beard_image.size,4,beard_image.tobytes());beard_texture.use(4)
else:
    texture.use(4)
program['repairBeard']=bool(beard_profile)
program['beardReference']=4;program['beardDepth']=5
program['beardFraming']=(beard_profile['halfWidth'],beard_profile['height']) if beard_profile else (.56,1.05)
program['reference']=0
program['frontDepth']=1
program['bounds']=bounds
program['modelWidth']=model_width
program['hand']=hand
program['upperFaceWarp']=profile.get('upperFaceProjection', [0.0, .70, .08])
program['registeredReference']=profile.get('appearance') == 'registered-reference'
program['repairHiddenSurfaces']=bool(side_profile)
program['sideReference']=2;program['sideDepth']=3
program['sideFraming']=(side_profile['halfWidth'],side_profile['height']) if side_profile else (.56,1.05)
program['sideColorGain']=side_profile['colorGain'] if side_profile else (1,1,1)
target = ctx.simple_framebuffer((2048,2048), components=4)
target.use(); target.clear(0,0,0,0)
ctx.disable(moderngl.DEPTH_TEST | moderngl.CULL_FACE)
vao.render()
pixels = np.frombuffer(target.read(components=4,alignment=1),dtype=np.uint8).reshape(2048,2048,4).copy()
# Fill atlas gutters with the nearest chart color to prevent minification seams.
from scipy.ndimage import distance_transform_edt
empty = pixels[:,:,3] == 0
nearest = distance_transform_edt(empty, return_distances=False, return_indices=True)
pixels[empty] = pixels[nearest[0][empty], nearest[1][empty]]
image = Image.fromarray(np.flipud(pixels).copy())
material = trimesh.visual.material.PBRMaterial(baseColorTexture=image, metallicFactor=0, roughnessFactor=.9)
visual = trimesh.visual.texture.TextureVisuals(uv=uv,material=material)
baked = trimesh.Trimesh(vertices=vertices[mapping],faces=indices,vertex_normals=normals[mapping],visual=visual,process=False)
baked.export(output)
image.save(str(Path(output).with_suffix('.png')))
print('Baked textured GLB:',output,flush=True)
vao.release();vbo.release();ibo.release();target.release();texture.release()
if beard_profile: beard_texture.release()
if side_profile: side_texture.release()
for resource in projection_resources: resource.release()
projection_depth_program.release()
depth_vao.release();depth_vbo.release();depth_ibo.release();depth_frame.release();depth_texture.release();depth_buffer.release();depth_program.release();ctx.release()
