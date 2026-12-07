import {preloadElevatorRepairArt} from '../world/MossGroundArt.js';

// Render-only atlas registration. Frames use source pixel coordinates, never physics bodies.
export const CHARACTER_ATLAS='/bad-luck-club/assets/characters/canonical-atlas.png';
export const ENVIRONMENT_ATLAS='/bad-luck-club/assets/environments/forest-atlas.png';
export const CHARACTER_FRAMES={pip:[0,0,512,512],peb:[512,0,512,512],moss:[1024,0,512,512],pipBack:[0,512,512,512],pebBack:[512,512,512,512],mossPortrait:[1024,512,512,512]};
export const ENVIRONMENT_FRAMES={crooked:[0,0,510,505],tall:[550,0,450,505],branching:[1025,0,511,505],sapling:[40,520,420,500],burrow:[460,530,565,475],shrub:[1025,690,511,320]};

export const WALK_FRAMES={};
for(const [row,name] of ['pip','peb'].entries())for(let c=0;c<4;c++){const nameFrame=name+(c>=2?'Back':'')+(c%2),x=c*384,y=row*512;WALK_FRAMES[nameFrame]=[x,y,384,424];WALK_FRAMES[nameFrame+'Left']=[x,y+400,192,112];WALK_FRAMES[nameFrame+'Right']=[x+192,y+400,192,112];}
export const WORKSHOP_FRAMES={bench:[0,0,512,512],shelf:[512,0,512,512],chair:[1024,0,512,512],lift:[0,512,512,512],motor:[512,512,512,512],cart:[1024,512,512,512]};

