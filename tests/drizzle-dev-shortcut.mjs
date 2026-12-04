import assert from 'node:assert/strict';
import {GameState} from '../dist/src/state/GameState.js';
import {DEV_SAVE,NORMAL_SAVE,saveRouting} from '../dist/src/state/SaveRouting.js';
import {startSession,TEST_DESTINATIONS} from '../dist/src/startup/StartupSession.js';
import {createWoodland} from '../dist/src/world/PlayableWorld.js';
import {buildGeometry} from '../dist/src/world/geometry.js';
import {layoutGeometry} from '../dist/src/world/MossLayout.js';
import {canOccupy,PLAYER_SIZE} from '../dist/src/systems/physics.js';
import {TransitionSystem} from '../dist/src/systems/TransitionSystem.js';

const destination=TEST_DESTINATIONS.find(d=>d[2]==='developerDrizzle');
assert.deepEqual(destination,["Drizzle's Hut & Creek - exterior",'woodland','developerDrizzle']);
const values=new Map();
const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
const started=startSession(new GameState(),'developer',{storage,destination});
assert.deepEqual(started,{scene:'woodland',entry:'developerDrizzle',mode:'developer'});
assert.equal(saveRouting.key,DEV_SAVE);
assert(values.has(DEV_SAVE));
assert(!values.has(NORMAL_SAVE),'developer shortcut must not write to the normal save');

const chestDestination=TEST_DESTINATIONS.find(d=>d[2]==='developerChestPreview');
assert.deepEqual(chestDestination,['Drizzle Hut - chest art preview','drizzle-hut','developerChestPreview']);
values.clear();
const previewStart=startSession(new GameState(),'developer',{storage,destination:chestDestination});
assert.deepEqual(previewStart,{scene:'drizzle-hut',entry:'developerChestPreview',mode:'developer'});
assert.equal(values.size,0,'art preview does not persist developer or normal save state');
assert(!values.has(NORMAL_SAVE),'art preview leaves the normal save untouched');

const world=createWoodland(),geometry=layoutGeometry(buildGeometry(world),JSON.parse((await import('node:fs')).readFileSync(new URL('../dist/levels/chapter/woodland.tmj',import.meta.url))));
const birds=world.entries.developerDrizzle.map(p=>({...p,...PLAYER_SIZE}));
assert.deepEqual(birds.map(({x,y})=>[x,y]),[[5051,1831],[5141,1831]]);
assert(birds.every(p=>canOccupy(p,geometry.solids)),'both developer arrivals should be walkable');
assert.equal(new TransitionSystem(world.portals).request('drizzle-entry',[birds[0]]),null);
assert.equal(new TransitionSystem(world.portals).request('drizzle-entry',birds).target,'drizzle-hut');
console.log('PASS Drizzle Developer Test shortcut: destination, isolated save, safe arrivals, two-player hut entry');
