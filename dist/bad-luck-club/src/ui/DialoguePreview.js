import { ARRIVAL_LINES } from '../systems/RegistrationTutorial.js';
import { drizzleDialogue } from '../systems/DrizzleEncounter.js';

export const DIALOGUE_PREVIEW='developerDialogue';
export function attachDialoguePreview(scene,ui){
 const original=drizzleDialogue(ui.state,'outside');
 const [npc]=original.lines;
 const menu=document.createElement('aside');
 menu.className='dialogue-test';
 menu.setAttribute('aria-label','Dialogue UI Test presets');
 menu.append('Dialogue UI Test · Existing dialogue excerpts');
 const bubble=line=>()=>ui.startDialogue({presentation:'bubble',blocking:false,lines:[line]},0);
 const story=withChoices=>()=>ui.startDialogue({
  name:original.name,presentation:'important',lines:original.lines.slice(0,withChoices?5:3),
  choices:withChoices?original.choices.map(({label})=>({label})):undefined
 },0);
 for(const [label,action] of [
  ['Pip bubble',bubble(ARRIVAL_LINES[0])],['Peb bubble',bubble(ARRIVAL_LINES[1])],
  ['NPC bubble',bubble(npc)],['Narrative speakers',story(false)],['Narrative choices',story(true)]
 ]){
  const button=document.createElement('button');
  button.type='button';button.textContent=label;
  button.addEventListener('click',action);
  menu.append(button);
 }
 document.body.append(menu);
 scene.events.once('shutdown',()=>menu.remove());
 return {render(){menu.hidden=ui.mode!==null;}};
}
