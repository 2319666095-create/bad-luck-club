// Installed only after choosing Developer Test. Never saved to either save slot.
export function installRenderInspector(game){
 const panel=document.createElement('details');panel.id='render-inspector';
 panel.style.cssText='position:fixed;right:12px;top:12px;z-index:10000;max-height:70vh;overflow:auto;background:#f2e8ce;color:#263c32;padding:8px;border:2px solid #354b3b;font:14px sans-serif;max-width:330px';
 const heading=document.createElement('summary');heading.textContent='Render sources (developer)';panel.append(heading);
 const list=document.createElement('div');panel.append(list);document.body.append(panel);
 // Keep panel input from entering the gameplay keyboard/pointer handlers.
 for(const type of ['keydown','pointerdown','pointerup'])panel.addEventListener(type,e=>e.stopPropagation());
 let previous=null,signature='';
 const refresh=()=>{
  const registry=game.scene.getScenes(true)[0]?.renderLayers,rows=registry?.list()??[];
  const next=rows.map(r=>`${r.name}:${r.count}`).join('|');if(registry===previous&&signature===next)return;
  previous=registry;signature=next;list.replaceChildren();
  const scene=game.scene.getScenes(true)[0];
  if(scene?.geometry){
   const label=document.createElement('label'),box=document.createElement('input');
   box.type='checkbox';box.checked=Boolean(scene.collisionOverlay?.active && scene.collisionOverlay.visible);
   box.onchange=()=>{
    if(!scene.collisionOverlay?.active){
     const overlay=scene.add.graphics().setDepth(9900);
     overlay.lineStyle(2,0xffab47,.85);
     for(const body of scene.geometry.solids)overlay.strokeRect(body.x-body.w/2,body.y-body.h/2,body.w,body.h);
     overlay.lineStyle(2,0x70efff,.95);
     for(const zone of scene.def.portals)overlay.strokeRect(zone.x-zone.w/2,zone.y-zone.h/2,zone.w,zone.h);
     scene.collisionOverlay=overlay;
    }
    scene.collisionOverlay.setVisible(box.checked);
   };
   label.append(box,' Collision / portal bounds');list.append(label);
  }
  const reset=document.createElement('button');reset.textContent='Show all sources';reset.onclick=()=>{for(const r of rows)registry.set(r.name,true);signature='';refresh();};list.append(reset);
  for(const row of rows){const label=document.createElement('label');label.style.cssText='display:block;margin:7px 0';const box=document.createElement('input');box.type='checkbox';box.checked=row.enabled;box.onchange=()=>registry.set(row.name,box.checked);label.append(box,document.createTextNode(` ${row.name} (${row.count})`));list.append(label);}
 };
 game.events.on('poststep',refresh);game.events.once('destroy',()=>{game.events.off('poststep',refresh);panel.remove();});refresh();
}
