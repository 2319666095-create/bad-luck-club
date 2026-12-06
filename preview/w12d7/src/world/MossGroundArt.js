// W1.2D.3: registered Ground Floor only. Original approved background stays untouched.
export const GROUND_FLOOR={left:70,right:1210,top:295,bottom:920};
export const GROUND_ART_KEY='moss-ground-approved';
export const MOTOR={x:710,y:366,w:190,h:64,footY:398};
export const HATCH={x:325,y:363,w:145,h:110};
export const LIFT={x:990,y:365,w:164,h:100};
export const REPAIR_GROUND_STATIONS=[{x:710,y:445},{x:990,y:445}];
export const GROUND_ROPE={x:1105,y:500},GROUND_PEG={x:223,y:472};
export function preloadMossGround(scene){
 if(scene.def.mossGroundArt&&!scene.textures.exists(GROUND_ART_KEY))scene.load.image(GROUND_ART_KEY,new URL('../../assets/environments/moss_ground_floor_background.png',import.meta.url).href);
}
export function drawMossGround(scene){
 if(!scene.def.mossGroundArt)return false;
 if(!scene.textures.exists(GROUND_ART_KEY))throw Error('Missing approved Moss ground-floor background');
 const source=scene.textures.get(GROUND_ART_KEY).getSourceImage(),scale=Math.min(1280/source.width,1040/source.height);
 const art=scene.add.image(640,520,GROUND_ART_KEY).setOrigin(.5).setDisplaySize(source.width*scale,source.height*scale).setDepth(-10000);
 scene.renderLayers.track('Moss Ground / approved static background',art);return true;
}
export function drawGroundMotor(scene){
 // Retain the existing workshop motor frame, anchor its visible painted bottom to the floor.
 const texture=scene.textures.get('workshop-ink'),frame=texture.get('motor'),source=texture.getSourceImage();
 const w=frame.cutWidth,h=frame.cutHeight,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,frame.cutX,frame.cutY,w,h,0,0,w,h);
 const data=ctx.getImageData(0,0,w,h).data;let l=w,t=h,r=-1,b=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>=32){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
 if(r<l)throw Error('Empty existing Moss motor frame');
 const s=Math.min(190/(r-l+1),180/(b-t+1));
 const shadow=scene.add.graphics().setDepth(-550).fillStyle(0x271c15,.23).fillEllipse(MOTOR.x,MOTOR.footY,183,18);
 const art=scene.add.image(MOTOR.x,MOTOR.footY,'workshop-ink','motor').setOrigin((l+r)/2/w,b/h).setScale(s).setDepth(MOTOR.footY);
 scene.renderLayers.track('Moss Ground / motor and contact',shadow);scene.renderLayers.track('Moss Ground / motor and contact',art);
 return art;
}
export function drawGroundMechanismState(g,repair){
 g.clear();const installed=repair.installed;
 // Baked lift frame and hatch panel stay visible; only missing/installed hardware is rendered.
 // Hatch is still locked in this phase. Existing lock visual is registered to the painted panel.
 g.lineStyle(3,0x4d3a29);g.strokeCircle(325,384,9);g.fillStyle(0xa58655);g.fillCircle(325,384,4);
 for(const y of [316,398]){g.lineStyle(5,0x716251);g.lineBetween(264,y,276,y);g.lineBetween(374,y,386,y);}
 // Existing rope state, aligned to the painted lift's post and pulley locations.
 if(installed.spare_rope){g.lineStyle(4,0xd7bc82);g.lineBetween(929,212,929,387);g.lineBetween(1057,212,1057,387);g.lineStyle(2,0x71573c);g.strokeCircle(929,212,9);g.strokeCircle(1057,212,9);}
 if(installed.rusty_wrench){g.lineStyle(4,0xc8cabb);g.strokeCircle(710,338,13);g.lineBetween(698,338,722,338);}
 if(installed.wooden_peg){g.lineStyle(7,0xc39a61);g.lineBetween(938,379,959,366);}
 if(!repair.repaired){g.lineStyle(2,0x6a543b);g.lineBetween(776,321,778,336);g.fillStyle(0xa9553e);g.fillRect(769,336,17,17);g.lineStyle(2,0xe8d6a4);g.lineBetween(772,339,783,350);g.lineBetween(783,339,772,350);}
 else {g.lineStyle(4,0xc6ddac);g.strokeCircle(710,338,17);g.lineBetween(693,338,727,338);}
}
