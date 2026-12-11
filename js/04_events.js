// 04_events.js — evenimente, chat, proiecte/materiale, sponsori (FR), upload fișiere eveniment.

const SLOTS=['PRESEDINTE','VPI','VPE'];

const SLOT_LABEL={PRESEDINTE:'Președinte',VPI:'VPI',VPE:'VPE'};

const MAX_UPLOAD=10*1024*1024;

const MIMES=['application/pdf','image/png','image/jpeg','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];


function evProgress(e){
  const m=tasksForEvent(e.id).filter(t=>t.obligatoriu);const d=m.filter(t=>CLOSED.includes(t.status)).length;
  return {m:m.length,d,p:m.length?Math.round(d*100/m.length):0};
}

function evCard(e){
  const p=evProgress(e), ts=tasksForEvent(e.id).sort(byDead), open=EXPANDED_EVS.has(e.id);
  return `<div class="card ev"><div class="evh"><div class="grow"><h2>${esc(e.nume)}</h2><div class="muted small">${e.data?fmtD(e.data):'fără dată'} ${e.internationali==='DA'?'· 🌍 internaționali':''}</div></div>${badge(e.status)}
  <button class="btn ghost sm" data-act="openEvent" data-id="${esc(e.id)}">Detalii</button>${isMgr()&&e.status!=='Arhivat'?`<button class="btn ghost sm" data-act="newTask" data-ev="${esc(e.id)}">+ Task</button>`:''}</div>
  <div class="row small muted" style="margin-bottom:10px"><div class="bar grow"><i style="width:${p.p}%"></i></div>${p.d}/${p.m} obligatorii</div>
  <button class="btn ghost sm evtoggle" data-act="toggleEvCard" data-id="${esc(e.id)}">${open?'▲ Ascunde task-urile':'▼ Mai multe detalii ('+ts.length+' task-uri)'}</button>
  ${open?list(ts,false):''}</div>`;
}

/* ---------- MODALE ---------- */
// Închide modalul cu o scurtă animație de revenire (fade+scale out) în loc să dispară brusc

function mEvent(e){
  const arch=e.status==='Arhivat', ts=tasksForEvent(e.id).sort(byDead), p=evProgress(e);
  const sp=D.sponsors.filter(s=>s.idEv===e.id), pro=sp.filter(s=>s.tip==='Prospect'), conf=sp.filter(s=>s.tip==='Confirmat');
  const hasSlot=D.signerSlot&&SLOTS.includes(D.signerSlot), mine=hasSlot&&e.confirmari.includes(D.signerSlot);
  return `<h1>${esc(e.nume)}</h1><div class="row" style="margin:6px 0">${badge(e.status)}<span class="muted small">${e.data?fmtD(e.data):'fără dată'}${e.internationali==='DA'?' · 🌍 internaționali':''}</span></div>
  <div class="row small muted" style="margin-bottom:6px"><div class="bar grow"><i style="width:${p.p}%"></i></div>${p.d}/${p.m} task-uri obligatorii închise</div>
  <h3>Arhivare (consens 3/3)</h3><div>${SLOTS.map(s=>`<span class="chip ${e.confirmari.includes(s)?'on':''}">${e.confirmari.includes(s)?'✔ ':''}${SLOT_LABEL[s]}</span>`).join('')}</div>
  ${!arch&&hasSlot?`<button class="btn ${mine?'ghost':''}" style="margin-top:10px" data-act="toggleConfirm" data-id="${esc(e.id)}">${mine?'Retrage confirmarea mea':'Confirm închiderea evenimentului'}</button>`:''}
  ${e.linkRaport?`<p>${linkA(e.linkRaport,'📄 Raport final (Google Doc)')}</p>`:''}
  <h3>HR & Promo</h3><div class="small muted">Formular voluntari: ${e.hrFormLink?linkA(e.hrFormLink,'deschide'):'—'} · deschis până la <b>${esc(e.hrFormLimita||'—')}</b> · voluntari înscriși: <b>${e.hrNrVoluntari==null?'—':e.hrNrVoluntari}</b><br>Promo: <b>${esc(e.promoStatus)}</b>${e.promoData?' · '+fmtD(e.promoData)+' ora '+esc(e.promoOra):''}</div>
  <h3>Materiale Proiecte</h3><div data-scope="proj">
   ${canProiecte()&&!arch?`${field('Text eveniment','<textarea name="proiecteText" style="min-height:120px">'+esc(e.proiecteText)+'</textarea>')}<button class="btn sm" data-act="saveProj" data-id="${esc(e.id)}">Salvează textul</button>`:(e.proiecteText?`<p style="white-space:pre-wrap">${esc(e.proiecteText)}</p>`:'<p class="muted small">Fără text.</p>')}
  </div>
  ${e.proiecteDocs.length?`<ul>${e.proiecteDocs.map(d=>`<li>${linkA(d.url,d.nume)}</li>`).join('')}</ul>`:''}
  ${canProiecte()&&!arch?`<div data-scope="doc" style="margin-top:8px"><div class="two">${field('Nume link','<input name="linkNume" maxlength="120">')}${field('URL','<input type="url" name="linkExtern" placeholder="https://…">')}</div><div class="row"><button class="btn ghost sm" data-act="addDoc" data-id="${esc(e.id)}">Adaugă link</button>
   <input type="file" id="upf" style="max-width:260px"><button class="btn ghost sm" data-act="upload" data-id="${esc(e.id)}">Încarcă fișier</button></div><div class="muted small">PDF, PNG, JPG, DOCX, PPTX, XLSX · max 10 MB</div></div>`:''}
  <h3>Sponsori (FR)</h3>
  ${conf.length?`<div class="small"><b>Confirmați</b></div>${conf.map(s=>`<div class="vote good"><b>${esc(s.nume)}</b> — ${esc(s.detalii)} ${canFr()&&!arch?`<button class="btn danger sm" style="float:right" data-act="delSp" data-sid="${esc(s.id)}">✕</button>`:''}</div>`).join('')}`:''}
  ${pro.length?`<div class="small"><b>De contactat</b></div>${pro.map(s=>`<div class="vote" data-scope="sp-${esc(s.id)}"><b>${esc(s.nume)}</b> ${esc(s.detalii)}${canFr()&&!arch?`<div class="row" style="margin-top:5px"><input name="detalii" class="grow" placeholder="Ce s-a primit?"><button class="btn sm" data-act="promoteSp" data-sid="${esc(s.id)}">Confirmat</button><button class="btn danger sm" data-act="delSp" data-sid="${esc(s.id)}">✕</button></div>`:''}</div>`).join('')}`:''}
  ${!sp.length?'<p class="muted small">Niciun sponsor.</p>':''}
  ${canFr()&&!arch?`<div data-scope="addsp" style="margin-top:8px"><div class="two">${field('Sponsor','<input name="nume" maxlength="150">')}${field('Tip','<select name="tip"><option>Prospect</option><option>Confirmat</option></select>')}</div>${field('Detalii','<input name="detalii" maxlength="1000">')}<button class="btn ghost sm" data-act="addSp" data-id="${esc(e.id)}">Adaugă sponsor</button></div>`:''}
  <h3>Task-uri <div class="vtog" style="display:inline-flex;margin-left:8px;vertical-align:middle">${[['board','Tablou'],['list','Listă']].map(([k,l])=>`<button class="${EVB===k?'on':''}" data-act="evbMode" data-m="${k}">${l}</button>`).join('')}</div>${isMgr()&&!arch?`<button class="btn ghost sm" style="margin-left:8px" data-act="newTask" data-ev="${esc(e.id)}">+ Task</button>`:''}</h3>
  ${EVB==='board'?boardView(ts):list(ts,false)}`;
}

function mNewEvent(){
  return `<h1>Eveniment nou</h1><p class="muted small">Doar numele e obligatoriu. Task-urile pe departamente se creează automat.</p><form data-form="newEvent">${field('Nume eveniment','<input name="nume" maxlength="150" required autofocus>')}
  <details class="more"><summary>Mai multe opțiuni (opțional)</summary><div class="two">${field('Data','<input type="date" name="data">')}<label class="f"><span>Internaționali</span><label><input type="checkbox" name="internationali"> Implică studenți internaționali</label></label></div>${field('Descriere','<textarea name="descriere"></textarea>')}</details>
  <button class="btn">Creează evenimentul</button></form>`;
}

Object.assign(VIEWS, {
 events(){
  const evs=D.events.filter(e=>showArch||e.status!=='Arhivat').sort((a,b)=>(a.data||'9999').localeCompare(b.data||'9999'));
  return `<div class="row sec"><h2 class="grow" style="margin:0">Evenimente</h2><label class="small muted"><input type="checkbox" data-act="toggleArch" ${showArch?'checked':''}> arată arhivate</label>${isMgr()?'<button class="btn" data-act="newEvent">+ Eveniment nou</button>':''}</div>
  ${evs.length?evs.map(evCard).join(''):'<div class="empty">Niciun eveniment.</div>'}`;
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
 toggleArch(el){
   showArch=el.checked;
   renderApp();
   if(showArch)loadArchivedTasks({});
 },
 toggleEvCard(el){const id=el.dataset.id;if(EXPANDED_EVS.has(id))EXPANDED_EVS.delete(id);else EXPANDED_EVS.add(id);renderApp();},
 evbMode(el){EVB=el.dataset.m;localStorage.setItem('uso_evb',EVB);renderModal();},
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
 async newEvent(f){const v=vals(f);await api('addEvent',{nume:v.nume,data:v.data,internationali:v.internationali?'DA':'NU',descriere:v.descriere});modal=null;view='events';await done('Eveniment creat');},
});
