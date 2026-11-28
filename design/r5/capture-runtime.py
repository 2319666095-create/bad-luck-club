from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path('public/review/r5');out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl']);p=b.new_page(viewport={'width':1366,'height':768});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def expose(r):
  res=r.fetch();r.fulfill(response=res,body=res.text().replace('const game=new Phaser.Game','window.ui=ui;window.input=input;const game=window.game=new Phaser.Game'))
 p.route('**/src/main.js*',expose);p.goto('http://localhost:5206');p.get_by_role('button',name='Developer Test',exact=True).click();p.get_by_role('button',name='Crooked Crossroads',exact=True).click()
 p.wait_for_function('window.game?.scene.getScenes(true)[0]?.players');p.evaluate("Object.defineProperty(window,'s',{get:()=>game.scene.getScenes(true)[0]});document.querySelector('#render-inspector')?.remove()")
 for name,x,y in [('crossroads',2870,2720),('western-woods',1800,3430),('eastern-woods',3920,2830),('northern-trail',2960,1650),('western-river',840,4240),('hazel',2110,2210),('moss',1000,1940),('camp-entrance',960,4490),('unlucky-tree',3040,900),('mushroom-pass',2800,4490)]:
  p.evaluate("([x,y])=>{s.players.forEach((v,i)=>Object.assign(v,{x:x+(i?24:-24),y,vx:0,vy:0}));s.cameraController.update(s.players,0,true)}",[x,y]);p.wait_for_timeout(400)
  p.screenshot(path=out/(name+'.jpg'),quality=94)
 print('errors',errors)
 print(p.evaluate("s.renderLayers.list().map(o=>o.name)"))
 p.set_viewport_size({'width':1366,'height':1280});p.evaluate("()=>{document.querySelector('#hud').style.display='none';s.cameraController.update=()=>{};s.cameras.main.setZoom(.22);s.cameras.main.centerOn(2880,2720)}");p.wait_for_timeout(300);p.screenshot(path=out/'overview.jpg',quality=94,clip={'x':0,'y':0,'width':1267,'height':1196})
 assert not errors,errors
 p.close()
 p=b.new_page(viewport={'width':1366,'height':768});p.route('**/src/main.js*',expose);p.goto('http://localhost:5206');p.get_by_role('button',name='Fresh Start',exact=True).click();p.wait_for_function('window.game?.scene.getScenes(true)[0]?.players');p.wait_for_timeout(700);p.screenshot(path=out/'registration.jpg',quality=94)
