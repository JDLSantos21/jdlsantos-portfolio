import Lenis, { type LenisOptions } from 'lenis';

type ScrollEngine = Pick<Lenis, 'on' | 'raf' | 'destroy' | 'isScrolling'>;
type ScrollFactory = (options: LenisOptions) => ScrollEngine;

/** Wheel inertia with an on-demand clock; touch scrolling stays native. */
export function setupSmoothScroll(
  signal: AbortSignal,
  updateScroll: () => void,
  create: ScrollFactory = options => new Lenis(options),
): () => void {
  if (signal.aborted) return () => {};
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let engine: ScrollEngine | undefined;
  let frame = 0;
  let disposed = false;
  let clock = performance.now();
  let previousFrame = clock;

  function requestFrame() {
    if (!disposed && engine && !document.hidden && !frame) {
      previousFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(time: number) {
    frame = 0;
    // Exclude idle/hidden-tab time so the first wheel event cannot jump to its
    // destination after a long pause. This clock advances only during motion.
    clock += Math.max(0, Math.min(time - previousFrame, 64));
    engine?.raf(clock);
    if (engine?.isScrolling === 'smooth') requestFrame();
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    engine?.destroy();
    engine = undefined;
  }

  function configure() {
    stop();
    if (disposed || motion.matches) return;
    clock = performance.now();
    engine = create({
      autoRaf: false,
      smoothWheel: true,
      syncTouch: false,
      lerp: .1,
      stopInertiaOnNavigate: true,
      anchors: { onStart: requestFrame },
      prevent: node => document.documentElement.hasAttribute('data-entry') || node.matches('dialog, textarea, pre, [data-lenis-prevent]'),
    });
    engine.on('virtual-scroll', requestFrame);
    engine.on('scroll', () => {
      updateScroll();
      if (engine?.isScrolling === 'smooth') requestFrame();
    });
    engine.raf(clock);
  }

  motion.addEventListener('change', configure, { signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
    else requestFrame();
  }, { signal });
  configure();

  const cleanup = () => { if (!disposed) { disposed = true; stop(); } };
  signal.addEventListener('abort', cleanup, { once: true });
  return cleanup;
}
