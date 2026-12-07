import {atticComplete} from './MossAtticPuzzle.js';

export const MOSS_REWARD = 20;
export const MOSS_REWARD_LINE = 'Here. Twenty Lucky Pennies for the pair of you. You got my lift running and saw this through. Thank you.';

export function mossRewardReady(state, finishingDeparture=false){
 const story=state.areas['moss-basement']?.mossNarrative;
 return state.moss?.repaired===true&&atticComplete(state)&&story?.arrivalSeen===true&&
  (story.departureSeen===true||finishingDeparture)&&story.rewardGranted!==true;
}

export function grantMossReward(state){
 if(!mossRewardReady(state))return false;
 state.luckyPennies+=MOSS_REWARD;
 state.areas['moss-basement'].mossNarrative.rewardGranted=true;
 return true;
}
