import {mountHemini} from './pocket.hemini.js';
import {adaptStory,switchEntry} from './pocket.compat.js';
import {branchChat} from './scripts/bookmarks.js';
import {extension_settings} from './scripts/extensions.js';
import {stopLabels} from './pocket.finish.js';
import {plainStory,watchStories} from './pocket.story.js';
import {profile,opening as firstPage,routeFor,locked,override} from './pocket.book.js';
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
const update='<a id="updates" href="https://github.com/360478712scy-gif/Pocket-ST-Android/releases/latest">'+icon('circle-arrow-up')+' 检查更新 · v0.8.1</a>';
const defaultModel='gemini-4-hydrogen';
const selectedModel=()=>config[config.provider==='vertex'?'vertexModel':'relayModel']||defaultModel;
const modelNames={'gemini-4-hydrogen-free':'Gemini 4H 福利版','gemini-4-hydrogen':'Gemini 4H','gemini-4-neon':'Gemini 4 Neon',
 'gemini-3.1-pro-preview':'Gemini 3.1 Pro Preview','gemini-3-flash-preview':'Gemini 3 Flash Preview',
 'gemini-2.5-flash':'Gemini 2.5 Flash','gemini-2.5-pro':'Gemini 2.5 Pro','gemini-2.5-flash-lite':'Gemini 2.5 Flash Lite'};
