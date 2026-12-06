// Positive geometry mask works in both Canvas and WebGL. Only legacy floor graphics
// receive it. All physics, actors, shadows and interaction effects remain independent.
export function outsideMossFloor(scene, world) {
 const data = scene.mossLayout?.properties;
 if (!data || !scene.make?.graphics) return graphic => graphic;
 const bounds = Object.fromEntries(data.map(p => [p.name, p.value]));
 const {scopeX:x, scopeY:y, scopeWidth:w, scopeHeight:h} = bounds;
 const shape = scene.make.graphics({add:false});
 shape.fillStyle(0xffffff);
 for (const rect of [[0,0,world.width,y],[0,y+h,world.width,world.height-y-h],
                     [0,y,x,h],[x+w,y,world.width-x-w,h]]) shape.fillRect(...rect);
 const mask = shape.createGeometryMask();
 scene.events.once('shutdown', () => { mask.destroy(); shape.destroy(); });
 return graphic => graphic.setMask(mask);
}
