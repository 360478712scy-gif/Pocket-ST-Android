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
