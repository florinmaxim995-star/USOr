// 15_harta.js — harta colegilor, cine e online, conturile de funcție și „Intră ca”.

/* ---------- conturi fără om și acțiuni în locul altcuiva ---------- */
// Cum apare cineva în liste: „Ana Pop — Manager HR”, iar contul de funcție doar cu numele funcției
const cineU=u=>u.liber?u.functie+' (fără om)':u.nume+' — '+u.functie;
const IN_CONTUL='contul funcției';
const facutText=x=>!x||!x.facutDe?'':x.inLocul===IN_CONTUL?'făcut de administrator în contul funcției':`făcut de ${x.facutDe} în locul lui ${x.inLocul}`;
const facutHtml=x=>x&&x.facutDe?`<div class="muted small">${ic('eye')} ${esc(facutText(x))}</div>`:'';
const motivAdmin=x=>x&&x.facutDe?' <span class="muted">(motiv scris de administrator)</span>':'';
const bifatHtml=t=>{const f=t.det&&t.det.facut;return f&&t.status==='Finalizat'?`<div class="note">${ic('check')} Task ${esc(facutText({facutDe:f.de,inLocul:f.loc}))}, ${ago(f.la)}.</div>`:'';};

// Ce a făcut administratorul în locul meu; apare în Notificări, ca să pot corecta
function inLoculMeu(){
  const eu=me().email,al=x=>x&&x.facutDe&&x.inLocul!==IN_CONTUL;
  return [...D.votes.filter(v=>al(v)&&String(v.email).toLowerCase()===eu).map(v=>({id:v.idTask,la:roMs(v.data),cine:v.facutDe,text:`a votat în locul tău: ${String(v.decizie).replace('[Runda veche] ','')}`})),
    ...D.tasks.filter(t=>al(t.alegerea)).map(t=>({id:t.id,la:roMs(t.alegerea.la),cine:t.alegerea.facutDe,text:'a ales în locul tău: '+numeVarianta(t,t.alegerea.varianta)})),
    ...D.tasks.filter(t=>t.status==='Finalizat'&&t.det&&t.det.facut&&t.det.facut.email===eu&&t.det.facut.loc!==IN_CONTUL).map(t=>({id:t.id,la:t.det.facut.la,cine:t.det.facut.de,text:'a bifat task-ul în locul tău'}))].filter(x=>taskById(x.id));
}

async function intraCa(email){
  const u=D.allUsers.find(x=>x.email===email);
  const r=await api('impersonate',{email});
  localStorage.setItem('uso_prev_token',token);token=r.token;localStorage.setItem('uso_token',token);modal=null;L.err='';
  await refresh();renderModal();toast('Ești în contul '+(u?u.functie:''));
}

// Fereastra „Intră ca…”: toate funcțiile din foaie, și cele fără om
function intraLista(){
  const l=(D.adminFunctions||[]).filter(r=>r.functie&&r.email!==me().email).slice().sort((a,b)=>a.functie.localeCompare(b.functie,'ro'));
  return `${l.length>7?field('Caută','<input id="intraCauta" autocomplete="off" placeholder="ex. HR sau Ana Pop">'):''}<div id="intraLista">${l.map(r=>{
    const om=r.activ&&r.email,u=r.liber&&D.allUsers.find(x=>x.liber&&x.functie===r.functie);
    return `<div class="arow" data-cauta="${esc(norm(r.functie+' '+(om?r.nume:'')))}"><div class="grow"><span class="fn">${esc(r.functie)}</span><div class="${om?'who':'free'}">${om?esc(r.nume):r.liber?'cont de funcție, în așteptarea unui om':'fără om și fără cont'}</div></div><div class="acts">${om||u?`<button class="btn sm" data-act="intraCa" data-e="${esc(om?r.email:u.email)}">Intră</button>`:`<button class="btn ghost sm" data-act="creeazaIntra" data-fn="${esc(r.functie)}">Creează contul și intră</button>`}</div></div>`;}).join('')||'<div class="empty">Nu există alte funcții în foaie.</div>'}</div>`;
}
document.addEventListener('input',e=>{if(e.target.id!=='intraCauta')return;const q=norm(e.target.value);$$('#intraLista .arow').forEach(r=>r.classList.toggle('hide',!r.dataset.cauta.includes(q)));});

