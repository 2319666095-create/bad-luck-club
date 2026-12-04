export const MUSHROOM_ARENA={id:'mushroom-battle',name:'Grumpy Mushroom · First Battle',chapter:'01',kind:'forest',battle:true,review:true,cols:14,rows:11,
 rooms:[[1,2,12,8]],paths:[],clearings:[],trails:[],foliage:[],crates:[],objects:[],landmarks:[],portals:[],
 entries:{start:[{x:420,y:610},{x:700,y:610}]},
 objective:'Dodge the warnings and peck during openings.',
 visualPaths:[[[360,650],[560,500],[750,400]]],
 props:[{id:'arena-stump-left',kind:'battle-stump',x:210,y:330,w:70,h:45},{id:'arena-stump-right',kind:'battle-stump',x:900,y:650,w:75,h:45},
 {id:'arena-rock-left',kind:'rock',x:180,y:650,w:65,h:40},{id:'arena-rock-right',kind:'rock',x:920,y:320,w:75,h:40}]
};


// Positions are foot anchors. Perimeter artwork stays outside the combat lanes.
const border=[
 ['woodland',124,182,510,338],['woodland',940,164,580,346],
 ['west-oak',38,380,280,325],['east-oak',1038,308,235,268],
 ['west-oak',1190,813,310,361],
 ['understory',210,352,103,62],['umber',900,672,108,63],
 ['understory',180,670,101,64],['understory',920,340,106,67],
 ['scarlet',56,560,73,64],['umber',1004,232,92,50],
 ['understory',138,876,189,104],['scarlet',1090,869,81,71],
];

export function drawMushroomArena(scene){
 const ground=scene.add.image(560,440,'pass-arena.webp').setDisplaySize(1630,917).setDepth(-10000);
 scene.renderLayers.track('Arena terrain',ground);
 for(const [name,x,y,width,height] of border){
  const key=(name==='scarlet'||name==='umber'?'pass-':'04b-')+name+'.webp';
  const art=scene.add.image(x,y,key).setOrigin(.5,1).setDisplaySize(width,height);
  art.setDepth(name==='woodland'?-850:y);
  scene.renderLayers.track('Arena perimeter',art);
 }
}
