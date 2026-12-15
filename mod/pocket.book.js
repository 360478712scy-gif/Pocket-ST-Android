// Rules apply only to the active chat. No edits to the PNG or shared world files.
const label=e=>String(e.comment??e.name??'').trim();
const pureLabel=/^(.+?)实验人设[（(]纯爱版[)）]$/;
export function profile(data){
 const entries=data?.character_book?.entries;
 if(!Array.isArray(entries))return null;
 const names=entries.map(label);
 const native=names.map(s=>s.match(pureLabel)).find(Boolean);
 if(native)return {name:native[1],native:true};
 const choice=names.find(s=>s.startsWith('选择')&&names.includes(s.slice(2)));
 if(choice&&names.includes('[关系]爱情主导')&&names.includes('[阶段]亲情0-30')&&names.includes(choice.slice(2)+'nsfw'))
  return {name:choice.slice(2),native:false};
 return null;
}
export function opening(data,kind='UI'){
 const p=profile(data);
 if(!p)return '';
 if(p.native){
  const source=data.extensions.regex_scripts?.find(r=>r.replaceString?.includes('OPENING_TEXT_UI_PURE'))?.replaceString;
  const text=source?.split('const OPENING_TEXT_'+kind+'_PURE = '+String.fromCharCode(96))[1]?.split(String.fromCharCode(96))[0]?.trim();
  if(text?.startsWith('<content>')&&text.includes('</content>'))return text;
 }
 return '<content>\n雨把便利店门口的路灯晕成了一团。你刚刚失恋，捧着一盒早已泡软的面，在长椅上坐了很久。\n\n一把漏雨的透明伞悄悄挪到你头顶。伞的另一半站着个银灰色头发的女孩，书包裹在外套里，鞋尖湿透了。\n\n['+p.name+'|呆滞][0,0,0,0,0,0,0,0]|「你也没赶上末班车吗？」\n\n她朝站牌看了一眼，把伞柄往你这边推了推。书包侧袋掉出一张铅笔画，小小的便利店里，收银台后趴着一只圆滚滚的猫。右下角工工整整签着她的名字，'+p.name+'。\n</content>';
}
export function routeFor(data,meta,first){
 if(meta?.pocketPure)return true;
 if(!first||!data?.extensions?.regex_scripts?.some(r=>r.replaceString?.includes('OPENING_TEXT_UI_PURE')))return false;
 const text=first.trim().replace(/\s/g,'');
 return ['UI','TEXT'].some(mode=>{
  const sample=opening(data,mode).replace(/\s/g,'');
  if(sample.length<=100)return false;
  if(sample===text)return true;
  // ST substitutes the player's name before saving the opening.
  const parts=sample.split('{{user}}');
  if(parts.length<2||!parts[1]||!text.startsWith(parts[0]))return false;
  const end=text.indexOf(parts[1],parts[0].length);
  return end>=parts[0].length&&parts.join(text.slice(parts[0].length,end))===text;
 });
}
export function locked(entry,p){
 if(!p)return false;
 const s=label(entry);
 if(pureLabel.test(s))return true;
 if(!p.native&&s===p.name)return true;
 if(s===p.name||s.startsWith(p.name+'实验人设')||s==='选择'+p.name||s===p.name+'nsfw'||s===p.name+'实验nsfw'||
    /^(TavernDB-ACU-|重要人物条目\d+$|总结条目\d+$|\[阶段\]情欲|\[关系\]情欲主导)/i.test(s)||
    /大叔|叔叔/.test(entry.content||''))return false;
}
export function override(entries,world,settings,p){
 if(!world||!entries.length||(!p&&settings?.world!==world))return;
 const switches=settings?.world===world?settings.values:{};
 for(let i=entries.length-1;i>=0;i--){
  const entry=entries[i];if(entry.world!==world)continue;
  const lock=locked(entry,p);
  const on=lock??switches?.[entry.uid];
  if(on===false){entries.splice(i,1);continue}
  if(on===true)entry.disable=false;
  if(lock===true){
   entry.constant=true;entry.probability=100;
   const base=p.native?entry.content:p.name+'刚上高一，话少，思路直，很多生活常识还在学。银灰色长发，扎黑色蝴蝶结。家里疏于照顾，曾受同学排挤。她喜欢画画，擅长记住微小的善意，遇到难处会一点点学着主动求助。';
   entry.content=base+'\n【纯爱救赎】'+p.name+'没有过去的恋爱或亲密经历。她保有自己的判断，不欠任何人情感回报。从日常相处、互相尊重和信任自然推进，保持符合年龄的清新纯爱。';
  }
 }
}