/* ---------- cine e online ---------- */
const acumServer=()=>D.acum||Date.now();
const eOnline=u=>!!u.vazut&&!D._dinCache&&acumServer()-u.vazut<120000;
function vazutText(u){
  const m=Math.floor((acumServer()-u.vazut)/60000),h=Math.floor(m/60),d=Math.floor(h/24);
  return m<60?`acum ${Math.max(2,m)} min`:h<24?`acum ${h===1?'o oră':h+' ore'}`:d===1?'ieri':`acum ${d} ${d>=20?'de ':''}zile`;
}
function stareOnline(u){
  if(u.liber)return'<span class="badge">în așteptarea unui om</span>';
  if(!serverMin('7.3.0'))return'';
  return eOnline(u)?'<span class="onl da"><i></i>online acum</span>':`<span class="onl"><i></i>${u.vazut?'a fost online '+vazutText(u):'nu a intrat încă'}</span>`;
}
// Cât e deschisă o fereastră sau se scrie ceva, datele nu se actualizează; semnalul de prezență pleacă totuși
let SEMNAL_LA=0;
setInterval(()=>{
  if(!token||!D||D.impersonating||document.hidden||!serverMin('7.3.0')||Date.now()-Math.max(SEMNAL_LA,D._primit||0)<60000)return;
  SEMNAL_LA=Date.now();api('semnal').catch(()=>{});
},15000);

/* ---------- partajarea locației ---------- */
const LOC_PAS=2*60*1000;
const locCheie=()=>'uso_loc_'+me().email;
const locPornita=()=>(D.prefs||{}).loc==='da';
const locAici=()=>localStorage.getItem(locCheie())==='1';
const pozitie=()=>new Promise((ok,no)=>{
  if(!navigator.geolocation)return no(new Error('Dispozitivul nu știe unde se află.'));
  navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lon:p.coords.longitude,prec:p.coords.accuracy}),
    e=>{const x=new Error(e.code===1?'Browserul nu are voie să afle locația, așa că partajarea este oprită. O poți permite din setările site-ului, în browser.':'Nu am putut afla locația. Încearcă din nou.');x.refuz=e.code===1;no(x);},{enableHighAccuracy:true,timeout:20000,maximumAge:60000});
});
let LOC_LA=0,LOC_LUCREAZA=false;
async function locActualizeaza(fortat){
  if(!token||!D||D.impersonating||document.hidden||LOC_LUCREAZA||!serverMin('7.3.0')||!locPornita()||!locAici()||(fortat!==true&&Date.now()-LOC_LA<LOC_PAS))return;
  LOC_LUCREAZA=true;LOC_LA=Date.now();const cheie=locCheie();
  try{await api('setLocatie',await pozitie());}
  catch(e){
    if(e.refuz){localStorage.removeItem(cheie);toast('Browserul nu mai are voie să afle locația. Pe hartă rămâne ultima, până oprești partajarea din Setări.','err');}
    else if(e.extra&&e.extra.partajareOprita){localStorage.removeItem(cheie);D.prefs.loc='nu';}
    else console.warn('Locația nu s-a actualizat',e);
  }finally{LOC_LUCREAZA=false;}
}
setInterval(locActualizeaza,15000);
document.addEventListener('visibilitychange',()=>locActualizeaza());

async function schimbaPartajarea(pornita){
  if(pornita){
    const p=await pozitie(); // browserul cere permisiunea aici; la refuz nu se schimbă nimic
    await api('partajeaza',{pornita:true});D.prefs=Object.assign({},D.prefs,{loc:'da'});
    localStorage.setItem(locCheie(),'1');LOC_LA=Date.now();await api('setLocatie',p);
    toast('Colegii te văd acum pe hartă');
  }else{
    await api('partajeaza',{pornita:false});D.prefs=Object.assign({},D.prefs,{loc:'nu'});localStorage.removeItem(locCheie());
    toast('Nu mai apari pe hartă, iar locația ta a fost ștearsă');
  }
  await refresh(true);if(view==='harta')hartaIa();
}
function locComutator(id){
  if(!serverMin('7.3.0')||D.impersonating||me().liber)return'';
  return `<label class="citem"><input type="checkbox" data-loc="1" id="${id}" ${locPornita()?'checked':''}> Arată-mi locația</label>${locPornita()&&!locAici()?`<p class="small">Se actualizează de pe alt dispozitiv. <button type="button" class="btn ghost sm" data-act="locAici">Folosește și acest dispozitiv</button></p>`:''}`;
}
const LOC_NOTA='Toți membrii cu cont îți văd pe hartă locul exact, cu ora. Se trimite la 2 minute, doar cât ai aplicația deschisă. După ce o închizi, ultimul loc rămâne pe hartă, în gri, până oprești partajarea; la oprire se șterge. Nu se păstrează traseul.';
const locContHtml=()=>{const c=locComutator('locSet');return c?`<h3>Locația mea</h3>${c}<p class="muted small">${LOC_NOTA}</p>`:'';};
document.addEventListener('change',e=>{
  if(!e.target.dataset||!e.target.dataset.loc)return;const el=e.target,vrea=el.checked;
  run(el,async()=>{try{await schimbaPartajarea(vrea);}finally{renderApp();if(modal)renderModal();}});
});

