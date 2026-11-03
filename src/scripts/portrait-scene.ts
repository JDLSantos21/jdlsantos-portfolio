import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { getHeadTarget, dampingAlpha } from '@/lib/portrait';

export interface PortraitScene {
  point(x: number, y: number): void;
  reset(): void;
  setVisible(visible: boolean): void;
  setReducedMotion(reduced: boolean): void;
  dispose(): void;
}

function disposeObject(root: THREE.Object3D) {
  const textures = new Set<THREE.Texture>();
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
    }
    if (object instanceof THREE.SkinnedMesh) object.skeleton.dispose();
  });
  textures.forEach(texture => { texture.dispose(); const image = texture.source.data; if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close(); });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

/** Real glTF geometry, GPU skinning and continuous quaternion rotation. */
export async function createPortraitScene(stage: HTMLElement, signal: AbortSignal): Promise<PortraitScene> {
  const canvas = stage.querySelector<HTMLCanvasElement>('canvas')!;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setClearColor(0x000000, 0);
  if (import.meta.env.DEV) {
    const gl = renderer.getContext();
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    if (debug) stage.dataset.gpu = String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  }
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-.6, .6, .62, -.62, .1, 10);
  camera.position.set(0, .62, 3);
  camera.lookAt(0, .62, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8b8f9c, 1));
  const key = new THREE.DirectionalLight(0xfff2e7, 2);
  key.position.set(-2, 3, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdce6ff, .45);
  fill.position.set(2, 1, 2);
  scene.add(fill);

  let model: THREE.Group | undefined;
  try {
    const response = await fetch('/assets/models/jose-avatar.glb', { signal });
    if (!response.ok) throw new Error('Avatar model unavailable');
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.parseAsync(await response.arrayBuffer(), '/assets/models/');
    model = gltf.scene;
    model.scale.setScalar(1.18);
    model.position.y = -.12;
    if (signal.aborted) throw new DOMException('Navigation interrupted', 'AbortError');
    scene.add(model);
    model.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      const convert = (source: THREE.Material) => {
        const surface = source as THREE.MeshStandardMaterial;
        const material = new THREE.MeshLambertMaterial({ map: surface.map, color: surface.color, side: source.side });
        source.dispose();
        return material;
      };
      object.material = Array.isArray(object.material) ? object.material.map(convert) : convert(object.material);
    });
    await renderer.compileAsync(scene, camera);
    model.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        if (material instanceof THREE.MeshLambertMaterial && material.map) renderer.initTexture(material.map);
      }
    });
    if (signal.aborted) throw new DOMException('Navigation interrupted', 'AbortError');
  } catch (error) {
    if (model) disposeObject(model);
    renderer.dispose();
    throw error;
  }

  const head = model.getObjectByName('Head')!;
  if (!head) { disposeObject(model); renderer.dispose(); throw new Error('Head rig missing'); }
  const target = new THREE.Quaternion();
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const headRest = head.quaternion.clone();
  let yaw = 0, pitch = 0;
  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, disposed = false, contextLost = false;
  let frame = 0, previousTime = 0;
  const frameTimes: number[] = [];
  let bounds = stage.getBoundingClientRect();
  let pointer: { x: number; y: number } | undefined;

  function resize() {
    bounds = stage.getBoundingClientRect();
    const aspect = bounds.width / Math.max(1, bounds.height);
    camera.left = -.62 * aspect;
    camera.right = .62 * aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(Math.max(1, bounds.width), Math.max(1, bounds.height), false);
    if (pointer) updateTarget(pointer.x, pointer.y);
    wake();
  }
  function updateTarget(x: number, y: number) {
    pointer = { x, y };
    const angles = getHeadTarget(x, y, bounds);
    yaw = reduced ? 0 : angles.yaw;
    pitch = reduced ? 0 : angles.pitch;
  }
  function draw(time: number) {
    frame = 0;
    if (disposed || contextLost || !visible || document.hidden) { previousTime = 0; return; }
    const interval = previousTime ? time - previousTime : 0;
    const delta = interval ? Math.min(interval / 1000, .05) : 1 / 60;
    previousTime = time;
    euler.set(pitch, yaw, -yaw * .045, 'YXZ');
    target.setFromEuler(euler).premultiply(headRest);
    if (reduced) head.quaternion.copy(target);
    else head.quaternion.slerp(target, dampingAlpha(delta));
    renderer.render(scene, camera);
    stage.dataset.renderer = 'webgl';
    if (import.meta.env.DEV) {
      if (interval > 0) { frameTimes.push(interval); if (frameTimes.length > 24) frameTimes.shift(); }
      stage.dataset.headYaw = head.rotation.y.toFixed(4);
      stage.dataset.headPitch = head.rotation.x.toFixed(4);
      stage.dataset.triangles = String(renderer.info.render.triangles);
      stage.dataset.drawCalls = String(renderer.info.render.calls);
      stage.dataset.measuredFps = frameTimes.length ? (1000 / (frameTimes.reduce((sum,ms) => sum+ms,0) / frameTimes.length)).toFixed(1) : '';
    }
    const moving = head.quaternion.angleTo(target) > .00015;
    if (moving) frame = requestAnimationFrame(draw);
    else previousTime = 0;
  }
  function wake() {
    if (!frame && !disposed && !contextLost && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  window.addEventListener('scroll', () => { bounds = stage.getBoundingClientRect(); if (pointer) { updateTarget(pointer.x, pointer.y); wake(); } }, { signal, passive: true });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame); frame = 0; previousTime = 0;
    if (!document.hidden) wake();
  }, { signal });
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); contextLost = true; cancelAnimationFrame(frame); frame = 0; delete stage.dataset.renderer; }, { signal });
  canvas.addEventListener('webglcontextrestored', () => { contextLost = false; previousTime = 0; wake(); }, { signal });
  resize();
  return {
    point(x, y) { updateTarget(x, y); wake(); },
    reset() { pointer = undefined; yaw = pitch = 0; wake(); },
    setVisible(value) { visible = value; cancelAnimationFrame(frame); frame = 0; previousTime = 0; if (visible) wake(); },
    setReducedMotion(value) { reduced = value; if (reduced) yaw = pitch = 0; else if (pointer) updateTarget(pointer.x, pointer.y); wake(); },
    dispose() {
      disposed = true; cancelAnimationFrame(frame); resizeObserver.disconnect();
      delete stage.dataset.renderer;
      disposeObject(model!); scene.clear(); renderer.dispose(); renderer.forceContextLoss();
    }
  };
}
