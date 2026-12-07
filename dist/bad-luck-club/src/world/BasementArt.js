const textures = {
 'basement-background': '/bad-luck-club/assets/environments/basement_approved_final.png',
 'basement-trial-pass': '/bad-luck-club/assets/environments/moss-basement/basement_trial_pass.png',
 'basement-records': '/bad-luck-club/assets/environments/moss-basement/basement_records.png',
 'basement-survival-rules': '/bad-luck-club/assets/environments/moss-basement/basement_survival_rules.png',
};

export const basementInvestigations = [
 {id:'basement-trial-pass', x:570, y:785, w:80, h:24, label:'Trial Pass', message:'You’ve already read the pass.'},
 {id:'basement-records', x:715, y:785, w:100, h:24, label:'Old Records', message:'You’ve already read the records.'},
 {id:'basement-survival-rules', x:855, y:785, w:74, h:24, label:'Survival Rules', message:'You’ve already read the rules.'},
].map(prop => ({...prop, kind:'document', dialogue:prop.id, solid:false}));

export const basementDocumentPortraits = Object.freeze(Object.fromEntries(
 basementInvestigations.map(({id,label})=>[label,textures[id]])
));

export const basementFurniture = [
 {id:'basement-worktable', x:659, y:689, w:826, h:152},
 {id:'basement-stool', x:351, y:771, w:109, h:55},
 {id:'basement-storage', x:973, y:760, w:135, h:58},
];

export function usesBasementArt(def) {
 return def.id==='moss-basement'&&!def.mossArtPreview;
}

export function preloadBasementArt(scene) {
 if (!usesBasementArt(scene.def)) return;
 for (const [key, url] of Object.entries(textures)) {
  if (!scene.textures.exists(key)) scene.load.image(key, url);
 }
}

export function drawBasementArt(scene, geometry) {
 scene.add.rectangle(0, 0, geometry.width, geometry.height, 0x15110f).setOrigin(0).setDepth(-10001);
 const background = scene.add.image(geometry.width / 2, geometry.height / 2, 'basement-background');
 background.setScale(Math.min(geometry.width / background.width, geometry.height / background.height)).setDepth(-10000);
 scene.roomArtBounds = background.getBounds();
 // Reveal the same painted pixels over birds standing behind the worktable.
 // Points trace the table, its lantern, and the stool in normalized image space.
 const foreground = scene.add.image(background.x, background.y, background.texture.key)
  .setScale(background.scaleX).setDepth(767);
 const outline = [
  [.154,.635],[.198,.592],[.359,.592],[.354,.555],[.361,.520],[.366,.502],
  [.366,.482],[.378,.471],[.388,.483],[.388,.507],[.402,.531],[.403,.591],
  [.841,.591],[.875,.635],[.875,.671],[.854,.675],[.851,.849],[.829,.853],
  [.826,.878],[.706,.873],[.700,.839],[.329,.843],[.331,.897],[.315,.916],
  [.221,.912],[.216,.863],[.180,.858],[.181,.686],[.155,.676],
 ];
 const maskShape = scene.make.graphics({add:false});
 maskShape.fillStyle(0xffffff).fillPoints(outline.map(([x,y])=>({
  x:background.x+(x-.5)*background.displayWidth,
  y:background.y+(y-.5)*background.displayHeight,
 })),true);
 const mask = maskShape.createGeometryMask();
 foreground.setMask(mask);
 scene.events.once('shutdown',()=>{foreground.clearMask(true);maskShape.destroy();});

 const exit = scene.def.portals.find(portal=>portal.id==='basement-return');
 scene.add.ellipse(exit.x,exit.y,exit.w,exit.h,0x291d12,.24)
  .setStrokeStyle(2,0xf3d58d,.65).setDepth(-900);
 scene.add.text(exit.x, exit.y + exit.h / 2 + 4, 'CLIMB UP', {
  fontFamily:'Patrick Hand', fontSize:'17px', color:'#fff0cb', stroke:'#35291e', strokeThickness:4,
 }).setOrigin(.5, 0).setDepth(-899);
 for (const prop of basementInvestigations) {
  const image = scene.add.image(prop.x, 619, prop.id).setOrigin(.5, 1);
  image.setScale(prop.w / image.width).setDepth(768);
 }
}
