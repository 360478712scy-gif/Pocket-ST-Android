from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import os
d=Path('build/st')
def allowed(p):
 s=p.as_posix()
 if s.startswith("node_modules/") and any(x in p.parts for x in ("test","tests","__tests__","fixtures")):return False
 if s.startswith(('node_modules/.bin/','node_modules/.package','default/content/Seraphina','default/content/Eldoria','default/content/default_Seraphina','default/content/backgrounds/','built/','data/','config.yaml.bak')):return False
 if s.endswith(('.map','.ts','.node','.tgz','.DS_Store','.log')):return False
 if s.startswith(('node_modules/onnxruntime-web/dist/','node_modules/sillytavern-transformers/dist/')) and s.endswith('.wasm'):return False
 return True
os.makedirs('build/assets',exist_ok=True)
with ZipFile('build/assets/site.zip','w',ZIP_DEFLATED,compresslevel=2) as z:
 for f in sorted(d.rglob('*')):
  p=f.relative_to(d)
  if f.is_file() and not f.is_symlink() and allowed(p):z.write(f,str(p))
 print(len(z.namelist()))
