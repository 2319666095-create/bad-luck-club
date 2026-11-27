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
  if(!scene.textures.exists('west-tent'))scene.load.image('west-tent','/levels/west/tent.webp');
  return;
 }
 if(scene.def.id==='woodland'){
  if(!scene.textures.exists('crossroads-r4a-ground'))
   scene.load.image('crossroads-r4a-ground','/levels/crossroads-r4a/ground.webp');
  if(!scene.textures.exists('west-river'))
   scene.load.spritesheet('west-river','/levels/west/integration/river-flow.webp',{frameWidth:960,frameHeight:307});
  if(!scene.textures.exists('regional-stump'))
   scene.load.image('regional-stump','/levels/west/integration/stump.webp');
  for(const name of ['mole','squirrel','sparrow','mouse','great-tree','shop','treehouse','tent','bench','fingerpost','bridge']){
   const key='west-'+name;
   if(!scene.textures.exists(key))scene.load.image(key,'/levels/west/'+name+'.webp');
  }
 }
 if (scene.def.id==='woodland' || scene.def.battle) {
  for (const name of ['west-oak','east-oak','woodland','understory','sign']) {
   const key='04b-'+name+'.webp';
   if (!scene.textures.exists(key)) scene.load.image(key,'/levels/04b/'+name+'.webp');
  }
  const passArt=scene.def.battle ? ['scarlet','umber','grumpy','grumpy-charge','grumpy-attack','arena'] : ['trail','scarlet','umber','grumpy'];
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
 if(scene.def.id==='forgotten-camp')return true;
 if (scene.def.battle) { drawMushroomArena(scene); return true; }
 const map = scene.make.tilemap({ key });
 const tiles = map.addTilesetImage('chapter-materials', 'chapter-materials');
 const layers = scene.def.id==='woodland' ? ['Path'] : ['Ground', 'Path'];
 for (const [index, name] of layers.entries()) {
  const layer = map.createLayer(name, tiles).setDepth(-10000 + index);
  scene.renderLayers.track('Tiled / ' + name, layer);
 }
 if(scene.def.id==='woodland'){
  const data=scene.cache.tilemap.get(key).data;
  drawIllustratedMap(scene,{...data,layers:data.layers.filter(l=>properties(l).renderer==='illustrated-map')});
 }
 return true;
}
