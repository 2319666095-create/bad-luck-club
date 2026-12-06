import {ATTIC_ART_KEY,APPROVED_ART,sourcePoint} from './MossAtticArt.js';
import {raincloudSummary} from '../systems/OfficialRaincloudTutorial.js';

// Reuse clean wood, the tray's own border and existing carpet pixels. The
// original master and extracted sprites stay unchanged; no generated art.
export const TRAY_RESTORE=[
 {source:[930,520,156,46],dest:[607,520,156,46]},
 {source:[930,520,157,46],dest:[763,520,157,46]},
 {source:[607,620,313,13],dest:[607,566,313,13]},
 {source:[607,800,313,39],dest:[607,579,313,39]}
];
export function restoreAtticTray(scene){
 const image=scene.textures.get(ATTIC_ART_KEY).getSourceImage();
 const key=ATTIC_ART_KEY+'-clean-tray';
 if(!scene.textures.exists(key)){
  const texture=scene.textures.createCanvas(key,313,98),ctx=texture.getContext();
  for(const {source,dest}of TRAY_RESTORE)ctx.drawImage(image,...source,dest[0]-607,dest[1]-520,dest[2],dest[3]);
  texture.refresh();
 }
 const p=sourcePoint(607,520),view=scene.add.image(p.x,p.y,key).setOrigin(0,0).setScale(APPROVED_ART.scale).setDepth(-9999);
 scene.renderLayers.track('Approved Attic / reused clean tray pixels',view);return view;
}
export function showAtticRainFeedback(scene,ui,persist){
 const d=scene.atticPuzzle?.data;
 if(!d?.completed||d.route!=='beautiful-disaster'||d.rainSummarySeen||scene.atticRainFeedbackOpen||ui.paused||scene.transitioning)return false;
 const definition={...raincloudSummary,onComplete:()=>{d.rainSummarySeen=true;scene.atticRainFeedbackOpen=false;persist();}};
 if(!ui.startDialogue(definition,0))return false;
 scene.atticRainFeedbackOpen=true;return true;
}
export function attachStationaryMoss(scene,narrative,model){
 const anchor={...sourcePoint(350,480),w:32,h:26};
 scene.dialogueActors={...scene.dialogueActors,Moss:anchor};
 const art=scene.add.image(anchor.x,anchor.y,'characters-ink','moss').setOrigin(.5,.96).setDisplaySize(154,154).setDepth(anchor.y);
 scene.renderLayers.track('Moss / stationary Old Maps desk',art);
 const maps=scene.worldObjects.registry.objects.find(o=>o.id==='old-maps');
 if(maps){maps.prompt='Talk to Moss';maps.actions.interact=()=>{const dialogue=narrative.talk(model.data);return dialogue?{success:true,dialogue}:{success:true,feedback:model.status()};};}
 return art;
}
