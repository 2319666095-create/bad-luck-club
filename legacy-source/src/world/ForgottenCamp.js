const pair=(x,y)=>[{x:x-42,y},{x:x+42,y}];
export const campEntry={id:'camp-entry',x:960,y:4475,w:170,h:80,target:'forgotten-camp',entry:'trail',label:'Follow the camp trail',interactive:true,illustrated:true};
export const campReturn=pair(960,4570);
export const FORGOTTEN_CAMP={
 id:'forgotten-camp',name:'Forgotten Camp',chapter:'01',kind:'forest',review:true,
 cols:16,rows:21,rooms:[],paths:[],clearings:[[8,5,3,2.6]],
 trails:[{width:3.4,points:[[8,18],[7,15],[9,12],[7,9],[8,5]]}],
 objective:'Explore the old camp. Follow the trail south to Western Woods.',
 entries:{trail:pair(640,1370)},portals:[{id:'camp-exit',x:640,y:1450,w:178,h:82,target:'woodland',entry:'camp',label:'Return to Western Woods',interactive:true,illustrated:true}],
 props:[],objects:[],crates:[],landmarks:[{x:640,y:400,title:'Forgotten Camp'}],foliage:[]
};