/* ---------- harta ---------- */
// Leaflet (BSD-2) e lângă site și se încarcă doar când deschizi harta; imaginile hărții vin de la OpenStreetMap.
TABS.push(['harta','Hartă']);TAB_ICONS.harta=ic('map-pin');
const LEAFLET='leaflet-1.9.4';
let HARTA=null,HARTA_STRAT=null,HARTA_OAMENI=null,HARTA_ACUM=0,HARTA_PRIMIT=0,HARTA_LA='',HARTA_MISCA=0,HARTA_ERR='',HARTA_INCADRAT=false;
const hartaInMiscare=()=>view==='harta'&&Date.now()-HARTA_MISCA<1200;
const incarcaLeaflet=()=>window.L_HARTA||(window.L_HARTA=new Promise((ok,no)=>{
  const c=document.createElement('link');c.rel='stylesheet';c.href='css/'+LEAFLET+'.css';document.head.append(c);
  const vechi=window.L,s=document.createElement('script');s.src='js/'+LEAFLET+'.js';
  s.onload=()=>ok(window.L.noConflict?window.L.noConflict():window.L);s.onerror=()=>{window.L_HARTA=null;no(new Error('Harta nu s-a putut încărca. Verifică internetul.'));};document.head.append(s);
}));
const varstaLoc=x=>HARTA_ACUM-x.la+(Date.now()-HARTA_PRIMIT);
const locProaspat=x=>varstaLoc(x)<5*60000;
const omul=x=>D.allUsers.find(u=>u.email===x.email);
const oraLoc=x=>locProaspat(x)?'acum':vazutText({vazut:acumServer()-varstaLoc(x)});

async function hartaIa(){
  if(!serverMin('7.3.0'))return;
  try{const r=await api('getHarta');HARTA_OAMENI=r.oameni;HARTA_ACUM=r.acum;HARTA_PRIMIT=Date.now();HARTA_ERR='';}catch(e){HARTA_ERR=e.message;}
  if(view!=='harta')return;
  const l=$('#hartaLista');if(l)l.innerHTML=hartaLista();hartaPuncte();accesibil();
}
setInterval(()=>{if(token&&D&&view==='harta'&&!document.hidden&&Date.now()-HARTA_PRIMIT>55000)hartaIa();},10000);

function hartaLista(){
  if(!HARTA_OAMENI)return HARTA_ERR?`<div class="empty">${esc(HARTA_ERR)}</div>`:'<div class="sk" style="height:64px"></div>';
  return HARTA_OAMENI.slice().sort((a,b)=>b.la-a.la).map(x=>{const u=omul(x);return!u?'':`<div class="loc"><span class="av" style="background:${locProaspat(x)?culoareDept(u.dept||'Conducere'):'#a8a39a'}" aria-hidden="true">${esc(initiale(u.nume))}</span><div class="grow"><b>${esc(u.nume)}</b><div class="muted small">${esc(u.functie)} · ${oraLoc(x)}</div></div><button class="btn ghost sm" data-act="hartaLa" data-e="${esc(x.email)}">Arată</button></div>`;}).join('')
    ||'<div class="empty">'+ic('map-pin')+'Nimeni nu își arată locația acum.</div>';
}
VIEWS.harta=()=>serverMin('7.3.0')?`<h2 class="tp" style="margin:0 0 12px">Harta colegilor</h2><div id="hartaLoc"></div>${locComutator('locHarta')?`<div class="card" style="margin-bottom:16px">${locComutator('locHarta')}<p class="muted small" style="margin-bottom:0">${LOC_NOTA}</p></div>`:''}<div id="hartaLista">${hartaLista()}</div>`
  :'<div class="empty">Harta are nevoie de serverul nou (7.3.0). Anunță administratorul platformei.</div>';

