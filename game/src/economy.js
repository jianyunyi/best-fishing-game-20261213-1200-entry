// Kept fish pay the fee; released fish make the next unusual bite more likely.
import { DOCK_FEE, RODS, LINES, LURES, LANTERN } from './config.js';
export function fishValue(fish) { return Math.round(fish.weight*fish.species.value*(fish.trophy?1.2:1)); }
export function recordCatch(s,fish,released=false) {
  const first=!s.caught[fish.species.id];
  const record=fish.weight>=(s.caught[fish.species.id]?.best||0);
  s.streak++;
  const multiplier=1+Math.min(5,s.streak-1)*.1;
  const value=released?0:Math.round(fishValue(fish)*multiplier);
  const entry={id:s.ledger.length+1,time:s.time,species:fish.species,weight:fish.weight,length:fish.length,value,released,trophy:fish.trophy,newSpecies:first,record,multiplier};
  s.ledger.push(entry);s.landed++;
  s.caught[fish.species.id]={count:(s.caught[fish.species.id]?.count||0)+1,best:Math.max(fish.weight,s.caught[fish.species.id]?.best||0)};
  if(released) s.luck=Math.min(1.6,s.luck+0.25);
  else {s.creel.push(entry);s.coins+=entry.value;s.totalWeight+=entry.weight;s.earned+=entry.value;}
  if(!s.bestFish||entry.weight>s.bestFish.weight)s.bestFish=entry;
  s.lastCatch=entry;return entry;
}
export function purchaseGear(s,type,id) {
  const list=type==='rod'?RODS:type==='line'?LINES:type==='lure'?LURES:type==='lantern'?[LANTERN]:[];
  const item=list.find(row=>row.id===id); if(!item) return false;
  if(type==='lantern'&&s.inventory.lantern) return false;
  const owned=type!=='lantern'&&s.inventory[type].includes(id);
  if(!owned&&s.coins<item.price) {s.notice='A little more fishing first.';return false;}
  if(!owned) {s.coins-=item.price;s.spent+=item.price;if(type==='lantern')s.inventory.lantern=true;else s.inventory[type].push(id);}
  if(type!=='lantern')s.equipped[type]=id;
  s.notice=`${item.name} ${owned?'equipped':'ready for the lake'}.`;s.events.push({type:'coins'});return true;
}
export function summarizeDay(s) {
  const species=Object.keys(s.caught).length, paid=s.coins>=DOCK_FEE;
  const grade=s.coins>=240&&species>=6?'S':paid&&species>=4?'A':paid?'B':'C';
  return {grade,paid,coins:s.coins,earned:s.earned,spent:s.spent,fee:DOCK_FEE,short:Math.max(0,DOCK_FEE-s.coins),profit:s.coins-DOCK_FEE,totalWeight:s.totalWeight,species,landed:s.landed,bestFish:s.bestFish,casts:s.casts,bites:s.bites};
}
