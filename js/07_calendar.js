/* ---------- CALENDAR: evenimente, postări și ședințe, pentru toată lumea ---------- */

TABS.splice(2,0,['cal','Calendar']);
TAB_ICONS.cal=ic('calendar');

const LUNI=['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'];
const ZILE_SCURT=['Lu','Ma','Mi','Jo','Vi','Sâ','Du'];
const ZILE_LUNGI=['duminică','luni','marți','miercuri','joi','vineri','sâmbătă'];
// [eticheta, fundal, text]
const CAL_T={ev:['Evenimente','rgba(255,219,88,.18)','#ffdb58'],post:['Postări','rgba(185,164,255,.18)','#c9b8ff'],sed:['Ședințe','rgba(127,182,255,.18)','#9cc7ff'],sala:['Săli','rgba(120,214,160,.18)','#8fe0b4']};
let CAL_M='';
const CAL_OFF=new Set(JSON.parse(localStorage.getItem('uso_cal_off')||'[]'));

(function(){const s=document.createElement('style');s.textContent=`
.calhd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.calhd h2{margin:0;flex:1;min-width:150px}
.calf{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.calf button{border:1px solid rgba(255,255,255,.15);border-radius:var(--r2);padding:4px 11px;font-size:12px;font-weight:650;cursor:pointer}
.calf button.off{opacity:.35}
.calg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.calg .dh{font-size:12px;color:var(--mu);padding:0 4px;font-weight:650}
.calc{min-height:96px;border:1px solid rgba(255,255,255,.08);border-radius:var(--r1);padding:4px;min-width:0}
.calc.gol{border-color:transparent}
.calc .n{font-size:12px;color:var(--mu);margin:0 0 4px}
.cit{display:block;width:100%;text-align:left;border:0;border-radius:var(--r1);padding:2px 5px;margin:0 0 2px;font:inherit;font-size:12px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;font-weight:650}
.cit.anul{text-decoration:line-through;opacity:.55}
.call{display:none}
.cald{margin:14px 0 6px;font-weight:650;font-size:12px;color:var(--mu)}
.cald.azi{color:var(--gold2)}
.call .cit{white-space:normal;font-size:14px;padding:9px 11px;margin-bottom:6px}
.call .cit small{display:block;font-weight:400;opacity:.85;margin-top:2px}
@media(max-width:700px){.call{display:block}}`;document.head.appendChild(s);})();

const lunaCal=()=>CAL_M||D.todayStr.slice(0,7);
const mutaLuna=(m,n)=>{const [a,l]=m.split('-').map(Number),x=new Date(Date.UTC(a,l-1+n,1));return x.toISOString().slice(0,7);};

// Tot ce apare în calendar, filtrat după butoanele de sus
function calItems(){
  const out=[];
  D.events.forEach(e=>{
    if(e.data)out.push({k:'ev',zi:e.data,ora:'',t:e.nume,id:e.id,anul:!!e.anulat,det:e.anulat?'Anulat: '+e.anulat:'Eveniment'});
    if(e.promoData&&!e.anulat)out.push({k:'post',zi:e.promoData,ora:e.promoOra||'',t:'Postare: '+e.nume,id:e.id,det:e.postat?'Publicată':'Postare planificată de Promoting'});
  });
  (D.meetings||[]).forEach(m=>out.push({k:'sed',zi:m.data,ora:m.ora,t:m.titlu,id:m.id,anul:m.status==='Anulat',det:[m.pentru||'Toți membrii',m.loc].filter(Boolean).join(' · ')+(m.status==='Anulat'?' · anulată':'')}));
  out.push(...salaCal());
  return out.filter(x=>!CAL_OFF.has(x.k)).sort((a,b)=>(a.ora||'00').localeCompare(b.ora||'00'));
}

function calBtn(x,lung){
  const c=CAL_T[x.k];
  return `<button class="cit ${x.anul?'anul':''}" style="background:${c[1]};color:${c[2]}" data-act="${x.k==='sed'?'openMeeting':'openEvent'}" data-id="${esc(x.id)}" title="${esc((x.ora?x.ora+' ':'')+x.t)}">${x.ora?esc(x.ora)+' ':''}${esc(x.t)}${lung?`<small>${esc(x.det)}</small>`:''}</button>`;
}

