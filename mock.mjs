import assert from 'node:assert/strict';
import fs from 'node:fs';
globalThis.DATA_ROOT=fs.mkdtempSync('./build/testdata-');process.on('exit',()=>fs.rmSync(DATA_ROOT,{recursive:true,force:true}));
const {pocket}=await import('./build/st/src/pocket.js');
const routes={};pocket({post:(url,cb)=>routes[url]=cb,use:()=>{}});
let response;
const res={json:x=>response=x,status(n){this.code=n;return this},once(){},type(){},end(s){response=s}};
const config=routes['/pocket/config'];
config({body:{url:'http://invalid.com',key:'bad'}},res);assert.equal(res.code,400);
config({body:{url:'https://example.invalid/v1/chat/completions',key:'mock'}},res);assert.deepEqual(response,{url:'https://example.invalid/v1',ready:true,provider:'relay',relayModel:'gemini-4-hydrogen',vertexModel:'gemini-4-hydrogen',relaySaved:true,vertexSaved:false});
const url='/api/backends/chat-completions/generate';
let broken=false;
globalThis.fetch=async(u,init)=>{
 assert.equal(u,'https://example.invalid/v1/chat/completions');assert.equal(init.headers.Authorization,'Bearer mock');
 const payload=JSON.parse(init.body);assert.equal(payload.model,'gemini-4-hydrogen');
 return Response.json({choices:[{message:{content:'ok'},finish_reason:broken?'length':'stop'}]})
};
await routes[url]({path:url,body:{model:'unsupported',stream:true,messages:[{role:'user',content:'hi'}]}},res);
assert.match(response,/DONE/);
const path='/pocket/summary';await routes[path]({path,body:{text:'hi'}},res);assert.equal(response.text,'ok');
broken=true;await routes[path]({path,body:{text:'hi'}},res);assert.equal(res.code,502);
console.log('PASS HTTPS, URL normalization, credentials, default model, streams, summary and truncation');
async function failure(reply,pattern){
 globalThis.fetch=reply;
 await routes[url]({path:url,body:{messages:[{role:'user',content:'test'}]}},res);
 assert.equal(res.code,502);assert.match(response.error.message,pattern);assert.doesNotMatch(response.error.message,/SECRET/);
}
await failure(()=>Response.json({error:{message:'当前服务暂不支持该模型，请选择其他模型 SECRET'}},{status:400}),/gemini-4-hydrogen/);
await failure(()=>new Response(null,{status:302}),/跳转/);
await failure(()=>new Response('SECRET',{status:401}),/密钥无效/);
await failure(()=>new Response('<html>SECRET'),/格式异常/);
await failure(()=>{throw new TypeError('SECRET',{cause:{code:'ENOTFOUND'}})},/域名/);
await failure(()=>Response.json({error:{code:'content_filter',message:'SECRET'}},{status:400}),/拦截/);
await failure(()=>Response.json({choices:[{message:{refusal:'SECRET'}}]}),/拦截/);
console.log('PASS relay errors and redaction');

