import {clampCombatMisfortune} from '../state/CombatMisfortune.js';

export const FATE_ABILITIES = {
 feather_shot: {cooldown:1.2, targeting:'direction', effect:{damage:5, range:360, speed:580, projectileRadius:6}},
 thorn_burst: {cooldown:2, targeting:'area', effect:{damage:7, distance:115, radius:68, delay:0}},
 falling_acorn: {cooldown:4, targeting:'area', effect:{damage:12, distance:180, radius:82, delay:.6}},
 feather_guard: {cooldown:6, targeting:'ally', effect:{capacity:10, duration:4}},
 forest_remedy: {cooldown:8, targeting:'ally', effect:{fraction:.15}},
 curse_reversal: {cooldown:5, targeting:'direction', effect:{damage:4, range:320, speed:510, projectileRadius:15}},
};

export function fateRules(cardId){
 const ability=FATE_ABILITIES[cardId];
 if(!ability)return '';
 const {effect,cooldown}=ability;
 let detail;
 if(cardId==='feather_guard')detail=`Absorbs up to ${effect.capacity} damage for ${effect.duration}s.`;
 else if(cardId==='forest_remedy')detail=`Restores ${effect.fraction*100}% of maximum HP.`;
 else if(cardId==='curse_reversal')detail=`Deals ${effect.damage} + your current Bad Luck in damage. Bad Luck is retained.`;
 else detail=`Deals ${effect.damage} damage${ability.targeting==='area'?' to each enemy in range':''}.`;
 return `${detail} Cooldown: ${cooldown}s.`;
}

export function fateDamage(cardId, effect, bird){
 return effect.damage+(cardId==='curse_reversal'?clampCombatMisfortune(bird?.misfortune):0);
}

export function allyEffect(cardId, effect, bird, time){
 if(!bird||bird.hp<=0)return false;
 if(cardId==='feather_guard'){
  bird.guard={capacity:effect.capacity,until:time+effect.duration};
 }else{
  if(bird.hp>=bird.maxHP)return false;
  bird.hp=Math.min(bird.maxHP,bird.hp+bird.maxHP*effect.fraction);
 }
 return true;
}

export function absorbDamage(bird, amount, time){
 if(!bird.guard||bird.guard.until<=time){delete bird.guard;return amount;}
 const absorbed=Math.min(amount,bird.guard.capacity);
 bird.guard.capacity-=absorbed;
 if(bird.guard.capacity<=0)delete bird.guard;
 return amount-absorbed;
}
