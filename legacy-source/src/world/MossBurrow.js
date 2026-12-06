import {basementInvestigations} from './BasementArt.js';
const pair=(x,y)=>[{x:x-45,y},{x:x+45,y}];
const prop=(id,kind,x,y,w,h,label,message)=>({id,kind,x,y,w,h,label,message});
const door=(id,x,y,target,entry,label,extra={})=>({id,x,y,w:210,h:100,target,entry,label,interactive:true,...extra});
const base={chapter:'01',kind:'interior',review:true,cols:16,rows:13,rooms:[[2,2,12,9]],paths:[],crates:[],foliage:[],objects:[],landmarks:[]};
export function mossFloors(developer=false){
 const ground={...base,id:'moss-ground',name:"Moss’s Burrow · Ground Floor",objective:'Both birds at a marked doorway or lift; either player interacts. Basement hatch remains locked.',
 entries:{forest:pair(640,700),attic:pair(940,470),basement:pair(340,470)},
 portals:[door('moss-exit',640,810,'woodland','moss','FOREST DOOR'),door('lift-up',940,340,'moss-attic','lift','CARGO LIFT · TEMPORARY CONTROL'),...(developer?[door('basement-preview',340,340,'moss-basement','hatch','DEV ONLY · BASEMENT BYPASS',{developerOnly:true})]:[])],
 landmarks:[{x:640,y:640,title:'MOSS’S BURROW · GROUND FLOOR'},{x:340,y:570,title:'LIVING CORNER'},{x:900,y:600,title:'WORKSHOP'}],
 props:[prop('chair','chair',280,660,60,65,'WORN CHAIR','A sagging chair patched many times.'),prop('tea-table','desk',400,670,80,55,'SMALL TABLE','A chipped cup and a crooked table.'),prop('moss-workbench','desk',1010,650,150,60,'WORKBENCH','Old tools, wood offcuts and unfinished repairs. The repair puzzle is pending.'),prop('shelves','shelf',1090,220,70,90,'STORAGE SHELVES','Boxes of salvaged fittings.'),prop('ground-crates','crate',220,220,75,70,'STORAGE CRATES','Spare timber and packing straw.'),prop('ground-barrel','barrel',500,220,60,60,'BARREL','Old workshop supplies.'),prop('basement-hatch','hatch',340,280,120,65,'BASEMENT HATCH · LOCKED','Closed. A future attic puzzle will release this hatch. No puzzle is implemented yet.'),prop('lift-motor','gear',1055,340,60,70,'CARGO LIFT MOTOR','Temporary lift control: both birds stand in the marked lift area and interact.')],
 objects:[{id:'moss-rope-pickup',type:'pickup',item:'spare_rope',x:1030,y:230,w:32,h:25},{id:'moss-peg-pickup',type:'pickup',item:'wooden_peg',x:240,y:300,w:28,h:20}]};
 const attic={...base,id:'moss-attic',name:"Moss’s Burrow · Attic",objective:'Explore maps and machinery. Both birds use the lift to return; final repair puzzle is pending.',entries:{lift:pair(940,470)},portals:[door('lift-down',940,340,'moss-ground','attic','LIFT TO GROUND FLOOR')],landmarks:[{x:620,y:720,title:'ATTIC · MAPS & MACHINERY'}],props:[prop('old-maps','desk',350,320,160,75,'OLD MAPS','Faded forest routes and loose papers. Placeholder records.'),prop('attic-crates','crate',260,650,110,100,'STACKED CRATES','Abandoned equipment in dusty crates.'),prop('attic-equipment','shelf',460,650,90,80,'OLD EQUIPMENT','Bent shafts and empty tool cases.'),prop('attic-mechanism','gear',700,300,120,90,'BASEMENT CONTROL · PENDING','A mechanical linkage runs down toward the basement hatch. The final repair puzzle is not implemented.') ]};
 const basement={...base,id:'moss-basement',name:"Moss’s Burrow · Basement Archive",objective:'DEVELOPER NAVIGATION PREVIEW · inspect records, then return together. No unlocks or rewards.',entries:{hatch:pair(940,470)},portals:[door('basement-return',940,340,'moss-ground','basement','RETURN TO GROUND FLOOR')],landmarks:[{x:640,y:720,title:'BASEMENT ARCHIVE · DEVELOPER PREVIEW'}],props:[
 {id:'archive-shelf-a',x:250,y:340,w:70,h:200},
 {id:'archive-shelf-b',x:440,y:250,w:140,h:60},
 {id:'trial-record',x:600,y:480,w:150,h:80},
 {id:'archive-boxes',x:350,y:650,w:100,h:65},
 ...basementInvestigations,
 ]};
 return [ground,attic,basement];
}
export function connectMoss(def){
 return {...def,objective:'M: forest map · Moss’s Burrow is open in the west. Other branches and combat remain pending.',entries:{...def.entries,moss:pair(960,1990)},
 portals:[...def.portals,door('moss-entry',960,1880,'moss-ground','forest','MOSS’S BURROW · ENTER TOGETHER')],
 props:def.props.map(p=>p.id==='moss-door'?{...p,doorPortal:'moss-entry',message:'Moss’s semi-underground home. Both birds approach the marked doorway and interact.'}:p).concat([
 prop('moss-yard-barrel','barrel',1140,1930,48,48,'OLD BARREL','A rain-worn barrel beside Moss’s yard.'),prop('moss-yard-tools','desk',800,1910,75,40,'OLD TOOLS','Rough timber and old garden tools.'),prop('moss-repair-cart','cart',1240,1970,90,45,'','An old lifting mechanism and a loose wheel.')]),
 objects:def.objects.map(o=>o.id==='moss'?{...o,x:1120,y:2020,label:null,message:'My burrow is open. Bring your friend to the marked doorway on the west side of this clearing.'}:o).concat([{id:'moss-wrench-pickup',type:'pickup',item:'rusty_wrench',x:810,y:1970,w:34,h:25}])};
}
