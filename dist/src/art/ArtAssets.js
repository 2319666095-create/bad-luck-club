// Render-only atlas registration. Frames use source pixel coordinates, never physics bodies.
export const CHARACTER_ATLAS='/assets/characters/canonical-atlas.png';
export const ENVIRONMENT_ATLAS='/assets/environments/forest-atlas.png';
export const CHARACTER_FRAMES={pip:[0,0,512,512],peb:[512,0,512,512],moss:[1024,0,512,512],pipBack:[0,512,512,512],pebBack:[512,512,512,512],mossPortrait:[1024,512,512,512]};
export const ENVIRONMENT_FRAMES={crooked:[0,0,510,505],tall:[550,0,450,505],branching:[1025,0,511,505],sapling:[40,520,420,500],burrow:[460,530,565,475],shrub:[1025,690,511,320]};

export const WALK_FRAMES={};
for(const [row,name] of ['pip','peb'].entries())for(let c=0;c<4;c++){const nameFrame=name+(c>=2?'Back':'')+(c%2),x=c*384,y=row*512;WALK_FRAMES[nameFrame]=[x,y,384,424];WALK_FRAMES[nameFrame+'Left']=[x,y+400,192,112];WALK_FRAMES[nameFrame+'Right']=[x+192,y+400,192,112];}
export const WORKSHOP_FRAMES={bench:[0,0,512,512],shelf:[512,0,512,512],chair:[1024,0,512,512],lift:[0,512,512,512],motor:[512,512,512,512],cart:[1024,512,512,512]};

export const LANDMARK_FRAMES=Object.fromEntries(['treehouse','shop','workshop','shelter','gate','ruin'].map((n,i)=>[n,[(i%3)*512+4,Math.floor(i/3)*512+4,504,504]]));
export const ROOM_FRAMES=Object.fromEntries(['bookcase','tea','scale','boxes','window','lamp'].map((n,i)=>[n,[(i%3)*512+4,Math.floor(i/3)*512+4,504,504]]));
export function preloadArt(scene){
 if(!scene.textures.exists('nib-reference'))scene.load.image('nib-reference','/assets/portraits/nib-reference.png');
 if(!scene.textures.exists('forest-landmarks'))scene.load.image('forest-landmarks','/assets/environments/forest-landmarks.png');
 if(!scene.textures.exists('moss-room-ink'))scene.load.image('moss-room-ink','/assets/props/moss-room-atlas.png');
 if(!scene.textures.exists('bird-walk'))scene.load.image('bird-walk','/assets/characters/walk-atlas.png');
 if(!scene.textures.exists('workshop-ink'))scene.load.image('workshop-ink','/assets/props/workshop-atlas.png');
 if(!scene.textures.exists('characters-ink'))scene.load.image('characters-ink',CHARACTER_ATLAS);
 if(!scene.textures.exists('forest-ink'))scene.load.image('forest-ink',ENVIRONMENT_ATLAS);
 if(!scene.textures.exists('moss-patch'))scene.load.svg('moss-patch','/assets/environments/moss-patch.svg');
}
export function registerArt(scene){
 if(scene.textures.exists('nib-reference')&&!scene.textures.exists('nib-world')){
  const image=scene.textures.get('nib-reference').getSourceImage(),texture=scene.textures.createCanvas('nib-world',130,230),ctx=texture.getContext();
  ctx.translate(-785,-520);
  ctx.clip(new Path2D('M 790 578 L 804 565 L 815 536 L 824 529 L 833 547 L 851 527 L 865 527 L 866 550 L 860 573 L 875 586 L 870 606 L 865 618 L 877 631 L 891 620 L 905 609 L 916 624 L 912 663 L 904 696 L 890 718 L 871 719 L 856 713 L 850 730 L 850 744 L 817 744 L 810 737 L 814 723 L 803 712 L 796 691 L 797 665 L 803 638 L 815 620 L 801 610 L 792 600 Z'));
  ctx.drawImage(image,0,0);ctx.setTransform(1,0,0,1,0,0);texture.refresh();
 }
 if(scene.textures.exists('nib-reference')&&!scene.textures.exists('nib-original')){
  const image=scene.textures.get('nib-reference').getSourceImage();
  const texture=scene.textures.createCanvas('nib-original',505,735),ctx=texture.getContext();
  ctx.translate(-140,-37);
  // Clip only the surrounding sheet; all illustration pixels come from the approved original.
  ctx.clip(new Path2D('M 284 61 L 301 58 L 373 92 L 403 86 L 398 43 L 417 44 L 460 80 L 483 92 L 508 94 L 528 106 L 532 144 L 548 158 L 555 188 L 576 194 L 568 209 L 581 225 L 571 250 L 549 278 L 580 272 L 589 247 L 585 213 L 588 191 L 606 186 L 626 193 L 637 210 L 632 232 L 642 242 L 637 269 L 619 288 L 600 321 L 584 349 L 584 430 L 607 449 L 628 466 L 630 533 L 625 573 L 609 603 L 594 599 L 579 626 L 561 678 L 526 700 L 514 717 L 548 723 L 556 741 L 547 751 L 476 751 L 451 733 L 442 700 L 398 696 L 385 722 L 389 746 L 375 765 L 340 766 L 320 758 L 316 734 L 300 714 L 246 725 L 193 717 L 168 689 L 148 646 L 148 594 L 167 546 L 178 510 L 160 469 L 155 405 L 163 359 L 184 315 L 217 278 L 254 254 L 295 247 L 337 245 L 347 226 L 331 203 L 319 171 L 308 144 Z'));
  ctx.drawImage(image,0,0);ctx.setTransform(1,0,0,1,0,0);texture.refresh();
  globalThis.nibOriginalPortrait=texture.getSourceImage().toDataURL();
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
