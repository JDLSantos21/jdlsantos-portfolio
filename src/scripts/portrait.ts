import { getPortraitGaze, type Gaze } from '@/lib/portrait';

/** Each frame turns the actual head; the portrait's body stays in place. */
export function setupPortrait(signal: AbortSignal) {
  const portrait = document.querySelector<HTMLElement>('[data-portrait]');
  const stage = portrait?.querySelector<HTMLButtonElement>('[data-portrait-stage]');
  if (!portrait || !stage) return () => {};

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const images = new Map(Array.from(stage.querySelectorAll<HTMLImageElement>('[data-pose]')).map(image => [image.dataset.pose!, image]));
  let gaze: Gaze = 'front';
  let hovering = false;
  let focused = false;
  let pinned = false;
  let visible = true;
  let frame = 0;
  let pointer: { x: number; y: number } | undefined;

  function render() {
    const pose = hovering || focused || pinned ? 'wave' : gaze;
    const image = images.get(pose);
    // A slow or failed decorative asset never hides the default smiling portrait.
    portrait!.dataset.gaze = image?.complete && image.naturalWidth > 0 ? pose : 'front';
    stage!.setAttribute('aria-pressed', String(pinned));
  }

  function draw() {
    frame = 0;
    if (!pointer || !visible || document.hidden || reducedMotion.matches || !finePointer.matches) return;
    gaze = getPortraitGaze(pointer.x, pointer.y, stage!.getBoundingClientRect(), gaze);
    render();
  }

  function requestDraw() {
    if (!frame && visible && !document.hidden && !reducedMotion.matches && finePointer.matches) frame = requestAnimationFrame(draw);
  }

  images.forEach(image => image.addEventListener('load', render, { signal }));
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    pointer = { x: event.clientX, y: event.clientY };
    requestDraw();
  }, { signal, passive: true });
  stage.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovering = true; render(); } }, { signal });
  stage.addEventListener('pointerleave', () => { hovering = false; render(); }, { signal });
  stage.addEventListener('focus', () => { focused = stage.matches(':focus-visible'); render(); }, { signal });
  stage.addEventListener('blur', () => { focused = false; pinned = false; render(); }, { signal });
  stage.addEventListener('click', () => { pinned = !pinned; render(); }, { signal });
  window.addEventListener('blur', () => { hovering = false; gaze = 'front'; render(); }, { signal });
  document.documentElement.addEventListener('pointerleave', () => { gaze = 'front'; render(); }, { signal });
  reducedMotion.addEventListener('change', () => { gaze = 'front'; render(); requestDraw(); }, { signal });
  finePointer.addEventListener('change', () => { gaze = 'front'; render(); requestDraw(); }, { signal });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!document.hidden) requestDraw();
  }, { signal });
  const observer = new IntersectionObserver(entries => {
    visible = entries[0]?.isIntersecting ?? false;
    if (visible) requestDraw();
    else { cancelAnimationFrame(frame); frame = 0; }
  });
  observer.observe(stage);
  render();
  return () => { cancelAnimationFrame(frame); observer.disconnect(); };
}
