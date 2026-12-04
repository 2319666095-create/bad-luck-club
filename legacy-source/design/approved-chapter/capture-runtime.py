from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path('public/review/approved-chapter');out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl']);p=b.new_page(viewport={'width':1366,'height':768});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 def expose(r):
  res=r.fetch();r.fulfill(response=res,body=res.text().replace('const game=new Phaser.Game','window.ui=ui;window.input=input;const game=window.game=new Phaser.Game'))
 p.route('**/src/main.js*',expose);p.goto('http://localhost:5206');p.get_by_role('button',name='Developer Test',exact=True).click();p.get_by_role('button',name='Crooked Crossroads',exact=True).click()
 p.wait_for_function('window.game?.scene.getScenes(true)[0]?.players');p.evaluate("Object.defineProperty(window,'s',{get:()=>game.scene.getScenes(true)[0]});document.querySelector('#render-inspector')?.remove()")
 def world(x,y): return (round(x*5760/1292),round(y*5440/1218))
 poses=[('crossroads',650,613),('western-woods',470,706),('western-crossing',359,481),('eastern-woods',930,615),('northern-trail',711,181),('eastern-stall',1143,410),('moss',152,420),('camp',248,905)]
 for name,x,y in [*( (name,*world(x,y)) for name,x,y in poses),('mushroom-pass',2800,4480),('southern-connection',2805,3890)]:
  positions={
   'crossroads': [world(515,558),world(739,635)],
   'western-woods': [world(340,678),world(488,755)],
  }.get(name, [(x-24,y),(x+24,y)])
  p.evaluate("positions=>{s.players.forEach((v,i)=>Object.assign(v,{x:positions[i][0],y:positions[i][1],vx:0,vy:0}));s.cameraController.update(s.players,0,true)}",positions)
  p.wait_for_timeout(400)
  p.screenshot(path=out/(name+'.jpg'),quality=94)
 print('errors',errors)
 print(p.evaluate("s.renderLayers.list().map(o=>o.name)"))
 p.set_viewport_size({'width':1366,'height':1280});p.evaluate("()=>{document.querySelector('#hud').style.display='none';s.cameraController.update=()=>{};s.cameras.main.setZoom(.22);s.cameras.main.centerOn(2880,2720)}");p.wait_for_timeout(300);p.screenshot(path=out/'overview.jpg',quality=94,clip={'x':0,'y':0,'width':1267,'height':1196})
 assert not errors,errors
 p.close()
 p=b.new_page(viewport={'width':1366,'height':768});p.route('**/src/main.js*',expose);p.goto('http://localhost:5206');p.get_by_role('button',name='Fresh Start',exact=True).click();p.wait_for_function('window.game?.scene.getScenes(true)[0]?.players');p.wait_for_timeout(700);p.screenshot(path=out/'registration.jpg',quality=94)
