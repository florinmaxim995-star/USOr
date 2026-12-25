/* ---------- CALENDAR: evenimente, promo, postări, ședințe, săli și ce adaugă oamenii, pentru toată lumea ---------- */

TABS.splice(2,0,['cal','Calendar']);
TAB_ICONS.cal=ic('calendar');

const LUNI=['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'];
const ZILE_SCURT=['Lu','Ma','Mi','Jo','Vi','Sâ','Du'];
const ZILE_LUNGI=['duminică','luni','marți','miercuri','joi','vineri','sâmbătă'];
// [eticheta, fundal, text]. „Promo” = pe teren (Promoting); „Postări” = online (PR & Marketing)
const CAL_T={ev:['Evenimente','rgba(255,219,88,.18)','#ffdb58'],promo:['Promo','rgba(255,150,80,.18)','#ffb27a'],post:['Postări','rgba(185,164,255,.18)','#c9b8ff'],sed:['Ședințe','rgba(127,182,255,.18)','#9cc7ff'],sala:['Săli','rgba(120,214,160,.18)','#8fe0b4'],activ:['Activități','rgba(90,210,205,.18)','#7fdcd6'],liber:['Libere','rgba(245,140,175,.18)','#f5a8c0']};
// Ce poate adăuga oricine: [tip, nume, exemplu de titlu]. Ședințele rămân ale Biroului, Secretariatului și managerilor.
const CAL_NOU=[['activ','Activitate','Teambuilding la munte'],['promo','Zi de promo','Stand în holul facultății'],['post','Postare','Reel cu echipa'],['liber','Liber sau sesiune','Sesiune de iarnă']];
const calTipNume=k=>(CAL_NOU.find(x=>x[0]===k)||['','Activitate'])[1];
const calNou=()=>serverMin('8.5.0');
let CAL_M='',CAL_ZI='';   // luna arătată și, în modul Simplu, ziua aleasă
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
const calZiText=z=>`${ZILE_LUNGI[new Date(z+'T12:00:00Z').getUTCDay()]}, ${Number(z.slice(8))} ${LUNI[Number(z.slice(5,7))-1]}`;
const cuMare=s=>s[0].toUpperCase()+s.slice(1);
const calSfarsit=x=>x.pana||x.zi;
// „4 – 5 ianuarie” sau „28 ianuarie – 3 februarie”
const calInterval=(a,b)=>{const f=z=>`${Number(z.slice(8))} ${LUNI[Number(z.slice(5,7))-1]}`;return a.slice(0,7)===b.slice(0,7)?`${Number(a.slice(8))} – ${f(b)}`:`${f(a)} – ${f(b)}`;};

// Tot ce apare în calendar, filtrat după butoanele de sus (în modul Simplu ele nu există, deci se vede tot)
function calItems(){
  const out=[];
  D.events.forEach(e=>{
    if(e.data)out.push({k:'ev',zi:e.data,ora:'',t:e.nume,id:e.id,anul:!!e.anulat,det:e.anulat?'Anulat: '+e.anulat:'Eveniment'});
    if(calNou())(e.cal||[]).forEach(x=>out.push({k:x.k,zi:x.de,pana:x.pana||'',ora:x.ora||'',t:(x.t||(x.k==='promo'?'Promo':'Postare'))+': '+e.nume,id:e.id,det:(x.k==='promo'?'Promo':'Postare')+' · din task'}));
    else if(e.promoData&&!e.anulat)out.push({k:'post',zi:e.promoData,ora:e.promoOra||'',t:'Postare: '+e.nume,id:e.id,det:e.postat?'Publicată':'Postare planificată de Promoting'});
  });
  (D.meetings||[]).forEach(m=>out.push({k:'sed',zi:m.data,ora:m.ora,t:m.titlu,id:m.id,anul:m.status==='Anulat',det:[m.pentru||'Toți membrii',m.loc].filter(Boolean).join(' · ')+(m.status==='Anulat'?' · anulată':'')}));
  (D.calendar||[]).forEach(c=>out.push({k:c.tip,zi:c.data,pana:c.pana||'',ora:c.ora||'',t:c.titlu,id:c.id,om:true,det:[calTipNume(c.tip),c.loc].filter(Boolean).join(' · ')}));
  out.push(...salaCal());
  return out.filter(x=>x.zi&&(simplu()||!CAL_OFF.has(x.k))).sort((a,b)=>(a.ora||'00').localeCompare(b.ora||'00'));
}
const calPe=(l,z)=>l.filter(x=>x.zi<=z&&calSfarsit(x)>=z);
const calAct=x=>x.k==='sed'?'openMeeting':x.om?'openCal':'openEvent';

