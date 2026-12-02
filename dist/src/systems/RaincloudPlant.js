// Reusable watering model. No scene, inventory, quest or save dependencies.
export class RaincloudPlant {
 constructor({x,y,radius=60,duration=3,onRestored=()=>{}}){Object.assign(this,{x,y,radius,duration,onRestored});this.reset();}
 reset(){this.state='wilted';this.elapsed=0;}
 get progress(){return Math.min(1,this.elapsed/this.duration);}
 update(delta,players,hasCloud){
  if(this.state==='restored')return false;
  const eligible=players.some(p=>hasCloud(p.index)&&Math.hypot(p.x-this.x,p.y-this.y)<=this.radius);
  if(!eligible){this.reset();return false;}
  this.state='watering';this.elapsed=Math.min(this.duration,this.elapsed+Math.max(0,Number.isFinite(delta)?delta:0));
  if(this.elapsed+1e-9<this.duration)return false;
  this.elapsed=this.duration;this.state='restored';this.onRestored(this);return true;
 }
}
