"""Release checks. The public build has no characters, user store, or extra modules."""
import hashlib,io,json,pathlib,zipfile,sys
from pathlib import Path
apk=Path(sys.argv[1] if len(sys.argv)>1 else 'build/Pocket.apk')
with zipfile.ZipFile(apk) as outer:
 assert outer.testzip() is None
 assert [f for f in outer.namelist() if f.startswith('assets/')] == ['assets/site.zip']
 with zipfile.ZipFile(io.BytesIO(outer.read('assets/site.zip'))) as z:
  assert z.testzip() is None
  entries=json.loads(z.read('default/content/index.json'))
  assert not any(e['type'] in ('character','world','sprites') for e in entries)
  modules=json.loads(z.read('public/modules.json'))
  assert sorted(set(modules.values()))==sorted(Path(f).name for f in z.namelist() if f.startswith('public/modules/'))
  for f in z.namelist():
   assert not f.startswith(('data/','library/','cards/','private/','offline/')), f
   assert not f.endswith(('.p12','.jks','.key','.jsonl','.log')), f
   if f.lower().endswith('.png'):
    data=z.read(f)
    assert b'tEXtchara\0' not in data and b'tEXtccv3\0' not in data,f
  p=json.loads(z.read('public/pocket.json'))
  assert z.read('public/pocket.json')==Path('mod/preset.json').read_bytes()
  assert hashlib.sha256(z.read('public/pocket.json')).hexdigest()=='2e7bf1601b349b38595030956a9b885f6b63e92ba77507b05b2be746d88673cd'
  assert not {'api_key','proxy_password'} & set(p)
  assert len(p['prompts'])==45 and len(p['extensions']['regex_scripts'])==18
  assert 'updaterEngine.start();' in p['extensions']['tavern_helper']['scripts'][0]['content']
  assert b'installPreset(data,settings)' in z.read('public/script.js')
  settings=json.loads(z.read('default/content/settings.json'))['oai_settings']
  assert settings['custom_model']=='gemini-4-hydrogen'
  print('PASS empty library, module inventory, preset, default model')
print(hashlib.sha256(apk.read_bytes()).hexdigest(),apk.name)
