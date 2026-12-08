// Battle audio is packaged as encrypted game data rather than a standalone media asset.
const keyHex='e3515dfb2125fa0989d2843dd281566ef4888a9d5143945222289f845bb659e8';
export async function unpackMusic(source){
 const response=await fetch(source);
 if(!response.ok)throw new Error('Battle audio unavailable: '+response.status);
 const bytes=new Uint8Array(await response.arrayBuffer());
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(keyHex.match(/../g),n=>parseInt(n,16)),'AES-GCM',false,['decrypt']);
 const audio=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12)},key,bytes.subarray(12));
 return URL.createObjectURL(new Blob([audio],{type:'audio/mpeg'}));
}
