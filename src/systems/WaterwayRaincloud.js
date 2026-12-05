import {DRIZZLE_STAGES,drizzleQuestStage,completeWaterwayBasin} from '../state/QuestSystem.js';
import {hasPersonalRaincloud} from '../world/PersonalRaincloud.js';
import {RaincloudPlant} from './RaincloudPlant.js';
export const RAIN_BASIN_POINT=Object.freeze({x:4520,y:3560,radius:60,duration:3});
export const rainBasinAvailable=state=>drizzleQuestStage(state)===DRIZZLE_STAGES.FILL;
export const inWaterwayArea=players=>players?.length===2&&players.every(p=>p.x>=3664&&p.x<=5102&&p.y>=3092&&p.y<=3828);
export function rainBasinDialogue(owner){const a=owner===1?'Peb':'Pip',b=owner===1?'Pip':'Peb';return {name:'Old Waterway',presentation:'important',sharedAdvance:true,lines:[{speaker:a,text:'Wait... the rain is filling it!'},{speaker:b,text:"That's actually useful."},{speaker:a,text:'Finally, some productive bad luck!'}]};}
export class WaterwayRaincloud{
 constructor(state,{complete=()=>{},say=()=>{}}={}){this.state=state;this.complete=complete;this.say=say;this.model=new RaincloudPlant(RAIN_BASIN_POINT);this.owner=null;this.spoken=false;}
 reset(){this.model.reset();this.owner=null;}
 eligible(players,active){return players.filter(p=>hasPersonalRaincloud(this.state.players[p.index])&&active(p.index)&&Math.hypot(p.x-RAIN_BASIN_POINT.x,p.y-RAIN_BASIN_POINT.y)<=RAIN_BASIN_POINT.radius).map(p=>p.index).sort((a,b)=>a-b);}
 update(players,active,dt){
  if(!rainBasinAvailable(this.state)){this.reset();return false;}
  const eligible=this.eligible(players,active);if(!eligible.length){this.reset();return false;}
  if(!eligible.includes(this.owner)){this.reset();this.owner=eligible[0];}
  if(!this.spoken){this.spoken=true;this.say('Rain is filling the stone basin...');}
  if(!this.model.update(Math.min(.04,Math.max(0,dt)),players,i=>i===this.owner&&eligible.includes(i)))return false;
  const owner=this.owner;this.reset();if(!completeWaterwayBasin(this.state))return false;this.complete(owner);return true;
 }
 status(){return this.owner===null?'':'Rain is filling the stone basin... '+Math.min(99,Math.floor(this.model.progress*100))+'%';}
}
export function drawRainBasinRing(g,model,state,players,active){
 g.clear();if(!rainBasinAvailable(state)||!players.some(p=>hasPersonalRaincloud(state.players[p.index])&&active(p.index)))return;
 const {x,y,radius}=RAIN_BASIN_POINT;g.fillStyle(0x987ab4,.08).fillCircle(x,y,radius);g.lineStyle(2,0xc5acd9,.58).strokeCircle(x,y,radius);
 if(model.owner!==null){const segments=48,count=Math.ceil(segments*model.model.progress),start=-Math.PI/2;g.lineStyle(3,0xd8c4eb,.9);for(let n=0;n<count;n++){const a=start+n*2*Math.PI/segments,b=start+(n+1)*2*Math.PI/segments;g.lineBetween(x+Math.cos(a)*radius,y+Math.sin(a)*radius,x+Math.cos(b)*radius,y+Math.sin(b)*radius);}}
}
