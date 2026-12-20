// 14_setari.js — setările contului, modul Simplu, explicațiile cu exemple și locația colegilor.
// Preferințele (pref/setPref) sunt în 00_core.js, pentru că tema se aplică înainte de orice altceva.

/* ---------- explicații și exemple (modul Detaliat) ---------- */
const AJUTOR={
 dash:['Ce vezi pe Acasă',['„Azi” strânge task-urile tale, cele mai urgente primele. Bifează pătratul când ai terminat unul.','Cardurile din dreapta te duc direct la pagina lor.'],'Ai de sunat la sală până azi: apare primul în listă. După ce suni, îl bifezi; dacă ai greșit, ai 5 secunde să apeși „Anulează”.'],
 events:['Cum merge un eveniment',['Când creezi un eveniment, fiecare departament își primește singur task-urile, cu termene.','„Acum e rândul” arată cine trebuie să lucreze ca să meargă totul mai departe.'],'Creezi „Balul Bobocilor” pe 29 ianuarie: Proiecte scrie textul, Educațional îl verifică, apoi PR face afișul.'],
 cal:['Cum citești calendarul',['Galben înseamnă eveniment, violet postare, albastru ședință. Apasă pe o zi ca să vezi tot ce e în ea.','Butoanele colorate de sus ascund sau arată câte un fel.'],'Un punct albastru pe 23 înseamnă că în ziua aceea e o ședință; apeși pe zi și vezi ora și locul.'],
 tasks:['Cum lucrezi cu task-urile',['În „Tablou” tragi post-it-urile dintr-o coloană în alta. Pe telefon ține degetul apăsat puțin, apoi mută.','Coloanele în care un post-it nu poate merge se estompează cât îl ții.'],'Ai început să cauți baloane: muți „Cumpărat baloane” din „De făcut” în „În lucru”, ca să vadă și ceilalți.'],
 votes:['Cum votezi',['Glisează cardul spre dreapta dacă e bine, spre stânga dacă nu. Merg și butoanele de jos.','La „Nu e bine” scrii ce trebuie schimbat, altfel autorul nu știe ce să repare.'],'Afișul arată bine, dar data e greșită: alegi „Nu e bine” și scrii „Data corectă este 29 ianuarie”.'],
 team:['Ce găsești la Echipă',['Colegii sunt grupați pe departamente. Apasă pe un coleg ca să vezi task-urile funcției lui.','Locația apare doar la cine a ales să o arate, din Setări.'],'Cauți cine se ocupă de sponsori: te uiți la departamentul FR.']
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
  <div class="row" style="justify-content:center;margin-top:24px"><button class="btn ghost" data-act="nav" data-v="events">Evenimente</button><button class="btn ghost" data-act="nav" data-v="team">Echipă</button><button class="btn ghost" data-act="openAccount">Setări</button></div>`;
}
function tasksSimplu(){
  const al=alMeuDeschis(),t=SIMPLU_TOT?D.tasks.filter(x=>!CLOSED.includes(x.status)&&x.status!=='Propunere').sort(byDead):al;
  return `<div class="row sec"><h2 class="grow tp" style="margin:0">${SIMPLU_TOT?'Toate task-urile':'Task-urile mele'}</h2><button class="btn" data-act="newTask" data-ev="GENERAL">+ Task nou</button></div>${list(t)}
  <p style="text-align:center;margin-top:16px"><button class="btn ghost" data-act="simpluTot">${SIMPLU_TOT?'Arată doar task-urile mele':'Arată și task-urile colegilor'}</button></p>`;
}

/* ---------- locația: o arată doar cine alege asta ---------- */
// Pleacă spre server cel mult poziția rotunjită la ~1 km, doar de pe dispozitivul pe care ai pornit-o și doar cât e aplicația deschisă.
const LOC_PAS=15*60*1000;
const locCheie=()=>'uso_loc_'+me().email;
const locNivel=()=>(D.prefs||{}).loc||'nu';
const aMea=()=>(D.locatii||[]).find(x=>x.email===me().email);
const pozitie=()=>new Promise((ok,no)=>{
  if(!navigator.geolocation)return no(new Error('Dispozitivul nu știe unde se află.'));
  navigator.geolocation.getCurrentPosition(p=>ok({lat:Math.round(p.coords.latitude*100)/100,lon:Math.round(p.coords.longitude*100)/100}),
    e=>no(new Error(e.code===1?'Browserul nu are voie să afle locația. O poți permite din setările site-ului, în browser.':'Nu am putut afla locația. Încearcă din nou.')),{timeout:12000,maximumAge:300000});
});
async function numeLoc(p){
  try{const j=await (await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${p.lat}&longitude=${p.lon}&localityLanguage=ro`)).json();
    return String(j.locality||j.city||j.principalSubdivision||'').slice(0,60);}catch(e){return'';}
}
let LOC_LUCREAZA=false;
async function trimiteLoc(nivel,eticheta){
  const p=await pozitie(),loc=await numeLoc(p);
  if(!loc&&nivel==='oras')throw new Error('Nu am putut afla numele orașului. Încearcă din nou.');
  const r=await api('setLocatie',Object.assign({nivel,loc,eticheta},nivel==='zona'?p:{}));
  D.locatii=r.locatii;D.prefs=Object.assign({},D.prefs,{loc:nivel});
}
async function locActualizeaza(){
  if(!D||D.impersonating||document.hidden||LOC_LUCREAZA||!serverMin('7.2.0')||locNivel()==='nu'||localStorage.getItem(locCheie())!=='1')return;
  const eu=aMea();if(eu&&Date.now()-eu.la<LOC_PAS)return;
  LOC_LUCREAZA=true;
  try{await trimiteLoc(locNivel(),eu?eu.eticheta:'');if(view==='team')renderApp();}catch(e){console.warn('Locația nu s-a actualizat',e);}finally{LOC_LUCREAZA=false;}
}
setInterval(locActualizeaza,60000);
document.addEventListener('visibilitychange',locActualizeaza);

