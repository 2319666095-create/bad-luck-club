import {drawBasementArt,usesBasementArt} from './BasementArt.js';
import {usesAtticArt,drawAtticLift} from './MossAtticArt.js';
import {drawChapterTerrain} from './ChapterTerrain.js?v=w12d3-bg';
import {captureLayer,RenderLayers} from './RenderLayers.js';
import {layoutSources,objectOwner} from './RenderOwnership.js';
import {forestProp} from './ForestProps.js';
import {drawMossLayout,inMossLayout} from './MossLayout.js';
import {drawForestFill} from './ForestFill.js';
import {workshopAsset} from '../art/ArtAssets.js';
import {forestAsset} from '../art/ArtAssets.js';
import {drawBattleStump} from '../combat/BattlePresentation.js';
import {registrationProp} from './RegistrationScenery.js';
import { drawNpcRoom, drawNpcProp, drawNpcPortal, drawInteriorResident, drawHutExterior } from './NpcInteriorScenery.js?v=e333a-1';
import { isBurrow, drawInteriorRoom, drawInteriorProp, drawInteriorPortal, drawMoss } from './InteriorScenery.js?v=w12d';
import { woodlandProp, drawResident, TIER_COLORS } from './WoodlandScenery.js';
import { drawForestGround, boundaryPlants, tree, bush, shadow, occlusionAlpha } from './ForestPresentation.js';
import { TILE } from './maps.js';
const westernResidents={nib:'mole',hazel:'squirrel','trialer-one':'sparrow','trialer-two':'mouse',survivor:'sparrow'};
const THEMES={forest:{floor:0x858e82,wall:0x46514a,edge:0x637063,ink:'#e4e8df'},town:{floor:0x9a9c98,wall:0x555f61,edge:0x768083,ink:'#f1f2ea'},cave:{floor:0x626c78,wall:0x333d4a,edge:0x4d5866,ink:'#dee6ed'},interior:{floor:0x96958b,wall:0x555856,edge:0x71756f,ink:'#f4f0db'},hq:{floor:0x9b9fa3,wall:0x4c5863,edge:0x6e7c87,ink:'#f0f3f5'}};
export function createPlaceholderBirds(scene){
 const g=scene.make.graphics({x:0,y:0,add:false});
 for(const key of ['birdYellow','birdBlue','birdYellowBack','birdBlueBack']){
  if(scene.textures.exists(key))continue;
  const peb=key.startsWith('birdBlue'),back=key.endsWith('Back');g.clear();
  g.fillStyle(peb?0x566f82:0xb95f32);g.fillEllipse(32,38,peb?34:42,44);
  g.fillStyle(0xf1dfb6);g.fillEllipse(33,43,25,28);
  g.fillStyle(peb?0x7593a5:0xdd8246);g.fillEllipse(32,19,36,30);
  if(peb){g.fillTriangle(23,9,40,0,43,16);}else{g.fillStyle(0x874b30);g.fillEllipse(19,40,12,23);}
  if(!back){g.fillStyle(0x684e35);g.fillRoundedRect(14,14,37,12,4);
  g.fillStyle(0xb8d5d5);g.fillCircle(24,20,6);g.fillCircle(41,20,6);
  g.fillStyle(0x25353b);g.fillCircle(25,21,2);g.fillCircle(42,21,2);
  g.fillStyle(0xe2ad59);g.fillTriangle(30,26,43,29,32,34);
  }else{g.fillStyle(peb?0x7593a5:0xdd8246);g.fillEllipse(32,22,34,30);g.lineStyle(4,0x684e35);g.lineBetween(16,17,48,17);}
  g.fillStyle(peb?0x64824b:0xb63c37);g.fillRect(16,30,34,5);g.fillTriangle(18,33,8,46,23,41);
  g.fillStyle(0x795837);g.fillRoundedRect(peb?13:41,37,12,17,3);
  if(back){g.fillStyle(0x795837);g.fillRoundedRect(21,36,23,21,4);g.lineStyle(2,0xb49362);g.strokeRoundedRect(21,36,23,21,4);}
  g.fillStyle(0xdba655);g.fillEllipse(23,61,14,6);g.fillEllipse(42,61,14,6);
  g.generateTexture(key,64,64);
 }
 g.destroy();
}
function label(scene,x,y,text,size,color,depth,origin=.5){const visible=new URLSearchParams(globalThis.location?.search??'').has('labels');return scene.add.text(x,y,text,{fontFamily:'Arial, sans-serif',fontSize:`${size}px`,fontStyle:'bold',color,align:'center',lineSpacing:5}).setOrigin(.5,origin).setDepth(depth).setVisible(visible);}
export class GreyboxRenderer {
 constructor(scene,def,geometry){scene.renderLayers=new RenderLayers();this.scene=scene;this.def=def;scene.chapterTerrain=!usesBasementArt(def)&&drawChapterTerrain(scene);this.geometry=geometry;this.theme=THEMES[def.kind];this.occluders=scene.illustratedMap?.occluders??[];this.layoutSources=layoutSources(scene.mossLayout);captureLayer(scene,'Terrain / room shell',()=>this.drawGround());captureLayer(scene,'Legacy / fallback vegetation',()=>this.drawWalls());captureLayer(scene,'Authored props / furniture',()=>this.drawProps());this.occluders.push(...drawMossLayout(scene,scene.mossLayout));captureLayer(scene,'Portal structures',()=>this.drawPortals());this.plateGraphics=scene.add.graphics().setDepth(-800);this.gateGraphics=scene.add.graphics();scene.renderLayers.track('Puzzle state',this.plateGraphics);scene.renderLayers.track('Puzzle state',this.gateGraphics);}
 drawGround(){
  if(usesBasementArt(this.def)){drawBasementArt(this.scene,this.geometry);return;}
  if(this.def.id==='nib-shop'||this.def.id==='hazel-treehouse')return;
  const {scene,geometry,theme,def}=this;if(def.mossGroundArt||usesAtticArt(def))return;if(def.mossCandidate){const art=scene.add.image(0,0,def.mossCandidate).setOrigin(0).setDisplaySize(1280,1040).setDepth(-9900);scene.renderLayers.track('Moss W1.2D / unregistered candidate',art);return;}if(def.illustratedInterior){drawNpcRoom(scene,def,geometry);return;}if(isBurrow(def)){this.occluders.push(...drawInteriorRoom(scene,def,geometry));return;}if(scene.chapterTerrain)return;const g=scene.add.graphics().setDepth(-10000);g.fillStyle(theme.wall);g.fillRect(0,0,geometry.width,geometry.height);
  if(def.kind==='forest'){g.destroy();drawForestGround(scene,def,geometry);}
  else for(const cell of geometry.cells){const [x,y]=cell.split(',').map(Number);g.fillStyle(theme.floor);g.fillRect(x*TILE,y*TILE,TILE,TILE);}
  for(const mark of def.landmarks){label(scene,mark.x,mark.y,mark.title,15,theme.ink,-1000).setAlpha(.8);if(mark.subtitle)label(scene,mark.x,mark.y+22,mark.subtitle,10,theme.ink,-1000).setAlpha(.6);}
  if(def.final){const z=def.final;g.fillStyle(0xb3d5c0,.28);g.fillRect(z.x-z.w/2,z.y-z.h/2,z.w,z.h);g.lineStyle(3,0xc9e2cd,.9);g.strokeRect(z.x-z.w/2,z.y-z.h/2,z.w,z.h);label(scene,z.x,z.y-4,'FINAL DESTINATION',13,'#edf4ec',-999);label(scene,z.x,z.y+19,'BOTH BIRDS',10,'#edf4ec',-999);}
 }
 drawWalls(){
  const {scene,geometry,theme,def}=this;
  if(scene.illustratedMap||def.battle||isBurrow(def)||def.illustratedInterior||def.id==='woodland'||def.id==='forgotten-camp')return;
  if(scene.mossLayout)return;
  if(def.kind==='forest'){this.occluders.push(...drawForestFill(scene,def,geometry));for(const o of boundaryPlants(def,geometry).filter(o=>!scene.mossLayout||!inMossLayout(o)))this.occluders.push(o.tree?tree(scene,o):bush(scene,o));for(const o of def.foliage??[])this.occluders.push(bush(scene,o));return;}
  for(let y=0;y<def.rows;y++)for(let x=0;x<def.cols;x++){
   if(geometry.cells.has(`${x},${y}`))continue;
   if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>geometry.cells.has(`${x+dx},${y+dy}`)))continue;
   const px=x*TILE,py=y*TILE,g=scene.add.graphics().setDepth(py+TILE-10);
   g.fillStyle(0x101920,.12);g.fillRect(px+8,py+9,TILE,TILE);
   g.fillStyle(theme.wall);g.fillRect(px,py-18,TILE,TILE);g.fillStyle(theme.edge);g.fillRect(px,py+TILE-18,TILE,18);
   g.lineStyle(1,0xffffff,.09);g.strokeRect(px+.5,py-17.5,TILE-1,TILE-1);
  }
 }
 drawProps(){
  if(usesBasementArt(this.def))return;
  const {scene,def}=this;if(def.mossGroundArt||usesAtticArt(def))return;
  if(def.id==='nib-shop'||def.id==='hazel-treehouse')return;
  if(scene.illustratedMap||def.battle)return;
  this.campArtViews=new Map();
  for(const p of def.props){
   if(usesAtticArt(def)&&p.id==='attic-mechanism')continue;
   if(def.mossArtPreview&&(['attic-mechanism','moss-preview-stabilizer'].includes(p.id)||(def.mossCandidate&&p.id!=='moss-preview-weight-table')))continue;
   if(p.kind==='camp-art'){
    const key=p.art==='camp-crates'?'moss-room-ink':p.art,frame=p.art==='camp-crates'?'boxes':undefined;
    const anchor=p.y+p.h/2;
    const art=scene.add.image(p.x,anchor,key,frame).setOrigin(.5,1).setDepth(anchor);
    art.setScale(p.artWidth/art.width);
    const contact=shadow(scene,p.x,p.y,p.w,p.h*.72);
    const occluder={g:art,o:{...p,visualHeight:art.displayHeight},alphaFor:p.id==='camp-ancient-trail-marker'?()=>1:undefined};
    this.occluders.push(occluder);this.campArtViews.set(p.id,{prop:p,art,contact,occluder,key,frame});
    if(p.hiddenUntilDiscovered)art.setVisible(false);
    continue;
   }
   if(p.paintedGround||this.layoutSources.has(p.id))continue;
   // Legacy decorative trunk footprints are still part of collision.
   if(def.id==='woodland'&&p.id.startsWith('woodland-tree-')&&p.id!=='woodland-tree-5')continue;
   if(['moss-repair-cart','moss-yard-tools'].includes(p.id)){const g=workshopAsset(scene,p.id==='moss-repair-cart'?'cart':'bench',p,p.id==='moss-repair-cart'?145:125,120);if(g){shadow(scene,p.x,p.y,p.w+15,p.h);this.occluders.push({g,o:{...p,visualHeight:120}});continue;}}
   if(p.id==='moss-door'){const art=forestAsset(scene,'burrow',p.x,p.y+p.h/2,370,311,p.y+p.h/2);if(art){shadow(scene,p.x,p.y+p.h/2,290,60);this.occluders.push({g:art,o:{...p,w:370,visualHeight:311}});continue;}}
   if(def.id==='woodland'){const view=forestProp(scene,p);if(view){this.occluders.push(view);continue;}}
   if(p.kind==='battle-stump'){this.occluders.push(drawBattleStump(scene,p));continue;}
   if(def.tutorial||p.id==='registration-return-sign'){this.occluders.push(registrationProp(scene,p));continue;}
   if(def.illustratedInterior){this.occluders.push(...drawNpcProp(scene,p));continue;}
   if(p.kind==='otter-hut'){drawHutExterior(scene,p);continue;}
   if(isBurrow(def)){this.occluders.push(...drawInteriorProp(scene,p));continue;}
   if(['barrel','hatch','gear','chair','crate'].includes(p.kind)){
    const v=scene.add.graphics().setDepth(p.y+p.h/2),l=p.x-p.w/2,t=p.y-p.h/2;
    shadow(scene,p.x,p.y,p.w+12,p.h*.6);v.fillStyle(p.kind==='hatch'?0x514531:0x8b704e);v.fillRect(l,t-12,p.w,p.h);v.lineStyle(3,0xc3a57a);v.strokeRect(l,t-12,p.w,p.h);
    if(p.kind==='barrel'){v.lineBetween(l,t+5,l+p.w,t+5);v.lineBetween(l,t+p.h-25,l+p.w,t+p.h-25);}
    if(p.kind==='crate'||p.kind==='hatch'){v.lineBetween(l,t-12,l+p.w,t+p.h-12);v.lineBetween(l+p.w,t-12,l,t+p.h-12);}
    if(p.kind==='gear'){v.strokeCircle(p.x,p.y-12,Math.min(p.w,p.h)/3);v.lineBetween(p.x-20,p.y-12,p.x+20,p.y-12);}
    if(p.kind==='chair'){v.fillStyle(0x574a38);v.fillRect(l,t-35,p.w,20);}
    continue;
   }
   if(woodlandProp(scene,p)){if(p.label)label(scene,p.x,p.y-p.h/2-100,p.label,12,'#eee7cb',8000);continue;}
   if(p.kind==='tree'){this.occluders.push(tree(scene,p));continue;}
   if(['rock','desk','bench'].includes(p.kind)&&def.kind==='forest'){
    shadow(scene,p.x,p.y,p.w+12,p.h*.7);
    const v=scene.add.graphics().setDepth(p.y+p.h/2),l=p.x-p.w/2,b=p.y+p.h/2;
    if(p.kind==='rock'){
     v.fillStyle(0x58665a);v.fillPoints([{x:l,y:b-5},{x:l+8,y:b-34},{x:p.x+12,y:b-46},{x:l+p.w,y:b-19},{x:l+p.w-5,y:b}],true);
     v.fillStyle(0x8b9279);v.fillPoints([{x:l+8,y:b-34},{x:p.x+12,y:b-46},{x:l+p.w,y:b-19},{x:p.x,y:b-17}],true);
    }else{
     v.fillStyle(0x59452f);v.fillRect(l+7,b-35,9,35);v.fillRect(l+p.w-16,b-35,9,35);
     v.fillStyle(0x99794e);v.fillRect(l,b-43,p.w,12);v.fillStyle(0xb79b66);v.fillPoints([{x:l,y:b-43},{x:l+12,y:b-43-p.h*.6},{x:l+p.w+12,y:b-43-p.h*.6},{x:l+p.w,y:b-43}],true);
    }
    continue;
   }
   const g=scene.add.graphics().setDepth(p.y+p.h/2);const left=p.x-p.w/2,top=p.y-p.h/2;
   const height=p.kind==='building'?100:p.kind==='machine'?45:p.kind==='tree'?25:16;
   shadow(scene,p.x,p.y,p.w+22,p.h*.6);
   g.fillStyle(p.kind==='manager'?0xbbc0c3:p.kind==='tree'?0x58675a:p.kind==='machine'?0x465564:0x626b70);g.fillRect(left,top-height,p.w,p.h);
   g.fillStyle(p.kind==='building'?0x9a825c:0x8a8569);g.fillRect(left,top+p.h-height,p.w,height);
   g.lineStyle(2,0xb7bfc1,.45);g.strokeRect(left+1,top-height+1,p.w-2,p.h-2);
   if(p.kind==='building'){
    this.occluders.push({g,o:p});
    g.fillStyle(0x424c43);g.fillPoints([{x:left+p.w,y:top-height},{x:left+p.w+22,y:top-height-18},{x:left+p.w+22,y:top+p.h-18},{x:left+p.w,y:top+p.h}],true);
    g.fillStyle(0x765944);g.fillPoints([{x:left-16,y:top-height+12},{x:p.x,y:top-height-55},{x:left+p.w+16,y:top-height+12},{x:left+p.w+16,y:top+p.h-height},{x:left-16,y:top+p.h-height}],true);
    g.lineStyle(5,0xb08c61);g.lineBetween(left-16,top+p.h-height,left+p.w+16,top+p.h-height);

    const isOpen=Boolean(p.doorPortal&&def.portals.some(z=>z.id===p.doorPortal));
    g.fillStyle(isOpen?0x263941:0x535c61);g.fillRect(p.x-30,top+p.h-36,60,36);g.lineStyle(2,isOpen?0xb3ced4:0x9ca5a7);g.strokeRect(p.x-30,top+p.h-36,60,36);
    label(scene,p.x,p.y-height/2,p.label,16,'#eef1eb',p.y+p.h/2+1);
   }else if(p.kind==='shelf'){for(let y=top-height+24;y<top+p.h-height;y+=35){g.lineStyle(2,0xb7bfc1,.3);g.lineBetween(left+6,y,left+p.w-6,y);}}
   else if(p.kind==='machine'){g.lineStyle(4,0xaabac2);g.strokeCircle(p.x,p.y-48,60);g.lineStyle(2,0xaabac2);g.strokeCircle(p.x,p.y-48,37);label(scene,p.x,p.y+70,'FATE MACHINE',16,'#e0e8e9',p.y+p.h/2+1);}
   else if(p.kind==='manager')label(scene,p.x,p.y-72,'MANAGER',11,'#eef0ed',p.y+p.h/2+1);
   else if(['sign','notice'].includes(p.kind)){g.lineStyle(2,0xd9dfd6);g.lineBetween(p.x-9,p.y-height,p.x+9,p.y-height);g.lineBetween(p.x,p.y-height-7,p.x,p.y-height+7);}
  }
 }
 updateCampArt(world){
  for(const [id,v] of this.campArtViews??[]){const p=v.prop,visible=id!=='camp-record-box'||world.visible(p);v.art.setVisible(visible);v.contact.setVisible(visible);if(!visible)continue;
   const key=id==='camp-record-box'&&world.state.quests.get('forgotten_camp_echoes').flags.camp_record_box_opened?'record_box_open':p.art==='camp-crates'?'moss-room-ink':p.art,frame=p.art==='camp-crates'?'boxes':undefined;
   if(v.art.texture.key!==key)v.art.setTexture(key,frame);
   const anchor=p.y+p.h/2;v.art.setPosition(p.x,anchor).setDepth(anchor);v.art.setScale(p.artWidth/v.art.width);v.contact.clear().fillStyle(0x172a22,.19).fillEllipse(p.x+12,p.y+5,p.w,p.h*.72);v.occluder.o={...p,visualHeight:v.art.displayHeight};
  }
 }
 drawPortals(){
  if(usesBasementArt(this.def))return;
  if(this.def.mossGroundArt)return;
  if(usesAtticArt(this.def)){for(const p of this.def.portals)this.occluders.push(...drawAtticLift(this.scene,p));return;}
  if(this.def.id==='nib-shop'||this.def.id==='hazel-treehouse')return;
  if(this.def.tutorial)return;
  if(this.def.illustratedInterior){for(const p of this.def.portals)this.occluders.push(...drawNpcPortal(this.scene,p));return;}
  if(isBurrow(this.def)){for(const p of this.def.portals)this.occluders.push(...drawInteriorPortal(this.scene,p));return;}
  const g=this.scene.add.graphics().setDepth(-900);
  for(const p of this.def.portals){if(this.def.id==='woodland'||p.id==='moss-entry'||p.illustrated)continue;g.fillStyle(0xd1dce0,.12);g.fillRect(p.x-p.w/2,p.y-p.h/2,p.w,p.h);g.lineStyle(2,0xd2dee2,.8);g.strokeRect(p.x-p.w/2,p.y-p.h/2,p.w,p.h);label(this.scene,p.x,p.y-7,p.label,11,'#f0f5ed',-899);label(this.scene,p.x,p.y+15,p.interactive?'BOTH BIRDS · E / ENTER / A':'BOTH BIRDS TO TRAVEL',9,'#dbe4dd',-899).setAlpha(.7);}
 }
 update(puzzle,crates){
  if(this.def.wildlife){
   this.wildlifeViews??=this.def.wildlife.map(()=>this.scene.add.graphics());
   this.def.wildlife.forEach((o,i)=>{const g=this.wildlifeViews[i],t=(this.scene.time?.now??0)/1200+i,x=o.x+Math.sin(t)*9,y=o.y+Math.cos(t*.7)*5;g.clear().setDepth(y);g.fillStyle(o.species==='butterfly'?0xd8bc86:o.species==='snail'?0x9b8b66:0x8ea9a0);g.fillEllipse(x,y-7,14,o.species==='butterfly'?15:10);g.fillStyle(0x344b3b);g.fillCircle(x+6,y-8,3);});
  }

  const players=this.scene.players??[];
  for(const view of this.occluders)view.g.setAlpha(view.alphaFor?.(players)??occlusionAlpha(view.o,players));
  const g=this.plateGraphics;g.clear();const gate=this.gateGraphics;gate.clear();
  // Dynamic puzzle markers sit close to the floor; separate crate graphics keep depth correct.
  if(this.def.puzzle){
   this.def.puzzle.plates.forEach((p,i)=>{const active=puzzle.solved||puzzle.active[i];g.fillStyle(active?0xb3d1ac:0xb8b096,.85);g.fillRect(p.x-30,p.y-24,60,48);g.lineStyle(2,active?0xe1f3ce:0xe1d8b4);g.strokeRect(p.x-25,p.y-20,50,40);g.lineBetween(p.x-7,p.y,p.x+7,p.y);g.lineBetween(p.x,p.y-7,p.x,p.y+7);});
   const p=this.def.puzzle.gate;gate.setDepth(p.y+p.h/2);
   if(!puzzle.solved){gate.fillStyle(0x77655c);gate.fillRect(p.x-p.w/2,p.y-p.h/2-12,p.w,p.h);gate.fillStyle(0xb7a285);gate.fillRect(p.x-p.w/2,p.y+p.h/2-12,p.w,12);gate.lineStyle(2,0xd1bda0);gate.strokeRect(p.x-p.w/2,p.y-p.h/2-12,p.w,p.h);}
   else {gate.lineStyle(2,0xd3e7be,.7);gate.strokeRect(p.x-p.w/2,p.y-p.h/2,p.w,p.h);}
  }
  if(!this.crateViews)this.crateViews=crates.map(()=>this.scene.add.graphics());
  crates.forEach((c,i)=>{const v=this.crateViews[i];v.clear().setDepth(c.y+c.h/2);v.fillStyle(0x222f35,.2);v.fillRect(c.x-c.w/2+5,c.y-c.h/2+7,c.w,c.h);v.fillStyle(0x9b9079);v.fillRect(c.x-c.w/2,c.y-c.h/2-15,c.w,c.h);v.fillStyle(0x776f61);v.fillRect(c.x-c.w/2,c.y+c.h/2-15,c.w,15);v.lineStyle(2,0xe1d3b5);v.strokeRect(c.x-c.w/2+4,c.y-c.h/2-11,c.w-8,c.h-8);v.lineBetween(c.x-c.w/2+5,c.y-c.h/2-10,c.x+c.w/2-5,c.y+c.h/2-20);});
 }
 updateObjects(world){
  if(!this.objectViews)this.objectViews=new Map(this.def.objects.filter(o=>objectOwner(this.def,o)==='world').map(o=>[o.id,{g:this.scene.add.graphics(),label:o.label&&!isBurrow(this.def)&&!this.def.illustratedInterior?label(this.scene,o.x,o.y-46,o.label,10,'#e3e8e6',8000):null}]));
  for(const o of this.def.objects){const view=this.objectViews.get(o.id);if(!view)continue;this.scene.renderLayers.track('WorldObjects / interactables',view.g);const g=view.g,visible=world.visible(o);g.clear().setVisible(visible);view.label?.setVisible(visible&&new URLSearchParams(globalThis.location?.search??'').has('labels'));view.art?.setVisible(visible);view.shadow?.setVisible(visible);if(!visible)continue;g.setDepth(o.y+o.h/2);
   const x=o.x-o.w/2,y=o.y-o.h/2;
    if(o.id==='drizzle'||o.id==='drizzle-inside'){
     if(!view.art){
      const size=this.def.id==='drizzle-hut'?112:88;
      view.art=this.scene.add.image(o.x,o.y,'drizzle-world').setOrigin(.5,1).setDisplaySize(size,size).setDepth(o.y+o.h/2);
      this.scene.renderLayers.track('Drizzle resident',view.art);
      view.shadow=this.scene.add.graphics().setDepth(-550);
      view.shadow.fillStyle(0x202b23,.20).fillEllipse(o.x,o.y+3,this.def.id==='drizzle-hut'?56:44,this.def.id==='drizzle-hut'?14:11);
      this.scene.renderLayers.track('Drizzle resident shadow',view.shadow);
     }
     continue;
    }
    if(o.id==='hazel'||o.id==='hazel-inside'){
     if(!view.art){
      const scale=118/1391;
      view.art=this.scene.add.image(o.x,o.y,'hazel-world').setOrigin(542/1086,1423/1448).setDisplaySize(1086*scale,1448*scale).setDepth(o.y+o.h/2);
      this.scene.renderLayers.track('Hazel resident',view.art);
      view.shadow=this.scene.add.graphics().setDepth(-550);
      view.shadow.fillStyle(0x202b23,.20).fillEllipse(o.x,o.y+3,44,11);
      this.scene.renderLayers.track('Hazel resident',view.shadow);
     }
     continue;
    }
    if(o.id==='nib'||o.id==='nib-inside'){
     if(!view.art){
      // Original PNG feet span x=355–868 and end at y=1433. Anchor the
      // visible foot contact, not the canvas center or transparent margin.
      const scale=118/1407;
      view.art=this.scene.add.image(o.x,o.y,'nib-world').setOrigin(611.5/1086,1434/1448).setDisplaySize(1086*scale,1448*scale).setDepth(o.y+o.h/2);
      this.scene.renderLayers.track('Nib merchant',view.art);
      view.shadow=this.scene.add.graphics().setDepth(-550);
      view.shadow.fillStyle(0x202b23,.20).fillEllipse(o.x,o.y+3,44,11);
      this.scene.renderLayers.track('Nib merchant',view.shadow);
     }
     if(world.state.quests.get('a_merchants_favor').status==='not_discovered'){const taught=world.state.area('nib-shop').shop?.tutorial==='completed';g.setDepth(o.y+200);g.fillStyle(taught?0xffcf58:0xe8dfce);g.fillCircle(o.x,o.y-125,11);g.lineStyle(2,0x614524);g.strokeCircle(o.x,o.y-125,11);g.fillStyle(0x614524);if(taught){g.fillRect(o.x-1.5,o.y-132,3,9);g.fillCircle(o.x,o.y-119,1.7);}else for(const dx of [-5,0,5])g.fillCircle(o.x+dx,o.y-125,1.5);}
     continue;
    }
    if(o.type==='quest-coin'){g.fillStyle(0xffdc68);g.fillCircle(o.x,o.y-8,13);g.lineStyle(3,0xa3692d);g.strokeCircle(o.x,o.y-8,11);g.fillStyle(0x698044);for(const [dx,dy] of [[-3,-3],[3,-3],[-3,3],[3,3]])g.fillCircle(o.x+dx,o.y-8+dy,3);continue;}
    const resident=this.def.id==='woodland'&&westernResidents[o.id];
   if(resident){
    if(!view.art){
     view.art=this.scene.add.image(o.x,o.y,'west-'+resident).setOrigin(.5,1);
     view.art.setScale(84/view.art.height).setDepth(o.y+o.h/2);
     this.scene.renderLayers.track('Western residents',view.art);
    }
    g.setDepth(-550).fillStyle(0x202b23,.20).fillEllipse(o.x,o.y+1,39,10);
    continue;
   }
   if(this.def.mushroomEncounter&&o.id==='mushroom-barrier')continue;
   if(this.def.mushroomEncounter&&o.id==='mushroom')continue;
   else if(this.def.illustratedInterior&&o.type==='npc'){drawInteriorResident(g,o);}
   else if(o.id==='moss-workshop-npc'){drawMoss(g,o);}
   else if(o.type==='npc'&&o.tier){if(['mole','squirrel','otter'].includes(o.species))drawInteriorResident(g,o);else drawResident(g,o);view.label?.setPosition(o.x,o.y-72).setColor('#'+(TIER_COLORS[o.tier]??0xffffff).toString(16));}
   else if(o.type==='pickup'&&['rusty_wrench','spare_rope','wooden_peg'].includes(o.item)){g.setDepth(o.y+12);g.lineStyle(5,o.item==='rusty_wrench'?0xb2b6a5:0xc9a76e);if(o.item==='rusty_wrench'){g.lineBetween(o.x-12,o.y+6,o.x+12,o.y-18);g.strokeCircle(o.x+12,o.y-18,8);}else if(o.item==='spare_rope'){for(let n=0;n<4;n++)g.strokeEllipse(o.x,o.y-5,30-n*5,22-n*3);g.lineBetween(o.x+12,o.y,o.x+23,o.y+8);}else{g.lineBetween(o.x-12,o.y+3,o.x+12,o.y-14);g.lineStyle(2,0x71573f);g.lineBetween(o.x-10,o.y,o.x+10,o.y-16);}}
   else if(o.type==='pickup'){g.setDepth(-700);g.fillStyle(0xf1d997);g.fillPoints([{x:o.x,y:o.y-12},{x:o.x+12,y:o.y},{x:o.x,y:o.y+12},{x:o.x-12,y:o.y}],true);g.lineStyle(1,0x333c3b);g.strokeRect(o.x-7,o.y-7,14,14);view.label?.setPosition(o.x,o.y+27).setDepth(-699);}
   else if(o.type==='lever'){g.fillStyle(world.status(o.id).on?0xaac498:0x7b8486);g.fillRect(x,y-12,o.w,o.h);g.lineStyle(4,0xe4ddbc);g.lineBetween(o.x,o.y-7,o.x+(world.status(o.id).on?12:-12),o.y-31);}
   else if(o.type==='door'){const open=world.doorOpen(o);g.fillStyle(open?0xb6c6b1:0x8f7f69,open ? .2 : 1);g.fillRect(x,y-15,o.w,open?4:o.h+15);g.lineStyle(2,open?0xc9dfba:0xd4ba85);g.strokeRect(x,y-15,o.w,o.h+15);view.label?.setPosition(o.x,o.y-49);}
   else{g.fillStyle(0x19252d,.18);g.fillRect(x+5,y+5,o.w,o.h);g.fillStyle(o.type==='breakable'?0x9e8c70:o.type==='npc'?0x899da9:0x606c72);g.fillRect(x,y-14,o.w,o.h);g.fillStyle(0x48575f);g.fillRect(x,y+o.h-14,o.w,14);g.lineStyle(2,0xc3c8c3);g.strokeRect(x+2,y-12,o.w-4,o.h-4);if(o.type==='breakable'){g.lineBetween(x+5,y-9,x+o.w-5,y+o.h-19);g.lineBetween(x+o.w-5,y-9,x+5,y+o.h-19);}}
  }
  this.updateCampArt(world);
 }

}
