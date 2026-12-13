import test from 'node:test';
import assert from 'node:assert/strict';
import { dockStampMessage } from '../game/src/render-hud.js';

test('dock stamp stays numerically consistent with the 120-coin fee', () => {
  assert.equal(dockStampMessage(86), '34 TO GO');
  assert.equal(dockStampMessage(0), '120 TO GO');
  assert.equal(dockStampMessage(120), 'FEE PAID');
  assert.equal(dockStampMessage(167), 'FEE PAID');
});
