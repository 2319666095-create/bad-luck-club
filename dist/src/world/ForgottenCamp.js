const pair=(x,y)=>[{x:x-42,y},{x:x+42,y}];
export const campEntry={id:'camp-entry',x:960,y:4475,w:170,h:80,target:'forgotten-camp',entry:'trail',label:'Follow the camp trail',interactive:true,illustrated:true};
export const campReturn=pair(960,4570);
export const CAMP_TENT={id:'camp shelter footprint',x:635,y:296.5,w:190,h:63,inspect:{x:635,y:363}};
// Ground footprints are independent of artwork dimensions. Reserved positions
// are authoring metadata only; Phase 1 has no interaction or quest handlers.
export const CAMP_PROPS=[
 {id:'camp-supply-crates',kind:'camp-art',x:760,y:335,w:60,h:34,art:'camp-crates',artWidth:108,inspect:{x:755,y:395}},
 {id:'camp-extinguished-campfire',kind:'camp-art',x:650,y:420,w:86,h:58,art:'campfire_extinguished',artWidth:110,inspect:{x:650,y:485}},
 {id:'camp-fallen-log',kind:'camp-art',x:475,y:460,w:100,h:34,art:'fallen_log',artWidth:135,stations:[{x:415,y:415},{x:550,y:490}],destination:{x:475,y:370}},
 {id:'camp-ancient-trail-marker',kind:'camp-art',x:765,y:470,w:54,h:34,art:'ancient_trail_marker',artWidth:82,inspect:{x:740,y:525}}
];
export const CAMP_RESERVED_ART=['record_box_closed','record_box_open','expedition_journal'];
export const FORGOTTEN_CAMP={
 id:'forgotten-camp',name:'Forgotten Camp',chapter:'01',kind:'forest',review:true,
 cols:16,rows:21,rooms:[],paths:[],clearings:[[8,5,3,2.6]],
 trails:[{width:3.4,points:[[8,18],[7,15],[9,12],[7,9],[8,5]]}],
 objective:'Explore the old camp. Follow the trail south to Western Woods.',
 entries:{trail:pair(640,1370)},portals:[{id:'camp-exit',x:640,y:1450,w:178,h:82,target:'woodland',entry:'camp',label:'Return to Western Woods',interactive:true,illustrated:true}],
 props:CAMP_PROPS,objects:[],crates:[],landmarks:[{x:640,y:400,title:'Forgotten Camp'}],foliage:[]
};
