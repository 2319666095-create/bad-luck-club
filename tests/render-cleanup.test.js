import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {RenderLayers,captureLayer} from '../src/world/RenderLayers.js';
import {GreyboxRenderer} from '../src/world/GreyboxRenderer.js';
import {woodlandAnchor} from '../src/world/ApprovedWoodlandLayout.js';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {mossFloors} from '../src/world/MossBurrow.js';
import {buildGeometry} from '../src/world/geometry.js';
import {layoutGeometry} from '../src/world/MossLayout.js';
import {roomAccents} from '../src/world/MossRoomArt.js';
const map=JSON.parse(fs.readFileSync(new URL('../public/levels/moss/exterior.tmj',import.meta.url)));
const forest=JSON.parse(fs.readFileSync(new URL('../public/levels/woodland/forest.tmj',import.meta.url)));
function scene(){
 const s={children:{list:[]},players:[],textures:{exists:()=>true}};
 const create=(kind,...args)=>{
  const o={kind,args,visible:true,depth:0,alpha:1,calls:[],setVisible(v){this.visible=v;return this;},setDepth(v){this.depth=v;return this;},setAlpha(v){this.alpha=v;return this;},destroy(){s.children.list=s.children.list.filter(x=>x!==this);}};
  for(const name of ['setCrop','setMask','beginPath','moveTo','lineTo','strokePath','setOrigin','setDisplaySize','setRotation','setTint','setColor','setPosition','fillStyle','fillRect','fillPoints','fillEllipse','lineStyle','strokePoints','strokeEllipse','strokeCircle','strokeRect','lineBetween','fillCircle','clear'])o[name]=(...a)=>{o.calls.push([name,...a]);return o;};
  s.children.list.push(o);return o;
 };
 s.add={graphics:()=>create('graphics'),image:(...a)=>create('image',...a),text:(...a)=>create('text',...a)};return s;
}
test('nested source groups own each visual once; hidden gameplay objects remain hidden after restore',()=>{
 const s=scene();let a,b;
 captureLayer(s,'outer',()=>{a=s.add.graphics();captureLayer(s,'inner',()=>{b=s.add.graphics().setVisible(false);});});
 assert.deepEqual(s.renderLayers.list().map(x=>[x.name,x.count]),[['inner',1],['outer',1]]);
 a.setDepth(812).setAlpha(.48);s.renderLayers.set('outer',false);a.setVisible(true);assert.equal(a.visible,false);
 s.renderLayers.set('outer',true);assert.equal(a.visible,true);assert.equal(a.depth,812);assert.equal(a.alpha,.48);
 s.renderLayers.set('inner',false);s.renderLayers.set('inner',true);assert.equal(b.visible,false);
 s.renderLayers.set('inner',false);b.setVisible(true);s.renderLayers.set('inner',true);assert.equal(b.visible,true);
});
test('Woodland owns one illustrated ground and retains Pass objects without retired surfaces',()=>{
 const d=createWoodland(),s=scene();
 const chapter=JSON.parse(fs.readFileSync(new URL('../public/levels/chapter/woodland.tmj',import.meta.url)));
 s.def=d;s.mossLayout=chapter;s.cache={tilemap:{exists:()=>true,get:()=>({data:chapter})}};
 s.make={graphics:()=>({fillStyle(){},fillRect(){},createGeometryMask(){return {};},destroy(){}}),
  tilemap:()=>({addTilesetImage:()=>({}),createLayer:name=>Object.assign(s.add.image(0,0,name),{forEachTile(){}})})};
 s.events={once(){}};
 s.geometry=layoutGeometry(buildGeometry(d),chapter);
 const before=JSON.stringify({d,solids:s.geometry.solids,cells:[...s.geometry.cells]});
 new GreyboxRenderer(s,d,s.geometry);
 const groups=s.renderLayers.list();
 assert(!groups.some(x=>x.name==='Tiled / Path'));
 assert.equal(s.children.list.filter(o=>String(o.args[2]).startsWith('approved-woodland-')).length,8);
 assert.equal(s.children.list.filter(o=>o.args[2]==='crossroads-r4a-ground'||o.args[2]==='pass-trail.webp'||o.args[2]==='west-river').length,0);
 assert.equal(s.children.list.filter(o=>o.args[2]==='approved-west-footbridge').length,1);
 const crossroads = s.children.list.filter(o=>String(o.args[2]).startsWith('crossroads-'));
 assert.equal(crossroads.length,5);
 const detail = crossroads.find(o=>o.args[2]==='crossroads-hd1');
 assert.deepEqual(detail.args.slice(0,2),[2240,2160]);
 assert(detail.calls.some(([method,width,height])=>method==='setDisplaySize'&&width===1280&&height===1280));
 assert(!s.children.list.some(o=>o.args[2]==='approved-woodland-1-1'));
 assert(!s.children.list.some(o=>o.args[2]==='west-bridge'));
 assert(groups.some(x=>x.name==='Tiled / Woodland / Mushroom Pass planting'));
 assert(!groups.some(x=>x.name==='Tiled / Ground'||x.name.includes('Legacy')));
 for(const name of ['Western terrain','Crossroads style ground','Crossroads landmark floor',
  'Regional connector surfaces','Regional deep woodland','Crossroads style canopy',
  'Distant forest masses','Background foliage','Trees','Foreground canopies',
  'Regional woodland structure','Regional secondary understory']) {
  assert(!chapter.layers.some(layer=>layer.name===name),name);
  assert(!s.renderLayers.groups.has('Tiled / Woodland / '+name),name);
 }
 assert(!s.geometry.solids.some(o=>o.id==='woodland-tree-6'));
 assert(!s.children.list.some(o=>o.args[2]==='forest-ink'&&o.args[0]===woodlandAnchor['moss-yard-tools'].x&&o.args[3]!=='burrow'));
 for(const [id,key,frame] of [['moss-door','forest-ink','burrow'],['moss-yard-tools','workshop-ink','bench'],['moss-repair-cart','workshop-ink','cart']]) {
  assert(s.children.list.some(o=>o.args[0]===woodlandAnchor[id].x&&o.args[2]===key&&o.args[3]===frame),frame);
 }
 assert(!groups.some(x=>x.name.startsWith('ForestPresentation')));
 assert(!s.children.list.some(o=>o.args[2]==='moss-patch'));
 const imageCount=s.children.list.filter(o=>o.kind==='image').length;
 const retained=chapter.layers.filter(l=>l.visible).flatMap(l=>l.objects??[]).filter(o=>o.visible&&o.gid);
 for(const obj of retained){const found=s.children.list.filter(o=>o.kind==='image'&&o.args[0]===obj.x&&o.args[1]===obj.y);assert.equal(found.length,1,obj.name);}
 assert(imageCount>=retained.length);
 assert.equal(JSON.stringify({d,solids:s.geometry.solids,cells:[...s.geometry.cells]}),before);
 for(const {name} of groups)s.renderLayers.set(name,false);
 assert(s.children.list.every(o=>!o.visible));
 for(const {name} of groups)s.renderLayers.set(name,true);
 assert.equal(s.children.list.filter(o=>o.kind==='image').length,imageCount);
});
test('ground floor sources stay independent and bookcase participates in ground-depth occlusion',()=>{
 const s=scene(),d=mossFloors()[0],g=buildGeometry(d),before=JSON.stringify(d);
 const renderer=new GreyboxRenderer(s,d,g);
 for(const source of ['InteriorScenery / floor','InteriorScenery / walls','InteriorScenery / zone mats','MossRoomArt / accents','MossDressing / intentional room details','Authored props / furniture','Portal structures'])assert(s.renderLayers.groups.has(source),source);
 const book=s.children.list.find(o=>o.args[3]==='bookcase');assert.equal(book.depth,530);
 assert(!s.children.list.some(o=>o.args[3]==='boxes'&&o.args[0]===250));
 s.players=[{x:220,y:480,h:27}];renderer.update(null,[]);assert.equal(book.alpha,.48);
 s.players=[{x:220,y:570,h:27}];renderer.update(null,[]);assert.equal(book.alpha,1);
 const lift=s.children.list.find(o=>o.args[3]==='lift');assert.equal(lift.depth,lift.args[1]);
 assert.equal(JSON.stringify(d),before);
 // A scene restart must not carry stale groups or hidden state into the new renderer.
 const old=s.renderLayers;new GreyboxRenderer(s,d,g);assert.notEqual(s.renderLayers,old);
});
