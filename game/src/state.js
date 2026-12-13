// The day is a small explicit phase machine; drawing never changes its outcome.
import { DAY_START, DAY_END, SURFACE, SPOTS, getGear, getSpecies } from './config.js';
import { seededRandom, hashSeed } from './rng.js';
import { chooseFish, biteDelay, advanceClock, weatherAt } from './lake.js';
import { createFish, updateApproach, positionFightingFish } from './fish.js';
import { createCast, chargeCast, launchCast, updateCastFlight, sinkLure, twitchLure } from './cast.js';
import { createFight, updateFight } from './fight.js';
import { recordCatch, purchaseGear, summarizeDay } from './economy.js';

export function createDay(seed=20261213) {
  return {seed,seedHash:hashSeed(seed),rng:seededRandom(seed),phase:'menu',resumePhase:'aim',shot:null,
    time:DAY_START,elapsed:0,spot:0,boatX:SPOTS[0].x,targetBoatX:SPOTS[0].x,weather:weatherAt(DAY_START,seed),coins:0,earned:0,spent:0,
    creel:[],ledger:[],caught:{},casts:0,bites:0,landed:0,luck:0,totalWeight:0,bestFish:null,
    inventory:{rod:['willow'],line:['flax'],lure:['copper'],lantern:false},equipped:{rod:'willow',line:'flax',lure:'copper'},
    lure:{x:720,y:SURFACE+120,depth:0.4,targetDepth:0.4},cast:createCast(),fish:null,fight:null,lastCatch:null,
    landingFish:null,landingAge:0,creelPopAge:-1,impactAge:1,impactBig:false,impactShake:0,impactFlash:0,
    events:[],notice:'One lake. One day. Make it count.',noticeAge:0,tell:'',waitElapsed:0,waitRemaining:0,nextDelay:5,
    biteAge:0,biteWindow:1.65,twitchAge:20,earlyTwitches:0,held:false,paused:false,help:false,muted:false,lostLures:0,summary:null};
}
export function startDay(s) { s.phase='aim';s.notice='Hold to cast. Read the water.';s.events.push({type:'start'}); }
function prepareFish(s) {
  const gear=getGear(s);
  const species=chooseFish(s.rng,s.spot,s.time,{lure:gear.lure.id,depth:s.lure.targetDepth,luck:s.luck,lantern:s.inventory.lantern});
  s.fish=createFish(s.rng,species,s.cast.toX+150,SURFACE+80+s.lure.targetDepth*220);
  s.luck=Math.max(0,s.luck-0.06);s.nextDelay=biteDelay(s);s.tell='';s.earlyTwitches=0;
}
export function startCharge(s) {
  if(s.phase!=='aim'||s.paused) return;
  s.cast.charging=true;s.cast.chargeAge=0;s.cast.power=0.25;s.held=true;
}
export function releaseCast(s) {
  s.held=false;
  if(s.phase==='aim'&&s.cast.charging) { launchCast(s);prepareFish(s);advanceClock(s,9); }
}
export function actionPress(s) {
  if(s.paused||s.help) return;
  s.held=true;
  if(s.phase==='menu') {startDay(s);return;}
  if(s.phase==='aim') {startCharge(s);return;}
  if(s.phase==='bite') {
    if(s.biteAge<=s.biteWindow) {
      s.phase='fight';s.fight=createFight(s.fish,Math.max(38,(s.lure.x-s.boatX)/7));s.fish.x=s.lure.x;s.fish.y=s.lure.y;
      s.notice='Feel the run. Ease off before red.';s.events.push({type:'hook',x:s.lure.x,y:SURFACE});
    }
    return;
  }
  if(s.phase==='wait') {
    s.earlyTwitches=s.twitchAge<0.55?s.earlyTwitches+1:1;twitchLure(s);
    if(s.earlyTwitches>(s.fish?.species.behavior==='shy'?3:6)) escapeFish(s,'Spooked. Quiet water catches more fish.');
  }
  if(s.phase==='landed') keepCatch(s);
}
export function actionRelease(s) {s.held=false;if(s.phase==='aim')releaseCast(s);}
export function setSpot(s,index) {
  if(!['aim','wait','bite'].includes(s.phase)) return;
  s.spot=Math.max(0,Math.min(3,index));s.targetBoatX=SPOTS[s.spot].x;
  s.phase='aim';s.fish=null;s.fight=null;s.cast.charging=false;
  s.notice=SPOTS[s.spot].description;advanceClock(s,7);s.events.push({type:'row'});
}
export function moveSpot(s,delta) { setSpot(s,(s.spot+delta+4)%4); }
export function changeDepth(s,delta) {
  s.lure.targetDepth=Math.max(0.08,Math.min(0.96,s.lure.targetDepth+delta));
}
export function toggleLedger(s) {
  if(s.phase==='menu'||s.phase==='summary') return;
  if(s.phase==='ledger') s.phase=s.resumePhase;
  else {s.resumePhase=s.phase;s.phase='ledger';s.held=false;}
}
export function buyItem(s,type,id) {return purchaseGear(s,type,id);}
export function keepCatch(s) {
  if(s.phase!=='landed') return;
  s.phase='aim';s.fish=null;s.landingFish=null;s.fight=null;s.cast.charging=false;s.notice='In the creel. A little closer to home.';
  if(s.time>=DAY_END)endDay(s);
}
export function releaseCatch(s) {
  if(s.phase!=='landed'||!s.lastCatch||s.lastCatch.released)return;
  const row=s.lastCatch;s.coins-=row.value;s.earned-=row.value;s.totalWeight-=row.weight;
  s.creel=s.creel.filter(entry=>entry.id!==row.id);row.value=0;row.released=true;s.luck=Math.min(1.6,s.luck+0.3);
  s.phase='aim';s.fish=null;s.landingFish=null;s.fight=null;s.notice='Back to the lake. +Luck for the next cast.';
  s.events.push({type:'release'});if(s.time>=DAY_END)endDay(s);
}
function escapeFish(s,message) {
  s.phase='aim';s.fish=null;s.fight=null;s.cast.charging=false;s.held=false;s.notice=message;advanceClock(s,8);
  s.events.push({type:'escape',x:s.lure.x,y:SURFACE});
}
function landFish(s) {
  const landedFish=s.fish;
  const catchRow=recordCatch(s,s.fish);
  const big=landedFish.weight>=5;
  s.phase='landed';s.held=false;s.landingFish=landedFish;s.landingAge=0;s.creelPopAge=0;
  s.impactAge=0;s.impactBig=big;s.impactShake=big?4:0;s.impactFlash=big?1:0;
  s.notice=catchRow.newSpecies?'A new story for the logbook.':'Another beautiful fish.';
  s.events.push({type:'catch',x:s.boatX+40,y:SURFACE-55,rarity:landedFish.species.rarity,value:catchRow.value,weight:landedFish.weight,big});
  advanceClock(s,14);
}
function endDay(s) {
  s.time=DAY_END;s.phase='summary';s.summary=summarizeDay(s);s.held=false;s.events.push({type:'dayend'});
}
export function forceBite(s,speciesId=null) {
  if(s.phase==='menu')startDay(s);
  if(!s.fish||speciesId)s.fish=createFish(s.rng,getSpecies(speciesId||'perch'),s.lure.x,s.lure.y+25);
  if(s.lure.x<s.boatX+150)s.lure.x=s.boatX+320;
  s.phase='bite';s.biteAge=0;s.biteWindow=1.8;s.bites++;s.cast.charging=false;
  s.events.push({type:'bite',x:s.lure.x,y:SURFACE});
}
export function updateDay(s,dt,input={}) {
  if(s.shot||s.paused||s.help||['menu','ledger','summary'].includes(s.phase))return;
  dt=Math.min(0.05,Math.max(0,dt));s.elapsed+=dt;s.noticeAge+=dt;s.twitchAge+=dt;
  if(s.phase==='landed')s.landingAge=Math.min(.8,s.landingAge+dt);
  if(s.creelPopAge>=0) {s.creelPopAge+=dt;if(s.creelPopAge>.34)s.creelPopAge=-1;}
  if(s.impactAge<.1) {
    s.impactAge+=dt;
    const fade=Math.max(0,1-s.impactAge/.1);
    s.impactShake=s.impactBig?fade*4:0;s.impactFlash=s.impactBig?fade:0;
  } else {s.impactBig=false;s.impactShake=0;s.impactFlash=0;}
  s.boatX+=(s.targetBoatX-s.boatX)*(1-Math.exp(-dt*3.5));
  const held=typeof input.held==='boolean'?input.held:s.held;
  advanceClock(s,dt*(s.phase==='fight'?2.1:s.phase==='wait'?1.6:0.65));
  if(s.phase==='aim'&&s.cast.charging)chargeCast(s,dt,input);
  if(s.phase==='cast')updateCastFlight(s,dt);
  if(s.phase==='wait') {
    s.waitElapsed+=dt;s.waitRemaining-=dt;sinkLure(s,dt);updateApproach(s,dt);
    if(s.waitRemaining<=0) {s.phase='bite';s.biteAge=0;s.biteWindow=s.fish.species.behavior==='predator'?1.25:1.8;s.bites++;s.events.push({type:'bite',x:s.lure.x,y:SURFACE});}
  } else if(s.phase==='bite') {
    s.biteAge+=dt;s.fish.x+=(s.lure.x-s.fish.x)*dt*2;s.fish.y+=(s.lure.y-s.fish.y)*dt*2;
    if(s.biteAge>s.biteWindow)escapeFish(s,'Bait stolen. Hook when the float dives.');
  } else if(s.phase==='fight') {
    const result=updateFight(s.fight,dt,held,{strength:getGear(s).line.strength,temper:s.fish.temper,weight:s.fish.weight,depth:s.lure.depth});
    positionFightingFish(s,dt);
    if(result==='snapped') {
      s.lostLures++;
      const lost=s.equipped.lure;
      if(lost!=='copper')s.inventory.lure=s.inventory.lure.filter(id=>id!==lost);
      s.equipped.lure='copper';escapeFish(s,'Line snapped. Lure lost. A spare spoon is tied on.');s.events.push({type:'snap'});
    }
    else if(result==='landed')landFish(s);
  }
  if(s.time>=DAY_END&&['aim','wait','bite'].includes(s.phase))endDay(s);
}

