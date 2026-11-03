import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setupPortrait} from '../src/scripts/portrait.ts';

function environment(t,{fine=false,reduced=false}={}) {
 const globals={window:globalThis.window,document:globalThis.document,matchMedia:globalThis.matchMedia,IntersectionObserver:globalThis.IntersectionObserver};
 const window=new EventTarget();
 const media=new Map();
 const observers=[];
 const calls=[];
 const stage={};
 const scene=Object.fromEntries(['setVisible','setReducedMotion','setInputMode','point','reset','dispose'].map(name=>[name,(...args)=>calls.push([name,...args])]));
 globalThis.window=window;
 globalThis.document={querySelector:()=>stage,documentElement:new EventTarget()};
 globalThis.matchMedia=query=>{
  const result=Object.assign(new EventTarget(),{matches:query.includes('fine')?fine:reduced});
  media.set(query,result);return result;
 };
 globalThis.IntersectionObserver=class {
  constructor(callback){this.callback=callback;observers.push(this);}
  observe(){}
  disconnect(){this.disconnected=true;}
 };
 const controller=new AbortController();
 let cleanup;
 t.after(()=>{
  controller.abort();cleanup?.();
  for(const [name,value] of Object.entries(globals)) {
   if(value===undefined)delete globalThis[name];else globalThis[name]=value;
  }
 });
 return {
  calls,scene,media,controller,observers,
  async start(factory=async()=>scene){
   cleanup=setupPortrait(controller.signal,factory);
   observers[0].callback([{isIntersecting:true}]);
   await new Promise(resolve=>setImmediate(resolve));
  },
  event(type,fields={}){window.dispatchEvent(Object.assign(new Event(type),fields));}
 };
}

test('a touch-only device starts in scroll mode and ignores synthetic mouse movement',async t=>{
 const env=environment(t);
 await env.start();
 assert.ok(env.calls.some(call=>call[0]==='setInputMode'&&call[1]==='scroll'));
 env.event('pointermove',{pointerType:'mouse',clientX:20,clientY:30});
 assert.equal(env.calls.filter(call=>call[0]==='point').length,0);
});

test('desktop keeps pointer tracking and a hybrid switches to touch scroll then back to mouse',async t=>{
 const env=environment(t,{fine:true});
 await env.start();
 env.event('pointermove',{pointerType:'mouse',clientX:20,clientY:30});
 assert.deepEqual(env.calls.at(-1),['point',20,30]);
 env.event('pointerdown',{pointerType:'touch'});
 assert.deepEqual(env.calls.at(-1),['setInputMode','scroll']);
 env.event('pointermove',{pointerType:'touch',clientX:40,clientY:50});
 assert.deepEqual(env.calls.at(-1),['setInputMode','scroll']);
 env.event('pointermove',{pointerType:'mouse',clientX:60,clientY:70});
 assert.deepEqual(env.calls.slice(-2),[['setInputMode','pointer'],['point',60,70]]);
});

test('capability and reduced motion changes are forwarded, and abort removes input listeners',async t=>{
 const env=environment(t,{fine:true,reduced:true});
 await env.start();
 assert.ok(env.calls.some(call=>call[0]==='setReducedMotion'&&call[1]===true));
 const fine=env.media.get('(hover: hover) and (pointer: fine)');
 fine.matches=false;fine.dispatchEvent(new Event('change'));
 assert.deepEqual(env.calls.at(-1),['setInputMode','scroll']);
 const reduced=env.media.get('(prefers-reduced-motion: reduce)');
 reduced.matches=false;reduced.dispatchEvent(new Event('change'));
 assert.deepEqual(env.calls.at(-1),['setReducedMotion',false]);
 env.controller.abort();const count=env.calls.length;
 env.event('pointerdown',{pointerType:'touch'});
 fine.matches=true;fine.dispatchEvent(new Event('change'));
 assert.equal(env.calls.length,count);
});

test('navigation during lazy loading disposes the late scene without enabling it',async t=>{
 const env=environment(t);let resolveScene;
 await env.start(()=>new Promise(resolve=>{resolveScene=resolve;}));
 env.controller.abort();resolveScene(env.scene);
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(env.calls,[['dispose']]);
});
