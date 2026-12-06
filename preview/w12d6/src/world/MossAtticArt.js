// W1.2D.6: official Attic art only. No scene, collision, camera, quest or save changes.
import {preloadAtticSprites,drawMossBalance,STATES} from './MossArtPreview.js';
export const ATTIC_ART_KEY='moss-attic-registered';
export const usesAtticArt=def=>def?.id==='moss-attic'&&!def.mossArtPreview;
export function preloadMossAttic(scene){
 if(!usesAtticArt(scene.def))return;
 if(!scene.textures.exists(ATTIC_ART_KEY))scene.load.image(ATTIC_ART_KEY,new URL('../../assets/environments/moss_attic_background.jpg',import.meta.url).href);
 preloadAtticSprites(scene);
}
export function drawMossAttic(scene){
 if(!usesAtticArt(scene.def))return false;
 const image=scene.textures.get(ATTIC_ART_KEY).getSourceImage();
 if(image.width!==2560||image.height!==2080)throw Error('Moss Attic background must be 2560 x 2080');
 const art=scene.add.image(0,0,ATTIC_ART_KEY).setOrigin(0,0).setDisplaySize(1280,1040).setDepth(-10000);
 scene.renderLayers.track('Moss Attic / registered static background',art);
 // Reuse the approved independent parts, neutral visual state only.
 // Existing gameplay remains inspection-only; no puzzle state or rewards are added.
 drawMossBalance(scene,STATES.A,{maps:false,storedDepth:490});
 return true;
}
