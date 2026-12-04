"""Build HD.3 plates from registered native paintings and a baseline checkout.
Usage: python design/hd3/bake.py /path/to/baseline [--southwest]
Dependencies: Pillow, NumPy and OpenCV.
"""
import json
from pathlib import Path
import sys
import cv2
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[2]
baseline = Path(sys.argv[1])
source = Path(__file__).resolve().parent / 'source'
output = root / 'public/levels/hd3'
output.mkdir(parents=True, exist_ok=True)
cv2.setNumThreads(2)

def baseline_ground(name, size):
    path = baseline / f'public/levels/chapter/{name}.tmj'
    map_data = json.loads(path.read_text())
    image = Image.new('RGB', size)
    for layer in map_data['layers']:
        props = {p['name']: p['value'] for p in layer.get('properties', [])}
        if not layer.get('visible') or props.get('renderer') != 'illustrated-map':
            continue
        raster = Image.open(path.parent / layer['image']).convert('RGB')
        display = (props['worldWidth'], props['worldHeight'])
        image.paste(raster.resize(display, Image.Resampling.LANCZOS), (layer['x'], layer['y']))
    return image

def materials(rgb):
    red, green, blue = rgb.astype('int16').transpose(2, 0, 1)
    water = (blue > 91) & (green > 89) & (green-red > 26) & (blue-red > 24)
    road = (red > 181) & (red-green > 34) & (green-blue > 43)
    forest = (red < 108) & (blue*4 > green*3) & (green-red > 8)
    return np.select([water,road,forest], [4,3,0], default=1).astype('uint8')

