import {OfficialRaincloudTutorial,RAINCLOUD_FLOWER,RAINCLOUD_EXIT_RADIUS,bothNearRaincloud} from '../systems/OfficialRaincloudTutorial.js';
import {attachRaincloudFlower} from './RaincloudTestFlower.js';
import {equipped} from '../cards/CardData.js';

export function attachOfficialRaincloud(scene,ui,state){
 if(scene.def.id!=='woodland')return null;
 const tutorial=new OfficialRaincloudTutorial(state);
 let flower=null,disposed=false;
 const panel=document.createElement('aside');panel.hidden=true;panel.style.cssText='position:fixed;bottom:70px;left:50%;transform:translateX(-50%);background:#f2ead7;color:#302d29;padding:10px 16px;border:1px solid #756681;border-radius:6px;text-align:center;z-index:8;font:16px Patrick Hand,sans-serif';
 const heading=document.createElement('strong');heading.textContent='Water the wilted flower.';const hint=document.createElement('div');hint.textContent='Bring a bird with a raincloud close to the flower.';const skip=document.createElement('button');const cross=document.createElement('span');cross.textContent='✕';cross.setAttribute('aria-hidden','true');skip.append(cross,' Skip Tutorial');skip.style.marginTop='5px';panel.append(heading,hint,skip);document.body.append(panel);
 skip.addEventListener('click',()=>{if(tutorial.skip()){panel.hidden=true;scene.personalRainclouds?.update(scene.time.now);document.getElementById('game')?.focus({preventScroll:true});}});
 function blocked(){const stump=scene.def.props.find(o=>o.id==='old-spore-stump');const guide=stump&&[0,1].every(i=>equipped(state,i).length)&&scene.players.some(p=>!state.cardGuide?.used?.[p.index]&&Math.hypot(p.x-stump.x,p.y-stump.y)<250);return ui.paused||ui.dialogue?.active||scene.transitioning||scene.battle||scene.encounterStarted||scene.campCoop?.moving||scene.cardSystem?.fans?.some(f=>f.open)||guide;}
 function update(){if(disposed)return;const busy=blocked(),near=bothNearRaincloud(scene.players,RAINCLOUD_EXIT_RADIUS);if(!busy)tutorial.begin(scene.players);const d=tutorial.data;
  if(!flower&&(d.status==='active'||d.restored))flower=attachRaincloudFlower(scene,ui,{position:RAINCLOUD_FLOWER,restored:d.restored,enabled:()=>tutorial.data.status==='active'&&tutorial.data.step==='watering'&&bothNearRaincloud(scene.players,RAINCLOUD_EXIT_RADIUS),onRestored:model=>{if(!tutorial.restore())model.reset();}});
  if(flower&&d.status==='skipped'&&!d.restored){flower.destroy();flower=null;}
  panel.hidden=!(d.status==='active'&&d.step==='watering'&&near&&!ui.paused&&!scene.transitioning);
  if(!busy&&near&&d.status==='active'&&d.step!=='watering'){const speech=tutorial.dialogue();if(speech)ui.startDialogue(speech,0);}
 }
 function destroy(){if(disposed)return;disposed=true;scene.events.off('postupdate',update);scene.events.off('shutdown',destroy);scene.events.off('destroy',destroy);flower?.destroy();panel.remove();}
 scene.events.on('postupdate',update);scene.events.once('shutdown',destroy);scene.events.once('destroy',destroy);return {tutorial,destroy};
}
