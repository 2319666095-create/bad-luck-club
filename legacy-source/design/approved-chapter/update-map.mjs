import fs from 'node:fs';
import {createWoodland} from '../../src/world/PlayableWorld.js';
import {onOverview, woodlandAnchor} from '../../src/world/ApprovedWoodlandLayout.js';
import {buildGeometry} from '../../src/world/geometry.js';
import {properties} from '../../src/world/MossLayout.js';

const path = 'public/levels/chapter/woodland.tmj';
const map = JSON.parse(fs.readFileSync(path, 'utf8'));
const def = createWoodland();
const geom = buildGeometry(def);
const previousCollisions = new Map(map.layers.find(layer => layer.name === 'Collisions')
 .objects.map(object => [object.name, object.id]));
const passKeep = new Set([150, 152, 154, 155, 158, 160, 161, 163, 164, 166, 167,
 169, 170, 172, 173, 175, 176, 178, 179, 181, 182, 184, 185, 187,
 194, 195, 196, 197, 199, 200, 202, 203, 204, 205, 206]);
const displaySizes = {
 'crooked-tree': [810, 761], 'rest-bench': [210, 134], noticeboard: [163, 221],
 'nib-home': [490, 375], 'hazel-home': [515, 491],
};
const retiredLayers = new Set(['Path', 'Crossroads illustrated ground', 'Mushroom Pass trail', 'Authored tree groups']);
map.layers = map.layers.filter(layer => !retiredLayers.has(layer.name));
for (const layer of map.layers) {
 if (layer.name.startsWith('Chapter illustrated ground ')) {
  layer.image = layer.image.replace('/r5/', '/approved-chapter/');
  layer.properties.find(p => p.name === 'texture').value = properties(layer).texture.replace('r5-', 'approved-');
 }
 if (layer.name === 'Walkable reference') {
  const gid = layer.data.find(value => value > 0);
  layer.data = layer.data.map((_, i) => {
   const x = Math.floor(i % map.width / 2);
   const y = Math.floor(Math.floor(i / map.width) / 2);
   return geom.cells.has(`${x},${y}`) ? gid : 0;
  });
 }
 // The runtime definition owns these footprints. Remove legacy collision overrides.
 if (layer.name === 'Collisions') layer.objects = [];
 if (layer.name === 'Mushroom Pass planting') layer.objects = layer.objects.filter(o => passKeep.has(o.id));
 if (layer.name === 'Western landmarks and crossing') {
  layer.name = 'Western landmarks';
  layer.objects = layer.objects.filter(o => !['east-bridge', 'north-bridge'].includes(o.name));
 }
 if (['Western landmarks', 'House and workshop'].includes(layer.name)) {
  for (const object of layer.objects) {
   const anchor = woodlandAnchor[properties(object).sourceId];
   if (anchor) Object.assign(object, anchor);
   const size = displaySizes[properties(object).sourceId];
   if (size) [object.width, object.height] = size;
  }
 }
}
map.layers = map.layers.filter(layer => !['Western portal references', 'Interactions (reference only)'].includes(layer.name));
const landmarks = map.layers.find(layer => layer.name === 'Western landmarks');
landmarks.objects = landmarks.objects.filter(object => ![712, 713].includes(object.id));
const existingDoors = map.layers.find(layer => layer.name === 'Outdoor door anchors (reference only)');
const bridge = {...onOverview(355, 479), width: 390, height: 198};
landmarks.objects.push({
 id: 712, name: 'Moss–Hazel footbridge', x: bridge.x, y: bridge.y + bridge.height / 2,
 width: bridge.width, height: bridge.height, visible: true, rotation: 0, gid: 2207,
 properties: [{name: 'depth', type: 'int', value: -620}],
});
const stall = woodlandAnchor['hollow-door'];
landmarks.objects.push({
 id: 713, name: 'Drizzle’s eastern stall', ...stall, width: 384, height: 297, visible: true, rotation: 0, gid: 2208,
 properties: [{name: 'sourceId', type: 'string', value: 'hollow-door'}],
});
const tileset = map.tilesets.find(set => set.firstgid === 2200);
tileset.tiles = tileset.tiles.filter(tile => tile.id < 6);
tileset.tiles.push({
 id: 7, image: '../approved-chapter/west-footbridge.webp', imagewidth: 386, imageheight: 181,
 properties: [{name: 'texture', type: 'string', value: 'approved-west-footbridge'}],
});
tileset.tiles.push({
 id: 8, image: '../approved-chapter/eastern-stall.webp', imagewidth: 768, imageheight: 594,
 properties: [{name: 'texture', type: 'string', value: 'approved-eastern-stall'}],
});
tileset.tilecount = tileset.tiles.length;
const doors = {
 id: existingDoors?.id ?? map.nextlayerid++, name: 'Outdoor door anchors (reference only)', type: 'objectgroup', visible: false,
 objects: def.portals.map(portal => ({
  id: existingDoors?.objects.find(o => o.name === portal.id)?.id ?? map.nextobjectid++, name: portal.id, x: portal.x - portal.w / 2, y: portal.y - portal.h / 2,
  width: portal.w, height: portal.h, visible: true, rotation: 0,
 })),
};
if (existingDoors) map.layers[map.layers.indexOf(existingDoors)] = doors;
else map.layers.push(doors);
const collision = map.layers.find(layer => layer.name === 'Collisions');
// The art is slanted, so short stepped blockers follow the deck's sides within
// its span over water. The painted approaches stay broad beyond each bank.
for (let x = 1455; x < 1725; x += 45) {
 const y = Math.round(2139 + (x + 22.5 - bridge.x) * .195);
 for (const [side, top, bottom] of [['north', 2010, y - 38], ['south', y + 37, 2270]]) {
  const name = `west-footbridge-${side}-${x}`;
  collision.objects.push({
   id: previousCollisions.get(name) ?? map.nextobjectid++, name, x, y: top, width: 45,
   height: bottom - top, rotation: 0, visible: true,
  });
 }
}
fs.writeFileSync(process.argv[2] ?? path, JSON.stringify(map) + '\n');
