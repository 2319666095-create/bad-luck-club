const windswept=new URL('../../title/assets/Windswept.mp3',import.meta.url).href;
export const MUSIC=Object.freeze({menu:windswept,forest:windswept,interior:null,mystery:null,combat:null,boss:null});
export const AMBIENCE=Object.freeze({forest:null,interior:null,water:null,rain:null});

export function musicForScene(def){
 if(def.battle)return 'combat';
 if(['forgotten-camp','archives','cave'].includes(def.id))return 'mystery';
 if(def.illustratedInterior||['drizzle-hut','nib-shop','hazel-treehouse'].includes(def.id)||def.id.startsWith('moss-'))return 'interior';
 return 'forest';
}

// Reuse the original registration, Moss and storage chest sequences.
const open={notes:[190,315],type:'triangle',interval:.065,decay:.15,bend:.63,level:.038};
const close={...open,notes:[260,130]};
const claim={...open,notes:[660,880,1100],type:'sine',bend:1.025};
const gate={notes:[330,440,660],type:'triangle',interval:.12,decay:.45,bend:1,level:.09};
export const CUES=Object.freeze({
 gate,clatter:{notes:[640,310,870],type:'triangle',interval:.065,decay:.10,bend:.65,level:.045},
 chestOpen:open,chestClose:close,pickup:claim,door:{...open,level:.025},
 uiMove:{...close,notes:close.notes.slice(0,1),level:.018,decay:.075},
 uiConfirm:{...open,notes:open.notes.slice(1),level:.025,decay:.1},
 bookOpen:{...open,level:.024},bookClose:{...close,level:.022},page:{...close,notes:close.notes.slice(0,1),level:.021,decay:.075},
 equip:{...claim,notes:claim.notes.slice(0,2),level:.024},
 peck:{...close,notes:close.notes.slice(0,1),level:.027,decay:.07},
 hit:{...open,notes:close.notes.slice(1),level:.034,decay:.115},
 mushroomImpact:{...close,notes:close.notes.slice(1),level:.048},
 victory:{...gate,level:.052},defeat:{...close,level:.025},
 spray:{...open,notes:open.notes.slice(1),level:.023,decay:.12},
 badLuck:{...close,notes:close.notes.slice(1),level:.019,decay:.14},
});
