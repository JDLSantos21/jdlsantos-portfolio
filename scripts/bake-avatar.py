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
program = ctx.program(vertex_shader='''#version 330
in vec2 uv; in vec3 position; in vec3 normal; in vec4 color;
out vec3 p; out vec3 n; out vec3 c;
void main(){p=position;n=normal;c=color.rgb;gl_Position=vec4(uv*2.0-1.0,0,1);}
''', fragment_shader='''#version 330
uniform sampler2D reference; uniform sampler2D frontDepth; uniform vec4 bounds; uniform float modelWidth; uniform bool hand; uniform vec3 upperFaceWarp; uniform bool registeredReference;
in vec3 p; in vec3 n; in vec3 c; out vec4 result;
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
 result=vec4(mix(c,original.rgb,weight),1.0);
}
''')
data = np.concatenate([uv, vertices[mapping], normals[mapping], colors[mapping]], axis=1).astype('f4')
vbo = ctx.buffer(data.tobytes())
ibo = ctx.buffer(indices.astype('u4').tobytes())
vao = ctx.vertex_array(program, [(vbo, '2f 3f 3f 4f', 'uv','position','normal','color')], ibo)
texture = ctx.texture((photo.shape[1],photo.shape[0]),4,photo.tobytes())
texture.use(0)
program['reference']=0
program['frontDepth']=1
program['bounds']=bounds
program['modelWidth']=model_width
program['hand']=hand
program['upperFaceWarp']=profile.get('upperFaceProjection', [0.0, .70, .08])
program['registeredReference']=profile.get('appearance') == 'registered-reference'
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
depth_vao.release();depth_vbo.release();depth_ibo.release();depth_frame.release();depth_texture.release();depth_buffer.release();depth_program.release();ctx.release()
