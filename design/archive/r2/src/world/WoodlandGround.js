import surfaces from './woodland-surfaces.json' with {type:'json'};

const sourceLayers = new Set(surfaces.sourceLayers);
const chunksByLayer = new Map(surfaces.groups.map(group => [group.before, group.chunks]));

export function preloadWoodlandGround(scene) {
 for (const {chunks} of surfaces.groups) {
  for (const {key} of chunks) {
   if (!scene.textures.exists(key)) {
    scene.load.image(key, '/levels/chapter/woodland-surfaces/' + key + '.webp');
   }
  }
 }
}

export function isWoodlandGroundSource(name) {
 return sourceLayers.has(name);
}

export function drawWoodlandGround(scene, before) {
 for (const {key, x, y} of chunksByLayer.get(before) ?? []) {
  const image = scene.add.image(x, y, key).setOrigin(0).setDepth(-9997);
  scene.renderLayers.track('Tiled / Woodland / Ground and paths', image);
 }
}
