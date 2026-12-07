from playwright.sync_api import sync_playwright
import numpy as np,json,time
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from pathlib import Path
out=Path('public/review/approved-chapter');report=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl']);p=browser.new_page(viewport={'width':1366,'height':768});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def expose(r):
  res=r.fetch();r.fulfill(response=res,body=res.text().replace('const game=new Phaser.Game','window.ui=ui;window.input=input;window.state=gameState;const game=window.game=new Phaser.Game'))
 p.route('**/src/main.js*',expose);p.goto('http://localhost:5206');p.get_by_role('button',name='Developer Test',exact=True).click();p.get_by_role('button',name='Crooked Crossroads',exact=True).click();p.wait_for_function('window.game?.scene.getScenes(true)[0]?.players')
 p.evaluate("""()=>{Object.defineProperty(window,'s',{get:()=>game.scene.getScenes(true)[0]});document.querySelector('#render-inspector')?.remove();s.encounter.completed=true;s.mossIntro.data.firstEncounterSeen=true;
 const original=input.poll.bind(input);window.route=[];window.steps=[0,0];window.distance=[0,0];window.lastBirds=null;
 input.poll=()=>{const frame=original();if(!window.route.length||!s?.players||s.def.id!==window.routeScene)return frame;
 s.players.forEach((bird,i)=>{if(window.lastBirds)window.distance[i]+=Math.hypot(bird.x-lastBirds[i][0],bird.y-lastBirds[i][1]);let n=window.steps[i],target=window.route[n];const offset=i?24:-24;
 while(target&&Math.hypot(target[0]+offset-bird.x,target[1]-bird.y)<5){n++;target=window.route[n];}window.steps[i]=n;if(!target)return;const dx=target[0]+offset-bird.x,dy=target[1]-bird.y,dist=Math.hypot(dx,dy);Object.assign(frame.players[i],{x:dx/Math.max(10,dist),y:dy/Math.max(10,dist)});});window.lastBirds=s.players.map(b=>[b.x,b.y]);return frame;};}
 """)
 cached={}
 def graph_for_scene():
  scene=p.evaluate('s.def.id')
  if scene in cached:return cached[scene]
  data=p.evaluate('({solids:s.worldObjects.solids(),width:s.geometry.width,height:s.geometry.height})');step=10;rows=data['height']//step;cols=data['width']//step
  yy,xx=np.mgrid[:rows,:cols]*step;free=np.ones(xx.shape,bool)
  for o in data['solids']:
   for ox in [-24,24]:free&=(np.abs(xx+ox-o['x'])>=o['w']/2+19)|(np.abs(yy-o['y'])>=o['h']/2+18)
  grid=np.arange(rows*cols).reshape(rows,cols);h=free[:,1:]&free[:,:-1];v=free[1:,:]&free[:-1,:];a=np.r_[grid[:,1:][h],grid[1:,:][v]];b=np.r_[grid[:,:-1][h],grid[:-1,:][v]];graph=coo_matrix((np.ones(len(a)*2),(np.r_[a,b],np.r_[b,a])),shape=(rows*cols,rows*cols)).tocsr()
  result=(graph,xx,yy,free,cols);cached[scene]=result;return result
 def walk(x,y,label):
  graph,xx,yy,free,cols=graph_for_scene();scene=p.evaluate('s.def.id');start=p.evaluate('s.players.reduce((r,b)=>[r[0]+b.x/2,r[1]+b.y/2],[0,0])');nearest=lambda x,y:int(np.where(free,(xx-x)**2+(yy-y)**2,np.inf).argmin());a=nearest(*start);b=nearest(x,y);dist,pred=dijkstra(graph,indices=a,return_predecessors=True);assert np.isfinite(dist[b]),(label,start,[x,y]);assert np.hypot(xx.flat[b]-x,yy.flat[b]-y)<110,(label,'target blocked')
  route=[]
  while b!=a:route.append([int(b%cols*10),int(b//cols*10)]);b=pred[b]
  route.reverse();p.evaluate('r=>{window.route=r;window.steps=[0,0];window.routeScene=s.def.id;window.distance=[0,0];window.lastBirds=s.players.map(b=>[b.x,b.y])}',route);t=time.monotonic()
  try:p.wait_for_function('window.steps.every(v=>v===window.route.length)||s.def.id!==window.routeScene',timeout=120000)
  except Exception:
   print('FAIL',label,p.evaluate('({scene:s.def.id,players:s.players.map(b=>[b.x,b.y]),steps,targets:steps.map(i=>route[i]),mode:ui.mode})'),flush=True);raise
  result=dict(label=label,scene=scene,distance=p.evaluate('window.distance'),seconds=round(time.monotonic()-t,1),region=p.locator('#map-region').inner_text());report.append(result);print(result,flush=True)
 def enter(target):
  print('interact',p.evaluate('s.players.map(b=>s.worldObjects.target(b)?.id)'),flush=True);p.keyboard.press('e',delay=100);p.wait_for_function('target=>s.def.id===target',arg=target,timeout=10000);p.wait_for_timeout(300)
 def world(x,y):return round(x*5760/1292),round(y*5440/1218)
 def route(x,y,label):walk(*world(x,y),label)
 def woodland_door(id,target):
  portal=p.evaluate("id=>s.def.portals.find(p=>p.id===id)",id)
  walk(portal['x'],portal['y'],f'Outdoor approach → {id}')
  enter(target)
 def return_outside():
  portal=p.evaluate("s.def.portals.find(p=>p.target==='woodland')")
  walk(portal['x'],portal['y'],'Interior → return door')
  enter('woodland')
 woodland_door('nib-entry','nib-shop');return_outside()
 woodland_door('camp-entry','forgotten-camp')
 walk(640,420,'Camp trail → shelter');return_outside()
 route(355,479,'Eastern bridgehead → west footbridge')
 woodland_door('moss-entry','moss-ground');return_outside()
 route(355,479,'Western bridgehead → west footbridge')
 woodland_door('hazel-entry','hazel-treehouse');return_outside()
 route(666,673,'Hazel → Crossroads')
 route(933,600,'Crossroads → Bramble workshop')
 woodland_door('drizzle-entry','drizzle-hut');return_outside()
 route(1160,671,'Upper east → outer trail')
 route(1065,746,'Upper east → treehouse clearing')
 route(934,818,'Eastern Woods → Puddle pond bank')
 route(705,180,'Eastern Woods → Northern Trail')
 route(709,124,'Northern Trail → sealed gate approach')
 route(663,674,'Northern Trail → Crossroads')
 walk(2800,4510,'Crossroads → Mushroom Pass')
 walk(2800,5040,'Mushroom Pass → Registration')
 p.wait_for_function("s?.def.id==='registration'",timeout=10000)
 p.screenshot(path=out/'registration-return.jpg',quality=94)
 assert not errors,errors
 (out/'traversal.json').write_text(json.dumps({'fixture':'Post-mushroom-victory and Moss introduction seen; actual default-speed dual-player input, no position assignment during traversal','routes':report,'errors':errors},indent=2))
 print('PASS',len(report),'actual two-player routes',flush=True)
