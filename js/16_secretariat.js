// 16_secretariat.js — SG și SGA: își dau task-uri unul altuia (cu acceptare), cer ajutor, se înlocuiesc pe o perioadă.

const pereche=()=>serverMin('7.5.0')&&!D.impersonating&&D.pereche&&D.pereche.email?D.pereche:null;
// Cererea contează doar cât task-ul e deschis și încă la cel care a făcut-o
const cerere=t=>{const m=t.det&&t.det.muta;return m&&!CLOSED.includes(t.status)&&t.respEmail===m.de?m:null;};
const potDa=t=>!!pereche()&&!t._nou&&t.respEmail===me().email&&!CLOSED.includes(t.status)&&t.status!=='Propunere'&&t.tip!=='Vot_Varianta'&&!cerere(t);
const deDat=()=>D.tasks.filter(potDa).sort(byDead);
const cereriPrimite=()=>pereche()?D.tasks.filter(t=>{const m=cerere(t);return m&&m.catre===me().email;}).sort(byDead):[];
const perioada=x=>x.de===x.pana?fmtD(x.de):`${fmtD(x.de).slice(0,5)} – ${fmtD(x.pana)}`;
const inlocEu=()=>(D.inlocuiri||[]).filter(x=>pereche()&&x.email===pereche().email);

const mutareTag=t=>{const m=cerere(t);return m?`<span class="tag">${ic('hourglass')} așteaptă acceptul lui ${esc(m.catreNume)}</span>`:'';};
const daTaskuriBtn=()=>deDat().length?`<button class="btn ghost" data-act="daTaskuri">Dă task-uri lui ${esc(pereche().functie)}</button>`:'';
const raspunsBtns=ids=>`<div class="row" style="margin-top:8px"><button class="btn sm" data-act="mutareDa" data-ids="${esc(ids.join())}">${ic('check')} ${ids.length>1?'Le preiau pe toate':'Îl preiau'}</button><button class="btn ghost sm" data-act="mutareNu" data-ids="${esc(ids.join())}">Nu pot</button></div>`;

// Pe pagina task-ului
function mutareHtml(t){
  if(!pereche())return'';
  const m=cerere(t),a=t.det&&t.det.ajutor,eu=me().email;
  if(m&&m.catre===eu)return `<div class="note"><b>${esc(m.nume)}</b> te roagă să preiei task-ul.${m.motiv?` „${esc(m.motiv)}”`:''}${raspunsBtns([t.id])}</div>`;
  if(m&&m.de===eu)return `<div class="note">${ic('hourglass')} Așteaptă acceptul lui ${esc(m.catreNume)}. Până atunci, task-ul rămâne al tău. <button class="btn ghost sm" data-act="mutareRenunt" data-id="${esc(t.id)}">Renunț</button></div>`;
  const aj=a&&!CLOSED.includes(t.status)&&(a.de===eu||a.catre===eu)?`<div class="note">${a.de===eu?`I-ai cerut ajutor lui ${esc(a.catreNume)}.`:`<b>${esc(a.nume)}</b> are nevoie de ajutor.`}${a.mesaj?` „${esc(a.mesaj)}”`:''} <button class="btn ghost sm" data-act="ajutorGata" data-id="${esc(t.id)}">Nu mai e nevoie</button></div>`:'';
  return aj+(potDa(t)?`<div class="row" style="margin:8px 0"><button class="btn ghost sm" data-act="daTaskuri" data-id="${esc(t.id)}">Dă-l lui ${esc(pereche().functie)}</button>${aj?'':`<button class="btn ghost sm" data-act="cerAjutor" data-id="${esc(t.id)}">Am nevoie de ajutor</button>`}</div>`:'');
}

MODALS.mutare=m=>{
  const p=pereche(),l=deDat();if(!p||!l.length)return null;
  return `<h1>Dă task-uri lui ${esc(p.nume)}</h1><p class="muted small">Rămân ale tale până când ${esc(p.nume)} le acceptă.</p><form data-form="mutare">
  <div class="clist">${l.map(t=>`<label class="citem"><input type="checkbox" name="t_${esc(t.id)}" ${t.id===m.id?'checked':''}><span><b>${esc(t.titlu)}</b><br><small class="muted">${esc(evName(t.idEv))} · ${t.deadData?fmtD(t.deadData):'fără termen'}</small></span></label>`).join('')}</div>
  ${field('De ce? (opțional)','<input name="motiv" maxlength="300" placeholder="ex. Sunt în sesiune">')}<button class="btn">Trimite cererea</button></form>`;
};
MODALS.mutareNu=m=>`<h1>Nu poți prelua</h1><form data-form="mutareNu">${field('De ce? (opțional)','<input name="motiv" maxlength="300" placeholder="ex. Am deja procesul-verbal">')}<button class="btn">Trimite răspunsul</button></form>`;
MODALS.ajutor=m=>{const t=taskById(m.id),p=pereche();return t&&p?`<h1>Cere ajutor lui ${esc(p.nume)}</h1><p class="muted small">„${esc(t.titlu)}” rămâne al tău. ${esc(p.nume)} e anunțat în aplicație și apare ca membru.</p><form data-form="ajutor">${field('La ce te poate ajuta?','<input name="mesaj" maxlength="300" placeholder="ex. Verifică lista de invitați">')}<button class="btn">Cere ajutor</button></form>`:null;};

