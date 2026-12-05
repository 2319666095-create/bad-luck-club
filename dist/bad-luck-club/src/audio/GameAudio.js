// The title document owns all audio. Same-origin gameplay sessions send events
// over their existing launch/return channel and never start another music player.
export function gameAudio(action,value){
 const host=globalThis.window;
 if(host&&host.parent!==host)host.parent.postMessage({type:'blc:audio',action,value},host.location.origin);
}
