// Physical source identifiers are independent of bird identities and saved progress.
export const KEYBOARDS=[
 {move:['KeyA','KeyD','KeyW','KeyS'],confirm:'KeyE',peck:['KeyQ','KeyJ'],special:['KeyR','KeyK'],dodge:['Space'],cancel:['Space','KeyV','Escape'],fan:'KeyC',inventory:'KeyI',map:'KeyM',label:'Keyboard WASD',icons:{confirm:'E',cancel:'Space',peck:'Q / J',fan:'C',inventory:'I',special:'R / K'}},
 {move:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],confirm:'Enter',peck:['NumpadDecimal'],special:['ControlRight'],dodge:['Numpad0','Delete'],cancel:['Delete','Backslash','Backspace'],fan:'BracketRight',inventory:'KeyO',map:'KeyN',label:'Keyboard arrows',icons:{confirm:'Enter',cancel:'Delete',peck:'Numpad .',fan:']',inventory:'O',special:'Right Ctrl'}}
];
export class PlayerAssignments {
 constructor(){this.sources=['keyboard:0','keyboard:1'];this.mode='auto';this.known=new Set();}
 set(sources){if(!Array.isArray(sources)||sources.length!==2||new Set(sources).size!==2||sources.some(s=>!/^keyboard:[01]$|^gamepad:\d+$/.test(s)))return false;this.sources=[...sources];this.mode='manual';return true;}
 update(pads){const ids=pads.map(p=>`gamepad:${p.index}`),added=ids.filter(id=>!this.known.has(id));
  if(this.mode==='auto'&&added.length){
   if(ids.length>=2&&this.sources.every(s=>s.startsWith('keyboard:')))this.sources=ids.slice(0,2);
   else for(const id of added){if(this.sources.includes(id))continue;const slot=this.sources[1].startsWith('keyboard:')?1:this.sources[0].startsWith('keyboard:')?0:-1;if(slot>=0)this.sources[slot]=id;}
  }
  this.known=new Set(ids);return this.sources;
 }
 preset(mode,pads){const ids=pads.map(p=>`gamepad:${p.index}`);
  if(mode==='auto'){this.mode='auto';this.sources=['keyboard:0','keyboard:1'];this.known.clear();this.update(pads);return true;}
  if(mode==='keyboards')return this.set(['keyboard:0','keyboard:1']);
  if(mode==='hybrid-pip')return this.set(['keyboard:0',ids[0]??'gamepad:0']);
  if(mode==='hybrid-peb')return this.set([ids[0]??'gamepad:0','keyboard:0']);
  if(mode==='pads')return this.set([ids[0]??'gamepad:0',ids[1]??`gamepad:${pads[0]?.index===1?2:1}`]);return false;
 }
}
