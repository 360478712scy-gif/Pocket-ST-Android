import json,re,subprocess,shutil,pathlib
from pathlib import Path
d=Path('build/st/public/modules');d.mkdir(exist_ok=True)
for url,file in json.loads(Path('extras/urls.json').read_text()).items():
 src=Path('extras/modules')/file
 if 'StageDog' in url:
  p=Path('build/mvu')/file
  p.write_text(re.sub(r'https://testingcf.jsdelivr.net/npm/([^\x27"]+?)/\+esm',lambda m:re.sub(r'@\d+\.\d+\.\d+','',m[1]),src.read_text()))
  subprocess.run(['build/mvu/node_modules/.bin/esbuild',str(p),'--bundle','--format=esm','--minify','--log-level=error','--outfile='+str(d/file)],check=True)
 else:shutil.copyfile(src,d/file)
