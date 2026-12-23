'use strict';
(()=>{
  const preview=document.documentElement.hasAttribute('data-offline-preview');
  const D=Parrot, q=id=>document.getElementById(id);
  const mk=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
  const btn=(txt,fn,cls)=>{const b=mk('button',txt,cls);b.type='button';b.onclick=fn;return b;};
  const state={lesson:0,r:null,e:null,turn:0,phase:'teach',answer:null,quiz:[],earned:new Set()};
  let key=null,used=0,aborter=null,working=false,epoch=0,statusTimer,authPending=false;
  const alert=(msg)=>{clearTimeout(statusTimer);q('status').textContent=msg;statusTimer=setTimeout(()=>{q('status').textContent='';},10000);};
  const cancel=()=>{epoch++;aborter?.abort();aborter=null;working=false;};
  function lesson(i){cancel();Object.assign(state,{lesson:i,r:null,e:null,phase:'teach',answer:null,turn:0,quiz:[]});view();}
  function stage(){requestAnimationFrame(()=>{const t=q('game').querySelector('[data-focus]');if(t){t.tabIndex=-1;t.focus({preventScroll:true});t.scrollIntoView({block:'nearest'});}});}
  function view(){
    const s=state,data=D.idioms[s.lesson];const names=['The tiny seed','Something’s off','Two targets'];
    q('deck').replaceChildren(...names.map((name,i)=>{const b=btn('',()=>{lesson(i);q('idiom').tabIndex=-1;q('idiom').focus({preventScroll:true});},'deckbtn');b.append(mk('span','0'+(i+1),'num'),document.createTextNode(name+(s.earned.has(i)?' ✓':'')));b.setAttribute('aria-current',String(s.lesson===i));return b;}));
    q('ref').textContent='POSTCARD 0'+(s.lesson+1)+' / 03'+(s.earned.has(s.lesson)?'  ·  STAMPED':'');
    q('modeTag').textContent=key?'● Live pupil · '+used+'/'+Pay.cap:'● Offline practice';q('mode').textContent=key?'Manage connection':'Live pupil';q('mode').disabled=authPending;
    q('score').textContent=s.earned.size+' / 3';q('idiom').textContent=data.hi;q('roman').textContent=data.roman;q('literal').textContent='Literally: “'+data.literal+'”';const game=q('game');game.replaceChildren();
    if(s.phase==='teach'){
      const hints=mk('details');const summary=mk('summary','Need an idiom hint?');hints.append(summary,mk('p',data.hint+' '+data.note));game.append(hints);
      for(const [prop,set,title,n] of [['r',D.rules,'Explain the meaning','01'],['e',D.examples,'Give Mithu a practice example','02']]){
        const field=mk('section',undefined,'field'),heading=mk('h3');heading.id='label-'+prop;heading.append(mk('em',n),document.createTextNode(title));const options=mk('div',undefined,'choices');options.setAttribute('role','group');options.setAttribute('aria-labelledby',heading.id);
        for(const c of D.cards(s.lesson+(prop==='r'?1:3),set)){const b=btn(c.t,()=>{s[prop]=c.k;for(const sibling of options.children)sibling.setAttribute('aria-pressed',String(sibling===b));q('seal').disabled=s.r===null||s.e===null;},'choice');b.setAttribute('aria-pressed',String(s[prop]===c.k));options.append(b);}
        field.append(heading,options);game.append(field);
      }
      const actions=mk('div',undefined,'actions');const seal=btn('Seal lesson & open field test →',()=>{s.quiz=D.makeQuiz(s.turn,s.lesson);s.phase='quiz';view();stage();},'fill');seal.id='seal';seal.disabled=s.r===null||s.e===null;actions.append(seal);game.append(actions,mk('p','Choose one card from each row. Your example can change how Mithu thinks.','helper'));
    }else{
      const quiz=mk('section',undefined,'quiz');const h=mk('h3','A postcard just arrived.');h.setAttribute('data-focus','');quiz.append(mk('span','FIELD TEST  /  '+(s.turn+1),'label'),h,mk('p','Which new scene would Mithu use this saying for?','muted'));
      const list=mk('ol',undefined,'scenes');s.quiz.forEach((c,i)=>{let li=mk('li',undefined,s.answer===i?'chosen':'');li.append(mk('b',D.letters[i]),document.createTextNode(c.t));if(s.answer===i)li.append(mk('strong','← Mithu'));list.append(li);});quiz.append(list);game.append(quiz);
      if(s.phase==='quiz'){
        const actions=mk('div',undefined,'actions');const back=btn('Edit my lesson',()=>{cancel();s.phase='teach';view();});const run=btn(working?'Waiting for Mithu…':(key?'Ask live pupil · 1 request':'See Mithu’s practice guess'),attempt,'fill');run.id='attempt';run.disabled=working||(key&&used>=Pay.cap);actions.append(run,back);quiz.append(actions);
        quiz.append(mk('p',key?('Sends one request only when you press Ask. '+(Pay.cap-used)+' live attempts left this connection.'):'Local simulation: Mithu follows your example card when your clues disagree. No AI call or charge.','helper'));
      }else{
        const pass=s.quiz[s.answer].k===data.key;const res=mk('section',undefined,'result'+(pass?' win':''));const matched=Number(s.r===data.key)+Number(s.e===data.key);
        const resTitle=mk('h4',pass?'Delivered to the right scene.':'That postcard went astray.');resTitle.setAttribute('data-focus','');h.removeAttribute('data-focus');res.append(resTitle,mk('p',data.note+' The fitting scene was '+D.letters[s.quiz.findIndex(c=>c.k===data.key)]+'.'),mk('p',matched===2?'Both of your clues pointed there.':matched===1?'Your clues told two different stories. Try matching the example to the meaning.':'Both clues describe something else. Change the lesson and see what happens.')); if(pass)res.append(mk('span','FIELD STAMP 0'+(s.lesson+1),'stamp'));quiz.append(res);
        const actions=mk('div',undefined,'actions');actions.append(btn('Reteach & try a new scene',()=>{s.turn++;s.phase='teach';s.answer=null;view();},'fill'),btn('Next idiom →',()=>{lesson((s.lesson+1)%3);q('idiom').tabIndex=-1;q('idiom').focus({preventScroll:true});}));quiz.append(actions);if(s.earned.size===3)quiz.append(mk('p','Mailbag complete: all three field stamps collected.','voice'));
      }
    }
  }
  async function attempt(){if(working||state.phase!=='quiz')return;if(key&&used>=Pay.cap){alert('Connection limit reached. Switch to offline practice.');return;}
    const myEpoch=++epoch;working=true;const s=state;view();
    try{
      let i;if(!key)i=D.practice(s.r,s.e,s.quiz);else{const k=key;const control=new AbortController();aborter=control;const tm=setTimeout(()=>control.abort(),25000);try{i=await Pay.ask(k,D.answers(s.lesson,s.r,s.e,s.quiz),control.signal,fetch,()=>{used++;});}finally{clearTimeout(tm);}}
      if(epoch!==myEpoch)return;s.answer=i;s.phase='result';if(s.quiz[i].k===D.idioms[s.lesson].key)s.earned.add(s.lesson);
    }catch(err){if(epoch!==myEpoch)return;const msgs={format:'Mithu didn’t return a scene letter. No automatic retry. Switch to practice or choose another attempt yourself.',model:'Quest eligibility could not be confirmed for this model. No generation request sent.',balance:'Pollinations declined this request because the available balance was insufficient. Offline practice still works.',expired:'The connection expired or its permissions were declined. Reconnect or use offline practice.'};alert(msgs[err.message]||'The request did not finish. There was no automatic retry. Check your account before retrying; a sent request may still have a cost.');}
    finally{if(myEpoch===epoch){working=false;aborter=null;view();if(s.phase==='result')stage();}}
  }
  const dlg=q('paydialog');
  q('mode').onclick=()=>{q('payTitle').textContent=key?'Pollinations connection':'Meet the live pupil';q('linkPay').textContent=key?'Disconnect & use practice':'Continue to Pollinations';q('linkPay').disabled=!key&&(preview||!Pay.goodHost(location));q('netnote').textContent=key?('Requests sent: '+used+' / '+Pay.cap+'. Disconnect forgets the key here. To revoke its provider authorization, use your Pollinations dashboard.'):(preview||!Pay.goodHost(location))?'This downloaded preview is offline. To enable sign-in, serve the included app on localhost or HTTPS.':'Connecting opens Pollinations for your approval. The parrot will not send a lesson until you ask.';dlg.showModal();};
  q('closePay').onclick=()=>dlg.close();q('linkPay').onclick=async()=>{if(preview)return;if(key){cancel();key=null;used=0;dlg.close();view();alert('Disconnected on this device. Offline practice is ready.');return;}
    try{q('linkPay').disabled=true;location.assign(await Pay.open(location,sessionStorage,crypto));}catch{q('linkPay').disabled=false;alert('Sign-in needs HTTPS/localhost, Web Crypto and temporary tab storage. Practice still works.');}};
  view();
  (async()=>{if(preview||(!location.search&&!location.hash))return;try{authPending=true;view();key=await Pay.finish(location.href,sessionStorage,path=>history.replaceState(null,'',path));if(key)alert('Connected. A live test runs only when you ask.');}
    catch{alert('Sign-in was cancelled, expired or could not be verified. No lesson sent.');}finally{authPending=false;view();}})();
})();
