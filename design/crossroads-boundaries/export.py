from pathlib import Path
from PIL import Image
import numpy as np
import subprocess
root=Path(__file__).resolve().parents[2]
a=Image.open(root/'design/crossroads-boundaries/painted-extension.png').convert('RGBA').resize((2240,1990),Image.Resampling.LANCZOS)
# Restore accepted center, not a runtime overlay. Only authored edge pixels change.
from io import BytesIO
old=Image.open(BytesIO(subprocess.check_output(['git','show','3a9e85a:public/levels/crossroads-r4a/ground.webp'],cwd=root))).convert('RGBA')
pas=Image.open(root/'public/levels/pass/trail.webp').convert('RGBA')
arr=np.array(a).astype(float)
west=np.array(Image.open(root/'design/crossroads-boundaries/west-route-refinement.png').convert('RGBA').resize((2240,1990),Image.Resampling.LANCZOS))
arr[:1710,:800]=west[:1710,:800]
yy,xx=np.mgrid[:1710,:1550]
w=np.maximum(np.clip((240-xx)/240,0,1),np.clip((yy-1400)/260,0,1))[:,:,None]
arr[:1710,560:2110]=np.array(old)*(1-w)+arr[:1710,560:2110]*w
# At the southern ownership boundary match the unchanged Pass pixels exactly.
tail=np.array(pas.crop((0,0,1920,280))).astype(float)
w=np.clip((np.arange(280)-160)/100,0,1)[:,None,None]
arr[1710:,320:]=arr[1710:,320:]*(1-w)+tail*w
arr[:1710,2110:,3]=0
arr[1710:,:320,3]=0
out=Image.fromarray(np.uint8(np.clip(arr,0,255)))
out.save(root/'public/levels/crossroads-r4a/ground.webp',lossless=True,method=6)
out.save(root/'public/levels/crossroads-r4a/ground-source.png')
print('Exported one ground texture',out.size)
