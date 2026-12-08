import {APPROVED_ATTIC_ANCHORS as A,sourcePoint} from '../world/MossAtticArt.js';
import {hasPersonalRaincloud} from '../world/PersonalRaincloud.js';
import {RaincloudPlant} from './RaincloudPlant.js';
import {grantMossPennies,MOSS_ATTIC_QUEST} from '../state/QuestSystem.js';
import {overlaps,PLAYER_SIZE} from './physics.js';

export const ATTIC_WEIGHTS=[2,3,5,6];
export const ATTIC_QUEST=MOSS_ATTIC_QUEST;
export const ATTIC_RAIN={...A.right,radius:60,duration:3};
export const atticComplete=state=>state.areas['moss-attic']?.balance?.completed===true;
export function atticBasementPortal(def,state){
 if(!atticComplete(state))return null;
 const pair=def.entries.basement;
 return {id:'attic-basement-entry',x:(pair[0].x+pair[1].x)/2,y:pair[0].y,w:210,h:110,target:'moss-basement',entry:'hatch',label:'BASEMENT HATCH',interactive:true};
}
export function registerAtticInteractions(model,registry,{players,commands,target,onChange=()=>{}}){
 registry.objects=registry.objects.filter(o=>!o.id.startsWith('approved-weight-')&&!['approved-stabilizer-base','attic-mechanism'].includes(o.id));
 const add=(id,point,prompt,available=()=>!model.data.completed)=>registry.register({id,...point,w:0,h:0,range:75,prompt,exclusive:true,available,actions:{interact:p=>{
  const result=model.act(p.index,id,players(),commands(),target);onChange(result);return result;
 }}});
 add('attic-stabilizer',A.stabilizer,'Hold - stabilizer');
 for(const [i,n]of ATTIC_WEIGHTS.entries())add('approved-weight-'+n,A.weights[i],`Pick up / return ${n}`,p=>!model.data.completed&&(model.data.locations[n]==='home'||model.carrying(p.index)===n));
 add('attic-pan-left',A.left,'Left pan - place / take weight');add('attic-pan-right',A.right,'Right pan - place / take weight');
}
const near=(p,q,r=65)=>Math.hypot(p.x-q.x,p.y-q.y)<=r;
export class MossAtticPuzzle{
 constructor(state){
  this.state=state;const area=state.area('moss-attic');
  this.data=area.balance??={locations:Object.fromEntries(ATTIC_WEIGHTS.map(n=>[n,'home'])),completed:false};
  this.data.locations??={};const holders=new Set();
  for(const n of ATTIC_WEIGHTS){let v=this.data.locations[n];if(!['home','left','right','carry:0','carry:1'].includes(v)||(v?.startsWith('carry:')&&holders.has(v)))v='home';this.data.locations[n]=v;if(v.startsWith('carry:'))holders.add(v);}
  this.holder=null;this.wet=new RaincloudPlant(ATTIC_RAIN);
 }
 carrying(index){return ATTIC_WEIGHTS.find(n=>this.data.locations[n]==='carry:'+index);}
 totals(){return ['left','right'].map(side=>ATTIC_WEIGHTS.filter(n=>this.data.locations[n]===side).reduce((s,n)=>s+n,0));}
 balanced(){const [l,r]=this.totals();return l===r&&l===ATTIC_WEIGHTS.reduce((s,n)=>s+n,0)/2;}
 stabilizer(players,commands,target=()=>true){
  if(this.data.completed)return null;
  return players.find(p=>[0,1].includes(p.index)&&!this.carrying(p.index)&&near(p,A.stabilizer,60)&&commands[p.index]?.interactHeld&&target(p))?.index??null;
 }
 complete(route){
  if(this.data.completed)return false;
  this.data.completed=true;this.data.route=route;this.data.rewardGranted=true;
  this.state.area('moss-ground').basementUnlocked=true;
  this.state.quests.activate(ATTIC_QUEST);this.state.quests.flag(ATTIC_QUEST,'basementUnlocked');this.state.quests.complete(ATTIC_QUEST);
  grantMossPennies(this.state);
  this.holder=null;return true;
 }
 act(index,id,players,commands,target=()=>true){
  if(this.data.completed)return {success:false,feedback:'The mechanism is released. The basement hatch is unlocked.'};
  const p=players.find(p=>p.index===index);if(!p)return {success:false};
  this.state.quests.activate(ATTIC_QUEST);
  const held=this.carrying(index),holder=this.stabilizer(players,commands,target);
  if(id==='attic-stabilizer')return {success:true,feedback:held?'Put down your weight before holding the stabilizer.':'Keep holding your interaction button here while your friend operates the balance.'};
  if(id.startsWith('approved-weight-')){
   const n=Number(id.slice(16)),home=A.weights[ATTIC_WEIGHTS.indexOf(n)];if(!home||!near(p,home,85))return {success:false};
   if(held===n){const footprint=this.homeSolid(n);if(players.some(b=>overlaps({...b,...PLAYER_SIZE},footprint)))return {success:false,feedback:'Step clear of the weight stand before returning it.'};this.data.locations[n]='home';return {success:true,feedback:`Returned weight ${n}.`};}
   if(held||this.data.locations[n]!=='home')return {success:false,feedback:held?'Carry one weight at a time.':'Your friend is already carrying that weight.'};
   this.data.locations[n]='carry:'+index;return {success:true,feedback:`Carrying ${n}. Your friend must hold the stabilizer while you load a pan.`};
  }
  const side=id==='attic-pan-left'?'left':id==='attic-pan-right'?'right':null;
  if(!side||!near(p,A[side],75))return {success:false};
  if(holder===null||holder===index)return {success:false,feedback:'Your friend must continuously hold the stabilizer.'};
  if(held)this.data.locations[held]=side;
  else {const n=ATTIC_WEIGHTS.find(n=>this.data.locations[n]===side);if(!n)return {success:false,feedback:'This pan is empty.'};this.data.locations[n]='carry:'+index;}
  return {success:true,feedback:held?`Placed ${held}. Balance: ${this.totals().join(' / ')}.`:`Picked up a weight from the ${side} pan.`};
 }
 tick(players,commands,dt,active=()=>false,target=()=>true){
  if(this.data.completed)return false;
  if(!Number.isFinite(dt)||dt<=0||dt>.15){this.holder=null;this.wet.reset();return false;}
  this.holder=this.stabilizer(players,commands,target);
  if(this.holder!==null&&this.balanced())return this.complete('normal');
  // Consume the existing status AND active rain view; never assign misfortune here.
  if(this.wet.update(Math.min(.04,dt),players,i=>hasPersonalRaincloud(this.state.players[i])&&active(i)))return this.complete('beautiful-disaster');
  return false;
 }
 homeSolid(n){const i=ATTIC_WEIGHTS.indexOf(n),x=[637,716,798,881][i],w=[48,52,56,60][i];return {id:'approved-weight-'+n,...sourcePoint(x,600),w:w*1280/1402,h:26*1280/1402};}
 syncSolids(geometry){geometry.solids=geometry.solids.filter(s=>!s.id?.startsWith('approved-weight-')).concat(ATTIC_WEIGHTS.filter(n=>this.data.locations[n]==='home').map(n=>this.homeSolid(n)));}
 status(){const [l,r]=this.totals();return this.data.completed?'Basement hatch unlocked. Both birds can return by lift.':`${l} / ${r} - ${this.holder===null?'One bird holds the stabilizer; the other loads the pans.':'Stabilizer held.'}${this.wet.progress>0?' Rain wets the worn mechanism...':''}`;}
}
