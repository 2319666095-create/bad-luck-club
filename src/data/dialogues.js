import { RECEIPT_QUEST } from '../state/QuestSystem.js';
const basementDocuments = {
 'basement-trial-pass': {
  name:'Trial Pass',
  lines:[
   'A Fate Exchange seal is stamped beside the word TRIAL. The space for the bearer’s name is too worn to read.',
   {speaker:'Pip',text:'So someone was allowed in.'},
   {speaker:'Peb',text:'That’s all the pass tells us.'},
  ],
 },
 'basement-records': {
  name:'Old Records',
  lines:[
   'The ledger lists luck transfers in pairs. A gain in one account is matched by a loss in another.',
   {speaker:'Peb',text:'Two accounts for one transfer.'},
   {speaker:'Pip',text:'I wonder if they showed both birds the same page.'},
  ],
 },
 'basement-survival-rules': {
  name:'Survival Rules',
  lines:[
   'An ink-stained rule is underlined twice: If you lose sight of your companion, go back to the last place you were together.',
   {speaker:'Pip',text:'Back to the last place. I can remember that.'},
   {speaker:'Peb',text:'Let’s try staying in sight first.'},
  ],
 },
};

export function dialogueFor(id,state){
 if(Object.hasOwn(basementDocuments,id)){
  const areaId='moss-basement';
  if(state.areas[areaId]?.objects?.[id]?.read===true)return null;
  return {...basementDocuments[id],sharedAdvance:true,onComplete:()=>{state.object(areaId,id).read=true;}};
 }
 const q=state.quests.get(RECEIPT_QUEST);
 if(id==='archives-table'){
  if(q.status==='not_discovered')return {name:'Archive Reading Table',lines:['A ledger lists transfers between luck accounts. Most numbers mean nothing to you yet.','A matching receipt would help. Try the old grove in the Crooked Forest.']};
  if(q.flags.verified)return {name:'Archive Reading Table',lines:['The receipt matches this entry. Your Archive Note preserves the number.','The town records keeper can help make sense of it.']};
  return {name:'Archive Reading Table',lines:['The damaged number matches a transaction in the ledger.','One account received luck. Another account lost the same amount.','You copy the entry into an Archive Note. The records keeper in Town Square should see this.'],onComplete:()=>{if(!state.inventory.has('damaged_receipt'))return;state.quests.flag(RECEIPT_QUEST,'verified');state.inventory.addUnique('archive_note');}};
 }
 if(id==='town-keeper'){
  if(q.status==='completed')return {name:'Mara · Records Keeper',lines:['Your copy is safe. A receipt is a small thing, but it gives us something to question.','Whatever you find next, keep looking after each other.']};
  if(q.flags.verified)return {name:'Mara · Records Keeper',lines:['That transaction number... yes, this is a transfer entry.','The Exchange calls it an improvement. The ledger suggests someone else paid for it.','Keep both documents. Headquarters may have answers that this town does not.'],onComplete:()=>{if(state.quests.get(RECEIPT_QUEST).flags.verified)state.quests.complete(RECEIPT_QUEST);}};
  if(q.status==='active')return {name:'Mara · Records Keeper',lines:['You found a receipt? The rain has done a very thorough editing job.','Take it to the Old Archives, northeast of the square. Use the reading table, then bring me what you find.']};
  return {name:'Mara · Records Keeper',lines:['Welcome. We keep records here. The Exchange prefers to keep promises.','If you find a discarded receipt in the forest, the Old Archives may have its matching entry.','The north road is open whenever you are ready. This can wait.']};
 }
 if(id==='branch-clerk')return {name:'Exchange Clerk',lines:['Welcome to the Fate Exchange. We process requests in order of apparent inevitability.',state.inventory.has('damaged_receipt')?'That receipt looks damaged. The Old Archives have sturdier paperwork.':'For old transactions, try the Old Archives across town.','Headquarters is beyond the Echoing Cave. Please keep your friend with you.']};
 if(id==='manager')return {name:'The Manager',lines:['Welcome to Headquarters. I trust the journey was within the expected range of inconvenient.',q.flags.verified?'You have a transfer record. One receipt is not the entire ledger, but I see you have been paying attention.':'The Fate Machine balances accounts. A modest adjustment can sound quite attractive.','There is more to discuss another day. For now, you may inspect the machine chamber together.']};
 return {name:'Island Notice',lines:['The way ahead is open. Stay together.']};
}
