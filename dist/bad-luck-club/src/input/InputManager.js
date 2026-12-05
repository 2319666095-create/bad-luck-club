import {PlayerAssignments,KEYBOARDS} from './PlayerAssignments.js';
import { StickCalibration, centeredStick } from './StickCalibration.js';
export const DEAD_ZONE = .18;
export const validDeadZone = value => Number.isFinite(value)?Math.max(0,Math.min(.99,value)):DEAD_ZONE;
export function radialStick(x=0,y=0,deadZone=DEAD_ZONE){
 deadZone=validDeadZone(deadZone);
 if(!Number.isFinite(x)||!Number.isFinite(y))return {x:0,y:0};
 const length=Math.hypot(x,y);if(length<=deadZone)return {x:0,y:0};
 const scale=Math.min(1,(length-deadZone)/(1-deadZone))/length;return {x:x*scale,y:y*scale};
}
function inputCode(event){
 if((!event.code||event.code==='Unidentified')&&event.key==='Shift'&&event.location===2)return 'ShiftRight';
 return event.code;
}
export class InputManager {
 constructor(host=globalThis.window,source=()=>globalThis.navigator?.getGamepads?.()??[],{deadZone=DEAD_ZONE,storage}={}){
  this.routing=new PlayerAssignments();this.captureUI=false;this.calibration=new StickCalibration(storage);this.currentPads=[];
  this.deadZone=validDeadZone(deadZone);this.diagnostics=[];
  this.host=host;this.source=source;this.suppressed=new Set();this.captureDialogue=false;this.held=new Set();this.pressed=new Set();this.assignments=[null,null];this.remembered=new Map();this.previousButtons=new Map();this.devices=[];
  this.onDown=e=>{const code=inputCode(e);if(e.target?.matches?.('input, select, textarea'))return;if(e.target?.matches?.('button')&&['Enter','Space'].includes(code)&&!this.captureDialogue&&!this.captureUI){this.held.add(code);return;}if((this.captureUI||this.captureDialogue)&&['Enter','Space'].includes(code))e.preventDefault();if(e.target?.id==='game'&&(e.ctrlKey||code==='ControlRight'||code==='ShiftRight'||code==='NumpadDecimal'))e.preventDefault();if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Backspace'].includes(code))e.preventDefault();if(this.suppressed.has(code))return;if(!this.held.has(code))this.pressed.add(code);this.held.add(code);};
  this.onUp=e=>{const code=inputCode(e);this.held.delete(code);this.suppressed.delete(code);};this.onBlur=()=>this.clear();
  host?.addEventListener('keydown',this.onDown);host?.addEventListener('keyup',this.onUp);host?.addEventListener('blur',this.onBlur);
 }
 calibrate(player,reset=false){
  const pad=this.currentPads.find(p=>p.index===this.assignments[player]);
  return reset?this.calibration.reset(pad):this.calibration.save(pad,{x:pad?.axes?.[0],y:pad?.axes?.[1]});
 }
 clear(requireRelease=false){if(requireRelease){for(const code of this.held)this.suppressed.add(code);}else this.suppressed.clear();this.held.clear();this.pressed.clear();}
 destroy(){this.host?.removeEventListener('keydown',this.onDown);this.host?.removeEventListener('keyup',this.onUp);this.host?.removeEventListener('blur',this.onBlur);}
 poll(snapshot){
  let pads;try{pads=Array.from(snapshot??this.source()).filter(p=>p&&p.connected!==false).sort((a,b)=>a.index-b.index);}catch{pads=[];}
  this.currentPads=pads;
  const connected=new Set(pads.map(p=>p.index)),sources=this.routing.update(pads);
  this.assignments=sources.map(source=>source.startsWith('gamepad:')?Number(source.split(':')[1]):null);
  const actions=new Map();
  for(const pad of pads){const prior=this.previousButtons.get(pad.index)??[];const buttons=Array.from(pad.buttons??[],b=>typeof b==='number'?b>.5:Boolean(b?.pressed||b?.value>.5));actions.set(pad.index,buttons.map((b,i)=>b&&!prior[i]));this.previousButtons.set(pad.index,buttons);}
  for(const index of this.previousButtons.keys())if(!connected.has(index))this.previousButtons.delete(index);
  const players=[0,1].map(i=>{
   const sourceId=sources[i],cluster=sourceId.startsWith('keyboard:')?Number(sourceId.split(':')[1]):null,key=cluster===null?null:KEYBOARDS[cluster];
   const pad=pads.find(p=>p.index===this.assignments[i]),edges=actions.get(pad?.index)??[],buttons=this.previousButtons.get(pad?.index)??[];
   const pressed=keys=>Boolean(key&&keys.some(code=>this.pressed.has(code)));
   const raw={x:pad?.axes?.[0]??0,y:pad?.axes?.[1]??0},center=this.calibration.center(pad),corrected=centeredStick(raw,center),axes=radialStick(corrected.x,corrected.y,this.deadZone);
   const keyboard=key?{x:Number(this.held.has(key.move[1]))-Number(this.held.has(key.move[0])),y:Number(this.held.has(key.move[3]))-Number(this.held.has(key.move[2]))}:{x:0,y:0};
   const movement=key?keyboard:axes,magnitude=Math.hypot(movement.x,movement.y);if(magnitude>1){movement.x/=magnitude;movement.y/=magnitude;}
   this.diagnostics[i]={raw,center,corrected,processed:{...axes},deadZone:this.deadZone,insideDeadZone:Number.isFinite(corrected.x)&&Number.isFinite(corrected.y)&&Math.hypot(corrected.x,corrected.y)<=this.deadZone,source:magnitude?(key?'keyboard':'gamepad'):'idle',gamepad:pad?.index??null};
   const cancel=pressed(key?.cancel??[])||Boolean(edges[1]);
   return {...movement,navX:Number(buttons[15]??false)-Number(buttons[14]??false)||movement.x,navY:Number(buttons[13]??false)-Number(buttons[12]??false)||movement.y,
    sourceId,moveLabel:key?(cluster?'arrow keys':'WASD'):'left stick',connected:Boolean(key||pad),keyboardCluster:cluster,icons:key?.icons??{confirm:'A',cancel:'B',peck:'X / Square',fan:'RB',inventory:'Y',special:'LB'},
    cardCancel:cancel,cardFan:pressed([key?.fan])||Boolean(edges[5]),interactHeld:Boolean(key&&this.held.has(key.confirm))||Boolean(buttons[0]),interact:pressed([key?.confirm])||Boolean(edges[0]),
    peck:pressed(key?.peck??[])||Boolean(edges[2]),routeRotate:pressed(cluster===1?['ShiftRight','ShiftLeft','Slash','KeyL']:key?.peck??[])||Boolean(edges[2]),cancel,flutter:Boolean(edges[1]),dodge:pressed(key?.dodge??[])||Boolean(edges[1]),special:pressed(key?.special??[])||Boolean(edges[4]),
    inventory:pressed([key?.inventory])||Boolean(edges[3])||Boolean(edges[8]),map:pressed([key?.map])||Boolean(edges[12]),pause:pressed(['Escape'])||Boolean(edges[9]),
    gamepad:pad?.index??null,device:key?key.label:pad?`Gamepad ${pad.index+1} · ${pad.id}`:`Gamepad ${this.assignments[i]+1} · disconnected`};
  });
  this.devices=players.map((p,i)=>({player:i+1,label:p.device,gamepad:p.gamepad,sourceId:p.sourceId,connected:p.connected}));
  const inventoryOwner=players.findIndex(p=>p.inventory),pauseOwner=players.findIndex(p=>p.pause);
  const frame={players,inventory:inventoryOwner>=0,inventoryOwner,pause:pauseOwner>=0,pauseOwner,controls:this.pressed.has('KeyH'),map:players.some(p=>p.map),fullscreen:this.pressed.has('KeyF')};
  this.pressed.clear();return frame;
 }
 setSources(sources){const changed=this.routing.set(sources);if(changed)this.clear(true);return changed;}
 setMode(mode){const changed=this.routing.preset(mode,this.currentPads);if(changed)this.clear(true);return changed;}
 icon(player,action){const source=this.routing.sources[player],key=source?.startsWith('keyboard:')?KEYBOARDS[Number(source.split(':')[1])]:null;return key?.icons[action]??({confirm:'A',cancel:'B',peck:'X / Square',fan:'RB',inventory:'Y',special:'LB'}[action]);}
}
