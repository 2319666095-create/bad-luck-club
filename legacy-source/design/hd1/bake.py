"""Register four native paint quadrants and bake a single terrain owner.

Requires Pillow, NumPy and OpenCV. Run from any directory.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

project = Path(__file__).resolve().parents[2]
source = project / 'public/review/hd1/source'
runtime = project / 'public/levels/approved-chapter'
tile = Image.open(runtime / 'woodland-1-1.webp').convert('RGB')

# Pilot x=2240..3520, y=2160..3440 inside the (1920,1920) mosaic cell.
left, top, right, bottom = 320, 240, 1600, 1520
size, quarter = 1920, 960
guide = np.array(tile.crop((left, top, right, bottom)).resize((size, size), Image.Resampling.LANCZOS))
paint = np.empty_like(guide)

def material(image):
    """The approved palette separates burnt ochre tread, dark foliage and grass."""
    red, green, blue = image.astype('int16').transpose(2, 0, 1)
    road = (red > 196) & (red - green > 38) & (green - blue > 43)
    canopy = (red < 101) & (blue * 4 > green * 3) & (green - red > 8)
    return np.where(road, 2, np.where(canopy, 0, 1)).astype('uint8')

for row in range(2):
    for col in range(2):
        raw = Image.open(source / f'crossroads-{col}-{row}.png').convert('RGB')
        if min(raw.size) < quarter:
            raise ValueError(f'Artwork has fewer than 1.5 native samples per world unit: {raw.size}')
        paint[row*quarter:(row+1)*quarter, col*quarter:(col+1)*quarter] = np.array(
            raw.resize((quarter, quarter), Image.Resampling.LANCZOS))

original_material = material(guide)
paint_material = material(paint)
# Register material silhouettes first. The flow cannot move the final road or
# canopy mask. It only samples newly drawn paint under the fixed silhouettes.
small = 480
def labels_for_flow(labels):
    return cv2.resize(labels * 115, (small, small), interpolation=cv2.INTER_AREA)
registration = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
flow = registration.calc(labels_for_flow(original_material), labels_for_flow(paint_material), None)
flow = cv2.resize(flow, (size, size), interpolation=cv2.INTER_LINEAR) * (size / small)
flow = np.clip(flow, -64, 64)
y, x = np.mgrid[:size,:size].astype('float32')
registered = cv2.remap(paint, x+flow[:,:,0], y+flow[:,:,1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
sample_material = material(registered)

out = np.empty_like(guide)
for kind in range(3):
    target = original_material == kind
    samples = sample_material == kind
    if not np.any(samples):
        raise ValueError(f'No artwork for material {kind}')
    # Extend matching native paint to the approved silhouette instead of
    # allowing a differently placed painted edge to create a second boundary.
    _, indices = cv2.distanceTransformWithLabels((~samples).astype('uint8'),
        cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    iy, ix = np.nonzero(samples)
    lut = np.zeros((indices.max()+1, 3), dtype='uint8')
    lut[indices[iy, ix]] = registered[iy, ix]
    out[target] = lut[indices[target]]

# Align the broad lighting and palette of the separate paint passes to the
# registered guide. Fine edges and paper grain come from the native paint.
def local_mean(rgb, mask):
    pixels = cv2.resize(rgb.astype('float32') * mask[:,:,None], (240,240),
                        interpolation=cv2.INTER_AREA)
    coverage = cv2.resize(mask.astype('float32'), (240,240), interpolation=cv2.INTER_AREA)
    pixels = cv2.GaussianBlur(pixels, (0,0), 6)
    coverage = cv2.GaussianBlur(coverage, (0,0), 6)
    return cv2.resize(pixels / np.maximum(coverage[:,:,None], .0001),
                      (size,size), interpolation=cv2.INTER_LINEAR)

for kind in range(3):
    mask = original_material == kind
    correction = np.clip((local_mean(guide, mask) - local_mean(out, mask))[mask], -38, 38)
    authored = out[mask].astype('float32')
    corrected = np.clip(authored + correction, 0, 255).astype('uint8')
    # Guard against a palette correction crossing the original material edge.
    remaining = material(corrected[:,None,:])[:,0] != kind
    for fraction in (.75, .5, .25, 0):
        repaired = np.clip(authored[remaining] + correction[remaining]*fraction,0,255).astype('uint8')
        passes = material(repaired[:,None,:])[:,0] == kind
        indices = np.flatnonzero(remaining)[passes]
        corrected[indices] = repaired[passes]
        remaining[indices] = False
    out[mask] = corrected

# A minimal antialias on the material joins, not a sharpening/texture filter.
edges = cv2.morphologyEx(original_material, cv2.MORPH_GRADIENT, np.ones((3,3),'uint8')) > 0
out[edges] = cv2.GaussianBlur(out, (3,3), .60)[edges]
# Adopt the existing first/last texel at the outside boundary. Internal joins
# also match the guide within a narrow strip where the four passes meet.
outer = np.clip(np.minimum.reduce([x,y,size-1-x,size-1-y])/48, 0, 1)
join = np.clip(np.minimum(abs(x-quarter+.5), abs(y-quarter+.5))/40, 0, 1)
weight = (outer * join * join * (3-2*join))[:,:,None]
final = np.round(out*weight + guide*(1-weight)).astype('uint8')
Image.fromarray(final).save(runtime/'crossroads-hd1.webp', lossless=True, method=6)

for name, bounds in {
    'north': (0,0,1920,top), 'south': (0,bottom,1920,1920),
    'west': (0,top,left,bottom), 'east': (right,top,1920,bottom),
}.items():
    tile.crop(bounds).save(runtime/f'crossroads-base-{name}.webp',lossless=True,method=6)

for category in (0, 2):
    before = original_material == category
    after = material(final) == category
    print(f'Material {category} intersection/union:', round(np.count_nonzero(before & after)/np.count_nonzero(before | after), 4))
