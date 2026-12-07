import {birdMotion} from '../art/BirdMotion.js';
import {illustratedBird} from '../art/ArtAssets.js';
import {UI_THEME} from '../ui/Presentation.js';
import { PLAYER_SIZE } from '../systems/physics.js';
export class Bird {
 constructor(scene,spawn,index,identity={}){
  Object.assign(this,spawn,PLAYER_SIZE);this.index=index;this.vx=0;this.vy=0;this.distance=identity.distance??0;this.interactions=identity.interactions??0;this.facing={...(identity.facing??{x:0,y:-1})};
  this.artScene=scene;this.illustrated=Boolean(illustratedBird(scene,index));
  this.sprite=scene.add.image(this.x,this.y-17,index?'birdBlue':'birdYellow').setOrigin(.5,1);
  this.feet=[0,1].map(()=>scene.add.image(this.x,this.y,index?'birdBlue':'birdYellow').setVisible(false));
  this.shadow=scene.add.ellipse(this.x,this.y+4,35,15,0x16212a,.25);
  this.label=scene.add.text(this.x,this.y-55,`${identity.name??(index?'PEB':'PIP')} / P${index+1}`,{fontFamily:'Arial',fontSize:'10px',fontStyle:'bold',color:index?'#b9e2f6':'#fff0b2',backgroundColor:'#263039cc',padding:{x:5,y:3}}).setOrigin(.5);
  this.label.setVisible(new URLSearchParams(globalThis.location?.search??'').has('labels'));
  this.prompt=scene.add.text(0,0,'',{fontFamily:UI_THEME.dialogueFont,fontSize:`${UI_THEME.promptSize}px`,color:UI_THEME.ink,backgroundColor:UI_THEME.cream,padding:{x:9,y:6}}).setOrigin(.5).setDepth(9000);
 }
 render(time,moving){
  const art=illustratedBird(this.artScene,this.index,this.facing.y<0),motion=birdMotion(time,this.index,moving,this.facing.y<0),walking=moving&&this.artScene.textures?.exists('bird-walk'),flip=this.facing.x<0,depth=this.y+this.h/2;
  const roomScale=this.artScene.def?.id==='drizzle-hut'?1.28:1;
  const view=this.artScene.cameras?.main.worldView;
  let perspective=1;
  if(view && this.artScene.def?.id==='woodland'){
   const blend=Math.max(0,Math.min(1,(this.y-3760)/200,(540-Math.abs(this.x-2800))/120));
   const screenDepth=Math.max(-.5,Math.min(.5,(this.y-view.centerY)/Math.max(1,view.height)));
   if(Number.isFinite(screenDepth)) perspective+=blend*screenDepth*.22;
  }
  this.feet.forEach(f=>f.setVisible(Boolean(walking)));
  if(walking){
   const scale=112*perspective*roomScale/512;this.sprite.setTexture('bird-walk',motion.frame).setDisplaySize(384*scale,424*scale).setOrigin(.5,1).setPosition(this.x,this.y+3-(491-424)*scale+motion.bounce);
   this.feet.forEach((foot,i)=>{const side=i?1:-1;foot.setTexture('bird-walk',motion.frame+(i?'Right':'Left')).setDisplaySize(192*scale,112*scale).setOrigin(.5,91/112).setFlipX(flip).setPosition(this.x+side*(flip?-1:1)*96*scale+Math.sin(motion.phase)*side*1.4,this.y+3-motion.lift[i]).setRotation(Math.sin(motion.phase)*side*.035).setDepth(depth-.1);});
  }else{
   if(art)this.sprite.setTexture(art.key,art.frame).setDisplaySize(art.size*perspective*roomScale*(1-motion.breath*.35),art.size*perspective*roomScale*(1+motion.breath)).setOrigin(.5,.96);
   else this.sprite.setTexture((this.index?'birdBlue':'birdYellow')+(this.facing.y<0?'Back':''));
   this.sprite.setPosition(this.x,this.y+3+(moving?Math.sin(time/75)*1.5:0));
  }
  this.sprite.setFlipX(flip).setDepth(depth).setRotation(moving?Math.sin(time/90)*.018:0);
  this.shadow.setScale(perspective*roomScale).setPosition(this.x,this.y+(this.artScene.roomArtBounds?3:5)).setDepth(-550);this.label.setPosition(this.x,this.y-(this.artScene.def?.id==='drizzle-hut'?70:55)).setDepth(8000);this.prompt.setPosition(this.x,this.y-(this.illustrated?(this.artScene.def?.id==='drizzle-hut'?146:116):82));
 }
}
