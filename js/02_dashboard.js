// 02_dashboard.js — Panou (dashboard): post-it-uri pe funcții, feedback la grafici, echipă/team.

// Telefonul și calculatorul au fiecare așezarea lui: ce e aranjat pe ecran lat nu încape pe unul îngust
const dashCheie=()=>innerWidth<700?'uso_dashpos_tel':'uso_dashpos';
function dashPos(){try{return JSON.parse(localStorage.getItem(dashCheie())||'{}');}catch(e){return{};}}

function saveDashPos(p){try{localStorage.setItem(dashCheie(),JSON.stringify(p));}catch(e){}}

function dashPostits(){
  const rows=D.coordStats||[];
  if(!rows.length)return'';
  const tier=c=>c.count>=6?{cls:'t-red',anim:'an-shake',lbl:'Ești mâncat'}:c.count>=4?{cls:'t-orange',anim:'an-wobble',lbl:'E grele'}:{cls:'t-green',anim:'an-float',lbl:'E bile'};
  const pos=dashPos();
  const lat=Math.min(1140,app.clientWidth-32),cols=Math.max(1,Math.floor(Math.min(840,lat)/168));
  const loc=rows.map((c,i)=>{
    const p=pos[c.functie];if(!p)return{x:Math.max(0,Math.min((i%cols)*172+(hsh(c.email)%23-11),lat-DP_LAT)),y:Math.max(0,Math.floor(i/cols)*178+(hsh(c.functie)%17-8))};
    // Dacă fereastra s-a îngustat între timp, distanțele se micșorează la fel
    const x=p.lat>DP_LAT+20&&p.lat>lat?p.x*(lat-DP_LAT)/(p.lat-DP_LAT):p.x;
    return{x:Math.max(0,Math.min(x,lat-DP_LAT)),y:Math.max(0,p.y)};
  }),inalt=Math.max(Math.ceil(rows.length/cols)*190+40,...loc.map(p=>p.y+190));
  return `<div class="sec"><div class="hd"><h2>Încărcare pe funcții</h2>${DASH_EDIT&&Object.keys(pos).length?'<button class="btn ghost sm" data-act="dashLaLoc">Așază la loc</button>':''}<button class="btn ${DASH_EDIT?'':'ghost'} sm" data-act="toggleDashEdit">${DASH_EDIT?ic('lock-open')+' Gata, blochează':ic('hand')+' Mută post-it-urile'}</button></div>
  <div class="dpgrid" id="dpgrid" style="position:relative;min-height:${Math.round(inalt)}px">${rows.map((c,i)=>{const tr=tier(c);
    return `<div class="dpost ${tr.cls} ${tr.anim} ${DASH_EDIT?'editing':''}" style="--rot:${rot(c.email)}deg;position:absolute;left:${Math.round(loc[i].x)}px;top:${Math.round(loc[i].y)}px;width:${DP_LAT}px" ${DASH_EDIT?'':`data-act="teamFilter" data-f="${esc(c.functie)}"`} data-functie="${esc(c.functie)}" title="${esc(c.nume)}${DASH_EDIT?' — trage să-l muți':' — click pentru task-urile acestei funcții'}"><b>${esc(c.functie)}</b><div class="dsub">${esc(c.nume)}</div><div class="dcount">${c.count}</div><div class="dlbl">${tr.lbl}</div></div>`;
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

const initiale=n=>String(n||'').split(/\s+/).map(x=>x[0]||'').slice(0,2).join('').toUpperCase()||'?';
// Aceeași culoare pentru același departament, destul de deschisă pentru text negru
const CULORI_DEPT=['#ffdb58','#9cc7ff','#c9b8ff','#8fd9b0','#ffb98a','#f5a8c0','#9fdde0','#d8d08a'];
const culoareDept=d=>CULORI_DEPT[hsh(normTight(d))%CULORI_DEPT.length];

Object.assign(VIEWS, {
 dash(){
  const k=D.kpi,eu=me(),mine=D.tasks.filter(t=>t.respEmail===eu.email&&!CLOSED.includes(t.status)).sort(byDead),toVote=votePending();
  const tarzii=mine.filter(isOverdue).length,azi=mine.filter(t=>!t.asteapta&&t.deadData===D.todayStr).length,h=oraAcum();
  const stare=[tarzii?`<b>${tarzii===1?'un task întârziat':tarzii+' întârziate'}</b>`:'',azi?`<b>${azi===1?'un task':azi+' task-uri'}</b> cu termen azi`:'',toVote.length?`<b>${toVote.length===1?'un vot':toVote.length+' voturi'}</b> te așteaptă`:''].filter(Boolean).join(' · ');
  const urm=calItems().filter(x=>x.zi>=D.todayStr&&!x.anul).sort((a,b)=>(a.zi+a.ora).localeCompare(b.zi+b.ora)).slice(0,3),ev=evActive().filter(e=>e.data>=D.todayStr)[0];
  const card=(v,ico,cap,nr,rand,cls)=>`<div class="card b-c ${cls||''}" data-act="nav" data-v="${v}"><span class="cap">${ic(ico)} ${cap}</span><b>${nr}</b>${rand}</div>`;
  const salut=`<div class="salut"><h1>${h>=5&&h<11?'Bună dimineața':h>=18||h<5?'Bună seara':'Bună ziua'}, ${esc(eu.liber?eu.functie:String(eu.nume||'').split(' ')[0])}</h1><p>${ZILE_LUNGI[new Date(D.todayStr+'T12:00:00Z').getUTCDay()]}, ${Number(D.todayStr.slice(8))} ${LUNI[Number(D.todayStr.slice(5,7))-1]}${vremeHtml()}</p></div>`;
  if(simplu())return dashSimplu(salut);
  return `${salut}${ajutorHtml('dash')}
  ${!D.hasPin&&!D.impersonating?`<div class="note">Nu ai PIN setat. Poți intra mai rapid cu PIN în loc de cod pe email. <button class="btn sm" data-act="openAccount" style="margin-left:8px">Setează PIN</button></div>`:''}${instalareAcasaHtml()}
  <div class="bento">
   <section class="card b-azi"><h2>Azi</h2><p class="stare">${stare||'Nimic urgent azi.'}</p><h3 style="margin:0 0 4px">Task-urile mele</h3>${list(mine.slice(0,6))}${mine.length>6?`<button class="btn ghost sm" style="margin-top:8px" data-act="taskMele">Vezi toate cele ${mine.length}</button>`:''}</section>
   ${card('votes','vote','Așteaptă votul tău',toVote.length,toVote.slice(0,2).map(t=>`<span class="rd">Votează: ${esc(t.titlu)}</span>`).join('')||`<span class="rd muted">Ai votat tot · ${k.inVote} în votare</span>`,toVote.length?'cere':'')}
   ${card('events','calendar-days','Evenimente active',k.activeEvents,ev?`<span class="rd">${esc(ev.nume)} · ${textZile(zilePana(ev.data))}</span>`:'<span class="rd muted">Niciunul cu dată</span>')}
   ${card('tasks','list-checks','Task-uri întârziate',k.overdueTasks,`<span class="rd muted">${k.overdueTasks?'din toate cele pe care le vezi':'Totul e la timp'}</span>`,k.overdueTasks?'kpi warn':'')}
   ${card('cal','calendar','Urmează',urm.length?fmtD(urm[0].zi).slice(0,5):'—',urm.map(x=>`<span class="rd">${fmtD(x.zi).slice(0,5)} · ${esc(x.t)}</span>`).join('')||'<span class="rd muted">Nimic planificat</span>')}
  </div>
  ${numaratoareHtml()}
  ${dashFeedbackPostits()}
  ${dashPostits()}`;
 },
});

Object.assign(ACTIONS, {
 dashLaLoc(){localStorage.removeItem(dashCheie());renderApp();},
 toggleDashEdit(){DASH_EDIT=!DASH_EDIT;renderApp();},
 taskMele(){F.mine=true;F.scope=F.functie=F.dept=F.ev=F.status='';TM='list';view='tasks';localStorage.setItem('uso_view',view);renderApp();},
 teamFilter(el){F.functie=el.dataset.f;F.scope='';F.dept='';F.ev='';F.mine=false;view='tasks';localStorage.setItem('uso_view',view);renderApp();},
});

// Pagina Echipă pentru serverele dinainte de 7.3 (cea nouă e în 15_harta.js)
function echipaVeche(){
  const grup={};D.coordStats.forEach(c=>{(grup[c.dept||'Conducere']=grup[c.dept||'Conducere']||[]).push(c);});
  return '<h2 class="tp" style="margin:0 0 16px">Echipa</h2>'+Object.keys(grup).sort((a,b)=>(b==='Conducere')-(a==='Conducere')||a.localeCompare(b,'ro')).map(g=>`<div class="sec"><div class="hd"><h2>${esc(g)}</h2><span class="muted small">${grup[g].length}</span></div><div class="grid">${grup[g].map(c=>`<div class="card team-card" data-act="teamFilter" data-f="${esc(c.functie)}"><div style="display:flex;gap:12px;align-items:center"><span class="av" style="background:${culoareDept(g)}" aria-hidden="true">${esc(initiale(c.nume))}</span><div style="min-width:0"><b>${esc(c.nume)}</b><div><span class="pas" style="background:${culoareDept(g)}">${esc(c.functie)}</span></div></div></div>
  <div class="row" style="margin:12px 0 8px"><span class="badge s-prog">${c.count} active</span><span class="badge s-ok">${c.doneCount} finalizate</span></div>${c.journalUrl?linkA(c.journalUrl,'Jurnal activitate'):'<span class="muted small">Fără jurnal încă</span>'}</div>`).join('')}</div></div>`).join('');
 }
