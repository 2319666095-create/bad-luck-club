const textures = {
 'basement-background': '/levels/moss/basement/basement_original.png',
 'basement-trial-pass': '/levels/moss/basement/basement_trial_pass.png',
 'basement-records': '/levels/moss/basement/basement_records.png',
 'basement-survival-rules': '/levels/moss/basement/basement_survival_rules.png',
};

export const basementInvestigations = [
 {id:'basement-trial-pass', x:1028, y:450, w:88, h:24, label:'Trial Pass', message:'A worn pass bearing a stamped seal.'},
 {id:'basement-records', x:719, y:365, w:100, h:24, label:'Old Records', message:'A stack of bound archive records.'},
 {id:'basement-survival-rules', x:192, y:555, w:68, h:24, label:'Survival Rules', message:'A scroll listing survival rules.'},
].map(prop => ({...prop, kind:'document', solid:false}));

export function preloadBasementArt(scene) {
 if (scene.def.id !== 'moss-basement') return;
 for (const [key, url] of Object.entries(textures)) {
  if (!scene.textures.exists(key)) scene.load.image(key, url);
 }
}

export function drawBasementArt(scene, geometry) {
 const background = scene.add.image(geometry.width / 2, geometry.height / 2, 'basement-background');
 background.setScale(Math.min(geometry.width / background.width, geometry.height / background.height)).setDepth(-10000);
 const exit = scene.def.portals[0];
 scene.add.text(exit.x, exit.y + exit.h / 2, 'RETURN UPSTAIRS', {
  fontFamily:'Patrick Hand', fontSize:'17px', color:'#fff0cb', stroke:'#35291e', strokeThickness:4,
 }).setOrigin(.5, 0).setDepth(exit.y);
 for (const prop of basementInvestigations) {
  const image = scene.add.image(prop.x, prop.y, prop.id).setOrigin(.5, 1);
  image.setScale(prop.w / image.width).setDepth(prop.y);
 }
}
