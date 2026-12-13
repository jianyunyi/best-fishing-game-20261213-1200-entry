// Time, weather and habitat decide what lives under the bobber.
import { SPECIES, SPOTS, DAY_END } from './config.js';
import { weightedChoice } from './rng.js';
export function timeBand(minutes) {
  return minutes<480?'dawn':minutes<930?'midday':minutes<1110?'golden':'dusk';
}
export function formatTime(minutes) {
  const n=Math.floor(minutes); return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
}
export function weatherAt(minutes,seed=0) {
  const cycle=(Math.floor((minutes-340)/205)+(Number(seed)||0)%3)%4;
  return ['calm','breeze','calm','rain'][cycle];
}
export function biteTable(spotIndex,minutes,{lure='copper',depth=0.5,luck=0,lantern=false}={}) {
  const spot=SPOTS[spotIndex]||SPOTS[0], band=timeBand(minutes);
  const bases=[{minnow:9,perch:7,carp:3,trout:1},{perch:5,pike:6,catfish:2,trout:4},{carp:4,catfish:8,pike:2,sturgeon:0.15},{minnow:3,carp:6,trout:3,eel:0}][spotIndex]||{};
  return SPECIES.map(species=>{
    let weight=bases[species.id]||0;
    if(species.id==='eel') weight=spot.id==='dock'&&band==='dusk'?12:band==='golden'&&spot.id==='dock'?3:0;
    if(species.id==='sturgeon') weight=spot.id==='deep'&&band==='golden'?3.5+luck*3:0;
    if(band==='dawn'&&['minnow','trout','carp'].includes(species.id)) weight*=1.5;
    if(band==='midday'&&['catfish','carp'].includes(species.id)) weight*=1.4;
    if(band==='golden') weight*=1.3;
    weight*=Math.max(0.2,1-Math.abs(species.depth-depth)*0.9);
    if((lure==='reed'&&species.behavior==='nibbler')||(lure==='copper'&&species.behavior==='greedy')||(lure==='stone'&&species.behavior==='predator')) weight*=1.5;
    if(lantern&&band==='dusk') weight*=1.65;
    if(species.rarity>=3) weight*=1+luck;
    return {species,weight};
  });
}
export function chooseFish(rng,spot,time,options) { return weightedChoice(rng,biteTable(spot,time,options)); }
export function biteDelay(s) {
  const band=timeBand(s.time), factor=s.spot===0?0.72:s.spot===2?1.35:1;
  return (4+s.rng()*4)*factor*(band==='golden'?0.72:1)*(s.weather==='rain'?0.8:1)*(s.inventory.lantern&&band==='dusk'?0.7:1);
}
export function advanceClock(s,minutes) {
  s.time=Math.min(DAY_END,s.time+minutes); s.weather=weatherAt(s.time,s.seed);
}