function locContHtml(){
  if(!serverMin('7.2.0'))return'';
  const n=locNivel(),eu=aMea(),aici=localStorage.getItem(locCheie())==='1';
  return `<h3>Locația mea</h3><div class="vtog" style="flex-wrap:wrap">${[['nu','Nu o arăt'],['oras','Doar orașul'],['zona','Zona (cam 1 km)']].map(([k,l])=>`<button type="button" class="${n===k?'on':''}" aria-pressed="${n===k}" data-act="setLoc" data-n="${k}">${l}</button>`).join('')}</div>
  ${n==='nu'?'':`<p class="small">${ic('map-pin')} ${eu?`Colegii văd: <b>${esc([eu.eticheta,eu.loc].filter(Boolean).join(', ')||'zona ta')}</b>, ${ago(eu.la)}.`:'Acum nu se vede nimic: ultima locație a expirat.'}${aici?'':' Se actualizează de pe alt dispozitiv.'}</p>
  ${eu&&aici?`<form data-form="locEt" class="row"><input class="grow" name="eticheta" maxlength="40" aria-label="Unde ești, pe scurt" value="${esc(eu.eticheta)}" placeholder="ex. La facultate"><button class="btn ghost">Salvează</button></form>`:''}`}
  <p class="muted small">O văd toți membrii cu cont, la Echipă. Se trimite doar cât ai aplicația deschisă și dispare după 12 ore sau imediat ce alegi „Nu o arăt”. Numele orașului vine de la BigDataCloud, care primește poziția rotunjită la cam 1 km.</p>`;
}
function locEchipaHtml(){
  if(!serverMin('7.2.0'))return'';
  const l=(D.locatii||[]).slice().sort((a,b)=>b.la-a.la);
  return `<div class="sec"><div class="hd"><h2>${ic('map-pin')} Unde sunt colegii</h2><span class="muted small">${l.length||''}</span></div>${l.map(x=>{const u=D.allUsers.find(y=>y.email===x.email);if(!u)return'';
    return `<div class="loc"><span class="av" style="background:${culoareDept(u.dept||'Conducere')}" aria-hidden="true">${esc(initiale(u.nume))}</span><div class="grow"><b>${esc(u.nume)}</b><div class="small">${esc([x.eticheta,x.loc].filter(Boolean).join(', ')||'Zonă aproximativă')}</div><div class="muted small">${esc(u.functie)} · ${ago(x.la)}</div></div>${x.lat===undefined?'':`<a class="btn ghost sm" href="https://www.google.com/maps/search/?api=1&query=${Number(x.lat)},${Number(x.lon)}" target="_blank" rel="noopener noreferrer">Pe hartă</a>`}</div>`;}).join('')||'<div class="empty">'+ic('map-pin')+'Niciun coleg nu își arată locația acum.</div>'}
  ${locNivel()==='nu'&&!D.impersonating?'<button class="btn ghost sm" style="margin-top:8px" data-act="openAccount">Arată și locația mea, din Setări</button>':''}</div>`;
}

/* ---------- setările contului ---------- */
const alegere=(k,l)=>`<div class="vtog" style="flex-wrap:wrap">${l.map(([v,t])=>`<button type="button" class="${pref(k)===v?'on':''}" aria-pressed="${pref(k)===v}" data-act="setPref" data-k="${k}" data-val="${v}">${t}</button>`).join('')}</div>`;
function setariHtml(){
  return `${D.impersonating?`<div class="note">${ic('eye')} Vezi aplicația cu setările lui ${esc(me().nume)}. Aici nu le poți schimba; ale tale revin când ieși din „Vezi ca”.</div>`:''}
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
 setLoc(el){return run(el,async()=>{const n=el.dataset.n;
   if(n==='nu'){const r=await api('setLocatie',{nivel:'nu'});localStorage.removeItem(locCheie());D.locatii=r.locatii;D.prefs=Object.assign({},D.prefs,{loc:'nu'});toast('Locația ta nu se mai vede');}
   else{await trimiteLoc(n,(aMea()||{}).eticheta||'');localStorage.setItem(locCheie(),'1');toast('Colegii îți văd acum locația');}
   renderApp();if(modal)renderModal();});},
});
FORMS.locEt=async f=>{await trimiteLoc(locNivel(),vals(f).eticheta.trim());toast('Salvat');renderApp();if(modal)renderModal();};
