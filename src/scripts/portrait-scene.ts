import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { getHeadTarget, getScrollHeadTarget, dampingAlpha, NECK_TURN_SHARE, type PortraitInputMode } from '@/lib/portrait';

export interface PortraitScene {
  point(x: number, y: number): void;
  reset(): void;
  setInputMode(mode: PortraitInputMode): void;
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
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8b8f9c, 1.2));
  const key = new THREE.DirectionalLight(0xfff5ed, 1.3);
  key.position.set(-2, 3, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xfff5ed, 1.3);
  fill.position.set(2, 3, 4);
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
        if (source instanceof THREE.MeshBasicMaterial) {
          // The approved illustration already contains its soft studio shading.
          source.toneMapped = false;
          return source;
        }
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
        if ((material instanceof THREE.MeshLambertMaterial || material instanceof THREE.MeshBasicMaterial) && material.map) renderer.initTexture(material.map);
      }
    });
    if (signal.aborted) throw new DOMException('Navigation interrupted', 'AbortError');
  } catch (error) {
    if (model) disposeObject(model);
    renderer.dispose();
    throw error;
  }

  const head = model.getObjectByName('Head')!;
  const neck = model.getObjectByName('Neck')!;
  if (!head || !neck) { disposeObject(model); renderer.dispose(); throw new Error('Head/neck rig missing'); }
  const target = new THREE.Quaternion();
  const neckTarget = new THREE.Quaternion();
  const lookRotation = new THREE.Quaternion();
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const headRest = head.quaternion.clone();
  const neckRest = neck.quaternion.clone();
  let yaw = 0, pitch = 0;
  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, disposed = false, contextLost = false;
  let frame = 0, previousTime = 0;
  const frameTimes: number[] = [];
  let bounds = stage.getBoundingClientRect();
  let pointer: { x: number; y: number } | undefined;
  let inputMode: PortraitInputMode = 'pointer';

  function resize() {
    bounds = stage.getBoundingClientRect();
    const aspect = bounds.width / Math.max(1, bounds.height);
    camera.left = -.62 * aspect;
    camera.right = .62 * aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(Math.max(1, bounds.width), Math.max(1, bounds.height), false);
    updateTarget();
    wake();
  }
  function updateTarget() {
    const angles = inputMode === 'scroll'
      ? getScrollHeadTarget(bounds.top, bounds.height, window.innerHeight)
      : pointer ? getHeadTarget(pointer.x, pointer.y, bounds) : { yaw: 0, pitch: 0 };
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
    lookRotation.setFromEuler(euler);
    // A small lower-neck turn supports the head; the upper pivot stays behind the jaw.
    neckTarget.identity().slerp(lookRotation, NECK_TURN_SHARE).premultiply(neckRest);
    target.identity().slerp(lookRotation, 1-NECK_TURN_SHARE).premultiply(headRest);
    const alpha = reduced ? 1 : dampingAlpha(delta);
    head.quaternion.slerp(target, alpha);
    neck.quaternion.slerp(neckTarget, alpha);
    renderer.render(scene, camera);
    stage.dataset.renderer = 'webgl';
    if (import.meta.env.DEV) {
      if (interval > 0) { frameTimes.push(interval); if (frameTimes.length > 24) frameTimes.shift(); }
      stage.dataset.headYaw = head.rotation.y.toFixed(4);
      stage.dataset.headPitch = head.rotation.x.toFixed(4);
      stage.dataset.neckYaw = neck.rotation.y.toFixed(4);
      stage.dataset.inputMode = inputMode;
      stage.dataset.triangles = String(renderer.info.render.triangles);
      stage.dataset.drawCalls = String(renderer.info.render.calls);
      stage.dataset.measuredFps = frameTimes.length ? (1000 / (frameTimes.reduce((sum,ms) => sum+ms,0) / frameTimes.length)).toFixed(1) : '';
    }
    const moving = head.quaternion.angleTo(target) > .00015 || neck.quaternion.angleTo(neckTarget) > .00015;
    if (moving) frame = requestAnimationFrame(draw);
    else previousTime = 0;
  }
  function wake() {
    if (!frame && !disposed && !contextLost && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  function refreshTarget() {
    bounds = stage.getBoundingClientRect();
    updateTarget();
    wake();
  }
  window.addEventListener('scroll', refreshTarget, { signal, passive: true });
  window.addEventListener('resize', refreshTarget, { signal, passive: true });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame); frame = 0; previousTime = 0;
    if (!document.hidden) wake();
  }, { signal });
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); contextLost = true; cancelAnimationFrame(frame); frame = 0; delete stage.dataset.renderer; }, { signal });
  canvas.addEventListener('webglcontextrestored', () => { contextLost = false; previousTime = 0; wake(); }, { signal });
  resize();
  return {
    point(x, y) { pointer = { x, y }; updateTarget(); wake(); },
    reset() { pointer = undefined; updateTarget(); wake(); },
    setInputMode(mode) { if (inputMode === mode) return; inputMode = mode; pointer = undefined; refreshTarget(); },
    setVisible(value) { visible = value; cancelAnimationFrame(frame); frame = 0; previousTime = 0; if (visible) refreshTarget(); },
    setReducedMotion(value) { reduced = value; updateTarget(); wake(); },
    dispose() {
      disposed = true; cancelAnimationFrame(frame); resizeObserver.disconnect();
      delete stage.dataset.renderer;
      disposeObject(model!); scene.clear(); renderer.dispose(); renderer.forceContextLoss();
    }
  };
}
