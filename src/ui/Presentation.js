import {basementDocumentPortraits} from '../world/BasementArt.js';

// Presentation only: never writes gameplay or saved state.
export const UI_THEME = Object.freeze({ink:'#302d29',cream:'#f2ead7',forest:'#536b50',olive:'#92945a',rust:'#a85639',mist:'#6a808b',dialogueFont:'Patrick Hand',displayFont:'Kalam',promptSize:19,mapInterval:120});
// Reference-conditioned provisional illustrated atlas. Original approved design sheets remain canonical.
// Browser crops preserve the atlas; replace URLs/crops after art review.
export const PORTRAITS = Object.freeze({Pip:{url:'/bad-luck-club/assets/characters/canonical-atlas.png',crop:[90,0,350]},Peb:{url:'/bad-luck-club/assets/characters/canonical-atlas.png',crop:[600,0,350]},Moss:{url:'/bad-luck-club/assets/characters/canonical-atlas.png',crop:[1024,512,512]},Nib:{url:'/bad-luck-club/assets/characters/Nib/Nib_DialoguePortrait.png'},Hazel:{url:'/bad-luck-club/assets/characters/Hazel/Hazel_DialoguePortrait.png'},'A Little Bad Luck...':{url:'/bad-luck-club/assets/portraits/raincloud-reminder.png'},Drizzle:{url:'/bad-luck-club/assets/characters/Drizzle/drizzle_portrait.png'}});
export function dialogueMode(definition){
 if(definition?.presentation==='important'||['Moss','Drizzle'].includes(definition?.name)||definition?.lines?.some(l=>['Moss','Drizzle'].includes(l?.speaker)))return 'important';
 return definition?.presentation==='bubble'?'bubble':'panel';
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
 const documentPortrait=speaker==='Recovered Note'?'/bad-luck-club/assets/props/camp/record_box_open.png':
  Object.hasOwn(basementDocumentPortraits,speaker)?basementDocumentPortraits[speaker]:null;
 const art=documentPortrait?{url:documentPortrait}:speaker==='Recovered Expedition Journal'?{url:'/bad-luck-club/assets/props/camp/expedition_journal.png'}:PORTRAITS[speaker];element.setAttribute('data-character',speaker??'');
 element.setAttribute('aria-label',documentPortrait?speaker:art?`${speaker} illustrated portrait (provisional)`:`${speaker??'Character'} — approved portrait pending`);
 if(element.portraitSpeaker===speaker)return;element.portraitSpeaker=speaker;element.replaceChildren();element.textContent=art?'':speaker?.slice(0,1)??'';
 element.classList.toggle('document-portrait',Boolean(documentPortrait));
 element.classList.toggle('has-art',Boolean(art&&!documentPortrait));
 if(art&&!art.crop){
  element.style.backgroundImage='';element.style.backgroundSize='';element.style.backgroundPosition='';
  const img=document.createElement('img');img.alt=speaker;img.draggable=false;
  if(documentPortrait){
   img.hidden=true;
   img.addEventListener('load',()=>{
    if(img.parentNode!==element)return;
    img.hidden=false;
    element.replaceChildren(img);
    element.classList.add('has-art');
   },{once:true});
   img.addEventListener('error',()=>{if(img.parentNode===element)element.textContent=speaker.slice(0,1);},{once:true});
  }
  // Frame the recovered papers in the existing illustration without editing the PNG.
  if(speaker==='Recovered Note')img.style.objectViewBox='inset(43% 24% 31% 18%)';
  if(speaker==='Recovered Expedition Journal'){img.style.width='100%';img.style.height='100%';img.style.objectFit='contain';}
  element.append(img);img.src=art.url;return;
 }
 if(element.style){if(art){const [x,y,size]=art.crop;element.style.backgroundImage=`url("${art.url}")`;element.style.backgroundSize=`${1536/size*100}% ${1024/size*100}%`;element.style.backgroundPosition=`${x/(1536-size)*100}% ${y/(1024-size)*100}%`;}else{element.style.backgroundImage='';element.style.backgroundSize='';element.style.backgroundPosition='';}}

}
export function renderStatus(element,value,total,kind,label){
 element.setAttribute('aria-label',label);element.setAttribute('role','img');
 if(element.statusValue===value)return;element.statusValue=value;
 element.replaceChildren(...Array.from({length:total},(_,i)=>{const mark=document.createElement('i');const fill=Math.max(0,Math.min(1,value-i));mark.className=`${kind} ${fill===1?'full':fill>0?'half':'empty'}`;mark.setAttribute('aria-hidden','true');return mark;}));
}