const modelName=id=>Object.hasOwn(modelNames,id)?modelNames[id]:id;
function syncModel(){
 o.custom_model=selectedModel();
 st.setOnlineStatus(modelName(selectedModel()));
}
async function relayModels(connection){
 const {ids}=await post('/pocket/models',{url:connection.url,key:connection.key});
 return ids;
}
function modelPicker(connection,current,apply,initial=null){
 const direct=connection.provider==='vertex';
 sheet('选择模型','<div id="pickModel"><p id="modelInfo"></p>'+
  '<div class="bar"><input id="modelSearch" type="text" maxlength="200" autocapitalize="off" spellcheck="false" autocomplete="off" placeholder="搜索或输入完整模型 ID" aria-label="搜索或输入完整模型 ID">'+
  (direct?'':btn('loadModels','rotate',' 刷新'))+'</div><p id="modelNote" role="status"></p><div id="modelRows"></div></div>');
 const rows=$('#modelRows'),query=$('#modelSearch'),note=$('#modelNote'),load=$('#loadModels');
 $('#modelInfo').textContent=(direct?'Vertex AI':'中转站')+' · 当前使用 '+current;
 const suggestions=direct?['gemini-3.1-pro-preview','gemini-3-flash-preview','gemini-2.5-flash','gemini-2.5-flash-lite','gemini-2.5-pro']:[];
 let choices=direct?[...new Set([current,...suggestions])]:[],saving=false;
 note.textContent=direct?'常用选项，实际可用范围取决于 Google 项目权限。':'正在查询当前密钥的模型…';
 function draw(){
  const input=query.value.trim(),term=input.toLowerCase();
  rows.replaceChildren();
  function row(id,manual=false){
   const b=document.createElement('button'),text=document.createElement('span');
   const title=manual?'使用此 ID':modelName(id);
   text.textContent=title;
   if(title!==id){const small=document.createElement('small');small.textContent=id;text.append(small)}
   b.append(text);
   if(current===id){b.className='chosen';b.insertAdjacentHTML('beforeend',icon('check'))}
   b.onclick=async()=>{
    if(saving)return;
    if(direct&&!/^gemini-[a-zA-Z0-9._-]+$/.test(id)){note.textContent='请填写以 gemini- 开头的模型 ID';return}
    if(/^(sk-|AIza|Bearer )/i.test(id)){note.textContent='这里需要模型 ID，请勿填写密钥';return}
    saving=true;
    try{await apply(id);if(rows.isConnected)hide()}
    catch(e){note.textContent=e.message}finally{saving=false}
   };
   rows.append(b);
  }
  let shown=0;
  for(const id of choices){
   if(term&&!(id+' '+modelName(id)).toLowerCase().includes(term))continue;
   if(shown++===100)break;
   row(id);
  }
  if(input&&!choices.includes(input)&&(!shown||!choices.some(id=>modelName(id).toLowerCase()===term)))row(input,true);
  if(shown>100){const p=document.createElement('p');p.textContent='还有更多模型，输入名称搜索';rows.append(p)}
 }
 query.oninput=draw;draw();
 if(load)load.onclick=async()=>{
  load.disabled=true;note.textContent='正在获取模型列表…';
  try{
   const ids=initial||await relayModels(connection);initial=null;
   if(!rows.isConnected)return;
   choices=ids;
   note.textContent=ids.length===1?(ids[0]===current?'当前密钥仅提供这一个模型，已选中。':'当前密钥仅提供下方模型，点选即可切换。')
    :(ids.includes(current)?'已读取 '+ids.length+' 个模型，请选择支持聊天的模型。':'原模型不在本次列表中，请从下方选择。');
   draw();
  }catch(e){
   if(!rows.isConnected)return;
   choices=[];draw();
   note.textContent=e.message+'。也可以输入完整模型 ID。';
  }finally{load.disabled=false}
 };
 if(load)load.click();
}
function switchModel(){
 if(busy())return say('请等本次回复或总结完成');
 const connection={provider:config.provider,url:config.url};
 modelPicker(connection,selectedModel(),async model=>{
  if(busy())throw Error('请等本次回复或总结完成');
  config=await post('/pocket/config',{...connection,model});
  syncModel();status();say('已切换至 '+modelName(selectedModel()));
 });
}
function setup(){
 document.body.classList.remove('reading');
 view.innerHTML='<header>'+brand+(config.ready?btn('cancel','xmark'):'<small>01  /  02</small>')+'</header>'+
 '<div class="wrap"><div class="scene"><span>POCKET ST</span><h1>今夜，翻开新篇</h1></div>'+
 '<form id="access" autocomplete="off"><h2>'+(config.ready?'切换连接':'选择连接方式')+'</h2>'+
 '<div id="providers" role="group" aria-label="连接方式">'+btn('relay','plug',' 中转站')+btn('vertex','cloud',' Vertex AI')+'</div><p id="guide"></p>'+
 '<div id="relayAddress"><label for="station">中转地址</label><input id="station" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://example.com/v1" required></div>'+
 '<label for="secret" id="keyLabel">API Key</label><div class="pass"><input id="secret" type="password" required placeholder="'+(config.ready?'换站需重新填写密钥':'粘贴你的密钥')+'" autocomplete="off" spellcheck="false">'+btn('eye','eye')+'</div>'+
 '<label for="selectModel">对话与总结模型</label><button type="button" id="selectModel"><span></span>'+icon('chevron-down')+'</button>'+
 '<div id="hint">密钥只保存在这台手机上。</div><button class="primary" type="submit">下一步，选择角色 '+icon('arrow-right')+'</button></form>'+update+'</div>';
 $('#station').value=config.url;$('#eye').ariaLabel='显示或隐藏密钥';
 const drafts={relay:config.relayModel||defaultModel,vertex:config.vertexModel||defaultModel};
 let provider,manualRelay=false;
 const display=()=>$('#selectModel span').textContent=modelName(drafts[provider]);
 function connection(){
  let url=$('#station').value.trim();if(url&&!url.includes('://'))url='https://'+url;
  return {provider,url:provider==='vertex'?'':url,key:$('#secret').value};
 }
 act('#selectModel',()=>modelPicker(connection(),drafts[provider],id=>{drafts[provider]=id;if(provider==='relay')manualRelay=true;display()}));
 const hint=()=>{
  const saved=provider==='vertex'?config.vertexSaved:config.relaySaved&&$('#station').value.trim()===config.url;
  $('#secret').required=!saved;
  $('#secret').placeholder=saved?'已保存，留空继续使用':provider==='vertex'?'粘贴 Google Cloud API Key':'粘贴中转站密钥';
 };
 function choose(next){
  if(provider===next)return;
  provider=next;display();
  const direct=next==='vertex';
  for(const id of ['relay','vertex'])$('#'+id).setAttribute('aria-pressed',String(next===id));
  $('#relayAddress').hidden=direct;$('#station').disabled=direct;
  $('#keyLabel').textContent=direct?'Google Cloud API Key':'API Key';
  $('#guide').textContent=direct?'直连 Google Vertex AI，使用快捷模式密钥。':'请使用兼容 OpenAI 聊天接口的中转站。';
  $('#hint').textContent=direct?'对话和总结将直接发送至 Google。':'请仅使用可信的中转站。密钥保存在本机。';
  $('#hint').className='';$('#secret').value='';$('#secret').type='password';$('#eye').innerHTML=icon('eye');hint();
 }
 $('#station').oninput=()=>{manualRelay=false;hint()};
 $('#secret').oninput=()=>{if(provider==='relay')manualRelay=false};
 act('#relay',()=>choose('relay'));act('#vertex',()=>choose('vertex'));
 choose(config.provider||'relay');
 if(config.ready)act('#cancel',gallery);
 act('#eye',()=>{const s=$('#secret');s.type=s.type==='password'?'text':'password';$('#eye').innerHTML=icon(s.type==='password'?'eye':'eye-slash')});
 $('#access').onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget,info=connection(),submit=form.querySelector('.primary');
  if(submit.disabled)return;
  const changed=provider==='relay'&&!manualRelay&&(info.key.trim()||info.url!==config.url);
  const fields=[...form.elements].filter(el=>!el.disabled);
  for(const el of fields)el.disabled=true;
  const hint=form.querySelector('#hint');
  let notice='';
  try{
   if(changed){
    hint.textContent='正在核对这把密钥的模型…';
    const ids=await relayModels(info).catch(()=>null);
    if(!form.isConnected)return;
    if(ids?.length===1 && ids[0]!==drafts.relay){
     drafts.relay=ids[0];display();notice='当前密钥只有一个模型，已选用 '+modelName(ids[0]);
    }else if(ids?.length>1&&!ids.includes(drafts.relay)){
     hint.textContent='请先选择这把密钥支持的模型。';
     modelPicker(info,drafts.relay,id=>{drafts.relay=id;manualRelay=true;display();hint.textContent='模型已选择，请点下一步保存。'},ids);
     return;
    }else if(!ids)notice='未能核对模型，请在「切换模型」中确认。';
   }
   config=await post('/pocket/config',{...info,model:drafts[info.provider]});
   gallery();if(notice)say(notice);
  }catch(err){hint.textContent=err.message;hint.className='error'}
  finally{for(const el of fields)el.disabled=false}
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
 hide();document.body.classList.remove('reading');syncModel();
 const empty=!st.characters.length;
 view.innerHTML='<header>'+brand+btn('connect',config.provider==='vertex'?'cloud':'plug',config.provider==='vertex'?' Vertex AI':' 中转站')+'</header><div class="wrap"><div class="shelf"><div><h1>我的书架</h1><p>'+(empty?'再导入一张角色卡，就可以开始了。':'轻触封面继续，进度自动保存。')+'</p></div>'+(empty?'<small>02  /  02</small>':btn('addCard','plus',' 导入'))+'</div><div id="books"></div>'+(empty?'<div id="empty">'+icon('book-open')+'<h2>导入第一张角色卡</h2><p>在手机文件中选择原始 PNG、JSON 或 CHARX 文件，可一次选择多张。</p><button id="addCard" class="primary">'+icon('folder-open')+' 选择文件</button></div>':'')+btn('recycle','box-archive',' 回收站')+'<p class="tip">只打开信任的卡片。卡内脚本可读取对话和加载外部资源。</p>'+update+'</div>';
 act('#recycle',recycle);
 act('#connect',()=>{if(!importing)setup()});
 act('#addCard',()=>{if(!importing)upload('.png,.json,.charx',importCards,true)});
 for(const [id,ch] of st.characters.entries()){
  if(!ch)continue;
  const b=document.createElement('button');b.innerHTML='<div class="cover"><img loading="lazy"><span>'+icon('arrow-up-right-from-square')+'</span></div><strong></strong>';
  b.querySelector('img').src=st.getThumbnailUrl('avatar',ch.avatar);const spec=profile(ch.data);
  b.querySelector('strong').textContent=ch.name+(spec?.native?' · 纯爱可选':spec?' · 经典版':'');
  const row=document.createElement('div');row.className='pocket-card';
  const del=document.createElement('button');del.type='button';del.className='removeCard';del.innerHTML=icon('trash-can');
  del.setAttribute('aria-label','删除角色卡 '+b.querySelector('strong').textContent);
  del.onclick=()=>removeDialog(ch,b.querySelector('strong').textContent);
  b.onclick=()=>openBook(id,b);row.append(b,del);$('#books').append(row)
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
  act('#back',back);act('#presets',()=>standardPreset&&hemini?hemini.open():presets());act('#tools',tools);
  await st.selectCharacterById(i,{switchMenu:false});
  if(String(st.this_chid)!==String(i))throw Error('尚在保存');
  syncModel();$('#send_textarea').setAttribute('connected_text','说点什么，或描述行动…');$('#send_textarea').placeholder='说点什么，或描述行动…';fold();
 }catch(err){console.warn(err);gallery();say('无法打开角色，请稍后再试')}finally{opening=false;status()}
}
function back(){
 if(hemini?.back())return true;
 if($('dialog[open]'))return false;
 if(!modal.hidden){hide();return true}
 if(busy()){say('请先等待完成或停止生成');return true}
 if(playing()||($('#access')&&config.ready)){gallery();return true}
 return false;
}
function status(){
 if(!$('#state'))return;const next=compacting?'正在整理前情…':opening?'正在打开…':st.isGenerating()?'正在回复…':modelName(selectedModel())+(config.provider==='vertex'?' · Vertex':'');const label=pureProfile()?'纯爱 · '+next:next;if($('#state').textContent!==label)$('#state').textContent=label;
}
const record=()=>st.chat_metadata?.pocket;
function signature(n){
 let h=5381;
 for(const m of st.chat.slice(0,n))for(const c of String(m.mes))h=(Math.imul(h,33)^c.charCodeAt(0))>>>0;
 return h;
}
function cut(){const a=record();return a?.through>0&&a.through<st.chat.length&&a.signature===signature(a.through)?a.through:0}
function fold(){
 const n=cut();
 for(const m of document.querySelectorAll('#chat .mes[mesid]')){
  const id=Number(m.getAttribute('mesid'));
  m.classList.toggle('past',id<n);
  const why=st.chat[id]?.extra?.pocketStop;
  const area=m.querySelector('.mes_text');if(!area)continue;
  if(Object.hasOwn(stopLabels,why))area.dataset.stopNote=stopLabels[why]+' · 已保留部分回复';
  else if(area.dataset.stopNote)delete area.dataset.stopNote;
 }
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
 if(!hemini)return legacyMemory();
 hide();hemini.openSummary()
}
function legacyMemory(){
 const n=cut();sheet('原有故事记忆','<div class="story">'+escapeText(n?record().text:'没有旧摘要。')+'</div>'+(n?'<details><summary>查看前 '+n+' 层原文</summary><div class="story"></div></details>':'')+(!hemini?'<button id="sum" class="primary">现在总结 · 保留最近 4 层</button>':''));
 if(n)$('details').ontoggle=e=>{if(e.target.open)e.target.lastChild.textContent=st.chat.slice(0,n).map(m=>m.name+'：'+m.mes).join('\n\n')};
 if(!hemini)act('#sum',()=>{hide();if(!busy())return compact(true)})
}
const labels={main:'主提示词',worldInfoBefore:'世界书 · 前置',worldInfoAfter:'世界书 · 后置',charDescription:'角色设定',charPersonality:'人物性格',scenario:'场景',personaDescription:'玩家设定',dialogueExamples:'示例对话',chatHistory:'对话历史',enhanceDefinitions:'补充角色细节',jailbreak:'后置指令',nsfw:'补充指令'};
const order=()=>pm.getPromptOrderForCharacter(pm.activeCharacter);
let presetKeys,standardPreset=true,hemini;
function mount(){
 const bridge={
  settings:o,
  getSelectedPresetName:()=>stock.name,
  getCompletionPresetByName:()=>structuredClone({...stock,prompts:o.prompts,prompt_order:o.prompt_order,extensions:o.extensions}),
  savePreset:async(_name,_preset,options)=>{keep();if(options?.redraw)await refreshStory()},
  context:ctx=>({...ctx,getPresetManager:()=>bridge,chatCompletionSettings:o,
    extensionSettings:{...ctx.extensionSettings,preset_allowed_regex:{openai:[o.preset_settings_openai]}}}),
  legacyCut:cut,notify:say,
  summarize:async(systemPrompt,text,model)=>(await post('/pocket/summary',{systemPrompt,text,model})).text,
  summaryConfig:()=>extension_settings.pocketVolumes,
  saveSummaryConfig:value=>{extension_settings.pocketVolumes=value;st.saveSettingsDebounced()},
  readProtocol:key=>extension_settings.pocketProtocol?.[key],
  saveProtocol:(key,value)=>{(extension_settings.pocketProtocol??={})[key]=value;st.saveSettingsDebounced()}
 };
 hemini=mountHemini(bridge);
}
async function refreshStory(){
 if(!playing()||busy())return;
 const start=Number($('#chat .mes[mesid]')?.getAttribute('mesid')||0);
 await st.redisplayChat({startIndex:start,fade:false});fold();
}
function applyPreset(p){
 const standard=p===stock||p.stockVersion===stock.name;
 let list=p.prompt_order?.find(t=>t.character_id===100001)?.order||p.prompt_order?.at(-1)?.order;
 if(!Array.isArray(p.prompts)||!Array.isArray(list)||!list.some(t=>t.identifier==='chatHistory'))throw Error();
 const prompts=structuredClone(p.prompts);
 for(const item of stock.prompts)if(labels[item.identifier]&&!prompts.find(t=>t.identifier===item.identifier))prompts.push(structuredClone(item));
 hemini?.dispose();hemini=null;
 standardPreset=standard;
 window.pocketHemini=standard;window.pocketNativeStory=standard;
 const rules=standard?structuredClone(stock.regex_scripts):[];
 for(const r of rules)if(typeof p.regexFlags?.[r.id]==='boolean')r.disabled=p.regexFlags[r.id];
 window.pocketPresetRegex=rules;
 o.extensions={...o.extensions,regex_scripts:rules};
 for(const key of presetKeys)o[key]=p[key]??stock[key];
 pm.setPrompts(prompts);
 o.prompt_order=structuredClone(stock.prompt_order);
 for(const row of o.prompt_order)row.order=structuredClone(list);
 pm.render(false);
 if(standard)mount();
}
function keep(){
 const regexFlags=Object.fromEntries(window.pocketPresetRegex.map(r=>[r.id,!!r.disabled]));
 const saved={engine:stock.name,stockVersion:standardPreset?stock.name:null,name:standardPreset?null:localStorage.getItem('presetName'),regexFlags};
 extension_settings.pocketReading=saved;
 try{localStorage.removeItem('pocketPreset')}catch{}
 st.saveSettingsDebounced();
}
function presets(){
 sheet('提示词预设','<div class="bar"><strong>'+escapeText(standardPreset?stock.name:extension_settings.pocketReading?.name)+'</strong>'+btn('restore','rotate-left',' 默认')+btn('newpreset','upload',' 导入')+'</div>'+(standardPreset?btn('panel','sliders',' Hemini 设置'):'')+(cut()?btn('legacy','book',' 原有故事记忆'):'')+'<p>开关会影响下一次回复。</p><input id="filter" type="search" placeholder="查找条目，如轻小说、对白"><div id="toggles"></div>');
 if($('#panel'))act('#panel',()=>{hide();hemini.open()});
 if($('#legacy'))act('#legacy',legacyMemory);
 act('#restore',()=>{applyPreset(stock);localStorage.removeItem('presetName');keep();presets();refreshStory()});
 act('#newpreset',()=>upload('.json',async f=>{
  try{const data=JSON.parse(await f.text());applyPreset(data);localStorage.setItem('presetName',f.name.replace(/\.json$/i,''));keep();presets();refreshStory()}catch{say('请选择含提示词和排序的 ST 聊天补全预设')}
 }));
 if(standardPreset){
  const label=document.createElement('label');
  label.innerHTML='<div>随卡补充变量规则<small>信任并启用脚本后生效。使用独立模型更新变量时可关闭。</small></div><input type="checkbox" role="switch">';
  const box=label.lastChild;box.checked=extension_settings.pocketAutoMVU!==false;
  box.onchange=()=>{extension_settings.pocketAutoMVU=box.checked;st.saveSettingsDebounced()};
  $('#toggles').append(label);
 }
 const rows=order().map(i=>[i,o.prompts.find(p=>p.identifier===i.identifier)]).filter(([,p])=>p);
 $('#filter').oninput=()=>{for(const label of $('#toggles').children)label.hidden=!label.textContent.toLowerCase().includes($('#filter').value.trim().toLowerCase())};
 for(const [item,p] of rows){
  const k=item.identifier;if(!p.marker&&!p.content&&['jailbreak','nsfw'].includes(k))continue;
  if(!p.content && !p.marker && p.name?.startsWith('--/'))continue;
  const label=document.createElement('label');label.innerHTML='<div>'+escapeText(p.name||labels[k]||k)+'</div><input type="checkbox" role="switch">';
  const box=label.lastChild;box.entry=item;box.checked=!!item.enabled;box.disabled=k==='chatHistory';box.onchange=()=>{if(standardPreset)switchEntry(order(),item,box.checked);else item.enabled=box.checked;
   keep();hemini?.syncQuickBar();for(const el of $('#toggles').querySelectorAll('input'))if(el.entry)el.checked=el.entry.enabled};
  $('#toggles').append(label)
 }
}
async function redo(){
 hide();
 if(busy()||st.chat.length<2)return say('请先发送消息并等待回复结束');
 if(st.chat.at(-1).is_user)return st.Generate('normal');
 // ST removes the previous reply before sending. Restore only that exact
 // position if the request failed without adding a replacement.
 const id=st.getCurrentChatId(),n=st.chat.length,anchor=st.chat[n-2];
 const prior=structuredClone(st.chat[n-1]);
 try{await st.Generate('regenerate')}
 finally{
  if(st.getCurrentChatId()===id&&st.chat.length===n-1&&st.chat.at(-1)===anchor){
   st.chat.push(prior);
   st.addOneMessage(prior);
   await st.saveChatConditional();
   fold();say('未收到新正文，已恢复原回复');
  }
 }
}
function tools(){
 if(busy())return say('请等待当前回复完成');
 sheet('故事选项',btn('changeModel','microchip','切换模型')+btn('cardPrefs','book-open','卡片设置 · 世界书')+(profile(current())?btn('pure','heart','纯爱救赎 · 新开一局'):'')+(st.chat.length===1&&st.chat[0].swipes?.length>1?btn('openings','book','选择开场'):btn('redo','rotate-right','重新生成'))+btn('rewind','code-branch','回溯到指定楼层')+btn('plain','align-left','查看上一条正文 · 纯文字')+btn('mem','book-open','故事记忆与总结')+btn('entries','list','预设条目与导入')+btn('history','clock-rotate-left','历史对话')+btn('fresh','pen','新建对话')+btn('personBtn','user','玩家称呼')+btn('manageScripts','puzzle-piece','卡片脚本')+btn('retryCard','rotate','重新加载本卡')+btn('switch','plug','切换连接'));
 act('#changeModel',switchModel);
 act('#cardPrefs',bookSettings);if($('#pure'))act('#pure',pureDialog);act('#manageScripts',manageScripts);act('#personBtn',rename);if($('#openings'))act('#openings',openings);else act('#redo',redo);
 act('#rewind',()=>rewindList());
 act('#plain',()=>{
  const last=st.chat.findLast(m=>!m.is_user&&!m.is_system);
  const text=last&&plainStory(last.mes);
  if(!text)return say('没有可显示的纯文字正文');
  sheet('纯文字正文','<div class="story"></div>');
  $('.entries .story').textContent=text;
 });
 act('#retryCard',reloadCard);act('#mem',memory);act('#entries',presets);act('#switch',()=>{hide();setup()});
 act('#history',async()=>{
  const chats=await st.getPastCharacterChats();sheet('历史对话','');
  for(const f of chats){const b=document.createElement('button');const name=f.file_name.replace(/\.jsonl$/,'');b.textContent=(name===st.getCurrentChatId()?'当前 · ':'')+name.replace(st.name2+' - ','')+' · '+(f.chat_items||0)+' 条';b.onclick=async()=>{if(busy())return;hide();if(name===st.getCurrentChatId())return;opening=true;try{await st.openCharacterChat(name);fold()}finally{opening=false;status()}};$('.entries').append(b)}
 });
 act('#fresh',()=>newSession(false))
}
export async function start(){
 root=document.createElement('div');root.id='pocket';root.innerHTML='<main></main><div id="shade" hidden></div><div id="msg" hidden></div>';document.body.append(root);
 window.pocketOpening=firstPage;
 window.pocketWorld=(...lists)=>{
  const world=current()?.extensions?.world;
  const spec=pureProfile();
  for(const list of lists)override(list,world,st.chat_metadata.pocketBook,spec);
 };
 view=root.firstChild;modal=$('#shade');note=$('#msg');
 window.pocketCompact=()=>standardPreset?undefined:compact();window.pocketCut=cut;window.pocketMemory=()=>{
  const earlier=cut()?record().text:'';
  const archive=standardPreset?[]:st.chat_metadata?.hemini_summary?.volumes?.filter(v=>!v.invalid&&v.to<st.chat.length).map(v=>v.summary);
  return [earlier,...(archive||[])].filter(Boolean).join('\n')
 };window.pocketBack=back;
 stock=await (await fetch('/pocket.json')).json();
 presetKeys=Object.keys(stock).filter(k=>!['name','regex_scripts','prompts','prompt_order'].includes(k));
 window.pocketAdapt=(chat,type)=>{
  const trusted=extension_settings.tavern_helper?.script?.enabled?.characters?.includes(st.characters[st.this_chid]?.avatar);
  if(standardPreset)adaptStory(chat,type,current(),trusted&&extension_settings.pocketAutoMVU!==false,stock);
 };
 const prefs=extension_settings.pocketReading;
 const saved=prefs?.engine===stock.name && o.prompts?.length && order().length;
 if(saved && prefs.name)localStorage.setItem('presetName',prefs.name);
 else localStorage.removeItem('presetName');
 if(!saved&&prefs?.name&&prefs.stockVersion==null&&!/^(?:NY|v0[.]86)/i.test(prefs.name))
  extension_settings.pocketPriorImport={name:prefs.name,prompts:o.prompts,prompt_order:o.prompt_order};
 try{
  applyPreset(saved?{...o,...prefs,prompt_order:[{order:order()}]}:stock);
 }catch(error){console.warn(error);applyPreset(stock)}
 keep();
 config=await post('/pocket/config');config.ready?gallery():setup();
 const retry=sessionStorage.getItem('pocketRetry');
 sessionStorage.removeItem('pocketRetry');
 if(retry&&config.ready){const i=st.characters.findIndex(x=>x?.avatar===retry);if(i>=0)await openBook(i,$('#books').children[i].firstElementChild)}
 bindRewind($('#chat'));
 watchStories($('#chat'),()=>st.chat,busy);
 st.eventSource.on(st.event_types.CHARACTER_MESSAGE_RENDERED,fold);
 st.eventSource.on(st.event_types.MESSAGE_SWIPED,fold);
 setInterval(scriptPrompt,400);setInterval(checkPanel,950);new MutationObserver(fold).observe($('#chat'),{childList:true});setInterval(()=>{if(playing())status()},500);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&back()){e.stopImmediatePropagation();e.preventDefault()}},true);
 document.body.classList.add('pocketReady')
 const notice=sessionStorage.getItem('pocketNotice');if(notice){sessionStorage.removeItem('pocketNotice');say(notice)}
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
 sheet('卡片脚本','<p>开场菜单、状态栏和 MVU 变量可能依赖这些脚本。脚本可以访问对话和外部网站，请只启用你信任的卡。</p><p>启用会自动重开这张卡。仅信任来源可靠的卡。</p><button id="scriptSwitch" class="primary">'+(enabled?'停用脚本':'信任并启用')+'</button>');
 act('#scriptSwitch',async()=>{
  if(enabled)list.splice(list.indexOf(ch.avatar),1);else list.push(ch.avatar);
  if(!settings.popuped.characters.includes(ch.avatar))settings.popuped.characters.push(ch.avatar);
  await st.saveSettings();if(!enabled)sessionStorage.setItem('pocketRetry',ch.avatar);location.reload()
 })
}

