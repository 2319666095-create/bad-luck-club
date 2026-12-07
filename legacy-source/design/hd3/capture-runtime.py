from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
out=Path('public/review/hd3')
revision=sys.argv[1]
captures=[
 ('southwest-river',745,3970),
 ('camp-approach',1115,4070),
 ('crossroads',2949,3090),
 ('western-bridge',1583,2139),
 ('moss-clearing',685,1890),
 ('nib-clearing',1860,3390),
 ('eastern-workshop',4129,2725),
 ('eastern-pond',4190,3650),
 ('eastern-stall',5110,1830),
 ('northern-trail',3160,807),
 ('mushroom-pass',2800,4490),
]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1920,'height':1200},device_scale_factor=1)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 def expose(req):
  res=req.fetch();req.fulfill(response=res,body=res.text().replace('const game=new Phaser.Game','const game=window.game=new Phaser.Game'))
 p.route('**/src/main.js*',expose);p.goto('http://localhost:5206')
 p.get_by_role('button',name='Developer Test',exact=True).click()
 p.get_by_role('button',name='Crooked Crossroads',exact=True).click()
 p.wait_for_function('window.game?.scene.getScenes(true)[0]?.players')
 p.evaluate("Object.defineProperty(window,'s',{get:()=>game.scene.getScenes(true)[0]});document.querySelector('#render-inspector')?.remove()")
 measured={}
 def capture(name,x=None,y=None):
  if x is not None:
   p.evaluate("([x,y])=>{s.players.forEach((v,i)=>Object.assign(v,{x:x+(i?24:-24),y,vx:0,vy:0}));s.cameraController.update(s.players,0,true)}",[x,y])
  p.wait_for_timeout(300)
  measured[name]=p.evaluate("({scene:s.def.id,zoom:s.cameras.main.zoom,scroll:[s.cameras.main.scrollX,s.cameras.main.scrollY],positions:s.players.map(b=>[b.x,b.y]),canvas:[game.canvas.width,game.canvas.height]})")
  p.screenshot(path=out/f'{name}-{revision}.jpg',quality=95)
 for name,x,y in captures:capture(name,x,y)
 p.evaluate("s.scene.start('forgotten-camp',{entry:'trail'})")
 p.wait_for_function("s?.def?.id==='forgotten-camp'&&s.players")
 capture('forgotten-camp-shelter',645,551)
 capture('forgotten-camp-trail',628,1124)
 p.close()
 p=b.new_page(viewport={'width':1920,'height':1200})
 p.route('**/src/main.js*',expose)
 p.goto('http://localhost:5206')
 p.get_by_role('button',name='Fresh Start',exact=True).click()
 p.wait_for_function('window.game?.scene.getScenes(true)[0]?.players')
 p.evaluate("Object.defineProperty(window,'s',{get:()=>game.scene.getScenes(true)[0]})")
 capture('registration')
 print('errors:',errors)
 assert not errors
 (out/f'measurements-{revision}.json').write_text(json.dumps(measured,indent=2))
