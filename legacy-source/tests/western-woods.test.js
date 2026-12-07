import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {buildGeometry} from '../src/world/geometry.js';
import {layoutGeometry} from '../src/world/MossLayout.js';
import {canOccupy} from '../src/systems/physics.js';
import {onOverview} from '../src/world/ApprovedWoodlandLayout.js';
import {FORGOTTEN_CAMP} from '../src/world/ForgottenCamp.js';

const woodland=createWoodland();
const map=JSON.parse(fs.readFileSync(new URL('../public/levels/chapter/woodland.tmj',import.meta.url)));
const geometry=layoutGeometry(buildGeometry(woodland),map);

test('western river is blocked away from the single Moss–Hazel crossing',()=>{
 const points = [[301,284],[382,401],[300,538],[170,675],[86,824],[86,890],[70,1010]];
 for(const [x,y] of points)assert(!canOccupy({...onOverview(x,y),w:30,h:27},geometry.solids),`${x},${y}`);
 for (const [x,y] of [[350,493],[368,493]]) {
  assert(!canOccupy({...onOverview(x,y),w:30,h:27},geometry.solids),`water below the deck ${x},${y}`);
 }
 const props=woodland.props.filter(p=>p.kind==='bridge');
 assert.equal(props.length,0);
 const bridges=map.layers.filter(l=>l.visible).flatMap(l=>l.objects??[]).filter(o=>/bridge/i.test(o.name));
 assert.deepEqual(bridges.map(o=>o.name),['Moss–Hazel footbridge']);
 for (const [x,y] of [[329,474],[350,478],[370,482],[392,489]]) {
  assert(canOccupy({...onOverview(x,y),w:30,h:27},geometry.solids),`bridge deck ${x},${y}`);
 }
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
