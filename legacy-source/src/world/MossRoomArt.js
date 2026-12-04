// Additional room assets share the workshop palette. All placement is render-only.
export function roomAsset(scene,frame,x,y,w,h,depth){if(!scene.textures?.exists('moss-room-ink'))return null;return scene.add.image(x,y,'moss-room-ink',frame).setOrigin(.5,.96).setDisplaySize(w,h).setDepth(depth);}
export function roomAccents(scene,attic){
 const views=[];
 roomAsset(scene,'window',640,152,136,136,158);
 roomAsset(scene,'lamp',attic?530:210,attic?208:480,70,100,attic?159:158);
 if(!attic){const g=roomAsset(scene,'bookcase',220,530,105,160,530);if(g)views.push({g,o:{x:220,y:530,w:105,h:0,visualHeight:160}});}
 else {roomAsset(scene,'boxes',1045,690,90,90,690);roomAsset(scene,'lamp',350,260,60,80,159);}
 return views;
}