function calBtn(x,lung){
  const c=CAL_T[x.k];
  return `<button class="cit ${x.anul?'anul':''}" style="background:${c[1]};color:${c[2]}" data-act="${calAct(x)}" data-id="${esc(x.id)}" title="${esc((x.ora?x.ora+' ':'')+x.t)}">${x.ora?esc(x.ora)+' ':''}${esc(x.t)}${lung?`<small>${x.pana?calInterval(x.zi,x.pana)+' · ':''}${esc(x.det)}</small>`:''}</button>`;
}

// Butonul de adăugat, pentru o zi anume sau fără; pe serverul vechi se pot adăuga doar ședințe
function calAdauga(z,cls){
  if(D.impersonating||(z&&z<D.todayStr))return'';
  const x=z?` data-zi="${esc(z)}"`:'',t=z?' în ziua asta':'';
  return calNou()?`<button class="btn ${cls||''}" data-act="calPlus"${x}>+ Adaugă${t}</button>`:(D.meetFor||[]).length?`<button class="btn ${cls||''}" data-act="newMeeting"${x}>+ Ședință${t}</button>`:'';
}

// Ziua aleasă în modul Simplu: cea apăsată, azi, sau prima zi din lună în care e ceva
function calZiAleasa(m,items){
  if(CAL_ZI.startsWith(m))return CAL_ZI;
  if(D.todayStr.startsWith(m))return D.todayStr;
  return items.filter(x=>x.k!=='liber').map(x=>x.zi<m?m+'-01':x.zi).sort()[0]||m+'-01';
}

Object.assign(VIEWS,{
 cal(){
  const m=lunaCal(),[an,ln]=m.split('-').map(Number),zile=new Date(Date.UTC(an,ln,0)).getUTCDate(),s=simplu();
  const prima=(new Date(Date.UTC(an,ln-1,1)).getUTCDay()+6)%7, items=calItems().filter(x=>x.zi.slice(0,7)<=m&&calSfarsit(x).slice(0,7)>=m);
  const zi=n=>m+'-'+String(n).padStart(2,'0'), ales=s?calZiAleasa(m,items):'';
  let grid=ZILE_SCURT.map(z=>`<div class="dh">${z}</div>`).join('')+'<div class="calc gol"></div>'.repeat(prima),lista='';
  for(let n=1;n<=zile;n++){
    const z=zi(n),xs=calPe(items,z),puncte=[...new Set(xs.map(x=>x.k))].filter(k=>k!=='liber').slice(0,4);
    const cls=`calc ${z===D.todayStr?'azi':''} ${xs.some(x=>x.k==='liber')?'lib':''}`,et=`aria-label="${n} ${LUNI[ln-1]}${xs.length?', '+xs.length+' în calendar':''}"`;
    const jos=`<div class="calp">${puncte.map(k=>`<i style="background:${CAL_T[k][2]}"></i>`).join('')}</div>`;
    // O perioadă liberă colorează zilele; numele ei apare doar la început și în fiecare luni
    grid+=s?`<button type="button" class="${cls} ${z===ales?'ales':''}" data-act="calZi" data-zi="${z}" aria-pressed="${z===ales}" ${et}><span class="n">${n}</span>${jos}</button>`
      :`<div class="${cls}" data-act="calZi" data-zi="${z}" ${et}><div class="n">${n}</div>${xs.filter(x=>x.k!=='liber'||x.zi===z||n===1||(prima+n)%7===1).map(x=>calBtn(x)).join('')}${jos}</div>`;
    // În listă, ce ține mai multe zile apare o singură dată, la început
    const l=xs.filter(x=>x.zi===z||n===1);
    if(!s&&l.length)lista+=`<div class="cald ${z===D.todayStr?'azi':''}">${calZiText(z)}${z===D.todayStr?' · azi':''}</div>${l.map(x=>calBtn(x,true)).join('')}`;
  }
  const pe=ales?calPe(items,ales):[],azi=(s?ales!==D.todayStr:m!==D.todayStr.slice(0,7))?'<button class="btn ghost sm" data-act="calLuna" data-n="0">Azi</button>':'';
  return `<div class="calhd"><button class="btn ghost sm" data-act="calLuna" data-n="-1" aria-label="Luna anterioară">${ic('chevron-left')}</button><h2 class="tp">${cuMare(LUNI[ln-1])} ${an}</h2><button class="btn ghost sm" data-act="calLuna" data-n="1" aria-label="Luna următoare">${ic('chevron-right')}</button>${s?'':azi+calAdauga('','sm')}</div>
  <div class="calf">${Object.entries(CAL_T).filter(([k])=>(k!=='sed'||D.meetings)&&(k!=='sala'||serverMin('7.8.0'))&&(!['promo','activ','liber'].includes(k)||calNou())).map(([k,c])=>`<button class="${CAL_OFF.has(k)?'off':''}" aria-pressed="${!CAL_OFF.has(k)}" style="background:${c[1]};color:${c[2]}" data-act="calFiltru" data-k="${k}">${c[0]}</button>`).join('')}</div>
  <div class="calg ${s?'lunamica':''}">${grid}</div>${s?`<div class="calz"><div class="calzh"><h3>${cuMare(calZiText(ales))}${ales===D.todayStr?' · azi':''}</h3>${azi}</div><div class="call">${pe.map(x=>calBtn(x,true)).join('')||'<p class="muted">Nimic în ziua asta.</p>'}</div>${calAdauga(ales)}</div>`:`<div class="call">${lista||'<div class="empty">Nimic în luna asta.</div>'}</div>`}`;
 },
});

