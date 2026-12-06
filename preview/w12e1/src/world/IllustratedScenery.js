// Tiled tile-object positions use a bottom-centre ground anchor.
import {properties} from './MossLayout.js';

const artURL = filename => (filename === 'contact.webp' ? '/bad-luck-club/levels/r2/' : '/bad-luck-club/levels/04b/') + filename;
const textureKey = filename => '04b-' + filename;

export function preloadClearingArt(scene) {
 for (const name of ['clearing','arch','left','right','booth','sign','lever','fence','west-oak','east-oak','woodland','understory','contact']) {
  const filename = name + '.webp';
  if (!scene.textures.exists(textureKey(filename))) scene.load.image(textureKey(filename), artURL(filename));
 }
}

export function drawIllustratedMap(scene, map) {
 const sprites = new Map(), occluders = [], textures = new Map();
 for (const set of map.tilesets) {
  for (const tile of set.tiles ?? []) textures.set(set.firstgid + tile.id, textureKey(tile.image.split('/').pop()));
 }
 for (const layer of map.layers.filter(l => l.visible)) {
  if (layer.type === 'imagelayer') {
   const style=properties(layer);
   const ground = scene.add.image(layer.x, layer.y, style.texture ?? textureKey(layer.image.split('/').pop())).setOrigin(0).setDepth(-10000 + map.layers.indexOf(layer));
   if(style.worldWidth)ground.setDisplaySize(style.worldWidth,style.worldHeight);
   scene.renderLayers.track(layer.name, ground);
  }
  for (const obj of layer.objects ?? []) {
   if (!obj.visible || !textures.has(obj.gid)) continue;
   const style = properties(obj), distant = style.plane === 'background';
   const sprite = scene.add.image(obj.x,obj.y,textures.get(obj.gid)).setOrigin(.5,1)
    .setDisplaySize(obj.width,obj.height).setFlipX(style.mirror).setAngle(obj.rotation ?? 0).setDepth(distant ? -800 : obj.y);
   scene.renderLayers.track(layer.name, sprite);
   if (!distant) {
    // Paired footings keep the arch opening and fence spans clear.
    const spread = style.footSpacing ?? 0;
    const feet = spread ? [-spread, spread] : [0];
    for (const offset of feet) {
     if (style.contactWidth === 0) continue;
     const shadow = scene.add.image(obj.x+offset+2,obj.y-1,textureKey('contact.webp'))
      .setDisplaySize(style.contactWidth ?? obj.width*.85,style.contactHeight ?? 23).setDepth(-610);
     scene.renderLayers.track('Contact shadows',shadow);
    }
    occluders.push({g:sprite,o:{x:obj.x,y:obj.y,w:obj.width,h:0,visualHeight:obj.height,occlusionPadding:18}});
   }
   sprites.set(obj.name,sprite);
  }
 }
 return {sprites,occluders};
}

export function bindGateArt(sprites) {
 const doors = ['door-left','door-right'].map((name,i) => {
  const door = sprites.get(name), width = door.displayWidth;
  door.x += (i ? 1 : -1)*width/2;
  door.setOrigin(i,1);
  return {door,width};
 });
 const levers = [0,1].map(i=>sprites.get('tutorial-lever-'+i));
 return (opening,active) => {
  for (const {door,width} of doors) door.displayWidth = width*(1-opening);
  levers.forEach((lever,i)=>lever.setFlipX(Boolean(active[i] || opening)));
 };
}
