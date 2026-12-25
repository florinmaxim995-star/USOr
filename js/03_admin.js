// 03_admin.js — Panou Admin: useri, departamente, șabloane de task, conectare/deconectare board.

// Au rămas voturi sau bife din perioada când funcția era fără om?
const areProbe=f=>{const id='functie:'+normTight(f);return D.votes.some(v=>v.email===id)||D.tasks.some(t=>t.status==='Finalizat'&&t.det&&t.det.facut&&t.det.facut.email===id);};

// Ce task-uri vede contul: doar ale lui sau tot
const vedeHtml=r=>!serverMin('8.1.0')?'':r.vedeFix?'<div class="vede muted small">Vede mereu tot</div>'
  :`<div class="vede" role="group" aria-label="Ce task-uri vede ${esc(r.functie)}"><span class="muted small">Task-uri</span><div class="vtog">${[[0,'Doar ale lui'],[1,'Tot']].map(([v,t])=>`<button type="button" class="${!!v===r.vedeTot?'on':''}" aria-pressed="${!!v===r.vedeTot}" data-act="adminVede" data-fn="${esc(r.functie)}" data-tot="${v}">${t}</button>`).join('')}</div></div>`;

function freshAdminModal(){return {type:'admin',depts:(D.depts||[]).slice(),templForm:null};}