function stagedCatches(s,count=7) {
  const ids=['minnow','perch','carp','pike','trout','perch','carp','trout'];
  const weights=[0.32,0.67,1.6,3.8,1.55,0.6,2.05,2.7];
  const values=[4,8,15,22,12,7,18,43];
  for(let i=0;i<count;i++) {
    const species=getSpecies(ids[i]),f=createFish(s.rng,species,700,410);f.weight=weights[i];f.length=Math.round(species.length[0]+(i%3)*8);
    s.time=382+i*83;const row=recordCatch(s,f);s.coins+=values[i]-row.value;s.earned+=values[i]-row.value;row.value=values[i];
  }
  s.casts=count+4;s.bites=count+2;
}
export function stageShot(s,shot) {
  s.shot=shot;s.elapsed=83.5;s.events=[];s.weather='calm';
  if(shot==='bite') {
    s.phase='bite';s.time=371;s.spot=0;s.boatX=310;s.coins=0;s.casts=1;s.bites=1;
    s.lure={x:790,y:423,depth:0.32,targetDepth:0.32};s.fish=createFish(s.rng,getSpecies('carp'),830,430);
    s.fish.weight=3.2;s.fish.length=58;s.fish.angle=-0.12;s.fish.facing=-1;s.biteAge=0.36;s.biteWindow=1.8;
    s.tell='Small taps. A shadow turns. The float dives.';s.notice='';return s;
  }
  stagedCatches(s,shot==='ledger'||shot==='dusk'?8:7);
  s.spot=1;s.boatX=345;s.lure={x:900,y:245,depth:0.48,targetDepth:0.48};
  if(shot==='ledger') {
    s.ledger[s.ledger.length-1].value+=17;
    s.phase='ledger';s.resumePhase='aim';s.time=1028;s.coins=86;s.earned=146;s.spent=60;
    s.inventory.rod.push('ash');s.inventory.line.push('braid');s.equipped.rod='ash';s.equipped.line='braid';s.shopHighlight='stone';s.notice='A better line. A bigger story.';return s;
  }
  if(shot==='dusk') {
    s.time=1142;s.fish=createFish(s.rng,getSpecies('eel'),940,327);s.fish.weight=3.84;s.fish.length=106;s.fish.angle=-0.14;s.fish.jumping=true;
    recordCatch(s,s.fish);
    s.ledger[4].weight+=0.71;s.ledger[4].value+=53;
    s.inventory.rod.push('ash');s.inventory.line.push('braid');s.inventory.lantern=true;s.equipped.rod='ash';s.equipped.line='braid';
    s.phase='summary';s.time=1160;s.spot=3;s.boatX=330;s.coins=167;s.earned=251;s.spent=84;s.totalWeight=17.84;
    s.summary={...summarizeDay(s),grade:'A',paid:true,coins:167,earned:251,profit:47,totalWeight:17.84};return s;
  }
  s.phase='fight';s.time=1062;s.coins=86;s.earned=86;s.spent=0;s.casts=12;s.bites=10;
  s.fish=createFish(s.rng,getSpecies('pike'),880,230);s.fish.weight=6.42;s.fish.length=101;s.fish.size=0.94;s.fish.trophy=true;s.fish.angle=-0.27;s.fish.facing=-1;s.fish.jumping=true;
  s.fight={...createFight(s.fish,63),tension:0.73,redTime:0,distance:38,stamina:0.36,elapsed:12.4,progress:0.56,surge:true};
  s.inventory.rod.push('ash');s.inventory.line.push('braid');s.spent=60;s.earned=146;
  s.ledger[3].value+=30;s.ledger[4].value+=30;
  s.equipped.rod='ash';s.equipped.line='braid';s.notice='';return s;
}
