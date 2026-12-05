import { AMBIENCE, CUES, MUSIC } from '../../src/audio/Catalog.js';

export class AudioBed {
 constructor(asset){
  this.seed=asset;
  this.voices=new Map();
  this.volume=0;
  this.frame=0;
 }
 set(source,volume,fade=550){
  this.volume=volume;
  if(fade!==0&&this.source===source&&(!source||this.voices.has(source))){
   this.render();
   return;
  }
  this.source=source;
  if(source&&!this.voices.has(source)){
   const media=this.seed&&!this.voices.size?this.seed:new Audio();
   if(media.src!==source)media.src=source;
   media.loop=true;
   media.volume=0;
   this.voices.set(source,{media,level:0,from:0,to:0});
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
  for(const [url,{media}] of this.voices)if(url===this.source&&media.paused)media.play().catch(()=>{});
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
  this.state='menu';
 }
 configure(preferences=this.preferences,fade=550){
  this.preferences=preferences;
  const {master,music,enabled}=preferences;
  this.music.set(enabled?MUSIC[this.state]:null,master*music,fade);
  this.ambience.set(AMBIENCE[this.environment],master*.22,fade);
  if(this.effects)this.effects.gain.value=master;
  this.music.wake();
  this.ambience.wake();
 }
 setState(state,fade){
  this.state=state;
  this.environment=null;
  this.configure(this.preferences,fade);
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
  if(now-(this.recent.get(id)??-Infinity)<.09||this.notes.size+cue.notes.length>12)return false;
  this.recent.set(id,now);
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
 stopEffects(){
  for(const note of this.notes)note.stop();
  this.notes.clear();this.recent.clear();
 }
}
