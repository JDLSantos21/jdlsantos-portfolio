
export function setupWork(signal: AbortSignal) {
  const ribbon = document.querySelector<HTMLElement>('[data-technology-ribbon]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  function sync() {
    if (ribbon) ribbon.dataset.running = String(visible && !document.hidden && !motion.matches);
  }
  const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); });
  if (ribbon) {
    ribbon.dataset.enhanced = '';
    observer.observe(ribbon);
  }
  document.addEventListener('visibilitychange', sync, { signal });
  motion.addEventListener('change', sync, { signal });
  function cleanup() { observer.disconnect(); }
  signal.addEventListener('abort', cleanup, { once: true });
  return cleanup;
}
