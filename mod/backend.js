import {cardTrash} from "./pocket.trash.js";
import fs from 'node:fs';
import path from 'node:path';
import {Readable} from 'node:stream';
import {vertex,VertexError} from './pocket-vertex.js';
const defaultModel='gemini-4-hydrogen';
const chosen=(c,direct=c.provider==='vertex')=>(direct?c.vertexModel:c.relayModel)||defaultModel;
function validModel(id,direct){
 if(typeof id!=='string'||id.length>200||!id||/^(sk-|AIza|Bearer )/i.test(id))return false;
 return direct?/^gemini-[a-zA-Z0-9._-]+$/.test(id):/^[\p{L}\p{N}][\p{L}\p{N}._:+@/()\[\] -]*$/u.test(id);
}
const file=path.join(globalThis.DATA_ROOT,'pocket.json');
const config=()=>fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
export function lock(req,res,next){
 const token=process.env.POCKET_TOKEN;
 if(!token||!req.headers.cookie?.split(/;\s*/).includes('pocket='+token)||req.headers.host!=='127.0.0.1:'+globalThis.COMMAND_LINE_ARGS.port)return res.sendStatus(403);
 if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host&&req.method!=='GET')return res.sendStatus(403);
 if(/^\/(?:proxy|api\/(?:extensions\/(?:install|update|delete|move)|plugins|backends\/(?:kobold|text-completions)|google|anthropic|sd|horde|openrouter|nanogpt|novelai|vector|translate|search|extra|openai|content\/importURL))\b/i.test(req.path))return res.sendStatus(403);
 next()
}
function address(s){
 const url=new URL(s.trim());
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error();
 let p=url.pathname.replace(/\/+$/,'').replace(/\/chat\/completions$/i,'');
 url.pathname=p||'/v1';return url.href;
}
// Only show local messages. A relay error may echo a key, a prompt or HTML.
const blockedText='服务拦截了这次回复，请调整内容后重试';
function blocked(data){
 const c=data?.choices?.[0];
 return data?.promptFeedback?.blockReason||c?.message?.refusal||
  /content.?filter|content.policy|safety|blocked.by|prohibited.content|安全策略|内容审核|拦截/i.test([c?.finish_reason,data?.error?.code,data?.error?.type,data?.error?.message,data?.message].join(' '));
}
async function relayFailure(r,model){
 const fallback=({401:'密钥无效，请重新填写',403:'中转站拒绝了请求，请检查权限',404:'找不到接口，请核对中转地址和模型权限',429:'请求过多或余额不足，请稍后再试'})[r.status]||'中转站返回 '+r.status;
 if(r.status>=300&&r.status<400){await r.body?.cancel();return '中转地址发生跳转，请填写最终的 HTTPS 接口地址'}
 if([400,403,404,422,503].includes(r.status)){
  const data=await r.json().catch(()=>null);
  if(blocked(data))return blockedText;
  const reason=String(data?.error?.message||data?.message||'');
  if(/不支持该模型|模型不存在|无可用渠道|model[_ ]not[_ ]found|unsupported model|model.*(?:not supported|does not exist|not available)/i.test(reason)||data?.error?.code==='model_not_found')
   return '当前线路无法使用所选模型（'+r.status+'）。请确认密钥分组支持 '+model+'，或返回书架更换中转站。';
  if(/context_length_exceeded|context length|上下文长度/i.test(reason))return '超过中转站的上下文限制，请先做大总结';
 }else await r.body?.cancel();
 return fallback;
}
function networkFailure(e){
 const code=e.cause?.code||e.code||'';
 if(['ENOTFOUND','EAI_AGAIN'].includes(code))return '无法解析中转站域名，请检查地址和手机网络';
 if(/CERT|TLS|SSL|SELF_SIGNED/.test(code))return '中转站 HTTPS 证书或握手异常，请检查手机时间和地址';
 if(['ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT'].includes(code))return '连接中转站超时，请检查网络后重试';
 if(['ECONNRESET','UND_ERR_SOCKET'].includes(code))return '与中转站的连接中断，请稍后重试';
 if(e instanceof SyntaxError)return '中转站返回的内容格式异常，请检查 OpenAI 兼容接口地址';
 return '连接失败，请检查网络和中转地址';
}
export function pocket(app){
 app.post("/pocket/trash",cardTrash);
 app.post('/pocket/config',(req,res)=>{
  if(req.body.url!==undefined||req.body.provider!==undefined){
   const direct=req.body.provider==='vertex';
   try{
    if(![undefined,'relay','vertex'].includes(req.body.provider))throw Error();
    const old=config(),url=direct?(old.url||''):address(req.body.url);
    const saved=direct?old.vertexKey:(old.url===url?old.key:null);
    const key=String(req.body.key||'').trim()||saved;
    if(!key||/[^\x21-\x7e]/.test(key)||(direct&&key.startsWith('sk-')))throw Error();
    const model=req.body.model===undefined?chosen(old,direct):String(req.body.model).trim();
    if(!validModel(model,direct)||model===key)return res.status(400).json({message:'请检查模型 ID'});
    const next=direct?{...old,provider:'vertex',vertexKey:key,vertexModel:model}:{...old,provider:'relay',url,key,relayModel:model};
    fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600});fs.renameSync(file+'.tmp',file);
   }catch{return res.status(400).json({message:direct?'请填写 Vertex AI 的 Google Cloud API Key':'请填写 HTTPS 中转地址和有效的 API Key'})}
  }
  const c=config(),provider=c.provider||'relay';
  res.json({url:c.url||'',provider,relayModel:chosen(c,false),vertexModel:chosen(c,true),ready:provider==='vertex'?!!c.vertexKey:!!c.key,relaySaved:!!c.key,vertexSaved:!!c.vertexKey})
 });
 // Discovery never changes the saved connection. Only reuse a relay key at its exact saved URL.
 app.post('/pocket/models',async(req,res)=>{
  const c=config();
  let url;
  try{url=address(req.body.url)}catch{return res.status(400).json({message:'请先填写正确的 HTTPS 中转地址'})}
  const key=String(req.body.key||'').trim()||(url===c.url?c.key:null);
  if(!key||/[^\x21-\x7e]/.test(key))return res.status(400).json({message:'请先填写该站的密钥'});
  try{
   const r=await fetch(url+'/models',{headers:{Authorization:'Bearer '+key},redirect:'error',signal:AbortSignal.timeout(12000)});
   if(!r.ok){
    await r.body?.cancel();
    return res.status(502).json({message:[401,403].includes(r.status)?'中转站拒绝读取列表，请检查密钥和权限':'中转站未提供列表（HTTP '+r.status+'）'});
   }
   const data=await r.json();
   const rows=Array.isArray(data)?data:(data?.data??data?.models);
   const ids=[...new Set(rows.map(v=>typeof v==='string'?v:v?.id).filter(v=>validModel(v,false)&&v!==key))];
   if(!ids.length)throw Error();
   res.json({ids});
  }catch(e){return res.status(502).json({message:e.name==='TimeoutError'?'获取列表超时':e.cause?.code?networkFailure(e):'没有读取到可用的模型 ID'})}
 });
 const root='/api/backends/chat-completions';
 app.post(root+'/status',(req,res)=>res.json({data:[{id:chosen(config())}]}));
 async function invoke(req,res){
  const sum=req.path==='/pocket/summary',c=config();
  const direct=c.provider==='vertex';
  if(!(direct?c.vertexKey:c.key))return res.status(400).json({error:{message:'请先设置连接'}});
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),150000);
  res.once('close',()=>controller.abort());
  try{
   const b=req.body;
   const messages=sum?[{role:'system',content:String(b.systemPrompt||'请概括前情，保留人物关系、事件、物品与未决事项。')},{role:'user',content:String(b.text)}]:b.messages;
   if(!Array.isArray(messages)||!messages.length)throw Error('缺少消息');
   const model=sum && b.model!==undefined ? b.model : chosen(c);
   if(!validModel(model,direct)||model===(direct?c.vertexKey:c.key))return res.status(400).json({message:'请检查总结模型 ID'});
   const payload={model,messages,stream:!sum&&!!b.stream,max_tokens:sum?4096:Math.min(8192,Number.isInteger(b.max_tokens)&&b.max_tokens>0?b.max_tokens:8192)};
   if(!sum)for(const k of ['temperature','top_p','frequency_penalty','presence_penalty','tools','tool_choice','response_format','stop'])if(b[k]!=null)payload[k]=b[k];
   if(direct)return await vertex(payload,c.vertexKey,controller.signal,res,sum);
   const r=await fetch(c.url+'/chat/completions',{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+c.key,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
   if(!r.ok)return res.status(502).json({error:{message:await relayFailure(r,model)}});
   if(!sum&&payload.stream&&r.headers.get('content-type')?.includes('text/event-stream')){
    res.type('text/event-stream');res.set('Cache-Control','no-store, no-transform');res.flushHeaders();
    const source=Readable.fromWeb(r.body);source.on('error',()=>res.destroy());source.pipe(res);
    await new Promise(ok=>source.on('close',ok));return
   }
   const data=await r.json(),choice=data.choices?.[0],content=choice?.message?.content;
   if(sum){
    if(!content?.trim()||choice.finish_reason!=='stop')throw Error('总结未完整返回，原楼层已保留');
    return res.json({text:content})
   }
   if(!content&&blocked(data))return res.status(502).json({error:{message:blockedText}});
   if(!choice)throw Error('中转站未返回有效内容');
   if(payload.stream){
    res.type('text/event-stream');return res.end('data: '+JSON.stringify({choices:[{index:0,delta:choice.message,finish_reason:choice.finish_reason}]})+'\n\ndata: [DONE]\n\n')
   }
   res.json(data)
  }catch(e){
   const message=controller.signal.aborted?'请求超时，请重试':e instanceof VertexError||['缺少消息','总结未完整返回，原楼层已保留','中转站未返回有效内容'].includes(e.message)?e.message:networkFailure(e).replaceAll('中转站',direct?'Vertex':'中转站');
   if(!res.headersSent)res.status(502).json({error:{message}})
   else if(direct&&!res.destroyed&&!res.writableEnded)res.end('data: '+JSON.stringify({error:{message}})+'\n\ndata: [DONE]\n\n');
  }finally{clearTimeout(timer)}
 }
 app.post(root+'/generate',invoke);app.post('/pocket/summary',invoke);
 app.use(root,(req,res,next)=>req.path==='/bias'||req.path==='/process'?next():res.sendStatus(403));
}
// Keep the server tied to this Activity's process even on Android process eviction.
if(process.env.POCKET_ANDROID==='1'){
 process.stdin.resume();
 process.stdin.on('end',()=>process.exit(0));
}
