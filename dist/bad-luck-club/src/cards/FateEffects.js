// The three VFX.01 textures retain their original orientation and alpha.
const textures=['feather','acorn','guard-wing'];
export function preloadFateEffects(scene){
 for(const key of textures){
  if(!scene.textures.exists('fate-'+key))scene.load.image('fate-'+key,new URL('../../assets/vfx/'+key+'.png',import.meta.url).href);
 }
}

const GOLD=0xe8bd69,LEAF=0xa5bd6d,CURSE=0xa68ac2,INK=0x453c32,CREAM=0xe0dece,BLUE=0x9aaebd;
const targetTone=[0xeab976,0xaec6df];
const clamp=value=>Math.min(1,Math.max(0,value));

export function attachFateEffects(scene,system,g){
 const used=new Set(),sprites=new Map(),guards=new Map();
 let epoch=system.effectEpoch;
 function sprite(id,key,x,y,w,h,rotation=0,alpha=1,mirror=false,origin=.5){
  if(!sprites.has(id))sprites.set(id,scene.add.image(0,0,'fate-'+key).setDepth(7799));
  used.add(id);
  sprites.get(id).setPosition(x,y).setDisplaySize(w,h).setRotation(rotation).setAlpha(alpha).setFlipX(mirror).setOrigin(.5,origin);
 }
 function specks(x,y,progress,radius,color){
  for(let n=0;n<8;n++){
   const a=n*2.39996,d=(.28+(n%4)*.21)*radius*progress;
   g.fillStyle(color,(1-progress)*.8);
   const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
   g.fillTriangle(px-3,py+1,px+1,py-5,px+4,py+3);
  }
 }
 return ()=>{
  used.clear();
  if(epoch!==system.effectEpoch){guards.clear();epoch=system.effectEpoch;}
  for(const p of system.projectiles){
   if(p.cardId==='poison_mushroom')continue;
   const y=p.y-12,angle=Math.atan2(p.dy,p.dx);
   g.lineStyle(3,p.cardId==='feather_shot'?GOLD:CURSE,.62);
   g.lineBetween(p.x-p.dx*34,y-p.dy*34,p.x,p.y-12);
   if(p.cardId==='feather_shot')sprite(p,'feather',p.x,y,58,21,angle);
   else {
    g.fillStyle(GOLD,.95);
    g.fillTriangle(p.x+p.dx*17,y+p.dy*17,p.x-p.dx*8+p.dy*8,y-p.dy*8-p.dx*8,p.x-p.dx*8-p.dy*8,y-p.dy*8+p.dx*8);
    g.fillStyle(CURSE,.68);
    g.fillCircle(p.x-p.dx*10,y-p.dy*10,8);
   }
  }
  for(const area of system.areas){
   const progress=clamp(1-area.remaining/area.delay);
   g.fillStyle(INK,.23+progress*.28);
   g.fillCircle(area.x,area.y,area.radius);
   g.lineStyle(2,GOLD,.62+progress*.24);
   g.strokeCircle(area.x,area.y,area.radius);
   const fall=clamp((progress-.42)/.58);
   if(fall>0)sprite(area,'acorn',area.x,area.y-(1-fall*fall)*210,65,99,-.19+fall*.32,Math.min(1,fall*6),false,1);
  }
  for(const effect of system.effects){
   const t=1-effect.remaining/effect.duration,alpha=1-t;
   const p=effect.target===undefined?effect:system.players[effect.target];
   const {x,y}=p;
   if(effect.cardId==='thorn_burst'){
    const rise=Math.min(1,t*9);
    g.fillStyle(INK,alpha*.29);
    g.fillCircle(x,y,effect.radius);
    g.lineStyle(2,0x99935c,alpha*.62);
    g.strokeCircle(x,y,effect.radius);
    for(let n=0;n<7;n++){
     const a=n*2.39996,d=effect.radius*(.15+(n%4)*.19),bx=x+Math.cos(a)*d,by=y+Math.sin(a)*d;
     const height=(27+n%3*13)*rise;
     g.fillStyle(n%2?0x674735:0x9a7152,alpha);
     g.fillTriangle(bx-8,by,bx+Math.cos(a)*17,by-height,bx+8,by+2);
     g.fillStyle(0xbfa270,alpha*.72);
     g.fillTriangle(bx,by,bx+Math.cos(a)*17,by-height,bx+3,by-9);
    }
   }else if(effect.cardId==='forest_remedy'){
    g.lineStyle(2,LEAF,alpha*.85);
    g.strokeEllipse(x,y,44+t*38,22+t*12);
    specks(x,y-18-t*25,t,36,LEAF);
   }else{
    const acorn=effect.cardId==='falling_acorn';
    g.lineStyle(acorn?3:2,GOLD,alpha*.68);
    g.strokeCircle(x,y-(acorn?0:12),acorn?effect.radius*t:5+18*t);
    specks(x,y,t,acorn?effect.radius:25,acorn?0xc5a578:GOLD);
   }
  }
  system.combat?.birds.forEach((bird,i)=>{
   const p=system.players[i],time=system.combat.time,guard=bird.guard;
   let state=guards.get(i);
   if(!bird.hp||system.combat.outcome){guards.delete(i);return;}
   if(guard&&state?.guard!==guard){state={guard,start:time,keys:[{},{}]};guards.set(i,state);}
   if(!state)return;
   if(!guard)state.end??=time;
   const exit=state.end===undefined?0:clamp((time-state.end)/.24);
   if(exit===1){guards.delete(i);return;}
   const open=clamp((time-state.start)/.25),alpha=(1-exit)*(.55+.45*open);
   g.lineStyle(2,BLUE,alpha*.75);
   g.strokeEllipse(p.x,p.y-14,82*open+6,38);
   g.lineStyle(1,CREAM,alpha*.45);
   g.strokeEllipse(p.x,p.y-15,73*open+5,33);
   for(const [index,side] of [-1,1].entries()){
    sprite(state.keys[index],'guard-wing',p.x+side*(23+open*15+exit*12),p.y-29,35+open*8,51+open*13,side*(.4*(1-open)+exit*.35),alpha,index===1);
   }
  });
  system.fans.forEach((fan,i)=>{
   const id=system.slots(i)[fan.index]?.cardId;
   if(!system.combat||!fan.open||!['feather_guard','forest_remedy'].includes(id))return;
   const p=system.players[fan.partner?1-i:i];
   g.lineStyle(2,targetTone[i],.88);
   g.strokeEllipse(p.x,p.y,42+i*11,19+i*5);
  });
  for(const [id,image] of sprites){
   if(used.has(id))continue;
   image.destroy();sprites.delete(id);
  }
 };
}
