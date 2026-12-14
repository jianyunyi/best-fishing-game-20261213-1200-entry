// A strain budget rewards alternating pressure with a little slack.
export function createFight(fish,distance=58) {
  return {legendary:fish?.species?.id==="sturgeon",tension:0.28,redTime:0,distance,initialDistance:distance,stamina:1,elapsed:0,progress:0,surge:false,snag:0,status:"fighting"};
}
export function updateFight(fight,dt,reeling,{strength=1,temper=1,weight=2,depth=0.5,rain=false}={}) {
  if(fight.status!=='fighting') return fight.status;
  fight.elapsed+=dt;
  const wave=Math.sin(fight.elapsed*1.65+weight)+Math.sin(fight.elapsed*0.67)*0.4;
  fight.surge=wave>0.7&&fight.stamina>0.15;
  fight.snag=depth>0.72&&fight.surge?Math.min(1,fight.snag+dt*0.15):Math.max(0,fight.snag-dt*(reeling?0.12:0.55));
  const load=(0.185+(fight.surge?0.19:0)+fight.snag*0.16+Math.min(0.09,weight*0.008))*temper/strength;
  fight.tension=Math.max(0.04,Math.min(1.15,fight.tension+dt*(reeling?load:-0.46)*(rain?1.25:1)));
  fight.redTime=fight.tension>0.91?fight.redTime+dt:Math.max(0,fight.redTime-dt*1.7);
  if(fight.redTime>=1.8) { fight.status='snapped';return 'snapped'; }
  if(reeling) {
    fight.stamina=Math.max(0,fight.stamina-dt*(0.064+fight.tension*0.038));
    const efficiency=(fight.tension>0.92?0.55:1)*(1-fight.snag*0.55);
    fight.distance-=dt*(4.1+(1-fight.stamina)*3.4)*efficiency/Math.max(0.8,Math.sqrt(weight/3));
  } else {
    fight.stamina=Math.min(1,fight.stamina+dt*0.019);
    fight.distance=Math.min(fight.initialDistance+14,fight.distance+dt*(fight.surge?2.5:0.7));
  }
  fight.progress=Math.max(0,Math.min(1,1-fight.distance/fight.initialDistance));
  if(fight.distance<=3) {fight.distance=0;fight.progress=1;fight.status='landed';return 'landed';}
  return 'fighting';
}
