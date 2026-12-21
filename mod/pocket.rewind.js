// ST's branch already clones messages and their per-swipe Tavern Helper variables.
// Never copy a later global summary or MVU mirror into an earlier timeline.
export function rewindMetadata(current, stamp, snapshot, currentChat) {
    const meta={...stamp};
    for(const k of ['pocketPure','pocketBook','world_info','persona','chat_background']){
        if(Object.hasOwn(current,k))meta[k]=structuredClone(current[k]);
    }
    // ST gives us a deep clone. Keep only complete, unchanged volumes.
    // A rewind inside a volume restores its original rows on this branch.
    delete meta.hemini_summary;
    const archive=current.hemini_summary;
    if(Array.isArray(archive?.volumes)){
        const volumes=[];
        let ledger=archive.ledger;
        for(const v of archive.volumes){
            if(v.invalid || v.to>=snapshot.length || v.hiddenIds?.some(i=>
                !snapshot[i] || (currentChat && (snapshot[i].mes!==currentChat[i]?.mes || snapshot[i].swipe_id!==currentChat[i]?.swipe_id)))){
                ledger=v.prevLedger||{};break;
            }
            volumes.push(v);
        }
        if(volumes.length)meta.hemini_summary=structuredClone({...archive,volumes,ledger});
        const keep=new Set(volumes.map(v=>v.id));
        for(const m of snapshot)if(m.extra?.hemini_archive&&!keep.has(m.extra.hemini_archive)){
            m.is_system=false;delete m.extra.hemini_archive;
        }
    }
    const summary=current.pocket;
    if(summary?.through>0 && summary.through<snapshot.length)meta.pocket=structuredClone(summary);
    const last=snapshot.at(-1);
    if(last?.extra?.pocketChatVars) meta.variables=structuredClone(last.extra.pocketChatVars);
    if(current.variables?.stat_data!==undefined){
        for(let i=snapshot.length-1;i>=0;i--){
            const m=snapshot[i],v=m.variables?.[m.swipe_id??0];
            if(v?.stat_data===undefined)continue;
            meta.variables??={};
            for(const k of ['stat_data','schema','display_data','delta_data','initialized_lorebooks']){
                if(Object.hasOwn(v,k))meta.variables[k]=structuredClone(v[k]);
            }
            break;
        }
    }
    return meta;
}

// Preserve small chat-scoped variables separately. MVU already stores its larger
// state on the selected swipe. This never adds anything to the model's messages.
export function rememberChatVars(meta,last) {
    if(!last)return;
    if(!meta?.variables){if(last.extra)delete last.extra.pocketChatVars;return;}
    const vars={...meta.variables};
    if(vars.stat_data!==undefined){
        for(const k of ['stat_data','schema','display_data','delta_data','initialized_lorebooks'])delete vars[k];
    }
    const data=JSON.stringify(vars);
    if(data.length>2 && data.length<=32768){
        last.extra??={};
        last.extra.pocketChatVars=JSON.parse(data);
    }else if(last.extra)delete last.extra.pocketChatVars;
}
