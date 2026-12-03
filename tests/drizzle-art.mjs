import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';

const root = new URL('../dist/', import.meta.url);
async function inspectPng(path, expectedSide) {
  const png = Buffer.from(await readFile(new URL(path, root)));
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  let width, height, colorType, bitDepth;
  const chunks = [];
  for (let offset = 8; offset < png.length;) {
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const data = png.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); bitDepth = data[8]; colorType = data[9]; }
    if (type === 'IDAT') chunks.push(data);
    offset += length + 12;
    if (type === 'IEND') break;
  }
  assert.equal(width, expectedSide); assert.equal(height, expectedSide);
  assert.equal(bitDepth, 8); assert.equal(colorType, 6, 'artwork must retain RGBA alpha');
  const stride = width * 4, raw = inflateSync(Buffer.concat(chunks));
  let previous = Buffer.alloc(stride), transparent = 0, visible = 0;
  const paeth = (a,b,c) => { const p=a+b-c, pa=Math.abs(p-a), pb=Math.abs(p-b), pc=Math.abs(p-c); return pa<=pb&&pa<=pc?a:pb<=pc?b:c; };
  for (let y=0; y<height; y++) {
    const start=y*(stride+1), filter=raw[start], row=Buffer.from(raw.subarray(start+1,start+1+stride));
    for (let i=0;i<stride;i++) {
      const left=i>=4?row[i-4]:0, up=previous[i], upperLeft=i>=4?previous[i-4]:0;
      if(filter===1)row[i]=(row[i]+left)&255; else if(filter===2)row[i]=(row[i]+up)&255;
      else if(filter===3)row[i]=(row[i]+Math.floor((left+up)/2))&255;
      else if(filter===4)row[i]=(row[i]+paeth(left,up,upperLeft))&255; else assert.equal(filter,0);
    }
    for(let i=3;i<stride;i+=4)row[i]===0?transparent++:visible++;
    previous=row;
  }
  assert(transparent>0&&visible>0,'art must contain fully transparent and painted pixels');
  return {width,height,transparent,visible};
}

const [fullbody, portrait, artAssets, renderer, presentation, interiors] = await Promise.all([
  inspectPng('assets/characters/Drizzle/drizzle_fullbody.png',1024),
  inspectPng('assets/characters/Drizzle/drizzle_portrait.png',512),
  readFile(new URL('src/art/ArtAssets.js',root),'utf8'),
  readFile(new URL('src/world/GreyboxRenderer.js',root),'utf8'),
  readFile(new URL('src/ui/Presentation.js',root),'utf8'),
  readFile(new URL('src/world/NpcInteriors.js',root),'utf8'),
]);
assert(artAssets.includes("'/assets/characters/Drizzle/drizzle_fullbody.png'"));
assert(renderer.includes("o.id==='drizzle'||o.id==='drizzle-inside'"));
assert(renderer.includes("'drizzle-world').setOrigin(.5,1)"));
assert(presentation.includes("Drizzle:{url:'/assets/characters/Drizzle/drizzle_portrait.png'}"));
assert(interiors.includes("npc('drizzle-inside','otter'"));
console.log(`Drizzle art verified: fullbody ${fullbody.width}x${fullbody.height} RGBA (${fullbody.transparent} transparent pixels); portrait ${portrait.width}x${portrait.height} RGBA (${portrait.transparent} transparent pixels); both instance render path and portrait mapping present.`);
