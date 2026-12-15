// Store only the character file outside the active collection. Never move a chat,
// a world book or a shared resource; restoring the avatar name relinks its chats.
import fs from 'node:fs';
import path from 'node:path';
export function cardTrash(req,res){
 const {avatar,action}=req.body;
 const cards=req.user.directories.characters;
 const bin=path.join(path.dirname(cards),'pocket-recycle');
 const valid=s=>typeof s==='string'&&/^[^/\\\x00-\x1f]+\.png$/i.test(s)&&!s.startsWith('.');
 const fail=message=>res.status(400).json({message});
 try{
  fs.mkdirSync(bin,{recursive:true,mode:0o700});
  if(action==='list')return res.json({files:fs.readdirSync(bin,{withFileTypes:true}).filter(f=>f.isFile()&&valid(f.name)).map(f=>f.name)});
  if(!valid(avatar)||!['remove','restore','purge'].includes(action))return fail('卡片名称或操作无效');
  const src=path.join(action==='remove'?cards:bin,avatar);
  const dst=path.join(action==='remove'?bin:cards,avatar);
  if(!fs.lstatSync(src).isFile())return fail('卡片不存在');
  if(action==='purge')fs.unlinkSync(src);
  else {
   if(fs.existsSync(dst))return fail('已有同名文件，未覆盖。请先检查书架和回收站。');
   fs.renameSync(src,dst);
  }
  return res.json({ok:true});
 }catch{return fail('操作失败，请刷新书架后重试')}
}
