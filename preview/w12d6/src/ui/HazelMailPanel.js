import {HazelMail,letters,destinations,mailIntro,mailDiscovery} from '../systems/HazelMail.js';
import {saveLocal} from '../state/LocalSave.js';
const illustration=id=>'<svg viewBox="0 0 90 60" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+({tree:'<path fill="#92734a" stroke="#59442e" stroke-width="2" d="M40 54L43 25 51 25 54 54 66 57H30z"/><path fill="#77824d" stroke="#58623d" stroke-width="2" d="M15 29Q6 16 27 11Q31 1 45 8Q62 0 68 16Q87 20 77 35Q68 47 47 39Q27 48 15 29z"/>',camp:'<path fill="#b3895c" stroke="#655038" stroke-width="2" d="M12 48L45 9 78 48Z"/><path fill="#63513c" d="M45 19L60 48H30Z"/><path stroke="#827d4a" stroke-width="3" d="M5 53H85"/>',crossing:'<path fill="#85915b" d="M0 0H90V60H0Z"/><path fill="none" stroke="#d9b47c" stroke-width="14" d="M45 65Q49 30 6 7M45 37Q63 24 88 5"/><path fill="#566643" d="M3 41l10-20 10 20zM70 54l9-23 8 23z"/>',a:'',b:'',c:''}[id]||'<path fill="#f2dfac" stroke="#937044" stroke-width="2" d="M7 12H83V51H7Z"/><path stroke="#ad8654" fill="none" stroke-width="2" d="M7 12L45 38 83 12M7 51L33 30M83 51L57 30"/>')+'</svg>';
export class HazelMailPanel{
 constructor(ui){this.ui=ui;this.model=new HazelMail(ui.state);this.root=document.createElement('aside');this.root.className='hazel-mail hidden';document.body.append(this.root);}
 get active(){return this.model.active;}
 reset(){this.model.reset();this.render();}
 join(role,owner){if(!this.model.join(role,owner)){this.ui.say('That station is occupied.');return;}this.render();if(this.model.both&&!this.model.flags.mailIntroSeen)this.ui.startDialogue(mailIntro(this.ui.state,this.model.stations.map(s=>s.owner)),owner);}
 update(frame,time){
  const m=this.model;if(!m.active)return;
  if(!this.ui.paused){
   for(const [role,s] of m.stations.entries()){if(!s)continue;const cmd=frame.players[s.owner];if(!cmd)continue;
    frame.players[s.owner]={...cmd,x:0,y:0,navX:0,navY:0,interact:false,interactHeld:false,peck:false,special:false,cardFan:false,cardCancel:false,flutter:false,dodge:false,cancel:false};
    if(cmd.cancel){if(s.ready){s.ready=false;m.feedback='';}else m.leave(s.owner);continue;}
    const axis=cmd.navY||cmd.navX||cmd.y||cmd.x||0,dir=axis>.55?1:axis<-.55?-1:0;
    if(dir&&(dir!==s.axis||time>=s.repeat)){m.select(role,dir);s.repeat=time+220;}s.axis=dir;
    if(cmd.interact){if(!s.selected)m.select(role,1);const result=m.confirm(s.owner);if(result==='correct'||result==='complete')saveLocal(this.ui.state);if(result==='complete'){const owner=s.owner;this.ui.notify('Letters Sorted: 3 / 3');this.reset();this.ui.startDialogue(mailDiscovery(this.ui.state),owner);break;}}
   }
  }
  this.render();
 }
 render(){const m=this.model;this.root.classList.toggle('hidden',!m.active||this.ui.paused);if(!m.active)return;
  const html='<header>The Mismatched Mail <span>Letters Sorted: '+m.count+' / 3</span></header><div class="mail-columns">'+m.stations.map((s,role)=>{if(!s)return '<section class="mail-station"><h3>'+(role?'Route Board':'Mail Shelf')+'</h3><p>Waiting for your partner...</p></section>';const name=s.owner?'Peb':'Pip',items=role?destinations:letters;return '<section class="mail-station '+(s.owner?'peb':'pip')+'"><h3>'+ (role?'Route Board':'Mail Shelf')+' — '+name+'</h3><div class="mail-cards">'+items.map(v=>{const done=!m.available(role).some(a=>a.id===v.id);return '<article class="mail-card '+(s.selected===v.id?'selected ':'')+(done?'sorted':'')+'"><div class="mail-art">'+illustration(v.id)+'</div><b>'+v.name+'</b><span class="mail-seal '+v.symbol.toLowerCase()+'">'+v.seal+'</span><small>'+v.symbol+' · '+(done?'✓ '+(role?'Matched':'Sorted'):'Unmatched')+'</small></article>';}).join('')+'</div><p>'+(s.ready?'✓ Ready — Waiting for partner.':'Choose with movement controls. Confirm: ['+this.ui.input.icon(s.owner,'confirm')+']')+'</p><small>['+this.ui.input.icon(s.owner,'cancel')+'] '+(s.ready?'Cancel confirmation':'Leave station')+'</small></section>';}).join('')+'</div><footer>'+ (m.feedback||(!m.both?'Waiting for your partner...':'Compare your postal symbols.'))+'</footer>';
  if(this.root.innerHTML!==html)this.root.innerHTML=html;
 }
}
