const INK=0x303d35;
function shape(g,points,color){g.fillStyle(color);g.fillPoints(points.map(([x,y])=>({x,y})),true);g.lineStyle(3,INK);g.strokePoints(points.map(([x,y])=>({x,y})),true);}
export function drawMushroom(g,e,time=0){
 const x=e.x,base=e.y,hop=e.phase==='hop'?Math.sin(Math.PI*(1-e.remaining/.48))*65:0;
 const crouch=e.phase==='warning'?8:0,y=base-hop+crouch,sit=e.phase==='defeated';
 g.setDepth(base+22);g.fillStyle(0x192d23,.22);g.fillEllipse(x+6,base+5,90,27);
 shape(g,[[x-25,y-40],[x-20,y-70],[x+23,y-66],[x+30,y-12],[x+16,y+2],[x-20,y+1]],sit?0xc7bd99:0xe0d2ab);
 if(sit){g.fillStyle(0x9d825e);g.fillEllipse(x-25,y+5,40,13);g.fillEllipse(x+28,y+5,40,13);}
 shape(g,[[x-61,y-48],[x-54,y-73],[x-31,y-101],[x+3,y-111],[x+35,y-94],[x+61,y-64],[x+57,y-45],[x+8,y-39]],e.flash>0?0xffeed0:sit?0x92715a:0xbb5d4c);
 g.fillStyle(0xe1b88a);for(const [dx,dy,r] of [[-32,-70,9],[4,-89,12],[35,-62,7]])g.fillEllipse(x+dx,y+dy,r*2,r);
 g.lineStyle(4,INK);g.lineBetween(x-17,y-32,x-5,y-27);g.lineBetween(x+6,y-27,x+20,y-34);g.lineBetween(x-7,y-10,x+10,y-13);
 g.fillStyle(INK);g.fillCircle(x-10,y-22,3);g.fillCircle(x+13,y-23,3);
 if(sit)drawStars(g,x,y-115,time);
}
export function drawStars(g,x,y,time){for(let i=0;i<3;i++){const a=time*3+i*Math.PI*2/3,sx=x+Math.cos(a)*32,sy=y+Math.sin(a)*9;g.fillStyle(0xf2d080);g.fillTriangle(sx,sy-6,sx-5,sy+4,sx+6,sy+3);g.fillTriangle(sx,sy+6,sx-6,sy-3,sx+5,sy-4);}}
export function drawMushroomGate(g,gate,open){
 const {x,y,w}=gate;g.clear().setDepth(y+20);g.fillStyle(0x22362d,.18);g.fillEllipse(x,y+12,w+30,48);
 for(const side of [-1,1]){
  const px=x+side*(w/2-12);shape(g,[[px-11,y+17],[px-15,y-92],[px+10,y-102],[px+17,y+18]],0x75513a);
  const length=(w/2-25)*(1-open),end=px-side*length;
  g.lineStyle(12,0x503d32);g.lineBetween(px,y-58,end,y-53);g.lineBetween(px,y-15,end,y-9);
  g.lineStyle(5,0xa38156);g.lineBetween(px,y-61,end,y-56);
  for(let i=1;i<=5;i++){const bx=px-side*length*i/6;g.lineStyle(10,0x7b6040);g.lineBetween(bx,y-74+(i%2)*7,bx+side*4,y+6);}
 }
 if(open<.7){g.lineStyle(5,0xb6a58b);g.strokeCircle(x,y-38,11);g.fillStyle(0x79694f);g.fillRoundedRect(x-13,y-36,26,23,4);}
}
export function drawBattleStump(scene,p){const g=scene.add.graphics().setDepth(p.y+p.h/2),x=p.x,y=p.y;
 shape(g,[[x-32,y+12],[x-35,y-39],[x-18,y-49],[x+31,y-39],[x+37,y+12],[x+13,y+20]],0x806348);
 g.fillStyle(0xb89c6a);g.fillEllipse(x,y-39,66,26);g.lineStyle(2,0x6e563e);g.strokeEllipse(x,y-39,45,17);g.strokeEllipse(x+4,y-39,20,9);
 for(const dx of [-18,7,24])g.lineBetween(x+dx,y-22,x+dx+3,y+8);return {g,o:p};
}
export function drawBattleEffects(g,battle,foreground=g){
 g.clear();const e=battle.enemy;
 if(e.phase==='warning'){
  const target=e.attack==='hop'?e.target:e,r=e.attack==='stomp'?125:e.attack==='hop'?75:105;
  g.lineStyle(4,e.attack==='spore'?0xc2a2dc:0xf2c16b,.7);g.strokeEllipse(target.x,target.y,r*2,r*1.2);
  g.lineStyle(2,0xffe3a4,.5);g.strokeEllipse(target.x,target.y,r*2*(1-e.remaining/1.05),r*1.2*(1-e.remaining/1.05));
 }
 for(const s of battle.spores){g.fillStyle(0xa27ac4,.25+Math.sin(battle.time*3)*.05);g.fillEllipse(s.x,s.y,s.radius*2,s.radius*1.3);for(let i=0;i<5;i++){g.fillStyle(0xc6a3d7,.6);g.fillCircle(s.x+Math.sin(i*8+battle.time)*s.radius*.7,s.y-15+Math.cos(i*3+battle.time)*20,5);}}
 for(const f of battle.effects){const t=1-f.life/f.max;if(f.kind==='stomp'){g.lineStyle(4,0xf1d193,1-t);g.strokeEllipse(f.x,f.y,250*t,150*t);continue;}
  const d=f.direction,x=f.x+d.x*(30+100*t),y=f.y+d.y*(30+100*t)-18;
  if(f.kind==='peck'){
   foreground.lineStyle(3,0xffedb1,1-t);foreground.lineBetween(f.x,f.y-14,x,y);
   foreground.lineBetween(x-6,y-9,x+5,y+8);foreground.lineBetween(x-2,y+7,x+7,y-5);
   foreground.fillStyle(0xe0bc87,(1-t)*.65);foreground.fillEllipse(f.x-d.x*12,f.y-d.y*12,12+16*t,5+6*t);
  }
  else if(f.kind==='fire'){g.fillStyle(0xf29c50,1-t);g.fillTriangle(x-26,y+14,x+d.x*35,y-40,x+24,y+10);g.fillStyle(0xffdc83,1-t);g.fillEllipse(x,y,23,34);}
  else {g.lineStyle(4,0xa6e1df,1-t);g.strokeEllipse(x,y,60+40*t,28);g.lineBetween(x-35,y+15,x+27,y+11);}
 }
}


