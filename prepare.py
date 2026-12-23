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
shutil.copyfile('mod/vertex.js',d/'src/pocket-vertex.js')
shutil.copyfile('mod/pocket.trash.js',d/'src/pocket.trash.js')
for f in (d/'built').glob('*'):shutil.copyfile(f,d/'public'/f.name)
patch('default/config.yaml',[('browserLaunch:\n  # Open the browser automatically on server startup.\n  enabled: true','browserLaunch:\n  enabled: false'),('  autoUpdate: true','  autoUpdate: false')])
shutil.copyfile(d/'default/config.yaml',d/'config.yaml')
n='default/content/index.json';save(n,[i for i in read(n) if i['type'] not in ['character','world','sprites','background'] and 'Seraphina' not in i['filename']])
n='default/content/settings.json';s=read(n)
s.update(firstRun=False,main_api='openai',username='我',max_context=65536,amount_gen=8192)
s['power_user'].update(auto_connect=False,auto_load_chat=False,chat_width=100)
a=s['oai_settings'];a.update(chat_completion_source='custom',custom_model='gemini-4-hydrogen',custom_url='https://pocket.invalid/v1',max_context_unlocked=True,openai_max_context=65536,openai_max_tokens=8192,stream_openai=True)
s['power_user']['world_import_dialog']=False
save(n,s)
patch('public/index.html',[('</head>','<link rel="stylesheet" href="/pocket.css"><script>localStorage.setItem("language","zh-cn")</script></head>')])
patch('public/script.js',[
 ('        settings = JSON.parse(data.settings);', '''        settings = JSON.parse(data.settings);
        await import('./pocket.hemini.js').then(m=>m.installPreset(data,settings));'''),
 ('    const metadata = { ...chat_metadata, ...(withMetadata || {}) };', """    const branchSnapshot = withMetadata?.main_chat && Array.isArray(chatData);
    if (!chatName && !chatData && mesId === undefined) rememberChatVars(chat_metadata, chat.at(-1));
    const metadata = branchSnapshot ? rewindMetadata(chat_metadata, withMetadata, chatData, chat)
        : { ...chat_metadata, ...(withMetadata || {}) };"""),
 ('            this.messageId = await this.onStartStreaming(this.firstMessageText);', """            this.pocketLength = chat.length;
            if (['swipe','continue'].includes(this.type)) this.pocketPrevious = structuredClone(chat.at(-1));
            this.messageId = await this.onStartStreaming(this.firstMessageText);"""),
 ('                this.result = text;', """                this.result = text;
                if (state?.pocketEnd) this.pocketEnd = state.pocketEnd;"""),
 ('        await this.finalizeIntermediaryMessage(messageId, text, { unlockUI: true });', """        const issue = this.pocketEnd;
        if (issue && this.type !== 'impersonate' && !this.abortController.signal.aborted && !this.toolCalls?.length) {
            const item = chat[messageId];
            if (!this.result?.trim() && messageId === chat.length - 1 && item && !item.is_user) {
                if (chat.length > this.pocketLength) await deleteLastMessage();
                else if (this.pocketPrevious) {
                    const prev = this.pocketPrevious;
                    if (this.type === 'swipe' && prev.swipe_id >= prev.swipes?.length) prev.swipe_id = prev.swipes.length - 1;
                    chat[messageId] = prev;
                    updateMessageBlock(messageId, prev);
                }
                this.markUIGenStopped();
                toastr.warning(stopLabels[issue] + '，没有收到正文。可从右上角重新生成。');
                await saveChatConditional();
                return;
            }
            if (item) {
                item.extra ??= {};
                item.extra.pocketStop = issue;
                toastr.warning(stopLabels[issue] + '，已保留收到的内容。');
            }
        } else if (chat[messageId]?.extra) delete chat[messageId].extra.pocketStop;
        await this.finalizeIntermediaryMessage(messageId, text, { unlockUI: true });"""),
 ('                await streamingProcessor.onFinishStreaming(streamingProcessor.messageId, getMessage);\n                streamingProcessor = null;\n                triggerAutoContinue(messageChunk, isImpersonate);', """                const interrupted = streamingProcessor.pocketEnd;
                await streamingProcessor.onFinishStreaming(streamingProcessor.messageId, getMessage);
                streamingProcessor = null;
                if (!interrupted) triggerAutoContinue(messageChunk, isImpersonate);"""),

 ('export async function doNewChat({ deleteCurrentChat = false }', 'export async function doNewChat({ deleteCurrentChat = false, pocketPure = false }'),
 ('        characters[this_chid].chat = `${name2} - ${humanizedDateTime()}`;\n        $(\'#selected_chat_pole\').val(characters[this_chid].chat);\n        await getChat();',
  '        characters[this_chid].chat = `${name2} - ${humanizedDateTime()}` + (pocketPure ? " · 纯爱" : "");\n        $(\'#selected_chat_pole\').val(characters[this_chid].chat);\n        await getChat(pocketPure ? "pocket-pure" : undefined);'),
 ('export async function getChat() {', 'export async function getChat(pocketMode) {'),
 ('        await getChatResult();\n        eventSource.emit(event_types.CHAT_LOADED', '''        if (pocketMode === "pocket-pure" && !chat.length) chat_metadata.pocketPure = true;
        await getChatResult();
        eventSource.emit(event_types.CHAT_LOADED'''),
 ("    const firstMes = characters[this_chid]?.first_mes || '';","""    const branch = chat_metadata.pocketPure && window.pocketOpening?.(characters[this_chid]?.data);
    const firstMes = branch || characters[this_chid]?.first_mes || '';"""),
 ('const alternateGreetings = characters[this_chid]?.data?.alternate_greetings;', 'const alternateGreetings = branch ? [] : characters[this_chid]?.data?.alternate_greetings;'),

 ("import { applyStreamFadeIn }", "import { stopLabels } from './pocket.finish.js';\nimport { rewindMetadata, rememberChatVars } from './pocket.rewind.js';\nimport { drawPreview } from './pocket.stream.js';\nimport { applyStreamFadeIn }"),
 ('    async onProgressStreaming(messageId, text, isFinal) {', '''    async onProgressStreaming(messageId, text, isFinal) {
        if (isFinal) this.messageTextDom?.classList.remove('pocket-stream');'''),
 ('            // Token count update.', '''            if (!isFinal && this.type !== 'continue' && !this.toolCalls?.length && this.messageTextDom?.isConnected) {
                const changed = drawPreview(this.messageTextDom, processedText);
                if (changed && !scrollLock) scrollChatToBottom({ waitForFrame: true });
                return;
            }
            // Token count update.'''),
 ('const sw = new Stopwatch(1000 / power_user.streaming_fps);', '''const sw = new Stopwatch(Math.max(100, 1000 / power_user.streaming_fps));
            sw.lastAction = 0;'''),
 ('    onErrorStreaming() {','''    onErrorStreaming() {
        if (this.messageTextDom?.classList.contains('pocket-stream')) {
            this.messageTextDom.classList.remove('pocket-stream');
            const item = chat[this.messageId];
            if (item) {
                this.setFirstSwipe(this.messageId);
                this.messageTextDom.innerHTML = messageFormatting(item.mes, item.name, item.is_system, item.is_user, this.messageId);
            }
        }'''),
 ('async function importCharacter(file,','export async function importCharacter(file,'),('await eventSource.emit(event_types.APP_READY);',"await eventSource.emit(event_types.APP_READY);\n    await import('./pocket.js').then(m=>m.start());"),('let coreChat = chat.filter(','''if (!dryRun && window.pocketCompact && (type === 'normal' || !type)) await window.pocketCompact();
    let coreChat = chat.slice(window.pocketCut?.() || 0).filter(''')])
