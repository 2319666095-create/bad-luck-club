export function attachChestArtPreview(scene,ui){
 const toggleChest=event=>{
  if(event.code!=='KeyO'||event.repeat)return;
  scene.chestPreviewOpen=!scene.chestPreviewOpen;
  const art=scene.developerChestArt;
  if(!art)return;
  const prop=scene.def.props.find(p=>p.id==='drizzle-chest'),anchorY=prop.y+prop.h/2;
  if(scene.chestPreviewOpen)art.setTexture('drizzle_storage_chest_open').setOrigin(.48,.915).setDisplaySize(231,211).setPosition(prop.x,anchorY).setDepth(anchorY);
  else art.setTexture('drizzle_storage_chest').setOrigin(.5,1).setDisplaySize(189,189).setPosition(prop.x,anchorY).setDepth(anchorY);
  scene.developerChestOccluder.o.visualHeight=scene.chestPreviewOpen?211:189;
  ui.say(scene.chestPreviewOpen?'Developer preview: OPEN chest (press O to close).':'Developer preview: CLOSED chest (press O to open).',4200);
 };
 window.addEventListener('keydown',toggleChest);
 scene.events.once('shutdown',()=>window.removeEventListener('keydown',toggleChest));
 scene.add.text(720,22,'DEVELOPER CHEST PREVIEW  •  O: toggle closed/open  •  normal saves untouched',{fontFamily:'Arial, sans-serif',fontSize:'18px',color:'#fff2ce',backgroundColor:'#263529',padding:{x:9,y:5}}).setOrigin(.5,0).setScrollFactor(0).setDepth(12000);
 ui.say('Developer chest preview: press O to compare closed and open artwork.',6000);
}
