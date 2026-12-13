// A tiny reproducible random stream: every cast and screenshot starts from a seed.
export function hashSeed(seed) {
  const value=String(seed); let h=2166136261;
  for(let i=0;i<value.length;i++) { h^=value.charCodeAt(i); h=Math.imul(h,16777619); }
  return h>>>0;
}
export function seededRandom(seed) {
  let a=hashSeed(seed);
  return function random() {
    a+=0x6d2b79f5; let t=a;
    t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
export const createRng=seededRandom;
export function randomBetween(rng,min,max) { return min+(max-min)*rng(); }
export function weightedChoice(rng,entries) {
  const total=entries.reduce((sum,row)=>sum+row.weight,0);
  if(total<=0) return entries[0]?.species;
  let draw=rng()*total;
  for(const row of entries) { draw-=row.weight; if(draw<=0) return row.species; }
  return entries[entries.length-1].species;
}
