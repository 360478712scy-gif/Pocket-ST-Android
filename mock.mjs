import assert from 'node:assert/strict';
import fs from 'node:fs';
globalThis.DATA_ROOT='./build/testdata';fs.mkdirSync(DATA_ROOT,{recursive:true});
const {pocket}=await import('./build/st/src/pocket.js');
const routes={};pocket({post:(url,cb)=>routes[url]=cb,use:()=>{}});
let response;
const res={json:x=>response=x,status(n){this.code=n;return this},once(){},type(){},end(s){response=s}};
const config=routes['/pocket/config'];
config({body:{url:'http://invalid.com',key:'bad'}},res);assert.equal(res.code,400);
config({body:{url:'https://example.invalid/v1/chat/completions',key:'mock'}},res);assert.deepEqual(response,{url:'https://example.invalid/v1',ready:true});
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
console.log('PASS HTTPS, URL normalization, credentials, model lock, streams, summary and truncation');
