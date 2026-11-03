"""Reconstruct a real 3D mesh locally with the official TripoSR model.

Usage: python scripts/reconstruct-avatar.py TRIPOSR_DIRECTORY MODEL_DIRECTORY INPUT OUTPUT.glb
See docs/avatar-3d.md for setup. All ML dependencies are modeling tools, not app dependencies.
"""
import sys
import types
from pathlib import Path
import numpy as np
import torch
from PIL import Image
from skimage.measure import marching_cubes

repo, model_directory, source, output = sys.argv[1:5]
sys.path.insert(0, str(Path(repo).resolve()))
# Existing references already have alpha. No background-removal model is needed.
sys.modules['rembg'] = types.ModuleType('rembg')
# Use a portable CPU isosurface step instead of compiling a CUDA extension on Windows.
adapter = types.ModuleType('torchmcubes')
def extract(level, threshold):
    vertices, faces, _, _ = marching_cubes(level.detach().float().cpu().numpy(), level=threshold)
    return torch.from_numpy(vertices[:, [2, 1, 0]].copy()), torch.from_numpy(faces.copy()).long()
adapter.marching_cubes = extract
sys.modules['torchmcubes'] = adapter
from tsr.system import TSR
from tsr.utils import resize_foreground

if not torch.cuda.is_available():
    raise RuntimeError('CUDA GPU required for this local modeling command')
model = TSR.from_pretrained(model_directory, config_name='config.yaml', weight_name='model.ckpt')
model.renderer.set_chunk_size(4096)
model.to('cuda')
image = resize_foreground(Image.open(source).convert('RGBA'), .85)
pixels = np.array(image).astype(np.float32)/255
image = Image.fromarray(((pixels[:,:,:3]*pixels[:,:,3:4]+(1-pixels[:,:,3:4])*.5)*255).astype(np.uint8))
with torch.no_grad(), torch.autocast('cuda', dtype=torch.float16):
    code = model([image], device='cuda')
    mesh = model.extract_mesh(code, True, resolution=256)[0]
mesh.export(output)
print('Exported:', output, len(mesh.vertices), 'vertices,', len(mesh.faces), 'triangles')
