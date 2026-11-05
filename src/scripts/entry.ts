import gsap from 'gsap';
import { getEntryMinimumRemaining } from '../lib/entry';

let visited = false;

/** One focal entrance per document; internal navigation keeps its own transitions. */
export function setupEntry(signal: AbortSignal) {
  const root = document.documentElement;
  const screen = document.querySelector<HTMLElement>('[data-entry-screen]');
  const hero = document.querySelector<HTMLElement>('.hero');
  const stage = hero?.querySelector<HTMLElement>('[data-portrait-stage]');
  const signature = screen?.querySelector<HTMLElement>('[data-entry-signature]');
  const logo = document.querySelector<HTMLElement>('[data-entry-logo]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const active = !visited && !!screen && !!hero && root.dataset.entry === 'pending' && !reduced.matches;
  const now = performance.now();
  const bootTime = Number(root.dataset.entryStarted);
  const startedAt = Number.isFinite(bootTime) && bootTime >= 0 && bootTime <= now ? bootTime : now;
  visited = true;
  let ended = false;
  let fallback = false;
  let fontsReady = document.fonts.status === 'loaded';
  let animation: gsap.core.Timeline | undefined;
  let timer = 0;
  let minimumTimer = 0;
  const observer = new MutationObserver(check);
  const context = gsap.context(() => {});
  const blocked: HTMLElement[] = [];

  function release() {
    delete root.dataset.entry;
    delete root.dataset.entryStarted;
    blocked.forEach(element => { element.inert = false; element.removeAttribute('data-entry-inert'); });
    if (screen) screen.hidden = true;
    document.dispatchEvent(new Event('entry:complete'));
  }
  function stopWaiting() {
    clearTimeout(timer);
    clearTimeout(minimumTimer);
    minimumTimer = 0;
    observer.disconnect();
  }
  function finish(immediate = false) {
    if (immediate) { ended = true; stopWaiting(); animation?.kill(); context.revert(); release(); return; }
    if (ended) return;
    ended = true;
    stopWaiting();
    if (!active || immediate || reduced.matches || signal.aborted) { animation?.kill(); context.revert(); release(); return; }
    const skipHadFocus = screen?.contains(document.activeElement);
    const from = signature?.getBoundingClientRect();
    const destination = logo?.getBoundingClientRect();
    root.dataset.entry = 'opening';
    // A circular aperture reveals the real rendered page, not a snapshot of it.
    context.add(() => {
      animation = gsap.timeline({ onComplete: () => { release(); if (skipHadFocus) document.querySelector<HTMLElement>('.hero-contact')?.focus({ preventScroll: true }); } });
      if (signature && from?.width && destination?.width) {
        gsap.set(signature, { transformOrigin: 'top left' });
        animation.to(signature, {
          x: destination.left - from.left, y: destination.top - from.top,
          scaleX: destination.width / from.width, scaleY: destination.height / from.height,
          duration: 1.05, ease: 'power3.inOut',
        }, 0);
      } else animation.to('[data-entry-signature]', { opacity: 0, duration: .24 }, 0);
      animation.to('[data-entry-loading], [data-entry-skip]', { opacity: 0, duration: .18 }, 0)
        .to('[data-entry-aperture]', { attr: { r: Math.hypot(innerWidth, innerHeight) }, duration: .85, ease: 'power3.inOut' }, .12)
        .to('.hero .portrait-stage', { opacity: 1, scale: 1, y: 0, duration: .9, ease: 'power3.out', clearProps: 'opacity,transform' }, .2)
        .to('.hero-greeting, .hero-name, .hero-intro, .hero-contact', { opacity: 1, y: 0, duration: .65, stagger: .08, ease: 'power3.out', clearProps: 'opacity,transform' }, .34);
    });
  }
  function check() {
    if (ended || signal.aborted || !fontsReady || !(stage?.dataset.renderer === 'webgl' || fallback)) return;
    const remaining = getEntryMinimumRemaining(startedAt, performance.now());
    if (remaining === 0) finish();
    else if (!minimumTimer) minimumTimer = window.setTimeout(() => { minimumTimer = 0; check(); }, remaining);
  }
  if (active) {
    document.querySelectorAll<HTMLElement>('.site-header, main, .site-footer').forEach(element => {
      if (!element.inert) { element.inert = true; element.setAttribute('data-entry-inert', ''); blocked.push(element); }
    });
    context.add(() => {
      gsap.set('.hero .portrait-stage', { opacity: 0, scale: .96, y: 12 });
      gsap.set('.hero-greeting, .hero-name, .hero-intro, .hero-contact', { opacity: 0, y: 16 });
    });
    if (stage) observer.observe(stage, { attributes: true, attributeFilter: ['data-renderer'] });
    // Cap the wait on slow devices; the existing portrait remains a useful fallback.
    timer = window.setTimeout(() => finish(), 3200);
    check();
    void document.fonts.ready.then(() => { fontsReady = true; if (!signal.aborted) check(); });
  } else release();
  document.addEventListener('entry:escape', () => finish(true), { signal });
  reduced.addEventListener('change', () => { if (reduced.matches) finish(true); }, { signal });
  window.addEventListener('resize', () => { if (root.dataset.entry === 'opening') finish(true); }, { signal });
  document.addEventListener('visibilitychange', () => { screen?.toggleAttribute('data-paused', document.hidden); }, { signal });
  const cleanup = () => { ended = true; stopWaiting(); animation?.kill(); context.revert(); release(); };
  signal.addEventListener('abort', cleanup, { once: true });
  return { fallback: () => { fallback = true; check(); }, cleanup, active };
}
