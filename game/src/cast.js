// Charge, flight, sinking and lure movement keep casting physical and readable.
import { SURFACE, getGear } from './config.js';
export function createCast() { return {charging:false,power:0.5,chargeAge:0,flight:0,fromX:350,toX:760,aimY:430}; }
export function chargeCast(s,dt,input) {
  const c=s.cast; c.chargeAge+=dt; c.power=0.25+0.75*(0.5+Math.sin(c.chargeAge*3.7-Math.PI/2)*0.5);
  const maxX=Math.min(1150,s.boatX+140+c.power*510*getGear(s).rod.range);
  c.toX=Number.isFinite(input.aimX)&&input.aimX>s.boatX+80?Math.min(maxX,Math.max(s.boatX+150,input.aimX)):maxX;
  c.fromX=s.boatX+40; c.aimY=SURFACE;
}
export function launchCast(s) {
  const c=s.cast, range=getGear(s).rod.range;
  c.charging=false; c.flight=0; c.fromX=s.boatX+40;
  c.toX=Math.max(s.boatX+150,Math.min(c.toX,1150,s.boatX+140+c.power*510*range));
  s.phase='cast'; s.casts++; s.events.push({type:'cast',x:c.fromX,y:SURFACE-70});
}
export function updateCastFlight(s,dt) {
  const c=s.cast; c.flight+=dt*1.25;
  const t=Math.min(1,c.flight); s.lure.x=c.fromX+(c.toX-c.fromX)*t; s.lure.y=SURFACE-80*(1-t)-Math.sin(t*Math.PI)*160;
  if(t>=1) { s.phase='wait';s.waitRemaining=s.nextDelay;s.waitElapsed=0;s.lure.y=SURFACE+8;s.lure.depth=0;s.events.push({type:'plip',x:s.lure.x,y:SURFACE}); }
}
export function sinkLure(s,dt) {
  const sink=getGear(s).lure.sink;
  s.lure.depth+=(s.lure.targetDepth-s.lure.depth)*Math.min(1,dt*sink*4);
  s.lure.y=SURFACE+18+s.lure.depth*300;
  if(s.weather==='breeze') s.lure.x=Math.min(1135,s.lure.x+Math.sin(s.elapsed*0.6)*dt*3);
}
export function twitchLure(s) {
  s.twitchAge=0;s.lure.y-=12;s.events.push({type:'twitch',x:s.lure.x,y:SURFACE});
  if(s.fish?.species.behavior==='greedy') s.waitRemaining=Math.max(0.5,s.waitRemaining-1.2);
}
