"""Bake replaceable ground materials along the existing V1 walkable corridors."""
from pathlib import Path
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
import json,numpy as np
root=Path('public/levels');export=json.load(open('design/maps/crooked_forest_current_layout.json'))
world=next(s for s in export['scenes'] if s['id']=='woodland')['definition']
for camp in [False,True]:
 x0,y0,w,h=(0,0,1280,1680) if camp else (240,1520,3320,3200)
 yy,xx=np.mgrid[:h//2,:w//2];x=x0+xx*2;y=y0+yy*2
 clearings=[[8,5,3,2.6]] if camp else world['clearings']
 trails=[{'points':[[8,18],[7,15],[9,12],[7,9],[8,5]],'width':3.4}] if camp else world['trails']
 clearing=np.full(x.shape,-3000.);path=clearing.copy()
 for cx,cy,rx,ry in clearings:
  clearing=np.maximum(clearing,(1-np.hypot((x/80-cx)/rx,(y/80-cy)/ry))*80*min(rx,ry))
 def corridor(a,b):
  ax,ay=np.array(a)*80;bx,by=np.array(b)*80;dx,dy=bx-ax,by-ay
  k=np.clip(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1)
  return np.hypot(x-ax-k*dx,y-ay-k*dy)
 for tr in trails:
  for a,b in zip(tr['points'],tr['points'][1:]):
   dist=corridor(a,b);clearing=np.maximum(clearing,40*tr['width']-dist);path=np.maximum(path,54-dist)
 if not camp:
  for a,b in [((23,43),(22,42)),((24,29),(24,28.2)),((13,51),(12,51)),((35,38),(40,37))]:
   d=corridor(a,b);path=np.maximum(path,55-d)
 grain=Image.open(root/'chapter/material-master.png').convert('RGB');sz=grain.width//2
 tex=[]
 for u,v in [(0,0),(1,0),(0,1)]:
  tile=np.array(grain.crop((u*sz,v*sz,(u+1)*sz,(v+1)*sz)))
  ix=(xx+(12*np.sin(yy/58)).astype(int))%(2*sz);iy=(yy+(11*np.sin(xx/81)).astype(int))%(2*sz)
  tex.append(tile[np.minimum(iy,2*sz-1-iy),np.minimum(ix,2*sz-1-ix)].astype(float))
 wiggle=14*np.sin(x/81+y/55)+7*np.sin(y/17-x/26)+(tex[1][:,:,1]-115)*.55
 def mix(a,b,t):
  t=t.clip(0,1)[:,:,None];return a*(1-t)+b*t
 color=mix(tex[0]*[.66,.78,.80],tex[1]*[.91,.91,.89],(clearing+wiggle+40)/78)
 color=mix(color,tex[2]*[1.05,1.12,1.14],(path+wiggle)/30)
 im=Image.fromarray(color.clip(0,255).astype('uint8'))
 if not camp:
  # Feather at the existing Moss and Mushroom Pass boundaries.
  edge=np.minimum.reduce([x-x0,x0+w-x,y-y0,y0+h-y,np.maximum(x-1710,y-2450),np.maximum(2380-x,3870-y)])
  im.putalpha(Image.fromarray((edge.clip(0,150)*255/150).astype('uint8')))
 im.save(root/'west'/('camp-ground.webp' if camp else 'west-ground.webp'),quality=91)
