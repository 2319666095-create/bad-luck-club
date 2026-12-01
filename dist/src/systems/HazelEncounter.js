import {HAZEL_LEAD, HAZEL_QUEST, meetHazel, hazelAccepted} from '../state/QuestSystem.js';
import {mailDiscovery} from './HazelMail.js';
import {routeDiscovery} from './HazelRoute.js';
import {deliveryDialogue,deliveryReady} from './HazelDelivery.js';

const line=(speaker,text)=>({speaker,text});
const H=text=>line('Hazel',text), P=text=>line('Pip',text), B=text=>line('Peb',text);
const dialogue=(lines,extra={})=>({name:'Hazel',presentation:'important',lines,...extra});
const recommended=[
 P("Hi! Nib told us to come and find you!"),
 H("Nib sent you?"),H("How unusual. He normally sends customers, not visitors."),
 B("He mentioned something about the forest trails."),H("Ah. So he has noticed."),
 H("Some of my old route records no longer agree with the paths around us."),
 P("Maybe we can help!"),H("Perhaps you can. There's something I'd like your help with.")
];
const independent=[
 H("Visitors? How unusual."),P("Hi! Is this your treehouse?"),H("Indeed. I keep records of the forest here."),
 B("What are you looking at?"),H("A map. Or at least, something that claims to be one."),
 P("Is something wrong with it?"),H("The paths on this map no longer agree with the forest around us."),
 B("You mean the map is outdated?"),H("That would be the simplest explanation."),
 H("Unfortunately, some of these changes are rather difficult to explain."),
 H("Actually, there is something you two might be able to help me with.")
];
const offer=[
 H("I found an unusual letter among some old postal records."),
 H("No recipient. No proper address. Only a series of route markings."),
 B("Have you tried following them?"),H("Twice."),H("The first time, I returned to the treehouse."),
 H("The second time, I returned to the treehouse from the opposite direction."),
 P("Maybe you took a wrong turn?"),H("That was my initial assumption."),
 H("Unfortunately, the trees appear to disagree."),
 H("I have several letters with similar markings inside my treehouse."),
 H("If we compare them with my route board, we might discover where this one was meant to go."),
 H("Would you two care to help?")
];
const accept=[
 H("Excellent. Two observers are considerably more useful than one."),
 H("The letters and my route board are inside the treehouse."),
 H("Come on up, both of you. And mind the ladder."),
 P("A treehouse investigation! This is going to be fun!"),
 B("Let's just hope the ladder is more reliable than her maps."),
 H("The ladder, at least, has never sent me in circles.")
];
const indoor=[
 H("Welcome to my little archive."),H("Mind the papers, please. Some of them are older than this treehouse."),
 P("Wow! Are all these letters yours?"),H("Not mine. I simply make sure they reach the right places."),
 H("Most of the time."),B("And these are your route records?"),H("Precisely."),
 H("Now, one of you should examine the letters on the mail shelf."),
 H("The other can check the route board."),
 H("Compare what you find. The markings should help us identify where the letters belong."),
 P("Leave it to us!"),B("Let's make sure we're looking at the same markings."),H("A promising start.")
];
const reminder=[H("The letters are on the mail shelf."),H("The route board should help you make sense of their markings."),H("Compare your findings. There is no need to rush.")];

export function hazelDialogue(state,location,notify=()=>{},next=()=>{},unlock=()=>{}){
 const area=state.area('hazel-treehouse'),q=state.quests.get(HAZEL_QUEST);
 if(location==='inside'){
  if(!hazelAccepted(state))return null;
  if(q.status==='completed')return dialogue(state.visited.has('forgotten-camp')?[H("Back again?"),H("Have you found anything worth recording?")]:[H("The old camp should be somewhere to the west."),H("Keep an eye on the trail markings.")]);
  if(deliveryReady(state))return deliveryDialogue(state,notify,next);
  if(q.flags.routeCompleted)return q.flags.routeDiscoverySeen?dialogue([H("We've made considerable progress."),H("I'd like to review our findings with you.")]):routeDiscovery(state);
  if(q.flags.mailCompleted)return q.flags.mailDiscoverySeen?dialogue([H("The triangle-marked letter is the interesting one."),H("Let's examine its route markings at the research desk.")]):mailDiscovery(state);
  return q.flags.indoorIntroSeen?dialogue(reminder):dialogue(indoor,{onComplete(){state.quests.flag(HAZEL_QUEST,'indoorIntroSeen');}});
 }
 if(hazelAccepted(state))return null;
 const first=!area.formalIntroSeen;
 const route=state.quests.records[HAZEL_LEAD]?.status==='active'||state.quests.records[HAZEL_LEAD]?.status==='completed'?'recommended':'independent';
 const finishEncounter=()=>{if(first){area.formalIntroSeen=true;area.introRoute=route;}meetHazel(state);};
 const choices=[
  {label:'Of course!',onSelect(){finishEncounter();next(dialogue(accept,{onComplete(){const activated=state.quests.activate(HAZEL_QUEST);if(activated)notify('New Quest: The Undelivered Letter');state.area('hazel-treehouse').accessGranted=true;unlock();}}));}},
  {label:'Maybe later.',onSelect(){finishEncounter();next(dialogue([H("Very well. The letter has waited this long. A little longer won't hurt.")]));}}
 ];
 return dialogue(first?[...(route==='recommended'?recommended:independent),...offer]:[H("Back again?"),H("Have you decided to help me with that rather troublesome letter?")],{choices});
}
