import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setupSmoothScroll } from '../src/scripts/smooth-scroll.ts';

function environment(t, reduced = false) {
  const names = ['document', 'matchMedia', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'];
  const original = Object.fromEntries(names.map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  const document = Object.assign(new EventTarget(), { hidden: false });
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  const frames = new Map();
  const engines = [];
  let time = 1000, nextId = 0, updates = 0;
  Object.assign(globalThis, {
    document, matchMedia: () => motion,
    requestAnimationFrame: callback => { frames.set(++nextId, callback); return nextId; },
    cancelAnimationFrame: id => frames.delete(id),
  });
  Object.defineProperty(globalThis, 'performance', { configurable: true, value: { now: () => time } });
  const controller = new AbortController();
  const cleanup = setupSmoothScroll(controller.signal, () => updates++, options => {
    const handlers = new Map();
    const engine = {
      options, times: [], destroyed: 0, isScrolling: false,
      on(name, callback) { handlers.set(name, callback); },
      emit(name) { handlers.get(name)?.(); },
      raf(value) { this.times.push(value); },
      destroy() { this.destroyed++; handlers.clear(); },
    };
    engines.push(engine);
    return engine;
  });
  t.after(() => {
    controller.abort(); cleanup();
    for (const [name, descriptor] of Object.entries(original)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });
  return {
    engines, frames, controller, cleanup, document,
    get updates() { return updates; },
    advance(ms) { time += ms; },
    frame() {
      time += 16;
      const pending = [...frames.values()]; frames.clear();
      pending.forEach(callback => callback(time));
    },
    reduced(value) { motion.matches = value; motion.dispatchEvent(new Event('change')); },
  };
}

test('wheel motion wakes the clock, updates scroll observers and stops requesting idle frames', t => {
  const env = environment(t);
  const engine = env.engines[0];
  assert.equal(env.frames.size, 0);
  engine.emit('virtual-scroll'); engine.isScrolling = 'smooth'; engine.emit('scroll');
  assert.equal(env.updates, 1);
  assert.equal(env.frames.size, 1);
  env.frame();
  assert.equal(env.frames.size, 1);
  engine.isScrolling = false; env.frame();
  assert.equal(env.frames.size, 0);

  const previous = engine.times.at(-1);
  env.advance(60000);
  engine.emit('virtual-scroll'); engine.isScrolling = 'smooth'; env.frame();
  assert.equal(engine.times.at(-1) - previous, 16, 'idle time must not skip the first animation frame');
});

test('reduced motion disables inertia and changing the preference tears down the active engine', t => {
  const env = environment(t, true);
  assert.equal(env.engines.length, 0);
  env.reduced(false);
  const engine = env.engines[0];
  engine.emit('virtual-scroll');
  env.reduced(true);
  assert.equal(engine.destroyed, 1);
  assert.equal(env.frames.size, 0);
  env.controller.abort(); env.reduced(false);
  assert.equal(env.engines.length, 1);
});

test('anchors wake motion, hidden tabs pause it, touch remains native and abort disposes once', t => {
  const env = environment(t);
  const engine = env.engines[0];
  assert.equal(engine.options.syncTouch, false);
  assert.equal(engine.options.stopInertiaOnNavigate, true);
  engine.options.anchors.onStart();
  assert.equal(env.frames.size, 1);
  env.document.hidden = true; env.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(env.frames.size, 0);
  env.advance(60000);
  env.document.hidden = false; env.document.dispatchEvent(new Event('visibilitychange'));
  env.frame();
  assert.equal(engine.times.at(-1) - engine.times[0], 16);
  env.controller.abort(); env.cleanup();
  assert.equal(engine.destroyed, 1);
  assert.equal(env.frames.size, 0);
  env.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(env.frames.size, 0);
});
