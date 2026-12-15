from pathlib import Path
import shutil,json,zipfile,os
base=Path('build/base');d=Path('build/st')
def patch(name,items):
 s=(base/name).read_text()
 for k,v in items:
  assert s.count(k)==1,(k,s.count(k))
  s=s.replace(k,v)
 (d/name).write_text(s)
def read(n):return json.loads((base/n).read_text())
def save(n,v):(d/n).write_text(json.dumps(v,ensure_ascii=False,indent=2))
patch('src/server-main.js',[
 ("const app = express();","import {lock,pocket} from './pocket.js';\nconst app = express();app.use(lock);"),
 ("app.use(requireLoginMiddleware);","app.use(requireLoginMiddleware);\npocket(app);"),
 ('const webpackMiddleware = getWebpackServeMiddleware();',"const webpackMiddleware = (req,res,next)=>next();"),
 ('    await webpackMiddleware.runWebpackCompiler({ pruneCache: true });',''),
 ("app.use(compression());","app.use(compression({filter:(req,res)=>!req.path.endsWith('/generate')&&compression.filter(req,res)}));")])
shutil.copyfile('mod/backend.js',d/'src/pocket.js')
for f in (d/'built').glob('*'):shutil.copyfile(f,d/'public'/f.name)
patch('default/config.yaml',[('browserLaunch:\n  # Open the browser automatically on server startup.\n  enabled: true','browserLaunch:\n  enabled: false'),('  autoUpdate: true','  autoUpdate: false')])
shutil.copyfile(d/'default/config.yaml',d/'config.yaml')
n='default/content/index.json';save(n,[i for i in read(n) if i['type'] not in ['character','world','sprites','background'] and 'Seraphina' not in i['filename']])
n='default/content/settings.json';s=read(n)
s.update(firstRun=False,main_api='openai',username='我',max_context=65536,amount_gen=8192)
s['power_user'].update(auto_connect=False,auto_load_chat=False,chat_width=100)
a=s['oai_settings'];a.update(chat_completion_source='custom',custom_model='gemini-4-hydrogen',custom_url='https://pocket.invalid/v1',max_context_unlocked=True,openai_max_context=65536,openai_max_tokens=8192,stream_openai=True)
preset=json.loads(Path('mod/preset.json').read_text())
a.update({k:v for k,v in preset.items() if k not in ['name','regex_scripts']})
s['power_user']['world_import_dialog']=False
save(n,s)
patch('public/index.html',[('</head>','<link rel="stylesheet" href="/pocket.css"><script>localStorage.setItem("language","zh-cn")</script></head>')])
patch('public/script.js',[('async function importCharacter(file,','export async function importCharacter(file,'),('await eventSource.emit(event_types.APP_READY);',"await eventSource.emit(event_types.APP_READY);\n    await import('./pocket.js').then(m=>m.start());"),('let coreChat = chat.filter(','''if (!dryRun && window.pocketCompact && (type === 'normal' || !type)) await window.pocketCompact();
    let coreChat = chat.slice(window.pocketCut?.() || 0).filter(''')])
patch('public/scripts/openai.js',[('await eventSource.emit(event_types.CHAT_COMPLETION_PROMPT_READY, eventData);',"""await eventSource.emit(event_types.CHAT_COMPLETION_PROMPT_READY, eventData);
    const summary=window.pocketMemory?.();
    if(summary)eventData.chat.unshift({role:'system',content:'【已归档的前情】\\n'+summary});""")])
for f in Path('mod').glob('pocket.*'):shutil.copyfile(f,d/'public'/f.name)
for x in Path('extras').glob('*'):
 if x.is_dir() and x.name!='modules':
  dst=d/'public/scripts/extensions/third-party'/x.name
  if not dst.exists():shutil.copytree(x,dst)
shutil.copyfile('build/mvu.js',d/'public/mvu.js')
save('public/pocket.json',preset)
shutil.copyfile('mod/card.js',d/'src/pocket-card.js')
patch('src/endpoints/characters.js',[
 ('async function importFromJson(', "import { normalizeCard } from '../pocket-card.js';\nasync function importFromJson("),
 ("    let jsonData = JSON.parse(data);\n\n    if (jsonData.spec", "    let jsonData = normalizeCard(JSON.parse(data));\n\n    if (jsonData.spec"),
 ("    let jsonData = JSON.parse(imgData);\n\n    if (jsonData.data?.name)", "    let jsonData = normalizeCard(JSON.parse(imgData));\n\n    if (jsonData.data?.name)")])
shutil.copyfile('mod/pocket.svg',d/'public/pocket.svg')
import subprocess
subprocess.run(['python3','vendor.py'],check=True)
shutil.copyfile('extras/urls.json',d/'public/modules.json')
tts=d/'public/scripts/extensions/tts/system.js'
tts.write_text(tts.read_text().replace('if (isMobile()) {',"if (isMobile() && typeof SpeechSynthesisUtterance !== 'undefined') {"))
patch('public/scripts/extensions/regex/engine.js',[(
 "case SCRIPT_TYPES.PRESET: {\n            if (allowedOnly",
 "case SCRIPT_TYPES.PRESET: {\n            if (allowedOnly && window.pocketPresetRegex) return window.pocketPresetRegex;\n            if (allowedOnly")])
