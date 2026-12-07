import {usesAtticArt,preloadMossAttic,drawMossAttic} from './MossAtticArt.js';
import {hd3GroundTextures} from './Hd3GroundTextures.js';
import {CAMP_PROPS,CAMP_RESERVED_ART} from './ForgottenCamp.js';
import {properties} from './MossLayout.js';
import {drawMushroomArena} from '../combat/BattleArena.js';
import {preloadClearingArt,drawIllustratedMap} from './IllustratedScenery.js';
// Tiled owns the visible ground and paths. Physics continues to use the V1
// gameplay definition until each scene's placement migration is validated.
import {preloadMossGround,drawMossGround} from './MossGroundArt.js';
const chapterScenes = new Set([
 'registration', 'forgotten-camp', 'woodland', 'mushroom-battle', 'moss-ground', 'moss-attic',
 'moss-basement', 'nib-shop', 'hazel-treehouse', 'drizzle-hut'
]);

export function preloadChapterTerrain(scene) {
 if (!chapterScenes.has(scene.def.id)) return;
 if(scene.def.mossGroundArt){preloadMossGround(scene);return;}
 if(usesAtticArt(scene.def)){preloadMossAttic(scene);return;}
 if(scene.def.id==='drizzle-hut'){
  const assets=['drizzle_hut_interior_enhanced','drizzle_storage_chest','drizzle_storage_chest_open'];
  for(const name of assets)if(!scene.textures.exists(name))scene.load.image(name,'/bad-luck-club/assets/environments/'+name+'.png');
  return;
 }
 if(scene.def.id==='hazel-treehouse'){
  if(!scene.textures.exists('hazel-interior-approved'))scene.load.image('hazel-interior-approved','/bad-luck-club/levels/approved-chapter/hazel-treehouse-interior.png');
  return;
 }
 if(scene.def.id==='nib-shop'){
  if(!scene.textures.exists('nib-interior-approved'))scene.load.image('nib-interior-approved','/bad-luck-club/levels/approved-chapter/nib-shop-interior.png');
  return;
 }
 const key = 'ground-map-' + scene.def.id;
 if (!scene.cache.tilemap.exists(key)) {
  scene.load.tilemapTiledJSON(key, '/bad-luck-club/levels/chapter/' + scene.def.id + '.tmj');
 }
 if (scene.def.id === 'registration') { preloadClearingArt(scene); return; }
 for(const texture of hd3GroundTextures[scene.def.id]??[]){
  if(!scene.textures.exists(texture))scene.load.image(texture,'/bad-luck-club/levels/hd3/'+texture+'.webp');
 }
 if(['forgotten-camp','woodland'].includes(scene.def.id)){
  if(!scene.textures.exists('west-tent'))scene.load.image('west-tent','/bad-luck-club/levels/west/tent.webp');
  for(const key of [...CAMP_PROPS.map(p=>p.art).filter(k=>k!=='camp-crates'),...CAMP_RESERVED_ART])if(!scene.textures.exists(key))scene.load.image(key,'/bad-luck-club/assets/props/camp/'+key+'.png');
  if(scene.def.id==='forgotten-camp')return;
 }
 if(scene.def.id==='woodland'){
  if(!scene.textures.exists('crossroads-hd1'))scene.load.image('crossroads-hd1','/bad-luck-club/levels/approved-chapter/crossroads-hd1.webp');
  for (const name of ['west-footbridge', 'eastern-stall']) {
   const key = 'approved-' + name;
   if (!scene.textures.exists(key)) scene.load.image(key, '/bad-luck-club/levels/approved-chapter/' + name + '.webp');
  }
  if(!scene.textures.exists('regional-stump'))
   scene.load.image('regional-stump','/bad-luck-club/levels/west/integration/stump.webp');
  for(const name of ['mole','squirrel','sparrow','mouse','great-tree','shop','treehouse','tent','bench','fingerpost']){
   const key='west-'+name;
   if(!scene.textures.exists(key))scene.load.image(key,'/bad-luck-club/levels/west/'+name+'.webp');
  }
 }
 if (scene.def.id==='woodland' || scene.def.battle) {
  for (const name of ['west-oak','east-oak','woodland','understory','sign']) {
   const key='04b-'+name+'.webp';
   if (!scene.textures.exists(key)) scene.load.image(key,'/bad-luck-club/levels/04b/'+name+'.webp');
  }
  const passArt=scene.def.battle ? ['scarlet','umber','grumpy','grumpy-charge','grumpy-attack','arena'] : ['scarlet','umber','grumpy'];
  for (const name of passArt) {
   const key='pass-'+name+'.webp';
   if (!scene.textures.exists(key)) scene.load.image(key,'/bad-luck-club/levels/pass/'+name+'.webp');
  }
  if (scene.def.battle) return;
 }
 if (!scene.textures.exists('chapter-materials')) {
  scene.load.image('chapter-materials', '/bad-luck-club/levels/chapter/terrain.png');
 }
}
export function drawChapterTerrain(scene) {
 if (!scene.def || !chapterScenes.has(scene.def.id)) return false;
 if(scene.def.mossGroundArt)return drawMossGround(scene);
 if(usesAtticArt(scene.def))return drawMossAttic(scene);
 if(scene.def.id==='drizzle-hut'){
  const source=scene.textures?.get('drizzle_hut_interior_enhanced')?.getSourceImage();
  scene.drizzleFinalBackground=Boolean(source&&Math.abs(source.width/source.height-16/9)<.003);
  if(scene.drizzleFinalBackground){
   const scale=Math.min(1440/source.width,810/source.height);
   const art=scene.add.image(720,405,'drizzle_hut_interior_enhanced').setOrigin(.5).setDisplaySize(source.width*scale,source.height*scale).setDepth(-10000);
   scene.renderLayers.track('Drizzle / approved interior',art);
  }
  return true;
 }
 if(scene.def.id==='hazel-treehouse'){
  const source=scene.textures.get('hazel-interior-approved').getSourceImage();
  const height=1360*source.height/source.width;
  const art=scene.add.image(0,(800-height)/2,'hazel-interior-approved').setOrigin(0,0).setDisplaySize(1360,height).setDepth(-10000);
  scene.renderLayers.track('Hazel / approved interior',art);
  return true;
 }
 if(scene.def.id==='nib-shop'){
  const art=scene.add.image(0,10,'nib-interior-approved').setOrigin(0,0).setDisplaySize(1040,780).setDepth(-10000);
  scene.renderLayers.track('Nib / approved interior',art);
  return true;
 }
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
