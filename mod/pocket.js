import * as st from './script.js';
import {oai_settings as o,promptManager as pm} from './scripts/openai.js';
import * as wi from './scripts/world-info.js';
import {allowScopedScripts} from './scripts/extensions/regex/engine.js';

const $=sel=>document.querySelector(sel);
const escapeText=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const icon=x=>'<i aria-hidden="true" class="fa-solid fa-'+x+'"></i>';
const btn=(id,x,label='')=>'<button type="button" id="'+id+'">'+icon(x)+label+'</button>';
let root,view,modal,note,config,timer,compacting=false,opening=false,stock;
const playing=()=>document.body.classList.contains('reading');
const busy=()=>compacting||opening||st.isGenerating();
const act=(id,fn)=>$(id).onclick=async e=>{try{await fn(e)}catch(err){console.warn(err);say('操作未完成，请稍后重试')}};
async function post(url,obj={}){
 const r=await fetch(url,{method:'POST',headers:st.getRequestHeaders(),body:JSON.stringify(obj)});
 const result=await r.json();if(!r.ok)throw Error(result.message||result.error?.message||'请检查连接');return result;
}
function say(text){clearTimeout(timer);note.textContent=text;note.hidden=false;timer=setTimeout(()=>note.hidden=true,3800)}
function hide(){modal.hidden=true;modal.innerHTML=''}
function sheet(title,html){
 modal.innerHTML='<section><header><strong>'+title+'</strong>'+btn('dismiss','xmark')+'</header><div class="entries">'+html+'</div></section>';
 modal.hidden=false;act('#dismiss',hide);modal.onclick=e=>{if(e.target===modal)hide()};
}
const brand='<b class="brand">'+icon('book-open')+' 口袋酒馆</b>';
const update='<a id="updates" href="https://github.com/360478712scy-gif/Pocket-ST-Android/releases/latest">'+icon('circle-arrow-up')+' 获取更新 · v0.2.0</a>';
function setup(){
 document.body.classList.remove('reading');
 view.innerHTML='<header>'+brand+(config.ready?btn('cancel','xmark'):'<small>01  /  02</small>')+'</header>'+
 '<div class="wrap"><div class="scene"><span>GEMINI 4H</span><h1>今夜，翻开新篇</h1></div>'+
 '<form id="access" autocomplete="off"><h2>'+(config.ready?'更换中转站':'连接中转站')+'</h2><p>填好这两项，就可以去选角色了。</p>'+
 '<label for="station">中转地址</label><input id="station" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://example.com/v1" required>'+
 '<label for="secret">API Key</label><div class="pass"><input id="secret" type="password" required placeholder="'+(config.ready?'换站需重新填写密钥':'粘贴你的密钥')+'" autocomplete="off" spellcheck="false">'+btn('eye','eye')+'</div>'+
 '<div id="hint">密钥保存在这台手机上。请仅使用可信的中转站。</div><button class="primary" type="submit">下一步，选择角色 '+icon('arrow-right')+'</button></form>'+update+'</div>';
 $('#station').value=config.url;$('#eye').ariaLabel='显示或隐藏密钥';
 if(config.ready)act('#cancel',gallery);
 act('#eye',()=>{const s=$('#secret');s.type=s.type==='password'?'text':'password';$('#eye').innerHTML=icon(s.type==='password'?'eye':'eye-slash')});
 $('#access').onsubmit=async e=>{
  e.preventDefault();let url=$('#station').value.trim();if(!url.includes('://'))url='https://'+url;
  try{config=await post('/pocket/config',{url,key:$('#secret').value});gallery()}
  catch(err){$('#hint').textContent=err.message;$('#hint').className='error'}
 };
}
function upload(accept,cb,multiple=false){
 const inp=document.createElement('input');inp.type='file';inp.accept=accept;inp.multiple=multiple;
 inp.onchange=async()=>{try{if(inp.files.length)await cb(multiple?[...inp.files]:inp.files[0])}catch{say('文件无法读取，请检查格式')}};
 inp.click()
}
let importing=false;
async function importCards(files){
 if(importing||busy())return;
 importing=true;
 const errors=[];let count=0;
 try{
  for(const [i,f] of files.entries()){
   say('正在导入 '+(i+1)+' / '+files.length);
   try{
    if(!/\.(png|json|charx)$/i.test(f.name)||!f.size)throw Error();
    const avatar=await st.importCharacter(f);
    if(!avatar)throw Error();
    count++;
   }catch{errors.push(f.name)}
  }
  if(count)await st.getCharacters();
  gallery();
  if(errors.length)sheet('导入结果','<p>成功 '+count+' 张，以下文件无法识别。请选择原始角色卡，普通图片和预设不能作为角色导入。</p><div class="story">'+escapeText(errors.join('\n'))+'</div>');
  else say('已导入 '+count+' 张角色卡')
 }finally{importing=false}
}
function gallery(){
 hide();document.body.classList.remove('reading');st.setOnlineStatus('Gemini 4H');
 const empty=!st.characters.length;
 view.innerHTML='<header>'+brand+btn('connect','plug',' 中转站')+'</header><div class="wrap"><div class="shelf"><div><h1>我的书架</h1><p>'+(empty?'再导入一张角色卡，就可以开始了。':'轻触封面继续，进度自动保存。')+'</p></div>'+(empty?'<small>02  /  02</small>':btn('addCard','plus',' 导入'))+'</div><div id="books"></div>'+(empty?'<div id="empty">'+icon('book-open')+'<h2>导入第一张角色卡</h2><p>在手机文件中选择原始 PNG、JSON 或 CHARX 文件，可一次选择多张。</p><button id="addCard" class="primary">'+icon('folder-open')+' 选择文件</button></div>':'')+'<p class="tip">只打开信任的卡片。卡内脚本可读取对话和加载外部资源。</p>'+update+'</div>';
 act('#connect',()=>{if(!importing)setup()});
 act('#addCard',()=>{if(!importing)upload('.png,.json,.charx',importCards,true)});
 for(const [id,ch] of st.characters.entries()){
  if(!ch)continue;
  const b=document.createElement('button');b.innerHTML='<div class="cover"><img loading="lazy"><span>'+icon('arrow-up-right-from-square')+'</span></div><strong></strong>';
  b.querySelector('img').src=st.getThumbnailUrl('avatar',ch.avatar);b.querySelector('strong').textContent=ch.name;
  b.onclick=()=>openBook(id,b);$('#books').append(b)
 }
}
async function openBook(i,b){
 if(importing||busy())return say('请等待当前操作完成');
 opening=true;b.classList.add('loading');
 try{
  await st.unshallowCharacter(i);
  const ch=st.characters[i],d=ch.data,world=d?.extensions?.world;
  if(d?.character_book?.entries?.length){
   const key=world||('角色书-'+ch.avatar);
   if(!wi.world_names.includes(key)){
    await wi.saveWorldInfo(key,wi.convertCharacterBook(d.character_book),true);await wi.updateWorldInfoList();
   }
   d.extensions??={};d.extensions.world=key;
  }
  if(d?.extensions?.regex_scripts?.length)allowScopedScripts(ch);
  document.body.classList.add('reading');
  view.innerHTML='<header>'+btn('back','arrow-left')+'<div id="title"><strong></strong><small id="state">正在打开…</small></div>'+btn('presets','sliders',' 预设')+btn('tools','ellipsis')+'</header>';
  $('#title strong').textContent=ch.name;
  act('#back',back);act('#presets',presets);act('#tools',tools);
  await st.selectCharacterById(i,{switchMenu:false});
  if(String(st.this_chid)!==String(i))throw Error('尚在保存');
  st.setOnlineStatus('Gemini 4H');$('#send_textarea').setAttribute('connected_text','说点什么，或描述行动…');$('#send_textarea').placeholder='说点什么，或描述行动…';fold();
 }catch(err){console.warn(err);gallery();say('无法打开角色，请稍后再试')}finally{opening=false;status()}
}
function back(){
 if($('dialog[open]'))return false;
 if(!modal.hidden){hide();return true}
 if(busy()){say('请先等待完成或停止生成');return true}
 if(playing()||($('#access')&&config.ready)){gallery();return true}
 return false;
}
function status(){
 if(!$('#state'))return;const next=compacting?'正在整理前情…':opening?'正在打开…':st.isGenerating()?'正在回复…':'Gemini 4H';if($('#state').textContent!==next)$('#state').textContent=next;
}
const record=()=>st.chat_metadata?.pocket;
function signature(n){
 let h=5381;
 for(const m of st.chat.slice(0,n))for(const c of String(m.mes))h=(Math.imul(h,33)^c.charCodeAt(0))>>>0;
 return h;
}
function cut(){const a=record();return a?.through>0&&a.through<st.chat.length&&a.signature===signature(a.through)?a.through:0}
function fold(){
 const n=cut();for(const m of document.querySelectorAll('#chat .mes[mesid]'))m.classList.toggle('past',Number(m.getAttribute('mesid'))<n)
}
async function compact(manual=false){
 if(compacting)return;
 const start=cut(),end=st.chat.length-(manual?4:8);
 if(end<=start)return manual&&say('至少需要 5 层，最近 4 层会保留');
 const rows=st.chat.slice(start,end);
 if(!manual&&st.chat.length-start<24&&rows.reduce((s,m)=>s+m.mes.length,0)<24000)return;
 compacting=true;status();const id=st.getCurrentChatId(),hash=signature(end);
 try{
  let text=start?record().text:'';
  let batch='';
  const flush=async()=>{text=(await post('/pocket/summary',{text:'前情：'+text+'\n新增楼层：\n'+batch})).text;batch=''};
  for(const m of rows){
   let line=m.name+'：'+m.mes+'\n';
   while(line){let len=26000-batch.length;batch+=line.slice(0,len);line=line.slice(len);if(batch.length>=26000)await flush()}
  }
  if(batch)await flush();
  if(id!==st.getCurrentChatId()||hash!==signature(end)||!text?.trim())throw Error();
  const prev=record();st.chat_metadata.pocket={through:end,signature:hash,text};
  try{await st.saveChat({force:true})}catch(err){st.chat_metadata.pocket=prev;throw err}
  fold();say('前 '+end+' 层已整理，原文可在记忆中查看')
 }catch(err){console.warn(err);say('总结未完成，已保留原文，将在下次重试')}
 finally{compacting=false;status()}
}
function memory(){
 const n=cut();sheet('故事记忆','<p>每 24 层或长对话自动总结，保留最近 8 层。归档原文退出上下文，总结会随下一次对话发送。</p><div class="story">'+escapeText(n?record().text:'还没有总结。')+'</div>'+(n?'<details><summary>查看前 '+n+' 层原文</summary><div class="story"></div></details>':'')+'<button id="sum" class="primary">现在总结 · 保留最近 4 层</button>');
 if(n)$('details').ontoggle=e=>{if(e.target.open)e.target.lastChild.textContent=st.chat.slice(0,n).map(m=>m.name+'：'+m.mes).join('\n\n')};
 act('#sum',()=>{hide();if(!busy())return compact(true)})
}
const labels={main:'主提示词',worldInfoBefore:'世界书 · 前置',worldInfoAfter:'世界书 · 后置',charDescription:'角色设定',charPersonality:'人物性格',scenario:'场景',personaDescription:'玩家设定',dialogueExamples:'示例对话',chatHistory:'对话历史',enhanceDefinitions:'补充角色细节',jailbreak:'后置指令',nsfw:'补充指令'};
const order=()=>pm.getPromptOrderForCharacter(pm.activeCharacter);
function applyPreset(p){
 const standard=p===stock||p.stockVersion===stock.name;
 let list=p.prompt_order?.find(t=>t.character_id===100001)?.order||p.prompt_order?.at(-1)?.order;
 if(!Array.isArray(p.prompts)||!Array.isArray(list)||!list.some(t=>t.identifier==='chatHistory'))throw Error();
 const prompts=structuredClone(p.prompts);
 for(const item of stock.prompts)if(labels[item.identifier]&&!prompts.find(t=>t.identifier===item.identifier))prompts.push(structuredClone(item));
 window.pocketPresetRegex=standard?stock.regex_scripts:[];
 for(const key of ['wi_format','scenario_format','personality_format','new_chat_prompt','new_example_chat_prompt','continue_nudge_prompt','names_behavior','squash_system_messages'])o[key]=p[key]??stock[key];
 pm.setPrompts(prompts);order().splice(0,order().length,...structuredClone(list));pm.render(false);
}
function keep(){
 localStorage.setItem('pocketPreset',JSON.stringify({stockVersion:localStorage.getItem('presetName')?null:stock.name,name:localStorage.getItem('presetName'),prompts:o.prompts,prompt_order:[{order:order()}]}));
 st.saveSettingsDebounced();
}
function presets(){
 sheet('提示词预设','<div class="bar"><strong>'+escapeText(localStorage.getItem('presetName')||'v0.86')+'</strong>'+btn('restore','rotate-left',' 默认')+btn('newpreset','upload',' 导入')+'</div><p>开关会自动保存，从下一次回复生效。</p><input id="filter" type="search" placeholder="查找条目，如日轻、对白"><div id="toggles"></div>');
 act('#restore',()=>{applyPreset(stock);localStorage.removeItem('presetName');keep();presets()});
 act('#newpreset',()=>upload('.json',async f=>{
  try{const data=JSON.parse(await f.text());applyPreset(data);localStorage.setItem('presetName',f.name.replace(/\.json$/i,''));keep();presets()}catch{say('请选择含提示词和排序的 ST 聊天补全预设')}
 }));
 const rows=order().map(i=>[i,o.prompts.find(p=>p.identifier===i.identifier)]).filter(([,p])=>p);
 $('#filter').oninput=()=>{for(const label of $('#toggles').children)label.hidden=!label.textContent.toLowerCase().includes($('#filter').value.trim().toLowerCase())};
 rows.sort((a,b)=>Number(b[1].name?.includes('日轻')||0)-Number(a[1].name?.includes('日轻')||0));
 for(const [item,p] of rows){
  const k=item.identifier;if(!p.marker&&!p.content&&['jailbreak','nsfw'].includes(k))continue;
  if(!p.content && !p.marker && p.name?.startsWith('--/'))continue;
  const label=document.createElement('label');label.innerHTML='<div>'+escapeText(p.name?.includes('日轻')?'文风 · 日本轻小说（日轻）':p.name||labels[k]||k)+'</div><input type="checkbox" role="switch">';
  const box=label.lastChild;box.checked=!!item.enabled;box.disabled=k==='chatHistory';box.onchange=()=>{item.enabled=box.checked;keep()};
  $('#toggles').append(label)
 }
}
function tools(){
 if(busy())return say('请等待当前回复完成');
 sheet('故事选项',(st.chat.length===1&&st.chat[0].swipes?.length>1?btn('openings','book','选择开场'):btn('redo','rotate-right','重新生成'))+btn('mem','book-open','故事记忆与总结')+btn('history','clock-rotate-left','历史对话')+btn('fresh','pen','新建对话')+btn('personBtn','user','玩家称呼')+btn('manageScripts','puzzle-piece','卡片脚本')+btn('switch','plug','更换中转站'));
 act('#manageScripts',manageScripts);act('#personBtn',rename);if($('#openings'))act('#openings',openings);else act('#redo',async()=>{hide();if(st.chat.length<2)return say('先发送第一条消息');await st.Generate(st.chat.at(-1)?.is_user?'normal':'regenerate')});
 act('#mem',memory);act('#switch',()=>{hide();setup()});
 act('#history',async()=>{
  const chats=await st.getPastCharacterChats();sheet('历史对话','');
  for(const f of chats){const b=document.createElement('button');const name=f.file_name.replace(/\.jsonl$/,'');b.textContent=name;b.onclick=async()=>{hide();await st.openCharacterChat(name);fold()};$('.entries').append(b)}
 });
 act('#fresh',async()=>{hide();await st.doNewChat();fold()})
}
export async function start(){
 root=document.createElement('div');root.id='pocket';root.innerHTML='<main></main><div id="shade" hidden></div><div id="msg" hidden></div>';document.body.append(root);
 view=root.firstChild;modal=$('#shade');note=$('#msg');
 window.pocketCompact=()=>compact();window.pocketCut=cut;window.pocketMemory=()=>cut()?record().text:'';window.pocketBack=back;
 stock=await (await fetch('/pocket.json')).json();
 try{const p=JSON.parse(localStorage.getItem('pocketPreset'));applyPreset(p&&(p.name||p.stockVersion===stock.name)?p:stock)}catch{applyPreset(stock)}
 config=await post('/pocket/config');config.ready?gallery():setup();
 setInterval(scriptPrompt,400);new MutationObserver(fold).observe($('#chat'),{childList:true});setInterval(()=>{if(playing())status()},500);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&back()){e.stopImmediatePropagation();e.preventDefault()}},true);
 document.body.classList.add('pocketReady')
}
function openings(){
 const swipes=st.chat[0]?.swipes;
 if(!swipes||swipes.length<2||st.chat.length>1)return say('在新对话中可以选择其他开场');
 sheet('选择开场','<div id="openingList"></div>');
 swipes.forEach((text,i)=>{
  const b=document.createElement('button');const preview=text.slice(0,1200).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim().slice(0,50);
  b.textContent=(i+1)+' · '+(preview||'互动开场');if(i===st.chat[0].swipe_id)b.className='selected';
  b.onclick=async()=>{hide();if(i!==st.chat[0].swipe_id)await st.swipe(null,'right',{source:'swipe_picker',forceSwipeId:i,forceMesId:0,forceDuration:0})};
  $('#openingList').append(b)
 })
}
function rename(){
 sheet('玩家称呼','<p>角色会在之后的对话里使用这个名字。</p><input id="person" maxlength="24"><button class="primary" id="change">保存称呼</button>');
 $('#person').value=st.name1;
 act('#change',()=>{const n=$('#person').value.trim();if(!n||/[<>{}]/.test(n))return say('请填写有效称呼');st.setUserName(n);hide()})
}
function scriptPrompt(){
 const p=document.querySelector('.TH-popup .popup');
 if(!p||!p.innerText.includes('包含酒馆助手可用的嵌入式脚本'))return;
 const lines=p.querySelectorAll('h4');
 if(lines.length!==2||!p.querySelector('small'))return;
 lines[0].textContent='启用这张卡的互动功能？';
 lines[1].textContent='开场菜单、状态栏或变量更新可能需要卡内脚本。';
 p.querySelector('small').textContent='脚本可访问本地对话和外部网站，仅在信任这张卡时启用。';
 p.querySelector('button').textContent='信任并启用';
}
function manageScripts(){
 const settings=SillyTavern.getContext().extensionSettings.tavern_helper?.script;
 const ch=st.characters[st.this_chid];
 if(!settings||!ch?.data?.extensions?.tavern_helper)return say('这张卡没有可管理的脚本');
 const list=settings.enabled.characters,enabled=list.includes(ch.avatar);
 sheet('卡片脚本','<p>开场菜单、状态栏和 MVU 变量可能依赖这些脚本。脚本可以访问对话和外部网站，请只启用你信任的卡。</p><p>更改后将返回书架，再次点开本卡即可继续。</p><button id="scriptSwitch" class="primary">'+(enabled?'停用脚本':'信任并启用')+'</button>');
 act('#scriptSwitch',async()=>{
  if(enabled)list.splice(list.indexOf(ch.avatar),1);else list.push(ch.avatar);
  if(!settings.popuped.characters.includes(ch.avatar))settings.popuped.characters.push(ch.avatar);
  await st.saveSettings();location.reload()
 })
}
