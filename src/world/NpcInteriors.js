const pair=(x,y)=>[{x:x-45,y},{x:x+45,y}];
const p=(id,kind,x,y,w,h,label,message)=>({id,kind,x,y,w,h,label,message});
const portal=(id,x,y,target,entry,label)=>({id,x,y,w:190,h:90,target,entry,label,interactive:true,illustrated:true});
const npc=(id,species,x,y,label)=>({id,type:'npc',species,x,y,w:38,h:30,solid:true,label,message:`${label}: Welcome. My story and services are coming in Phase 2C; nothing is purchased or unlocked here.`});
const base={chapter:'01',kind:'interior',review:true,illustratedInterior:true,paths:[],crates:[],foliage:[],landmarks:[]};
export const NPC_INTERIORS=[
 {...base,id:'drizzle-hut',name:'Drizzle’s Hut · Soggy Hollow',cols:12,rows:11,rooms:[[2,2,8,7]],objective:'A damp home in Soggy Hollow. Explore together; both birds at the door to return.',entries:{forest:pair(480,550)},portals:[portal('drizzle-exit',480,665,'woodland','drizzle','Return to Soggy Hollow')],
 props:[p('drizzle-tea','tea',340,360,100,65,'Tea table','Tea, a chipped cup and a dented kettle. The high-water line is still visible.'),p('drizzle-chair','chair',250,440,55,60,'Worn chair','A dry seat on raised feet.'),p('drizzle-shelf','pantry',680,240,120,60,'Kitchen shelf','Tea jars and dishes rescued from the flood.'),p('drizzle-coat','rainwear',235,245,65,48,'Raincoat and boots','A dripping raincoat and a pair of oversized boots.'),p('drizzle-chest','crate',700,480,85,60,'Raised storage','Dry supplies stacked above the last flood line.')],objects:[npc('drizzle-inside','otter',565,375,'Drizzle')]},
 {...base,id:'nib-shop',name:'Nib’s Shop · Western Woods',cols:13,rows:10,rooms:[[2,2,9,6]],objective:'Browse Nib’s merchandise. Trading comes in Phase 2C. Both birds use the shop door together.',entries:{forest:pair(640,480)},portals:[portal('nib-exit',640,585,'woodland','nib','Return to Western Woods')],
 props:[p('nib-counter','counter',470,345,210,65,'Merchant counter','Jars, scales and a closed coin box. Transactions are not available yet.'),p('nib-shelf','merchandise',320,225,210,55,'Merchandise shelves','Odd bottles, jars and bundles, all awaiting prices.'),p('nib-sacks','sacks',235,470,100,70,'Grain sacks','Patchwork sacks of seeds and roots.'),p('nib-basket','basket',430,520,70,55,'Woven basket','Twigs, turnips and mysterious little packages.'),p('nib-crates','crate',775,240,90,65,'Delivery crates','Crates ready for a later shipment.')],objects:[npc('nib-inside','mole',630,280,'Nib')]},
 {...base,id:'hazel-treehouse',name:'Hazel’s Treehouse · Western Woods',cols:12,rows:11,rooms:[[3,2,6,7],[2,3,8,5]],objective:'A courier’s treetop room. Inspect mail and maps; both birds gather at the ladder to leave.',entries:{forest:pair(480,550)},portals:[portal('hazel-exit',480,665,'woodland','hazel','Climb down to Western Woods')],
 props:[p('hazel-desk','postal',380,345,150,65,'Postal desk','Letters and delivery routes. Courier stories arrive in Phase 2C.'),p('hazel-board','noticeboard',620,230,100,45,'Route board','Pinned forest paths, undelivered notes and a red thread.'),p('hazel-parcels','parcels',685,490,100,70,'Parcel stack','Tied parcels waiting for their recipients.'),p('hazel-mail','mailrack',220,450,70,65,'Letter rack','Bundles sorted by branch and trail.'),p('hazel-stool','chair',330,445,50,55,'Courier chair','A cushion worn flat from sorting mail.')],objects:[npc('hazel-inside','squirrel',580,375,'Hazel')]}
];
export function connectNpcInteriors(def){
 const details={
  'nib-home':{doorPortal:'nib-entry',label:'NIB’S SHOP',message:'Nib’s shop is open. Approach the doorway together.'},
  'hazel-home':{doorPortal:'hazel-entry',message:'Hazel’s treehouse is open. Meet at the ladder together.'},
  'hollow-door':{kind:'otter-hut',w:160,h:100,doorPortal:'drizzle-entry',label:'DRIZZLE’S HUT · SOGGY HOLLOW',message:'Drizzle’s damp home. Bring your friend to the wooden door.'}
 };
 return {...def,objective:'M: map · Visit Moss, Drizzle, Nib and Hazel. NPC stories and trading are pending.',
 entries:{...def.entries,nib:pair(1760,3535),hazel:pair(1920,2410),drizzle:pair(4800,1980)},
 portals:[...def.portals,portal('nib-entry',1760,3420,'nib-shop','forest','Enter Nib’s Shop'),portal('hazel-entry',1920,2300,'hazel-treehouse','forest','Climb to Hazel’s Treehouse'),portal('drizzle-entry',4800,1850,'drizzle-hut','forest','Enter Drizzle’s Hut')],
 props:def.props.map(p=>details[p.id]?{...p,...details[p.id]}:p),objects:def.objects.map(o=>['nib','hazel','drizzle'].includes(o.id)?{...o,message:`My door is open. Bring both birds to the nearby entrance and interact. Stories and services arrive in Phase 2C.`}:o)};
}
