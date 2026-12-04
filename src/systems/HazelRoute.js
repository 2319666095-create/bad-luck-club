import {HAZEL_QUEST} from '../state/QuestSystem.js';
import {HazelMail,mailFlags} from './HazelMail.js';
export const clues=[
 {name:'Forest Crossing',symbol:'Leaf',seal:'♧',text:'At the crossing, turn from the west toward the north.',edges:[3,0]},
 {name:'Old Tree',symbol:'Ring',seal:'○',text:'At the old tree, turn from the south toward the west.',edges:[2,3]},
 {name:'Old Camp',symbol:'Triangle',seal:'△',text:'Follow the final trail straight from east to west.',edges:[1,3]}];
export const routeAvailable=s=>s.quests.get(HAZEL_QUEST).status==='active'&&mailFlags(s).mailCompleted&&mailFlags(s).mailDiscoverySeen&&!mailFlags(s).routeCompleted;
const base=[[0,1],[0,1],[0,2]];
export const edges=(i,r)=>base[i].map(d=>(d+r)%4);
export function validRoute(rot){if(!Array.isArray(rot)||rot.length!==3)return false;const e=rot.map((r,i)=>edges(i,r));const positions=[[2,1],[2,0],[1,0]],steps=[[0,-1],[1,0],[0,1],[-1,0]];let pos=[1,1],direction=1;for(let i=0;i<3;i++){pos=pos.map((v,k)=>v+steps[direction][k]);if(pos.some((v,k)=>v!==positions[i][k])||!clues[i].edges.every(d=>e[i].includes(d)))return false;const incoming=(direction+2)%4;if(!e[i].includes(incoming))return false;direction=e[i].find(d=>d!==incoming);}return pos[0]+steps[direction][0]===0&&pos[1]+steps[direction][1]===0;}
export class HazelRoute extends HazelMail{
 get rotations(){return this.flags.routeRotations??[0,0,0];}
 join(role,owner){if(!routeAvailable(this.state)||this.stations[role]||this.role(owner)>=0)return false;this.stations[role]={owner,selected:0,ready:false,repeat:0,axis:0};return true;}
 select(role,dir){const s=this.stations[role];if(s&&!s.ready)s.selected=((s.selected??0)+dir+3)%3;}
 rotate(owner){const s=this.stations[1];if(!s||s.owner!==owner||s.ready||!this.flags.routeIntroSeen||this.flags.routeCompleted)return false;const r=[...this.rotations];r[s.selected??0]=(r[s.selected??0]+1)%4;this.flags.routeRotations=r;for(const v of this.stations)if(v)v.ready=false;this.feedback='';return true;}
 confirm(owner){const s=this.stations[this.role(owner)];if(!s||!this.flags.routeIntroSeen||this.flags.routeCompleted)return null;s.ready=true;if(!this.both||!this.stations.every(v=>v.ready))return null;for(const v of this.stations)v.ready=false;if(!validRoute(this.rotations)){this.feedback='A correct landmark in the wrong direction is still a wrong turn.';return 'wrong';}this.flags.routeCompleted=true;this.feedback='Route reconstructed!';return 'complete';}
}
const line=(speaker,text)=>({speaker,text});
const H=t=>line('Hazel',t);
export const routeIntro=(s,owners)=>({name:'Hazel',presentation:'important',sharedAdvance:true,cancelable:false,lines:[H('The triangle-marked letter contains more than a destination.'),H('These markings describe a route.'),line(owners[0]?'Peb':'Pip','There are directions written beside the symbols.'),line(owners[1]?'Peb':'Pip',"But the paths on this map don't seem to connect properly."),H('Precisely.'),H('Compare the old records with the map.'),H('Pay attention to the order, and to the direction of each path.')],onComplete(){mailFlags(s).routeIntroSeen=true;}});
export const routeDiscovery=s=>({name:'Hazel',presentation:'important',sharedAdvance:true,lines:[H('Wait.'),H('That... actually fits.'),line('Peb','The route leads further west.'),line('Pip',"Then that's where the letter belongs!"),H('Possibly.'),H("But this route isn't recorded on any of my recent maps."),H('Someone must have traveled through this forest long before these records were made.'),H('And whoever they were, they noticed something unusual about its paths.'),line('Peb','So the old camp might still be there?'),H('I believe so.'),H("Come and speak to me when you're ready. I'd like to go over what we've discovered.")],onComplete(){mailFlags(s).routeDiscoverySeen=true;mailFlags(s).pendingDelivery=true;}});
