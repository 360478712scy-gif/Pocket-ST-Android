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
    return card;
}
