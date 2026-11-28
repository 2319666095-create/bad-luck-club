import sys
from pathlib import Path
import json
from PIL import Image,ImageChops
import numpy as np
baseline=Path(sys.argv[1])
worlds={'woodland':(5760,5440),'forgotten-camp':(1280,1680)}
for name,(w,h) in worlds.items():
 p=Path(f'public/levels/chapter/{name}.tmj')
 before=json.loads((baseline/p).read_text());after=json.loads(p.read_text())
 allowed=lambda l:l['type']=='imagelayer' and l.get('visible') and any(v['name']=='renderer' and v['value']=='illustrated-map' for v in l.get('properties',[]))
 assert [l for l in before['layers'] if not allowed(l)] == [l for l in after['layers'] if not allowed(l)]
 assert {k:v for k,v in before.items() if k not in ('layers','nextlayerid')} == {k:v for k,v in after.items() if k not in ('layers','nextlayerid')}
 coverage=np.zeros((h,w),dtype='uint8')
 for l in (x for x in after['layers'] if allowed(x)):
  props={s['name']:s['value'] for s in l['properties']}
  ww,hh=props['worldWidth'],props['worldHeight']
  x,y=l['x'],l['y']
  image=Image.open(p.parent/l['image'])
  assert image.mode=='RGB'
  assert image.width>=ww and image.height>=hh
  coverage[y:y+hh,x:x+ww]+=1
 assert (coverage==1).all(),name
 print(f'{name}: fully covered, no overlap, all non-ground data exactly equal')
before=json.loads(Path('public/review/hd3/measurements-before.json').read_text())
after=json.loads(Path('public/review/hd3/measurements-after.json').read_text())
assert before==after
print(f'{len(before)} identical before/after in-game camera poses')
