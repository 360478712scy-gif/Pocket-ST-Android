import subprocess,re,pathlib,hashlib,concurrent.futures
from pathlib import Path
p=Path("build")
import json
d=json.loads(Path('deps/native.json').read_text())
def get(n):
 r=d[n]; f=p/(n+'.deb');print(n,r.get('Depends'),flush=True)
 if not f.exists() or hashlib.sha256(f.read_bytes()).hexdigest()!=r['SHA256']:
  subprocess.run(['curl','-fLsS','--retry','3','-o',f,'https://packages.termux.dev/apt/termux-main/'+r['Filename']],check=True)
 assert hashlib.sha256(f.read_bytes()).hexdigest()==r['SHA256']
 dst=p/n;dst.mkdir(exist_ok=True)
 subprocess.run(['tar','xf',f.resolve()],cwd=dst,check=True)
 subprocess.run(['tar','xf',next(dst.glob('data.tar.*')).name],cwd=dst,check=True)
with concurrent.futures.ThreadPoolExecutor(6) as ex:list(ex.map(get,['nodejs-lts','libc++','openssl','c-ares','libicu','libsqlite','zlib']))
