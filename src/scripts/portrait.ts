import type { PortraitScene } from './portrait-scene';
import type { PortraitInputMode } from '../lib/portrait';

async function loadScene(stage: HTMLElement, signal: AbortSignal) {
  const { createPortraitScene } = await import('./portrait-scene');
  if (signal.aborted) throw new DOMException('Navigation interrupted', 'AbortError');
  return createPortraitScene(stage, signal);
}

/** Lazy progressive enhancement; a still portrait remains if WebGL is unavailable. */
export function setupPortrait(signal: AbortSignal, createScene = loadScene, onFallback = () => {}) {
  const stage = document.querySelector<HTMLElement>('[data-portrait-stage]');
  if (!stage) return () => {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let scene: PortraitScene | undefined;
  let started = false, visible = true;
  let pointer: {x:number;y:number} | undefined;
  let inputMode: PortraitInputMode = fine.matches ? 'pointer' : 'scroll';
  function setInputMode(mode: PortraitInputMode) {
    if (inputMode === mode) return;
    inputMode = mode;
    pointer = undefined;
    scene?.setInputMode(mode);
  }
  async function start() {
    if (started || signal.aborted) return;
    started = true;
    try {
      const instance = await createScene(stage!, signal);
      if (signal.aborted) { instance.dispose(); return; }
      scene = instance;
      scene.setVisible(visible);
      scene.setReducedMotion(reduced.matches);
      scene.setInputMode(inputMode);
      if (pointer && inputMode === 'pointer') scene.point(pointer.x, pointer.y);
    } catch { if (!signal.aborted) onFallback(); /* Keep the accessible smiling image if loading or WebGL fails. */ }
  }
  const preload = new IntersectionObserver(entries => {
    if (entries[0]?.isIntersecting) void start();
  }, { rootMargin:'120px' });
  const observer = new IntersectionObserver(entries => {
    visible = entries[0]?.isIntersecting ?? false;
    scene?.setVisible(visible);
  });
  preload.observe(stage);
  observer.observe(stage);
  window.addEventListener('pointermove', event => {
    if (!fine.matches || event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    setInputMode('pointer');
    pointer = {x:event.clientX,y:event.clientY};
    scene?.point(pointer.x,pointer.y);
  }, {signal,passive:true});
  window.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') setInputMode('scroll');
  }, {signal,passive:true});
  window.addEventListener('blur', () => scene?.reset(), {signal});
  document.documentElement.addEventListener('pointerleave', () => scene?.reset(), {signal});
  reduced.addEventListener('change', () => scene?.setReducedMotion(reduced.matches), {signal});
  fine.addEventListener('change', () => setInputMode(fine.matches ? 'pointer' : 'scroll'), {signal});
  return () => { preload.disconnect(); observer.disconnect(); scene?.dispose(); };
}
