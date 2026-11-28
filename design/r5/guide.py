"""Spatial guide only; ImageGen produces the actual artwork from this data."""
from PIL import Image,ImageDraw
import json
from pathlib import Path
r=Path(__file__).resolve().parents[2];d=json.load(open(r/'design/r5/woodland-geometry.json'));s=.4
im=Image.new('RGB',(int(d['width']*s),int(d['height']*s)),'#243f39');g=ImageDraw.Draw(im)
for c in d['cells']:
 x,y=map(int,c.split(','));g.rectangle((x*80*s,y*80*s,(x+1)*80*s,(y+1)*80*s),fill='#858653')
for path in d['def']['visualPaths']:
 pts=[(int(x*s),int(y*s)) for x,y in path];g.line(pts,fill='#c5a270',width=int(115*s),joint='curve')
 for x,y in pts:g.ellipse((x-22,y-22,x+22,y+22),fill='#c5a270')
river=[(450,2450),(350,2900),(470,3400),(360,3850),(500,4400),(400,4900),(460,5440)]
pts=[(x*s,y*s) for x,y in river];g.line(pts,fill='#7d8270',width=int(260*s),joint='curve');g.line(pts,fill='#50868b',width=int(140*s),joint='curve')
x,y=pts[0];g.ellipse((x-50,y-45,x+50,y+45),fill='#50868b')
im.save(r/'design/r5/woodland-guide.png')
(r/'design/r5/river-course.json').write_text(json.dumps({'centerline':river,'waterWidth':140,'bankEnvelopeWidth':260,'walkableCrossings':[],'note':'Boundary water entirely west of the navigation envelope. All destinations east bank.'},indent=2))
