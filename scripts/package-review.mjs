import {mkdirSync,copyFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
mkdirSync('dist/phase2e1',{recursive:true});copyFileSync('dist/index.html','dist/phase2e1/index.html');mkdirSync('dist/visual-pass-01a',{recursive:true});copyFileSync('dist/index.html','dist/visual-pass-01a/index.html');mkdirSync('dist/source',{recursive:true});
execFileSync('python3',['-c',`from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
with ZipFile('dist/source/bad-luck-club-phase2e1.zip','w',ZIP_DEFLATED) as z:
 for folder in ['src','tests','scripts','public','docs','design']:
  for p in Path(folder).rglob('*'):
   if p.is_file() and p.suffix in ['.js','.mjs','.json','.html','.css','.svg','.md','.ttf','.txt','.png','.webp','.csv','.tmj','.tsj']:
    z.write(p,str(p))
 for p in [Path('index.html'),Path('package.json'),Path('package-lock.json'),*Path('.').glob('*.md')]:
  if p.is_file(): z.write(p,str(p))
`]);

copyFileSync('dist/source/bad-luck-club-phase2e1.zip','dist/source/bad-luck-club-visual-pass-01a.zip');

mkdirSync('dist/art-overhaul',{recursive:true});copyFileSync('dist/index.html','dist/art-overhaul/index.html');copyFileSync('dist/source/bad-luck-club-phase2e1.zip','dist/source/bad-luck-club-art-overhaul.zip');

mkdirSync('dist/phase2d4',{recursive:true});copyFileSync('dist/index.html','dist/phase2d4/index.html');

mkdirSync('dist/moss-completion',{recursive:true});copyFileSync('dist/index.html','dist/moss-completion/index.html');

mkdirSync('dist/moss-layout',{recursive:true});copyFileSync('dist/index.html','dist/moss-layout/index.html');
execFileSync('python3',['-c',`from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
with ZipFile('dist/levels/moss-editable.zip','w',ZIP_DEFLATED) as z:
 for p in Path('public/levels/moss').rglob('*'):
  if p.is_file(): z.write(p,str(p.relative_to('public/levels')))
`]);

mkdirSync('dist/forest-cohesion',{recursive:true});copyFileSync('dist/index.html','dist/forest-cohesion/index.html');
execFileSync('python3',['-c',`from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
with ZipFile('dist/levels/forest-editable.zip','w',ZIP_DEFLATED) as z:
 for p in Path('public/levels').rglob('*'):
  if p.is_file(): z.write(p,str(p.relative_to('public/levels')))
`]);

mkdirSync('dist/phase2f',{recursive:true});copyFileSync('dist/index.html','dist/phase2f/index.html');

mkdirSync('dist/render-cleanup',{recursive:true});copyFileSync('dist/index.html','dist/render-cleanup/index.html');
