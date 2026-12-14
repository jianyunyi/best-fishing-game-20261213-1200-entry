import test from "node:test";
import assert from "node:assert/strict";
import { createDay, forceBite, actionPress, updateDay } from "../game/src/state.js";
import { biteDelay, biteTable } from "../game/src/lake.js";
import { createFight, updateFight } from "../game/src/fight.js";
import { recordCatch } from "../game/src/economy.js";
import { getSpecies } from "../game/src/config.js";

const trout = {species:getSpecies("trout"),weight:2,length:48};

test("golden Deep Hole sturgeon triggers a legendary fight and leap burst",()=>{
  const odds=(spot,time)=>biteTable(spot,time).find(row=>row.species.id==="sturgeon").weight;
  assert.ok(odds(2,1000)>0);
  assert.equal(odds(1,1000)+odds(2,700),0);
  const state=createDay(1);
  forceBite(state,"sturgeon");actionPress(state);
  assert.equal(state.fight.legendary,true);
  assert.equal(createFight(trout).legendary,false);
  for(let frame=0;frame<20;frame++)updateDay(state,.05);
  assert.equal(state.events.filter(event=>event.type==="splash").length,1);
});

test("rain shortens the wait and speeds tension changes in both directions",()=>{
  const state=createDay(2);
  state.rng=()=>.5;
  assert.equal(biteDelay({...state,weather:"rain"}),biteDelay({...state,weather:"calm"})*.8);
  for(const held of [true,false]) {
    const dry=createFight(trout),wet=createFight(trout);
    updateFight(dry,.05,held);updateFight(wet,.05,held,{rain:true});
    assert.ok(Math.abs(wet.tension-.28)>Math.abs(dry.tension-.28));
  }
});

test("consecutive landings pay up to 1.5 times base and missed strikes reset",()=>{
  const state=createDay(3);
  const values=Array.from({length:7},()=>recordCatch(state,trout).value);
  assert.deepEqual(values,[30,33,36,39,42,45,45]);
  forceBite(state,"perch");state.biteAge=state.biteWindow;updateDay(state,.05);
  assert.equal(state.streak,0);
  assert.equal(recordCatch(state,trout).value,30);
});

test("record cards include first catches, ties and improvements by species",()=>{
  const state=createDay(4);
  const records=[2,1.8,2,2.3,2.2].map(weight=>recordCatch(state,{...trout,weight}).record);
  assert.deepEqual(records,[true,false,true,true,false]);
  assert.equal(recordCatch(state,{species:getSpecies("minnow"),weight:.2}).record,true);
});
