import { RECEIPT_QUEST } from '../state/QuestSystem.js';
const moss = text => ({speaker:'Moss',text});
const pip = text => ({speaker:'Pip',text});
const peb = text => ({speaker:'Peb',text});

const basementDocuments = {
 'basement-trial-pass': {
  name:'Trial Pass',
  lines:[
   'A Fate Exchange seal is stamped beside the word TRIAL. The space for the bearer’s name is too worn to read.',
   {speaker:'Pip',text:'So someone was allowed in.'},
   {speaker:'Peb',text:'That’s all the pass tells us.'},
   moss("That wasn't a visitor's pass."),
   pip('What do you mean?'),
   moss('Nothing. Just an old distinction.'),
   peb('You seem to know a lot about these documents.'),
   moss("I've been around long enough to recognise a bad idea when I see one."),
   moss('Put it back.'),
  ],
 },
 'basement-records': {
  name:'Old Records',
  lines:[
   'The ledger lists luck transfers in pairs. A gain in one account is matched by a loss in another.',
   {speaker:'Peb',text:'Two accounts for one transfer.'},
   {speaker:'Pip',text:'I wonder if they showed both birds the same page.'},
   moss("They wouldn't."),
   peb("Wouldn't what?"),
   moss('Show them the same page.'),
   pip('Why not?'),
   moss('Because if both sides understood the arrangement, there would be no one left to convince.'),
   peb('Someone always has to lose?'),
   moss("That's what the numbers say."),
   pip('Then why would anyone agree to it?'),
   moss('Because sometimes people are desperate enough to believe a promise.'),
  ],
 },
 'basement-survival-rules': {
  name:'Survival Rules',
  lines:[
   'An ink-stained rule is underlined twice: If you lose sight of your companion, go back to the last place you were together.',
   {speaker:'Pip',text:'Back to the last place. I can remember that.'},
   {speaker:'Peb',text:'Let’s try staying in sight first.'},
   moss('Good.'),
   pip("You sound like you've said that before."),
   moss('Maybe I have.'),
   peb('Is this also from the Exchange?'),
   moss('No.'),
   moss('That one was written for someone who needed reminding.'),
   pip('Did they find their friend?'),
   moss("...I don't know."),
  ],
 },
};

const basementArrival = [
 moss('Careful. Watch your step.'),
 pip('Whoa... You have an entire room down here?'),
 peb("These aren't ordinary storage boxes."),
 moss('Most things down here should have stayed forgotten.'),
 pip("What's all this paperwork?"),
 moss("Old records. Old mistakes. Things that don't need a second life."),
 peb('Then why keep them?'),
 moss("Because throwing something away doesn't mean it never happened."),
 pip('Are these from the Fate Exchange?'),
 moss("Don't start asking questions you aren't ready to hear the answers to."),
 moss("Go on. Look around if you must. Just... leave the papers where they are."),
];
const basementDeparture = [
 pip('Moss?'),
 moss('What?'),
 pip('Why did you keep all of this?'),
 moss("Some things shouldn't disappear just because people would rather forget them."),
 peb('Are you one of the people in these records?'),
 moss("You two really don't know when to stop asking questions."),
 pip('Sorry...'),
 moss("No. Don't apologise."),
 moss('Just remember something.'),
 peb('What?'),
 moss("The Fate Exchange doesn't give things away."),
 moss('Not luck. Not second chances. And certainly not freedom.'),
 pip('Then what does it take?'),
 moss("That's a question I spent a long time trying to answer."),
 moss("Come on. It's getting late."),
];
const basementAllReadOpening = [
 moss('So. You read everything.'),
 peb('Is there something you want to tell us?'),
 moss('Not today.'),
 pip('Will you tell us someday?'),
 moss('...Maybe.'),
];

const BASEMENT = 'moss-basement';
export function basementStory(state,stage,onComplete){
 const area=state.area(BASEMENT);
 const flag=stage==='arrival'?'arrivalSeen':'departureSeen';
 if(area.mossNarrative?.[flag])return null;
 const allRead=Object.keys(basementDocuments).every(id=>area.objects?.[id]?.read===true);
 const lines=stage==='arrival'?basementArrival:
  allRead?[...basementAllReadOpening,...basementDeparture.slice(2)]:basementDeparture;
 return {name:'Moss',presentation:'important',sharedAdvance:true,cancelable:false,lines,onComplete:()=>{
  area.mossNarrative??={};
  area.mossNarrative[flag]=true;
  onComplete();
 }};
}

export function dialogueFor(id,state){
 if(Object.hasOwn(basementDocuments,id)){
  if(state.areas[BASEMENT]?.objects?.[id]?.read===true)return null;
  return {...basementDocuments[id],sharedAdvance:true,onComplete:()=>{state.object(BASEMENT,id).read=true;}};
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
