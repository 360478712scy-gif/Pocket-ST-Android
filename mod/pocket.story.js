// Display-only: two different HTML renderers must never wrap each other.
// Never modify the original message, card, history sent to the model or MVU input.
export function singleStory(text, rules) {
    if (!text.includes('<now_plot>') || !text.includes('<content>')) return text;
    if (!rules.some(r => !r.disabled && r.markdownOnly && r.placement?.includes(2) &&
        r.findRegex?.includes('<content>') && /<!doctype html|<html\b/i.test(r.replaceString))) return text;
    // A greedy preset can span several now_plot blocks. Strip only the envelope,
    // keeping card tags, state, controls, and any text between blocks.
    const nested = /<now_plot>(?:(?!<\/now_plot>)[\s\S])*?<content>|<content>(?:(?!<\/content>)[\s\S])*?<now_plot>/.test(text);
    if (!nested) return text;
    return text.replace(/<\/?now_plot>/g, '').replace(/^(?=[^<]{0,600}特图大人)[^<]{1,800}那我们这就开始吧[~～！!。\s]*(?=<content>)/, '');
}

export function plainStory(raw) {
    const clean = raw.replace(/<!--[\s\S]*?(?:-->|$)/g,'')
        .replace(/<(draft|think(?:ing)?|analysis|script|style|status|summary|jsonpatch|clock|mind_veil|mind_log|options|updatevariable|action|review|details|scene_time)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,'')
        .replace(/\x60{3}(?:html|js|javascript|json)\b[\s\S]*?(?:\x60{3}|$)/gi,'');
    const bodies = [...clean.matchAll(/<(now_plot|content)>([\s\S]*?)(?:<\/\1>|$)/gi)];
    return (bodies.length ? bodies.map(m=>m[2]) : [clean]).map(text=>text.replace(/<[^>]*>/g,'').trim()).filter(Boolean).join('\n\n');
}

// Check only visible, finished story panels. Give lazy frames time to mount.
// Keep status and action panels intact. The fallback contains text nodes only.
export function watchStories(chat, messages, generating) {
    const tasks=new WeakMap(), visibleRows=new WeakSet();
    function inspect(row) {
        if (!row.isConnected || !visibleRows.has(row)) return;
        if (generating()) {schedule(row);return;}
        const item=messages()[Number(row.getAttribute('mesid'))];
        if (!item || item.is_user || item.is_system || !/<(?:content|now_plot)>/i.test(item.mes)) return;
        const area=row.querySelector('.mes_text');
        if (!area || area.classList.contains('pocket-stream')) return;
        const story=plainStory(item.mes);
        if (!story) return;
        const existing=area.querySelector('.pocket-plain');
        if (existing && existing.textContent!==story)existing.remove();
        const sample=story.replace(/\s/g,'').slice(0,14);
        if (!existing && area.innerText.replace(/\s/g,'').includes(sample)) return;
        let blank=false;
        for(const frame of area.querySelectorAll('iframe')){
            try {
                const doc=frame.contentDocument;
                if (!doc) continue;
                const panel=doc.querySelector('.reading-content, #raw-data-store, .gal-narration, .gal-container');
                if(!panel || !doc.body || doc.readyState==='loading')continue;
                const visible=doc.body.innerText.replace(/白昼|纯白|黑夜|茶色|⚙|\s/g,'');
                if (visible.length>0 && (doc.querySelector('.reading-content,.gal-narration,.gal-container') || visible.includes(sample))) {existing?.remove();return;}
                if (!visible && doc.querySelector('.reading-content,#raw-data-store')) blank=true;
            } catch { /* A cross-origin card is opaque, not necessarily blank. */ }
        }
        if (existing?.isConnected || (!blank && area.innerText.trim())) return;
        if (!blank && area.querySelector('iframe,img,video,canvas')) return;
        const block=document.createElement('div');
        block.className='pocket-plain';
        block.textContent=story;
        area.prepend(block);
        // A delayed frame can finish after the text fallback.
        setTimeout(()=>{if(block.isConnected)inspect(row)},5500);
    }
    function schedule(row) {
        clearTimeout(tasks.get(row));
        tasks.set(row,setTimeout(()=>inspect(row),2200));
    }
    const observer=new IntersectionObserver(entries=>{
        for(const {target,isIntersecting} of entries) {
            if(isIntersecting){visibleRows.add(target);schedule(target);}
            else {visibleRows.delete(target);clearTimeout(tasks.get(target));}
        }
    },{root:chat});
    function observe(row){if(row.matches('.mes[mesid]'))observer.observe(row)}
    chat.querySelectorAll('.mes[mesid]').forEach(observe);
    new MutationObserver(records=>{
        for(const record of records) {
            if(record.target===chat){
                for(const n of record.removedNodes)if(n.nodeType===1)observer.unobserve(n);
                for(const n of record.addedNodes)if(n.nodeType===1)observe(n);
            } else if (!record.target.closest('.pocket-stream') && record.target.closest('.mes_text')) {
                const row=record.target.closest('.mes[mesid]');
                if(row && visibleRows.has(row))schedule(row);
            }
        }
    }).observe(chat,{childList:true,subtree:true});
}
