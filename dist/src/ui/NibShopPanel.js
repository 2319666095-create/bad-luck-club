import {CATALOG,shopState,buyReason,buyItem,questInvitation} from '../systems/NibCatalog.js';
import {saveLocal} from '../state/LocalSave.js';
export class NibShopPanel{
 constructor(ui){this.ui=ui;this.state=ui.state;this.category='All';this.owner=0;this.qty=1;this.selected=CATALOG[0];this.root=document.createElement('section');this.root.id='shop-view';this.root.className='hidden';document.querySelector('#menu .menu-card').append(this.root);}
 open(tutorial){this.tutorial=tutorial;this.feedback='';saveLocal(this.state);this.ui.show('shop');this.render();}
 close(){if(this.tutorial){shopState(this.state).tutorial='completed';saveLocal(this.state);this.ui.show(null);this.ui.startDialogue(questInvitation(this.state,m=>this.ui.notify(m),d=>this.ui.startDialogue(d,0)),0);}else this.ui.show(null);}
 render(){const root=this.root,s=this.state,shop=shopState(s),old=document.activeElement?.dataset?.key;root.replaceChildren();
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);n.textContent=text||'';parent.append(n);return n;};
 const btn=(text,key,fn,parent=root,disabled=false)=>{const b=el('button',text,parent);b.dataset.key=key;b.disabled=disabled;b.addEventListener('click',fn);return b;};
 el('h2','Nib’s Shop');el('p',`Shared wallet: ${s.luckyPennies} Lucky Pennies · Pip controls · E Confirm · Space Back`);
 const categories=el('nav','');categories.className='shop-categories';for(const cat of ['All','Recovery','Misfortune','Revival','Cards']){const b=btn(cat,cat,()=>{this.category=cat;this.selected=CATALOG.find(x=>cat==='All'||x.category===cat);this.qty=1;this.render();},categories);b.setAttribute('aria-pressed',String(cat===this.category));}
 const columns=el('div','');columns.className='shop-columns';const shelf=el('div','',columns);shelf.className='shop-shelf';for(const item of CATALOG.filter(x=>this.category==='All'||x.category===this.category)){const b=btn(`${item.icon} ${item.name} · ${item.price} LP`,item.id,()=>{this.selected=item;this.qty=1;this.render();},shelf);b.setAttribute('aria-pressed',String(item===this.selected));}
 const detail=el('div','',columns),item=this.selected;el('h3',item.icon+' '+item.name,detail);el('p',item.effect,detail);el('p',`Stock: ${shop.stock[item.id]} · Price: ${item.price} LP`,detail);
 if(!item.locked){const owners=el('nav','',detail);for(const i of [0,1]){const b=btn(i?'Peb':'Pip','owner'+i,()=>{this.owner=i;this.qty=1;this.render();},owners);b.setAttribute('aria-pressed',String(i===this.owner));}el('p',`Owned: ${s.personalItems[this.owner][item.id]??0}/${item.cap}`,detail);const quantity=el('nav','',detail);btn('−','minus',()=>{this.qty=Math.max(1,this.qty-1);this.render();},quantity,this.qty===1);el('span',String(this.qty),quantity);btn('+','plus',()=>{this.qty=Math.min(item.cap,this.qty+1);this.render();},quantity,this.qty>=item.cap);}
 const reason=buyReason(s,item,this.owner,this.qty);el('p',reason||`Total: ${item.price*this.qty} LP · After purchase: ${s.luckyPennies-item.price*this.qty} LP`,detail);
 btn('Buy','buy',()=>{if(this.busy)return;this.busy=true;const before={wallet:s.luckyPennies,stock:shop.stock[item.id],bag:{...s.personalItems[this.owner]}};const error=buyItem(s,item,this.owner,this.qty);if(!error&&!saveLocal(s)){s.luckyPennies=before.wallet;shop.stock[item.id]=before.stock;s.personalItems[this.owner]=before.bag;this.feedback='Save failed. Purchase reversed.';}else this.feedback=error||`Purchased for ${this.owner?'Peb':'Pip'}!`;this.busy=false;this.render();},detail,Boolean(reason));
 el('p',this.feedback).setAttribute('role','status');btn('Back','back',()=>this.close());
 if(this.ui.sessionMode==='developer'){const test=el('nav','');btn('Test: +20 LP','test-money',()=>{s.luckyPennies=Math.min(999,s.luckyPennies+20);saveLocal(s);this.render();},test);btn('Test: Pip 4/5, 14/15','test-pip',()=>{s.players[0].hp=4;s.players[0].combatMisfortune=14;saveLocal(s);this.render();},test);}
 ([...root.querySelectorAll('button')].find(b=>b.dataset.key===old&&!b.disabled)||root.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
 }
}
