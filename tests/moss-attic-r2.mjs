import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {CameraController} from '../src/systems/CameraController.js';
import {splitAtticLiftPixels,atticLiftLayer} from '../src/world/MossAtticArt.js';
import {mossFloors} from '../src/world/MossBurrow.js';
function pngPixels(bytes){
 let width,height,type,parts=[];
 for(let off=8;off<bytes.length;){const n=bytes.readUInt32BE(off),tag=bytes.toString('ascii',off+4,off+8),d=bytes.subarray(off+8,off+8+n);if(tag==='IHDR'){width=d.readUInt32BE(0);height=d.readUInt32BE(4);assert.equal(d[8],8);type=d[9];}if(tag==='IDAT')parts.push(d);off+=n+12;}
 assert.equal(type,6,'existing RGBA atlas');const stride=width*4,raw=zlib.inflateSync(Buffer.concat(parts)),pixels=new Uint8ClampedArray(width*height*4);
 const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
 for(let y=0;y<height;y++){const filter=raw[y*(stride+1)],line=y*stride;for(let x=0;x<stride;x++){const a=x>=4?pixels[line+x-4]:0,b=y?pixels[line+x-stride]:0,c=y&&x>=4?pixels[line+x-stride-4]:0;const predict=[0,a,b,Math.floor((a+b)/2),paeth(a,b,c)][filter];assert(predict!==undefined);pixels[line+x]=(raw[y*(stride+1)+x+1]+predict)&255;}}
 return {width,height,pixels};
}
const atlas=pngPixels(fs.readFileSync(new URL('../assets/props/workshop-atlas.png',import.meta.url))),frame=new Uint8ClampedArray(512*512*4);
for(let y=0;y<512;y++)frame.set(atlas.pixels.subarray(((y+512)*atlas.width)*4,((y+512)*atlas.width+512)*4),y*512*4);
const layers=splitAtticLiftPixels(frame,512,512);
let opaque=0;
for(let i=0;i<frame.length;i++){assert.equal(layers.deck[i]+layers.back[i]+layers.front[i],frame[i],'source color and alpha are retained exactly');if(i%4===3&&frame[i]>0)opaque++;}
assert(opaque>10000);assert.equal(atticLiftLayer(250,400),'deck');assert.equal(atticLiftLayer(80,400),'front');assert.equal(atticLiftLayer(250,65),'back');
assert.equal(layers.deck[(65*512+250)*4+3],0);assert.equal(layers.front[(400*512+250)*4+3],0);
assert.throws(()=>splitAtticLiftPixels(new Uint8ClampedArray(3),512,512),/dimensions/);
const [ground,attic,basement]=mossFloors();
function camera(def,w,h){const calls={};const c={setZoom(v){calls.zoom=v;},setBounds(...v){calls.bounds=v;},centerOn(...v){calls.center=v;},setScroll(...v){calls.scroll=v;}};const scene={def,cameras:{main:c},scale:{width:w,height:h,on(){},off(){}},events:{once(){}}};new CameraController(scene,{width:1280,height:1040},[{x:895,y:470},{x:985,y:470}]);return calls;}
for(const [w,h]of [[1280,720],[874,772],[1600,1040]]){const view=camera(attic,w,h);assert.equal(view.zoom,Math.min(w/1280,h/1040));assert.deepEqual(view.center,[640,520]);assert(w/view.zoom>=1280&&h/view.zoom>=1040);}
assert.equal(camera(ground,1280,720).zoom,720/1040,'accepted ground room-fit unchanged');
assert(camera(basement,1280,720).scroll,'basement retains original follow policy');
console.log('PASS Attic R2: real atlas split retains every RGBA byte, platform/front/back separation, three full-room viewports, Ground and Basement camera policies preserved');
