// Region boundaries use the same world coordinates as the trail network.
// The shared map follows the pair's midpoint, so splitting up does not toggle it per player.
export const CHAPTER_REGIONS = [
 {id:'registration',label:'Registration',x:2800,y:5160,color:'#b9af87'},
 {id:'pass',label:'Mushroom Pass',x:2800,y:4380,color:'#c0b17f'},
 {id:'hub',label:'Crooked Crossroads',x:2800,y:3200,color:'#a6aa70'},
 {id:'west',label:'Western Woods',x:1270,y:3410,color:'#899e77'},
 {id:'east',label:'Eastern Woods',x:4480,y:3300,color:'#88a99a'},
 {id:'north',label:'Northern Trail',x:3020,y:1060,color:'#91a1ad'}
];
export function chapterRegionAt(x,y){
 const id=x<2080?'west':x>3630?'east':y<2050?'north':y>4920?'registration':y>3870?'pass':'hub';
 return CHAPTER_REGIONS.find(region=>region.id===id);
}
