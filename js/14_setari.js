// 14_setari.js — setările contului, modul Simplu, explicațiile cu exemple.
// Preferințele (pref/setPref) sunt în 00_core.js, pentru că tema se aplică înainte de orice altceva.

/* ---------- explicații și exemple (modul Detaliat) ---------- */
const AJUTOR={
 dash:['Ce vezi pe Acasă',['„Azi” strânge task-urile tale, cele mai urgente primele. Bifează pătratul când ai terminat unul.','Cardurile din dreapta te duc direct la pagina lor.'],'Ai de sunat la sală până azi: apare primul în listă. După ce suni, îl bifezi; dacă ai greșit, ai 5 secunde să apeși „Anulează”.'],
 events:['Cum merge un eveniment',['Când creezi un eveniment, fiecare departament își primește singur task-urile, cu termene.','„Acum e rândul” arată cine trebuie să lucreze ca să meargă totul mai departe.'],'Creezi „Balul Bobocilor” pe 29 ianuarie: Proiecte scrie textul, Educațional îl verifică, apoi PR face afișul.'],
 cal:['Cum citești calendarul',['Galben înseamnă eveniment, violet postare, albastru ședință. Apasă pe o zi ca să vezi tot ce e în ea.','Butoanele colorate de sus ascund sau arată câte un fel.'],'Un punct albastru pe 23 înseamnă că în ziua aceea e o ședință; apeși pe zi și vezi ora și locul.'],
 tasks:['Cum lucrezi cu task-urile',['În „Tablou” tragi post-it-urile dintr-o coloană în alta. Pe telefon ține degetul apăsat puțin, apoi mută.','Coloanele în care un post-it nu poate merge se estompează cât îl ții.','Ai bifat ceva din greșeală? Deschide „Finalizate”, jos, și debifează. Responsabilul poate 24 de ore, conducerea oricând.'],'Ai început să cauți baloane: muți „Cumpărat baloane” din „De făcut” în „În lucru”, ca să vadă și ceilalți.'],
 votes:['Cum votezi',['Glisează cardul spre dreapta dacă e bine, spre stânga dacă nu. Merg și butoanele de jos.','La „Nu e bine” scrii ce trebuie schimbat, altfel autorul nu știe ce să repare.'],'Afișul arată bine, dar data e greșită: alegi „Nu e bine” și scrii „Data corectă este 29 ianuarie”.'],
 harta:['Cum merge harta',['Apare doar cine și-a pornit locația. Punctul gri este ultimul loc știut, cu ora.','Cei aflați în același loc apar ca un singur punct, cu numărul lor; apasă pe el ca să vezi cine e.'],'Cauți pe cineva de la PR: vezi pe hartă că e la sediu și mergi direct acolo.'],
 team:['Ce găsești la Echipă',['Colegii sunt grupați pe departamente. Apasă pe un coleg ca să vezi task-urile funcției lui.','Punctul verde înseamnă că persoana are aplicația deschisă acum. Semnul de hartă apare la cine și-a pornit locația.'],'Cauți cine se ocupă de sponsori: te uiți la departamentul FR.']
};
const ajutInchise=()=>{try{return JSON.parse(localStorage.getItem('uso_ajut')||'[]');}catch(e){return[];}};
function ajutorHtml(v){
  const a=AJUTOR[v];if(!a||simplu()||pref('exemple')==='nu')return'';
  return `<details class="ajut" data-ajut="${v}" ${ajutInchise().includes(v)?'':'open'}><summary>${ic('circle-help')} ${a[0]}${ic('chevron-down')}</summary><div><ul>${a[1].map(x=>`<li>${x}</li>`).join('')}</ul><p><b>Exemplu:</b> ${a[2]}</p><button class="btn ghost sm" data-act="faraExemple">Ascunde explicațiile peste tot</button></div></details>`;
}
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.ajut;if(!k)return;
  const l=ajutInchise().filter(x=>x!==k);if(!e.target.open)l.push(k);localStorage.setItem('uso_ajut',JSON.stringify(l));},true);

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
  return `<div class="row sec"><h2 class="grow tp" style="margin:0">${SIMPLU_TOT?'Toate task-urile':'Task-urile mele'}</h2><button class="btn" data-act="newTask" data-ev="GENERAL">+ Task nou</button></div>${list(t)}${finalizateHtml(D.tasks.filter(x=>x.status!=='Arhivat'&&(SIMPLU_TOT||eAlMeu(x))))}
  <p style="text-align:center;margin-top:16px"><button class="btn ghost" data-act="simpluTot">${SIMPLU_TOT?'Arată doar task-urile mele':'Arată și task-urile colegilor'}</button></p>`;
}

/* ---------- setările contului ---------- */
const alegere=(k,l)=>`<div class="vtog" style="flex-wrap:wrap">${l.map(([v,t])=>`<button type="button" class="${pref(k)===v?'on':''}" aria-pressed="${pref(k)===v}" data-act="setPref" data-k="${k}" data-val="${v}">${t}</button>`).join('')}</div>`;
function setariHtml(){
  return `${D.impersonating?`<div class="note">${ic('eye')} Vezi aplicația cu setările lui ${esc(me().nume)}. Aici nu le poți schimba; ale tale revin când ieși din cont.</div>`:''}
  <h3>Cum arată aplicația</h3>${alegere('mod',[['detaliat','Detaliat'],['simplu','Simplu']])}
  <p class="muted small">${simplu()?'Simplu: text mai mare, butoane scrise și doar ce ai tu de făcut. Restul rămâne sub „Mai multe”.':'Detaliat: toate paginile, tabloul cu post-it-uri, filtrele și explicațiile.'}</p>
  ${simplu()?'':`<label class="citem"><input type="checkbox" id="exempleToggle" ${pref('exemple')==='nu'?'':'checked'}> Arată explicații și exemple pe fiecare pagină</label>`}
  ${temaContHtml()}${meteoContHtml()}${D.impersonating?'':locContHtml()}
  ${serverMin('7.2.0')?'<p class="muted small">Alegerile se țin minte pe contul tău, pe orice dispozitiv.</p>':'<p class="muted small">Alegerile se păstrează pe acest dispozitiv.</p>'}`;
}
document.addEventListener('change',e=>{if(e.target.id==='exempleToggle')setPref('exemple',e.target.checked?'da':'nu');});

Object.assign(ACTIONS,{
 setPref(el){setPref(el.dataset.k,el.dataset.val);},
 faraExemple(){setPref('exemple','nu');toast('Le poți porni din nou din Setări.');},
 simpluTot(){SIMPLU_TOT=!SIMPLU_TOT;renderApp();},
});
