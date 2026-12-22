// 20_sala.js — sala evenimentului: se cere la închiderea task-ului de rezervare; apare la eveniment și în calendar.

// Task-ul creat automat la eveniment, același criteriu ca eSala_ din server: nu se închide fără sală
const eSala=t=>!!t&&t.tip==='General'&&normTight(t.dept)==='secretariat'&&/\brezerv\w*\b.*\bsal/.test(norm(String(t.titlu).split(' — ')[0]))&&!!evById(t.idEv);
// Task-uri scrise de om („Cerere sală”, „Sala pentru bal”), ca pareSala_ din server: întrebăm de sală, dar se pot închide și fără
const RE_SALA=/\b(?:sal(?:a|i|ii|ile|ilor)|amfiteatr\w*|aul(?:a|e|ei))\b/;
const RE_SALA_CERERE=/\b(?:rezerv\w*|cer|cere|cerem|cerut|cerere\w*|cereri\w*|solicit\w*|obtin\w*|gas\w*|caut\w*|aprob\w*|confirm\w*|inchiri\w*|stabil\w*|aleg\w*|num[ae]r\w*|nr)\b(?:\W+(?:o|un|unei|de|la|a|al|pentru|pt|numar\w*|nr))*\W+(?:sal(?:a|i|ii|ile|ilor)|amfiteatr\w*|aul(?:a|e|ei))\b/;
const RE_SALA_ALTCEVA=/\b(?:pregat|decor|curat|aranj|amenaj|verific|stran)/;
const pareSala=t=>{
  if(!t||t.tip!=='General'||!serverMin('8.0.0'))return false;const x=norm(String(t.titlu).split(' — ')[0]);
  return RE_SALA.test(x)&&(/\brezerv/.test(x)||!RE_SALA_ALTCEVA.test(x)&&(RE_SALA_CERERE.test(x)||x.search(RE_SALA)===0));
};
const salaOre=s=>`${s.de}–${s.pana}`;
const salaEv=e=>e&&e.sala&&!e.sala.asc?e.sala:null;                 // sala valabilă acum
const salaVeche=e=>{const s=salaEv(e);return!!s&&(s.data||'')!==(e.data||'');}; // data evenimentului s-a schimbat după rezervare
const salaText=e=>{const s=salaEv(e);return s?`${s.nume}, ${salaOre(s)}`:'';};
const evPtSala=()=>D.events.filter(e=>e.status!=='Arhivat'&&!e.anulat).sort((a,b)=>(a.data||'9999').localeCompare(b.data||'9999'));
// Task de sală al cărui eveniment nu are încă sală (sau care nu e legat de niciun eveniment)
const salaLipsa=t=>{const e=t&&evById(t.idEv);return eSala(t)?!salaEv(e):pareSala(t)&&(e?!salaEv(e)&&e.status!=='Arhivat':evPtSala().length>0);};

// Pe cardul evenimentului
const salaCard=e=>salaEv(e)?`<div class="evsala">${ic('map-pin')}<span><b>${esc(e.sala.nume)}</b>, ${salaOre(e.sala)}${salaVeche(e)?' · <span class="dl late">de reconfirmat</span>':''}</span></div>`:'';
// Pe pagina evenimentului; conducerea o poate trece și direct de aici
function salaBox(e){
  const s=salaEv(e),pot=serverMin('7.8.0')&&isMgr()&&!D.impersonating&&e.status!=='Arhivat';
  if(!s)return pot?`<div style="margin-bottom:12px"><button class="btn ghost sm" data-act="salaPune" data-ev="${esc(e.id)}">${ic('map-pin')} Pune sala</button></div>`:'';
  return `<div class="row" style="margin-bottom:12px"><span class="grow">${ic('map-pin')} <b>${esc(s.nume)}</b>, ${esc(salaOre(s))}${salaVeche(e)?`<br><span class="small dl late">Rezervată pentru ${s.data?fmtD(s.data):'altă dată'}. De reconfirmat.</span>`:''}</span>${pot?`<button class="btn ghost sm" data-act="salaPune" data-ev="${esc(e.id)}">Schimbă sala</button>`:''}</div>`;
}
// Pe pagina task-ului: sala evenimentului sau butonul de trecut sala, și după ce task-ul a fost închis
function salaTask(t){
  if(t.tip!=='General'||t.status==='Propunere'||!serverMin('7.8.0'))return'';
  const e=evById(t.idEv);if(!eSala(t)&&!(serverMin('8.0.0')&&RE_SALA.test(norm(t.titlu))))return'';
  if(salaEv(e))return `<div class="evsala">${ic('map-pin')}<span>Sala evenimentului: <b>${esc(e.sala.nume)}</b>, ${salaOre(e.sala)}${salaVeche(e)?' · <span class="dl late">de reconfirmat</span>':''}</span></div>`;
  const gata=CLOSED.includes(t.status);
  if(D.impersonating||!serverMin('8.0.0')||t.status==='Arhivat'||!canEditTask(t)||(e?e.status==='Arhivat':!evPtSala().length)||!gata&&salaLipsa(t))return'';
  return `<div class="note">${gata?'Sala nu e trecută la eveniment.':'Ai aflat ce sală e?'} <button class="btn sm" data-act="salaTaskPune" data-id="${esc(t.id)}">${ic('map-pin')} Trece sala</button></div>`;
}
// În calendar, pe ziua evenimentului
const salaCal=()=>D.events.filter(e=>e.data&&!e.anulat&&salaEv(e)).map(e=>({k:'sala',zi:e.data,ora:e.sala.de,t:`${e.sala.nume}: ${e.nume}`,id:e.id,det:`Sală, ${salaOre(e.sala)}${salaVeche(e)?' · de reconfirmat':''}`}));

