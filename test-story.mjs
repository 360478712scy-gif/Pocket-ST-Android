import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const js=readFileSync('mod/pocket.story.js','utf8');
const {singleStory,plainStory}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const card={placement:[2],markdownOnly:true,findRegex:'<content>([\\s\\S]*?)<\\/content>',replaceString:'<html>UI</html>'};
const plot=t=>'<now_plot>'+t+'</now_plot>';
const book=t=>'<content>'+t+'</content>';
const story='窗边亮着一盏灯。';
const meta='<status>1</status><options>2</options><UpdateVariable>3</UpdateVariable>';
for(const nested of [plot(book(story)),book(plot(story))]){
    assert.equal(singleStory(nested+meta,[card]),book(story)+meta);
    assert.equal(plainStory('<draft>ignored</draft>'+nested+meta),story);
    assert.equal(singleStory(nested,[]),nested);
    assert.equal(singleStory(nested,[{...card,disabled:true}]),nested);
    assert.equal(singleStory(nested,[{...card,placement:[1]}]),nested);
}
for(const s of [plot(story),book(story),plot(story)+book('later'),story,meta])
    assert.equal(singleStory(s,[card]),s);
assert.equal(plainStory('<now_plot>未完成'),'未完成');
assert.equal(plainStory('<draft>未完成'),'');
assert.equal(plainStory(plot('甲')+plot('乙')),'甲\n\n乙');
assert.equal(plainStory(book('文字<script>bad()</script>')),'文字');
console.log('PASS isolated card/preset, both nesting orders, fallback, partial reply and metadata');

assert.equal(plainStory('未加标签的正文<status>1</status>'),'未加标签的正文');
const loadModule=path=>import('data:text/javascript;base64,'+readFileSync(path).toString('base64'));
const {completionEvents,classify}=await loadModule('mod/pocket.finish.js');
const chunk=(finish_reason,content='')=>({choices:[{index:0,delta:{content},finish_reason}]});
async function stream(items,aborted=false){
    const reader=new ReadableStream({start(controller){
        for(const item of items)controller.enqueue({data:typeof item==='string'?item:JSON.stringify(item)});
        controller.close();
    }}).getReader();
    const events=[];
    for await(const event of completionEvents(reader,{aborted}))events.push(event);
    return events;
}
assert.equal((await stream([chunk(null,'甲'),'[DONE]'])).at(-1).end,'ok');
assert.equal((await stream([chunk('stop','乙')])).at(-1).end,'ok');
assert.equal((await stream([chunk(null,'甲')])).at(-1).end,'network');
assert.equal((await stream([chunk('length','乙'),{choices:[]},'[DONE]'])).at(-1).end,'length');
const partial=await stream([chunk(null,'甲'),chunk('content_filter'), '[DONE]']);
assert.equal(partial[0].parsed.choices[0].delta.content,'甲');
assert.equal(partial.at(-1).end,'blocked');
assert.deepEqual(await stream([{error:{code:'content_filter',message:'SECRET'}}]),[{end:'blocked'}]);
assert.deepEqual(await stream(['{']),[{end:'error'}]);
assert.deepEqual(await stream([],true),[]);
assert.equal(classify({promptFeedback:{blockReason:'SAFETY'}}),'blocked');
assert.equal(classify({choices:[{delta:{refusal:'拒绝'}}]}),'blocked');
assert.equal(classify({error:{message:'等待超时'}}),'timeout');
console.log('PASS partial, filter, length, provider error, abort and interrupted stream diagnostics');

const {rewindMetadata,rememberChatVars}=await loadModule('mod/pocket.rewind.js');
const old={variables:{stat_data:{n:99},future:1},pocket:{through:5,text:'later'},pocketBook:{values:{a:true}},pocketPure:true};
const last={swipe_id:1,variables:[{stat_data:{n:1}},{stat_data:{n:2},schema:{}}]};
const stamp={main_chat:'test',integrity:'branch'};
rememberChatVars({variables:{stat_data:{n:2},prior:true}},last);
assert.deepEqual(last.extra.pocketChatVars,{prior:true});
const branch=rewindMetadata(old,stamp,[{},last]);
assert.equal(branch.pocket,undefined);
assert.deepEqual(branch.variables,{stat_data:{n:2},schema:{},prior:true});
assert.equal(branch.pocketPure,true);
assert.equal(branch.integrity,'branch');
branch.variables.stat_data.n=7;branch.pocketBook.values.a=false;
assert.equal(last.variables[1].stat_data.n,2);
assert.equal(old.pocketBook.values.a,true);
assert.equal(rewindMetadata(old,stamp,[{}]).variables,undefined);
assert.equal(rewindMetadata(old,stamp,[{},{},{},{},{},{}]).pocket.text,'later');
rememberChatVars({variables:{}},last);
assert.equal(last.extra.pocketChatVars,undefined);
console.log('PASS active swipe variables, summary boundaries and branch isolation');
