import {poly,line,oval,paper,beam,box} from './InteriorScenery.js';
export function registrationProp(scene,p){
 const g=scene.add.graphics().setDepth(p.solid===false?-750:p.y+p.h/2),x=p.x,y=p.y;
 if(p.kind==='registration-papers'){paper(g,x,y,28,19,true);paper(g,x+30,y+18,25,15);}
 else if(p.kind==='registration-roots'){beam(g,x-40,y+15,x-10,y-5,11,0x827d5c);beam(g,x-10,y-5,x+15,y+6,9,0x827d5c);beam(g,x+15,y+6,x+46,y-10,6,0x827d5c);beam(g,x-8,y-5,x-16,y-25,6,0x827d5c);}
 else if(p.kind==='arrival-platform'){
  box(g,x,y,p.w,p.h,9,0x819c96);for(let i=0;i<10;i++)line(g,x-p.w/2+i*25,y-p.h/2-8,x-p.w/2+i*25-4,y+p.h/2-8,0x5c726b,2);
  oval(g,x,y-5,80,43,0xb7c2a0);line(g,x-22,y-6,x+21,y-3,0x607d77,3);paper(g,x+80,y-35,23,20);
 }else if(p.kind==='registration-booth'){
  for(const dx of [-p.w/2+10,p.w/2-10])beam(g,x+dx,y+40,x+dx-4,y-135,12);
  poly(g,[[x-95,y-132],[x-12,y-172],[x+95,y-125],[x+88,y-106],[x-98,y-113]],0x647e80);
  for(let i=0;i<6;i++)line(g,x-83+i*30,y-129,x-20+i*18,y-155,0x9cb3a3,2);
  poly(g,[[x-73,y-105],[x+70,y-103],[x+72,y-34],[x-71,y-31]],0x7c9e95);
  paper(g,x-55,y-90,75,43,true);paper(g,x+27,y-87,28,37);line(g,x-43,y-68,x+4,y-68,0x627c7a,2);
  box(g,x,y,p.w,p.h,45,0xab8a67);paper(g,x-55,y-70,42,24,true);
  oval(g,x+45,y-44,23,11,0x454e49);beam(g,x+44,y-45,x+44,y-64,8,0x6e7571);oval(g,x+44,y-65,20,10,0xb78262);
  const board=scene.add.text(x,y-121,'FATE EXCHANGE',{fontFamily:'Arial',fontSize:'12px',fontStyle:'bold',color:'#f0e9c9'}).setOrigin(.5).setDepth(y+p.h/2+1);
 }else if(p.kind==='registration-sign'){
  beam(g,x,y+20,x-5,y-76,10);poly(g,[[x-45,y-80],[x+41,y-77],[x+45,y-31],[x-42,y-28]],0xc7bf92);paper(g,x-28,y-69,55,30,true);
 }else if(p.kind==='tutorial-fence'){
  for(let i=0;i<6;i++){const xx=x-p.w/2+i*p.w/5;beam(g,xx,y+12,xx-5,y-56-(i%2)*8,12,0x928366);}
  beam(g,x-p.w/2,y-30,x+p.w/2,y-26,10);beam(g,x-p.w/2,y-5,x+p.w/2,y-8,9);
 }else if(p.kind==='tutorial-lever'){
  box(g,x,y,42,40,20,0x7d9894);oval(g,x,y-26,22,17,0xc3b786);beam(g,x,y-29,x-13,y-72,7,0xa2b6b0);oval(g,x-13,y-73,17,15,0xb66d59);
 }
 return {g,o:p};
}
export function drawRegistrationGate(g,opening=0,active=[false,false]){
 g.clear();const x=560,y=320;g.setDepth(y+20);
 for(const dx of [-175,175]){beam(g,x+dx,y+17,x+dx-3,y-130,19,0x7c7460);oval(g,x+dx-2,y-132,27,15,0x9fb9a1);}
 // Two leaves visibly retract toward their fixed posts. Collision remains until fully open.
 const width=166*(1-opening);
 for(const side of [-1,1]){const outer=x+side*166,inner=outer-side*width;if(width>1){
  poly(g,[[outer,y+9],[inner,y+9],[inner,y-96],[outer,y-106]],0x9d8866);
  for(let k=1;k<5;k++)line(g,outer+(inner-outer)*k/5,y+5,outer+(inner-outer)*k/5+2,y-97,0x5e6656,2);
  beam(g,outer,y-88,inner,y-17,8,0xc5ad7f);beam(g,outer,y-7,inner,y-7,8,0x738d83);
 }}
 for(let i=0;i<2;i++){const xx=i?770:350;line(g,xx,398,x+(i?156:-156),315,0x778f82,3);g.fillStyle(active[i]||opening>0?0xc4db8e:0x536b69);g.fillCircle(xx,392,6);}
}
export function gateChime(scene){
 try{const context=scene.sound?.context;if(!context)return;
 const play=()=>{if(context.state!=='running')return;const now=context.currentTime;for(const [i,f] of [330,440,660].entries()){const o=context.createOscillator(),gain=context.createGain();o.type='triangle';o.frequency.value=f;gain.gain.setValueAtTime(0,now+i*.12);gain.gain.linearRampToValueAtTime(.09,now+i*.12+.02);gain.gain.exponentialRampToValueAtTime(.001,now+i*.12+.4);o.connect(gain);gain.connect(context.destination);o.start(now+i*.12);o.stop(now+i*.12+.45);o.onended=()=>{o.disconnect();gain.disconnect();};}};
 if(context.state==='running')play();else context.resume().then(play).catch(()=>{});
 }catch{}
}
