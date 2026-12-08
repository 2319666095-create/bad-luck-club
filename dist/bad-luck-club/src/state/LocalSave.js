import {grantMossPennies} from './QuestSystem.js';
import {saveRouting} from './SaveRouting.js';
import {migrateDrizzleInvitation} from '../systems/DrizzleEncounter.js';
import {mossState,MOSS_PARTS} from '../systems/MossRepair.js';
import {CARDS,CARD_SLOTS,ensureCards} from '../cards/CardData.js';
import {ITEMS} from '../data/items.js';
export const SAVE_KEY='bad-luck-club-save-v1';
const count=n=>Number.isInteger(n)&&n>=0&&n<=999?n:0;
export function saveLocal(state,storage){try{storage??=saveRouting;storage?.setItem(SAVE_KEY,JSON.stringify({version:1,moss:state.moss,cardGuide:state.cardGuide,players:state.players,sharedCards:state.sharedCards,cardCopies:ensureCards(state),personalItems:state.personalItems,luckyPennies:state.luckyPennies,items:state.inventory.counts,quests:state.quests.records,areas:state.areas,visited:[...state.visited],checkpoint:state.checkpoint}));return true;}catch{return false;}}
function loadDecoded(state,storage){try{
 storage??=saveRouting;
 const d=JSON.parse(storage?.getItem(SAVE_KEY)??'null');if(!d||d.version!==1||!d.areas||typeof d.areas!=='object'||Array.isArray(d.areas)||!Array.isArray(d.players)||d.players.length!==2)return false;
 state.areas={};for(const [id,area] of Object.entries(d.areas)){if(!/^[a-z][a-z0-9-]*$/.test(id)||!area||typeof area!=='object'||Array.isArray(area))continue;state.areas[id]={...area,crates:area.crates&&typeof area.crates==='object'?area.crates:{},objects:area.objects&&typeof area.objects==='object'?area.objects:{}};}state.visited=new Set(Array.isArray(d.visited)?d.visited:[]);state.quests.records={};for(const [id,q] of Object.entries(d.quests??{}))if(q&&['not_discovered','active','completed'].includes(q.status))state.quests.records[id]={status:q.status,flags:q.flags??{}};
 for(let i=0;i<2;i++){const p=d.players[i];if(!p||typeof p!=='object')return false;state.players[i].hp=Number.isFinite(p.hp)&&p.hp>0?Math.min(5,p.hp):5;state.players[i].combatMisfortune=Number.isFinite(p.combatMisfortune)?Math.max(0,Math.min(15,Math.round(p.combatMisfortune*2)/2)):0;}
 state.cardGuide={journalSeen:d.cardGuide?.journalSeen===true,used:[0,1].map(i=>d.cardGuide?.used?.[i]===true)};
 state.sharedCards={};for(const id of Object.keys(CARDS))state.sharedCards[id]=Math.min(99,count(d.sharedCards?.[id]));
 const completed=state.areas.woodland?.mushroom?.completed===true;if(completed){state.sharedCards.poison_mushroom=Math.max(2,state.sharedCards.poison_mushroom??0);state.areas.woodland.mushroom.rewardGranted=true;}
 state.cardCopies=[];ensureCards(state,Array.isArray(d.cardCopies)?d.cardCopies:[]);const used=new Set();for(const c of state.cardCopies){const old=d.cardCopies?.find(v=>v.uid===c.uid&&v.cardId===c.cardId);if(!old)continue;const category=CARDS[c.cardId].category,key=`${old.owner}:${category}:${old.slot}`;
 if([0,1].includes(old.owner)&&Number.isInteger(old.slot)&&old.slot>=0&&old.slot<CARD_SLOTS[category]&&!used.has(key)){c.owner=old.owner;c.slot=old.slot;used.add(key);}c.readyAt=Number.isFinite(old.readyAt)?Math.min(old.readyAt,Date.now()+CARDS[c.cardId].cooldown*1000):0;}
 state.inventory.counts={};for(const id of Object.keys(ITEMS))if(count(d.items?.[id]))state.inventory.counts[id]=ITEMS[id].unique?1:count(d.items[id]);
 state.personalItems=[0,1].map(i=>Object.fromEntries(Object.entries(d.personalItems?.[i]??{}).filter(([id,n])=>/^[a-z_]+$/.test(id)&&count(n)>0)));state.luckyPennies=Number.isSafeInteger(d.luckyPennies)&&d.luckyPennies>=0?d.luckyPennies:0;
 if(d.moss&&typeof d.moss==='object'){const m=d.moss;state.moss={location:'yard',firstEncounterSeen:m.firstEncounterSeen===true,accidentSeen:m.accidentSeen===true,helpAccepted:m.helpAccepted===true,helpAvailable:m.helpAccepted===true,bumpSeen:m.bumpSeen===true,installed:Object.fromEntries(MOSS_PARTS.map(id=>[id,m.installed?.[id]===true])),repaired:m.repaired===true,repairQuest:m.repaired?'COMPLETED':m.helpAccepted?'ACTIVE':'AVAILABLE',hold:Math.min(1.5,Math.max(0,Number(m.hold)||0))};}mossState(state);
 state.checkpoint=d.checkpoint&&typeof d.checkpoint.scene==='string'&&Array.isArray(d.checkpoint.positions)&&d.checkpoint.positions.length===2?{scene:d.checkpoint.scene,entry:d.checkpoint.entry,positions:d.checkpoint.positions.map(p=>({x:p.x,y:p.y}))}:null;state.resumePending=true;return true;
 }catch{return false;}}

export function loadLocal(state,storage){const draft=new state.constructor();if(!loadDecoded(draft,storage))return false;migrateDrizzleInvitation(draft);grantMossPennies(draft);Object.assign(state,draft);return true;}