// Pagina se redesenează des; harta e un singur element, pus la loc după fiecare redesenare
async function hartaMonteaza(){
  const loc=$('#hartaLoc');if(!loc)return;
  if(!HARTA){
    if(!HARTA_PRIMIT)hartaIa();
    let Lf;try{Lf=await incarcaLeaflet();}catch(e){const l=$('#hartaLoc');if(l)l.innerHTML=`<div class="empty">${esc(e.message)}</div>`;return;}
    if(!HARTA){
      const el=document.createElement('div');el.id='harta';el.setAttribute('role','region');el.setAttribute('aria-label','Harta colegilor');
      const l=$('#hartaLoc');if(!l)return;l.replaceChildren(el);
      HARTA=Lf.map(el,{zoomControl:true,maxZoom:19}).setView([47.0465,21.9189],13);HARTA.Lf=Lf;
      HARTA.attributionControl.setPrefix('');
      Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(HARTA);
      HARTA_STRAT=Lf.layerGroup().addTo(HARTA);
      HARTA.on('move zoomstart',()=>{HARTA_MISCA=Date.now();});
      HARTA.on('moveend',()=>setTimeout(()=>{if(!hartaInMiscare())deseneazaAmanat();},1300));
      HARTA.on('zoomend',hartaPuncte);
    }
  }
  const l=$('#hartaLoc'),el=HARTA.getContainer();if(!l)return;
  if(el.parentNode!==l){l.replaceChildren(el);HARTA.invalidateSize({pan:false});}
  hartaPuncte();
}
// Cei aflați în același loc (la sediu, de exemplu) apar ca un singur punct cu numărul lor
function hartaGrupuri(){
  const g=[];
  (HARTA_OAMENI||[]).filter(omul).forEach(x=>{const p=HARTA.latLngToLayerPoint([x.lat,x.lon]),c=g.find(y=>y.p.distanceTo(p)<34);c?c.l.push(x):g.push({p,l:[x]});});
  return g;
}
function hartaPuncte(){
  if(!HARTA||!HARTA_OAMENI||!HARTA.getContainer().isConnected)return;
  if(!HARTA_INCADRAT&&HARTA_OAMENI.length){HARTA_INCADRAT=true;if(!HARTA_LA){HARTA.fitBounds(HARTA_OAMENI.map(x=>[x.lat,x.lon]),{padding:[50,50],maxZoom:16,animate:false});}}
  const Lf=HARTA.Lf,deschis=HARTA_STRAT.deschis;HARTA_STRAT.clearLayers();
  hartaGrupuri().forEach(g=>{
    const x=g.l[0],u=omul(x),unu=g.l.length===1,nou=g.l.some(locProaspat),cheie=g.l.map(y=>y.email).sort().join();
    const m=Lf.marker([x.lat,x.lon],{keyboard:true,title:unu?u.nume:g.l.length+' colegi',icon:Lf.divIcon({className:'',iconSize:[0,0],html:`<div class="pct ${nou?'':'vechi'}"><b style="background:${!nou?'#a8a39a':unu?culoareDept(u.dept||'Conducere'):'#ffdb58'}">${unu?esc(initiale(u.nume)):g.l.length}</b><span>${unu?esc(u.functie):g.l.length+' colegi aici'}</span></div>`})});
    m.bindPopup(g.l.map(y=>{const o=omul(y);return `<p><b>${esc(o.nume)}</b><br>${esc(o.functie)}<br>${oraLoc(y)}${y.prec>100?` · cu aproximație de ${y.prec>=1000?Math.round(y.prec/1000)+' km':y.prec+' m'}`:''}</p>`;}).join(''),{autoPan:false,maxHeight:220});
    m.on('popupopen',()=>{HARTA_STRAT.deschis=cheie;}).on('click',()=>{HARTA_STRAT.deschis=cheie;});
    HARTA_STRAT.addLayer(m);
    if(HARTA_LA&&g.l.some(y=>y.email===HARTA_LA)){HARTA_LA='';m.openPopup();}else if(deschis===cheie)m.openPopup();
  });
  if(HARTA_LA&&!HARTA_OAMENI.some(x=>x.email===HARTA_LA))HARTA_LA='';
}
function hartaArata(email){
  HARTA_LA=email;const x=(HARTA_OAMENI||[]).find(y=>y.email===email);
  if(HARTA&&x){HARTA.setView([x.lat,x.lon],17,{animate:false});hartaPuncte();HARTA.getContainer().scrollIntoView({block:'nearest'});}
}