function current(){return st.characters[st.this_chid]?.data}
function pureProfile(){
 const data=current();
 return routeFor(data,st.chat_metadata,st.chat[0]?.mes)?profile(data):null;
}
async function newSession(pocketPure){
 if(busy()||st.isChatSaving)return say('请等当前对话保存完再试');
 if(pocketPure&&!profile(current()))return;
 hide();opening=true;status();
 try{
  await st.doNewChat({pocketPure});
  fold();
  if(pocketPure&&!st.chat_metadata.pocketPure)throw Error('route not saved');
  say('已新建对话，旧档可从历史对话打开');
 }finally{opening=false;status()}
}
function pureDialog(){
 const spec=profile(current());if(!spec)return;
 sheet('纯爱救赎','<p>'+(spec.native?'使用本卡自带的纯爱人设与开场。':'经典版没有内置纯爱设定，本局使用口袋酒馆的独立纯爱改编和新开场。')+'</p><p>屏蔽冲突设定和随卡附带的旧记录。原对话和原卡保持不变。</p><button class="primary" id="goPure">新建纯爱对话</button>');
 act('#goPure',()=>newSession(true))
}
async function bookSettings(){
 const id=st.getCurrentChatId(),world=current()?.extensions?.world;
 const book=world?await wi.loadWorldInfo(world):null;
 if(id!==st.getCurrentChatId()||!playing())return;
 const rows=Object.values(book?.entries||{}),spec=pureProfile();
 const saved=st.chat_metadata.pocketBook;
 const values={...(saved?.world===world?saved.values:{})};
 sheet('卡片设置','<div class="bar">'+btn('cardScripts','puzzle-piece',' 卡片脚本')+btn('reload','rotate',' 重新加载')+'</div><h3>世界书 · '+rows.length+' 条</h3><p>'+(rows.length?'仅当前对话生效。开启后仍要满足条目触发条件。':'这张卡没有可用的世界书。')+(spec?' 本局的纯爱设定已锁定。':'')+'</p>'+(rows.length?'<input id="filter" placeholder="搜索条目名称或关键词" type="search"><div id="bookList"></div><div id="bookActions">'+btn('restoreBook','undo',' 恢复默认')+'<button class="primary" id="saveBook">保存本局设置</button></div>':''));
 act('#cardScripts',manageScripts);act('#reload',reloadCard);
 if(!rows.length)return;
 const render=()=>{
  const query=$('#filter').value.trim().toLowerCase(),list=$('#bookList');list.replaceChildren();
  const batch=document.createDocumentFragment();
  for(const row of rows){
   const name=row.comment||row.key?.join('、')||'未命名条目 '+row.uid;
   if(query&&!(name+' '+(row.key||[]).join(' ')).toLowerCase().includes(query))continue;
   const label=document.createElement('label'),pin=locked(row,spec);
   const box=document.createElement('input');box.type='checkbox';box.setAttribute('role','switch');
   box.checked=pin??values[row.uid]??!row.disable;
   box.disabled=pin!==undefined;
   box.onchange=()=>{if(box.checked===!row.disable)delete values[row.uid];else values[row.uid]=box.checked};
   const text=document.createElement('span');text.textContent=name+(box.disabled?' · 纯爱锁定':'');
   label.append(text,box);batch.append(label)
  }
  list.append(batch);if(!list.children.length)list.textContent='没有匹配的条目';
 };
 $('#filter').oninput=render;render();
 act('#restoreBook',()=>{for(const k in values)delete values[k];render();say('已恢复默认，点击保存后生效')});
 act('#saveBook',async()=>{
  if(id!==st.getCurrentChatId()||busy()||st.isChatSaving)return say('请等当前对话保存结束再试');
  opening=true;
  const metadata=st.chat_metadata;
  try{
   const next={world,values:{...values}};
   await st.saveChat({withMetadata:{pocketBook:next}});
   metadata.pocketBook=next;
   hide();say('已保存，从下一条消息生效');
  }finally{opening=false}
 })
}
function reloadCard(){
 if(busy()||st.isChatSaving)return say('请等待生成和保存完成');
 const ch=st.characters[st.this_chid];if(!ch)return;
 sessionStorage.setItem('pocketRetry',ch.avatar);location.reload()
}
let watchKey='',since=0;
function checkPanel(){
 const first=st.chat[0]?.mes?.replace(/<StatusPlaceHolderImpl\s*\/>/gi,'').trim();
 const watching=playing()&&!busy()&&st.chat.length===1&&/^【(?:【】|[^【】\n]{1,30})】$/.test(first||'');
 const id=watching?st.getCurrentChatId():'',banner=$('#panelAlert');
 const mounted=watching&&[...document.querySelectorAll('#chat .mes_text iframe')].some(f=>f.offsetHeight>60&&f.offsetWidth>60&&(!f.contentDocument||f.contentDocument.body?.childElementCount));
 if(!id||id!==watchKey||mounted){
  watchKey=id;since=Date.now();banner?.remove();return
 }
 if(Date.now()-since<5500||banner||document.querySelector('.TH-popup .popup'))return;
 const ch=st.characters[st.this_chid],scripts=SillyTavern.getContext().extensionSettings.tavern_helper?.script;
 const disabled=ch?.data?.extensions?.tavern_helper&&scripts&&!scripts.enabled.characters.includes(ch.avatar);
 const el=document.createElement('aside');el.id='panelAlert';
 el.innerHTML='<strong>开场界面还没显示</strong><p>'+(disabled?'这张卡的互动脚本未启用。请先确认你信任这张卡。':'开场组件可能仍在加载。可检查网络或重新加载本卡。')+'</p>'+btn('repairPanel',disabled?'puzzle-piece':'rotate',disabled?' 检查脚本':' 重新加载')+btn('dismissPanel','xmark',' 忽略');
 root.append(el);
 act('#repairPanel',disabled?manageScripts:reloadCard);act('#dismissPanel',()=>{el.hidden=true})
}
async function changeCard(avatar,action){
 if(importing||busy()||st.isChatSaving)return say('请等保存结束后再试');
 importing=true;
 try{
  await post('/pocket/trash',{avatar,action});
  if(action==='purge'){await recycle();return}
  // Reload so ST cannot retain a selected character index from the previous shelf.
  sessionStorage.setItem('pocketNotice',action==='remove'?'卡片已移入回收站，聊天已保留':'已恢复，可在历史对话中找回旧档');
  location.reload()
 }catch(err){say(err.message)}finally{importing=false}
}
function removeDialog(ch,title){
 if(importing||busy())return;
 sheet('删除角色卡','<strong>'+escapeText(title)+'</strong><p>'+escapeText(ch.avatar)+'</p><p>仅将这张卡移入回收站，保留聊天、世界书和同名的其他版本。可从书架下方恢复。</p>'+btn('keepCard','arrow-left',' 取消')+btn('confirmTrash','trash-can',' 移入回收站'));
 act('#keepCard',hide);act('#confirmTrash',()=>changeCard(ch.avatar,'remove'));
}
async function recycle(){
 const {files}=await post('/pocket/trash',{action:'list'});
 sheet('回收站',files.length?'<p>恢复后可继续原来的聊天。永久删除只清除卡片文件。</p>':'<p>回收站为空。</p>');
 for(const avatar of files){
  const row=document.createElement('div');row.className='trashRow';
  const title=document.createElement('strong');title.textContent=avatar;
  const restore=document.createElement('button');restore.textContent='恢复';restore.onclick=()=>changeCard(avatar,'restore');
  const purge=document.createElement('button');purge.textContent='永久删除';purge.className='removeForever';
  purge.onclick=()=>{
   sheet('永久删除卡片？','<strong>'+escapeText(avatar)+'</strong><p>永久删除后无法从回收站恢复。旧聊天仍保留，继续游玩需要同文件名的原卡。</p>'+btn('keepTrash','arrow-left',' 返回')+btn('confirmTrash','trash-can',' 确认永久删除'));
   act('#keepTrash',recycle);act('#confirmTrash',()=>changeCard(avatar,'purge'));
  };
  row.append(title,restore,purge);$('.entries').append(row);
 }
}

