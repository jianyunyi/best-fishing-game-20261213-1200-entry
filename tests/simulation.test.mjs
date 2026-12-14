// Behavioral checks for the fishing rules, independent of canvas or browser timing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { seededRandom, hashSeed } from '../game/src/rng.js';
import { SPECIES, SPOTS } from '../game/src/config.js';
import { biteTable } from '../game/src/lake.js';
import { createFish } from '../game/src/fish.js';
import { createFight, updateFight } from '../game/src/fight.js';
import { createDay, startDay, startCharge, releaseCast, updateDay, forceBite, actionPress, keepCatch, releaseCatch, stageShot, setSpot } from '../game/src/state.js';
import { recordCatch, summarizeDay, purchaseGear } from '../game/src/economy.js';
import './landing.test.mjs';
import './encounters.test.mjs';
import './render-labels.test.mjs';
import './sonar.test.mjs';

test('random stream repeats exactly and different seeds diverge',()=>{
  const a=seededRandom('glassmere'),b=seededRandom('glassmere'),c=seededRandom('reed');
  const sequence=Array.from({length:128},()=>a());
  assert.deepEqual(sequence,Array.from({length:128},()=>b()));
  assert.notDeepEqual(sequence,Array.from({length:128},()=>c()));
  assert.equal(hashSeed('glassmere'),hashSeed('glassmere'));assert(sequence.every(n=>n>=0&&n<1));
});
test('every species has a viable habitat and time; eel and Old Mother keep their hours',()=>{
  const reachable=new Set();
  for(let spot=0;spot<SPOTS.length;spot++)for(const time of [360,720,1062,1140]) {
    const table=biteTable(spot,time);assert(table.some(row=>row.weight>0));assert(table.every(row=>Number.isFinite(row.weight)&&row.weight>=0));
    for(const row of table)if(row.weight>0)reachable.add(row.species.id);
  }
  assert.deepEqual([...reachable].sort(),SPECIES.map(f=>f.id).sort());
  assert.equal(biteTable(2,720).find(row=>row.species.id==='sturgeon').weight,0);
  assert(biteTable(2,1062).find(row=>row.species.id==='sturgeon').weight>0);
  assert.equal(biteTable(3,360).find(row=>row.species.id==='eel').weight,0);
});
test('red tension must be sustained before a line snaps',()=>{
  const f=createFight({});f.tension=0.95;
  assert.equal(updateFight(f,0.5,true,{weight:6}),'fighting');
  assert.equal(updateFight(f,0.5,false,{weight:6}),'fighting');assert.equal(f.redTime,0);
  const doomed=createFight({});doomed.tension=1;
  for(let i=0;i<17;i++)assert.equal(updateFight(doomed,0.1,true,{weight:6}),'fighting');
  assert.equal(updateFight(doomed,0.2,true,{weight:6}),'snapped');
});
test('reading tension and giving line lands even a heavy fish',()=>{
  const fight=createFight({},62);let reel=true;
  for(let i=0;i<2400&&fight.status==='fighting';i++) {
    if(fight.tension>0.78)reel=false;if(fight.tension<0.34)reel=true;
    updateFight(fight,1/60,reel,{weight:6,temper:1.1,strength:1.28});
  }
  assert.equal(fight.status,'landed');assert.equal(fight.distance,0);
});
test('a decent diverse day can pay the fee and buying gear changes equipment',()=>{
  const s=createDay(17);const rng=seededRandom(17);
  for(const id of ['perch','pike','trout','carp','catfish','trout','pike','perch']) {
    const f=createFish(rng,SPECIES.find(x=>x.id===id));recordCatch(s,f);
  }
  assert(s.coins>=120);assert.equal(summarizeDay(s).paid,true);
  const before=s.coins;assert.equal(purchaseGear(s,'line','braid'),true);assert.equal(s.coins,before-28);assert.equal(s.equipped.line,'braid');
});
test('deep snags add drag and giving line frees the snag',()=>{
  const caught=createFight({},62),free=createFight({},62);
  caught.snag=.8;
  updateFight(caught,.1,true,{weight:5,depth:.9});
  updateFight(free,.1,true,{weight:5,depth:.3});
  assert(caught.tension>free.tension);assert(caught.distance>free.distance);
  const before=caught.snag;
  updateFight(caught,.2,false,{weight:5,depth:.9});
  assert(caught.snag<before);
});
test('a snapped line loses its equipped premium lure and ties on a spare',()=>{
  const s=createDay(7319);startDay(s);forceBite(s,'pike');actionPress(s);
  s.inventory.lure.push('stone');s.equipped.lure='stone';s.fight.tension=1.05;s.fight.redTime=1.79;
  updateDay(s,.03,{held:true});
  assert.equal(s.phase,'aim');assert.equal(s.lostLures,1);assert.equal(s.equipped.lure,'copper');
  assert(!s.inventory.lure.includes('stone'));
});
test('cast, bite, hook, deliberate reel and keep form a counted catch',()=>{
  const s=createDay(492);startDay(s);startCharge(s);
  for(let i=0;i<35;i++)updateDay(s,1/60,{held:true,aimX:800});
  releaseCast(s);assert.equal(s.phase,'cast');
  for(let i=0;i<60;i++)updateDay(s,1/60,{held:false});
  assert.equal(s.phase,'wait');forceBite(s,'perch');actionPress(s);assert.equal(s.phase,'fight');
  let reel=true;
  for(let i=0;i<3600&&s.phase==='fight';i++) {
    if(s.fight.tension>0.78)reel=false;if(s.fight.tension<0.32)reel=true;
    updateDay(s,1/60,{held:reel});
  }
  assert.equal(s.phase,'landed');assert.equal(s.creel.length,1);assert.equal(s.ledger.length,1);assert(s.coins>0);
  keepCatch(s);assert.equal(s.phase,'aim');assert.equal(s.landed,1);
});
test('natural waiting leads to a readable bite, and an unanswered strike loses bait',()=>{
  const s=createDay(41);startDay(s);startCharge(s);
  for(let i=0;i<30;i++)updateDay(s,1/60,{held:true,aimX:820});releaseCast(s);
  for(let i=0;i<1000&&s.phase!=='bite';i++)updateDay(s,1/60,{held:false});
  assert.equal(s.phase,'bite');assert(s.tell.length>0);assert.equal(s.bites,1);
  for(let i=0;i<150;i++)updateDay(s,1/60,{held:false});
  assert.equal(s.phase,'aim');assert.equal(s.coins,0);assert.equal(s.creel.length,0);assert.match(s.notice,/Bait stolen/);
});
test('releasing a landed catch removes its money and rewards future luck',()=>{
  const s=createDay(24),f=createFish(s.rng,SPECIES[2]);recordCatch(s,f);s.phase='landed';
  const worth=s.coins;assert(worth>0);releaseCatch(s);
  assert.equal(s.phase,'aim');assert.equal(s.coins,0);assert.equal(s.creel.length,0);assert.equal(s.ledger.length,1);
  assert.equal(s.ledger[0].released,true);assert.equal(s.ledger[0].value,0);assert(s.luck>0);assert.equal(s.landed,1);
});
test('bought tackle changes cast distance, sink speed and fighting strain',()=>{
  const short=createDay(18),long=createDay(18);short.coins=long.coins=200;
  purchaseGear(long,'rod','heron');purchaseGear(long,'line','silk');purchaseGear(long,'lure','stone');
  for(const s of [short,long]) {
    startDay(s);startCharge(s);for(let i=0;i<52;i++)updateDay(s,1/60,{held:true,aimX:1200});
  }
  const preview=long.cast.toX;assert(long.cast.toX>short.cast.toX+100);
  releaseCast(short);releaseCast(long);assert.equal(long.cast.toX,preview);
  for(let i=0;i<180;i++) {updateDay(short,1/60,{held:false});updateDay(long,1/60,{held:false});}
  assert(long.lure.depth>short.lure.depth);
  const a=createFight({},70),b=createFight({},70);
  for(let i=0;i<90;i++) {updateFight(a,1/60,true,{strength:1,weight:3});updateFight(b,1/60,true,{strength:1.65,weight:3});}
  assert(b.tension<a.tension);
});
test('staged ledger and dusk reconcile every catch with the day totals',()=>{
  for(const shot of ['cover','ledger','dusk']) {
    const s=createDay(57);stageShot(s,shot);
    assert.equal(s.ledger.reduce((sum,row)=>sum+row.value,0),s.earned);
    assert.equal(s.earned-s.spent,s.coins);
    assert(Math.abs(s.creel.reduce((sum,row)=>sum+row.weight,0)-s.totalWeight)<0.00001);
  }
});
test('a whole day with natural encounters reaches dusk with a paid fee',()=>{
  const s=createDay(7319);startDay(s);let reel=true,lastTravel=-1;
  for(let frame=0;frame<24000&&s.phase!=='summary';frame++) {
    if(s.phase==='aim') {
      if(lastTravel!==s.landed) {
        lastTravel=s.landed;setSpot(s,s.time>1090?3:s.landed%3);
      }
      if(!s.cast.charging)startCharge(s);
      if(s.cast.chargeAge>.8)releaseCast(s);
    } else if(s.phase==='bite') {actionPress(s);reel=true;}
    else if(s.phase==='fight') {
      if(s.fight.tension>.75)reel=false;if(s.fight.tension<.3)reel=true;
    } else if(s.phase==='landed')keepCatch(s);
    updateDay(s,.05,{held:s.phase==='fight'?reel:false,aimX:1000});
  }
  assert.equal(s.phase,'summary');assert(s.landed>=6);assert(s.coins>=120);
  assert.equal(s.summary.paid,true);assert.equal(s.summary.coins,s.coins);
});
