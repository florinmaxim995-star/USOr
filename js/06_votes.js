// 06_votes.js — votare: card de vot (swipe), chat pe vot, respingere cu categorii, resetare vot.

const CATS=['Text / conținut','Grafică / design','Dată / oră','Greșeli de scriere','Informații lipsă','Altele'];
// Categorii specifice pentru respingerea unei grafici (task Grafica_PR), ca motivul ales
// să rămână strict pe subiect — mai precise decât generalul "Grafică / design" din CATS.

const CATS_GRAFICA=['Culori','Font sau tipografie','Compoziție sau layout','Imagine sau fundal','Logo sau elemente de brand','Text sau conținut greșit','Claritate mesaj (nu se înțelege ce transmite)','Calitate tehnică (rezoluție, pixelat)','Dimensiune sau format greșit','Nu respectă tema evenimentului','Schimbă tot design-ul','Altele'];

function voteCardHtml(t){
  // La vot, graficul poate avea mai multe poze/slide-uri (carusel) — săgețile ‹ › nu declanșează
  // swipe-ul de vot (vezi guard-ul pe .vc-navwrap din listener-ul de pointerdown).
  const media=`<div class="vc-navwrap">${mediaCarouselHtml(t,false)}</div>`;
  const who=t.respNume||t.autorCerere||'Echipa';
  const initials=who.split(/\s+/).map(w=>w[0]||'').slice(0,2).join('').toUpperCase()||'?';
  return `<div class="votecard" data-id="${esc(t.id)}">
    <div class="vc-stamp like">PLACE</div><div class="vc-stamp nope">RESPINGE</div>
    <div class="vc-head"><span class="vc-av">${esc(initials)}</span><div><b>${esc(who)}</b><small>${esc(TIP_LABEL[t.tip]||t.tip)} · ${esc(evName(t.idEv))}</small></div></div>
    ${media}
    ${t.copy?`<div class="vc-caption">${esc(t.copy)}</div>`:(media?'':'<div class="vc-caption muted">Fără descriere încă.</div>')}
    ${t.link?`<a class="vc-link" href="${safeUrl(t.link)}" target="_blank" rel="noopener noreferrer" onpointerdown="event.stopPropagation()">Deschide resursa ↗</a>`:''}
    <div class="vc-meta">👍 ${t.pro} · 👎 ${t.contra}${t.deadData?' · termen '+fmtD(t.deadData):''}</div>
  </div>`;
}

async function castVote(decizie,categorie,obs){
  const pending=D.tasks.filter(x=>VOTABLE.includes(x.tip)&&['La vot','Modificări'].includes(x.status)&&!myVote(x.id));
  const t=pending[0];if(!t)return;
  try{
    const r=await api('voteTask',{idTask:t.id,decizie,categorie,obs});
    toast('Vot înregistrat'+(r.status?' · status: '+r.status:''));
    VC_REJECT_OPEN=false;
    await refresh(true);
  }catch(e){toast(e.message||'Eroare','err');}
}
// Discuție punctuală despre o grafică — apare doar la respingerea (✕) unui task de tip Grafica_PR,
// ca să se poată da feedback concret, pas cu pas, în loc de un singur text lung.

function voteChatHtml(t){
  const chat=D.chat.filter(c=>c.idTask===t.id);
  return `<div class="vc-chat"><p class="muted small" style="margin:14px 0 6px">Discuție despre grafica asta — poți da feedback punctual, mesaj cu mesaj:</p>
  <div class="chat" style="max-height:200px">${chat.length?chat.map(c=>`<div class="msg">${isMgr()?`<button class="del" data-act="delVoteChat" data-tid="${esc(t.id)}" data-row="${c.row}" title="Șterge">✕</button>`:''}<small><b>${esc(c.autor)}</b> · ${esc(c.data)}</small><div style="white-space:pre-wrap">${esc(c.mesaj)}</div></div>`).join(''):'<span class="muted small">Niciun mesaj încă.</span>'}</div>
  <form data-form="voteChat" data-id="${esc(t.id)}" class="row" style="margin-top:2px"><input name="mesaj" maxlength="500" placeholder="Scrie un comentariu punctual…" style="flex:1" required autocomplete="off"><button class="btn sm">Trimite</button></form></div>`;
}

