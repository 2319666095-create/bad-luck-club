import {saveLocal} from '../state/LocalSave.js';
import {hasPersonalRaincloud} from '../world/PersonalRaincloud.js';
export const RAINCLOUD_TRIGGER=Object.freeze({x:2760,y:3550,radius:115});
export const RAINCLOUD_FLOWER=Object.freeze({x:2685,y:3500});
export const RAINCLOUD_EXIT_RADIUS=230;
const P=text=>({speaker:'Pip',text}),B=text=>({speaker:'Peb',text});
export const officialRaincloudData=s=>s.areas.woodland?.raincloudOfficial??{status:'available',step:'opening',restored:false};
export function bothNearRaincloud(players,radius=RAINCLOUD_TRIGGER.radius){return players.length===2&&players.every(p=>Math.hypot(p.x-RAINCLOUD_TRIGGER.x,p.y-RAINCLOUD_TRIGGER.y)<=radius);}
export function officialRaincloudTemporary(s,players){const d=officialRaincloudData(s);return d.status==='active'&&['rain','watering','closing'].includes(d.step)&&bothNearRaincloud(players,RAINCLOUD_EXIT_RADIUS);}
export const raincloudSummary={name:'A Little Bad Luck...',presentation:'important',sharedAdvance:true,cancelable:false,lines:[{speaker:'A Little Bad Luck...',text:"Avoiding trouble is always a good thing, but sometimes a little bad luck can lead to unexpected discoveries!"},{speaker:'A Little Bad Luck...',text:'Personal Raincloud appears when Bad Luck reaches 15.\nCrooked Brew increases Bad Luck by 3.\nClover Elixir reduces Bad Luck by 3.\nNormal rainclouds disappear when Bad Luck falls below 15.'},{speaker:'A Little Bad Luck...',text:'Of course, solving things the usual way is just as valid, with no penalties or reduced rewards.'}]};
export class OfficialRaincloudTutorial {
 constructor(state,persist=()=>saveLocal(state)){this.state=state;this.persist=persist;}
 get data(){return officialRaincloudData(this.state);}
 set(next){const area=this.state.area('woodland'),before=area.raincloudOfficial;area.raincloudOfficial={...this.data,...next};if(this.persist()===false){if(before===undefined)delete area.raincloudOfficial;else area.raincloudOfficial=before;return false;}return true;}
 begin(players,blocked=false){const m=this.state.areas.woodland?.mushroom;if(blocked||!m?.completed||!m.rewardGranted||this.data.status!=='available'||!bothNearRaincloud(players))return false;return this.set({status:'active',step:'opening',restored:false});}
 skip(){return this.data.status==='active'&&this.set({status:'skipped'});}
 restore(){return this.data.status==='active'&&this.data.step==='watering'&&this.set({restored:true,step:'closing'});}
 dialogue(){const d=this.data;if(d.status!=='active')return null;const make=(lines,onComplete,choices)=>({name:'Personal Raincloud',presentation:'important',sharedAdvance:true,cancelable:false,lines,onComplete,...(choices?{choices}:{})});
  if(d.step==='opening')return make([P('See? Nothing can stop us now!'),B("You really shouldn't say things like that.")],()=>this.set({step:'rain',normalAtIntro:hasPersonalRaincloud(this.state.players[0])}));
  if(d.step==='rain')return make([...(d.normalAtIntro?[]:[P('Hey! Why is it only raining on me?!'),B('Apparently, even the weather has a sense of humor.')]),B('Wait. That little flower looks thirsty.'),P("Well, I've certainly got enough rain!")],()=>this.set({step:'watering'}));
  if(d.step==='closing')return make([P('My bad luck did something good!'),B("Perhaps bad luck is just luck we haven't figured out yet.")],()=>this.set({step:'summary'}));
  if(d.step==='summary')return {...raincloudSummary,choices:[{label:'Got it!',onSelect:()=>this.set({status:'completed'})}]};
  return null;
 }
}
