import {HazelRoute,clues,edges,routeIntro,routeDiscovery} from '../systems/HazelRoute.js';
import {HazelMailPanel} from './HazelMailPanel.js';
import {saveLocal} from '../state/LocalSave.js';
const compass=['N','E','S','W'],points=[[50,0],[100,50],[50,100],[0,50]];
const tileArt=['assets/ui/hazel_route_tile_leaf.png','assets/ui/hazel_route_tile_ring.png','assets/ui/hazel_route_tile_triangle.png'];
function tile(i,r,solved=false){const route=edges(i,0).map(d=>'M'+points[d].join(' ')+' L50 50').join(' ');return '<svg viewBox="0 0 100 100" aria-label="'+edges(i,r).map(d=>compass[d]).join(' to ')+'"><g transform="rotate('+(r*90)+' 50 50)"><image href="'+tileArt[i]+'" x="0" y="0" width="100" height="100" preserveAspectRatio="none"/><path d="'+route+'" stroke="#71654d" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity=".34" fill="none"/><path d="'+route+'" stroke="'+(solved?'#fff0a0':'#dfc493')+'" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g></svg>';}
function board(r,selected,solved){return '<div class="route-map"><span class="route-north">N ↑</span><span class="route-west">W ←</span><span class="route-east">→ E</span><span class="route-south">↓ S</span><span class="route-end camp"><img src="assets/ui/hazel_route_landmark_old_camp.png" alt=""><b>Old Camp</b></span><span class="route-end home"><img src="assets/ui/hazel_route_landmark_treehouse.png" alt=""><b>Treehouse</b></span>'+[2,1,0].map(i=>'<div class="route-tile tile-'+i+(selected===i?' selected':'')+'">'+tile(i,r[i],solved)+'<b>'+clues[i].seal+' '+clues[i].symbol+'</b></div>').join('')+'</div>';}
const referenceMap=()=>'<aside class="route-reference" aria-label="The Original Route, hidden watermark"><h3>The Original Route</h3><p>Hidden Watermark</p><img class="hazel-hidden-route-map" src="assets/ui/hazel_hidden_route_map.png" width="1463" height="1075" alt="Treehouse east into Leaf, north into Ring, west through Triangle to Old Camp"></aside>';
export class HazelRoutePanel extends HazelMailPanel{
 constructor(ui){super(ui);this.model=new HazelRoute(ui.state);this.root.classList.add('hazel-route');}
 join(role,owner){const m=this.model;if(m.flags.routeCompleted){if(m.active)return;m.stations[role]={owner,selected:0,ready:false,repeat:0,axis:0};this.inspect=true;this.render();return;}if(!m.join(role,owner)){this.ui.say('That station is occupied.');return;}this.render();if(m.both&&!m.flags.routeIntroSeen)this.ui.startDialogue(routeIntro(this.ui.state,m.stations.map(s=>s.owner)),owner);}
 update(frame,time){const m=this.model;if(!m.active)return;if(!this.ui.paused){
  for(const [role,s] of m.stations.entries()){if(!s)continue;const cmd=frame.players[s.owner];if(!cmd)continue;
   frame.players[s.owner]={...cmd,x:0,y:0,navX:0,navY:0,interact:false,interactHeld:false,peck:false,special:false,cardFan:false,cardCancel:false,flutter:false,dodge:false,cancel:false};
   if(this.inspect){if(cmd.cancel||cmd.interact)this.reset();continue;}
   if(this.successAt){continue;}
   if(cmd.cancel){if(s.ready)s.ready=false;else m.leave(s.owner);continue;}
   const axis=cmd.navY||cmd.navX||cmd.y||cmd.x||0,dir=axis>.55?1:axis<-.55?-1:0;
   if(dir&&(dir!==s.axis||time>=s.repeat)){m.select(role,dir);s.repeat=time+220;}s.axis=dir;
   if(role===1&&(cmd.routeRotate||cmd.peck)){if(m.rotate(s.owner)){saveLocal(this.ui.state);m.feedback='Tile rotated clockwise.';}else if(s.ready)m.feedback='Cancel your confirmation before rotating.';}
   if(cmd.interact&&m.confirm(s.owner)==='complete'){saveLocal(this.ui.state);this.successAt=time+850;this.successOwner=s.owner;}
  }
  if(this.successAt&&time>=this.successAt){const owner=this.successOwner;this.reset();this.ui.startDialogue(routeDiscovery(this.ui.state),owner);}
 }this.render();}
 reset(){this.successAt=0;this.inspect=false;this.renderedMarkup=null;super.reset();}
 revealWatermark(){this.pendingWatermarkReveal=true;this.render();}
 setMarkup(markup){if(this.renderedMarkup===markup)return;const previous=this.root.querySelector?.('.hazel-hidden-route-map');this.root.innerHTML=markup;this.renderedMarkup=markup;const image=this.root.querySelector?.('.hazel-hidden-route-map');if(previous&&image&&!this.pendingWatermarkReveal)image.replaceWith(previous);if(this.pendingWatermarkReveal&&markup.includes('hazel-hidden-route-map')){this.pendingWatermarkReveal=false;if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)image?.animate?.([{opacity:0},{opacity:1}],{duration:800,easing:'ease-out'});}}
 render(){const m=this.model,hasWatermark=m.flags.watermarkRevealed===true;this.root.classList.toggle('hidden',!m.active||this.ui.paused);this.root.classList.toggle('has-watermark',hasWatermark);if(!m.active)return;
  if(this.inspect){const s=m.stations.find(Boolean),html='<header>The Impossible Route — reconstructed</header>'+(hasWatermark?'<div class="route-layout review-layout"><div class="route-review-board">'+board(m.rotations,null,true)+'</div>'+referenceMap()+'</div>':board(m.rotations,null,true))+'<footer>Read-only record ['+this.ui.input.icon(s.owner,'cancel')+'] Close</footer>';this.setMarkup(html);return;}
  const html='<header>The Impossible Route <span>Reconstruct the old route</span></header><div class="mail-columns">'+m.stations.map((s,role)=>{const label=role?'Route Board':'Research Desk';if(!s)return '<section class="mail-station"><h3>'+label+'</h3><p>Waiting for your partner...</p></section>';const c=clues[s.selected??0],name=s.owner?'Peb':'Pip';return '<section class="mail-station '+(s.owner?'peb':'pip')+'"><h3>'+label+' — '+name+'</h3>'+(role?board(m.rotations,s.selected,m.flags.routeCompleted):'<div class="route-clue"><div class="route-letter">✉ △</div><b>Record '+((s.selected??0)+1)+' / 3 · '+c.name+' · '+c.seal+' '+c.symbol+'</b><p>'+c.text+'</p><svg viewBox="0 0 100 100" class="route-diagram"><text x="45" y="10">N</text><text x="87" y="54">E</text><text x="45" y="97">S</text><text x="2" y="54">W</text><path d="'+c.edges.map(d=>'M'+points[d].map(v=>v*.7+15).join(' ')+' L50 50').join(' ')+'" stroke="#80654c" stroke-width="8" stroke-linecap="round" fill="none"/></svg></div>')+'<p>'+(s.ready?'✓ Ready — Waiting for partner.':'Move to browse · '+(role?'['+(s.owner?'Right Shift / X':'Q / X')+'] Rotate · ':'')+'['+this.ui.input.icon(s.owner,'confirm')+'] Confirm')+'</p><small>['+this.ui.input.icon(s.owner,'cancel')+'] '+(s.ready?'Cancel confirmation':'Leave station')+'</small></section>';}).join('')+'</div><footer>'+ (m.feedback||(!m.both?'Waiting for your partner...':'Compare the records and road edges.'))+'</footer>';
  const boardOwner=m.stations[1]?.owner,source=this.ui.input.routing.sources[boardOwner]??'';
  const key=source==='keyboard:1'?'L / Right Shift':source==='keyboard:0'?'Q / J':'X';
  // Compare authored markup, not browser-serialized SVG/HTML: serialization
  // expands self-closing SVG paths and would restart the reveal every frame.
  let visible=html.replace(/\[(?:Right Shift|Q) \/ X\] Rotate/,'['+key+'] Rotate');if(hasWatermark)visible=visible.replace('<div class="mail-columns">','<div class="route-layout"><div class="route-player-panel"><div class="mail-columns route-player-columns">').replace('</div><footer>','</div></div>'+referenceMap()+'</div><footer>');this.setMarkup(visible);
 }
}