function mAdmin(){
  const rows=(D.adminFunctions||[]).slice().sort((a,b)=>a.functie.localeCompare(b.functie,'ro'));
  const dl=rows.map(r=>`<option value="${esc(r.functie)}">`).join('');
  const depts=modal.depts||[];
  const templ=(D.templates||[]).slice().sort((a,b)=>a.nume.localeCompare(b.nume,'ro'));
  const tf=modal.templForm;
  return `<h1>${ic('settings')} Panou admin</h1><p class="muted small">Doar tu, ca VPI, vezi acest panou. Fiecare acțiune rămâne consemnată în jurnalul de activitate.</p>
  ${probAdmin()}
  <h3>Adaugă o persoană pe o funcție</h3>
  <p class="muted small" style="margin-top:-6px">Alege o funcție existentă din listă sau scrie una nouă. La „Adaugă”, persoana primește un email cu linkul site-ului și un PIN cu care se conectează.</p>
  <form data-form="adminAdd">
  ${field('Funcție (existentă sau nouă)','<input name="functie" list="afn" maxlength="60" required autocomplete="off" placeholder="ex. Manager Eveniment"><datalist id="afn">'+dl+'</datalist>')}
  ${field('Nume','<input name="nume" maxlength="80" required placeholder="ex. Popescu Andrei">')}
  ${field('Email (Gmail)','<input name="email" type="email" required placeholder="nume@gmail.com">')}
  ${field('Departament (opțional)','<input name="dept" maxlength="40" placeholder="ex. PR">')}
  <label class="citem" style="margin-bottom:12px"><input type="checkbox" name="poateVota" checked><span>Membru de board (are drept de vot)</span></label>
  <button class="btn">Adaugă și trimite invitație</button></form>
  ${serverMin('7.3.0')?`<h3>Adaugă cont de funcție</h3><p class="muted small" style="margin-top:-6px">Pentru o funcție care nu are încă un om. Contul are doar numele funcției; intri în el cu „Intră ca…”, ca să vezi ce va vedea omul. La votul echipei, votul dat din el e de probă și nu se numără.</p>
  <form data-form="adminFunctie">${field('Funcție (existentă sau nouă)','<input name="functie" list="afn" maxlength="60" required autocomplete="off" placeholder="ex. VPE">')}${field('Departament (opțional)','<input name="dept" maxlength="40" placeholder="ex. Birou">')}
  <label class="citem" style="margin-bottom:12px"><input type="checkbox" name="poateVota" checked><span>Membru de board (are drept de vot)</span></label><button class="btn">Adaugă cont de funcție</button></form>`:''}
  <h3>Funcții &amp; conturi (${rows.length})</h3>
  ${serverMin('8.1.0')?'<p class="muted small" style="margin-top:-6px">„Doar ale lui”: task-urile proprii, Acasă, Evenimente, Calendar, Voturi și Echipă. „Tot”: și task-urile celorlalți, plus harta; un manager doar le vede, nu le modifică.</p>':''}
  ${rows.length?rows.map(r=>`<div class="arow">
    <div class="grow"><span class="fn">${esc(r.functie)}</span><span class="boardtag ${r.poateVota?'on':'off'}">${r.poateVota?'board':'fără board'}</span>
    <div class="${r.activ&&r.email?'who':'free'}">${r.activ&&r.email?esc(r.nume)+' · '+esc(r.email):r.liber?'cont de funcție, în așteptarea unui om':'— liberă, neocupată —'}</div>${vedeHtml(r)}</div>
    <div class="acts">
    ${serverMin('7.3.0')?(r.liber||r.activ&&r.email?(r.email===me().email?'':`<button class="btn sm" data-act="intraCa" data-e="${esc(r.liber?(D.allUsers.find(u=>u.liber&&u.functie===r.functie)||{}).email:r.email)}">Intră ca…</button>`):`<button class="btn sm" data-act="adminAddFunctie" data-fn="${esc(r.functie)}">Adaugă cont de funcție</button>`):''}
    <button class="btn ghost sm" data-act="adminToggleBoard" data-fn="${esc(r.functie)}" data-cur="${r.poateVota?'1':'0'}">${r.poateVota?'Revocă board':'Acordă board'}</button>
    ${r.liber?`<button class="btn ghost sm" data-act="adminReseteaza" data-fn="${esc(r.functie)}">Resetează datele</button>`:areProbe(r.functie)&&r.email?`<button class="btn ghost sm" data-act="adminReseteaza" data-fn="${esc(r.functie)}">Șterge datele de probă</button>`:''}
    ${r.activ&&r.email||r.liber?`<button class="btn ghost sm" data-act="adminDisconnect" data-fn="${esc(r.functie)}">${r.liber?'Desființează contul':'Deconectează'}</button>`:''}
    </div></div>`).join(''):'<p class="muted small">Nicio funcție încă în Sheet.</p>'}

  ${D.emailZile!=null?`<h3 style="margin-top:28px">Emailuri</h3><p class="muted small" style="margin-top:-6px">${D.emailZile?'Fiecare membru primește un singur email cu task-urile nefăcute și voturile care îl așteaptă.':'Emailul periodic e oprit. Pune un număr de zile ca să îl pornești.'} Codurile de conectare pleacă oricum, imediat.</p>
  <form data-form="adminEmailZile" class="row" style="align-items:flex-end;gap:8px">${field('Un email o dată la (zile, 0 = oprit)',`<input type="number" name="zile" min="0" max="30" step="1" required value="${esc(D.emailZile)}" style="max-width:120px">`)}<button class="btn" style="margin-bottom:12px">Salvează</button></form>`:''}
  ${D.canAdminUsers?`<h3 style="margin-top:28px">Vremea</h3><p class="muted small" style="margin-top:-6px">Orașul folosit pentru animații și prognoza evenimentelor, la cei care nu dau locația telefonului.</p>
  <form data-form="adminOrasMeteo" class="row" style="align-items:flex-end;gap:8px">${field('Orașul asociației',`<input name="oras" maxlength="60" value="${esc(D.orasMeteo||'')}" placeholder="ex. Iași">`)}<button class="btn" style="margin-bottom:12px">Salvează</button></form>`:''}
  ${D.setTaskuri?'<h3 style="margin-top:28px">Task-uri la evenimente</h3><p class="muted small" style="margin-top:-6px">Ce primește automat fiecare departament la un eveniment mic, mare sau internațional, cu termene.</p><button class="btn ghost sm" data-act="openSet">Deschide setul</button>':''}
  <h3 style="margin-top:28px">Departamente</h3>
  <p class="muted small" style="margin-top:-6px">Lista folosită la crearea task-urilor/evenimentelor și pe profilul fiecărei persoane. Ștergerea unui departament din listă nu modifică persoanele/task-urile deja setate pe el.</p>
  <div class="fchips" style="margin-bottom:10px">${depts.length?depts.map((d,i)=>`<div class="fchip on">${esc(d)}<button type="button" class="dchipx" data-act="rmDeptChip" data-i="${i}" title="Șterge">${ic('x')}</button></div>`).join(''):'<span class="muted small">Nicio listă încă.</span>'}</div>
  <div class="row" style="margin-bottom:10px"><input id="deptNew" maxlength="60" placeholder="Departament nou…" style="flex:1" autocomplete="off"><button class="btn ghost sm" data-act="addDeptChip">+ Adaugă</button></div>
  <button class="btn sm" data-act="saveDepts">Salvează lista de departamente</button>

  <h3 style="margin-top:28px">Șabloane de task (${templ.length})</h3>
  <p class="muted small" style="margin-top:-6px">Apar la „+ Task nou” ca să completezi rapid titlul, checklist-ul și etichetele.</p>
  ${templ.length?templ.map(t=>`<div class="arow">
    <div class="grow"><span class="fn">${esc(t.nume)}</span>${t.dept?`<span class="boardtag on">${esc(t.dept)}</span>`:''}
    <div class="free">${esc(t.titlu||'(fără titlu implicit)')}${t.checklist.length?' · '+t.checklist.length+' pași':''}</div></div>
    <div class="acts"><button class="btn ghost sm" data-act="editTemplate" data-id="${esc(t.id)}">Editează</button><button class="btn ghost sm" data-act="delTemplate" data-id="${esc(t.id)}">Șterge</button></div></div>`).join(''):'<p class="muted small">Niciun șablon încă.</p>'}
  ${tf?`<h4 style="margin-top:16px">${tf.id?'Editează șablon':'Șablon nou'}</h4>
  <form data-form="adminTemplate">
  ${field('Nume șablon','<input name="nume" maxlength="100" required value="'+esc(tf.nume)+'" placeholder="ex. Postare social media">')}
  ${field('Departament (opțional)','<select name="dept">'+opts([['','—'],...depts.map(d=>[d,d])],tf.dept)+'</select>')}
  ${field('Titlu implicit','<input name="titlu" maxlength="150" value="'+esc(tf.titlu)+'" placeholder="ex. Postare — ">')}
  ${field('Pași checklist (unul pe linie)','<textarea name="checklist" rows="4">'+esc(tf.checklist)+'</textarea>')}
  <label class="f"><span>Etichete</span><div class="row" style="flex-wrap:wrap;gap:10px">${Object.keys(D.labelColors||{}).map(l=>`<label class="citem"><input type="checkbox" name="et_${esc(l)}" ${tf.etichete.includes(l)?'checked':''}><span>${esc(l)}</span></label>`).join('')}</div></label>
  <div class="row"><button class="btn">Salvează șablon</button><button class="btn ghost" type="button" data-act="cancelTemplateForm">Renunță</button></div></form>`
  :`<button class="btn ghost sm" style="margin-top:10px" data-act="newTemplateForm">+ Șablon nou</button>`}`;
}

