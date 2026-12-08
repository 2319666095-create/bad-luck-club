import {unpackMusic} from '../../src/audio/PackedMusic.js';
import { AMBIENCE, CUES, MUSIC } from '../../src/audio/Catalog.js';

export class AudioBed {
 constructor(asset){
  this.seed=asset;
  this.seedSource=asset?.src;
  this.voices=new Map();
  this.packed=new Map();
  this.volume=0;
  this.frame=0;
 }
 set(source,volume,fade=550){
  this.volume=volume;
  if(fade!==0&&this.source===source&&(!source||this.voices.has(source))){
   this.render();
   return;
  }
  if(source&&!this.voices.has(source)&&this.voices.size>1){
   for(const [url,voice] of this.voices)if(url!==this.source){voice.media.pause();this.voices.delete(url);}
  }
  this.source=source;
  if(source&&!this.voices.has(source)){
   this.seedSource??=source;
   const media=this.seed&&source===this.seedSource?this.seed:new Audio();
   if(source.endsWith('.blc')){
    let loaded=this.packed.get(source);
    if(!loaded){
     loaded=unpackMusic(source);
     this.packed.set(source,loaded);
     loaded.catch(()=>this.packed.delete(source));
    }
    const pending={media,level:0,from:0,to:0,loading:true};
    this.voices.set(source,pending);
    loaded.then(url=>{
     if(this.voices.get(source)!==pending)return;
     media.src=url;
     pending.loading=false;
     this.wake();
    }).catch(()=>{
     if(this.voices.get(source)===pending)this.voices.delete(source);
    });
   }else if(media.src!==source)media.src=source;
   media.loop=true;
   media.volume=0;
   if(!this.voices.has(source))this.voices.set(source,{media,level:0,from:0,to:0});
  }
  const now=performance.now();
  for(const [url,voice] of this.voices){
   voice.from=voice.level;
   voice.to=Number(url===source);
   voice.start=now;
   voice.fade=fade;
  }
  this.render(now);
 }
 render(now=performance.now()){
  cancelAnimationFrame(this.frame);
  this.frame=0;
  for(const [url,voice] of this.voices){
   const {media}=voice;
   const fraction=voice.fade?Math.max(0,Math.min(1,(now-voice.start)/voice.fade)):1;
   voice.level=voice.from+(voice.to-voice.from)*fraction;
   if(!voice.to&&fraction===1){
    media.pause();
    this.voices.delete(url);
    continue;
   }
   const tail=media.duration-media.currentTime;
   const edge=Number.isFinite(tail)?Math.min(1,.15+media.currentTime/.23,.15+tail/.4):1;
   media.volume=Math.max(0,Math.min(1,this.volume*voice.level*edge));
  }
  if(this.voices.size)this.frame=requestAnimationFrame(t=>this.render(t));
 }
 wake(){
  for(const [url,voice] of this.voices){
   if(url!==this.source||!voice.media.paused||voice.starting||voice.loading)continue;
   voice.starting=voice.media.play().catch(()=>{}).finally(()=>{voice.starting=null;});
  }
 }
 stop(){this.set(null,0,0);}
}

export class AudioDirector {
 constructor(element,preferences){
  this.music=new AudioBed(element);
  this.ambience=new AudioBed();
  this.preferences=preferences;
  this.recent=new Map();
  this.notes=new Set();
  this.buffers=new Map();
  this.effectsEpoch=0;
  this.state='menu';
 }
 configure(preferences=this.preferences,fade=550){
  this.preferences=preferences;
  const {master,music,enabled}=preferences;
  this.music.set(enabled?MUSIC[this.state]:null,master*music,fade);
  this.ambience.set(AMBIENCE[this.environment],master*.20,fade);
  if(this.effects)this.effects.gain.value=master;
  this.music.wake();
  this.ambience.wake();
 }
 setState(state,fade){
  this.state=state;
  this.environment=null;
  this.configure(this.preferences,fade);
 }
 enterScene(state,environment){
  this.state=state;this.environment=environment;this.configure();
 }
 setEnvironment(environment){
  this.environment=environment;
  this.configure();
 }
 unlock(){
  const Context=globalThis.AudioContext??globalThis.webkitAudioContext;
  if(!this.context&&Context){
   try{
    this.context=new Context();
    this.effects=this.context.createGain();
    this.effects.gain.value=this.preferences.master;
    this.effects.connect(this.context.destination);
    for(const cue of Object.values(CUES))if(cue.source)void this.loadSample(cue.source).catch(()=>{});
   }catch{}
  }
  if(this.context?.state==='suspended')void this.context.resume().catch(()=>{});
  this.music.wake();
  this.ambience.wake();
 }
 cue(id){
  const cue=Object.hasOwn(CUES,id)?CUES[id]:null,c=this.context;
  if(!cue||c?.state!=='running'||!this.effects||!this.preferences.master||this.state==='cinematic')return false;
  const now=c.currentTime;
  if(now-(this.recent.get(id)??-Infinity)<.09||this.notes.size+(cue.notes?.length??1)>9)return false;
  this.recent.set(id,now);
  if(cue.source)return this.playSample(cue,now);
  for(const [index,frequency] of cue.notes.entries()){
   const note=c.createOscillator(),gain=c.createGain(),time=now+index*cue.interval;
   note.type=cue.type;
   note.frequency.setValueAtTime(frequency,time);
   note.frequency.exponentialRampToValueAtTime(frequency*cue.bend,time+Math.min(.075,cue.decay/2));
   gain.gain.setValueAtTime(.001,time);
   gain.gain.linearRampToValueAtTime(cue.level,time+.012);
   gain.gain.exponentialRampToValueAtTime(.001,time+cue.decay-.008);
   note.connect(gain);gain.connect(this.effects);
   this.notes.add(note);
   note.onended=()=>{this.notes.delete(note);note.disconnect();gain.disconnect();};
   note.start(time);note.stop(time+cue.decay);
  }
  return true;
 }
 loadSample(source){
  if(!this.buffers.has(source)){
   const decode=fetch(source).then(result=>{
    if(!result.ok)throw new Error('Audio unavailable');
    return result.arrayBuffer();
   }).then(data=>this.context.decodeAudioData(data)).catch(error=>{
    this.buffers.delete(source);
    throw error;
   });
   this.buffers.set(source,decode);
  }
  return this.buffers.get(source);
 }
 async playSample(cue,now){
  const epoch=this.effectsEpoch;
  try{
   const buffer=await this.loadSample(cue.source);
   const c=this.context;
   if(this.effectsEpoch!==epoch||this.state==='cinematic'||!this.preferences.master||this.notes.size>=5)return false;
   if(this.state!=='audition'&&c.currentTime-now>.35)return false;
   const note=c.createBufferSource(),gain=c.createGain();
   note.buffer=buffer;
   gain.gain.value=cue.level;
   note.connect(gain);gain.connect(this.effects);
   this.notes.add(note);
   note.onended=()=>{this.notes.delete(note);note.disconnect();gain.disconnect();};
   note.start();
   return true;
  }catch{return false;}
 }
 stopEffects(){
  this.effectsEpoch++;
  for(const note of this.notes)note.stop();
  this.notes.clear();this.recent.clear();
 }
}
