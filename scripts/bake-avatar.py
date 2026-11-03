"""Bake a continuous appearance atlas on reconstructed geometry (offline only).

Requires numpy, trimesh, xatlas, Pillow and moderngl in the local modeling env.
The original illustration restores frontal facial detail; inferred colors supply
the sides/back. Smooth geometric weights avoid material seams during head turns.
"""
import sys
from pathlib import Path
import numpy as np
import trimesh
import xatlas
import moderngl
from PIL import Image

source, reference, output = sys.argv[1:4]
hand = '--hand' in sys.argv
mesh = trimesh.load(source, force='mesh', process=False)
vertices = np.asarray(mesh.vertices)[:, [1, 2, 0]].copy()
low, high = vertices.min(0), vertices.max(0)
height = high[1] - low[1]
vertices -= [(low[0]+high[0])/2, low[1], (low[2]+high[2])/2]
vertices /= height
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
program = ctx.program(vertex_shader='''#version 330
in vec2 uv; in vec3 position; in vec3 normal; in vec4 color;
out vec3 p; out vec3 n; out vec3 c;
void main(){p=position;n=normal;c=color.rgb;gl_Position=vec4(uv*2.0-1.0,0,1);}
''', fragment_shader='''#version 330
uniform sampler2D reference; uniform vec4 bounds; uniform float modelWidth; uniform bool hand;
in vec3 p; in vec3 n; in vec3 c; out vec4 result;
void main(){
 vec2 photoUV=vec2(mix(bounds.x,bounds.z,p.x/modelWidth+.5),mix(bounds.w,bounds.y,p.y));
 vec4 original=texture(reference,photoUV);
 float front=hand?smoothstep(.2,.85,normalize(n).z):smoothstep(-.02,.06,p.z);
 // Keep photographic detail away from the reconstructed ears and jaw edge.
 // Those surfaces use their own inferred albedo instead of a second painted ear.
 float middle=1.0-smoothstep(.07,.14,abs(p.x+.035));
 float face=smoothstep(.37,.44,p.y)*(1.0-smoothstep(.77,.85,p.y));
 float weight=front*(hand?1.0:middle*face)*smoothstep(.94,.99,original.a);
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
program['bounds']=bounds
program['modelWidth']=(high[0]-low[0])/height
program['hand']=hand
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
vao.release();vbo.release();ibo.release();target.release();texture.release();ctx.release()
