import { SharedInventory } from './SharedInventory.js';
import { QuestSystem,CAMP_LEAD } from './QuestSystem.js';
export const PLAYER_MAX_HP = 5;
// Keep save and combat units while showing players a 15-HP scale.
export const displayHP = health => Number((health * 3).toFixed(2));

export class GameState {
 constructor(){this.reset();}
 reset(){
  this.players=[{id:'pip',name:'PIP',color:0xe5c751,distance:0,interactions:0,misfortune:25},{id:'peb',name:'PEB',color:0x72b5d9,distance:0,interactions:0,misfortune:25}];
  this.players.forEach(p=>{p.hp=PLAYER_MAX_HP;p.combatMisfortune=0;});this.sharedCards={};this.moss=null;this.cardGuide={};this.cardCopies=[];this.selectedCardSlots=[0,0];this.personalItems=[{},{}];this.luckyPennies=0;this.checkpoint=null;this.resumePending=false;
  this.inventory=new SharedInventory();this.quests=new QuestSystem();this.visited=new Set();this.areas={};this.current='forest';this.completed=false;
 }
 area(id){return this.areas[id]??(this.areas[id]={solved:false,crates:{},objects:{}});}
 object(areaId,id){const area=this.area(areaId);area.objects??={};return area.objects[id]??(area.objects[id]={});}
 setMisfortune(index,value){if(!this.players[index]||!Number.isFinite(value))return false;this.players[index].misfortune=Math.max(0,Math.min(100,value));return true;}
 visit(id){this.current=id;this.visited.add(id);if(id==='forgotten-camp'&&this.quests.records[CAMP_LEAD]?.status==='active')this.quests.complete(CAMP_LEAD);}
 savePlayers(players){players.forEach((p,i)=>{if(p.facing)this.players[i].facing={...p.facing};this.players[i].distance=p.distance??this.players[i].distance;this.players[i].interactions=p.interactions??this.players[i].interactions;});}
}
export const gameState=new GameState();
