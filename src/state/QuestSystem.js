export const RECEIPT_QUEST='damaged_receipt';
export class QuestSystem {
 constructor(){this.records={};}
 get(id){return this.records[id]??(this.records[id]={status:'not_discovered',flags:{}});}
 activate(id){const q=this.get(id);if(q.status!=='not_discovered')return false;q.status='active';return true;}
 flag(id,key,value=true){const q=this.get(id);q.flags[key]=value;}
 complete(id){const q=this.get(id);if(q.status!=='active')return false;q.status='completed';return true;}
}
export function receiptObjective(state){const q=state.quests.get(RECEIPT_QUEST);if(q.status==='completed')return 'Optional quest complete · A Damaged Receipt';if(q.flags.verified)return 'Optional · Bring the Archive Note to the records keeper in Town Square';if(q.status==='active')return 'Optional · Take the Damaged Receipt to the Old Archives reading table';return 'Optional · A damaged receipt may be hidden in the forest grove';}
