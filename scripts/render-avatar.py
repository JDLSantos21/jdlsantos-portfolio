"""Offline pose inspection of a canonical textured avatar; no browser involved.
Usage: python scripts/render-avatar.py canonical.glb profile.json output-prefix
Writes frontal/left/right renders and rest-position buffers for surface diagnosis.
"""
import sys
import json
from pathlib import Path
import numpy as np
import trimesh
import moderngl
from PIL import Image
from scipy.spatial.transform import Rotation

source, profile_path, output = sys.argv[1:4]
profile=json.loads(Path(profile_path).read_text())
mesh=trimesh.load(source,force='mesh',process=False)
vertices=np.asarray(mesh.vertices).copy()
faces=np.asarray(mesh.faces).astype('u4')
if '--raw' in sys.argv:
    vertices=vertices[:,[1,2,0]]
    faces=faces[:,[0,2,1]].copy()
    low,high=vertices.min(0),vertices.max(0)
    vertices=(vertices-[(low[0]+high[0])/2,low[1],(low[2]+high[2])/2])/(high[1]-low[1])
    colors=np.asarray(mesh.visual.vertex_colors).astype('f4')/255
    uv=np.zeros((len(vertices),2),'f4')
    image=Image.new('RGBA',(1,1),'white')
else:
    colors=np.ones((len(vertices),4),'f4')
    uv=np.asarray(mesh.visual.uv).astype('f4')
    image=mesh.visual.material.baseColorTexture.convert('RGBA')

def ramp(a,b,value):
    t=np.clip((value-a)/(b-a),0,1);return t*t*(3-2*t)
y=vertices[:,1]
head_weight=ramp(*profile['fullHeadBlend'],y)
neck_weight=(1-head_weight)*ramp(*profile['neckBlend'],y)*(1-ramp(*profile['shoulderMask'],np.abs(vertices[:,0])))
neck_pivot=np.array([0,profile['neckPivot'],profile['headDepth']])
head_pivot=np.array([0,profile['headPivot'],profile['headDepth']])

ctx=moderngl.create_context(standalone=True)
program=ctx.program(vertex_shader='''#version 330
in vec3 position; in vec3 rest; in vec2 uv; in vec4 color;
out vec3 p; out vec2 tex; out vec4 c; out vec3 viewPosition;
void main(){p=rest;tex=uv;c=color;viewPosition=position;gl_Position=vec4(position.x/0.56,(position.y-.525)/.525,-position.z,1.0);}
''',fragment_shader='''#version 330
uniform sampler2D albedo; uniform bool textured; uniform bool clay;
in vec3 p; in vec2 tex; in vec4 c; in vec3 viewPosition;
layout(location=0) out vec4 result;
layout(location=1) out vec4 coordinates;
void main(){result=textured?texture(albedo,tex):c;
if(clay){vec3 n=normalize(cross(dFdx(viewPosition),dFdy(viewPosition)));float light=.25+.75*max(0.0,dot(n,normalize(vec3(-.5,1.0,1.0))));result=vec4(vec3(.7)*light,1.0);}
coordinates=vec4(p,1.0);}
''')
texture=ctx.texture(image.size,4,np.flipud(np.array(image)).copy().tobytes())
texture.use(0);program['albedo']=0;program['textured']='--raw' not in sys.argv
program['clay']='--clay' in sys.argv
size=900
rgb=ctx.texture((size,size),4)
coordinates=ctx.texture((size,size),4,dtype='f4')
depth=ctx.depth_renderbuffer((size,size))
frame=ctx.framebuffer(color_attachments=[rgb,coordinates],depth_attachment=depth)
ibo=ctx.buffer(faces.tobytes())
poses=[('front',0,0),('left',-.45,-.10),('right',.45,-.10)]
if '--diagnostic' in sys.argv:
    poses += [('up',0,-.24),('down',0,.24),('profile',-np.pi/2,0),('back',np.pi,0)]
if '--beard-diagnostic' in sys.argv:
    poses += [('underside',0,-.60)]
for name,yaw,pitch in poses:
    rotation=Rotation.from_euler('YXZ',[yaw,pitch,-yaw*.045 if name not in ['profile','back'] else 0])
    neck_rotation=Rotation.from_rotvec(rotation.as_rotvec()*.35)
    head_rotation=Rotation.from_rotvec(rotation.as_rotvec()*.65)
    neck=neck_rotation.apply(vertices-neck_pivot)+neck_pivot
    head=neck_rotation.apply(head_rotation.apply(vertices-head_pivot)+head_pivot-neck_pivot)+neck_pivot
    posed=vertices*(1-head_weight-neck_weight)[:,None]+neck*neck_weight[:,None]+head*head_weight[:,None]
    if name in ['profile','back']:
        posed=rotation.apply(vertices-[0,.5,0])+[0,.5,0]
    data=np.concatenate([posed,vertices,uv,colors],axis=1).astype('f4')
    vbo=ctx.buffer(data.tobytes())
    vao=ctx.vertex_array(program,[(vbo,'3f 3f 2f 4f','position','rest','uv','color')],ibo)
    frame.use();frame.clear(.18,.23,.35,0)
    ctx.enable(moderngl.DEPTH_TEST);ctx.disable(moderngl.CULL_FACE)
    vao.render()
    pixels=np.frombuffer(frame.read(attachment=0,components=4,alignment=1),dtype='u1').reshape(size,size,4)[::-1].copy()
    points=np.frombuffer(frame.read(attachment=1,components=4,dtype='f4'),dtype='f4').reshape(size,size,4)[::-1].copy()
    Image.fromarray(pixels).save(output+'-'+name+'.png')
    np.save(output+'-'+name+'.npy',points)
    vao.release();vbo.release()
ibo.release();frame.release();rgb.release();coordinates.release();depth.release();texture.release();program.release();ctx.release()
print('Rendered:',output)
