import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** A single scroll-bound light follows the reading position; content stays SSR. */
export function setupJourney(signal: AbortSignal): () => void {
  const section = document.querySelector<HTMLElement>('[data-journey]');
  const timeline = section?.querySelector<HTMLElement>('[data-journey-timeline]');
  const nodes = Array.from(section?.querySelectorAll<HTMLElement>('[data-journey-node]') ?? []);
  const track = section?.querySelector<HTMLElement>('[data-journey-track]');
  if (!section || !timeline || !track || nodes.length < 2) return () => {};

  gsap.registerPlugin(ScrollTrigger);
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let animation: gsap.core.Tween | undefined;
  let disposed = false;

  function measure() {
    if (disposed) return;
    const start = first.getBoundingClientRect();
    const end = last.getBoundingClientRect();
    const bounds = timeline!.getBoundingClientRect();
    track!.style.top = `${start.top + start.height / 2 - bounds.top}px`;
    const length = end.top + end.height / 2 - start.top - start.height / 2;
    track!.style.height = `${length}px`;
    track!.style.setProperty('--journey-length', `${length}px`);
  }

  function configure() {
    animation?.scrollTrigger?.kill();
    animation?.kill();
    animation = undefined;
    measure();
    if (motion.matches) {
      timeline!.style.setProperty('--journey-progress', '1');
      return;
    }
    animation = gsap.fromTo(timeline!, { '--journey-progress': 0 }, {
      '--journey-progress': 1,
      ease: 'none',
      scrollTrigger: {
        trigger: first,
        endTrigger: last,
        start: 'center 70%',
        end: 'center 70%',
        scrub: .45,
        invalidateOnRefresh: true,
        onRefresh: measure,
      },
    });
  }

  const resize = new ResizeObserver(() => { measure(); animation?.scrollTrigger?.refresh(); });
  resize.observe(timeline);
  motion.addEventListener('change', configure, { signal });
  configure();
  // Re-measure when the self-hosted font finishes; a late route cannot restart it.
  void document.fonts.ready.then(() => { if (!disposed) { measure(); animation?.scrollTrigger?.refresh(); } });

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    resize.disconnect();
    animation?.scrollTrigger?.kill();
    animation?.kill();
    timeline.style.removeProperty('--journey-progress');
    track.removeAttribute('style');
  };
  signal.addEventListener('abort', cleanup, { once: true });
  return cleanup;
}
