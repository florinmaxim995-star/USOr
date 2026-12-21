// 20_sala.js — sala evenimentului: obligatorie ca să se închidă task-ul de rezervare; apare la eveniment și în calendar.

// Același criteriu ca eSala_ din server
const eSala=t=>!!t&&t.tip==='General'&&normTight(t.dept)==='secretariat'&&/\brezerv\w*\b.*\bsal/.test(norm(String(t.titlu).split(' — ')[0]))&&!!evById(t.idEv);
const salaOre=s=>`${s.de}–${s.pana}`;
const salaEv=e=>e&&e.sala&&!e.sala.asc?e.sala:null;                 // sala valabilă acum
const salaVeche=e=>{const s=salaEv(e);return!!s&&(s.data||'')!==(e.data||'');}; // data evenimentului s-a schimbat după rezervare
const salaText=e=>{const s=salaEv(e);return s?`${s.nume}, ${salaOre(s)}`:'';};

// Pe cardul evenimentului
const salaCard=e=>salaEv(e)?`<div class="small" style="margin-bottom:8px">${ic('map-pin')} ${esc(salaText(e))}${salaVeche(e)?' · <span class="dl late">de reconfirmat</span>':''}</div>`:'';
// Pe pagina evenimentului; conducerea o poate trece și direct de aici
function salaBox(e){
  const s=salaEv(e),pot=serverMin('7.8.0')&&isMgr()&&!D.impersonating&&e.status!=='Arhivat';
  if(!s)return pot?`<div style="margin-bottom:12px"><button class="btn ghost sm" data-act="salaPune" data-ev="${esc(e.id)}">${ic('map-pin')} Pune sala</button></div>`:'';
  return `<div class="row" style="margin-bottom:12px"><span class="grow">${ic('map-pin')} <b>${esc(s.nume)}</b>, ${esc(salaOre(s))}${salaVeche(e)?`<br><span class="small dl late">Rezervată pentru ${s.data?fmtD(s.data):'altă dată'}. De reconfirmat.</span>`:''}</span>${pot?`<button class="btn ghost sm" data-act="salaPune" data-ev="${esc(e.id)}">Schimbă sala</button>`:''}</div>`;
}
// În calendar, pe ziua evenimentului
const salaCal=()=>D.events.filter(e=>e.data&&!e.anulat&&salaEv(e)).map(e=>({k:'sala',zi:e.data,ora:e.sala.de,t:`${e.sala.nume}: ${e.nume}`,id:e.id,det:`Sală, ${salaOre(e.sala)}${salaVeche(e)?' · de reconfirmat':''}`}));

// Task-ul de rezervare nu se închide fără sală: în loc să se bifeze, deschide formularul. true = a oprit bifarea.
function cereSala(id){
  const t=taskById(id);if(!serverMin('7.8.0')||!eSala(t)||salaEv(evById(t.idEv)))return false;
  renderApp();openModal({type:'sala',ev:t.idEv,task:id});return true;
}
MODALS.sala=m=>{
  const e=evById(m.ev);if(!e)return null;const s=e.sala||{};
  return `<h1>${m.task?'Ce sală ați obținut?':'Sala evenimentului'}</h1><p class="muted small">${esc(e.nume)}${e.data?' · '+fmtD(e.data):' · fără dată, deci nu apare încă în calendar'}</p>
  <form data-form="sala">${field('Sala',`<input name="nume" maxlength="100" required value="${esc(s.nume||'')}" placeholder="ex. A12, corpul C">`)}
  <div class="two">${field('De la',`<input type="time" name="de" required value="${esc(s.de||'')}">`)}${field('Până la',`<input type="time" name="pana" required value="${esc(s.pana||'')}">`)}</div>
  <div class="row"><button class="btn">${m.task?'Salvează și închide task-ul':'Salvează'}</button>${!m.task&&salaEv(e)?`<button type="button" class="btn ghost danger" data-act="salaScoate">Nu mai avem sala</button>`:''}</div></form>`;
};
FORMS.sala=async f=>{
  const v=vals(f),m=Object.assign({},modal),c=campuri(f),e=evById(m.ev),sala={nume:v.nume.trim(),de:v.de,pana:v.pana};
  if(!sala.nume)throw new Error('Scrie numele sălii.');
  if(sala.de===sala.pana)throw new Error('Ora de început și cea de sfârșit sunt la fel.');
  const vechi=e.sala,inch=D.tasks.filter(t=>t.idEv===m.ev&&eSala(t)&&!CLOSED.includes(t.status)&&(!m.task||t.id===m.task)).map(t=>[t.id,t.status]);
  modal=m.task?null:{type:'event',id:m.ev};
  peLoc({
    muta(){const x=evById(m.ev);if(x)x.sala=Object.assign({data:x.data||'',la:Date.now(),de_cine:me().nume},sala);inch.forEach(([id])=>{const t=taskById(id);if(t)t.status='Finalizat';});},
    inapoi(){const x=evById(m.ev);if(x)x.sala=vechi;inch.forEach(([id,s])=>{const t=taskById(id);if(t)t.status=s;});},
    trimite:al=>m.task?api('completeTask',{idTask:m.task,sala},al):api('setSala',Object.assign({idEv:m.ev},sala),al),
    gata(){toast(e.data?'Sala e la eveniment și în calendar':'Sala e la eveniment');},
    esec:msg=>redeschide(m,c,msg)
  });
};
Object.assign(ACTIONS,{
 salaPune(el){openModal({type:'sala',ev:el.dataset.ev});},
 salaScoate(el){if(!confirm('Scoți sala? Task-ul de rezervare se redeschide.'))return;const ev=modal.ev;return run(el,async()=>{await api('setSala',{idEv:ev,sterge:true});modal={type:'event',id:ev};await done('Sala a fost scoasă');});},
});

// La clopoțel: cine lucrează la eveniment (și conducerea) află ce sală e, 14 zile
function salaNoi(){
  return D.events.filter(e=>e.status!=='Arhivat'&&salaEv(e)&&e.sala.de_cine!==me().nume&&Date.now()-e.sala.la<14*864e5).flatMap(e=>{
    const ale=D.tasks.filter(t=>t.idEv===e.id&&t.status!=='Propunere'),t=ale.find(eAlMeu)||(isMgr()&&(ale.find(eSala)||ale[0]));
    return t?[{id:t.id,la:e.sala.la,cine:e.nume,text:'sala e confirmată, '+salaText(e)}]:[];
  });
}