// Stem center and last opaque contact row in each unmodified source frame.
const contacts={
 'pass-grumpy.webp':[226,417],
 'pass-grumpy-charge.webp':[235,425],
 'pass-grumpy-attack.webp':[250,451]
};
export function anchorMushroom(sprite){
 const [x,y]=contacts[sprite.texture.key];
 return sprite.setOrigin(x/sprite.width,y/sprite.height);
}
export function mushroomShadows(scene,x,y,scale=1){
 const cast=scene.add.ellipse(x+3*scale,y+2*scale,83*scale,17*scale,0x372e20,.15).setDepth(-561);
 const contact=scene.add.ellipse(x,y,59*scale,9*scale,0x30271e,.41).setDepth(-560);
 return {cast,contact};
}
export function renderMushroomArt(sprite,enemy,time){
 const hop=enemy.phase==='hop'?Math.sin(Math.PI*(1-enemy.remaining/.48)):0;
 const charging=enemy.phase==='warning';
 const burst=enemy.phase==='hop'||(enemy.phase==='recovery'&&enemy.remaining>.95);
 const key=charging?'pass-grumpy-charge.webp':burst?'pass-grumpy-attack.webp':'pass-grumpy.webp';
 if(sprite.texture.key!==key)sprite.setTexture(key);
 anchorMushroom(sprite);
 const idleWidth=150*sprite.scene.textures.get('pass-grumpy.webp').getSourceImage().width/sprite.scene.textures.get('pass-grumpy.webp').getSourceImage().height;
 const breath=Math.sin(time/220)*.011;
 const width=idleWidth*(burst?1.10:1);
 const height=width*sprite.height/sprite.width;
 sprite.setDisplaySize(width*(1-breath),height*(1+breath)*(enemy.phase==='defeated'?.65:1));
 sprite.setPosition(enemy.x,enemy.y-hop*61).setDepth(enemy.y+13);
 sprite.setRotation(enemy.phase==='defeated'?.10:enemy.flash*.25);
 if(enemy.flash>0)sprite.setTint(0xffe9dc);else sprite.clearTint();
 return hop;
}
