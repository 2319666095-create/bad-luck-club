import {properties} from './MossLayout.js';
export function layoutSources(map){return new Set((map?.layers??[]).filter(l=>l.visible&&properties(l).runtimeRender!==false).flatMap(l=>l.objects??[]).filter(o=>o.visible!==false).map(o=>properties(o).sourceId).filter(Boolean));}
export function objectOwner(def,o){if(def.id==='woodland'&&o.id==='moss')return 'MossScene';if(def.mushroomEncounter&&o.id==='mushroom-barrier')return 'MushroomForestScene';return 'world';}