function excerpt(item){
 const raw=String(item.mes||'');
 return String(item.name||'')+' · '+(plainStory(raw)||'互动界面或状态消息').replace(/\s+/g,' ').slice(0,62);
}
function rewindList(end=st.chat.length){
 if(busy())return say('请等当前回复完成');
 sheet('回溯到指定楼层','<p>选择一个位置，从那里另开分支。原对话会保留。也可以长按聊天正文。</p><div id="timeline"></div>');
 const list=$('#timeline');
 function more(){
  const start=Math.max(0,end-36);
  for(let i=end-1;i>=start;i--){
   const m=st.chat[i];if(m.is_system&&!m.extra?.hemini_archive)continue;
   const b=document.createElement('button');b.textContent='#'+i+'　'+excerpt(m);
   b.onclick=()=>rewindDialog(i);list.append(b);
  }
  end=start;
  if(end>0){
   const b=document.createElement('button');b.textContent='查看更早的楼层';
   b.onclick=()=>{b.remove();more()};list.append(b);
  }
 }
 more();
}
function rewindDialog(index){
 const item=st.chat[index],id=st.getCurrentChatId();
 if(!item||busy()||!playing())return;
 const before=index>0?btn('rewindBefore','rotate-left','回到这条之前'):'';
 sheet('回溯 · #'+index,'<p>'+escapeText(excerpt(item))+'</p><p>在新分支继续，原对话保存在「历史对话」。超出回溯点的总结会从分支移除。旧存档只能恢复已记录的变量。</p>'+before+btn('rewindAfter','code-branch','保留这条，从这里继续')+btn('chooseFloor','list','选择其他楼层'));
 act('#chooseFloor',()=>rewindList());
 async function run(last){
  if(busy())return say('请等当前回复和保存完成');
  if(st.getCurrentChatId()!==id||st.chat[index]!==item)return say('对话已变化，请重新选择');
  opening=true;status();
  try{
   await st.saveChatConditional();
   if(st.isChatSaving||st.isGenerating()||st.getCurrentChatId()!==id||st.chat[index]!==item)return say('对话已变化，请重新选择');
   const name=await branchChat(last);
   if(!name||st.getCurrentChatId()!==name)throw Error();
   fold();hide();say('已回到 #'+last+'，原对话已保留');
  }catch{say('未能打开分支，请从历史对话查看')}
  finally{opening=false;status()}
 }
 if(index>0)act('#rewindBefore',()=>run(index-1));
 act('#rewindAfter',()=>run(index));
}
function bindRewind(chat){
 let timer,x,y;
 function cancel(){clearTimeout(timer)}
 chat.addEventListener('pointerdown',e=>{
  cancel();
  const m=e.target.closest('.mes[mesid]');
  if(!m||!e.isPrimary||e.button!==0||busy()||e.target.closest('button,input,a,summary,iframe,.swipe_left,.swipe_right'))return;
  x=e.clientX;y=e.clientY;
  timer=setTimeout(()=>{
   if(!m.isConnected||!modal.hidden)return;
   window.getSelection()?.removeAllRanges();
   rewindDialog(Number(m.getAttribute('mesid')));
  },520);
 });
 chat.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>10)cancel()});
 for(const evt of ['pointercancel','pointerup','scroll'])chat.addEventListener(evt,cancel,{passive:true});
 chat.addEventListener('contextmenu',e=>{
  const row=e.target.closest('.mes[mesid]');
  if(!row||e.target.closest('a,img,input,textarea,button'))return;
  cancel();e.preventDefault();
  if(modal.hidden)rewindDialog(Number(row.getAttribute('mesid')));
 });
}
