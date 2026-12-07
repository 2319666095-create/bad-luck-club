"""Project the registered terrain, retaining independent materials, water and object layers."""
import numpy as np,json
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
from pathlib import Path
out=Path('public/levels/west/integration');study=Path('design/western-integration')
surface=np.load(study/'surface.npz');d=next(s for s in json.load(open('design/maps/crooked_forest_current_layout.json'))['scenes'] if s['id']=='woodland')['definition']
def smooth(t):t=np.clip(t,0,1);return t*t*(3-2*t)
def mix(a,b,v):v=v[:,:,None];return a*(1-v)+b*v
def distance(x,y,a,b):
 dx,dy=b[0]-a[0],b[1]-a[1];k=np.clip(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy),0,1)
 return np.hypot(x-a[0]-k*dx,y-a[1]-k*dy)
def coverage(x,y):
 # Cover only the western region; join to the painted pass with a winding overlap.
 west=np.maximum(x-1610,y-2360);south=np.maximum(2260-x,4060-y+35*np.sin(x/115))
 return smooth(np.minimum.reduce([x-240.,3560.-x,y-1520.,4720.-y,west,south])/185)
if __name__=='__main__':
 step=2;yy,xx=np.mgrid[:1600,:1660];x=240+xx*step;y=1520+yy*step
 z=map_coordinates(surface['height'],[(y-1520)/10,(x-240)/10],order=1)
 gy,gx=np.gradient(z,step);slope=np.hypot(gx,gy)
 openland=np.full(x.shape,-3000.);path=openland.copy()
 for cx,cy,rx,ry in d['clearings']:
  openland=np.maximum(openland,(1-np.hypot((x/80-cx)/rx,(y/80-cy)/ry))*80*min(rx,ry))
 for tr in d['trails']:
  for a,b in zip(tr['points'],tr['points'][1:]):
   dist=distance(x,y,np.array(a)*80,np.array(b)*80);openland=np.maximum(openland,40*tr['width']-dist);path=np.maximum(path,54-dist)
 # Match the existing painted Pass centerline where its northern margin crosses this terrain.
 join=np.interp(y,[3620,3730,3830,3880,3930,3980,4030,4080],[2740,2685,2703,2721,2755,2781,2791,2737])
 joinblend=smooth((y-3630)/175)*smooth((360-np.abs(x-2770))/100)
 path=path*(1-joinblend)+(69-np.abs(x-join))*joinblend
 for a,b,width in [((1840,3440),(1760,3380),62),((1920,2320),(1920,2260),60),((1040,4080),(960,4060),50),((2700,3050),(3000,2870),62),((2990,2900),(3110,2920),38),((1680,3840),(1728,3810),49)]:
  path=np.maximum(path,width-distance(x,y,a,b))
 atlas=Image.open(study/'materials.webp').convert('RGB');size=atlas.width//2
 def tex(col,row,scale):
  tile=np.asarray(atlas.crop((col*size+3,row*size+3,(col+1)*size-3,(row+1)*size-3)));n=len(tile)
  u=np.floor(x*scale+12*np.sin(y/87)+5*np.sin(x/36)).astype(int)%(2*n);v=np.floor(y*scale+18*np.sin(x/109)).astype(int)%(2*n)
  return tile[np.minimum(v,2*n-1-v),np.minimum(u,2*n-1-u)].astype('float32')
 moss=tex(1,0,1.24);earth=tex(0,1,1.11)*[1.22,1.13,1.02];woods=tex(0,0,.83)*[.71,.91,.94];slate=tex(1,1,1.15)
 irregular=15*np.sin(x/62+y/93)+9*np.cos(y/29-x/104)+(moss[:,:,1]-104)*.65
 transition=smooth((openland+irregular+80)/168)
 color=mix(woods,moss,transition);color=mix(color,earth,smooth((path+irregular*.7+5)/38))
 exposure=smooth((slope-.004)/.013);color=mix(color,slate,exposure*.95)
 light=np.clip(.99+4.4*gx-8.1*gy,.70,1.16);color*=light[:,:,None]
 # Grounding localized to landings and existing principal foot anchors.
 for cx,cy,rx,ry in [(1760,3382,167,29),(1920,2261,166,32),(2800,2833,153,31),(960,4028,108,21),(1728,3600,91,14),(1728,3834,94,16)]:
  color*=(1-.21*np.exp(-1.6*((x-cx)/rx)**2-1.5*((y-cy)/ry)**2))[:,:,None]
 # One continuous deep canopy follows the projected clearing lip; taller stands remain Y-sorted objects.
 canopy=np.asarray(Image.open(study/'deep-woodland.webp').convert('RGB'))
 ch,cw=canopy.shape[:2]
 u=(xx*.91+48*np.sin(y/482)+23*np.sin(x/137)).astype(int)%(2*cw)
 v=(yy*.88+40*np.sin(x/548)).astype(int)%(2*ch)
 crowns=canopy[np.minimum(v,2*ch-v-1),np.minimum(u,2*cw-u-1)].astype(float)
 bankdist=np.abs(y-(3720+.22*(x-1728)+9*np.sin((x-1728)/106)))
 creek=np.minimum.reduce([(x-1140)/100,(2310-x)/100,(200-bankdist)/95]).clip(0,1)
 crownmask=smooth((-openland+irregular+(crowns[:,:,1]-80)*.8+18)/80)*(1-creek)*coverage(x,y)
 layer=Image.fromarray(crowns.astype('uint8'));layer.putalpha(Image.fromarray(np.uint8(255*crownmask)));layer.save(out/'canopy.webp',quality=92)
 im=Image.fromarray(np.uint8(color.clip(0,255)));im.putalpha(Image.fromarray(np.uint8(255*coverage(x,y))));im.save(out/'regional-ground.webp',quality=92)
