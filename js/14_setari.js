// 14_setari.js — setările contului, modul Simplu.
// Preferințele (pref/setPref) sunt în 00_core.js, pentru că tema se aplică înainte de orice altceva.

/* ---------- modul Simplu ---------- */
const TAB_SIMPLU=['dash','tasks','votes','cal'];
let SIMPLU_TOT=false;
const alMeuDeschis=()=>D.tasks.filter(t=>eAlMeu(t)&&!CLOSED.includes(t.status)&&t.status!=='Propunere').sort(byDead);
function textTermen(t){
  if(!t.deadData)return'fără termen';
  const n=zilePana(t.deadData),o=t.deadOra?', ora '+esc(t.deadOra):'';
  return n<0?`<b class="late">Trebuia gata pe ${fmtD(t.deadData).slice(0,5)}</b>`:n===0?`<b>Până azi${o}</b>`:n===1?'Până mâine'+o:`Până pe ${Number(t.deadData.slice(8))} ${LUNI[Number(t.deadData.slice(5,7))-1]}${o}`;
}
function taskRowSimplu(t,completable){
  return `<div class="trow" data-act="openTask" data-id="${esc(t.id)}"><div class="tmain"><div class="ttl">${esc(t.titlu)}</div><div class="tmeta"><span>${t.asteapta?ic('hourglass')+' Așteaptă '+esc(t.asteapta):textTermen(t)}</span>${eAlMeu(t)?'':`<span>${esc(t.respNume||'Nealocat')}</span>`}</div></div>
  ${completable&&!t.asteapta?`<button class="btn" data-act="quickDone" data-id="${esc(t.id)}">${ic('check')} Am făcut</button>`:`<button class="btn ghost" data-act="openTask" data-id="${esc(t.id)}">Deschide</button>`}</div>`;
}
function dashSimplu(salut){
  const t=alMeuDeschis(),v=votePending(),urm=calItems().filter(x=>x.zi>=D.todayStr&&!x.anul).sort((a,b)=>(a.zi+a.ora).localeCompare(b.zi+b.ora))[0];
  const b=(p,i,titlu,sub,cls)=>`<button class="mare ${cls||''}" data-act="nav" data-v="${p}">${ic(i)}<span><b>${titlu}</b><small>${sub}</small></span>${ic('chevron-right')}</button>`;
  return `${salut}${t.length?`<div class="sec"><h2>Primul lucru de făcut</h2>${taskRow(t[0])}</div>`:''}
  <div class="mari">${b('tasks','list-checks','Task-urile mele',t.length?(t.length===1?'Ai un task':'Ai '+t.length+' task-uri'):'Nu ai nimic de făcut acum')}
  ${b('votes','vote','Voturi',v.length?(v.length===1?'Un material așteaptă votul tău':v.length+' materiale așteaptă votul tău'):'Ai votat tot',v.length?'cere':'')}
  ${b('cal','calendar','Calendar',urm?`Urmează: ${esc(urm.t)}, ${fmtD(urm.zi).slice(0,5)}${urm.ora?' ora '+esc(urm.ora):''}`:'Nimic planificat')}</div>
  <div class="row" style="justify-content:center;margin-top:24px"><button class="btn ghost" data-act="nav" data-v="events">Evenimente</button><button class="btn ghost" data-act="nav" data-v="team">Echipă</button>${serverMin('7.3.0')?'<button class="btn ghost" data-act="openHarta">Hartă</button>':''}<button class="btn ghost" data-act="openAccount">Setări</button></div>`;
}
function tasksSimplu(){
  const al=alMeuDeschis(),t=SIMPLU_TOT?D.tasks.filter(x=>!CLOSED.includes(x.status)&&x.status!=='Propunere').sort(byDead):al;
  return `<div class="row sec"><h2 class="grow tp" style="margin:0">${SIMPLU_TOT?'Toate task-urile':'Task-urile mele'}</h2><button class="btn" data-act="newTask" data-ev="GENERAL">+ Task nou</button>${daTaskuriBtn()}</div>${list(t)}${finalizateHtml(D.tasks.filter(x=>x.status!=='Arhivat'&&(SIMPLU_TOT||eAlMeu(x))))}
  <p style="text-align:center;margin-top:16px"><button class="btn ghost" data-act="simpluTot">${SIMPLU_TOT?'Arată doar task-urile mele':'Arată și task-urile colegilor'}</button></p>`;
}

/* ---------- setările contului ---------- */
const alegere=(k,l)=>`<div class="vtog" style="flex-wrap:wrap">${l.map(([v,t])=>`<button type="button" class="${pref(k)===v?'on':''}" aria-pressed="${pref(k)===v}" data-act="setPref" data-k="${k}" data-val="${v}">${t}</button>`).join('')}</div>`;
function setariHtml(){
  return `${D.impersonating?`<div class="note">${ic('eye')} Vezi aplicația cu setările lui ${esc(me().nume)}. Aici nu le poți schimba; ale tale revin când ieși din cont.</div>`:''}
  <h3>Cum arată aplicația</h3>${alegere('mod',[['detaliat','Detaliat'],['simplu','Simplu']])}
  <p class="muted small">${simplu()?'Simplu: text mai mare, butoane scrise și doar ce ai tu de făcut. Restul rămâne sub „Mai multe”.':'Detaliat: toate paginile, tabloul cu post-it-uri și filtrele.'}</p>
  ${temaContHtml()}${meteoContHtml()}${D.impersonating?'':locContHtml()}${pushContHtml()}
  ${serverMin('7.2.0')?'<p class="muted small">Alegerile se țin minte pe contul tău, pe orice dispozitiv.</p>':'<p class="muted small">Alegerile se păstrează pe acest dispozitiv.</p>'}`;
}

Object.assign(ACTIONS,{
 setPref(el){setPref(el.dataset.k,el.dataset.val);},
 simpluTot(){SIMPLU_TOT=!SIMPLU_TOT;renderApp();},
});
