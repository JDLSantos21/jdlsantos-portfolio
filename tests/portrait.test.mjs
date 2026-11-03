import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getPortraitGaze} from '../src/lib/portrait.ts';
const bounds = {left: 500, top: 100, width: 400, height: 500};
test('the initial and central head pose remains the smiling front portrait', () => {
  assert.equal(getPortraitGaze(700, 300, bounds), 'front');
  assert.equal(getPortraitGaze(725, 325, bounds), 'front');
});
test('head poses face the actual cursor direction rather than moving the bust', () => {
  assert.equal(getPortraitGaze(100, 300, bounds), 'left');
  assert.equal(getPortraitGaze(1200, 300, bounds), 'right');
  assert.equal(getPortraitGaze(700, 0, bounds), 'up');
  assert.equal(getPortraitGaze(700, 800, bounds), 'down');
});
test('hysteresis avoids toggling head direction along sector boundaries', () => {
  assert.equal(getPortraitGaze(900, 550, bounds, 'right'), 'right');
  assert.equal(getPortraitGaze(900, 550, bounds, 'down'), 'down');
});
test('detached or invalid pointer geometry returns a safe front-facing pose', () => {
  assert.equal(getPortraitGaze(0, 0, {...bounds,width:0}), 'front');
  assert.equal(getPortraitGaze(NaN, 0, bounds), 'front');
});
