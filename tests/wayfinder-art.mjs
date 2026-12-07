import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';

const root = new URL('../', import.meta.url);
const asset = Buffer.from(await readFile(new URL('assets/wayfinders_compass.png', root)));
assert.deepEqual([...asset.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
let width, height, colorType, bitDepth;
const compressed = [];
for (let offset = 8; offset < asset.length;) {
  const size = asset.readUInt32BE(offset);
  const type = asset.toString('ascii', offset + 4, offset + 8);
  const data = asset.subarray(offset + 8, offset + 8 + size);
  if (type === 'IHDR') {
    width = data.readUInt32BE(0);
    height = data.readUInt32BE(4);
    bitDepth = data[8];
    colorType = data[9];
  } else if (type === 'IDAT') compressed.push(data);
  offset += size + 12;
  if (type === 'IEND') break;
}
assert.equal(width, 512);
assert.equal(height, 512);
assert.equal(bitDepth, 8);
assert.equal(colorType, 6, 'asset must retain RGBA transparency');

const bytesPerPixel = 4;
const stride = width * bytesPerPixel;
const raw = inflateSync(Buffer.concat(compressed));
let previous = Buffer.alloc(stride);
let transparent = 0;
let visible = 0;
const paeth = (a, b, c) => {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};
for (let y = 0; y < height; y++) {
  const start = y * (stride + 1);
  const filter = raw[start];
  const row = Buffer.from(raw.subarray(start + 1, start + 1 + stride));
  for (let i = 0; i < stride; i++) {
    const left = i >= bytesPerPixel ? row[i - bytesPerPixel] : 0;
    const up = previous[i];
    const upperLeft = i >= bytesPerPixel ? previous[i - bytesPerPixel] : 0;
    if (filter === 1) row[i] = (row[i] + left) & 255;
    else if (filter === 2) row[i] = (row[i] + up) & 255;
    else if (filter === 3) row[i] = (row[i] + Math.floor((left + up) / 2)) & 255;
    else if (filter === 4) row[i] = (row[i] + paeth(left, up, upperLeft)) & 255;
    else assert.equal(filter, 0, 'supported PNG filter');
  }
  for (let i = 3; i < stride; i += bytesPerPixel) row[i] === 0 ? transparent++ : visible++;
  previous = row;
}
assert(transparent > 0 && visible > 0, 'image must contain transparent and painted pixels');

const [gameUi, journal, items] = await Promise.all([
  readFile(new URL('src/ui/GameUI.js', root), 'utf8'),
  readFile(new URL('src/ui/TravelJournal.js', root), 'utf8'),
  readFile(new URL('src/data/items.js', root), 'utf8'),
]);
assert(gameUi.includes("'/bad-luck-club/assets/wayfinders_compass.png'"));
assert(journal.includes("'/bad-luck-club/assets/wayfinders_compass.png'"));
assert(items.includes("wayfinders_compass:{name:\"Wayfinder's Compass\",protected:true"));
assert(!gameUi.includes('wayfinders-compass.svg'));
assert(!journal.includes('wayfinders-compass.svg'));
console.log(`Wayfinder's Compass art verified: ${width}x${height} RGBA, ${transparent} transparent pixels, ${visible} visible pixels, reward and journal references updated.`);
