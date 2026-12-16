import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setupPortrait } from './portrait';
import { setupJourney } from './journey';
import { setupSmoothScroll } from './smooth-scroll';
import { setupEntry } from './entry';
import { setupWork } from './work';
import { setupSystemBridge } from './system-bridge';

gsap.registerPlugin(ScrollTrigger);

let cleanup: (() => void) | undefined;

function readTheme() {
  try { const theme = localStorage.getItem('theme'); return theme === 'light' || theme === 'dark' ? theme : null; } catch { return null; }
}

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim());
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach(button => {
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? 'Activar tema claro' : 'Activar tema oscuro');
  });
}

// A new document receives the current preference before it enters the viewport.
document.addEventListener('astro:before-swap', event => {
  cleanup?.();
  const target = (event as Event & { newDocument: Document }).newDocument;
  target.documentElement.classList.toggle('dark', document.documentElement.classList.contains('dark'));
});

export function setupSite() {
  cleanup?.();
  const controller = new AbortController();
  const { signal } = controller;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  function syncAmbientMotion() {
    root.toggleAttribute('data-motion-paused', document.hidden);
    root.toggleAttribute('data-ambient-hidden', window.scrollY > Math.min(1100, window.innerHeight * 1.1));
  }
  syncAmbientMotion();
  document.addEventListener('visibilitychange', syncAmbientMotion, { signal });
  window.addEventListener('scroll', syncAmbientMotion, { signal, passive: true });
  window.addEventListener('resize', syncAmbientMotion, { signal, passive: true });
  applyTheme(readTheme() === 'dark' || (!readTheme() && systemTheme.matches));
  const cleanupSmoothScroll = setupSmoothScroll(signal, () => ScrollTrigger.update());

  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach(button => {
    button.addEventListener('click', () => {
      const dark = !document.documentElement.classList.contains('dark');
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* The page still works when storage is unavailable. */ }
      applyTheme(dark);
    }, { signal });
  });
  systemTheme.addEventListener('change', () => { if (!readTheme()) applyTheme(systemTheme.matches); }, { signal });
  window.addEventListener('storage', event => { if (event.key === 'theme') applyTheme(readTheme() === 'dark' || (!readTheme() && systemTheme.matches)); }, { signal });

  const menu = document.querySelector<HTMLDialogElement>('#mobile-navigation');
  const openMenu = document.querySelector<HTMLButtonElement>('[data-open-menu]');
  openMenu?.addEventListener('click', () => { menu?.showModal(); openMenu.setAttribute('aria-expanded', 'true'); }, { signal });
  document.querySelector('[data-close-menu]')?.addEventListener('click', () => menu?.close(), { signal });
  menu?.addEventListener('close', () => openMenu?.setAttribute('aria-expanded', 'false'), { signal });
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => menu.close(), { signal }));
  const desktop = matchMedia('(min-width: 701px)');
  desktop.addEventListener('change', () => { if (desktop.matches) menu?.close(); }, { signal });

  const filters = document.querySelector<HTMLElement>('[data-project-filter]');
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-project-item]'));
  function filterProjects(fromUrl = true, value?: string) {
    if (!filters) return;
    const requested = fromUrl ? new URL(location.href).searchParams.get('tipo') || 'all' : value || 'all';
    const allowed = Array.from(filters.querySelectorAll<HTMLButtonElement>('[data-filter]')).map(button => button.dataset.filter);
    const selected = allowed.includes(requested) ? requested : 'all';
    let visible = 0;
    cards.forEach(card => { card.hidden = selected !== 'all' && card.dataset.projectType !== selected; if (!card.hidden) visible++; });
    filters.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === selected)));
    const status = document.querySelector('[data-filter-status]');
    if (status) status.textContent = `${visible} ${visible === 1 ? 'proyecto' : 'proyectos'}`;
    const empty = document.querySelector<HTMLElement>('[data-filter-empty]');
    if (empty) empty.hidden = visible !== 0;
    if (!fromUrl) {
      const url = new URL(location.href);
      if (selected === 'all') url.searchParams.delete('tipo'); else url.searchParams.set('tipo', selected);
      history.replaceState(history.state, '', url);
    }
  }
  if (filters) {
    filters.hidden = false;
    filterProjects();
    filters.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(button => button.addEventListener('click', () => filterProjects(false, button.dataset.filter), { signal }));
    window.addEventListener('popstate', () => filterProjects(), { signal });
  }

  const entry = setupEntry(signal);
  const cleanupPortrait = setupPortrait(signal, undefined, entry.fallback);
  const cleanupJourney = setupJourney(signal);
  const cleanupWork = setupWork(signal);
  const cleanupSystemBridge = setupSystemBridge(signal);
  const reveals = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      reveals.unobserve(entry.target);
      if (!reducedMotion.matches) gsap.fromTo(entry.target, { y: 18 }, { y: 0, duration: .7, ease: 'power3.out', clearProps: 'transform' });
    });
  }, { threshold: .12 });
  document.querySelectorAll('.project-visual, .approach-list > div, .about-image').forEach(element => reveals.observe(element));
  const context = gsap.context(() => {
    if (reducedMotion.matches || entry.active) return;
    const title = document.querySelector('.hero h1');
    if (title) gsap.fromTo(title, { y: 22 }, { y: 0, duration: .85, ease: 'power3.out' });
    const heroPortrait = document.querySelector('.hero .portrait-stage');
    if (heroPortrait) gsap.fromTo(heroPortrait, { y: 18 }, { y: 0, duration: 1, ease: 'power3.out' });
  });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) context.revert(); }, { signal });
  cleanup = () => {
    controller.abort();
    cleanupSmoothScroll();
    cleanupPortrait();
    entry.cleanup();
    cleanupJourney();
    cleanupWork();
    cleanupSystemBridge();
    reveals.disconnect();
    document.querySelectorAll('.project-visual, .approach-list > div, .about-image').forEach(element => gsap.killTweensOf(element));
    context.revert();
    root.removeAttribute('data-motion-paused');
    root.removeAttribute('data-ambient-hidden');
    if (menu?.open) menu.close();
  };
}
