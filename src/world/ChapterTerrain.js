import {properties} from './MossLayout.js';
import {drawMushroomArena} from '../combat/BattleArena.js';
import {preloadClearingArt,drawIllustratedMap} from './IllustratedScenery.js';
// Tiled owns the visible ground and paths. Physics continues to use the V1
// gameplay definition until each scene's placement migration is validated.
const chapterScenes = new Set([
 'registration', 'forgotten-camp', 'woodland', 'mushroom-battle', 'moss-ground', 'moss-attic',
 'moss-basement', 'nib-shop', 'hazel-treehouse', 'drizzle-hut'
]);

export function preloadChapterTerrain(scene) {
 if (!chapterScenes.has(scene.def.id)) return;
 const key = 'ground-map-' + scene.def.id;
 if (!scene.cache.tilemap.exists(key)) {
  scene.load.tilemapTiledJSON(key, '/levels/chapter/' + scene.def.id + '.tmj');
 }
 if (scene.def.id === 'registration') { preloadClearingArt(scene); return; }
 if(scene.def.id==='forgotten-camp'){
  if(!scene.textures.exists('r5-camp'))scene.load.image('r5-camp','/levels/r5/camp.webp');
  if(!scene.textures.exists('west-tent'))scene.load.image('west-tent','/levels/west/tent.webp');
  return;
 }
 if(scene.def.id==='woodland'){
  for(let row=0;row<3;row++)for(let col=0;col<3;col++){
   if(row===1&&col===1)continue;
   const key=`approved-woodland-${col}-${row}`;
   if(!scene.textures.exists(key))scene.load.image(key,`/levels/approved-chapter/woodland-${col}-${row}.webp`);
  }
  for (const key of ['crossroads-hd1', 'crossroads-base-north', 'crossroads-base-west',
   'crossroads-base-east', 'crossroads-base-south']) {
   if (!scene.textures.exists(key)) scene.load.image(key, '/levels/approved-chapter/' + key + '.webp');
  }
  for (const name of ['west-footbridge', 'eastern-stall']) {
   const key = 'approved-' + name;
   if (!scene.textures.exists(key)) scene.load.image(key, '/levels/approved-chapter/' + name + '.webp');
  }
  if(!scene.textures.exists('regional-stump'))
   scene.load.image('regional-stump','/levels/west/integration/stump.webp');
  for(const name of ['mole','squirrel','sparrow','mouse','great-tree','shop','treehouse','tent','bench','fingerpost']){
   const key='west-'+name;
   if(!scene.textures.exists(key))scene.load.image(key,'/levels/west/'+name+'.webp');
  }
 }
 if (scene.def.id==='woodland' || scene.def.battle) {
  for (const name of ['west-oak','east-oak','woodland','understory','sign']) {
   const key='04b-'+name+'.webp';
   if (!scene.textures.exists(key)) scene.load.image(key,'/levels/04b/'+name+'.webp');
  }
  const passArt=scene.def.battle ? ['scarlet','umber','grumpy','grumpy-charge','grumpy-attack','arena'] : ['scarlet','umber','grumpy'];
  for (const name of passArt) {
   const key='pass-'+name+'.webp';
   if (!scene.textures.exists(key)) scene.load.image(key,'/levels/pass/'+name+'.webp');
  }
  if (scene.def.battle) return;
 }
 if (!scene.textures.exists('chapter-materials')) {
  scene.load.image('chapter-materials', '/levels/chapter/terrain.png');
 }
}
export function drawChapterTerrain(scene) {
 if (!scene.def || !chapterScenes.has(scene.def.id)) return false;
 const key = 'ground-map-' + scene.def.id;
 if (!scene.cache?.tilemap?.exists(key)) return false;
 if (scene.def.id === 'registration') {
  scene.illustratedMap = drawIllustratedMap(scene,scene.cache.tilemap.get(key).data);
  return true;
 }
 if(scene.def.id==='woodland'||scene.def.id==='forgotten-camp'){
  const data=scene.cache.tilemap.get(key).data;
  drawIllustratedMap(scene,{...data,layers:data.layers.filter(l=>properties(l).renderer==='illustrated-map')});
  return true;
 }
 if (scene.def.battle) { drawMushroomArena(scene); return true; }
 const map = scene.make.tilemap({ key });
 const tiles = map.addTilesetImage('chapter-materials', 'chapter-materials');
 const layers = ['Ground', 'Path'];
 for (const [index, name] of layers.entries()) {
  const layer = map.createLayer(name, tiles).setDepth(-10000 + index);
  scene.renderLayers.track('Tiled / ' + name, layer);
 }
 return true;
}
