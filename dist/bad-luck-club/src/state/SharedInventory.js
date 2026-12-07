import { ITEMS } from '../data/items.js';
export class SharedInventory {
 constructor(){this.counts={};}
 has(id,count=1){return (this.counts[id]??0)>=count;}
 add(id,count=1){if(!ITEMS[id]||!Number.isInteger(count)||count<1||(ITEMS[id].unique&&(this.has(id)||count!==1)))return false;this.counts[id]=(this.counts[id]??0)+count;return true;}
 addUnique(id){if(this.has(id))return false;return this.add(id);}
 consume(id,count=1){if(ITEMS[id]?.protected)return false;if(!Number.isInteger(count)||count<1||!this.has(id,count))return false;this.counts[id]-=count;return true;}
 entries(){return Object.entries(this.counts).filter(([,count])=>count>0).map(([id,count])=>({id,count,...ITEMS[id]}));}
}
