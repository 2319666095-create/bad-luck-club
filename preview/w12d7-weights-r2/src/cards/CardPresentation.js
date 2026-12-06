import {CARDS,CARD_ART_URL,equipped} from './CardData.js';
import {bubblePosition} from '../ui/DialogueLayout.js';
export function attachCardPresentation(scene,system){
 const layer=document.createElement('div');layer.className='card-fans';document.body.append(layer);const fans=[0,1].map(()=>{const div=document.createElement('div');div.className='card-fan';layer.append(div);return div;});
 const g=scene.add.graphics().setDepth(7800);scene.events.once('shutdown',()=>layer.remove());
 return ()=>{const now=system.now(),camera=scene.cameras.main;
  fans.forEach((div,i)=>{const f=system.fans[i],p=system.players[i],cards=equipped(system.state,i),message=system.messages[i];div.replaceChildren();div.hidden=!f.open&&!(message?.until>now);if(div.hidden)return;
   const anchor=camera.matrix.transformPoint(p.x-camera.scrollX,p.y-65-camera.scrollY),pos=bubblePosition(anchor,{width:window.innerWidth,height:window.innerHeight},{width:180,height:130});div.style.left=pos.left+'px';div.style.top=pos.top+'px';
   if(f.open){if(!cards.length){const empty=document.createElement('span');empty.textContent='No active cards equipped';div.append(empty);}
    cards.forEach((c,index)=>{const def=CARDS[c.cardId],card=document.createElement('div'),image=document.createElement('img'),name=document.createElement('span'),cover=document.createElement('i');card.className='fan-card'+(index===f.index?' selected':'')+(c.readyAt>now?' cooling':'');card.style.transform=`rotate(${cards.length===1?0:index===0?-9:9}deg)`;image.src=CARD_ART_URL;image.alt=def.name;name.textContent=def.name;cover.className='cooldown-cover';cover.style.height=Math.max(0,Math.min(100,(c.readyAt-now)/(def.cooldown*1000)*100))+'%';card.append(image,name,cover);div.append(card);});
   }if(message?.until>now){const msg=document.createElement('small');msg.textContent=message.text;div.append(msg);}
  });
  g.clear();for(const p of system.projectiles){g.fillStyle(0xdbc3e9);g.fillCircle(p.x,p.y-12,7);g.lineStyle(3,0x9862b4,.6);g.lineBetween(p.x-p.dx*18,p.y-12-p.dy*18,p.x,p.y-12);}
  for(const c of system.clouds){g.fillStyle(c.mode==='fire'?0xed9a4b:0x9a6eb6,c.mode==='fire'?.65:.28);g.fillEllipse(c.x,c.y-8,c.radius*2,c.radius*1.2);g.lineStyle(2,c.mode==='fire'?0xffdb7c:0xceb1e3,.6);for(let n=0;n<6;n++){const a=n*1.2+now/700;g.strokeCircle(c.x+Math.sin(a)*c.radius*.65,c.y-15+Math.cos(a)*c.radius*.35,7);}if(c.wind){g.lineStyle(3,0xb4e4dc,.7);g.strokeEllipse(c.x,c.y-8,c.radius*2+15,c.radius);c.wind=Math.max(0,c.wind-.016);}}
 };
}
