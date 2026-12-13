import test from 'node:test';
import assert from 'node:assert/strict';
import { createDay, startDay, forceBite, actionPress, updateDay, keepCatch } from '../game/src/state.js';

test('landing keeps the fish visible through a short creel arc and gives trophy catches impact', () => {
  const s = createDay(12);
  startDay(s);forceBite(s,'pike');s.fish.weight=6;actionPress(s);
  s.fight.distance=3.01;
  updateDay(s,.05,{held:true});

  assert.equal(s.phase,'landed');
  assert.equal(s.landingFish.species.id,'pike');
  assert.equal(s.landingAge,0);
  assert.equal(s.creelPopAge,0);
  assert.equal(s.impactShake,4);
  assert.equal(s.impactFlash,1);

  updateDay(s,.05,{held:false});
  assert.equal(s.landingAge,.05);
  assert.equal(s.creelPopAge,.05);
  assert(s.impactShake>0&&s.impactShake<4);
  assert(s.impactFlash>0&&s.impactFlash<1);
  updateDay(s,.06,{held:false});
  assert.equal(s.impactShake,0);
  assert.equal(s.impactFlash,0);
  keepCatch(s);
  assert.equal(s.landingFish,null);
});

test('ordinary catches do not trigger trophy screen effects', () => {
  const s = createDay(13);
  startDay(s);forceBite(s,'carp');s.fish.weight=4;actionPress(s);
  s.fight.distance=3.01;updateDay(s,.05,{held:true});
  assert.equal(s.phase,'landed');
  assert.equal(s.impactShake,0);
  assert.equal(s.impactFlash,0);
  updateDay(s,.04,{held:false});
  assert.equal(s.impactShake,0);
  assert.equal(s.impactFlash,0);
});
