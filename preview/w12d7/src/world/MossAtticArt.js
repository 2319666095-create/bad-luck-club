// W1.2D.7: exact user-approved pixels, registered without stretching.
export const APPROVED_ART={"width":1402,"height":1122,"worldWidth":1280,"worldHeight":1040,"scale":0.912981455064194,"offsetX":0,"offsetY":7.817403708987172,"sourceSha256":"a04a94900103607926d51c7edf6776b355eed2d8225c05324cd5acd128be0755","sourceBytes":236102,"reconstructionMaxChannelDifference":0,"pieces":[{"name":"balance_beam","file":"balance_beam.png","bbox":[663,289,879,327],"pivot":[769,307],"kind":"dynamic","depth":307},{"name":"pan_left","file":"pan_left.png","bbox":[622,315,721,398],"pivot":[672,311],"kind":"dynamic","depth":311},{"name":"pan_right","file":"pan_right.png","bbox":[817,316,917,398],"pivot":[867,311],"kind":"dynamic","depth":311},{"name":"weight_2","file":"weight_2.png","bbox":[611,554,664,614],"pivot":[637,612],"kind":"dynamic","depth":612},{"name":"weight_3","file":"weight_3.png","bbox":[688,547,745,614],"pivot":[716,612],"kind":"dynamic","depth":612},{"name":"weight_5","file":"weight_5.png","bbox":[769,541,831,613],"pivot":[798,611],"kind":"dynamic","depth":611},{"name":"weight_6","file":"weight_6.png","bbox":[848,523,914,614],"pivot":[881,612],"kind":"dynamic","depth":612},{"name":"stabilizer","file":"stabilizer.png","bbox":[407,445,601,568],"pivot":[458,562],"kind":"dynamic","depth":562},{"name":"lift_platform","file":"lift_platform.png","bbox":[1003,354,1173,434],"pivot":[1090,431],"kind":"dynamic","depth":431},{"name":"lift_frame","file":"lift_frame.png","bbox":[960,179,1221,449],"pivot":[1090,442],"kind":"dynamic","depth":442},{"name":"desk_foreground","file":"desk_foreground.png","bbox":[123,306,411,501],"pivot":[267,494],"kind":"static","depth":494},{"name":"left_bookcase","file":"left_bookcase.png","bbox":[48,525,173,838],"pivot":[110,822],"kind":"static","depth":822},{"name":"left_collections","file":"left_collections.png","bbox":[137,529,316,878],"pivot":[227,873],"kind":"static","depth":873},{"name":"right_desk","file":"right_desk.png","bbox":[1113,480,1343,796],"pivot":[1230,791],"kind":"static","depth":791},{"name":"front_left","file":"front_left.png","bbox":[26,789,553,1025],"pivot":[285,1015],"kind":"static","depth":1015},{"name":"front_right","file":"front_right.png","bbox":[834,845,1378,1025],"pivot":[1195,1015],"kind":"static","depth":1015}]};
export const ATTIC_ART_KEY='moss-attic-user-approved-final';
export const usesAtticArt=def=>def?.id==='moss-attic'&&!def.mossArtPreview;
export const sourcePoint=(x,y)=>({x:APPROVED_ART.offsetX+x*APPROVED_ART.scale,y:APPROVED_ART.offsetY+y*APPROVED_ART.scale});
export const APPROVED_ATTIC_ANCHORS={
 beam:sourcePoint(769,307),base:sourcePoint(769,470),
 left:sourcePoint(650,510),right:sourcePoint(890,510),
 stabilizer:sourcePoint(458,603),
 weights:[sourcePoint(637,612),sourcePoint(716,612),sourcePoint(798,611),sourcePoint(881,612)],
 lift:sourcePoint(1090,401)
};
const authored=(id,kind,x,y,w,h,label,message)=>({id,kind,...sourcePoint(x,y),w:w*APPROVED_ART.scale,h:h*APPROVED_ART.scale,label,message});
export function registerApprovedAttic(def){
 // User explicitly authorized re-registration to the approved furniture, not
 // movement of the artwork. Existing scene ID, entrances and save IDs remain.
 return {...def,mossApprovedMaster:true,floorBounds:{left:45,right:1235,top:330,bottom:1030},props:[
 authored('old-maps','desk',267,457,250,80,'OLD MAPS','Faded forest routes and loose papers. Placeholder records.'),
 authored('attic-crates','crate',219,821,118,105,'STACKED CRATES','Abandoned equipment in dusty crates.'),
 authored('attic-equipment','shelf',111,706,104,223,'OLD EQUIPMENT','Bent shafts and empty tool cases.'),
 authored('attic-mechanism','gear',769,448,210,64,'BASEMENT CONTROL · PENDING','A mechanical linkage runs down toward the basement hatch. The final repair puzzle is not implemented.'),
 // Block each visible weight footprint independently; the rug remains walkable.
 ...[[637,48],[716,52],[798,56],[881,60]].map(([x,w],i)=>authored('approved-weight-'+[2,3,5,6][i],'weight',x,600,w,26)),
 authored('approved-stabilizer-base','gear',458,548,98,32),
 authored('collection-globe','desk',226,686,92,72),
 authored('collection-suitcase','crate',287,758,51,90),
 authored('collection-desk','desk',1230,715,190,156),
 authored('collection-front-trunks','crate',212,942,155,116),
 authored('collection-scroll-barrel','barrel',82,909,92,123),
 authored('collection-right-trunks','crate',1252,971,180,88),
 authored('collection-telescope-feet','desk',1295,924,85,55),
 authored('approved-lift-post-left','pillar',992,368,28,103),
 authored('approved-lift-post-right','pillar',1187,368,28,103),
 authored('approved-front-wall-left','wall',291,1008,522,24),
 authored('approved-front-wall-right','wall',1107,1008,536,24)
 ]};
}
const asset=name=>new URL('../../assets/environments/moss-attic-final/'+name,import.meta.url).href;
export function preloadMossAttic(scene){
 if(!usesAtticArt(scene.def))return;
 if(!scene.textures.exists(ATTIC_ART_KEY))scene.load.image(ATTIC_ART_KEY,asset('static-base.webp'));
 for(const p of APPROVED_ART.pieces){const key=ATTIC_ART_KEY+'-'+p.name;if(!scene.textures.exists(key))scene.load.image(key,asset(p.file));}
}
function pieceView(scene,p){
 const key=ATTIC_ART_KEY+'-'+p.name,point=sourcePoint(...p.pivot),image=scene.add.image(point.x,point.y,key);
 image.setOrigin((p.pivot[0]-p.bbox[0])/(p.bbox[2]-p.bbox[0]),(p.pivot[1]-p.bbox[1])/(p.bbox[3]-p.bbox[1])).setScale(APPROVED_ART.scale).setDepth(p.name==='lift_platform'?-650:sourcePoint(0,p.depth).y).setAlpha(1);
 scene.renderLayers.track(p.kind==='dynamic'?'Approved Attic / extracted '+p.name:'Approved Attic / fixed foreground',image);
 return image;
}
export function drawMossAttic(scene){
 if(!usesAtticArt(scene.def))return false;
 const source=scene.textures.get(ATTIC_ART_KEY).getSourceImage();
 if(source.width!==APPROVED_ART.width||source.height!==APPROVED_ART.height)throw Error('Incorrect approved master dimensions');
 const image=scene.add.image(APPROVED_ART.offsetX,APPROVED_ART.offsetY,ATTIC_ART_KEY).setOrigin(0,0).setScale(APPROVED_ART.scale).setDepth(-10000);
 scene.renderLayers.track('Approved Attic / exact static artwork',image);
 scene.approvedAtticViews=new Map();
 for(const p of APPROVED_ART.pieces)if(!p.name.startsWith('lift_'))scene.approvedAtticViews.set(p.name,pieceView(scene,p));
 return true;
}
export function drawAtticLift(scene){
 return APPROVED_ART.pieces.filter(p=>p.name.startsWith('lift_')).map(p=>({g:pieceView(scene,p),o:{...APPROVED_ATTIC_ANCHORS.lift,w:220,h:0},alphaFor:()=>1}));
}
