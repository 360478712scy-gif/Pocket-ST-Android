// Pocket host integration only. ST and Tavern Helper own the preset file,
// its script tree, the updater and all writes to the user's working copy.
const name='Hemini';
const options='wi_format scenario_format personality_format new_chat_prompt new_example_chat_prompt continue_nudge_prompt names_behavior squash_system_messages send_if_empty wrap_in_quotes continue_prefill continue_postfix show_thoughts reasoning_effort function_calling'.split(' ');
const sampling={temp_openai:'temperature',top_p_openai:'top_p',freq_pen_openai:'frequency_penalty',pres_pen_openai:'presence_penalty'};
export const presetKeys=[...options,...Object.keys(sampling)];
export let stock;
function version(p){
    const panel=p?.extensions?.tavern_helper?.scripts?.find(s=>s.id==='8c14a9f0-31b2-4e7a-9c11-01a5b7d2e100');
    return panel?.content?.match(/const PRESET_VER = '(\d+\.\d+\.\d+)'/)?.[1];
}
function include(obj,key,value){
    const list=obj[key]??=[];
    if(!list.includes(value))list.push(value);
}

export async function installPreset(data,settings){
    const raw=await (await fetch('/pocket.json')).text();
    const bundled=JSON.parse(raw);
    const index=data.openai_setting_names.indexOf(name);
    let active=bundled;
    if(index<0){
        data.openai_setting_names.push(name);
        data.openai_settings.push(raw);
    }else{
        const previous=JSON.parse(data.openai_settings[index]);
        // Never replace a newer release installed by Hemini itself.
        if(version(previous)&&version(previous).localeCompare(version(bundled),'en',{numeric:true})>=0)active=previous;
        else data.openai_settings[index]=raw;
    }
    stock={name:'Hemini '+version(active),...Object.fromEntries(options.map(k=>[k,active[k]])),
        ...Object.fromEntries(Object.entries(sampling).map(([k,v])=>[k,active[v]])),
        prompts:active.prompts,prompt_order:active.prompt_order,extensions:active.extensions};
    const ext=settings.extension_settings??={};
    const pref=ext.pocketReading;
    const o=settings.oai_settings??={};
    const helper=ext.tavern_helper??={};
    const scripts=helper.script??={};
    include(scripts.enabled??={},'presets',name);
    include(scripts.popuped??={},'presets',name);
    include(ext.preset_allowed_regex??={},'openai',name);
    // Carry the existing user's switches across the upgrade. Never write
    // defaults into the author's script or run imported preset scripts.
    for(const [k,v] of Object.entries(ext.pocketProtocol||{})){
        if(k.startsWith('hemini-')&&localStorage.getItem(k)===null)localStorage.setItem(k,v);
    }
    if(ext.pocketVolumes&&!ext['hemini-summary-cfg-v1']){
        try{ext['hemini-summary-cfg-v1']=JSON.parse(ext.pocketVolumes)}catch{}
    }
    if(pref?.name&&!pref.stockVersion&&pref.engine?.startsWith('Hemini ')){
        o.preset_settings_openai='Default';
        delete o.extensions?.tavern_helper;
        return;
    }
    const carry=pref?.stockVersion?.startsWith('Hemini ');
    const old=o.prompt_order?.find(x=>x.character_id===100001)?.order || o.prompt_order?.at(-1)?.order || [];
    const flags=new Map(carry?old.map(x=>[x.identifier,x.enabled]):[]);
    const installed=version(o)===version(active);
    if(!installed){
        for(const key of presetKeys)if(!carry||o[key]==null)o[key]=stock[key];
        o.prompts=structuredClone(active.prompts);
        o.prompt_order=structuredClone(active.prompt_order);
        for(const group of o.prompt_order)for(const row of group.order){
            if(flags.has(row.identifier))row.enabled=flags.get(row.identifier);
        }
        o.extensions=structuredClone(active.extensions);
        if(carry)for(const r of o.extensions.regex_scripts){
            if(typeof pref.regexFlags?.[r.id]==='boolean')r.disabled=pref.regexFlags[r.id];
        }
    }
    o.preset_settings_openai=name;
}

export function selectNativePreset(enabled,ctx){
    const selected=enabled?name:'Default';
    const pm=ctx.getPresetManager('openai');
    if(pm.getSelectedPresetName()===selected)return;
    const menu=document.getElementById('settings_preset_openai');
    const entry=[...menu.options].find(x=>x.text===selected);
    if(!entry)return;
    entry.selected=true;
    ctx.chatCompletionSettings.preset_settings_openai=selected;
    void ctx.eventSource.emit(ctx.eventTypes.OAI_PRESET_CHANGED_AFTER);
}

const runtime=()=>window.__heminiPanelRuntime;
export const panel={
    open:()=>runtime()?.open(),
    openSummary:()=>runtime()?.openSummary(),
    syncQuickBar:()=>runtime()?.syncQuickBar(),
    back(){
        if(document.getElementById('hemini-summary-host'))runtime()?.closeSummary();
        else if(document.querySelector('#hemini-guide-host,#hemini-models-host,#hemini-protocol-host'))
            document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
        else if(document.getElementById('hemini-settings-host'))runtime()?.close();
        else return false;
        return true;
    }
};

// Size the host's available space around the original controls. Keep the
// preset's nodes, events, folding state and script lifecycle intact.
export function fitPhone(){
    const composer=document.querySelector('#send_form');
    const barCSS=new CSSStyleSheet();
    barCSS.replaceSync(`
        :host{container-type:inline-size}
        .qb-bar,.qb-fold-row,.qb-left,.qb-right{flex-wrap:nowrap;gap:4px;padding:0;border:0}
        .qb-lv,.qb-act,.qb-bdsm,.qb-sum{min-width:0;height:34px;padding:0 5px;touch-action:manipulation}
        .qb-lv,.qb-act{width:32px}
        .qb-bdsm{width:54px}
        .qb-sum{max-width:105px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .qb-sep{display:none}
        .qb-msg{position:absolute;bottom:100%;background:#131932;padding:5px}
        @container(max-width:385px){.qb-lbl{display:none}.qb-sum{max-width:68px}}
        @container(max-width:328px){.qb-lv,.qb-act{width:28px}.qb-sum{max-width:48px}}
    `);
    const tabsCSS=new CSSStyleSheet();
    tabsCSS.replaceSync(`@media(max-width:720px){
        .dialogue > .staff{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));width:100%;min-width:0}
        .staff .staff-tab{min-width:0;width:100%;padding-inline:0;letter-spacing:0;white-space:nowrap}
        .staff .staff-top{display:none}
        .dialogue > .detail,.dialogue > header .hd-title{min-width:0}
    }`);
    function fit(){
        // A phone's scrolling history clips fixed descendants. Move the
        // actual control (including listeners) into the composer slot.
        const bar=document.getElementById('hemini-quickbar-host');
        if(bar && bar.nextElementSibling!==composer)composer.before(bar);
        for(const [id,css] of [['hemini-settings-host',tabsCSS],['hemini-quickbar-host',barCSS]]){
            const root=document.getElementById(id)?.shadowRoot;
            if(root&&!root.adoptedStyleSheets.includes(css))root.adoptedStyleSheets=[...root.adoptedStyleSheets,css];
        }
    }
    const obs=new MutationObserver(fit);
    obs.observe(document.body,{childList:true});
    obs.observe(document.getElementById('chat'),{childList:true,subtree:true});
    fit();
}
