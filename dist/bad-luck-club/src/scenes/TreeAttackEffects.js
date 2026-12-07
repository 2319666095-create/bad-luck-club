const bark=0x633b25, wood=0xb37945, moss=0xbba459;
const plum=0x743a81, lilac=0xd493d5;

function root(g,x,y,angle,length,width,alpha){
 const points=(u,v)=>({x:x+Math.cos(angle)*u-Math.sin(angle)*v,y:y+Math.sin(angle)*u+Math.cos(angle)*v});
 g.fillStyle(bark,alpha).fillPoints([[0,-width],[length*.38,-width*.85],[length*.71,-width*.28],[length,width*.45],[length*.61,width*.56],[length*.24,width]].map(([u,v])=>points(u,v)),true);
 g.fillStyle(wood,alpha).fillPoints([[0,-width*.62],[length*.42,-width*.55],[length,width*.45],[length*.39,0]].map(([u,v])=>points(u,v)),true);
 const a=points(length*.12,-width*.55),b=points(length*.47,-width*.48);
 g.lineStyle(2,moss,alpha*.7).lineBetween(a.x,a.y,b.x,b.y);
}

function branch(g,x,y,alpha){
 root(g,x-36,y,.25,79,9,alpha);
 root(g,x-4,y+8,-.74,34,5,alpha);
 for(let i=0;i<5;i++)g.fillStyle(moss,alpha).fillEllipse(x+14+i*5,y-17+i*4,10,5);
}

export function drawTreeEffects(g,battle){
 const e=battle.enemy;
 if(e.phase==='warning'&&e.attack==='Falling Branches'&&e.remaining<.32){
  const fall=1-e.remaining/.32;
  for(const z of battle.zones)branch(g,z.x,z.y-130*(1-fall*fall),Math.min(1,fall*4));
 }
 for(const z of battle.impact){
  const t=1-z.life/.28, alpha=1-t*t;
  if(z.attack==='Root Sweep'){
   const angle=z.angle-.96+1.92*t;
   for(let i=0;i<3;i++)root(g,z.x,z.y,angle-i*.09,z.radius*(.98-i*.13),20-i*4,alpha*(1-i*.22));
  }else if(z.attack==='Root Eruption'){
   const rise=Math.min(1,t*5);
   for(let i=-2;i<=2;i++)root(g,z.x+i*15,z.y+Math.abs(i)*4,-Math.PI/2+i*.25,(70-Math.abs(i)*13)*rise,11,alpha);
  }else if(z.attack==='Falling Branches'){
   branch(g,z.x,z.y,alpha);
   for(let i=-2;i<=2;i++)g.fillStyle(wood,alpha*.6).fillEllipse(z.x+i*(8+12*t),z.y+13-14*t,9,4);
  }else if(z.attack==='Curse Burst'){
   const r=z.inner+(z.radius-z.inner)*t;
   g.lineStyle(8,plum,alpha*.65).strokeCircle(z.x,z.y,r);
   g.lineStyle(2,lilac,alpha).strokeCircle(z.x,z.y,r);
   for(let i=0;i<20;i++){
    const a=i*Math.PI/10+t*.12;
    g.fillStyle(lilac,alpha).fillEllipse(z.x+Math.cos(a)*r,z.y+Math.sin(a)*r,7,4);
   }
  }
 }
 for(const z of battle.spores){
  const age=battle.rules.sporeLife-z.life, alpha=Math.min(1,z.life*2);
  g.fillStyle(plum,alpha*.19).fillCircle(z.x,z.y,z.radius).lineStyle(2,lilac,alpha*.55).strokeCircle(z.x,z.y,z.radius);
  for(let i=0;i<8;i++){
   const angle=i*2.4+age*.9, r=z.radius*(.22+i*.08);
   const x=z.x+Math.cos(angle)*r,y=z.y+Math.sin(angle)*r;
   g.fillStyle(plum,alpha*.30).fillEllipse(x,y,24,15);
   g.fillStyle(lilac,alpha*.72).fillEllipse(x,y-7+4*Math.sin(age*5+i),5,6);
  }
 }
 if(e.phase==='backfire'){
  const age=battle.rules.backfire-e.remaining, alpha=Math.min(1,e.remaining*4);
  for(let i=0;i<6;i++){
   const side=i%2===0?1:-1,y=e.y+10+i*4;
   const angle=(side>0?Math.PI:0)+side*(.34+.16*Math.sin(age*5+i));
   root(g,e.x+side*87,y,angle,120,11,alpha);
   g.fillStyle(lilac,alpha*.85).fillEllipse(e.x+side*(24+10*Math.sin(age*4+i)),y-20,6,5);
  }
 }
}
