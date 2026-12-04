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