export const LANDMARK_FRAMES=Object.fromEntries(['treehouse','shop','workshop','shelter','gate','ruin'].map((n,i)=>[n,[(i%3)*512+4,Math.floor(i/3)*512+4,504,504]]));
export const ROOM_FRAMES=Object.fromEntries(['bookcase','tea','scale','boxes','window','lamp'].map((n,i)=>[n,[(i%3)*512+4,Math.floor(i/3)*512+4,504,504]]));
export function preloadArt(scene){
 preloadElevatorRepairArt(scene);
 if(scene.def?.objects?.some(o=>o.type==='quest-coin')&&!scene.textures.exists('nib-coin-source'))scene.load.image('nib-coin-source','/bad-luck-club/nib_antique_clover_coin.png');
 for(const state of ['wilted','watering','restored'])if(!scene.textures.exists(`flower-${state}`))scene.load.image(`flower-${state}`,`/bad-luck-club/assets/props/flowers/flower_${state}.png`);
 if(!scene.textures.exists('nib-full-source'))scene.load.image('nib-full-source','/bad-luck-club/assets/characters/Nib/Nib_FullBody.png');
 if(!scene.textures.exists('hazel-full-source'))scene.load.image('hazel-full-source','/bad-luck-club/assets/characters/Hazel/Hazel_FullBody.png');
 if(!scene.textures.exists('drizzle-full-source'))scene.load.image('drizzle-full-source','/bad-luck-club/assets/characters/Drizzle/drizzle_fullbody.png');
 if(scene.def?.id==='woodland'&&!scene.textures.exists('drizzle-hut-exterior'))scene.load.image('drizzle-hut-exterior','/bad-luck-club/assets/environments/drizzle_hut_exterior.png');
 if(scene.def?.id==='woodland'&&!scene.textures.exists('drizzle-hut-creek'))scene.load.image('drizzle-hut-creek','/bad-luck-club/assets/environments/drizzle_hut_creek.png');
 if(!scene.textures.exists('forest-landmarks'))scene.load.image('forest-landmarks','/bad-luck-club/assets/environments/forest-landmarks.png');
 if(!scene.textures.exists('moss-room-ink'))scene.load.image('moss-room-ink','/bad-luck-club/assets/props/moss-room-atlas.png');
 if(!scene.textures.exists('bird-walk'))scene.load.image('bird-walk','/bad-luck-club/assets/characters/walk-atlas.png');
 if(!scene.textures.exists('workshop-ink'))scene.load.image('workshop-ink','/bad-luck-club/assets/props/workshop-atlas.png');
 if(!scene.textures.exists('characters-ink'))scene.load.image('characters-ink',CHARACTER_ATLAS);
 if(!scene.textures.exists('forest-ink'))scene.load.image('forest-ink',ENVIRONMENT_ATLAS);
 if(!scene.textures.exists('moss-patch'))scene.load.svg('moss-patch','/bad-luck-club/assets/environments/moss-patch.svg');
}
export function registerArt(scene){
 if(scene.textures.exists('nib-coin-source')&&!scene.textures.exists('nib-coin-world')){
  const source=scene.textures.get('nib-coin-source').getSourceImage();
  // Prefilter for the small pickup sprite while retaining the full transparent canvas.
  const texture=scene.textures.createCanvas('nib-coin-world',64,61);
  const ctx=texture.getContext();
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(source,0,0,64,61);
  texture.refresh();
 }
 // Keep the approved PNG untouched, but prefilter one game-resolution texture.
 // Rendering the 1024px source directly at 88-112 world units minified fine ink
 // detail too aggressively. A single high-quality 512px reduction matches the
 // character-frame density used for Pip and Peb and avoids repeated resizing.
 if(scene.textures.exists('drizzle-full-source')&&!scene.textures.exists('drizzle-world')){
  const source=scene.textures.get('drizzle-full-source').getSourceImage();
  const scale=Math.min(1,512/Math.max(source.width,source.height));
  const width=Math.max(1,Math.round(source.width*scale)),height=Math.max(1,Math.round(source.height*scale));
  const texture=scene.textures.createCanvas('drizzle-world',width,height),ctx=texture.getContext();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(source,0,0,width,height);
  texture.refresh();texture.setFilter(0);
 }
 if(scene.textures.exists('hazel-full-source')&&!scene.textures.exists('hazel-world')){
  const source=scene.textures.get('hazel-full-source').getSourceImage();
  const texture=scene.textures.createCanvas('hazel-world',362,483),ctx=texture.getContext();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(source,0,0,362,483);
  texture.refresh();texture.setFilter(0);
 }
 // Pre-filter the approved RGBA image to a game-sized texture to avoid
 // undersampling its fine ink lines at the camera's normal zoom.
 // The source PNG and its aspect ratio remain untouched.
 if(scene.textures.exists('nib-full-source')&&!scene.textures.exists('nib-world')){
  const source=scene.textures.get('nib-full-source').getSourceImage();
  const texture=scene.textures.createCanvas('nib-world',362,483),ctx=texture.getContext();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(source,0,0,362,483);
  texture.refresh();texture.setFilter(0);
 }
 for(const [key,frames] of [['characters-ink',CHARACTER_FRAMES],['forest-ink',ENVIRONMENT_FRAMES],['bird-walk',WALK_FRAMES],['workshop-ink',WORKSHOP_FRAMES],['moss-room-ink',ROOM_FRAMES],['forest-landmarks',LANDMARK_FRAMES]]){
  if(!scene.textures.exists(key))continue;const texture=scene.textures.get(key);
  for(const [name,[x,y,w,h]] of Object.entries(frames))if(!texture.has(name))texture.add(name,0,x,y,w,h);
 }
}
export function illustratedBird(scene,index,back=false){return scene.textures?.exists('characters-ink')?{key:'characters-ink',frame:(index?'peb':'pip')+(back?'Back':''),size:108}:null;}
export function forestAsset(scene,frame,x,y,width,height,depth){
 if(!scene.textures?.exists('forest-ink'))return null;
 return scene.add.image(x,y,'forest-ink',frame).setOrigin(.5,1).setDisplaySize(width,height).setDepth(depth);
}

export function workshopAsset(scene,frame,p,width,height){if(!scene.textures?.exists('workshop-ink'))return null;return scene.add.image(p.x,p.y+p.h/2,'workshop-ink',frame).setOrigin(.5,.96).setDisplaySize(width,height).setDepth(p.y+p.h/2);}
