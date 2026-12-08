import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import {AudioBed,AudioDirector} from '../title/src/audio.js';
import {AMBIENCE,MUSIC,musicForScene} from '../src/audio/Catalog.js';

class Media {
 constructor(){this.paused=true;this.duration=27;this.currentTime=5;this.plays=0;}
 play(){this.paused=false;this.plays++;return Promise.resolve();}
 pause(){this.paused=true;}
}
globalThis.Audio=Media;
globalThis.requestAnimationFrame=()=>1;
globalThis.cancelAnimationFrame=()=>{};

test('same asset plays once and category changes use a bounded crossfade',()=>{
 const menu=new Media();
 const bed=new AudioBed(menu);
 bed.set('forest.mp3',.4,0);
 bed.wake();
 bed.set('forest.mp3',.2);
 bed.wake();
 assert.equal(menu.plays,1);
 assert(Math.abs(menu.volume-.2)<1e-9);
 bed.set('interior.mp3',.4,100);
 bed.wake();
 const incoming=bed.voices.get('interior.mp3');
 bed.render(incoming.start+50);
 assert(Math.abs(menu.volume-.2)<1e-9);
 assert(Math.abs(incoming.media.volume-.2)<1e-9);
 bed.render(incoming.start+101);
 assert(menu.paused);
 assert.equal(bed.voices.size,1);
 bed.stop();
 assert(incoming.media.paused);
 assert.equal(bed.voices.size,0);
});

test('master volume, music toggle, category transitions and cinematics isolate playback',()=>{
 const media=new Media();
 const audio=new AudioDirector(media,{master:.5,music:.4,enabled:true});
 audio.setState('menu',0);
 assert.equal(media.volume,.2);
 audio.setState('forest');
 assert.equal(media.plays,1);
 audio.setState('combat',0);
 assert(media.paused);
 audio.setState('forest',0);
 audio.configure({master:0,music:.4,enabled:true});
 assert.equal(media.volume,0);
 audio.configure({master:.75,music:.4,enabled:false},0);
 assert(media.paused);
 audio.setState('cinematic',0);
 assert.equal(audio.cue('gate'),false);
 assert.equal(audio.ambience.voices.size,0);
 assert.match(MUSIC.boss,/music\/boss\.blc$/);
 assert.match(AMBIENCE.rain,/ambience\/rain\.mp3$/);
 assert.equal(musicForScene({id:'drizzle-hut'}),'interior');
 assert.equal(musicForScene({id:'forgotten-camp'}),'mystery');
 assert.equal(musicForScene({id:'mushroom',battle:true}),'combat');
});

test('effect bus respects master mute, coalesces repeats and cancels preview notes',()=>{
 const director=new AudioDirector(new Media(),{master:1,music:.4,enabled:false});
 let stopped=0,scheduled=0;
 const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
 director.effects={gain:{value:1}};
 director.context={state:'running',currentTime:1,
  createGain(){return {gain:param,connect(){},disconnect(){}};},
  createOscillator(){return {frequency:param,connect(){},disconnect(){},start(){scheduled++;},stop(){stopped++;}};}
 };
 assert(director.cue('gate'));
 assert(!director.cue('gate'));
 assert.equal(scheduled,3);
 director.configure({master:0,music:.4,enabled:false});
 assert.equal(director.effects.gain.value,0);
 assert(!director.cue('hit'));
 director.stopEffects();
 assert.equal(director.notes.size,0);
 assert.equal(stopped,6);
});

test('ambience stays independent of music mute and pending cue cannot outlive Stop',async()=>{
 const audio=new AudioDirector(new Media(),{master:.6,music:.4,enabled:false});
 audio.enterScene('forest','water');
 assert.equal(audio.music.voices.size,0);
 assert.equal(audio.ambience.source,AMBIENCE.water);
 audio.enterScene('interior','interior');
 assert.equal(audio.ambience.source,AMBIENCE.interior);
 audio.setState('cinematic',0);
 assert.equal(audio.ambience.voices.size,0);
 audio.setState('audition',0);
 let resolve;
 audio.loadSample=()=>new Promise(r=>{resolve=r;});
 audio.context={currentTime:2,state:'running',createBufferSource(){throw new Error('Cancelled sample played');}};
 audio.effects={};
 const pending=audio.cue('peck');
 audio.stopEffects();
 resolve({});
 assert.equal(await pending,false);
});


test('Boss music can start after the intro, persist across phases, and restart after a retry',async t=>{
 t.mock.method(globalThis,'fetch',async url=>new Response(await readFile(new URL(url))));
 const audio=new AudioDirector(new Media(),{master:1,music:.4,enabled:true});
 audio.enterScene(musicForScene({battle:true,boss:true}),null);
 assert.equal(audio.music.source,MUSIC.forest);
 audio.setState('boss',0);
 const voice=audio.music.voices.get(MUSIC.boss);
 const decoded=await audio.music.packed.get(MUSIC.boss);
 assert.match(decoded,/^blob:/);
 assert.equal(voice.media.loop,true);
 audio.setState('boss',0);
 assert.equal(audio.music.voices.get(MUSIC.boss),voice);
 assert.equal(voice.media.plays,1);
 audio.setState('forest',0);
 assert(voice.media.paused);
 audio.setState('boss',0);
 assert.notEqual(audio.music.voices.get(MUSIC.boss),voice);
});
