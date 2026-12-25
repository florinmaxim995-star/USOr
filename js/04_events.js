// 04_events.js — evenimente, chat, proiecte/materiale, sponsori (FR), upload fișiere eveniment.

const SLOTS=['PRESEDINTE','VPI','VPE'];

const SLOT_LABEL={PRESEDINTE:'Președinte',VPI:'VPI',VPE:'VPE'};

const MAX_UPLOAD=10*1024*1024;

const MIMES=['application/pdf','image/png','image/jpeg','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];


function evProgress(e){
  if(e.gata){const [d,m]=e.gata;return{m,d,p:m?Math.round(d*100/m):0};} // cine vede doar task-urile lui află doar cât e gata
  const m=e.stadiu&&e.stadiu.length?e.stadiu:tasksForEvent(e.id).filter(t=>t.obligatoriu);const d=m.filter(t=>CLOSED.includes(t.status)).length;
  return {m:m.length,d,p:m.length?Math.round(d*100/m.length):0};
}

// Cine are ceva de făcut acum la eveniment (fără cei care așteaptă pe altcineva)
function acumHtml(e){
  if(e.status==='Arhivat')return'';
  const s=(e.stadiu||[]).filter(x=>!CLOSED.includes(x.status)&&!x.asteapta).sort(byDead);if(!s.length)return'';
  return `<div class="small" style="margin-bottom:8px"><b>Acum e rândul:</b> ${[...new Set(s.map(x=>x.dept))].map(d=>s.some(x=>x.dept===d&&isOverdue(x))?`<span class="dl late">${esc(d)}</span>`:esc(d)).join(', ')}</div>`;
}

// Afișul aprobat al evenimentului, dacă se poate arăta ca poză
const afisEv=e=>{const p=(e.postari||[]).find(x=>x.link&&x.tip!=='Vot_Clip'&&!isFrameUrl(x.link));return p?pozaMica(p.link):'';};
const etichEv=e=>`${e.marime?`<span class="tag">${e.marime==='mic'?'Mic':'Mare'}</span>`:''}${e.internationali==='DA'?`<span class="tag">${ic('globe')} Internațional</span>`:''}`;
// Oricine poate da un task la eveniment; pentru altă funcție, cine nu e în conducere trimite o propunere
const taskNouEv=e=>e.status==='Arhivat'||D.impersonating?'':`<button class="btn sm" data-act="newTask" data-ev="${esc(e.id)}">+ Task nou</button>`;
function evCard(e){
  const p=evProgress(e), afis=afisEv(e), viu=e.data&&e.status!=='Arhivat', meteo=typeof meteoEvHtml==='function'?meteoEvHtml(e):'';
  return `<div class="card ev"><div class="afis" data-act="openEvent" data-id="${esc(e.id)}" aria-label="Deschide: ${esc(e.nume)}">${e.data?`<b>${Number(e.data.slice(8))}</b><small>${LUNI[Number(e.data.slice(5,7))-1]}${e.data.slice(0,4)===D.todayStr.slice(0,4)?'':' '+e.data.slice(0,4)}</small>`:`<small>fără dată</small>`}${afis?`<img src="${esc(afis)}" alt="" loading="lazy" onerror="this.remove()">`:''}</div>
  <div style="min-width:0"><div class="evh"><div class="grow"><h2>${esc(e.nume)}</h2><div class="muted small">${viu?`<span class="ramas">${textZile(zilePana(e.data))}</span>`:e.data?fmtD(e.data):'fără dată'}${meteo}</div></div>${e.anulat||e.status==='Arhivat'?badge(e.anulat?'Anulat':e.status):''}</div>
  ${salaCard(e)}${acumHtml(e)}
  ${p.m?`<div class="evp" data-act="openEvent" data-id="${esc(e.id)}"><div class="bar"><i style="width:${p.p}%"></i></div><span>${p.d} din ${p.m} gata</span></div>`:''}
  <div class="row"><button class="btn ghost sm" data-act="openEvent" data-id="${esc(e.id)}">Deschide</button>${taskNouEv(e)}</div></div></div>`;
}
// Secțiuni pliabile pe pagina evenimentului; ce deschide omul rămâne deschis
const SECT={};
// data-d = cum a fost desenată: doar ce schimbă omul se ține minte
document.addEventListener('toggle',e=>{const s=e.target.dataset,k=s&&s.sect;if(k&&s.d!==(e.target.open?'1':'0')){SECT[k]=e.target.open;s.d=e.target.open?'1':'0';}},true);
const sectDes=(k,deschis)=>!!(SECT[k]===undefined?(simplu()?k==='taskuri':deschis):SECT[k]);
const sect=(k,titlu,html,deschis)=>html.trim()?`<details class="sect" data-sect="${k}" data-d="${sectDes(k,deschis)?1:0}" ${sectDes(k,deschis)?'open':''}><summary>${titlu}${ic('chevron-down')}</summary><div>${html}</div></details>`:'';
const faraTitlu=h=>h.replace(/^\s*<h3>.*?<\/h3>/,'');

/* ---------- MODALE ---------- */
// Închide modalul cu o scurtă animație de revenire (fade+scale out) în loc să dispară brusc

const fmtLimita=s=>{const [z,o]=String(s||'').split(' ');return z?fmtD(z)+(o?' '+o:''):'—';};

function sponsoriBox(e){
  const arch=e.status==='Arhivat',sp=D.sponsors.filter(s=>s.idEv===e.id), pro=sp.filter(s=>s.tip==='Prospect'), conf=sp.filter(s=>s.tip==='Confirmat');
  return `  <h3>Sponsori (FR)</h3>
  ${conf.length?`<div class="small"><b>Confirmați</b></div>${conf.map(s=>`<div class="vote good"><b>${esc(s.nume)}</b>${s.detalii?' — '+esc(s.detalii):''} ${canFr()&&!arch?`<button class="btn danger sm" style="float:right" data-act="delSp" data-sid="${esc(s.id)}">${ic('x')}</button>`:''}</div>`).join('')}`:''}
  ${pro.length?`<div class="small"><b>De contactat</b></div>${pro.map(s=>`<div class="vote" data-scope="sp-${esc(s.id)}"><b>${esc(s.nume)}</b> ${esc(s.detalii)}${canFr()&&!arch?`<div class="row" style="margin-top:5px"><input name="detalii" class="grow" placeholder="Ce s-a primit?"><button class="btn sm" data-act="promoteSp" data-sid="${esc(s.id)}">Confirmat</button><button class="btn danger sm" data-act="delSp" data-sid="${esc(s.id)}">${ic('x')}</button></div>`:''}</div>`).join('')}`:''}
  ${!sp.length?'<p class="muted small">Niciun sponsor.</p>':''}
  ${canFr()&&!arch?`<div data-scope="addsp" style="margin-top:8px"><div class="two">${field('Sponsor','<input name="nume" maxlength="150">')}${field('Tip','<select name="tip"><option>Prospect</option><option>Confirmat</option></select>')}</div>${field('Detalii','<input name="detalii" maxlength="1000">')}<button class="btn ghost sm" data-act="addSp" data-id="${esc(e.id)}">Adaugă sponsor</button></div>`:''}`;
}
// Unde a ajuns fiecare departament (doar pasul și statusul, fără conținutul task-urilor altora)
function stadiuBox(e){
  const s=e.stadiu||[];if(!s.length)return'';
  return `<h3>Stadiul departamentelor</h3>${s.slice().sort(byDead).map(x=>`<div class="small" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:7px 0"><span><b>${esc(x.dept)}</b><br><span class="muted">${esc(x.titlu?x.titlu.split(' — ')[0]:TIP_LABEL[x.tip]||x.tip)}${x.asteapta?'<br>'+ic('hourglass')+' așteaptă '+esc(x.asteapta):''}</span></span><span style="display:flex;align-items:center;gap:8px;white-space:nowrap"><span class="dl ${isOverdue(x)?'late':''}">${x.deadData?fmtD(x.deadData):''}</span>${badge(x.status)}</span></div>`).join('')}`;
}
const galerieMica=p=>p.tip==='Vot_Clip'||esteClip(p.link)?`<div style="max-width:260px;margin:8px 0">${clipHtml(p.link)}</div>${p.premium?'<p class="small">'+ic('triangle-alert')+' Conține elemente premium: verifică înainte de postare.</p>':''}`:`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:8px 0">${[p.link,...(p.galerie||[])].map((u,i)=>isFrameUrl(u)?`<div>${mediaPreviewHtml(u)}${linkA(u,frameName(u))}</div>`:`<a href="${safeUrl(u)}" target="_blank" rel="noopener noreferrer"><img src="${esc(pozaMica(u))}" loading="lazy" alt="${esc(p.titlu)}, slide ${i+1}" style="width:100%;display:block;border-radius:var(--r1)" onerror="this.replaceWith('Deschide slide-ul ${i+1}')"></a>`).join('')}</div>`;
// Postarea gata de publicat: afișele aprobate, textul final și linkul după publicare
function postariBox(e){
  const p=e.postari||[];if(!p.length&&!e.textFinal&&!e.textEn&&!e.postat)return'';
  return `<h3>Postarea aprobată</h3>${p.map(x=>`<b class="small">${esc(x.titlu)}</b>${galerieMica(x)}`).join('')}
  ${e.textFinal?`<p style="white-space:pre-wrap">${esc(e.textFinal)}</p>`:''}${e.textEn?`<details><summary class="small">Textul în engleză</summary><p style="white-space:pre-wrap">${esc(e.textEn)}</p></details>`:''}
  ${e.postat?`<p class="small"><b>Publicat</b>${e.postat.link?' · '+linkA(e.postat.link,'vezi postarea'):''}${e.postat.nota?' · '+esc(e.postat.nota):''}</p>`:''}`;
}
// Ce îi trebuie responsabilului din munca celorlalte departamente, direct în task
function contextBox(t){
  const e=evById(t.idEv);if(!e)return'';
  const conf=D.sponsors.filter(s=>s.idEv===e.id&&s.tip==='Confirmat');
  const sponsori=conf.length?`<div class="small" style="margin-top:6px"><b>Sponsori confirmați:</b> ${conf.map(s=>esc(s.nume)+(s.detalii?' ('+esc(s.detalii)+')':'')).join(', ')}</div>`:'';
  const formular=e.hrFormLink?`<div class="small" style="margin-top:6px"><b>Înscriere voluntari:</b> ${linkA(e.hrFormLink,'formular')} până la ${esc(fmtLimita(e.hrFormLimita))}</div>`:'';
  const deschis=e.status!=='Arhivat'&&!CLOSED.includes(t.status);
  if(t.tip==='Grafica_PR'){const x=(e.textFinal?`<div class="small"><b>Text final aprobat:</b><div style="white-space:pre-wrap">${esc(e.textFinal)}</div></div>`:(deschis?'<div class="small muted">Textul evenimentului nu are încă validarea finală.</div>':''))+sponsori+formular;return x?`<h3>De pus pe afiș</h3>${x}`:'';}
  // Educațional și Internaționalizare lucrează în paralel; fiecare vede unde a ajuns celălalt
  if((t.tip==='Edu_Descriere'||t.tip==='Intl_Validare')&&e.validari){const x=e.validari.find(z=>z.tip!==t.tip);
    return x?`<h3>În paralel: ${esc(x.dept)}</h3><div class="small">${badge(x.status)} ${x.status==='Aprobat'?`a terminat${x.la?' la '+esc(x.la):''}${x.de?' ('+esc(x.de)+')':''}`:'încă lucrează'}. Textul ajunge la Președinte după ce validați amândoi.</div>${x.copy&&x.copy.trim()!==String(t.copy).trim()?`<details style="margin-top:6px"><summary class="small">Textul de la ${esc(x.dept)} e diferit de al vostru</summary><p style="white-space:pre-wrap">${esc(x.copy)}</p></details>`:''}`:'';}
  if(t.tip==='Pres_Descriere'&&e.validari){const x=e.validari.find(z=>z.tip==='Intl_Validare');return x&&x.copy&&x.copy.trim()!==String(t.copy).trim()?`<h3>Varianta validată de Internaționalizare</h3><p class="small" style="white-space:pre-wrap">${esc(x.copy)}</p>`:'';}
  if(t.tip==='Promo_Planificare'||t.tip==='Promo_Executie')return (postariBox(e)||'<p class="small muted">Afișul și textul nu sunt aprobate încă. Apar aici când sunt gata.</p>')+formular;
  if(t.tip==='FR_Principal')return sponsoriBox(e);
  if(t.tip==='HR_Nr_Voluntari')return formular;
  if(t.tip==='Proiecte_Principal'&&canProiecte()&&deschis)return `<h3>Textul evenimentului</h3><p class="muted small">Ajunge la Educațional${e.internationali==='DA'?' și Internaționalizare':''} pentru verificare.</p><div data-scope="proj">${field('Text','<textarea name="proiecteText" style="min-height:120px">'+esc(e.proiecteText)+'</textarea>')}<button class="btn sm" data-act="saveProj" data-id="${esc(e.id)}">Salvează textul</button></div>${e.hrNrVoluntari!=null?`<p class="small"><b>Voluntari înscriși:</b> ${e.hrNrVoluntari}</p>`:''}`;
  return'';
}

function mEvent(e){
  const arch=e.status==='Arhivat', ts=tasksForEvent(e.id).sort(byDead), p=evProgress(e);
  const hasSlot=D.signerSlot&&SLOTS.includes(D.signerSlot), mine=hasSlot&&e.confirmari.includes(D.signerSlot);
  const dep=normTight(me().dept),viu=e.data&&!arch;
  const des=ts.filter(t=>!CLOSED.includes(t.status)),inch=ts.filter(t=>CLOSED.includes(t.status));
  return `<div class="mdl-cap"><h1>${esc(e.nume)}</h1><div class="row small">${badge(e.anulat?'Anulat':e.status)}${viu?`<span class="ramas">${textZile(zilePana(e.data))}</span>`:''}<span class="muted">${e.data?fmtD(e.data):'fără dată'}${typeof meteoEvHtml==='function'?meteoEvHtml(e):''}</span>${etichEv(e)}</div></div>
  ${D.limitat&&!p.m?'':`<div class="row small muted" style="margin-bottom:8px"><div class="bar grow"><i style="width:${p.p}%"></i></div>${p.d} din ${p.m} task-uri obligatorii gata</div>`}
  ${acumHtml(e)}
  ${e.anulat?`<div class="note">Anulat: ${esc(e.anulat)}</div>${isMgr()?`<button class="btn ghost sm" data-act="restoreEv" data-id="${esc(e.id)}">Reactivează evenimentul</button>`:''}`:''}
  <div class="row" style="margin-bottom:12px">${taskNouEv(e)}${isMgr()&&!arch&&serverMin('6.6.0')?`<button class="btn ghost sm" data-act="editEv" data-id="${esc(e.id)}">${ic('pencil')} Modifică sau anulează</button>`:''}${raportBtn(e)}</div>
  ${e.vechi&&!ARCH_EV[e.id]&&ARCH_LOADING?'<p class="muted small" role="status">Se încarcă istoricul evenimentului…</p>':''}
  ${salaBox(e)}
  ${D.limitat&&!ts.length?'<p class="muted small">Nu ai niciun task la evenimentul acesta.</p>':sect('taskuri',`${D.limitat?'Task-urile tale':'Task-uri'} (${!inch.length?des.length:des.length?des.length+' de făcut, '+inch.length+' gata':inch.length+', toate gata'})`,`${simplu()||!ts.length?'':`<div class="vtog" style="margin-bottom:12px">${[['list','Listă'],['board','Tablou']].map(([k,l])=>`<button class="${EVB===k?'on':''}" data-act="evbMode" data-m="${k}">${l}</button>`).join('')}</div>`}${EVB==='board'&&!simplu()?boardView(ts):!des.length&&inch.length?list(inch,false):list([...des].sort(byDead).slice(0,8),false)+sect('evrest',`Încă ${des.length-8} de făcut`,des.length>8?list([...des].sort(byDead).slice(8),false):'',false)+sect('evgata',`Gata (${inch.length})`,inch.length?list(inch,false):'',false)}`,true)}
  ${sect('stadiu','Stadiul departamentelor',faraTitlu(stadiuBox(e)),!ts.length)}
  ${sect('post','Postarea aprobată',faraTitlu(postariBox(e)),['prmarketing','promoting'].includes(dep))}
  ${sect('proiecte','Materiale Proiecte',`<div data-scope="proj">
   ${canProiecte()&&!arch?`${field('Text eveniment','<textarea name="proiecteText" style="min-height:120px">'+esc(e.proiecteText)+'</textarea>')}<button class="btn sm" data-act="saveProj" data-id="${esc(e.id)}">Salvează textul</button>`:(e.proiecteText?`<p style="white-space:pre-wrap">${esc(e.proiecteText)}</p>`:'<p class="muted small">Fără text.</p>')}
  </div>
  ${e.proiecteDocs.length?`<ul>${e.proiecteDocs.map(d=>`<li>${linkA(d.url,d.nume)}</li>`).join('')}</ul>`:''}
  ${canProiecte()&&!arch?`<div data-scope="doc" style="margin-top:8px"><div class="two">${field('Nume link','<input name="linkNume" maxlength="120">')}${field('URL','<input type="url" name="linkExtern" placeholder="https://…">')}</div><div class="row"><button class="btn ghost sm" data-act="addDoc" data-id="${esc(e.id)}">Adaugă link</button>
   <input type="file" id="upf" aria-label="Fișier" style="max-width:260px"><button class="btn ghost sm" data-act="upload" data-id="${esc(e.id)}">Încarcă fișier</button></div><div class="muted small">PDF, PNG, JPG, DOCX, PPTX, XLSX · max 10 MB</div></div>`:''}`,dep.includes('proiecte'))}
  ${sect('fr','Sponsori (FR)',faraTitlu(sponsoriBox(e)),dep==='fr')}
  ${sect('hr','HR și Promoting',`<div class="small muted">Formular voluntari: ${e.hrFormLink?linkA(e.hrFormLink,'deschide'):'—'} · deschis până la <b>${esc(fmtLimita(e.hrFormLimita))}</b> · voluntari înscriși: <b>${e.hrNrVoluntari==null?'—':e.hrNrVoluntari}</b><br>Promo: <b>${esc(e.promoStatus)}</b>${e.promoData?' · '+fmtD(e.promoData)+' ora '+esc(e.promoOra):''}</div>`,['hr','promoting'].includes(dep))}
  ${e.anulat?'':sect('arhiva','Închiderea evenimentului',`<p class="muted small" style="margin-top:0">Sunt necesare toate cele trei confirmări.</p>${SLOTS.map(s=>`<span class="chip ${e.confirmari.includes(s)?'on':''}">${e.confirmari.includes(s)?ic('check')+' ':''}${SLOT_LABEL[s]}</span>`).join('')}
  ${!arch&&hasSlot?`<div><button class="btn ${mine?'ghost':''}" style="margin-top:12px" data-act="toggleConfirm" data-id="${esc(e.id)}">${mine?'Retrage confirmarea mea':'Confirm închiderea evenimentului'}</button></div>`:''}
  ${e.linkRaport?`<p>${linkA(e.linkRaport,'Raport final (Google Doc)')}</p>`:''}`,hasSlot||arch)}`;
}

// Termenele task-urilor, calculate înapoi de la data evenimentului (aceeași formulă ca termenEveniment_ din server)
const TERMENE_EV=['FR_Principal','Proiecte_Principal','Edu_Descriere','Intl_Validare','Grafica_PR','HR_Formular','Promo_Planificare'];

function termenEv(tip,data){
  if(!data||!D.termene)return '';
  const z=s=>{const p=s.split('-').map(Number);return Date.UTC(p[0],p[1]-1,p[2]);}, zi=86400000;
  const disp=Math.round((z(data)-z(D.todayStr))/zi);if(disp<=1)return data;
  const max=Math.max(1,...Object.values(D.termene)), n=disp>max?D.termene[tip]:Math.floor(D.termene[tip]*(disp-1)/max);
  return new Date(z(data)-n*zi).toISOString().slice(0,10);
}
// Recalculează câmpurile nemodificate de om și arată termenul Internaționalizare doar când e cazul
function fillTermene(f){
  const data=f.querySelector('[name=data]').value, intl=f.querySelector('[name=internationali]').checked;
  $('#evTermene').classList.toggle('hide',!data);
  TERMENE_EV.forEach(tip=>{const i=f.querySelector('[name=termen_'+tip+']');if(!i.dataset.ales)i.value=termenEv(tip,data);const s=(D.setTaskuri||[]).find(x=>x.tip===tip),m=f.querySelector('[name=marime]');i.closest('label').classList.toggle('hide',tip==='Intl_Validare'?!intl:!!(s&&m&&!s[m.value]));});
}
document.addEventListener('change',e=>{
  const f=e.target.closest&&e.target.closest('form[data-form="newEvent"]');if(!f)return;
  if(String(e.target.name).startsWith('termen_'))e.target.dataset.ales=e.target.value?'1':'';
  if(D.termene)fillTermene(f);
});

function mEditEvent(e){
  return `<button class="btn ghost sm" data-act="openEvent" data-id="${esc(e.id)}" style="margin-bottom:10px">${ic('arrow-left')} Eveniment</button><h1>Modifică evenimentul</h1>
  <form data-form="editEvent" data-id="${esc(e.id)}">${field('Nume eveniment',`<input name="nume" maxlength="150" required value="${esc(e.nume)}">`)}${field('Data',`<input type="date" name="data" ${e.data&&e.data<D.todayStr?'':`min="${esc(D.todayStr)}"`} value="${esc(e.data)}">`)}
  <p class="muted small">Dacă schimbi data, termenele task-urilor deschise se mută cu tot atâtea zile, iar responsabilii le văd în platformă.</p><button class="btn">Salvează</button></form>
  <h3>Anulează evenimentul</h3><form data-form="cancelEvent" data-id="${esc(e.id)}">${field('De ce se anulează?','<input name="motiv" minlength="5" maxlength="300" required placeholder="ex. Nu avem sală în perioada asta">')}
  <p class="muted small">Task-urile deschise se închid. Îl poți reactiva din „arată arhivate”.</p><button class="btn danger">Anulează evenimentul</button></form>`;
}

function mNewEvent(){
  return `<h1>Eveniment nou</h1><form data-form="newEvent">${field('Nume eveniment','<input name="nume" maxlength="150" required autofocus>')}
  ${D.setTaskuri?field('Tip','<select name="marime">'+opts([['mare','Mare: setul complet de task-uri'],['mic','Mic: text, verificare, afiș, promovare, sală, proces-verbal']],'mare')+'</select>'):''}
  <details class="more" open><summary>Mai multe opțiuni (opțional)</summary><div class="two">${field('Data','<input type="date" name="data">')}<label class="f"><span>Internaționali</span><label><input type="checkbox" name="internationali"> Implică studenți internaționali</label></label></div>${D.termene?`<div id="evTermene" class="hide"><p class="muted small" style="margin:4px 0 8px">Termene calculate de la data evenimentului. Le poți schimba.</p><div class="two">${TERMENE_EV.map(tip=>field(TIP_LABEL[tip],`<input type="date" name="termen_${tip}">`)).join('')}</div></div>`:''}${field('Descriere','<textarea name="descriere"></textarea>')}</details>
  <button class="btn">Creează evenimentul</button></form>`;
}

Object.assign(VIEWS, {
 events(){
  const evs=D.events.filter(e=>showArch||e.status!=='Arhivat').sort((a,b)=>(a.data||'9999').localeCompare(b.data||'9999'));
  return `<div class="row sec"><h2 class="grow tp" style="margin:0">Evenimente</h2><label class="small muted"><input type="checkbox" data-act="toggleArch" ${showArch?'checked':''}> arată arhivate</label>${isMgr()?'<button class="btn" data-act="newEvent">+ Eveniment nou</button>':''}</div>
  ${evs.length?evs.map(evCard).join(''):'<div class="empty">'+ic('calendar-days')+'Niciun eveniment activ.'+(isMgr()?' Creează primul cu „Eveniment nou”.':'')+'</div>'}`;
 },
});

Object.assign(ACTIONS, {
 openEvent(el){
   const id=el.dataset.id;
   openModal({type:'event',id});
   // Task-urile unui eveniment arhivat nu mai sunt în D.tasks (mutate server-side în Arhiva_Task-uri) —
   // le cerem separat, ca pagina de detalii să arate istoricul complet, indiferent de bifa globală.
   const e=evById(id);
   if(e&&e.status==='Arhivat')loadArchivedTasks({idEv:id});
 },
 newEvent(){openModal({type:'newEvent'});},
 editEv(el){openModal({type:'editEvent',id:el.dataset.id});},
 restoreEv(el){return run(el,async()=>{await api('restoreEvent',{idEv:el.dataset.id});await done('Eveniment reactivat');});},
 toggleArch(el){
   showArch=el.checked;
   renderApp();
   if(showArch)loadArchivedTasks({});
 },
 evbMode(el){EVB=el.dataset.m;localStorage.setItem('uso_evb8',EVB);renderModal();},
 saveProj(el){return run(el,async()=>{const v=vals(el.closest('[data-scope]'));await api('updateProiecteData',{idEv:el.dataset.id,proiecteText:v.proiecteText});await done('Text salvat');});},
 addDoc(el){return run(el,async()=>{const v=vals(el.closest('[data-scope]'));if(!v.linkExtern)throw new Error('Introdu un URL.');await api('updateProiecteData',{idEv:el.dataset.id,linkExtern:v.linkExtern,linkNume:v.linkNume});await done('Link adăugat');});},
 upload(el){return run(el,async()=>{const f=$('#upf').files[0];if(!f)throw new Error('Alege un fișier.');if(!MIMES.includes(f.type))throw new Error('Tip de fișier nepermis.');if(f.size>MAX_UPLOAD)throw new Error('Fișierul depășește 10 MB.');
   toast('Se încarcă…');const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>no(new Error('Citire eșuată.'));r.readAsDataURL(f);});
   await api('uploadProiecteFile',{idEv:el.dataset.id,fileName:f.name,mimeType:f.type,base64:b64});await done('Fișier încărcat');});},
 addSp(el){return run(el,async()=>{const v=vals(el.closest('[data-scope]'));await api('addSponsor',{idEv:el.dataset.id,nume:v.nume,tip:v.tip,detalii:v.detalii});await done('Sponsor adăugat');});},
 promoteSp(el){return run(el,async()=>{const v=vals(el.closest('[data-scope]'));await api('promoteSponsor',{idSp:el.dataset.sid,detalii:v.detalii});await done('Sponsor confirmat');});},
 delSp(el){if(!confirm('Ștergi sponsorul?'))return;return run(el,async()=>{await api('deleteSponsor',{idSp:el.dataset.sid});await done('Sponsor șters');});},
 toggleConfirm(el){return run(el,async()=>{
   try{const r=await api('toggleArchiveConfirm',{idEv:el.dataset.id});await done(r.archived?'Eveniment arhivat'+(r.reportFailed?' (raportul nu a putut fi generat)':''):'Confirmare actualizată');}
   catch(e){if(e.extra&&e.extra.openCount&&confirm(e.message+'\n\nArhivezi oricum?')){const r=await api('toggleArchiveConfirm',{idEv:el.dataset.id,force:true});await done(r.archived?'Eveniment arhivat':'Confirmare actualizată');}else throw e;}});}
});

Object.assign(FORMS, {
 async editEvent(f){const r=await api('updateEvent',{idEv:f.dataset.id,...vals(f)});modal={type:'event',id:f.dataset.id};await done(r.mutate?`Salvat. ${r.mutate===1?'Un termen mutat':r.mutate+' termene mutate'}`:'Salvat');},
 async cancelEvent(f){await api('cancelEvent',{idEv:f.dataset.id,...vals(f)});modal=null;await done('Eveniment anulat');},
 async newEvent(f){const v=vals(f);
  const termene={};TERMENE_EV.forEach(tip=>{const i=f.querySelector('[name=termen_'+tip+']');if(i&&i.dataset.ales)termene[tip]=i.value;});
  await api('addEvent',{marime:v.marime,termene,nume:v.nume,data:v.data,internationali:v.internationali?'DA':'NU',descriere:v.descriere});modal=null;view='events';await done('Eveniment creat');},
});