/* ---------- notificări ---------- */
const mutariNoi=()=>{const s=Number(localStorage.getItem(seenKey())||0);return cereriPrimite().length+inlocEu().filter(x=>x.la>s).length;};
function mutariNotif(){
  const c=cereriPrimite(),i=inlocEu();if(!c.length&&!i.length)return'';
  return `${c.length?`<h3 style="margin-top:0">De preluat</h3>${c.map(t=>`<div class="note"><b data-act="openTask" data-id="${esc(t.id)}" style="cursor:pointer">${esc(t.titlu)}</b><div class="small">${esc(cerere(t).nume)} te roagă să îl preiei · ${t.deadData?'termen '+fmtD(t.deadData):'fără termen'}${cerere(t).motiv?` · „${esc(cerere(t).motiv)}”`:''}</div>${raspunsBtns([t.id])}</div>`).join('')}${c.length>1?`<div style="margin-bottom:16px">${raspunsBtns(c.map(t=>t.id))}</div>`:''}`:''}
  ${i.map(x=>`<div class="note">${ic('calendar')} <b>${esc(x.nume)}</b> lipsește ${perioada(x)}. ${x.de<=D.todayStr?'Task-urile noi ale lui vin acum la tine.':'În perioada asta, task-urile noi vin la tine.'}</div>`).join('')}`;
}
// Răspunsuri, cereri de ajutor și task-uri primite ca înlocuitor, în lista „Mesaje și feedback”
function mutariFeedback(){
  if(!pereche())return[];const eu=me().email,l=[];
  D.tasks.forEach(t=>{const d=t.det||{},x=d.mutat,a=d.ajutor;
    if(x&&x.de===eu)l.push({id:t.id,la:x.la,cine:x.cine,text:x.ok?'a preluat task-ul':'nu poate prelua task-ul'+(x.motiv?': '+x.motiv:'')});
    if(a&&a.catre===eu&&!CLOSED.includes(t.status))l.push({id:t.id,la:a.la,cine:a.nume,text:'are nevoie de ajutor'+(a.mesaj?': '+a.mesaj:'')});
    if(d.inloc&&t.respEmail===eu&&!CLOSED.includes(t.status))l.push({id:t.id,la:d.inloc.la,cine:'Înlocuire',text:'task primit cât lipsește '+d.inloc.pentru});});
  return l;
}

/* ---------- înlocuitor pe perioadă, în Setări ---------- */
function inlocuireHtml(){
  if(!serverMin('7.5.0')||D.impersonating||!D.pereche)return'';
  const p=pereche();if(!p)return `<h3>Când lipsești</h3><p class="muted small">Funcția ${esc(D.pereche.functie)} nu are încă un om în platformă, așa că nu te poate înlocui nimeni.</p>`;
  const x=(D.inlocuiri||[]).find(i=>i.email===me().email);
  return `<h3>Când lipsești</h3>${x?`<div class="note">${ic('calendar')} ${perioada(x)}: task-urile noi merg la ${esc(p.nume)}. <button class="btn ghost sm" data-act="inlocStop">Oprește</button></div>`
    :`<form data-form="inlocuire"><div class="two">${field('Prima zi',`<input type="date" name="de" min="${esc(D.todayStr)}" value="${esc(D.todayStr)}" required>`)}${field('Ultima zi',`<input type="date" name="pana" min="${esc(D.todayStr)}" required>`)}</div><button class="btn ghost">${esc(p.nume)} îmi ține locul</button></form>`}
  <p class="muted small">Doar task-urile noi din perioada asta merg la ${esc(p.nume)}, și rămân acolo. Cele pe care le ai deja rămân ale tale; pe acelea le poți da din pagina Task-uri.</p>`;
}

const trimiteSg=(el,actiune,p,msg,inchide)=>run(el,async()=>{const r=await api(actiune,p);if(inchide)modal=modal&&modal.din||null;await done(typeof msg==='function'?msg(r):msg);});
Object.assign(ACTIONS,{
 daTaskuri(el){openModal({type:'mutare',id:el.dataset.id||'',din:modal});},
 cerAjutor(el){openModal({type:'ajutor',id:el.dataset.id,din:modal});},
 mutareDa(el){return trimiteSg(el,'raspundeMutare',{ids:el.dataset.ids.split(','),accept:true},r=>r.n===1?'Task preluat':r.n+' task-uri preluate');},
 mutareNu(el){openModal({type:'mutareNu',ids:el.dataset.ids.split(','),din:modal});},
 mutareRenunt(el){return trimiteSg(el,'renuntaMutare',{idTask:el.dataset.id},'Cerere retrasă');},
 ajutorGata(el){return trimiteSg(el,'gataAjutor',{idTask:el.dataset.id},'Gata');},
 inlocStop(el){return trimiteSg(el,'setInlocuire',{sterge:true},'Înlocuirea s-a oprit');},
});
const trimiteForm=async(actiune,p,msg)=>{const r=await api(actiune,p);modal=modal&&modal.din||null;await done(typeof msg==='function'?msg(r):msg);renderModal();};
Object.assign(FORMS,{
 async mutare(f){const v=vals(f),ids=Object.keys(v).filter(k=>k.startsWith('t_')&&v[k]).map(k=>k.slice(2));if(!ids.length)throw new Error('Bifează cel puțin un task.');
   const n=pereche().nume;await trimiteForm('cereMutare',{ids,motiv:v.motiv},r=>`${r.n===1?'Cerere trimisă':r.n+' cereri trimise'}. ${n} trebuie să accepte.`);},
 async mutareNu(f){await trimiteForm('raspundeMutare',{ids:modal.ids,accept:false,motiv:vals(f).motiv},'Răspuns trimis');},
 async ajutor(f){await trimiteForm('cereAjutor',{idTask:modal.id,mesaj:vals(f).mesaj},'Cerere de ajutor trimisă');},
 async inlocuire(f){const v=vals(f);await api('setInlocuire',{de:v.de,pana:v.pana});await done('Înlocuirea e pusă');},
});
