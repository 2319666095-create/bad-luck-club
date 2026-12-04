// All implicit saves pass through this adapter, including pagehide and combat.
export const NORMAL_SAVE='bad-luck-club-save-v1',DEV_SAVE='bad-luck-club-dev-save-v1';
export class SaveRouting {
 constructor(storage=()=>globalThis.localStorage){this.storage=storage;this.key=NORMAL_SAVE;this.enabled=false;}
 select(mode){this.key=mode==='developer'?DEV_SAVE:NORMAL_SAVE;this.enabled=true;}
 getItem(){return this.storage()?.getItem(this.key)??null;}
 setItem(_key,value){if(this.enabled)this.storage()?.setItem(this.key,value);}
}
export const saveRouting=new SaveRouting();