// Exercise the same routes the WebView calls, including switching from a 0.2.0 config.
fs.writeFileSync(DATA_ROOT+'/pocket.json',JSON.stringify({url:'https://example.invalid/v1',key:'old-relay'}));
config({body:{}},res);assert.equal(response.provider,'relay');assert.equal(response.ready,true);
config({body:{provider:'vertex',key:'sk-relay'}},res);assert.equal(res.code,400);
config({body:{provider:'vertex',url:'https://example.invalid/steal',key:'vertex-test'}},res);
assert.equal(response.provider,'vertex');assert.equal(response.ready,true);
assert(!JSON.stringify(response).includes('vertex-test'));
const req={path:url,body:{model:'wrong',messages:[{role:'system',content:'规则'},{role:'user',content:'你好'},{role:'assistant',content:'你好呀'},{role:'system',content:'场景'},{role:'user',content:'继续'}],stream:true}};
const route='https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-4-hydrogen:';
let sent=0,stream='',cut=false;
const fragment=(text,finishReason)=>({candidates:[{content:{parts:[{thought:true,text:'HIDDEN'},{text}]},finishReason}]});
globalThis.fetch=async(u,init)=>{
 sent++;const p=JSON.parse(init.body);
 assert.equal(init.headers['x-goog-api-key'],'vertex-test');assert(!init.headers.Authorization);
 assert.equal(init.redirect,'error');assert.equal(init.method,'POST');
 if(p.generationConfig.maxOutputTokens===4096){
  assert.equal(u,route+'generateContent');return Response.json(fragment('记忆',cut?'MAX_TOKENS':'STOP'));
 }
 assert.equal(p.systemInstruction.parts[0].text,'规则');
 assert.deepEqual(p.contents.map(x=>x.role),['user','model','user']);assert.equal(p.contents[2].parts.at(-1).text,'继续');
 assert.equal(u,route+(req.body.stream?'streamGenerateContent?alt=sse':'generateContent'));
 if(!req.body.stream)return Response.json(fragment('你好','STOP'));
 const parts=[fragment('你'),fragment('好','STOP')];
 const raw=new TextEncoder().encode(parts.map(x=>'data: '+JSON.stringify(x)+'\r\n\r\n').join(''));
 return new Response(new ReadableStream({start(c){for(let i=0;i<raw.length;i+=2)c.enqueue(raw.slice(i,i+2));c.close()}}),{headers:{'content-type':'text/event-stream; charset=utf-8'}});
};
const sres={...res,set(){},write(s){this.headersSent=true;stream+=s;return true},end(s){stream+=s}};
await routes[url](req,sres);
assert.match(stream,/你.*好.*stop.*DONE/s);assert(!stream.includes('HIDDEN'));
req.body.stream=false;await routes[url](req,res);assert.equal(response.choices[0].message.content,'你好');
await routes[path]({path,body:{text:'旧楼层'}},res);assert.equal(response.text,'记忆');
cut=true;await routes[path]({path,body:{text:'旧楼层'}},res);assert.match(response.error.message,/原楼层已保留/);
assert.equal(sent,4);
await failure(()=>Response.json({candidates:[{finishReason:'SAFETY'}]}),/拦截/);
for(const status of [400,403,429,503]){
 let count=0;await failure(()=>{count++;return Response.json({error:{message:'SECRET'}},{status})},/Vertex/);
 assert.equal(count,1);
}
config({body:{provider:'relay',url:'https://other.invalid',key:''}},res);assert.equal(res.code,400);
config({body:{provider:'relay',url:'https://example.invalid/v1',key:''}},res);
assert.equal(response.provider,'relay');
globalThis.fetch=async(u,init)=>{
 assert.equal(u,'https://example.invalid/v1/chat/completions');assert.equal(init.headers.Authorization,'Bearer old-relay');
 assert(!init.headers['x-goog-api-key']);return Response.json({choices:[{message:{content:'relay'}}]});
};
await routes[url](req,res);assert.equal(response.choices[0].message.content,'relay');
config({body:{provider:'vertex',key:''}},res);assert.equal(response.provider,'vertex');assert.equal(response.ready,true);
console.log('PASS Vertex URL, credentials, Chinese SSE, JSON, summary, failure isolation, relay migration');
const {previewText}=await import('./build/st/public/pocket.stream.js');
assert.equal(previewText('<thinking>private'), '');
assert.equal(previewText('<scene_time>clock</scene_time><now_plot>雨停了。</now_plot><action>A'), '雨停了。');
assert.equal(previewText('你好\n<UpdateVariable>secret'), '你好');
assert.equal(previewText('正文<!--private'), '正文');
console.log('PASS text preview');

const list=routes['/pocket/models'];
let lookups=0;
globalThis.fetch=async(u,init)=>{
 lookups++;assert.equal(u,'https://example.invalid/v1/models');
 assert.equal(init.headers.Authorization,'Bearer old-relay');
 assert.equal(init.redirect,'error');
 return Response.json({data:[{id:'test/alpha:free'},{id:'test/alpha:free'},{id:'gemini-4-neon'},{id:'old-relay'},{id:'<invalid>'}]});
};
await list({body:{url:'https://other.invalid/v1'}},res);
assert.equal(lookups,0);
await list({body:{url:'https://example.invalid/v1/'}},res);
assert.equal(lookups,1);
assert.deepEqual(response.ids,['test/alpha:free','gemini-4-neon']);
globalThis.fetch=async()=>Response.json({object:'list',data:[{id:'gemini-4-hydrogen-free',object:'model',display_name:'Gemini 4 Hydrogen福利版'}]});
await list({body:{url:'https://example.invalid/v1'}},res);
assert.deepEqual(response.ids,['gemini-4-hydrogen-free']);
config({body:{}},res);assert.equal(response.provider,'vertex');
config({body:{provider:'vertex',model:'gemini-bad/path'}},res);
assert.match(response.message,/ID/);
config({body:{provider:'vertex',model:'gemini-2.5-flash'}},res);
assert.equal(response.vertexModel,'gemini-2.5-flash');
let used=[];
globalThis.fetch=async(u,init)=>{
 used.push(u);
 return Response.json({candidates:[{content:{parts:[{text:'OK'}]},finishReason:'STOP'}]});
};
await routes[url](req,res);await routes[path]({path,body:{text:'test'}},res);
assert.deepEqual(used,Array(2).fill('https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent'));
config({body:{provider:'relay',url:'https://example.invalid/v1',model:'test/alpha:free'}},res);
assert.equal(response.relayModel,'test/alpha:free');
assert.equal(response.vertexModel,'gemini-2.5-flash');
routes['/api/backends/chat-completions/status']({},res);
assert.equal(response.data[0].id,'test/alpha:free');
used=[];
globalThis.fetch=async(u,init)=>{
 used.push(JSON.parse(init.body).model);
 return Response.json({choices:[{message:{content:'OK'},finish_reason:'stop'}]});
};
await routes[url](req,res);await routes[path]({path,body:{text:'test'}},res);
assert.deepEqual(used,['test/alpha:free','test/alpha:free']);
console.log('PASS model discovery, independent selection, chat + summary for both routes');
