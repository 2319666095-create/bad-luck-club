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

test('western boundary river stays outside navigation and no unnecessary western bridges remain',()=>{
 const river=JSON.parse(fs.readFileSync(new URL('../design/r5/river-course.json',import.meta.url)));
 for(const [x,y] of river.centerline)assert(!canOccupy({x,y,w:30,h:27},geometry.solids));
 assert(!woodland.props.some(p=>['west-bridge','camp-river-bridge'].includes(p.id)));
 assert(!map.layers.flatMap(l=>l.objects??[]).some(o=>['river','bridge','west-bridge','camp-river-bridge'].includes(o.name)));
 const doors=woodland.portals.filter(p=>['nib-entry','hazel-entry','moss-entry','camp-entry'].includes(p.id));
 for(const a of doors)for(const b of doors)if(a!==b)assert(Math.hypot(a.x-b.x,a.y-b.y)>900);
 for(const door of doors)for(const dx of [-24,24])assert(canOccupy({x:door.x+dx,y:door.y,w:30,h:27},geometry.solids),door.id);
});
test('camp has a joint entrance and safe return positions on both sides',()=>{
 const door=woodland.portals.find(p=>p.target===FORGOTTEN_CAMP.id);
 const back=FORGOTTEN_CAMP.portals.find(p=>p.target===woodland.id);
 assert(door.interactive&&back.interactive);
 for(const [def,portal,solids] of [[woodland,back,geometry.solids],[FORGOTTEN_CAMP,door,buildGeometry(FORGOTTEN_CAMP).solids]]){
  for(const p of def.entries[portal.entry])assert(canOccupy({...p,w:30,h:27},solids));
 }
});
