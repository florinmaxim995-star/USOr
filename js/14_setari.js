// 14_setari.js — setările contului, modul Simplu.
// Preferințele (pref/setPref) sunt în 00_core.js, pentru că tema se aplică înainte de orice altceva.

/* ---------- modul Simplu ---------- */
const TAB_SIMPLU=['dash','tasks','votes','cal'];
let SIMPLU_TOT=false,ACASA_TOT=false;
const ACASA_MAX=5;
const alMeuDeschis=()=>D.tasks.filter(t=>eAlMeu(t)&&!CLOSED.includes(t.status)&&t.status!=='Propunere').sort(byDead);
function textTermen(t){
  if(!t.deadData)return'fără termen';
  const n=zilePana(t.deadData),o=t.deadOra?', ora '+esc(t.deadOra):'';
  return n<0?`<b class="late">Trebuia gata pe ${fmtD(t.deadData).slice(0,5)}</b>`:n===0?`<b>Până azi${o}</b>`:n===1?'Până mâine'+o:`Până pe ${Number(t.deadData.slice(8))} ${LUNI[Number(t.deadData.slice(5,7))-1]}${o}`;
}
function taskRowSimplu(t,completable){
  return `<div class="trow" data-act="openTask" data-id="${esc(t.id)}"><div class="tmain"><div class="ttl">${esc(t.titlu)}</div><div class="tmeta"><span>${t.asteapta?ic('hourglass')+' Așteaptă '+esc(t.asteapta):textTermen(t)}</span>${eAlMeu(t)?'':`<span>${esc(t.respNume||'Nealocat')}</span>`}</div></div>
  ${completable&&!t.asteapta?`<button class="btn" data-act="quickDone" data-id="${esc(t.id)}">${ic('check')} Am făcut</button>`:potScurt(t)&&!t.asteapta?scurtHtml(t):`<button class="btn ghost" data-act="openTask" data-id="${esc(t.id)}">Deschide</button>`}</div>`;
}
// Data și ora din România, ca text care se poate ordona: „2026-12-26 14:00”
const cheieMs=ms=>new Date(ms).toLocaleString('sv-SE',{timeZone:'Europe/Bucharest'}).slice(0,16);
function votRowSimplu(t){
  let c='De votat';
  if(t.votPana){const [z,o]=cheieMs(t.votPana).split(' '),n=zilePana(z);c=t.votPana<Date.now()?'<b class="late">Vot întârziat</b>':'De votat până '+(n===0?`azi, ora ${o}`:n===1?`mâine, ora ${o}`:`pe ${Number(z.slice(8))} ${LUNI[Number(z.slice(5,7))-1]}`);}
  return `<div class="trow" data-act="laVot" data-id="${esc(t.id)}"><div class="tmain"><div class="ttl">${esc(t.titlu)}</div><div class="tmeta"><span>${c}</span></div></div><button class="btn" data-act="laVot" data-id="${esc(t.id)}">${ic('vote')} Votează</button></div>`;
}
// Voturile și task-urile la un loc, după termen; la coadă, ce așteaptă pe altcineva
function deFacut(){
  const v=votePending(),are=new Set(v.map(t=>t.id));
  return [...v.map(t=>({t,vot:true,k:t.votPana?cheieMs(t.votPana):(t.deadData||'9999')+' 23:59'})),
    ...alMeuDeschis().filter(t=>!are.has(t.id)).map(t=>({t,k:(t.asteapta||t.status==='La vot'?'z':'')+(t.deadData||'9999')+' '+(t.deadOra||'23:59').slice(0,5)}))]
    .sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:0);
}
function dashSimplu(sus){
  const l=deFacut(),arat=ACASA_TOT?l:l.slice(0,ACASA_MAX),urm=calItems().filter(x=>x.k!=='liber'&&x.zi>=D.todayStr&&!x.anul).sort((a,b)=>(a.zi+a.ora).localeCompare(b.zi+b.ora))[0];
  return `${sus}<section class="sec"><div class="hd"><h2>De făcut</h2>${l.length?`<span class="nrc">${l.length}</span>`:''}</div>
  ${arat.map(x=>x.vot?votRowSimplu(x.t):taskRow(x.t)).join('')||`<div class="empty">${ic('check')}Nu ai nimic de făcut acum.</div>`}
  ${l.length>ACASA_MAX?`<button class="btn ghost" data-act="acasaTot">${ACASA_TOT?'Arată mai puține':'Vezi toate cele '+l.length}</button>`:''}</section>
  ${urm?`<button type="button" class="men" data-act="nav" data-v="cal">${ic('calendar')}<span>Urmează: ${esc(urm.t)}<small>${fmtD(urm.zi).slice(0,5)}${urm.ora?', ora '+esc(urm.ora):''}</small></span>${ic('chevron-right')}</button>`:''}`;
}
// O singură dată, celor care n-au ales încă un mod; orice buton ține de alegere
const modNouHtml=()=>simplu()&&!D.impersonating&&D.prefs&&!D.prefs.mod&&!PREF_DRUM.mod?`<div class="note"><b>Aplicația e acum mai simplă</b><p class="small" style="margin:4px 0 8px">Vrei toate paginile și filtrele? Treci pe Detaliat. Poți schimba oricând, din meniu.</p><div class="row"><button class="btn sm" data-act="schimbaMod" data-val="simplu">Rămân pe Simplu</button><button class="btn ghost sm" data-act="schimbaMod" data-val="detaliat">Treci pe Detaliat</button></div></div>`:'';
function tasksSimplu(){
  const al=alMeuDeschis(),tot=SIMPLU_TOT&&!D.limitat,t=tot?D.tasks.filter(x=>!CLOSED.includes(x.status)&&x.status!=='Propunere').sort(byDead):al;
  return `<div class="row sec"><h2 class="grow tp" style="margin:0">${tot?'Toate task-urile':'Task-urile mele'}</h2><button class="btn" data-act="newTask" data-ev="GENERAL">+ Task nou</button>${daTaskuriBtn()}</div>${list(t)}${finalizateHtml(D.tasks.filter(x=>x.status!=='Arhivat'&&(tot||eAlMeu(x))))}
  ${D.limitat?'':`<p style="text-align:center;margin-top:16px"><button class="btn ghost" data-act="simpluTot">${tot?'Arată doar task-urile mele':'Arată și task-urile colegilor'}</button></p>`}`;
}

