from pathlib import Path
import re
d=Path('build/native/lib/arm64-v8a');d.mkdir(parents=True,exist_ok=True)
libs=['node','libcares.so','libc++_shared.so','libcrypto.so.4','libssl.so.4','libsqlite3.so','libz.so.1','libicudata.so.79','libicuuc.so.79','libicui18n.so.79']
names={a:re.sub(r'\.so\.(\d+)$',r'_\1.so',a) for a in libs};names['node']='libnode.so'
for a in libs:
 f=next(Path('build').glob('*/data/data/com.termux/files/usr/'+('bin/' if a=='node' else 'lib/')+a))
 b=f.read_bytes()
 for k,v in names.items():
  if k!=v and k!='node':
   assert len(k)==len(v)
   b=b.replace(k.encode()+b'\x00',v.encode()+b'\x00')
 print(a,len(b))
 (d/names[a]).write_bytes(b)
