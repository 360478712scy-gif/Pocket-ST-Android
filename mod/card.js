// Compatibility for embedded books and legacy schemas. Never mutate the selected file.
export function normalizeCard(card) {
    const data = card?.data || card;
    const fields = ['first_mes','description','personality','scenario','mes_example','alternate_greetings','character_book'];
    if (!data || typeof data!=='object' || !(data.name?.trim?.() || data.char_name?.trim?.()) ||
        (!data.char_name && !fields.some(k=>Object.hasOwn(data,k)))) {
        throw Error('Not a character card');
    }
    const ext = data.extensions;
    const helper = ext?.tavern_helper;
    if (!helper) return card;
    const scripts = (Array.isArray(helper) ? Object.fromEntries(helper) : helper).scripts ?? [];
    if (!Array.isArray(scripts)) return card;
    for (const script of scripts) {
        if (typeof script.content !== 'string') continue;
        // Old schema API received the whole variable envelope. The helper now takes stat_data.
        if (/import\s*\{\s*registerMvuSchema\s*\}/.test(script.content) &&
            script.content.includes('MagicalAstrogy/MagVarUpdate/artifact/bundle.js') &&
            /Schema\s*=\s*z\.object\(\{\s*stat_data\s*:/.test(script.content)) {
            script.content = script.content.replace('MagicalAstrogy/MagVarUpdate/artifact/bundle.js','StageDog/tavern_resource/dist/util/mvu_zod.js')
                .replace('registerMvuSchema(Schema)','registerMvuSchema(Schema.shape.stat_data)');
        }
        if (typeof ext.world==='string' && data.character_book?.name===ext.world) {
            const name=ext.world.replace(/\s+\(\d+\)$/,'');
            if (name && name!==ext.world && ["'",'"'].some(q=>script.content.includes(q+name+q))) {
                data.character_book.name=ext.world=name;
            }
        }
    }
    // Separate the edition with its own opening picker from older books of the
    // same name. Only rewrite exact book references, never the original file.
    const old=ext.world;
    if (old && old===data.character_book?.name && !old.endsWith(' · 分线') &&
        data.character_book.entries?.some(e=>/实验人设[（(]纯爱版[)）]$/.test(e.comment)) &&
        ext.regex_scripts?.some(r=>r.replaceString?.includes('OPENING_TEXT_UI_PURE'))) {
        const next=old+' · 分线';
        const rename=s=>s.replaceAll("'"+old+"'","'"+next+"'").replaceAll('"'+old+'"','"'+next+'"');
        for(const r of ext.regex_scripts)if(typeof r.replaceString==='string')r.replaceString=rename(r.replaceString);
        for(const r of scripts)if(typeof r.content==='string')r.content=rename(r.content);
        ext.world=data.character_book.name=next;
    }
    return card;
}