def local_mean(rgb, mask):
    h,w = mask.shape
    small = (max(1,w//6), max(1,h//6))
    pixels = cv2.resize(rgb.astype('float32') * mask[:,:,None], small, interpolation=cv2.INTER_AREA)
    density = cv2.resize(mask.astype('float32'), small, interpolation=cv2.INTER_AREA)
    smooth = cv2.GaussianBlur(pixels, (0,0), 5)
    density = cv2.GaussianBlur(density, (0,0), 5)
    return cv2.resize(smooth / np.maximum(density[:,:,None], .0001), (w,h), interpolation=cv2.INTER_LINEAR)

def repaint(key, guide_image):
    raw = Image.open(source / f'{key}.png').convert('RGB')
    w,h = guide_image.size
    if raw.width < w or raw.height < h:
        raise ValueError(f'{key}: native source {raw.size} cannot cover {w}×{h}')
    print(key, raw.size, '→', (w,h), flush=True)
    guide = np.array(guide_image)
    paint = np.array(raw.resize((w,h), Image.Resampling.LANCZOS))
    original = materials(guide)
    authored = materials(paint)
    optical = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    small = (w//3,h//3)
    def flow_input(labels):
        # Emphasize the approved road and water footprints over interior shading.
        tone = np.array([0,98,76,221,156], dtype='uint8')
        return cv2.resize(tone[labels], small, interpolation=cv2.INTER_AREA)
    shift = optical.calc(flow_input(original), flow_input(authored), None)
    shift = cv2.resize(shift, (w,h), interpolation=cv2.INTER_LINEAR) * 3
    shift = np.clip(shift, -44, 44)
    y,x = np.mgrid[:h,:w].astype('float32')
    registered = cv2.remap(paint, x+shift[:,:,0], y+shift[:,:,1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
    labels = materials(registered)
    out = guide.copy()
    changed = np.zeros((h,w),bool)
    for kind in range(5):
        use = original == kind
        match = labels == kind
        if not use.any() or np.count_nonzero(match) < 32:
            continue
        _, indices = cv2.distanceTransformWithLabels((~match).astype('uint8'), cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
        basis = np.zeros((indices.max()+1,3),'uint8')
        basis[indices[match]] = registered[match]
        out[use] = basis[indices[use]]
        changed |= use
    for kind in range(5):
        use = (original == kind) & changed
        if not use.any():
            continue
        correction = np.clip((local_mean(guide,use)-local_mean(out,use))[use],-40,40)
        pixels = out[use].astype('float32')
        selected = out[use].copy()
        active = np.ones(len(selected),bool)
        for factor in (1,.75,.5,.25):
            if not active.any():
                break
            proposed = np.clip(pixels[active]+factor*correction[active],0,255).astype('uint8')
            valid = materials(proposed[:,None,:])[:,0] == kind
            indexes = np.flatnonzero(active)[valid]
            selected[indexes] = proposed[valid]
            active[indexes] = False
        out[use] = selected
    edges = cv2.morphologyEx(original,cv2.MORPH_GRADIENT,np.ones((3,3),'uint8')) > 0
    out[edges] = cv2.GaussianBlur(out,(3,3),.6)[edges]
    return out, guide, x, y

hd1 = (2240,2160,3520,3440)
pass_image = Image.open(root/'public/levels/pass/trail.webp').convert('RGBA')
pass_alpha = np.array(pass_image.getchannel('A'),dtype='float32')
pass_alpha *= np.clip((np.arange(pass_image.height)[:,None]-250)/140,0,1)
pass_image.putalpha(Image.fromarray(pass_alpha.astype('uint8')))

def subtract(box, protected):
    x,y,r,b = box
    l,t,u,v = protected
    l,t,u,v = max(x,l),max(y,t),min(r,u),min(b,v)
    if l>=u or t>=v:
        return [box]
    return [part for part in ((x,y,r,t),(x,v,r,b),(x,t,l,v),(u,t,r,v))
            if part[0]<part[2] and part[1]<part[3]]

def paint_atlas(base, boxes, woodland):
    atlas = np.array(base)
    reference = atlas.copy()
    for key, (x0,y0,r,b) in boxes:
        painted, guide, x, y = repaint(key,base.crop((x0,y0,r,b)))
        fade = np.ones(x.shape,'float32')
        if woodland:
            dx = np.maximum.reduce([hd1[0]-x-x0,x+x0-hd1[2]+1,np.zeros_like(x)])
            dy = np.maximum.reduce([hd1[1]-y-y0,y+y0-hd1[3]+1,np.zeros_like(y)])
            fade = np.clip(np.hypot(dx,dy)/34,0,1)
        fade = (fade*fade*(3-2*fade))[:,:,None]
        atlas[y0:b,x0:r] = np.round(painted*fade+guide*(1-fade)).astype('uint8')

    # Join neighboring native paint while keeping the approved material masks.
    # Mirror opposite texels in a short transition. At a road/forest crossing
    # only mix like materials so no stripe can move a road or water boundary.
    def stitch(a, g, divisions):
        radius = 49
        t = np.linspace(.5,0,radius,dtype='float32')
        w = (t*t*(3-2*t))[None,:,None]
        for seam in divisions:
            left = a[:,seam-radius:seam][:,::-1]
            right = a[:,seam:seam+radius]
            original_left = g[:,seam-radius:seam][:,::-1]
            original_right = g[:,seam:seam+radius]
            compatible = (materials(original_left)==materials(original_right))[:,:,None]
            local = w * compatible
            delta = (right.astype('float32')-left) * local
            left[:] = np.round(left+delta).astype('uint8')
            right[:] = np.round(right-delta).astype('uint8')
    if len(boxes) > 4:
        stitch(atlas,reference,range(1152,5760,1152))
    if len(boxes)>4 or not woodland:
        stride = 1088 if woodland else 840
        stitch(atlas.transpose(1,0,2),reference.transpose(1,0,2),range(stride,atlas.shape[0],stride))

    result = Image.fromarray(atlas)
    if woodland:
        matte = Image.new('L',base.size)
        matte.paste(pass_image.getchannel('A'),(1840,3760))
        result.paste(base,(0,0),matte.point(lambda a:255 if a>=250 else a))
    return result

def save_atlas(atlas, boxes, woodland):
    regions = []
    for key,box in boxes:
        for i,(l,t,u,v) in enumerate(subtract(box,hd1) if woodland else [box]):
            filename = f'hd3-{key}-{i}'
            atlas.crop((l,t,u,v)).save(output/f'{filename}.webp',lossless=True,method=5)
            regions.append({'key':filename,'x':l,'y':t,'width':u-l,'height':v-t})
    return regions

world = baseline_ground('woodland',(5760,5440))
southwest_only = '--southwest' in sys.argv
sample_only = '--sample' in sys.argv
boxes = []
for row in range(5):
    for col in range(5):
        key = f'w-{col}-{row}'
        if sample_only and key != 'w-0-3':
            continue
        if key == 'w-2-2' or southwest_only and key not in ('w-0-3','w-1-3','w-0-4','w-1-4'):
            continue
        boxes.append((key,(col*1152,row*1088,(col+1)*1152,(row+1)*1088)))
plates = save_atlas(paint_atlas(world,boxes,True),boxes,True)
if not southwest_only and not sample_only:
    camp = baseline_ground('forgotten-camp',(1280,1680))
    boxes = [(f'camp-{row}',(0,row*840,1280,(row+1)*840)) for row in range(2)]
    camps = save_atlas(paint_atlas(camp,boxes,False),boxes,False)
    (output/'layout.json').write_text(json.dumps({'woodland':plates,'forgotten-camp':camps},indent=2)+'\n')
