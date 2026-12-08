const windswept=new URL('../../title/assets/Windswept.mp3',import.meta.url).href;
const asset=(name,ext='mp3')=>new URL('../../assets/audio/'+name+'.'+ext,import.meta.url).href;
export const MUSIC=Object.freeze({menu:windswept,forest:windswept,interior:asset('music/interior'),mystery:asset('music/mystery'),combat:asset('music/combat','blc'),boss:asset('music/boss','blc')});
export const AMBIENCE=Object.freeze({forest:asset('ambience/forest'),interior:asset('ambience/interior'),water:asset('ambience/water'),rain:asset('ambience/rain')});
export const MUSIC_NAMES={forest:'Windswept',interior:'Folk Round',mystery:'Reign Supreme',combat:'Adventure calls',boss:'Jungle encounter battle'};
export const AMBIENCE_NAMES={forest:'Forest ambience',interior:'Indoor wind',water:'Flowing water',rain:'Rain'};

export function musicForScene(def){
 // Boss music starts after its intro dialogue, not when the arena loads.
 if(def.boss)return 'forest';
 if(def.battle)return 'combat';
 if(['forgotten-camp','archives','cave'].includes(def.id))return 'mystery';
 if(def.illustratedInterior||['drizzle-hut','nib-shop','hazel-treehouse'].includes(def.id)||def.id.startsWith('moss-'))return 'interior';
 return 'forest';
}

// Original project cues retained for gates, tools, doors and chests.
const open={notes:[190,315],type:'triangle',interval:.065,decay:.15,bend:.63,level:.038};
const close={...open,notes:[260,130]};
const claim={...open,notes:[660,880,1100],type:'sine',bend:1.025};
const gate={notes:[330,440,660],type:'triangle',interval:.12,decay:.45,bend:1,level:.09};
const cue=(name,level)=>({source:asset('cues/'+name),level});
export const CUES=Object.freeze({
 gate,clatter:{notes:[640,310,870],type:'triangle',interval:.065,decay:.10,bend:.65,level:.045},
 chestOpen:open,chestClose:close,chestClaim:claim,door:{...open,level:.025},
 uiMove:cue('ui-move',.15),uiConfirm:cue('ui-confirm',.21),
 bookOpen:cue('book-open',.27),bookClose:cue('book-close',.23),page:cue('page',.26),
 equip:cue('equip',.27),pickup:cue('pickup',.27),
 peck:cue('peck',.23),hit:cue('hit',.38),damage:cue('damage',.35),
 mushroomImpact:cue('mushroom-impact',.45),mushroomSpores:cue('spray',.30),
 featherCast:cue('spray',.19),thornCast:cue('mushroom-impact',.22),
 acornCast:cue('spray',.14),acornImpact:cue('mushroom-impact',.36),
 guardCast:{...gate,notes:[280,420],level:.035},remedyCast:{...claim,level:.027},
 curseCast:cue('raincloud',.22),treeSweep:cue('spray',.27),
 treeRoots:cue('mushroom-impact',.32),treeBranches:cue('hit',.31),
 treeBurst:cue('damage',.26),treeBackfire:cue('raincloud',.32),
 spray:cue('spray',.32),badLuckRise:cue('bad-luck-rise',.19),badLuck:cue('raincloud',.23),
 victory:cue('victory',.36),defeat:cue('defeat',.35),
});
