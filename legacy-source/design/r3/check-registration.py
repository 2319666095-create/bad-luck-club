from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
out=Path('/tmp/r3-play')
out.mkdir(exist_ok=True)
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:5197'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl']);p=b.new_page(viewport={'width':1920,'height':1080})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def expose(r):
  res=r.fetch();r.fulfill(response=res,body=res.text().replace('const game=new Phaser.Game','const game=window.game=new Phaser.Game'))
 p.route('**/src/main.js*',expose);p.goto(url);p.get_by_role('button',name='Fresh Start',exact=True).click()
 p.evaluate("async()=>{window.rt=await import('/src/runtime.js');Object.defineProperty(window,'s',{get:()=>game.scene.getScenes(true)[0]})}")
 p.wait_for_function('window.s?.tutorial?.data.introSeen',timeout=20000)
 def lines():
  for _ in range(10):
   if not p.evaluate("rt.ui.dialogue.active"):return
   p.keyboard.press('e',delay=80);p.wait_for_timeout(230)
  raise Exception('Dialogue failed')
 def walk(i,key,axis,pos):
  gt=key in ['s','d','ArrowRight','ArrowDown']
  p.keyboard.down(key)
  try:p.wait_for_function(f's.players[{i}].{axis} {">" if gt else "<"} {pos}',timeout=9000)
  except Exception:
   print('stuck',key,pos,p.evaluate('s.players.map(({x,y})=>[x,y])'),flush=True);raise
  finally:p.keyboard.up(key)
 lines();p.screenshot(path=out/'arrival.png')
 walk(0,'a','x',391);walk(0,'w','y',771);walk(1,'ArrowUp','y',718)
 p.keyboard.press('e',delay=80);p.wait_for_timeout(150);lines();assert p.evaluate('s.tutorial.data.noticeRead')
 walk(0,'d','x',523);walk(0,'w','y',578);walk(1,'ArrowUp','y',590);p.wait_for_timeout(450);p.screenshot(path=out/'approach.png')
 p.screenshot(path=out/'gameplay.jpg',quality=95)
 # Camera-only capture; gameplay positions, progress and display objects stay live.
 review=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/r3-before');review.mkdir(exist_ok=True,parents=True)
 for name,w,h,zoom,x,y in [('comparison',1920,1080,1920/1120,560,492),('left-edge',1250,760,2.8,289,652),('right-edge',1250,760,2.8,850,550)]:
  p.set_viewport_size({'width':w,'height':h})
  p.evaluate('([z,x,y])=>{s.cameraController.update=()=>s.cameras.main.setZoom(z).centerOn(x,y);s.cameraController.update()}',[zoom,x,y])
  p.wait_for_timeout(250);p.screenshot(path=review/(name+'.jpg'),quality=93)
 p.evaluate('delete s.cameraController.update');p.set_viewport_size({'width':1920,'height':1080})
 walk(0,'w','y',472);walk(0,'a','x',354)
 walk(1,'ArrowUp','y',472);walk(1,'ArrowRight','x',766)
 p.wait_for_timeout(300);p.screenshot(path=out/'closed-gate.png')
 p.keyboard.down('e');p.keyboard.down('Enter');p.wait_for_function('s.tutorial.open',timeout=12000)
 p.keyboard.up('e');p.keyboard.up('Enter');lines()
 walk(0,'d','x',515);walk(1,'ArrowLeft','x',606)
 p.screenshot(path=out/'open-gate.png')
 walk(0,'w','y',225);walk(1,'ArrowUp','y',251)
 p.wait_for_function("window.s?.def?.id==='woodland'",timeout=10000)
 print('Fresh Start, introduction, both birds walked, inspected booth, independent holds, gate opened, both entered forest.',errors);assert not errors
