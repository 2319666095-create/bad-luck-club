import {basementDocumentPortraits} from '../world/BasementArt.js';

// Presentation only: never writes gameplay or saved state.
export const UI_THEME = Object.freeze({ink:'#302d29',cream:'#f2ead7',forest:'#536b50',olive:'#92945a',rust:'#a85639',mist:'#6a808b',dialogueFont:'Patrick Hand',displayFont:'Kalam',promptSize:19,mapInterval:120});
const A2='./src/ui/a2/';
export const PORTRAITS = Object.freeze({
 Pip:{url:A2+'Pip_OP04_05.png'},
 Peb:{url:A2+'Peb_OP04_05.png'},
 Moss:{url:'./assets/characters/canonical-atlas.png',crop:[1024,512,512]},
 Nib:{url:'./assets/characters/Nib/Nib_DialoguePortrait.png'},
 Hazel:{url:'./assets/characters/Hazel/Hazel_DialoguePortrait.png'},
 Drizzle:{url:'/bad-luck-club/assets/characters/Drizzle/drizzle_portrait.png'},
 'A Little Bad Luck...':{url:'./assets/portraits/raincloud-reminder.png'},
 'Recovered Expedition Journal':{url:'./assets/props/camp/expedition_journal.png'}
});
export function dialogueMode(definition){
 if(definition?.reward)return 'reward';
 if(definition?.presentation==='bubble')return 'bubble';
 if(definition?.blocking===false&&!definition.choices?.length&&definition.presentation!=='important')return 'bubble';
 return 'important';
}
export function statusValues(player,battleBird){return {hp:Math.max(0,Math.min(5,battleBird?.hp??player.hp??5)),fortune:Math.max(0,Math.min(15,battleBird?.misfortune??player.combatMisfortune??0))};}
export function promptLabel(target){
 if(target?.source?.id==='drizzle-exit')return 'Exit';
 const text=target?.prompt??'';
 if(['Investigate the old waterway.','Operate the water intake.','Operate the diversion control.','Operate the water gate.'].includes(text))return text;
 if(text==='Read Expedition Journal'||text==='Open Chest'||text==='Close Chest'||text==='Collect Supplies')return text;
 if(/open record box/i.test(text))return 'Open Record Box';
 if(text==='Clear Moss'||text==='Examine Base')return text;
 if(/hold|steady|pull/i.test(text))return 'Hold';
 if(/repair|install|mechanism|lift motor/i.test(text))return 'Repair';
 if(target?.source?.type==='pickup'||/collect/i.test(text))return 'Pick Up';
 if(target?.source?.type==='npc'||/talk/i.test(text))return 'Talk';
 if(target?.source?.interactive||/enter|return|climb/i.test(text))return 'Enter';
 if(/push/i.test(text))return 'Push';
 if(text==='Shop')return 'Shop';
 if(/lever|toggle/i.test(text))return 'Use';
 return 'Inspect';
}
export function renderPortrait(element,speaker){
 if(element.portraitSpeaker===speaker)return;
 element.portraitSpeaker=speaker;
 element.replaceChildren();
 const documentPortrait=Object.hasOwn(basementDocumentPortraits,speaker)?basementDocumentPortraits[speaker]:null;
 const art=documentPortrait?{url:documentPortrait}:PORTRAITS[speaker];
 element.classList.toggle('document-portrait',Boolean(documentPortrait));
 element.hidden=!art;
 element.classList.toggle('atlas-crop',Boolean(art?.crop));
 element.style.backgroundImage='';
 if(!art)return;
 element.setAttribute('aria-label',speaker);
 if(art.crop){
  const [x,y,size]=art.crop;
  element.style.backgroundImage=`url("${art.url}")`;
  element.style.backgroundSize=`${1536/size*100}% ${1024/size*100}%`;
  element.style.backgroundPosition=`${x/(1536-size)*100}% ${y/(1024-size)*100}%`;
  return;
 }
 const img=document.createElement('img');
 img.src=art.url;img.alt='';img.draggable=false;
 element.append(img);
}
export function renderStatus(element,value,total,kind,label){
 element.setAttribute('aria-label',label);element.setAttribute('role','img');
 if(element.statusValue===value)return;element.statusValue=value;
 element.replaceChildren(...Array.from({length:total},(_,i)=>{const mark=document.createElement('i');const fill=Math.max(0,Math.min(1,value-i));mark.className=`${kind} ${fill===1?'full':fill>0?'half':'empty'}`;mark.setAttribute('aria-hidden','true');return mark;}));
}
