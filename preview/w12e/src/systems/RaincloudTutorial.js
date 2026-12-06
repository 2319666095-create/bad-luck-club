import {saveLocal} from '../state/LocalSave.js';

// Foundation only: no automatic trigger, dialogue, or map changes.
export const raincloudTutorialStatus=state=>{
 const status=state.areas.woodland?.raincloudTutorial;
 return ['active','completed','skipped'].includes(status)?status:'available';
};
export const tutorialRaincloudActive=state=>raincloudTutorialStatus(state)==='active';
export function changeRaincloudTutorial(state,action,persist=()=>saveLocal(state)){
 const status=raincloudTutorialStatus(state);
 const next=action==='start'&&status==='available'?'active':action==='complete'&&status==='active'?'completed':action==='skip'&&['available','active'].includes(status)?'skipped':null;
 if(!next)return false;
 const area=state.area('woodland'),previous=area.raincloudTutorial;
 area.raincloudTutorial=next;
 if(persist()===false){if(previous===undefined)delete area.raincloudTutorial;else area.raincloudTutorial=previous;return false;}
 return true;
}