// La închiderea unui task de sală: în loc să se bifeze, deschide formularul. true = a oprit bifarea.
const fereastraSala=t=>openModal({type:'sala',ev:evById(t.idEv)?t.idEv:'',task:t.id});
function cereSala(id){
  const t=taskById(id);if(!serverMin('7.8.0')||!salaLipsa(t))return false;
  renderApp();fereastraSala(t);return true;
}
MODALS.sala=m=>{
  const e=evById(m.ev),t=m.task&&taskById(m.task);if(!e&&!t)return null;const s=(e&&e.sala)||{},gata=t&&CLOSED.includes(t.status);
  return `<h1>${t?'Ce sală ați obținut?':'Sala evenimentului'}</h1>${e?`<p class="muted small">${esc(e.nume)}${e.data?' · '+fmtD(e.data):' · fără dată, deci nu apare încă în calendar'}</p>`:''}
  <form data-form="sala">${e?'':field('Pentru ce eveniment?','<select name="evSala" required><option value="">Alege evenimentul</option>'+opts(evPtSala().map(x=>[x.id,x.nume+(x.data?' · '+fmtD(x.data):'')]),'')+'</select>')}${field('Sala',`<input name="nume" maxlength="100" required value="${esc(s.nume||'')}" placeholder="ex. A12, corpul C">`)}
  <div class="two">${field('De la',`<input type="time" name="de" required value="${esc(s.de||'')}">`)}${field('Până la',`<input type="time" name="pana" required value="${esc(s.pana||'')}">`)}</div>
  <p class="muted small">Sala apare la eveniment și în calendar, pentru toată lumea.</p>
  <div class="row"><button class="btn">${t&&!gata?'Salvează și închide task-ul':'Salvează'}</button>${t&&!gata&&!eSala(t)?'<button type="button" class="btn ghost" data-act="salaFara">Închide fără sală</button>':''}${!t&&salaEv(e)?`<button type="button" class="btn ghost danger" data-act="salaScoate">Nu mai avem sala</button>`:''}</div></form>`;
};
FORMS.sala=async f=>{
  const v=vals(f),m=Object.assign({},modal),c=campuri(f),idEv=v.evSala||m.ev,e=evById(idEv),sala={nume:v.nume.trim(),de:v.de,pana:v.pana};
  if(!e)throw new Error('Alege evenimentul pentru care e sala.');
  if(!sala.nume)throw new Error('Scrie numele sălii.');
  if(sala.de===sala.pana)throw new Error('Ora de început și cea de sfârșit sunt la fel.');
  const vechi=e.sala,inch=D.tasks.filter(t=>(m.task?t.id===m.task:t.idEv===idEv&&(eSala(t)||pareSala(t)))&&!CLOSED.includes(t.status)).map(t=>[t.id,t.status,t.idEv]);
  modal=m.task?null:{type:'event',id:idEv};
  peLoc({
    muta(){const x=evById(idEv);if(x)x.sala=Object.assign({data:x.data||'',la:Date.now(),de_cine:me().nume},sala);inch.forEach(([id])=>{const t=taskById(id);if(t)Object.assign(t,{status:'Finalizat',idEv});});},
    inapoi(){const x=evById(idEv);if(x)x.sala=vechi;inch.forEach(([id,s,ev])=>{const t=taskById(id);if(t)Object.assign(t,{status:s,idEv:ev});});},
    trimite:al=>m.task?api('completeTask',{idTask:m.task,sala,...(m.ev?{}:{evSala:idEv})},al):api('setSala',Object.assign({idEv},sala),al),
    gata(){toast((e.data?'Sala e la eveniment și în calendar':'Sala e la eveniment')+': '+e.nume);},
    esec:msg=>redeschide(m,c,msg)
  });
};
Object.assign(ACTIONS,{
 salaPune(el){openModal({type:'sala',ev:el.dataset.ev});},
 salaTaskPune(el){const t=taskById(el.dataset.id);if(t)fereastraSala(t);},
 salaFara(){const id=modal.task;modal=null;renderModal();return inchideTask(id);},
 salaScoate(el){if(!confirm('Scoți sala? Task-ul de rezervare se redeschide.'))return;const ev=modal.ev;return run(el,async()=>{await api('setSala',{idEv:ev,sterge:true});modal={type:'event',id:ev};await done('Sala a fost scoasă');});},
});

// La clopoțel: cine lucrează la eveniment (și conducerea) află ce sală e, 14 zile
function salaNoi(){
  return D.events.filter(e=>e.status!=='Arhivat'&&salaEv(e)&&e.sala.de_cine!==me().nume&&Date.now()-e.sala.la<14*864e5).flatMap(e=>{
    const ale=D.tasks.filter(t=>t.idEv===e.id&&t.status!=='Propunere'),t=ale.find(eAlMeu)||(isMgr()&&(ale.find(x=>eSala(x)||pareSala(x))||ale[0]));
    return t?[{id:t.id,la:e.sala.la,cine:e.nume,text:'sala e confirmată, '+salaText(e)}]:[];
  });
}
