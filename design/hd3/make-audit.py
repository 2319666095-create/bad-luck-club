"""Create the screenshot gallery and original source audit from measured poses."""
import html
import json
from pathlib import Path
import sys
from PIL import Image

baseline = Path(sys.argv[1])
out = Path('public/review/hd3')
poses = json.loads((out/'measurements-before.json').read_text())
rows = [
 ('southwest-river', '西南河道', '水纹、岸石、深林轮廓、路缘', '替换'),
 ('camp-approach', '西南营地外部入口', '草地与土路交界、林冠', '替换'),
 ('registration', 'Registration Clearing · 闭门入口', '独立地面在正常教程镜头下清晰', '通过，保留'),
 ('crossroads', 'Crooked Crossroads · 路牌与外围', '高清试点内清晰，外围旧草地、岸石和树冠发软', '替换外围，保留 HD.1'),
 ('western-bridge', 'Western Woods · Moss–Hazel 木桥', '桥下水面与岸石、桥头林缘', '替换地面，保留桥'),
 ('moss-clearing', 'Western Woods · Moss 空地', '水纹与深林块、岔路边缘', '替换'),
 ('nib-clearing', 'Western Woods · Nib 门前', '草土交界与林冠剪影', '替换'),
 ('eastern-workshop', 'Eastern Woods · Bramble 工坊', '路面与草地、旁侧树冠', '替换'),
 ('eastern-pond', 'Eastern Woods · 池塘', '池水与岸石、森林轮廓', '替换'),
 ('eastern-stall', 'Eastern Woods · 东北棚屋', '地面分叉、草地与林缘', '替换'),
 ('northern-trail', 'Northern Trail · 北门下方', '路缘、孤立岩石、深林轮廓', '替换'),
 ('mushroom-pass', 'Mushroom Pass · 主路与外围', '独立主路与前景通过，外围仍可见旧底图', '保留主路与前景，替换外围'),
 ('forgotten-camp-shelter', 'Forgotten Camp · 营地上段', '土路、林缘低对比和模糊', '替换'),
 ('forgotten-camp-trail', 'Forgotten Camp · 南段接入', '路端草地与大面积林地', '替换'),
]

old_base = 'design/approved-chapter/source/woodland.png'
size_of = lambda p: ' × '.join(map(str,Image.open(p).size))
def active_old(name):
    pose = poses[name]
    scene = pose['scene']
    path = baseline/f'public/levels/chapter/{scene}.tmj'
    data = json.loads(path.read_text())
    if scene == 'registration':
        return ['/levels/04b/clearing.webp']
    w,h = pose['canvas']
    z = pose['zoom']
    x,y = pose['scroll']
    x += (1-1/z)*w*.5
    y += (1-1/z)*h*.5
    right,bottom = x+w/z,y+h/z
    urls=[]
    for layer in data['layers']:
        props={p['name']:p['value'] for p in layer.get('properties',[])}
        if not layer.get('visible') or props.get('renderer')!='illustrated-map':
            continue
        left,top=layer['x'],layer['y']
        if x<left+props['worldWidth'] and right>left and y<top+props['worldHeight'] and bottom>top:
            urls.append('/levels/'+layer['image'].removeprefix('../'))
    return urls

audit=[]
for key,zone,findings,state in rows:
    if key=='registration':
        source='public/levels/04b/clearing.webp'
    elif key.startswith('forgotten-camp'):
        source='design/r5/source/camp.png'
    else:
        source=old_base
    dims=size_of(baseline/source)
    if key=='crossroads':
        source+=' + HD.1 原稿'
        dims+=' + 4 × (1254 × 1254)'
    if key=='mushroom-pass':
        source+=' + public/levels/pass/trail.webp'
        dims+=' + 1920 × 1680'
    audit.append({'id':key,'zone':zone,'findings':findings,'previousArt':source,
        'previousNativeDimensions':dims,'previousGroundFiles':active_old(key),'status':state,'camera':poses[key]})
(out/'audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
new_files=[{'file':str(p),'nativeDimensions':list(Image.open(p).size)} for p in sorted(Path('design/hd3/source').glob('*.png'))]
(out/'native-sources.json').write_text(json.dumps(new_files,indent=2)+'\n')

E=html.escape
head='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>第一章荒林清晰度复核 · HD.3</title>
<style>body{margin:32px auto;max-width:1500px;padding:0 20px;background:#192c28;color:#f4e9d7;font:17px/1.6 system-ui,sans-serif}
a{color:#efc68e}table{border-collapse:collapse;width:100%}td,th{padding:9px;text-align:left;border-bottom:1px solid #576b5a}
section{margin:40px 0}section div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:14px}
figure{margin:0}img{width:100%;height:auto;display:block}code{overflow-wrap:anywhere;font-size:.85em}
</style><h1>第一章室外清晰度复核 · HD.3</h1>
<p><a href="/">打开试玩</a> · <a href="audit.json">逐点审核数据</a> · <a href="native-sources.json">26 张原稿及尺寸</a></p>
<p>全组采用 1920 × 1200 游戏画布。每组前后镜头、倍率和双鸟位置一致。林地图使用 24 张 1290 × 1219 原生画稿，独立营地使用 2 张 1548 × 1016 原生画稿。闭门教程和 Mushroom Pass 主路保留独立画层。点击图片可查看原尺寸。</p>
<table><thead><tr><th>区域与取景点</th><th>清晰度结论</th><th>旧原稿与原生像素</th><th>处理</th></tr></thead><tbody>'''
body=[]
for a in audit:
    body.append(f'<tr><td><a href="#{a["id"]}">{E(a["zone"])}</a></td><td>{E(a["findings"])}</td><td><code>{E(a["previousArt"])}</code><br>{E(a["previousNativeDimensions"])}<details><summary>取景范围内的旧运行文件</summary><code>{E(", ".join(a["previousGroundFiles"]))}</code></details></td><td>{E(a["status"])}</td></tr>')
body.append('</tbody></table>')
for a in audit:
    key=a['id']
    body.append(f'<section id="{key}"><h2>{E(a["zone"])}</h2><div>')
    for phase,label in [('before','替换前'),('after','替换后')]:
        body.append(f'<figure><a href="{key}-{phase}.jpg"><img loading="lazy" src="{key}-{phase}.jpg" alt="{E(a["zone"])} {label}"></a><figcaption>{label} · {a["camera"]["zoom"]:.2f}×</figcaption></figure>')
    body.append('</div></section>')
(out/'index.html').write_text(head+'\n'.join(body)+'</html>')
