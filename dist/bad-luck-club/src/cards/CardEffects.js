import {attachFateEffects} from './FateEffects.js';
export function attachCardEffects(scene,system){
 const g=scene.add.graphics().setDepth(7800);
 const renderFate=system.combat?attachFateEffects(scene,system,g):null;
 return ()=>{const now=system.now();
  g.clear();for(const p of system.projectiles){if(p.cardId!=='poison_mushroom')continue;g.fillStyle(0xdbc3e9);g.fillCircle(p.x,p.y-12,7);g.lineStyle(3,0x9862b4,.6);g.lineBetween(p.x-p.dx*18,p.y-12-p.dy*18,p.x,p.y-12);}
  for(const c of system.clouds){g.fillStyle(c.mode==='fire'?0xed9a4b:0x9a6eb6,c.mode==='fire'?.65:.28);g.fillEllipse(c.x,c.y-8,c.radius*2,c.radius*1.2);g.lineStyle(2,c.mode==='fire'?0xffdb7c:0xceb1e3,.6);for(let n=0;n<6;n++){const a=n*1.2+now/700;g.strokeCircle(c.x+Math.sin(a)*c.radius*.65,c.y-15+Math.cos(a)*c.radius*.35,7);}if(c.wind){g.lineStyle(3,0xb4e4dc,.7);g.strokeEllipse(c.x,c.y-8,c.radius*2+15,c.radius);c.wind=Math.max(0,c.wind-.016);}}
  renderFate?.();
 };
}
