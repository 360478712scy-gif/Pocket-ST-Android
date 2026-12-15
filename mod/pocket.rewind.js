// ST's branch already clones messages and their per-swipe Tavern Helper variables.
// Never copy a later global summary or MVU mirror into an earlier timeline.
export function rewindMetadata(current, stamp, snapshot) {
    const meta={...stamp};
    for(const k of ['pocketPure','pocketBook','world_info','persona','chat_background']){
        if(Object.hasOwn(current,k))meta[k]=structuredClone(current[k]);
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
