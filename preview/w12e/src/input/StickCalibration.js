const STORAGE_KEY='bad-luck-club.input-calibration.v1';
const valid=c=>c&&Number.isFinite(c.x)&&Number.isFinite(c.y)&&Math.hypot(c.x,c.y)<.8;
export class StickCalibration {
 constructor(storage){
  this.centers={};
  try{this.storage=storage===undefined?globalThis.localStorage:storage;const saved=JSON.parse(this.storage?.getItem(STORAGE_KEY)??'{}');for(const [key,c] of Object.entries(saved))if(valid(c))this.centers[key]=c;}catch{}
 }
 key(pad){return JSON.stringify([pad.id,pad.mapping??'',pad.index]);}
 center(pad){return pad?this.centers[this.key(pad)]??{x:0,y:0}:{x:0,y:0};}
 save(pad,raw){
  if(!pad||!valid(raw))return '无法校准：请连接手柄并完全松开摇杆。';
  this.centers[this.key(pad)]={...raw};return this.persist('校准完成');
 }
 reset(pad){if(!pad)return '未连接手柄';delete this.centers[this.key(pad)];return this.persist('校准已重置');}
 persist(message){try{this.storage?.setItem(STORAGE_KEY,JSON.stringify(this.centers));return message+(this.storage?'，已保存到此浏览器。':'，仅本次会话有效。');}catch{return message+'，浏览器禁止保存，仅本次会话有效。';}}
}
// Recenter, then rescale each side to retain the full [-1,1] travel range.
export function centeredStick(raw,center){
 const axis=(v,c)=>Number.isFinite(v)?Math.max(-1,Math.min(1,(v-c)/(v>=c?1-c:1+c))):NaN;
 return {x:axis(raw.x,center.x),y:axis(raw.y,center.y)};
}