Object.assign(VIEWS,{
 cal(){
  const m=lunaCal(),[an,ln]=m.split('-').map(Number),zile=new Date(Date.UTC(an,ln,0)).getUTCDate();
  const prima=(new Date(Date.UTC(an,ln-1,1)).getUTCDay()+6)%7, items=calItems().filter(x=>x.zi&&x.zi.startsWith(m));
  const pe=z=>items.filter(x=>x.zi===z), zi=n=>m+'-'+String(n).padStart(2,'0');
  let grid=ZILE_SCURT.map(z=>`<div class="dh">${z}</div>`).join('')+'<div class="calc gol"></div>'.repeat(prima);
  for(let n=1;n<=zile;n++)grid+=`<div class="calc ${zi(n)===D.todayStr?'azi':''}" data-act="calZi" data-zi="${zi(n)}" aria-label="${n} ${LUNI[ln-1]}${pe(zi(n)).length?', '+pe(zi(n)).length+' în calendar':''}"><div class="n">${n}</div>${pe(zi(n)).map(x=>calBtn(x)).join('')}<div class="calp">${[...new Set(pe(zi(n)).map(x=>x.k))].map(k=>`<i style="background:${CAL_T[k][2]}"></i>`).join('')}</div></div>`;
  let lista='';
  for(let n=1;n<=zile;n++){const z=zi(n),xs=pe(z);if(!xs.length)continue;
    lista+=`<div class="cald ${z===D.todayStr?'azi':''}">${ZILE_LUNGI[new Date(z+'T12:00:00Z').getUTCDay()]}, ${n} ${LUNI[ln-1]}${z===D.todayStr?' · azi':''}</div>${xs.map(x=>calBtn(x,true)).join('')}`;}
  const potSed=(D.meetFor||[]).length>0;
  return `<div class="calhd"><button class="btn ghost sm" data-act="calLuna" data-n="-1" aria-label="Luna anterioară">${ic('chevron-left')}</button><h2 class="tp">${LUNI[ln-1][0].toUpperCase()+LUNI[ln-1].slice(1)} ${an}</h2><button class="btn ghost sm" data-act="calLuna" data-n="1" aria-label="Luna următoare">${ic('chevron-right')}</button>${m!==D.todayStr.slice(0,7)?'<button class="btn ghost sm" data-act="calLuna" data-n="0">Azi</button>':''}${potSed?'<button class="btn sm" data-act="newMeeting">+ Ședință</button>':''}</div>
  <div class="calf">${Object.entries(CAL_T).filter(([k])=>(k!=='sed'||D.meetings)&&(k!=='sala'||serverMin('7.8.0'))).map(([k,c])=>`<button class="${CAL_OFF.has(k)?'off':''}" style="background:${c[1]};color:${c[2]}" data-act="calFiltru" data-k="${k}">${c[0]}</button>`).join('')}</div>
  <div class="calg">${grid}</div><div class="call">${lista||'<div class="empty">Nimic în luna asta.</div>'}</div>`;
 },
});

const sedById=id=>(D.meetings||[]).find(m=>m.id===id);

function sedForm(s,zi){
  const pentru=(D.meetFor||[]).slice();if(s&&!pentru.includes(s.pentru))pentru.push(s.pentru);
  const v=s||{titlu:'',data:zi||'',ora:'',loc:'',pentru:pentru[0],ordine:''};
  return `${field('Titlu',`<input name="titlu" maxlength="150" required value="${esc(v.titlu)}" placeholder="Ședință generală">`)}
  <div class="two">${field('Data',`<input type="date" name="data" required value="${esc(v.data)}"${s?'':` min="${esc(D.todayStr)}"`}>`)}${field('Ora',`<input type="time" name="ora" required value="${esc(v.ora)}">`)}</div>
  <div class="two">${field('Loc sau link',`<input name="loc" maxlength="300" value="${esc(v.loc)}" placeholder="Sala A12 sau link Google Meet">`)}${field('Pentru',`<select name="pentru">${opts(pentru.map(p=>[p,p||'Toți membrii']),v.pentru)}</select>`)}</div>
  ${field('Ordinea de zi',`<textarea name="ordine" maxlength="3000" placeholder="1. Bugetul balului">${esc(v.ordine)}</textarea>`)}`;
}