// Cineva fără cont cere acces: apare la notificările celui care aprobă (VPI; în lipsa lui, Președintele)
const cereriAcces=()=>D.impersonating?[]:D.claims||[];
const accesNoi=()=>cereriAcces().length+(D.pinGresit>Number(localStorage.getItem(seenKey())||0)?1:0);
function accesNotif(){
  const c=cereriAcces(),nou=serverMin('8.3.0'),p=D.pinGresit&&new Date(D.pinGresit);
  return `${c.length?`<h3 style="margin-top:0">${c.length===1?'Cerere de acces':'Cereri de acces'}</h3>${c.map(x=>`<div class="note"><b>${esc(x.nume)}</b> · ${esc(x.email)}<div class="small">vrea funcția <b>${esc(x.functie)}</b> · ${esc(x.data.slice(0,16))}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm" data-act="decideClaim" data-id="${esc(x.id)}" data-ok="1">${ic('check')} ${nou?'Trimite codul':'Aprobă'}</button><button class="btn ghost sm" data-act="decideClaim" data-id="${esc(x.id)}" data-ok="0">Refuză</button></div></div>`).join('')}
    ${nou&&c.length>3?'<div style="margin-bottom:16px"><button class="btn ghost sm" data-act="refuzaToate">Refuză-le pe toate</button></div>':''}`:''}
  ${p?`<div class="nrow ${D.pinGresit>Number(localStorage.getItem(seenKey())||0)?'new':''}" data-act="openAccount"><div><b>PIN greșit de 5 ori la contul tău</b><div class="muted small">Pe ${p.toLocaleDateString('ro-RO',{day:'numeric',month:'long'})}, la ${p.toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'})}. Dacă nu ai fost tu, apasă aici și schimbă PIN-ul.</div></div>${ic('key-round')}</div>`:''}`;
}

/* ---------- ACȚIUNI (click) ---------- */

Object.assign(ACTIONS, {
 addDeptChip(){const inp=$('#deptNew');const v=(inp&&inp.value||'').trim();if(!v)return;
   if((modal.depts||[]).some(d=>norm(d)===norm(v))){toast('Departamentul există deja.','err');return;}
   modal.depts=[...(modal.depts||[]),v];if(inp)inp.value='';renderModal();},
 rmDeptChip(el){const i=Number(el.dataset.i);modal.depts=(modal.depts||[]).filter((_,ix)=>ix!==i);renderModal();},
 saveDepts(el){return run(el,async()=>{const depts=modal.depts||[];if(!depts.length)throw new Error('Lista de departamente nu poate fi goală.');
   await api('adminSetDepts',{depts});modal.depts=(D.depts||[]).slice();await done('Departamente salvate');});},
 newTemplateForm(){modal.templForm={id:null,nume:'',dept:'',titlu:'',checklist:'',etichete:[]};renderModal();},
 editTemplate(el){const t=(D.templates||[]).find(x=>x.id===el.dataset.id);if(!t)return;
   modal.templForm={id:t.id,nume:t.nume,dept:t.dept,titlu:t.titlu,checklist:t.checklist.join('\n'),etichete:t.etichete.slice()};renderModal();},
 cancelTemplateForm(){modal.templForm=null;renderModal();},
 delTemplate(el){if(!confirm('Ștergi definitiv acest șablon?'))return;return run(el,async()=>{await api('adminDeleteTemplate',{id:el.dataset.id});await done('Șablon șters');});},
 decideClaim(el){const c=cereriAcces().find(x=>x.id===el.dataset.id);if(!c)return;const aproba=el.dataset.ok==='1',toate=D.claims.slice();
   const muta=()=>{D.claims=(D.claims||[]).filter(x=>x.id!==c.id);},inapoi=()=>{D.claims=toate;renderApp();if(modal)renderModal();};
   muta();renderApp();renderModal();
   return cuAnulare(aproba?'Codul pleacă spre '+c.email:'Cerere refuzată',()=>bgSync(async()=>{const r=await api('adminDecideClaim',{id:c.id,aproba},muta);
     if(!r.emailTrimis)toast('Contul e activ, dar emailul nu a plecat. Spune-i lui '+c.nume+' să ceară un cod din pagina de intrare.','err');return r;},inapoi),inapoi,muta);},
 refuzaToate(el){if(!confirm('Refuzi toate cele '+cereriAcces().length+' cereri?'))return;return run(el,async()=>{await api('adminDecideClaim',{toate:true});await done('Cereri refuzate');});},
 openAdmin(){renderApp();openModal(freshAdminModal());},
 adminToggleBoard(el){const functie=el.dataset.fn;const next=el.dataset.cur!=='1';
   return run(el,async()=>{await api('adminSetBoardRight',{functie,poateVota:next});await done(next?'Drept de board acordat':'Drept de board revocat');modal=freshAdminModal();renderModal();});},
 adminVede(el){const functie=el.dataset.fn,tot=el.dataset.tot==='1',r=(D.adminFunctions||[]).find(x=>x.functie===functie);if(!r||r.vedeTot===tot)return;
   return run(el,async()=>{await api('adminSetVedere',{functie,tot});await done(tot?functie+' vede acum toate task-urile':functie+' vede acum doar task-urile lui');renderModal();});},
 adminDisconnect(el){const functie=el.dataset.fn;
   if(!confirm(el.textContent.includes('Desființează')?'Desființezi contul de funcție „'+functie+'”? Task-urile lui deschise rămân pe funcție, fără responsabil.':'Sigur deconectezi funcția „'+functie+'”? Contul se dezactivează și devine liberă pentru revendicare.'))return;
   return run(el,async()=>{await api('adminDisconnectUser',{functie});await done('Funcția a fost deconectată');modal=freshAdminModal();renderModal();});},
});

Object.assign(FORMS,{
 async adminOrasMeteo(f){const o=vals(f).oras.trim();await api('adminSetOrasMeteo',{oras:o});localStorage.removeItem('uso_meteo');if(typeof meteoPorneste==='function')meteoPorneste();await done(o?'Salvat: '+o:'Oraș șters');},
 async adminEmailZile(f){const n=Number(vals(f).zile);await api('adminSetEmailZile',{zile:n});await done(n?'Salvat: un email o dată la '+n+(n===1?' zi':' zile'):'Emailul periodic e oprit');},
});

Object.assign(FORMS, {
 async adminTemplate(f){const v=vals(f);
   const checklist=String(v.checklist||'').split('\n').map(x=>x.trim()).filter(Boolean);
   const etichete=Object.keys(v).filter(k=>k.startsWith('et_')&&v[k]).map(k=>k.slice(3));
   await api('adminSaveTemplate',{id:modal.templForm&&modal.templForm.id,nume:v.nume,dept:v.dept,titlu:v.titlu,checklist,etichete});
   modal.templForm=null;await done('Șablon salvat');},
 async adminAdd(f){const v=vals(f);await api('adminAddUser',{functie:v.functie,nume:v.nume,email:v.email,dept:v.dept,poateVota:!!v.poateVota});f.reset();await done('Invitație trimisă către '+v.email);modal=freshAdminModal();renderModal();}
});
