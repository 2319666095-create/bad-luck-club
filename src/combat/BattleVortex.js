// Bounded CPU Graphics effect; no shader, framebuffer capture, or new dependency.
export function battleVortex(scene,{reverse=false,duration=1000,onComplete=()=>{}}={}){
 const g=scene.add.graphics().setScrollFactor(0).setDepth(30000),progress={value:0};
 const draw=()=>{const c=scene.cameras.main,w=c.width/c.zoom,h=c.height/c.zoom,cx=w/2,cy=h/2,r=Math.hypot(w,h)*.6,t=reverse?1-progress.value:progress.value;
  g.setPosition(c.width/2-w/2,c.height/2-h/2);g.clear();g.fillStyle(0x23372e,t*t);g.fillRect(0,0,w,h);
  for(let n=0;n<11;n++){const points=[];for(let j=0;j<28;j++){const f=j/27,a=n*Math.PI*2/11+f*3.2+t*5,rr=r*f*(1-.55*t);points.push({x:cx+Math.cos(a)*rr+Math.sin(j*3+n)*2,y:cy+Math.sin(a)*rr});}g.lineStyle(2+8*t,n%2?0xb6b18b:0x718765,Math.sin(t*Math.PI)*.85);g.strokePoints(points,false);}
  // Small uneven paper wedges curl inward; final opaque fill covers the scene swap.
  g.fillStyle(0x182b25,Math.max(0,(t-.72)/.28));g.fillRect(0,0,w,h);
 };
 draw();return scene.tweens.add({targets:progress,value:1,duration,onUpdate:draw,onComplete:()=>{g.destroy();onComplete();}});
}
