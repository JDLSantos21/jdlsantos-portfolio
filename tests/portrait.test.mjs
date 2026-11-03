import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getHeadTarget, getScrollHeadTarget, dampingAlpha, HEAD_LIMITS, SCROLL_HEAD_LIMITS, smoothstep} from '../src/lib/portrait.ts';
const bounds = {left:500,top:100,width:400,height:500};
test('the head faces forward at the cursor origin',()=>assert.deepEqual(getHeadTarget(700,315,bounds),{yaw:0,pitch:0}));
test('continuous head angles follow both axes, including diagonal positions',()=>{
 const right=getHeadTarget(900,315,bounds),left=getHeadTarget(500,315,bounds);
 assert.ok(right.yaw>0);assert.ok(left.yaw<0);assert.equal(right.pitch,0);
 const diagonal=getHeadTarget(900,100,bounds);assert.ok(diagonal.yaw>0&&diagonal.pitch<0);
});
test('nearby cursor positions produce nearby distinct rotations, without pose snapping',()=>{
 const a=getHeadTarget(705,315,bounds).yaw,b=getHeadTarget(706,315,bounds).yaw;
 assert.ok(b>a&&b-a<.002);
});
test('unbounded pointer coordinates respect anatomical rotation limits',()=>{
 const target=getHeadTarget(1e9,-1e9,bounds);
 assert.ok(Math.abs(target.yaw)<=HEAD_LIMITS.yaw);assert.ok(Math.abs(target.pitch)<=HEAD_LIMITS.pitch);
});
test('invalid geometry remains front-facing',()=>{
 assert.deepEqual(getHeadTarget(NaN,0,bounds),{yaw:0,pitch:0});
 assert.deepEqual(getHeadTarget(0,0,{...bounds,width:0}),{yaw:0,pitch:0});
});
test('scroll moves the head from looking up to forward to looking down',()=>{
 const entering=getScrollHeadTarget(600,400,800);
 const centered=getScrollHeadTarget(200,400,800);
 const leaving=getScrollHeadTarget(-200,400,800);
 assert.ok(entering.pitch<0&&entering.yaw<0);
 assert.deepEqual(centered,{yaw:0,pitch:0});
 assert.ok(leaving.pitch>0&&leaving.yaw>0);
 assert.equal(entering.pitch,-leaving.pitch);
});
test('scroll is continuous and reversible, including a changing mobile viewport',()=>{
 const first=getScrollHeadTarget(300,350,844);
 const next=getScrollHeadTarget(299,350,844);
 assert.ok(next.pitch>first.pitch&&next.pitch-first.pitch<.001);
 assert.deepEqual(getScrollHeadTarget(300,350,844),first);
 assert.notEqual(getScrollHeadTarget(300,350,750).pitch,first.pitch);
});
test('overscroll and invalid mobile measurements cannot exceed safe angles',()=>{
 for(const top of [-1e9,1e9]) {
  const angles=getScrollHeadTarget(top,400,844);
  assert.ok(Math.abs(angles.pitch)<=SCROLL_HEAD_LIMITS.pitch);
  assert.ok(Math.abs(angles.yaw)<=SCROLL_HEAD_LIMITS.yaw);
 }
 for(const [top,height,viewport] of [[NaN,400,844],[0,0,844],[0,400,0],[0,400,Infinity]]) {
  assert.deepEqual(getScrollHeadTarget(top,height,viewport),{yaw:0,pitch:0});
 }
});
test('damping converges equally at 30, 60 and 144 frames per second',()=>{
 const sample=fps=>{let n=0;for(let i=0;i<fps/2;i++)n+=(1-n)*dampingAlpha(1/fps);return n;};
 assert.ok(Math.abs(sample(30)-sample(60))<1e-10);assert.ok(Math.abs(sample(60)-sample(144))<1e-10);
 assert.equal(dampingAlpha(0),0);assert.equal(dampingAlpha(NaN),0);
});
test('neck skin weights preserve the torso and smoothly blend into the head',()=>{
 assert.equal(smoothstep(.34,.46,.2),0);assert.equal(smoothstep(.34,.46,.7),1);
 assert.ok(Math.abs(smoothstep(.34,.46,.4)-.5)<1e-10);
});