patch('public/scripts/world-info.js',[('        await eventSource.emit(event_types.WORLDINFO_ENTRIES_LOADED,', '''        window.pocketWorld?.(globalLore, characterLore, chatLore, personaLore);
        await eventSource.emit(event_types.WORLDINFO_ENTRIES_LOADED,''')])
patch('public/scripts/openai.js',[
 ("            while (true) {\n                const { done, value } = await reader.read();\n                if (done) return;\n                const rawData = value.data;\n                if (rawData === '[DONE]') return;\n                tryParseStreamingError(response, rawData);\n                const parsed = JSON.parse(rawData);", """            for await (const {parsed,end} of completionEvents(reader, signal)) {
                if (end) {
                    state.pocketEnd = end === 'ok' ? (!text.trim() && !toolCalls.length ? 'empty' : '') : end;
                    if (state.pocketEnd) yield {text, swipes, logprobs:null, toolCalls, state};
                    return;
                }"""),
('await eventSource.emit(event_types.CHAT_COMPLETION_PROMPT_READY, eventData);',"""await eventSource.emit(event_types.CHAT_COMPLETION_PROMPT_READY, eventData);
    if (!dryRun) window.pocketAdapt?.(eventData.chat,type);
    const summary=window.pocketMemory?.();
    if(summary)eventData.chat.unshift({role:'system',content:'【已归档的前情】\\n'+summary});""")])
api=d/'public/scripts/openai.js'
api.write_text("import {completionEvents} from '../pocket.finish.js';\n"+api.read_text().replace("'Chat Completion API'","'生成失败'"))
for f in Path('mod').glob('pocket.*'):
 if f.name!='pocket.trash.js':shutil.copyfile(f,d/'public'/f.name)
for x in Path('extras').glob('*'):
 if x.is_dir() and x.name!='modules':
  dst=d/'public/scripts/extensions/third-party'/x.name
  if not dst.exists():shutil.copytree(x,dst)
shutil.copyfile('build/mvu.js',d/'public/mvu.js')
shutil.copyfile('mod/preset.json',d/'public/pocket.json')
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
patch('public/scripts/extensions/regex/engine.js',[
 ("import { regexFromString }", "import { displayRules, displayState } from '../../../pocket.compat.js';\nimport { singleStory } from '../../../pocket.story.js';\nimport { regexFromString }"),
 ("    const allRegex = getRegexScripts({ allowedOnly: true });", "    let allRegex = getRegexScripts({ allowedOnly: true });"),
 ("    allRegex.forEach((script) => {", """    if (isMarkdown && !isPrompt && placement === regex_placement.AI_OUTPUT) {
        if (window.pocketHemini) {
            allRegex = displayRules(allRegex, window.pocketPresetRegex, finalString);
            finalString = displayState(finalString, allRegex, window.pocketPresetRegex);
        }
        finalString = singleStory(finalString, allRegex);
        if (window.pocketNativeStory) finalString = finalString.replace(/<[/]?now_plot>/gi, '');
    }
    allRegex.forEach((script) => {"""),(
 "case SCRIPT_TYPES.PRESET: {\n            if (allowedOnly",
 "case SCRIPT_TYPES.PRESET: {\n            if (allowedOnly && window.pocketPresetRegex) return window.pocketPresetRegex;\n            if (allowedOnly")])
