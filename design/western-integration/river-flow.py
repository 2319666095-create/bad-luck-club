"""Move painted highlights inside the channel, keeping both rocky banks stationary."""
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
import numpy as np
from pathlib import Path
assets=Path('public/levels/west/integration')
src=Image.open(assets/'channel.webp').convert('RGBA').resize((960,307),Image.Resampling.LANCZOS)
a=np.asarray(src).astype(float);r,g,b,alpha=a.transpose(2,0,1)
water=gaussian_filter(((b>r+3)&(g>r+6)&(alpha>220)).astype(float),1.4)
y,x=np.indices(r.shape);sheet=Image.new('RGBA',(2880,614))
for i in range(6):
 phase=x*.09+y*.11-i*np.pi/3
 uv=[y-water*np.sin(phase)*1.7,x-water*np.sin(phase)*2.7]
 frame=np.stack([map_coordinates(channel,uv,order=1,mode='nearest') for channel in (r,g,b,alpha)],axis=-1)
 sheet.paste(Image.fromarray(frame.astype('uint8')),(i%3*960,i//3*307))
sheet.save(assets/'river-flow.webp',quality=90)
