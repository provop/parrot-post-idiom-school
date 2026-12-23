'use strict';
const Pay=(()=>{
  const issuer='https://enter.pollinations.ai',api='https://gen.pollinations.ai';
  const pending='parrot.post.handshake.v1';
  const cap=3;
  const endpoint=api+'/v1/chat/completions';
  const goodHost=loc=>loc.protocol==='https:'||(loc.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(loc.hostname));
  function b64(bytes){return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
  async function open(loc,storage,crypto,now=Date.now()){
    if(!goodHost(loc)||!crypto.subtle)throw Error('origin');
    const redirect=loc.origin+loc.pathname;
    const state=b64(crypto.getRandomValues(new Uint8Array(32)));
    const verifier=b64(crypto.getRandomValues(new Uint8Array(48)));
    const challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
    storage.setItem(pending,JSON.stringify({state,verifier,redirect,at:now}));
    const url=new URL(issuer+'/authorize');
    url.search=new URLSearchParams({response_type:'code',redirect_uri:redirect,state,code_challenge:challenge,code_challenge_method:'S256',budget:'0.01',expiry:'1',models:Parrot.model}).toString();
    return url.href;
  }
  async function finish(href,storage,replace,http=fetch,now=Date.now()){
    const u=new URL(href); if(!['code','error','state'].some(k=>u.searchParams.has(k))&&!u.hash)return null;
    const pars=u.searchParams, hash=u.hash, redir=u.origin+u.pathname;
    replace(redir); // Remove sensitive parameters before any navigation or network request.
    const saved=storage.getItem(pending);storage.removeItem(pending);
    if(hash||!goodHost(u)||pars.get('error')||!saved)throw Error('auth');
    let s;try{s=JSON.parse(saved);}catch{throw Error('auth');}
    if(!s||s.redirect!==redir||!Number.isFinite(s.at)||now<s.at||now-s.at>600000||typeof s.state!=='string'||!s.state||pars.getAll('state').length!==1||pars.get('state')!==s.state||typeof s.verifier!=='string'||!/^[A-Za-z0-9_-]{43,128}$/.test(s.verifier)||pars.getAll('code').length!==1)throw Error('auth');
    const code=pars.get('code');if(!code||code.length>2048)throw Error('auth');
    const resp=await http(issuer+'/api/oauth/token',{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',code,code_verifier:s.verifier,redirect_uri:redir})});
    if(!resp.ok)throw Error('auth');const data=await resp.json();
    if(typeof data.access_token!=='string'||!/^sk_[A-Za-z0-9_.-]{1,1020}$/.test(data.access_token)||String(data.token_type).toLowerCase()!=='bearer')throw Error('auth');
    return data.access_token;
  }
  // Public metadata, never generation. Refuse if the selected model no longer accepts Quest balance.
  async function ask(key,payload,signal,http=fetch,onSpend=()=>{}){
    const opts={credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal};
    const cat=await http(api+'/v1/models?query='+encodeURIComponent(Parrot.model)+'&limit=8',opts);
    if(!cat.ok)throw Error('model');const listed=(await cat.json()).data;
    if(!Array.isArray(listed)||!listed.some(m=>m.id===Parrot.model&&m.paid_only===false&&m.supported_endpoints?.includes('/v1/chat/completions')))throw Error('model');
    if(signal.aborted)throw Error('cancelled');onSpend();
    const response=await http(endpoint,{...opts,method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(payload)});
    if(!response.ok)throw Error(response.status===402?'balance':(response.status===401||response.status===403?'expired':'unavailable'));
    const data=await response.json();return Parrot.decode(data.choices?.[0]?.message?.content);
  }
  return {open,finish,ask,goodHost,cap};
})();
