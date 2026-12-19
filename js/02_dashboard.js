// 02_dashboard.js — Panou (dashboard): post-it-uri pe funcții, feedback la grafici, echipă/team.

function dashPos(){try{return JSON.parse(localStorage.getItem('uso_dashpos')||'{}');}catch(e){return{};}}

function saveDashPos(p){try{localStorage.setItem('uso_dashpos',JSON.stringify(p));}catch(e){}}

function dashPostits(){
  const rows=D.coordStats||[];
  if(!rows.length)return'';
  const tier=c=>c.count>=6?{cls:'t-red',anim:'an-shake',lbl:'Ești mâncat'}:c.count>=4?{cls:'t-orange',anim:'an-wobble',lbl:'E grele'}:{cls:'t-green',anim:'an-float',lbl:'E bile'};
  const pos=dashPos();
  const cols=Math.max(1,Math.floor(840/168));
  return `<div class="sec"><div class="hd"><h2>Încărcare pe funcții</h2><button class="btn ${DASH_EDIT?'':'ghost'} sm" data-act="toggleDashEdit">${DASH_EDIT?'🔓 Gata, blochează':'✋ Mută post-it-urile'}</button></div>
  <div class="dpgrid" id="dpgrid" style="position:relative;min-height:${Math.ceil(rows.length/cols)*190+40}px">${rows.map((c,i)=>{const tr=tier(c);
    const p=pos[c.functie]||{x:(i%cols)*172+(hsh(c.email)%23-11),y:Math.floor(i/cols)*178+(hsh(c.functie)%17-8)};
    return `<div class="dpost ${tr.cls} ${tr.anim} ${DASH_EDIT?'editing':''}" style="--rot:${rot(c.email)}deg;position:absolute;left:${p.x}px;top:${p.y}px;width:150px" ${DASH_EDIT?'':`data-act="teamFilter" data-f="${esc(c.functie)}"`} data-functie="${esc(c.functie)}" title="${esc(c.nume)}${DASH_EDIT?' — trage să-l muți':' — click pentru task-urile acestei funcții'}"><b>${esc(c.functie)}</b><div class="dsub">${esc(c.nume)}</div><div class="dcount">${c.count}</div><div class="dlbl">${tr.lbl}</div></div>`;
  }).join('')}</div></div>`;
}
// Cele mai recente 3 motive de respingere (categorie + observații) de la voturile „Nu e bine” pe
// grafici (Grafica_PR), grupate pe eveniment (fiecare eveniment — sau "Activitate generală" pentru
// graficile fără eveniment — are propriul postit, nu un singur postit amestecat). Opțional, idEvFilter
// restrânge la un singur eveniment (pt. afișarea direct pe pagina unui task).

function graficaFeedback(idEvFilter){
  const graficaIds=new Set(D.tasks.filter(t=>t.tip==='Grafica_PR').map(t=>t.id));
  const rej=D.votes.filter(v=>v.decizie==='Nu e bine'&&graficaIds.has(v.idTask));
  const byEv={};
  rej.forEach(v=>{
    const t=D.tasks.find(x=>x.id===v.idTask);if(!t)return;
    if(idEvFilter!==undefined&&t.idEv!==idEvFilter)return;
    (byEv[t.idEv]=byEv[t.idEv]||[]).push({...v,titlu:t.titlu});
  });
  return Object.keys(byEv).map(idEv=>({
    idEv,nume:evName(idEv),
    items:byEv[idEv].slice().sort((a,b)=>String(b.data).localeCompare(String(a.data))).slice(0,3)
  })).sort((a,b)=>a.nume.localeCompare(b.nume));
}

function feedbackPostitsHtml(groups,title){
  if(!groups.length)return'';
  return `<div class="sec"><div class="hd"><h2>${esc(title||'Feedback recent la grafici')}</h2></div>
  <div class="dpgrid">${groups.map(g=>`<div class="dpost t-orange" style="--rot:${rot(g.idEv)}deg"><b>${esc(g.nume)}</b>
    ${g.items.map(it=>`<div class="dsub" style="opacity:.92;margin-bottom:6px">· <b>${esc(it.titlu)}</b>${it.categorie?' — '+esc(it.categorie):''}${it.obs?`<br><span style="opacity:.85">${esc(it.obs)}</span>`:''}</div>`).join('')}
  </div>`).join('')}</div></div>`;
}

function dashFeedbackPostits(){
  if(!(D.isPrMgr||isMgr()))return'';
  return feedbackPostitsHtml(graficaFeedback());
}

Object.assign(VIEWS, {
 dash(){
  const k=D.kpi, mine=D.tasks.filter(t=>t.respEmail===me().email&&!CLOSED.includes(t.status)).sort(byDead);
  const toVote=D.tasks.filter(t=>canVoteOn(t)&&!myVote(t.id)).sort(byDead);
  return `${!D.hasPin?`<div class="note">Nu ai PIN setat. Poți intra mai rapid cu PIN în loc de cod pe email. <button class="btn sm" data-act="openAccount" style="margin-left:8px">Setează PIN</button></div>`:''}
  ${numaratoareHtml()}
  <div class="sec"><div class="hd"><h2>Task-urile mele</h2></div>${list(mine)}</div>
  ${toVote.length?`<div class="sec"><div class="hd"><h2>Așteaptă votul tău</h2></div>${list(toVote.map(t=>({...t,titlu:'Votează: '+t.titlu})))}</div>`:''}
  <div class="grid sec"><div class="card kpi"><b>${k.activeEvents}</b><span>Evenimente active</span></div><div class="card kpi ${k.overdueTasks?'warn':''}"><b>${k.overdueTasks}</b><span>Task-uri întârziate</span></div><div class="card kpi"><b>${k.inVote}</b><span>În votare</span></div></div>
  ${dashFeedbackPostits()}
  ${dashPostits()}`;
 },
 team(){
  return `<div class="grid">${D.coordStats.map(c=>`<div class="card team-card" data-act="teamFilter" data-f="${esc(c.functie)}"><b>${esc(c.functie)}</b><div class="muted small">${esc(c.nume)}${c.dept?' · '+esc(c.dept):''}</div>
  <div class="row" style="margin:10px 0 6px"><span class="badge s-prog">${c.count} active</span><span class="badge s-ok">${c.doneCount} finalizate</span></div>${c.journalUrl?linkA(c.journalUrl,'Jurnal activitate →'):'<span class="muted small">Fără jurnal încă</span>'}</div>`).join('')}</div>`;
 }
});

Object.assign(ACTIONS, {
 toggleDashEdit(){DASH_EDIT=!DASH_EDIT;renderApp();},
 teamFilter(el){F.functie=el.dataset.f;F.scope='';F.dept='';F.ev='';F.mine=false;view='tasks';localStorage.setItem('uso_view',view);renderApp();},
});
