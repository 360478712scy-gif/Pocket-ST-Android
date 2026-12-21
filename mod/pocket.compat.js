// Adapt only the outbound story request. Never edit a book, a chat or an MVU patch.
export function adaptStory(chat, type, book, trusted, preset) {
    if (!['normal','regenerate','swipe',undefined,''].includes(type) || !Array.isArray(chat)) return;
    const ext=book?.extensions;
    if (!ext) return;
    const rules=ext.regex_scripts || [];
    const ownsOptions=rules.some(r=>!r.disabled && r.markdownOnly && /<options?>/i.test(r.findRegex));
    const helper=ext.tavern_helper;
    const scripts=Array.isArray(helper) ? helper.find(x=>x?.[0]==='scripts')?.[1] : helper?.scripts;
    const mvu=trusted && scripts?.some(s=>s.enabled && /MagVarUpdate[^'"]*bundle\.js/.test(s.content));
    const system=chat.filter(m=>m.role==='system' && typeof m.content==='string');
    const has=regex=>system.some(m=>regex.test(m.content));
    const custom=ownsOptions || system.some(m=>/<option>/i.test(m.content) && /<option_analysis>|<content>[\s\S]*?<option>/i.test(m.content) && !m.content.includes('<guided_options_rule>'));
    if (custom) {
        for (const m of system) {
            m.content=m.content.replace(/<guided_options_rule>[\s\S]*?<\/guided_options_rule>/g,
                '行动选项只按角色卡原有的格式与数量输出，不额外添加一组选项。');
        }
    }
    if (!mvu || !has(/<UpdateVariable>|<JSONPatch>|_\.set\(/i) || has(/<mvu_force_output>/i)) return;
    const hint=preset.prompts.find(x=>x.identifier==='addon_mvu_force')?.content;
    if (hint) {
        const content=custom?hint.replace(/与本预设的 <think>[\s\S]*?末尾结构。/,'选项与末尾结构以角色卡的格式为准。'):hint;
        const last=chat.at(-1);
        chat.splice(last?.content==='【reply】'?chat.length-1:chat.length,0,{role:'system',content});
    }
}
export function switchEntry(items, entry, enabled) {
    const group=entry.identifier.match(/^(style_|hemini_(?:agency|pace|pov|mind|r18_gear)_)/)?.[0];
    if (enabled && group) for(const i of items) if(i.identifier.startsWith(group))i.enabled=false;
    entry.enabled=enabled;
}

// ST handles preset regexes before card regexes. A generic option renderer
// must leave the original block intact for a card with its own controls.
export function displayRules(rules, preset, text) {
    if(!preset?.length || !/<options\b/i.test(text))return rules;
    const owns=rules.some(r=>!preset.includes(r) && r.markdownOnly && !r.disabled &&
        r.placement?.includes(2) && r.findRegex?.includes('<options>'));
    if(!owns)return rules;
    return rules.filter(r=>!preset.includes(r) || !r.markdownOnly || !r.scriptName.includes('选项'));
}

export function displayState(text, rules, preset = []) {
    if(!/<(?:updatevariable|jsonpatch)\b/i.test(text))return text;
    if(rules.some(r=>!preset.includes(r) && !r.disabled && r.markdownOnly && r.placement?.includes(2) &&
        /updatevariable|jsonpatch|update\(\?:variable/i.test(r.findRegex)))return text;
    return text.replace(/<(UpdateVariable|JSONPatch)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'');
}