/* ---------- setările contului ---------- */
const alegere=(k,l)=>`<div class="vtog" style="flex-wrap:wrap">${l.map(([v,t])=>`<button type="button" class="${pref(k)===v?'on':''}" aria-pressed="${pref(k)===v}" data-act="setPref" data-k="${k}" data-val="${v}">${t}</button>`).join('')}</div>`;
function setariHtml(){
  return `${D.impersonating?`<div class="note">${ic('eye')} Vezi aplicația cu setările lui ${esc(me().nume)}. Aici nu le poți schimba; ale tale revin când ieși din cont.</div>`:''}
  <h3>Cum arată aplicația</h3>${alegere('mod',[['simplu','Simplu'],['detaliat','Detaliat']])}
  <p class="muted small">${simplu()?'Simplu: text mai mare, butoane scrise și doar ce ai tu de făcut. Restul paginilor sunt în meniu.':'Detaliat: toate paginile, tabloul cu post-it-uri și filtrele.'+(D.limitat?'':' Pe Acasă vezi și ce e întârziat, ce e la vot și ce eveniment a rămas în urmă.')}</p>
  ${temaContHtml()}${meteoContHtml()}${D.impersonating?'':locContHtml()}${pushContHtml()}
  ${serverMin('7.2.0')?'<p class="muted small">Alegerile se țin minte pe contul tău, pe orice dispozitiv.</p>':'<p class="muted small">Alegerile se păstrează pe acest dispozitiv.</p>'}`;
}

Object.assign(ACTIONS,{
 setPref(el){setPref(el.dataset.k,el.dataset.val);},
 schimbaMod(el){const v=el.dataset.val||(simplu()?'detaliat':'simplu'),la=v!==pref('mod');if(modal){modal=null;renderModal();}const p=setPref('mod',v);if(la){scrollTo(0,0);toast(v==='simplu'?'Ești pe modul Simplu':'Ești pe modul Detaliat');}return p;},
 acasaTot(){ACASA_TOT=!ACASA_TOT;renderApp();},
 simpluTot(){SIMPLU_TOT=!SIMPLU_TOT;renderApp();},
});
