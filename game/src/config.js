// The lake's species, tackle and color journey, shared by simulation and drawing.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const SURFACE = 310;
export const DOCK_FEE = 120;
export const DAY_START = 340;
export const DAY_END = 1160;
export const SPECIES = [
  { id:'minnow', name:'Ember Minnow', color:'#edaa64', accent:'#ffdf9c', shape:'minnow', behavior:'nibbler', weight:[0.18,0.65], length:[15,27], value:11, rarity:1, depth:0.2 },
  { id:'perch', name:'Reed Perch', color:'#b4c378', accent:'#ea9f5c', shape:'perch', behavior:'nibbler', weight:[0.55,1.8], length:[24,43], value:12, rarity:1, depth:0.4 },
  { id:'pike', name:'Glass Pike', color:'#9abf9a', accent:'#e1e7ad', shape:'pike', behavior:'predator', weight:[2.4,6.8], length:[63,104], value:10, rarity:2, depth:0.5 },
  { id:'carp', name:'Moon Carp', color:'#bdc9d2', accent:'#f4dbaf', shape:'carp', behavior:'shy', weight:[1.2,4.2], length:[35,63], value:9, rarity:2, depth:0.55 },
  { id:'catfish', name:'Cedar Catfish', color:'#8b9fa5', accent:'#dbbf8f', shape:'catfish', behavior:'shy', weight:[2.1,5.8], length:[47,84], value:9, rarity:2, depth:0.85 },
  { id:'trout', name:'Sunspot Trout', color:'#cfb796', accent:'#e77e64', shape:'trout', behavior:'greedy', weight:[1.1,3.7], length:[35,65], value:15, rarity:3, depth:0.45 },
  { id:'eel', name:'Lantern Eel', color:'#a5c6bf', accent:'#f8dfa0', shape:'eel', behavior:'greedy', weight:[1.4,4.1], length:[69,113], value:18, rarity:3, depth:0.45 },
  { id:'sturgeon', name:'Old Mother Sturgeon', color:'#98a8b6', accent:'#d7d5bc', shape:'sturgeon', behavior:'predator', weight:[8.5,18.5], length:[128,204], value:13, rarity:4, depth:0.9 },
];
export const SPOTS = [
  { id:'reeds', name:'Reed Shallows', hint:'MINNOW · PERCH · CARP', description:'Warm shallows. Tiny taps, quick bites.', glyphs:['minnow','perch','carp'], depth:0.35, x:310 },
  { id:'cedar', name:'Fallen Cedar', hint:'PERCH · PIKE · TROUT', description:'Predators circle the old branches.', glyphs:['perch','pike','trout'], depth:0.62, x:345 },
  { id:'deep', name:'The Deep Hole', hint:'CATFISH · CARP · STURGEON', description:'Sink slowly. Old Mother wakes at gold.', glyphs:['catfish','carp','sturgeon'], depth:0.95, x:285 },
  { id:'dock', name:'Lantern Dock', hint:'CARP · TROUT · LANTERN EEL', description:'A warm light calls the evening fish.', glyphs:['carp','trout','eel'], depth:0.55, x:330 },
];
export const RODS = [
  { id:'willow', name:'Bent Willow', price:0, range:0.78, description:'A patient first rod', tier:0 },
  { id:'ash', name:'Ash Wanderer', price:32, range:1.02, description:'+30% cast range', tier:1 },
  { id:'heron', name:'Heron Carbon', price:78, range:1.3, description:'+65% cast range', tier:2 },
];
export const LINES = [
  { id:'flax', name:'Flax Thread', price:0, strength:1, description:'A light, honest line', tier:0 },
  { id:'braid', name:'River Braid', price:28, strength:1.28, description:'28% less strain', tier:1 },
  { id:'silk', name:'Moonspun Silk', price:65, strength:1.65, description:'65% more strength', tier:2 },
];
export const LURES = [
  { id:'copper', name:'Copper Spoon', price:0, sink:0.11, bonus:'greedy', description:'Flash & flutter', tier:0 },
  { id:'reed', name:'Reed Fly', price:18, sink:0.055, bonus:'nibbler', description:'Gentle surface drift', tier:1 },
  { id:'stone', name:'Glow Jig', price:36, sink:0.19, bonus:'predator', description:'Fast sink · deep glow', tier:2 },
];
export const LANTERN = { id:'lantern', name:'Keeper’s Lantern', price:24, description:'Evening bite bonus' };
export const PALETTES = [
  { at:340, sky:'#e8bca6', horizon:'#f7dcac', hill:'#9ba6a3', far:'#b7afb0', water:'#639e9e', deep:'#203f59', light:'#ffe0ae' },
  { at:720, sky:'#9bbfc3', horizon:'#e5ddbc', hill:'#6f9595', far:'#9bb5ae', water:'#519a9e', deep:'#163f57', light:'#fff2cc' },
  { at:1062, sky:'#c69988', horizon:'#f8cd86', hill:'#9b9b8a', far:'#b8a695', water:'#6a9c98', deep:'#25455a', light:'#ffdd98' },
  { at:1160, sky:'#777689', horizon:'#c8a5a2', hill:'#626b7c', far:'#8d8494', water:'#527e88', deep:'#25354e', light:'#efcba5' },
];
export function getSpecies(id) { return SPECIES.find(f=>f.id===id) || SPECIES[0]; }
export function getGear(s) {
  return { rod:RODS.find(g=>g.id===s.equipped.rod)||RODS[0], line:LINES.find(g=>g.id===s.equipped.line)||LINES[0], lure:LURES.find(g=>g.id===s.equipped.lure)||LURES[0] };
}
