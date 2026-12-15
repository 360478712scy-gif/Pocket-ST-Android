// Keep provider diagnostics outside the story, prompt and variable processing.
export const stopLabels = Object.freeze({
    blocked:'服务拦截了这次回复',
    length:'已达到本次输出长度上限',
    network:'连接在回复完成前中断',
    empty:'服务没有返回正文',
    timeout:'等待回复超时',
    error:'服务未能完成回复',
});
export function classify(frame) {
    const choice=frame?.choices?.[0];
    const code=String(choice?.finish_reason ?? frame?.candidates?.[0]?.finishReason ?? frame?.error?.code ?? '').toLowerCase();
    if(frame?.promptFeedback?.blockReason || choice?.delta?.refusal || choice?.message?.refusal ||
        /content_filter|safety|blocked|prohibited|content_policy|recitation|refusal|拒绝|拦截/.test(code)
        || /content.?filter|content.policy|blocked.by|拦截|安全策略|未接受本次输入/.test(String(frame?.error?.message??'').toLowerCase()))return 'blocked';
    if(code==='length'||code==='max_tokens')return 'length';
    if(frame?.error && /意外中断|连接中断/.test(frame.error.message))return 'network';
    if(frame?.error)return /超时|timeout/i.test(frame.error.message||'')?'timeout':'error';
    if(code && !['stop','tool_calls','function_call'].includes(code))return 'error';
    return '';
}

// A final SSE event can have no delta, or no choices at all. Remember the last
// explicit termination reason, including when the transport has no [DONE].
export async function* completionEvents(reader,signal){
    let ended=false,reason='';
    try{
        while(true){
            const {value,done}=await reader.read();
            if(done)break;
            if(value.data.trim()==='[DONE]'){ended=true;break;}
            if(!value.data.trim())continue;
            let parsed;
            try{parsed=JSON.parse(value.data)}catch{reason='error';break;}
            if(!(parsed?.choices?.[0]?.index>0)){
                reason=reason||classify(parsed);
                if(parsed?.choices?.[0]?.finish_reason)ended=true;
            }
            if(parsed.error || parsed.promptFeedback?.blockReason)break;
            yield {parsed};
        }
    }catch{
        if(!signal?.aborted&&!ended)reason=reason||'network';
    }finally{
        reader.cancel().catch(()=>{});
    }
    if(!signal?.aborted)yield {end:reason||(!ended?'network':'ok')};
}