const sedById=id=>(D.meetings||[]).find(m=>m.id===id);
const calById=id=>(D.calendar||[]).find(c=>c.id===id);

function sedForm(s,zi,scris){
  const pentru=(D.meetFor||[]).slice();if(s&&!pentru.includes(s.pentru))pentru.push(s.pentru);
  const v=s||Object.assign({titlu:'',data:zi||'',ora:'',loc:'',pentru:pentru[0],ordine:''},scris);
  return `${field('Titlu',`<input name="titlu" maxlength="150" required value="${esc(v.titlu)}" placeholder="Ședință generală">`)}
  <div class="two">${field('Data',`<input type="date" name="data" required value="${esc(v.data)}"${s?'':` min="${esc(D.todayStr)}"`}>`)}${field('Ora',`<input type="time" name="ora" required value="${esc(v.ora)}">`)}</div>
  <div class="two">${field('Loc sau link',`<input name="loc" maxlength="300" value="${esc(v.loc)}" placeholder="Sala A12 sau link Google Meet">`)}${field('Pentru',`<select name="pentru">${opts(pentru.map(p=>[p,p||'Toți membrii']),v.pentru)}</select>`)}</div>
  ${field('Ordinea de zi',`<textarea name="ordine" maxlength="3000" placeholder="1. Bugetul balului">${esc(v.ordine)}</textarea>`)}`;
}
// Titlul și data ajung; restul e la alegere. La zile libere, ora și locul nu au sens.
function calForm(tip,v){
  const g=x=>esc(v[x]||'');
  return `${field('Titlu',`<input name="titlu" maxlength="150" required value="${g('titlu')}" placeholder="${esc((CAL_NOU.find(x=>x[0]===tip)||CAL_NOU[0])[2])}">`)}
  <div class="two">${field('De la',`<input type="date" name="data" required value="${g('data')}">`)}${field('Până la (dacă ține mai mult)',`<input type="date" name="pana" value="${g('pana')}">`)}</div>
  ${tip==='liber'?'':`<div class="two">${field('Ora (opțional)',`<input type="time" name="ora" value="${g('ora')}">`)}${field('Locul (opțional)',`<input name="loc" maxlength="300" value="${g('loc')}">`)}</div>`}`;
}

