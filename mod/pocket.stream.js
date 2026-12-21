// Keep the live preview independent of chat data. Only ST's final pass builds HTML,
// runs the display regexes and mounts interactive card frames.
export function previewText(value){
 let text=value.replace(/<!--[\s\S]*?(?:-->|$)/g,'')
  .replace(/<(think(?:ing)?|draft|analysis|review|dice_calculation|scene_time|summary|action|jsonpatch|clock|mind_veil|mind_log|options|updatevariable|variables|statusblock|script|style|details)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,'')
  .replace(/^\s*\x60{3}(?:html|json|xml|javascript|js)\s*[\s\S]*?(?:\x60{3}|$)/gim,'');
 const plot=text.match(/<now_plot\b[^>]*>([\s\S]*?)(?:<\/now_plot\s*>|$)/i);
 if(plot)text=plot[1];
 return text.replace(/<\/?[a-z_!][^>]*($|>)/gi,'').replace(/<$/,'').trim();
}
export function drawPreview(element,text){
 if(!element?.isConnected)return;
 let node=element.firstChild;
 const next=previewText(text)||'正在整理回复…';
 if(node?.nodeType!==3||!element.classList.contains('pocket-stream')){
  node=document.createTextNode(next);
  element.classList.add('pocket-stream');
  element.replaceChildren(node);
 }else if(node.data===next)return false;
 else if(next.startsWith(node.data))node.appendData(next.slice(node.length));
 else node.data=next;
 return true;
}
