const pair=(x,y)=>[{x:x-45,y},{x:x+45,y}];
const p=(id,kind,x,y,w,h,label,message)=>({id,kind,x,y,w,h,label,message});
const portal=(id,x,y,target,entry,label)=>({id,x,y,w:190,h:90,target,entry,label,interactive:true,illustrated:true});
const npc=(id,species,x,y,label)=>({id,type:'npc',species,x,y,w:38,h:30,solid:true,label,message:`${label}: Welcome. My story and services are coming in Phase 2C; nothing is purchased or unlocked here.`});
const base={chapter:'01',kind:'interior',review:true,illustratedInterior:true,paths:[],crates:[],foliage:[],landmarks:[]};
export const NPC_INTERIORS=[
 {...base,id:'drizzle-hut',name:'Drizzle��s Hut �� Soggy Hollow',cols:12,rows:11,rooms:[[2,2,8,7]],objective:'A damp home in Soggy Hollow. Explore together; both birds at the door to return.',entries:{forest:pair(480,550)},portals:[portal('drizzle-exit',480,665,'woodland','drizzle','Return to Soggy Hollow')],
 props:[p('drizzle-tea','tea',340,360,100,65,'Tea table','Tea, a chipped cup and a dented kettle. The high-water line is still visible.'),p('drizzle-chair','chair',250,440,55,60,'Worn chair','A dry seat on raised feet.'),p('drizzle-shelf','pantry',680,240,120,60,'Kitchen shelf','Tea jars and dishes rescued from the flood.'),p('drizzle-coat','rainwear',235,245,65,48,'Raincoat and boots','A dripping raincoat and a pair of oversized boots.'),p('drizzle-chest','crate',700,480,85,60,'Raised storage','Dry supplies stacked above the last flood line.')],objects:[npc('drizzle-inside','otter',565,375,'Drizzle')]},
 {...base,id:'nib-shop',name:'Nib��s Shop �� Western Woods',cols:13,rows:10,rooms:[[1,3,11,6]],objective:'Browse the counter or speak to Nib. Both birds use the shop door together.',entries:{forest:pair(710,520)},portals:[{...portal('nib-exit',710,606,'woodland','nib','Return to Western Woods'),w:150,h:100}],
 props:[p('nib-counter','counter',513,385,294,110,'Merchant counter','Roasted hazelnuts, a brass coin scale and a coin scale.'),p('nib-shelf','merchandise',325,256,178,78,'Merchandise shelves','Odd bottles, jars and bundles, all awaiting prices.'),p('nib-plant-table','table',472,245,90,47,'Plant table','A little greenery for the shop.'),p('nib-sacks','sacks',145,570,140,132,'Grain sacks','Patchwork sacks of seeds and roots.'),p('nib-basket','basket',448,602,90,76,'Woven basket','Spare wrapping and twine.'),p('nib-crates','crate',918,265,100,120,'Delivery crates','Crates ready for a later shipment.'),p('nib-right-plant','plant',947,392,47,68,'Potted plant','A leafy forest plant.'),p('nib-door-left','frame',620,654,30,160,'Door frame',''),p('nib-door-right','frame',793,654,50,160,'Door frame','')],objects:[npc('nib-inside','squirrel',744,340,'Nib')]},
 {...base,id:'hazel-treehouse',name:'Hazel��s Treehouse �� Western Woods',cols:12,rows:11,rooms:[[3,2,6,7],[2,3,8,5]],objective:'A courier��s treetop room. Inspect mail and maps; both birds gather at the ladder to leave.',entries:{forest:pair(480,550)},portals:[portal('hazel-exit',480,665,'woodland','hazel','Climb down to Western Woods')],
 props:[p('hazel-desk','postal',380,345,150,65,'Postal desk','Letters and delivery routes. Courier stories arrive in Phase 2C.'),p('hazel-board','noticeboard',620,230,100,45,'Route board','Pinned forest paths, undelivered notes and a red thread.'),p('hazel-parcels','parcels',685,490,100,70,'Parcel stack','Tied parcels waiting for their recipients.'),p('hazel-mail','mailrack',220,450,70,65,'Letter rack','Bundles sorted by branch and trail.'),p('hazel-stool','chair',330,445,50,55,'Courier chair','A cushion worn flat from sorting mail.')],objects:[npc('hazel-inside','squirrel',580,375,'Hazel')]}
];
// Drizzle uses a standalone widescreen room, with the same 80-unit collision grid.
const drizzleRoom=NPC_INTERIORS.find(d=>d.id==='drizzle-hut');
Object.assign(drizzleRoom,{
 cols:18,rows:11,worldHeight:810,rooms:[[2,3,14,6]],
 floorBounds:{left:54,right:1386,top:244,bottom:780},
 entries:{forest:pair(720,670)},
 // The illustrated southern doorway spans the centered mat and threshold.
 portals:[{...drizzleRoom.portals[0],x:720,y:770,w:170,h:60}],
 // The enhanced painting contains all fixed furniture. Keep its footprints
 // as invisible solids; only the independent chest is drawn at runtime.
 props:[
  {...p('drizzle-tea','tea',390,449,150,54,'Tea table',''),decorative:true,bakedArt:true},
  {...p('drizzle-chair','chair',284,519,96,48,'Chair',''),decorative:true,bakedArt:true},
  {...p('drizzle-shelf','pantry',1155,278,150,42,'Storage shelf',''),decorative:true,bakedArt:true},
  {...p('drizzle-coat','rainwear',238,360,68,38,'Coat rack',''),decorative:true,bakedArt:true},
  {...p('drizzle-sideboard','frame',740,313,226,48,'Sideboard',''),decorative:true,bakedArt:true},
  {...p('drizzle-sofa','frame',918,431,190,70,'Sofa',''),decorative:true,bakedArt:true},
  {...p('drizzle-bench','frame',206,688,220,58,'Wooden bench',''),decorative:true,bakedArt:true},
  p('drizzle-chest','crate',1195,526,118,68,'Raised storage','Dry supplies stacked above the last flood line.')
 ],
 objects:[{...drizzleRoom.objects[0],x:1148,y:442,w:48,h:38}]
});
// Approved painting: normalized proportionally to the fixed 1440 x 810 room.
// Keep the existing interaction IDs and map collision aligned with the furniture.
const hazelRoom=NPC_INTERIORS.find(d=>d.id==='hazel-treehouse');
Object.assign(hazelRoom,{
 cols:17,rows:10,rooms:[[4,2,9,6],[5,8,7,1]],
 entries:{forest:pair(695,502)},
 portals:[{...hazelRoom.portals[0],x:696,y:620,w:150,h:115}],
 props:[
  {...hazelRoom.props[0],x:586,y:296,w:218,h:125},
  {...hazelRoom.props[1],x:879,y:150,w:116,h:36,solid:false},
  {...hazelRoom.props[2],x:987,y:421,w:106,h:246},
  {...hazelRoom.props[3],x:361,y:349,w:112,h:244},
  {...hazelRoom.props[4],x:566,y:390,w:83,h:67},
  p('hazel-plant-basket','frame',360,508,110,76,'',''),
  p('hazel-stairs-left','frame',600,626,23,165,'',''),
  p('hazel-stairs-right','frame',790,626,23,165,'',''),
  p('hazel-wall-left','frame',360,625,80,30,'',''),
  p('hazel-wall-right','frame',1000,625,80,30,'','')
 ],
 objects:[{...hazelRoom.objects[0],x:821,y:292}]
});
export function connectNpcInteriors(def){
 const details={
  'nib-home':{doorPortal:'nib-entry',label:'NIB��S SHOP',message:'Nib��s shop is open. Approach the doorway together.'},
  'hazel-home':{doorPortal:'hazel-entry',message:'Hazel��s treehouse is open. Meet at the ladder together.'},
  'hollow-door':{kind:'otter-hut',w:240,h:150,doorPortal:'drizzle-entry',label:'DRIZZLE��S HUT �� SOGGY HOLLOW',message:'Drizzle��s damp home. Bring your friend to the wooden door.'}
 };
 return {...def,objective:'M: map �� Visit Moss, Drizzle, Nib and Hazel. NPC stories and trading are pending.',
 entries:{...def.entries,nib:pair(1760,3535),hazel:pair(1920,2410),drizzle:pair(4800,1980)},
 portals:[...def.portals,portal('nib-entry',1760,3420,'nib-shop','forest','Enter Nib��s Shop'),portal('hazel-entry',1920,2300,'hazel-treehouse','forest','Climb to Hazel��s Treehouse'),portal('drizzle-entry',4800,1850,'drizzle-hut','forest','Enter Drizzle��s Hut')],
 props:def.props.map(p=>details[p.id]?{...p,...details[p.id]}:p),objects:def.objects.map(o=>['nib','hazel','drizzle'].includes(o.id)?{...o,message:`My door is open. Bring both birds to the nearby entrance and interact. Stories and services arrive in Phase 2C.`}:o)};
}

