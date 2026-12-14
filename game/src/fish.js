// Species have readable approach tells and individual size, stamina and temper.
import { SURFACE } from './config.js';
import { randomBetween } from './rng.js';
export function createFish(rng,species,x=780,y=450) {
  const size=rng(), weight=species.weight[0]+(species.weight[1]-species.weight[0])*Math.pow(size,1.5);
  return {species,x,y,weight:Math.round(weight*100)/100,length:Math.round(species.length[0]+(species.length[1]-species.length[0])*size),size,
    trophy:size>0.88,temper:randomBetween(rng,0.8,1.25),stamina:1,facing:-1,tell:species.behavior,angle:0,jumping:false};
}
export function updateApproach(s,dt) {
  const fish=s.fish, lure=s.lure;
  if(!fish) return;
  const behavior=fish.species.behavior, t=s.waitElapsed||0;
  const circle=behavior==='predator'||behavior==='shy';
  const targetX=lure.x+(circle?Math.cos(t*1.8)*62:Math.sin(t*2)*12);
  const targetY=lure.y+(circle?Math.sin(t*1.8)*18:15);
  fish.x+=(targetX-fish.x)*Math.min(1,dt*0.8); fish.y+=(targetY-fish.y)*Math.min(1,dt*0.8);
  fish.facing=targetX>fish.x?1:-1; fish.angle=Math.sin(t*2)*0.06;
  if(behavior==='shy'&&s.twitchAge<0.4) { s.waitRemaining+=dt*1.8; s.notice='Moonlight patience. Let the lure rest.'; }
  if(behavior==='greedy'&&s.twitchAge<0.4) s.waitRemaining-=dt*2;
  s.tell=behavior==='nibbler'?'Tiny taps. Wait for the dip.':behavior==='predator'?'A shadow circles. Watch the float.':behavior==='shy'?'Keep still. Let it come to you.':'A flash follows. Tap to twitch.';
}
export function positionFightingFish(s,dt) {
  const f=s.fish, fight=s.fight;
  if(!f||!fight) return;
  const run=Math.sin(fight.elapsed*1.8)*22;
  const x=s.boatX+100+fight.distance*7+run;
  const leap=Math.sin(fight.elapsed*1.45);
  const rising=f.species.rarity>=2&&leap>0.87;
  if(fight.legendary&&rising&&!f.jumping)s.events.push({type:"splash",x:f.x,y:SURFACE});
  f.jumping=rising;
  const y=f.jumping?SURFACE-30-(leap-0.87)*520:SURFACE+55+Math.sin(fight.elapsed*1.1)*42;
  f.x+=(Math.min(1120,x)-f.x)*Math.min(1,dt*5); f.y+=(y-f.y)*Math.min(1,dt*6);
  f.angle=f.jumping?.32:Math.sin(fight.elapsed*2)*0.12;
  f.facing=-1;
}