Object.assign(MODALS,{
 // Foaia unei zile
 zi(m){
  const x=calPe(calItems(),m.zi);
  return `<h1>${calZiText(m.zi)}</h1><div class="call" style="display:block;margin-top:12px">${x.map(i=>calBtn(i,true)).join('')||'<div class="empty">'+ic('calendar')+'Nimic în ziua asta.</div>'}</div>${calAdauga(m.zi,'ghost sm')}`;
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
 // Orice se adaugă în calendar; `v` ține ce era scris când se schimbă tipul
 calPlus(m){
  if(D.impersonating||!calNou())return null;
  const tip=m.tip||'activ',v=Object.assign({data:m.zi||''},m.v),l=CAL_NOU.concat((D.meetFor||[]).length?[['sed','Ședință']]:[]);
  return `<h1>Ce adaugi?</h1><div class="calt" role="group" aria-label="Felul">${l.map(([k,t])=>`<button type="button" class="${k===tip?'on':''}" aria-pressed="${k===tip}" style="--c:${CAL_T[k][2]};--f:${CAL_T[k][1]}" data-act="calTip" data-k="${k}">${t}</button>`).join('')}</div>
  <form data-form="${tip==='sed'?'newMeeting':'calPlus'}">${tip==='sed'?sedForm(null,m.zi,v):calForm(tip,v)}<button class="btn">Adaugă</button></form>`;
 },
 calItem(m){
  const c=calById(m.id);if(!c)return null;
  if(m.edit&&c.poateEdita)return `<h1>Modifică</h1><form data-form="calMod">${calForm(c.tip,c)}<div class="row"><button class="btn">Salvează</button><button type="button" class="btn ghost" data-act="calMod">Renunță</button></div></form>`;
  const loc=/^https?:\/\//i.test(c.loc)?linkA(c.loc,c.loc):esc(c.loc),n=c.pana?zileIntre(c.data,c.pana)+1:1,t=CAL_T[c.tip];
  return `<h1>${esc(c.titlu)}</h1><div class="row" style="margin:6px 0 10px"><span class="tag" style="background:${t[1]};color:${t[2]};border-color:transparent">${calTipNume(c.tip)}</span></div>
  <p>${c.pana?cuMare(calInterval(c.data,c.pana))+` <span class="muted">· ${n%100>=20||n%100===0?n+' de':n} zile</span>`:cuMare(calZiText(c.data))}${c.ora?', ora '+esc(c.ora):''}${loc?'<br>'+loc:''}<br><span class="muted small">Adăugat de ${esc(c.creatDe||'—')}</span></p>
  ${c.poateEdita&&!D.impersonating?`<div class="row"><button class="btn ghost" data-act="calMod">${ic('pencil')} Modifică</button><button class="btn ghost danger" data-act="calSterge">Șterge</button></div>`:''}`;
 },
 // Data postării, pe task-ul de grafică al evenimentului
 dataPost(m){
  const t=taskById(m.id);if(!t)return null;const p=(t.det&&t.det.post)||{};
  return `<h1>Când se postează?</h1><p class="muted small">${esc(evName(t.idEv))}. Apare în calendar, pentru toată lumea.</p><form data-form="dataPost"><div class="two">${field('Data',`<input type="date" name="data" required value="${esc(p.d||'')}">`)}${field('Ora (opțional)',`<input type="time" name="ora" value="${esc(p.o||'')}">`)}</div><div class="row"><button class="btn">Salvează</button>${p.d?'<button type="button" class="btn ghost danger" data-act="dataPostScoate">Scoate data</button>':''}</div></form>`;
 },
});
const zileIntre=(a,b)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5);

// Pe pagina task-ului de grafică: data postării sau butonul care o cere
function postareTask(t){
  if(t.tip!=='Grafica_PR'||t.status==='Arhivat'||!calNou()||!evById(t.idEv))return'';
  const p=t.det&&t.det.post,pot=canEditTask(t)&&!D.impersonating;
  if(!p)return pot?`<div style="margin:0 0 10px"><button class="btn ghost sm" data-act="dataPost" data-id="${esc(t.id)}">${ic('calendar')} Când se postează?</button></div>`:'';
  return `<div class="row" style="margin:0 0 10px"><span class="grow">${ic('calendar')} Se postează ${calZiText(p.d)}${p.o?', ora '+esc(p.o):''}</span>${pot?`<button class="btn ghost sm" data-act="dataPost" data-id="${esc(t.id)}">Schimbă</button>`:''}</div>`;
}
function puneDataPost(id,data,ora){
  const t=taskById(id);if(!t)return;const vechi=t.det,m={type:'dataPost',id},c=campuri($('#modal'));
  const pune=x=>{const {post,...rest}=vechi||{},d=data?Object.assign(rest,{post:{d:data,o:ora||''}}):rest;if(Object.keys(d).length)x.det=d;else delete x.det;};
  modal={type:'task',id};
  peLoc({muta(){const x=taskById(id);if(x)pune(x);},inapoi(){const x=taskById(id);if(x){if(vechi)x.det=vechi;else delete x.det;}},
    trimite:al=>api('setPostare',{idTask:id,data,ora},al),gata(){toast(data?'Postarea e în calendar':'Data postării a fost scoasă');},esec:msg=>redeschide(m,c,msg)});
}

