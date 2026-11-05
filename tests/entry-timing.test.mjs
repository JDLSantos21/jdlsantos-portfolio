import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getEntryMinimumRemaining } from '../src/lib/entry.ts';

test('a cached avatar waits only until 600ms from the visible entrance boot', () => {
  assert.equal(getEntryMinimumRemaining(100, 100), 600);
  assert.equal(getEntryMinimumRemaining(100, 350), 350);
  assert.equal(getEntryMinimumRemaining(100, 699), 1);
});

test('a slow avatar receives no additional delay after its own load', () => {
  assert.equal(getEntryMinimumRemaining(100, 700), 0);
  assert.equal(getEntryMinimumRemaining(100, 2700), 0);
});

test('invalid timing cannot create an unbounded wait', () => {
  assert.equal(getEntryMinimumRemaining(NaN, 100), 0);
  assert.equal(getEntryMinimumRemaining(100, Infinity), 0);
  assert.equal(getEntryMinimumRemaining(200, 100), 600);
});