Object.assign(VIEWS, {
 votes(){
  const t=D.tasks.filter(t=>VOTABLE.includes(t.tip)&&['La vot','Modificări'].includes(t.status)).sort(byDead);
  const canReview=me().poateVota||isMgr();
  const props=canReview?D.tasks.filter(x=>x.status==='Propunere'):[];
  const pending=canVote()?t.filter(x=>!myVote(x.id)):[];
  const cur=pending[0];
  const cardSec=cur?`<div class="sec"><div class="hd"><h2>De votat <span class="muted small">(${pending.length} rămase)</span></h2></div>
    <div class="votestack">${voteCardHtml(cur)}</div>
    <div class="vc-actions"><button class="vc-btn nope" data-act="voteNope" title="Nu e bine">✕</button><button class="vc-btn like" data-act="voteLike" title="Bine">👍</button></div>
    <div class="vc-reject ${VC_REJECT_OPEN?'':'hide'}" id="vcReject"><p class="muted small" style="margin-top:0">${cur.tip==='Grafica_PR'?'Ai apăsat ✕ — alege exact ce trebuie schimbat la grafică, apoi explică pe scurt:':'Ai apăsat ✕ — spune ce trebuie schimbat:'}</p>
    ${field('Motiv','<select name="categorie">'+opts(cur.tip==='Grafica_PR'?CATS_GRAFICA:CATS)+'</select>')}${field('Observații (min. 15 caractere, 3 cuvinte)',`<textarea name="obs" id="vcObs" placeholder="${cur.tip==='Grafica_PR'?'ex: titlul e prea mic și greu de citit pe mobil':''}"></textarea>`)}
    <div class="row"><button class="btn" data-act="submitVoteReject">Trimite respingerea</button><button class="btn ghost" data-act="cancelVoteReject">Renunță</button></div>
    ${cur.tip==='Grafica_PR'?voteChatHtml(cur):''}</div></div>`
    :(canVote()&&t.length?`<div class="sec"><div class="empty">🎉 Ai votat tot ce era în așteptare acum.</div></div>`:'');
  return `${canReview?`<div class="sec"><div class="hd"><h2>Propuneri de task</h2></div>${props.length?props.map(x=>`<div class="prow"><div><b>${esc(x.titlu)}</b><div class="muted small">pentru ${esc(x.respFunctie||'nealocat')}${x.respNume?' — '+esc(x.respNume):''} · propus de ${esc(x.autorCerere)}${x.deadData?' · termen '+fmtD(x.deadData):''}</div></div><div class="pa2"><button class="btn sm" data-act="approveProp" data-id="${esc(x.id)}">✔ Aprobă</button><button class="btn sm ghost" data-act="rejectProp" data-id="${esc(x.id)}">✕ Respinge</button></div></div>`).join(''):'<div class="empty">Nicio propunere în așteptare.</div>'}</div>`:''}
  ${cardSec}
  <div class="sec"><div class="hd"><h2>În votare (toate)</h2></div>${t.length?t.map(x=>`<div class="trow" data-act="openTask" data-id="${esc(x.id)}"><div class="tmain"><div class="ttl">${esc(x.titlu)}</div><div class="tmeta"><span>${esc(evName(x.idEv))}</span><span>👍 ${x.pro} · 👎 ${x.contra}</span>${myVote(x.id)?'<span>✔ ai votat</span>':''}</div></div><div class="tside">${badge(x.status)}</div></div>`).join(''):'<div class="empty">Nimic în votare acum.</div>'}</div>`;
 },
});

Object.assign(ACTIONS, {
 voteLike(){return castVote('Bine');},
 voteNope(){VC_REJECT_OPEN=true;renderApp();const o=$('#vcObs');if(o)o.focus();},
 cancelVoteReject(){VC_REJECT_OPEN=false;renderApp();},
 delVoteChat(el){if(!confirm('Ștergi mesajul?'))return;return run(el,async()=>{await api('deleteChatMsg',{idTask:el.dataset.tid,row:Number(el.dataset.row)});await done();});},
 submitVoteReject(el){return run(el,async()=>{const box=$('#vcReject');const v=vals(box);
   if(!v.obs||v.obs.trim().length<15||v.obs.trim().split(/\s+/).length<3)throw new Error('Scrie un motiv mai detaliat (minim 15 caractere, 3 cuvinte).');
   await castVote('Nu e bine',v.categorie,v.obs);});},
 resetVote(el){return run(el,async()=>{const t=curTask(),v=vals(el.closest('[data-scope]'));await api('resetVoteRound',{idTask:t.id,link:v.link,copy:v.copy,nota:v.nota});if(modal)modal.editing=false;await done('Retrimis la vot');});},
 submitVote(el){return run(el,async()=>{const t=curTask(),v=vals(el.closest('[data-scope]'));if(!v.decizie)throw new Error('Alege Bine sau Nu e bine.');
   const r=await api('voteTask',{idTask:t.id,decizie:v.decizie,categorie:v.categorie,obs:v.obs});await done('Vot înregistrat · status: '+r.status);});},
});

Object.assign(FORMS, {
 async voteChat(f){const v=vals(f);await api('sendChat',{idTask:f.dataset.id,mesaj:v.mesaj});await done();},
});
