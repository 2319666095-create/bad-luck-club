import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {buildGeometry} from '../src/world/geometry.js';
import {layoutGeometry} from '../src/world/MossLayout.js';
import {canOccupy} from '../src/systems/physics.js';
import {FORGOTTEN_CAMP} from '../src/world/ForgottenCamp.js';

const woodland=createWoodland();
const map=JSON.parse(fs.readFileSync(new URL('../public/levels/chapter/woodland.tmj',import.meta.url)));
const geometry=layoutGeometry(buildGeometry(woodland),map);

test('bridge accommodates two birds along its length with blocked water on either side',()=>{
 const clear=(x,y)=>canOccupy({x,y,w:30,h:27},geometry.solids);
 for(let y=3550;y<=3860;y+=5)for(const x of [1695,1761])assert(clear(x,y));
 for(const x of [1630,1820])assert(!clear(x,3720));
});
test('camp has a joint entrance and safe return positions on both sides',()=>{
 const door=woodland.portals.find(p=>p.target===FORGOTTEN_CAMP.id);
 const back=FORGOTTEN_CAMP.portals.find(p=>p.target===woodland.id);
 assert(door.interactive&&back.interactive);
 for(const [def,portal,solids] of [[woodland,back,geometry.solids],[FORGOTTEN_CAMP,door,buildGeometry(FORGOTTEN_CAMP).solids]]){
  for(const p of def.entries[portal.entry])assert(canOccupy({...p,w:30,h:27},solids));
 }
});
