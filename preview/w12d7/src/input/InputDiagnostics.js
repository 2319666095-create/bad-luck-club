// Explicit developer opt-in only; never displayed during normal play.
export class InputDiagnostics {
 constructor(doc=globalThis.document,search=globalThis.location?.search??''){
  if(!doc||new URLSearchParams(search).get('inputDebug')!=='1')return;
  this.panel=doc.createElement('pre');this.panel.id='input-diagnostics';
  this.panel.setAttribute('aria-label','Developer input diagnostics');
  this.panel.style.cssText='position:fixed;bottom:8px;left:8px;z-index:10000;margin:0;padding:10px;background:#101820ed;color:#d9efdf;font:12px monospace;pointer-events:none;white-space:pre-wrap;max-width:calc(100vw - 36px)';
  doc.body.appendChild(this.panel);
  const controls=doc.createElement('div');controls.style.cssText='position:fixed;top:8px;left:8px;z-index:10001;background:#101820ed;color:white;padding:10px;font:13px sans-serif';
  controls.textContent='松开摇杆，再点击对应玩家的校准按钮。';
  this.message=doc.createElement('div');
  for(const i of [0,1])for(const reset of [false,true]){
   const button=doc.createElement('button');button.textContent=`P${i+1} ${reset?'重置校准':'校准静止位置'}`;
   button.onclick=()=>{this.message.textContent=this.input?.calibrate(i,reset)??'等待手柄输入';button.blur();doc.getElementById('game')?.focus({preventScroll:true});};controls.appendChild(button);
  }
  controls.appendChild(this.message);doc.body.appendChild(controls);
 }
 update(input,players){
  if(!this.panel)return;
  this.input=input;
  const n=v=>Number.isFinite(v)?v.toFixed(4):String(v);
  this.panel.textContent=['DEV INPUT · calibration build 2A.2b · velocities in world units/s',...players.map((p,i)=>{
   const d=input.diagnostics[i];if(!d)return `P${i+1}: awaiting poll`;
   return `P${i+1} · ${d.gamepad===null?'no pad':`pad ${d.gamepad}`} · ${d.source}\nraw (${n(d.raw.x)}, ${n(d.raw.y)}) → processed (${n(d.processed.x)}, ${n(d.processed.y)})\ncenter (${n(d.center?.x??0)}, ${n(d.center?.y??0)}) · dead zone ${n(d.deadZone)}: ${d.insideDeadZone?'inside':'outside / invalid'} · velocity (${n(p.vx)}, ${n(p.vy)})`;
  })].join('\n');
 }
}
