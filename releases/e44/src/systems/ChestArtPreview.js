// Shared presentation for the normal storage chest and the isolated developer preview.
export function setChestArtOpen(scene,open){
 const view=scene.drizzleChestView;
 if(!view)return false;
 const {prop,art,occluder}=view,anchorY=prop.y+prop.h/2;
 if(open)art.setTexture('drizzle_storage_chest_open').setOrigin(.48,.915).setDisplaySize(231,211);
 else art.setTexture('drizzle_storage_chest').setOrigin(.5,1).setDisplaySize(189,189);
 art.setPosition(prop.x,anchorY).setDepth(anchorY);
 occluder.o.visualHeight=open?211:189;
 return true;
}
// The illustrated chest has two approved frames, so a short grounded squash
// bridges them without moving the collision box, anchor, or contact shadow.
function chestSound(scene,action){
 const c=scene.sound?.context;
 if(!c||c.state!=='running'||scene.sound.mute)return;
 const volume=Math.max(0,Math.min(1,scene.sound.volume??1));
 if(!volume)return;
 const notes=action==='claim'?[660,880,1100]:action==='open'?[190,315]:[260,130];
 try{
  for(const [i,f] of notes.entries()){
   const o=c.createOscillator(),g=c.createGain(),at=c.currentTime+i*.065;
   o.type=action==='claim'?'sine':'triangle';
   o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(action==='claim'?f*1.025:f*.63,at+.075);
   g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(.038*volume,at+.012);g.gain.exponentialRampToValueAtTime(.001,at+.13);
   o.connect(g);g.connect(c.destination);o.start(at);o.stop(at+.15);
   o.onended=()=>{o.disconnect();g.disconnect();};
  }
 }catch{/* unsupported or interrupted audio must never block interaction */}
}
function rewardSparkles(scene,view){
 if(!scene.add?.circle||!scene.tweens?.add)return;
 const {prop}=view,anchor=prop.y+prop.h/2;
 for(let i=0;i<5;i++){
  const dx=(i-2)*17,dy=9*(i%2),dot=scene.add.circle(prop.x+dx,anchor-110-dy,3+(i%3),0xffdda0,.9).setDepth(anchor+2);
  scene.tweens.add({targets:dot,y:dot.y-36-dy,alpha:0,scaleX:.35,scaleY:.35,duration:350+i*35,ease:'Quad.easeOut',onComplete:()=>dot.destroy()});
 }
}
export function animateChestAction(scene,result){
 const view=scene.drizzleChestView;
 if(!view)return false;
 const {art}=view,open=result.chestOpen===true,action=result.chestAction;
 scene.tweens?.killTweensOf?.(art);
 // Interruptions always snap to an authoritative frame before the next effect.
 if(action==='claim'){
  setChestArtOpen(scene,open);rewardSparkles(scene,view);chestSound(scene,action);return true;
 }
 if(!scene.tweens?.add||!['open','close'].includes(action)){setChestArtOpen(scene,open);return true;}
 setChestArtOpen(scene,!open);
 const preHeight=open?189:211,finalHeight=open?211:189;
 chestSound(scene,action);
 scene.tweens.add({targets:art,displayHeight:preHeight*.92,duration:85,ease:'Quad.easeIn',onComplete:()=>{
  setChestArtOpen(scene,open);art.setDisplaySize(open?231:189,finalHeight*.94);
  scene.tweens.add({targets:art,displayHeight:finalHeight,duration:135,ease:'Quad.easeOut',onComplete:()=>setChestArtOpen(scene,open)});
 }});
 return true;
}
export function attachChestArtPreview(scene,ui){
 const toggleChest=event=>{
  if(event.code!=='KeyO'||event.repeat)return;
  scene.chestPreviewOpen=!scene.chestPreviewOpen;
  setChestArtOpen(scene,scene.chestPreviewOpen);
  ui.say(scene.chestPreviewOpen?'Developer preview: OPEN chest (press O to close).':'Developer preview: CLOSED chest (press O to open).',4200);
 };
 window.addEventListener('keydown',toggleChest);
 scene.events.once('shutdown',()=>window.removeEventListener('keydown',toggleChest));
 scene.add.text(720,22,'DEVELOPER CHEST PREVIEW  •  O: toggle closed/open  •  normal saves untouched',{fontFamily:'Arial, sans-serif',fontSize:'18px',color:'#fff2ce',backgroundColor:'#263529',padding:{x:9,y:5}}).setOrigin(.5,0).setScrollFactor(0).setDepth(12000);
 ui.say('Developer chest preview: press O to compare closed and open artwork.',6000);
}