const calLaZi=z=>{CAL_M=z.slice(0,7);CAL_ZI=z;};
const calVerif=v=>{v.titlu=v.titlu.trim();if(!v.titlu)throw new Error('Scrie un titlu.');if(v.pana&&v.pana<v.data)throw new Error('Data de sfârșit e înaintea celei de început.');if(v.pana===v.data)v.pana='';return v;};

Object.assign(ACTIONS,{
 calLuna(el){const n=Number(el.dataset.n);CAL_M=n?mutaLuna(lunaCal(),n):'';CAL_ZI='';renderApp();},
 calFiltru(el){const k=el.dataset.k;CAL_OFF.has(k)?CAL_OFF.delete(k):CAL_OFF.add(k);localStorage.setItem('uso_cal_off',JSON.stringify([...CAL_OFF]));renderApp();},
 openMeeting(el){openModal({type:'meeting',id:el.dataset.id});},
 newMeeting(el){openModal({type:'newMeeting',zi:el.dataset.zi});},
 openCal(el){openModal({type:'calItem',id:el.dataset.id});},
 calZi(el){if(simplu()&&view==='cal'){CAL_ZI=el.dataset.zi;renderApp();}else openModal({type:'zi',zi:el.dataset.zi});},
 calPlus(el){openModal({type:'calPlus',zi:el.dataset.zi||''});},
 calTip(el){modal.v=Object.assign({},modal.v,vals($('#modal form')));modal.tip=el.dataset.k;renderModal();},
 calMod(){modal.edit=!modal.edit;renderModal();},
 calSterge(){
  const c=calById(modal.id);if(!c)return;
  const muta=()=>{D.calendar=D.calendar.filter(x=>x.id!==c.id);},inapoi=()=>{if(!calById(c.id))D.calendar=D.calendar.concat(c);renderApp();if(modal)renderModal();};
  modal=null;muta();renderApp();renderModal();
  return cuAnulare('Șters din calendar',()=>bgSync(()=>api('deleteCal',{id:c.id},muta),inapoi),inapoi,muta);
 },
 dataPost(el){openModal({type:'dataPost',id:el.dataset.id});},
 dataPostScoate(){puneDataPost(modal.id,'','');},
 cancelMeeting(el){if(!confirm('Anulezi ședința? Rămâne în calendar, tăiată.'))return;return run(el,async()=>{await api('cancelMeeting',{id:el.dataset.id});await done('Ședință anulată');});},
});

let NR_CAL=0;
Object.assign(FORMS,{
 async newMeeting(f){const v=vals(f);await api('addMeeting',v);modal=null;calLaZi(v.data);await done('Ședință adăugată');},
 async editMeeting(f){const v=vals(f);await api('updateMeeting',{id:f.dataset.id,...v});calLaZi(v.data);await done('Ședință salvată');},
 async calPlus(f){
  const v=calVerif(vals(f)),tip=modal.tip||'activ',m={type:'calPlus',zi:modal.zi,tip},c=campuri(f),id='tmp'+(++NR_CAL);
  if((v.pana||v.data)<D.todayStr)throw new Error('Data a trecut deja.');
  const x={id,tip,titlu:v.titlu,data:v.data,pana:v.pana,ora:v.ora||'',loc:v.loc||'',creatDe:me().nume,poateEdita:false};
  modal=null;calLaZi(v.data);
  peLoc({muta(){if(!calById(id))D.calendar=(D.calendar||[]).concat(x);},inapoi(){D.calendar=(D.calendar||[]).filter(y=>y.id!==id);},
    trimite:al=>api('addCal',Object.assign({tip},v),al),gata(){toast('E în calendar');},esec:msg=>redeschide(m,c,msg)});
 },
 async calMod(f){
  const v=calVerif(vals(f)),id=modal.id,o=calById(id);if(!o)return;const snap=Object.assign({},o),c=campuri(f);
  modal={type:'calItem',id};calLaZi(v.data);
  peLoc({muta(){const y=calById(id);if(y)Object.assign(y,{ora:'',loc:''},v);},inapoi(){const y=calById(id);if(y)Object.assign(y,snap);},
    trimite:al=>api('updateCal',Object.assign({id},v),al),gata(){toast('Salvat');},esec:msg=>redeschide({type:'calItem',id,edit:true},c,msg)});
 },
 async dataPost(f){const v=vals(f);puneDataPost(modal.id,v.data,v.ora);},
});
