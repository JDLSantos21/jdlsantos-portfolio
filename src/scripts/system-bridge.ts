import gsap from 'gsap';

export function setupSystemBridge(signal: AbortSignal) {
  const section = document.querySelector<HTMLElement>('[data-system-bridge]');
  if (!section) return () => {};
  const controls = section.querySelector<HTMLElement>('[data-bridge-controls]');
  if (controls) controls.hidden = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const planes = Array.from(section.querySelectorAll<HTMLElement>('.bridge-plane'));
  const buttons = section.querySelectorAll<HTMLButtonElement>('[data-bridge-layer]');
  const dialogs = Array.from(section.querySelectorAll<HTMLDialogElement>('[data-project-dialog]'));
  let order = ['interface', 'logic', 'data'];
  let current = 'interface';
  let activeDialog: HTMLDialogElement | undefined;
  let returnTarget: HTMLElement | undefined;
  let sourcePreview: HTMLElement | undefined;
  let sourceName = '';
  let closing = false;
  let dialogTween: gsap.core.Timeline | undefined;

  function rank(animate = true) {
    const gap = matchMedia('(max-width:500px)').matches ? 70 : 86;
    planes.forEach(plane => {
      const index = order.indexOf(plane.dataset.projectTrigger || '');
      gsap.to(plane, { '--plane-depth': (1 - index) * gap + 'px', duration: animate && !reduced.matches ? .8 : 0, ease: 'power3.out', overwrite: true });
    });
  }
  function select(key: string, promote = true) {
    if (activeDialog) return;
    if (promote) {
      order = [key, ...order.filter(item => item !== key)];
      rank();
    }
    if (current === key) return;
    current = key;
    section!.dataset.layer = key;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.bridgeLayer === key)));
    section!.querySelectorAll<HTMLElement>('[data-bridge-summary]').forEach(summary => {
      summary.hidden = summary.dataset.bridgeSummary !== key;
      if (!summary.hidden && !reduced.matches) gsap.fromTo(summary, { opacity: .35, y: 5 }, { opacity: 1, y: 0, duration: .45, ease: 'power3.out', clearProps: 'opacity,transform', overwrite: true });
    });
  }
  rank(false);
  window.addEventListener('resize', () => rank(false), { signal, passive: true });
  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.bridgeLayer || 'interface'), { signal }));
  planes.forEach(plane => {
    plane.addEventListener('pointerenter', () => {
      if (!fine.matches || activeDialog) return;
      const key = plane.dataset.projectTrigger || 'interface';
      select(key, false);
      if (reduced.matches) return;
      const gap = matchMedia('(max-width:500px)').matches ? 70 : 86;
      gsap.to(plane, { '--plane-depth': ((1 - order.indexOf(key)) * gap + 12) + 'px', duration: reduced.matches ? 0 : .65, ease: 'power3.out', overwrite: true });
    }, { signal });
    plane.addEventListener('pointerleave', () => { if (!activeDialog) rank(); }, { signal });
    plane.addEventListener('focus', () => select(plane.dataset.projectTrigger || 'interface', false), { signal });
    plane.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(plane.dataset.projectTrigger || 'interface', plane);
    }, { signal });
  });

  function finishClose() {
    const dialog = activeDialog;
    if (!dialog) return;
    activeDialog = undefined;
    closing = false;
    if (dialog.open) dialog.close();
    delete dialog.dataset.animating;
    dialog.querySelector<HTMLElement>('[data-dialog-media]')!.style.viewTransitionName = '';
    if (sourcePreview) sourcePreview.style.viewTransitionName = sourceName;
    document.documentElement.removeAttribute('data-project-dialog');
    gsap.set(dialog.querySelector('.project-dialog-card'), { clearProps: 'transform,opacity' });
    if (!signal.aborted && returnTarget?.isConnected) returnTarget.focus({ preventScroll: true });
  }
  function close(instant = false) {
    if (!activeDialog || closing) return;
    closing = true;
    dialogTween?.kill();
    if (instant || reduced.matches) { finishClose(); return; }
    const dialog = activeDialog;
    dialog.dataset.animating = '';
    const card = dialog.querySelector<HTMLElement>('.project-dialog-card')!;
    const source = sourcePreview?.getBoundingClientRect();
    const target = dialog.getBoundingClientRect();
    dialogTween = gsap.timeline({ onComplete: finishClose });
    dialogTween.to(dialog, { '--dialog-opacity': 0, duration: .4 }, 0);
    dialogTween.to(card, {
      x: source ? source.left + source.width / 2 - (target.left + target.width / 2) : 0,
      y: source ? source.top + source.height / 2 - (target.top + target.height / 2) : 20,
      scale: source ? Math.min(.6, source.width / target.width) : .95,
      rotationX: 18, rotationZ: -8, opacity: 0, duration: .5, ease: 'power2.inOut',
    }, 0);
  }
  function open(key: string, trigger: HTMLElement) {
    if (activeDialog) return;
    select(key);
    const dialog = dialogs.find(item => item.dataset.projectDialog === key);
    const plane = planes.find(item => item.dataset.projectTrigger === key);
    if (!dialog || !plane) return;
    returnTarget = trigger;
    sourcePreview = plane.querySelector<HTMLElement>('.bridge-preview')!;
    sourceName = getComputedStyle(sourcePreview).viewTransitionName;
    const origin = sourcePreview.getBoundingClientRect();
    sourcePreview.style.viewTransitionName = 'none';
    dialog.querySelector<HTMLElement>('[data-dialog-media]')!.style.viewTransitionName = 'project-' + dialog.dataset.projectId;
    activeDialog = dialog;
    document.documentElement.setAttribute('data-project-dialog', '');
    dialog.showModal();
    dialog.scrollTop = 0;
    const card = dialog.querySelector<HTMLElement>('.project-dialog-card')!;
    const target = dialog.getBoundingClientRect();
    if (reduced.matches) { gsap.set(dialog, { '--dialog-opacity': 1 }); return; }
    dialog.dataset.animating = '';
    dialogTween = gsap.timeline({ onComplete: () => { delete dialog.dataset.animating; } });
    dialogTween.fromTo(dialog, { '--dialog-opacity': 0 }, { '--dialog-opacity': 1, duration: .65 }, 0);
    dialogTween.fromTo(card, {
      x: origin.left + origin.width / 2 - (target.left + target.width / 2),
      y: origin.top + origin.height / 2 - (target.top + target.height / 2),
      scale: Math.min(.65, origin.width / target.width), rotationX: 26, rotationZ: -10, opacity: 0,
    }, { x: 0, y: 0, scale: 1, rotationX: 0, rotationZ: 0, opacity: 1, duration: .8, ease: 'power3.out', clearProps: 'transform' }, 0);
  }
  section.querySelectorAll<HTMLAnchorElement>('[data-project-trigger]').forEach(trigger => {
    const key = trigger.dataset.projectTrigger || 'interface';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', 'project-dialog-' + key);
    trigger.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      open(key, trigger);
    }, { signal });
  });
  dialogs.forEach(dialog => {
    dialog.id = 'project-dialog-' + dialog.dataset.projectDialog;
    dialog.querySelector('[data-project-close]')?.addEventListener('click', () => close(), { signal });
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); }, { signal });
    dialog.addEventListener('click', event => { if (event.target === dialog) close(); }, { signal });
    dialog.addEventListener('close', () => { if (activeDialog === dialog) finishClose(); }, { signal });
  });

  let visible = false;
  const sync = () => { section!.dataset.running = String(visible && !document.hidden && !reduced.matches); };
  const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); });
  observer.observe(section);
  document.addEventListener('visibilitychange', sync, { signal });
  reduced.addEventListener('change', () => {
    sync();
    if (activeDialog && reduced.matches) {
      dialogTween?.kill();
      if (closing) finishClose();
      else { gsap.set(activeDialog, { '--dialog-opacity': 1 }); gsap.set(activeDialog.querySelector('.project-dialog-card'), { clearProps: 'transform,opacity' }); }
    }
  }, { signal });
  const context = gsap.matchMedia();
  context.add('(prefers-reduced-motion: no-preference)', () => {
    const object = section.querySelector('.bridge-object');
    gsap.timeline({ scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 } })
      .fromTo(section.querySelector('.bridge-orbit'), { rotationY: -16, y: 34 }, { rotationY: 16, y: -24, ease: 'none', duration: 1 }, 0)
      .fromTo(object, { '--bridge-spread': .65 }, { '--bridge-spread': 1.3, ease: 'sine.inOut', duration: .55 }, 0)
      .to(object, { '--bridge-spread': .85, ease: 'sine.inOut', duration: .45 }, .55);
    gsap.fromTo(section.querySelectorAll('.bridge-title-line > span'), { yPercent: 45, opacity: .2 }, { yPercent: 0, opacity: 1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: section, start: 'top 85%', end: 'top 28%', scrub: .8 } });
    const pointer = section.querySelector('.bridge-pointer');
    const tiltX = gsap.quickTo(pointer, 'rotationX', { duration: 1.2, ease: 'power3.out' });
    const tiltY = gsap.quickTo(pointer, 'rotationY', { duration: 1.2, ease: 'power3.out' });
    const move = (event: PointerEvent) => {
      if (!fine.matches || activeDialog) return;
      const box = section.getBoundingClientRect();
      tiltX(((event.clientY - box.top) / box.height - .5) * -10);
      tiltY(((event.clientX - box.left) / box.width - .5) * 12);
    };
    const leave = () => { tiltX(0); tiltY(0); };
    section.addEventListener('pointermove', move, { passive: true, signal });
    section.addEventListener('pointerleave', leave, { signal });
    return () => {
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
      tiltX.tween.kill(); tiltY.tween.kill();
      gsap.set(pointer, { clearProps: 'transform' });
    };
  });
  const cleanup = () => {
    observer.disconnect(); dialogTween?.kill(); finishClose(); context.revert();
    gsap.killTweensOf(planes);
    section.querySelectorAll('[data-bridge-summary]').forEach(item => gsap.killTweensOf(item));
  };
  signal.addEventListener('abort', cleanup, { once: true });
  return cleanup;
}

