"""Fit a reconstructed bust to its exact illustrated reference (offline only).

Usage: python scripts/register-avatar.py raw.glb reference.webp face_landmarker.task output.glb
Preserves the existing volumetric depth and back surface. Fits silhouette and
front-face proportions using local landmarks; exports geometry, not a billboard.
"""
import json
import sys
from pathlib import Path
import numpy as np
import trimesh
import moderngl
import mediapipe as mp
from PIL import Image
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import RBFInterpolator

source, reference, detector_path, output = sys.argv[1:5]
mesh = trimesh.load(source, force='mesh', process=False)
vertices = np.asarray(mesh.vertices)[:, [1, 2, 0]].copy()
low, high = vertices.min(0), vertices.max(0)
vertices -= [(low[0]+high[0])/2, low[1], (low[2]+high[2])/2]
vertices /= high[1]-low[1]
faces = np.asarray(mesh.faces)[:, [0, 2, 1]].astype('u4')
colors = np.asarray(mesh.visual.vertex_colors).astype('f4') / 255

rgba = Image.open(reference).convert('RGBA')
alpha = np.array(rgba)[:, :, 3]
ys, xs = np.where(alpha > 128)
box = (xs.min(), ys.min(), xs.max()+1, ys.max()+1)
crop = rgba.crop(box)
size = 1024
target_width = round(size * crop.width / crop.height)
target = Image.new('RGBA', (size, size), 'white')
target.alpha_composite(crop.resize((target_width, size), Image.Resampling.LANCZOS), ((size-target_width)//2, 0))
target_rgb = np.array(target.convert('RGB'))
target_mask = Image.new('L', (size, size), 0)
target_mask.paste(crop.getchannel('A').resize((target_width, size)), ((size-target_width)//2, 0))
target_mask = np.array(target_mask) > 128

ctx = moderngl.create_context(standalone=True)
program = ctx.program(vertex_shader='''#version 330
in vec3 position; in vec4 color; out vec4 c;
void main(){c=color;gl_Position=vec4(position.x*2.0,position.y*2.0-1.0,-position.z,1.0);}
''', fragment_shader='''#version 330
in vec4 c; out vec4 result; void main(){result=vec4(c.rgb,1.0);}
''')
frame = ctx.simple_framebuffer((size, size), components=4)
def render(points):
    data = np.concatenate([points, colors], axis=1).astype('f4')
    vbo = ctx.buffer(data.tobytes())
    ibo = ctx.buffer(faces.tobytes())
    vao = ctx.vertex_array(program, [(vbo, '3f 4f', 'position', 'color')], ibo)
    frame.use(); frame.clear(1,1,1,0)
    ctx.enable(moderngl.DEPTH_TEST); ctx.disable(moderngl.CULL_FACE)
    vao.render()
    pixels = np.frombuffer(frame.read(components=4,alignment=1),dtype=np.uint8).reshape(size,size,4)[::-1].copy()
    vao.release(); ibo.release(); vbo.release()
    return pixels

def row_bounds(mask):
    valid = np.flatnonzero(mask.any(axis=1))
    left = np.array([np.flatnonzero(mask[row])[0] for row in valid])
    right = np.array([np.flatnonzero(mask[row])[-1] for row in valid])
    return (gaussian_filter1d(np.interp(np.arange(size),valid,left), 3),
            gaussian_filter1d(np.interp(np.arange(size),valid,right), 3))

# Register the whole silhouette first, including the hair, ears and shoulders.
before = render(vertices)
old_left, old_right = row_bounds(before[:,:,3]>128)
new_left, new_right = row_bounds(target_mask)
row = np.clip((1-vertices[:,1])*(size-1),0,size-1)
old_center = np.interp(row,np.arange(size),(old_left+old_right)/2)/size-.5
new_center = np.interp(row,np.arange(size),(new_left+new_right)/2)/size-.5
ratio = np.interp(row,np.arange(size),(new_right-new_left)/np.maximum(old_right-old_left,5))
vertices[:,0] = (vertices[:,0]-old_center)*np.clip(ratio,.65,1.5)+new_center
silhouette_render = render(vertices)

options = mp.tasks.vision.FaceLandmarkerOptions(
    base_options=mp.tasks.BaseOptions(model_asset_path=detector_path),
    min_face_detection_confidence=.2, min_face_presence_confidence=.2)
with mp.tasks.vision.FaceLandmarker.create_from_options(options) as detector:
    def landmarks(pixels):
        result = detector.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(pixels[:,:,:3])))
        if len(result.face_landmarks)!=1:
            raise RuntimeError('Expected exactly one detected illustrated face; do not apply an unverified fit')
        return np.array([[p.x-.5,1-p.y] for p in result.face_landmarks[0]])
    detected = landmarks(silhouette_render)
    desired = landmarks(target_rgb)
    indices = np.unique(np.r_[np.arange(0,468,4),[1,4,33,133,159,145,263,362,386,374,61,291,13,14,152,234,454,70,300,105,334]])
    # Fixed points outside the face keep the hairstyle and chest in place.
    anchors = np.array([[x,y] for y in np.linspace(0,1,14) for x in np.linspace(-.49,.49,14)
                        if y<.30 or y>.89 or abs(x)>.34])
    boundary = np.array([[edge/size-.5,1-y/size] for y in range(15,size-15,30)
                         for edge in [new_left[y],new_right[y]]])
    controls = np.concatenate([detected[indices],anchors,boundary])
    displacement = np.concatenate([desired[indices]-detected[indices],np.zeros_like(anchors),np.zeros_like(boundary)])
    fit = RBFInterpolator(controls,displacement,smoothing=.00015,kernel='thin_plate_spline')
    def ramp(a,b,value):
        t=np.clip((value-a)/(b-a),0,1);return t*t*(3-2*t)
    weight = ramp(-.12,.04,vertices[:,2])*ramp(.28,.38,vertices[:,1])*(1-ramp(.87,.96,vertices[:,1]))
    delta = fit(vertices[:,:2])
    vertices[:,:2] += delta*weight[:,None]
    after = render(vertices)
    measured = landmarks(after)

report = {
    'method':'silhouette and local face-landmark registration; volumetric depth preserved',
    'landmarkCount':len(indices),
    'beforeMeanPixels':float(np.linalg.norm(detected[indices]-desired[indices],axis=1).mean()*size),
    'afterMeanPixels':float(np.linalg.norm(measured[indices]-desired[indices],axis=1).mean()*size),
    'maxDisplacement':float(np.linalg.norm(delta*weight[:,None],axis=1).max()),
    'depthRange':float(np.ptp(vertices[:,2]))
}
if report['afterMeanPixels'] >= report['beforeMeanPixels']:
    raise RuntimeError(f'Registration did not improve facial agreement: {report}')
mesh.vertices = vertices[:,[2,0,1]]
mesh.export(output)
base = Path(output).with_suffix('')
Image.fromarray(before).save(str(base)+'-before.png')
Image.fromarray(after).save(str(base)+'-after.png')
Image.fromarray(target_rgb).save(str(base)+'-reference.png')
Path(str(base)+'.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report),flush=True)
frame.release(); program.release(); ctx.release()