Object.assign(ACTIONS,{
 locAici(el){return run(el,async()=>{const p=await pozitie();localStorage.setItem(locCheie(),'1');LOC_LA=Date.now();await api('setLocatie',p);toast('Locația se actualizează și de aici');renderApp();if(modal)renderModal();});},
 hartaLa(el){hartaArata(el.dataset.e);},
 async openHarta(el){MORE_OPEN=false;modal=null;const e=el.dataset.e||'';HARTA_LA=e;view='harta';localStorage.setItem('uso_view',view);renderApp();renderModal();await hartaIa();if(e){await hartaMonteaza();hartaArata(e);}},
 intraCa(el){return run(el,()=>intraCa(el.dataset.e));},
 creeazaIntra(el){return run(el,async()=>{const fn=el.dataset.fn;await api('adminAddFunctie',{functie:fn});if(!_dataFresh)await refresh(true);const u=D.allUsers.find(x=>x.liber&&x.functie===fn);if(!u)throw new Error('Contul nu a apărut încă. Reîncarcă pagina și încearcă din nou.');await intraCa(u.email);});},
 adminAddFunctie(el){return run(el,async()=>{await api('adminAddFunctie',{functie:el.dataset.fn});await done('Cont de funcție creat pentru „'+el.dataset.fn+'”');modal=freshAdminModal();renderModal();});},
 adminReseteaza(el){const functie=el.dataset.fn;if(!confirm('Ștergi ce s-a făcut de probă în contul „'+functie+'”? Voturile se șterg, iar task-urile bifate se redeschid. Nu se poate anula.'))return;
   return run(el,async()=>{const r=await api('adminReseteazaFunctie',{functie});await done(`Resetat: ${r.voturi} ${r.voturi===1?'vot':'voturi'}, ${r.bife} ${r.bife===1?'task':'task-uri'}`);});},
});
FORMS.adminFunctie=async f=>{const v=vals(f);await api('adminAddFunctie',{functie:v.functie,dept:v.dept,poateVota:!!v.poateVota});await done('Cont de funcție creat');modal=freshAdminModal();renderModal();};

/* ---------- pagina Echipă ---------- */
const FARA_DEPT='Fără departament';
const ordineDept=d=>normTight(d)==='birou'?0:normTight(d)==='secretariat'?1:d===FARA_DEPT?3:2;
const ordineFct=f=>{const x=normTight(f);return x.startsWith('presedinte')?0:x==='vpi'||x.includes('intern')&&x.includes('vice')?1:x==='vpe'||x.includes('extern')?2:x==='sga'||x.includes('adjunct')?5:4;};
VIEWS.team=()=>{
  if(!serverMin('7.3.0'))return echipaVeche();
  const st={};D.coordStats.forEach(c=>{st[c.email+'|'+c.functie]=c;});
  const grup={},harta=new Set(D.peHarta||[]);D.allUsers.forEach(u=>{(grup[u.dept||FARA_DEPT]=grup[u.dept||FARA_DEPT]||[]).push(u);});
  const n=new Set(D.allUsers.filter(u=>!u.liber&&eOnline(u)).map(u=>u.email)).size;
  return `<div class="row sec"><h2 class="grow tp" style="margin:0">Echipa <span class="muted small">${n} online</span></h2><button class="btn ghost" data-act="openHarta">${ic('map-pin')} Hartă</button></div>`+Object.keys(grup).sort((a,b)=>ordineDept(a)-ordineDept(b)||a.localeCompare(b,'ro')).map(g=>`<div class="sec"><div class="hd"><h2>${esc(g)}</h2><span class="muted small">${grup[g].length}</span></div><div class="grid">${grup[g].sort((a,b)=>ordineFct(a.functie)-ordineFct(b.functie)).map(u=>{const c=st[u.email+'|'+u.functie];
    return `<div class="card team-card" ${c?`data-act="teamFilter" data-f="${esc(u.functie)}"`:'style="cursor:default"'}><div style="display:flex;gap:12px;align-items:center"><span class="av" style="background:${u.liber?'#a8a39a':culoareDept(g)}" aria-hidden="true">${esc(initiale(u.nume))}</span><div style="min-width:0;flex:1"><b>${esc(u.nume)}</b>${u.liber?'':`<div><span class="pas" style="background:${culoareDept(g)}">${esc(u.functie)}</span></div>`}<div style="margin-top:4px">${stareOnline(u)}</div></div>${harta.has(u.email)?`<button class="btn ghost sm" data-act="openHarta" data-e="${esc(u.email)}" title="Arată pe hartă" aria-label="Arată-l pe hartă pe ${esc(u.nume)}">${ic('map-pin')}</button>`:''}</div>
    ${c?`<div class="row" style="margin:12px 0 8px"><span class="badge s-prog">${c.count} active</span><span class="badge s-ok">${c.doneCount} finalizate</span></div>${c.journalUrl?linkA(c.journalUrl,'Jurnal activitate'):'<span class="muted small">Fără jurnal încă</span>'}`:''}</div>`;}).join('')}</div></div>`).join('');
};
