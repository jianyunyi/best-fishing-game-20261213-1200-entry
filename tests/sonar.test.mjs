import test from 'node:test';
import assert from 'node:assert/strict';
import { sonarStyle } from '../game/src/render-water.js';

test('sonar rings encode temperament with fast nibbler, slow predator and broken shy patterns',()=>{
  const nibbler=sonarStyle('nibbler'),predator=sonarStyle('predator'),shy=sonarStyle('shy');
  assert.deepEqual(nibbler,{color:'#FFE14D',period:.42,dashed:false,spread:24});
  assert.deepEqual(predator,{color:'#FF6A4D',period:2.6,dashed:false,spread:53});
  assert.deepEqual(shy,{color:'#d5e8e8',period:1.65,dashed:true,spread:38});
  assert.equal(sonarStyle('greedy').color,'#FFE14D');
});
