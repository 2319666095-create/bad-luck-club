import {nibCoins} from '../state/QuestSystem.js';
export const TRAIL_MIX = Object.freeze({ id: 'hazelnut_mix', name: 'Hazelnut Trail Mix', price: 3 });
export const NIB_QUEST = 'a_merchants_favor';

export function createNibGreeting(state, notify) {
  const quest = state.quests.get(NIB_QUEST);
  if(quest.status==='active'&&nibCoins(state).length===3)return {name:'Nib',presentation:'important',lines:['All three Lucky Clover Coins! You found them. A merchant always pays a good finder.'],choices:[{label:'Return all 3 coins',onSelect(){if(state.quests.complete(NIB_QUEST)){state.luckyPennies+=3;notify('A Merchant’s Favor complete · +3 Lucky Pennies');}}}]};
  const intro = !quest.flags.metNib;
  const lines = (intro ? [
    ['Nib', 'Welcome, travellers! I’m Nib, the merchant of Western Woods.'],
    ['Nib', 'Well... most of them are reasonable.'],
    ['Pip', 'What happened to your delivery bag?'],
    ['Nib', 'It took a tumble on the path. Three Lucky Clover Coins rolled out.'],
    ['Nib', 'I promised them to a regular. Could you two help me find all three?'],
  ] : [['Nib', quest.status === 'active' ? `You've found ${nibCoins(state).length} of 3 coins. Check the trails around Western Woods!` : quest.status === 'completed' ? 'My favorite customers! Welcome back.' : 'Changed your mind? Those three coins still haven’t rolled home.']]).map(([speaker,text])=>({speaker,text}));
  const choices = quest.status === 'not_discovered' ? [
    {label:'We’ll look for it.',onSelect(){if(state.quests.activate(NIB_QUEST))notify('Quest started: A Merchant’s Favor');}},
    {label:'Maybe later.'},
  ] : [];
  if(quest.status!=='not_discovered')choices.push(...createNibShopDialogue(state,notify).choices);
  return {name:'Nib',presentation:'important',sharedAdvance:true,lines,choices,onComplete(){state.quests.flag(NIB_QUEST,'metNib');}};
}

export function createNibShopDialogue(state, notify) {
  return {
    name: 'Nib',
    lines: [
      `Freshly roasted! One pouch restores one feather. Your pair has ${state.luckyPennies} Lucky Pennies.`,
    ],
    choices: [
      {
        label: `Buy ${TRAIL_MIX.name} · ${TRAIL_MIX.price} pennies`,
        onSelect(owner) {
          if (state.luckyPennies < TRAIL_MIX.price) {
            notify('Not enough Lucky Pennies. Nib might have a little job for you.');
            return;
          }
          const bag = state.personalItems[owner];
          if ((bag[TRAIL_MIX.id] ?? 0) >= 999) {
            notify('This bag is full.');
            return;
          }
          bag[TRAIL_MIX.id] = (bag[TRAIL_MIX.id] ?? 0) + 1;
          state.luckyPennies -= TRAIL_MIX.price;
          notify(`Packed one pouch. Shared balance: ${state.luckyPennies} Lucky Pennies.`);
        },
      },
      { label: 'Just browsing' },
    ],
  };
}

export function createWelcomeBasketDialogue(state, notify) {
  const basket = state.object('nib-shop', 'welcome-basket');
  if (basket.claimed) return { feedback: 'The welcome envelope is empty.' };
  return {
    dialogue: {
      name: 'Nib',
      lines: ['Opening special! Three Lucky Pennies for the two of you. One envelope per pair.'],
      choices: [
        {
          label: 'Take 3 Lucky Pennies',
          onSelect() {
            if (basket.claimed) return;
            if (state.luckyPennies > 996) {
              notify('Your wallet is too full for the envelope.');
              return;
            }
            state.luckyPennies += 3;
            basket.claimed = true;
            notify(`Shared balance: ${state.luckyPennies} Lucky Pennies.`);
          },
        },
        { label: 'Leave the envelope' },
      ],
    },
  };
}
