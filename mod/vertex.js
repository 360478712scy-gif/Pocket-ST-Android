// Vertex AI express mode. Never derive the destination from a relay URL.
import { once } from 'node:events';
const endpoint='https://aiplatform.googleapis.com/v1/publishers/google/models/';
export class VertexError extends Error {}
function errorFor(status){
 return new VertexError(({
  400:'Vertex 未接受请求，请确认使用 Vertex AI 的 Google Cloud API Key，并检查上下文长度。',
  401:'Vertex 密钥无效，请重新填写 Google Cloud API Key。',
  403:'Vertex 拒绝了请求，请检查密钥限制、API 启用状态和项目权限。',
  404:'当前 Vertex 项目无法使用这个模型，请检查模型 ID 和权限。',
  429:'Vertex 配额不足或请求过于频繁，请稍后重试。',
  503:'Vertex 暂时繁忙，请稍后重试。'
 })[status]||'Vertex 请求失败（'+status+'）');
}
function partsOf(content){
 if(typeof content==='string')return content.trim()?[{text:content}]:[];
 if(!Array.isArray(content))return [];
 return content.flatMap(p=>{
  if(p?.type==='text')return p.text?.trim()?[{text:p.text}]:[];
  const image=p?.image_url?.url?.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if(image)return [{inlineData:{mimeType:image[1],data:image[2]}}];
  throw new VertexError('这条消息含有暂不支持的附件，请改用文字或本地图片。');
 });
}
export function toVertex(p){
 const contents=[],instructions=[];
 for(const m of p.messages){
  const parts=partsOf(m.content);
  if(!parts.length)continue;
  const system=m.role==='system'||m.role==='developer';
  if(system&&!contents.length){instructions.push(...parts);continue}
  // Preserve the order of depth-injected lore, history and post-history prompts.
  if(system)parts.unshift({text:'[系统提示]\n'});
  const role=m.role==='assistant'?'model':'user';
  if(role==='model'&&!contents.length)contents.push({role:'user',parts:[{text:'开始故事。'}]});
  if(contents.at(-1)?.role===role)contents.at(-1).parts.push({text:'\n\n'},...parts);
  else contents.push({role,parts});
 }
 if(contents.at(-1)?.role!=='user')contents.push({role:'user',parts:[{text:'请继续。'}]});
 const generationConfig={maxOutputTokens:p.max_tokens};
 if(Number.isFinite(p.temperature))generationConfig.temperature=Math.max(0,Math.min(2,p.temperature));
 if(p.top_p>0&&p.top_p<=1)generationConfig.topP=p.top_p;
 const stops=[p.stop].flat().filter(s=>typeof s==='string'&&s.length).slice(0,5);
 if(stops.length)generationConfig.stopSequences=stops;
 if(['json_object','json_schema'].includes(p.response_format?.type)){
  generationConfig.responseMimeType='application/json';
  if(p.response_format.json_schema?.schema)generationConfig.responseJsonSchema=p.response_format.json_schema.schema;
 }
 const body={contents,generationConfig};
 if(instructions.length)body.systemInstruction={parts:instructions};
 return body;
}
function unpack(frame){
 if(frame.error)throw errorFor(Number(frame.error.code)||502);
 if(frame.promptFeedback?.blockReason)throw new VertexError('Vertex 未接受本次输入，请调整内容后重试。');
 const c=frame.candidates?.[0];
 const text=(c?.content?.parts||[]).filter(p=>!p.thought&&typeof p.text==='string').map(p=>p.text).join('');
 const reason=c?.finishReason;
 if(['SAFETY','RECITATION','BLOCKLIST','PROHIBITED_CONTENT','SPII','IMAGE_SAFETY','IMAGE_PROHIBITED_CONTENT'].includes(reason))throw new VertexError('Vertex 拦截了这次回复，请调整内容后重试。');
 if(reason&&reason!=='STOP'&&reason!=='MAX_TOKENS')throw new VertexError('Vertex 中止了本次生成，请调整内容后重试。');
 return {text,finish:reason==='STOP'?'stop':reason==='MAX_TOKENS'?'length':null};
}
async function* frames(stream){
 const decoder=new TextDecoder();
 let buffer='';
 for await(const chunk of stream){
  buffer+=decoder.decode(chunk,{stream:true});
  let match;
  while((match=/\r?\n\r?\n/.exec(buffer))){
   const event=buffer.slice(0,match.index);
   buffer=buffer.slice(match.index+match[0].length);
   const data=event.split(/\r?\n/).filter(x=>x.startsWith('data:')).map(x=>x.slice(5).trimStart()).join('\n');
   if(data&&data!=='[DONE]')yield JSON.parse(data);
  }
 }
 buffer+=decoder.decode();
 if(buffer.trim().startsWith('data:'))yield JSON.parse(buffer.trim().slice(5));
}
export async function vertex(p,key,signal,res,sum){
 const url=endpoint+encodeURIComponent(p.model)+':'+(p.stream?'streamGenerateContent?alt=sse':'generateContent');
 const r=await fetch(url,{method:'POST',signal,redirect:'error',headers:{'x-goog-api-key':key,'Content-Type':'application/json'},body:JSON.stringify(toVertex(p))});
 if(!r.ok){await r.body?.cancel();throw errorFor(r.status)}
 const sse=r.headers.get('content-type')?.includes('text/event-stream');
 const events=sse?frames(r.body):[await r.json()];
 let content='',finish=null;
 for await(const frame of events){
  const part=unpack(frame);
  if(part.finish)finish=part.finish;
  if(!part.text)continue;
  content+=part.text;
  if(p.stream){
   if(!res.headersSent){res.type('text/event-stream');res.set('Cache-Control','no-store, no-transform')}
   const event={choices:[{index:0,delta:{content:part.text},finish_reason:null}]};
   if(!res.write('data: '+JSON.stringify(event)+'\n\n'))await once(res,'drain',{signal});
  }
 }
 if(sum&&(!content.trim()||finish!=='stop'))throw new VertexError('总结未完整返回，原楼层已保留');
 if(!content.trim())throw new VertexError('Vertex 未返回正文，请重试。');
 if(!finish)throw new VertexError('Vertex 回复意外中断，请重试。');
 if(sum)return res.json({text:content});
 if(!p.stream)return res.json({choices:[{index:0,message:{role:'assistant',content},finish_reason:finish}]});
 const end={choices:[{index:0,delta:{},finish_reason:finish}]};
 return res.end('data: '+JSON.stringify(end)+'\n\ndata: [DONE]\n\n');
}