Object.assign(MODALS,{
 // Foaia unei zile
 zi(m){
  const x=calItems().filter(i=>i.zi===m.zi),[,l,z]=m.zi.split('-').map(Number);
  return `<h1>${ZILE_LUNGI[new Date(m.zi+'T12:00:00Z').getUTCDay()]}, ${z} ${LUNI[l-1]}</h1><div class="call" style="display:block;margin-top:12px">${x.map(i=>calBtn(i,true)).join('')||'<div class="empty">'+ic('calendar')+'Nimic în ziua asta.</div>'}</div>${(D.meetFor||[]).length&&m.zi>=D.todayStr?`<button class="btn ghost sm" data-act="newMeeting" data-zi="${esc(m.zi)}">+ Ședință în ziua asta</button>`:''}`;
 },
 meeting(m){
  const s=sedById(m.id);if(!s)return null;
  const anul=s.status==='Anulat', loc=/^https?:\/\//i.test(s.loc)?linkA(s.loc,s.loc):esc(s.loc||'—');
  const ziSapt=ZILE_LUNGI[new Date(s.data+'T12:00:00Z').getUTCDay()];
  return `<h1>${esc(s.titlu)}</h1><div class="row" style="margin:6px 0 10px">${anul?badge('Anulat'):''}<span class="tag">Ședință</span><span class="tag">${esc(s.pentru||'Toți membrii')}</span></div>
  <p class="small"><b>Când:</b> ${ziSapt}, ${fmtD(s.data)}, ora ${esc(s.ora)}<br><b>Unde:</b> ${loc}<br><span class="muted">Adăugată de ${esc(s.creatDe||'—')}</span></p>
  ${s.ordine?`<h3>Ordinea de zi</h3><p style="white-space:pre-wrap">${esc(s.ordine)}</p>`:''}
  ${s.poateEdita&&!anul?`<h3>Modifică</h3><form data-form="editMeeting" data-id="${esc(s.id)}">${sedForm(s)}<div class="row"><button class="btn">Salvează</button><button type="button" class="btn ghost danger" data-act="cancelMeeting" data-id="${esc(s.id)}">Anulează ședința</button></div></form>`:''}`;
 },
 newMeeting(m){
  if(!(D.meetFor||[]).length)return null;
  return `<h1>Ședință nouă</h1><p class="muted small">Apare în calendar pentru toți membrii.</p><form data-form="newMeeting">${sedForm(null,m.zi)}<button class="btn">Adaugă ședința</button></form>`;
 },
});

Object.assign(ACTIONS,{
 calLuna(el){const n=Number(el.dataset.n);CAL_M=n?mutaLuna(lunaCal(),n):'';renderApp();},
 calFiltru(el){const k=el.dataset.k;CAL_OFF.has(k)?CAL_OFF.delete(k):CAL_OFF.add(k);localStorage.setItem('uso_cal_off',JSON.stringify([...CAL_OFF]));renderApp();},
 openMeeting(el){openModal({type:'meeting',id:el.dataset.id});},
 newMeeting(el){openModal({type:'newMeeting',zi:el.dataset.zi});},
 calZi(el){openModal({type:'zi',zi:el.dataset.zi});},
 cancelMeeting(el){if(!confirm('Anulezi ședința? Rămâne în calendar, tăiată.'))return;return run(el,async()=>{await api('cancelMeeting',{id:el.dataset.id});await done('Ședință anulată');});},
});

Object.assign(FORMS,{
 async newMeeting(f){const v=vals(f);await api('addMeeting',v);modal=null;CAL_M=v.data.slice(0,7);await done('Ședință adăugată');},
 async editMeeting(f){const v=vals(f);await api('updateMeeting',{id:f.dataset.id,...v});CAL_M=v.data.slice(0,7);await done('Ședință salvată');},
});
