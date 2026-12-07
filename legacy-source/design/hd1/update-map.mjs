import fs from 'node:fs';

// Replace the original centre tile by five abutting regions. No other source
// owns these pixels. The original 1920 tile is retained as an export input.
const path = 'public/levels/chapter/woodland.tmj';
const map = JSON.parse(fs.readFileSync(path, 'utf8'));
const old = map.layers.findIndex(l => l.name === 'Chapter illustrated ground 1,1');
if (old === -1) throw new Error('Run this against the 56d2a92 terrain layout.');
const original = map.layers[old];
const partitions = [
 ['crossroads-base-north', 1920, 1920, 1920, 240],
 ['crossroads-base-south', 1920, 3440, 1920, 400],
 ['crossroads-base-west', 1920, 2160, 320, 1280],
 ['crossroads-base-east', 3520, 2160, 320, 1280],
 ['crossroads-hd1', 2240, 2160, 1280, 1280],
];
const layers = partitions.map(([name,x,y,width,height], i) => ({
 ...original, id: i === 0 ? original.id : map.nextlayerid++, name, x, y,
 image: '../approved-chapter/' + name + '.webp',
 properties: original.properties.map(p => ({
  ...p, value: {texture: name, worldWidth: width, worldHeight: height}[p.name] ?? p.value
 })),
}));
map.layers.splice(old, 1, ...layers);
fs.writeFileSync(path, JSON.stringify(map) + '\n');
