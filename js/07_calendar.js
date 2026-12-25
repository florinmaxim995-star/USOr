/* ---------- CALENDAR: evenimente, promo, postări, ședințe, săli și ce adaugă oamenii, pentru toată lumea ---------- */

TABS.splice(2,0,['cal','Calendar']);
TAB_ICONS.cal=ic('calendar');

const LUNI=['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'];
const ZILE_SCURT=['Lu','Ma','Mi','Jo','Vi','Sâ','Du'];
const ZILE_LUNGI=['duminică','luni','marți','miercuri','joi','vineri','sâmbătă'];
// [eticheta, fundal, text]. „Promo” = pe teren (Promoting); „Postări” = online (PR & Marketing)
const CAL_T={ev:['Evenimente','rgba(255,219,88,.18)','#ffdb58'],promo:['Promo','rgba(255,150,80,.18)','#ffb27a'],post:['Postări','rgba(185,164,255,.18)','#c9b8ff'],sed:['Ședințe','rgba(127,182,255,.18)','#9cc7ff'],sala:['Săli','rgba(120,214,160,.18)','#8fe0b4'],activ:['Activități','rgba(90,210,205,.18)','#7fdcd6'],ment:['Mentorat','rgba(205,227,122,.16)','#cde37a'],liber:['Libere','rgba(245,140,175,.18)','#f5a8c0']};
// Ce poate adăuga oricine: [tip, nume, exemplu de titlu]. Ședințele rămân ale Biroului, Secretariatului și managerilor.
// Al patrulea și al cincilea: textul butonului „+ Încă…” și pluralul de pe butonul final.
const CAL_NOU=[['activ','Activitate','Teambuilding la munte','o activitate','activități'],['ment','Mentorat','Vorbit în public','un training','traininguri'],['promo','Zi de promo','Stand în holul facultății','o zi de promo','zile de promo'],['post','Postare','Reel cu echipa','o postare','postări'],['liber','Liber sau sesiune','Sesiune de iarnă','o perioadă','perioade']];
const CAL_SED=['sed','Ședință','Ședință generală','o ședință','ședințe'];
const calFel=k=>k==='sed'?CAL_SED:CAL_NOU.find(x=>x[0]===k)||CAL_NOU[0];
const calMulte=()=>serverMin('8.7.0');   // mai multe deodată, Mentorat și ședințe pe mai multe zile
const CAL_MAX=20;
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
  (D.meetings||[]).forEach(m=>out.push({k:'sed',zi:m.data,pana:m.pana||'',ora:m.ora,t:m.titlu,id:m.id,anul:m.status==='Anulat',det:[m.pentru||'Toți membrii',m.loc].filter(Boolean).join(' · ')+(m.status==='Anulat'?' · anulată':'')}));
  (D.calendar||[]).forEach(c=>out.push({k:CAL_T[c.tip]?c.tip:'activ',zi:c.data,pana:c.pana||'',ora:c.ora||'',t:(c.tip==='ment'?'Mentorat: ':'')+c.titlu,id:c.id,om:true,det:(c.tip==='ment'?['Ține '+c.cine]:[calTipNume(c.tip),c.loc]).filter(Boolean).join(' · ')}));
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
  <div class="calf">${Object.entries(CAL_T).filter(([k])=>(k!=='sed'||D.meetings)&&(k!=='sala'||serverMin('7.8.0'))&&(!['promo','activ','liber'].includes(k)||calNou())&&(k!=='ment'||calMulte())).map(([k,c])=>`<button class="${CAL_OFF.has(k)?'off':''}" aria-pressed="${!CAL_OFF.has(k)}" style="background:${c[1]};color:${c[2]}" data-act="calFiltru" data-k="${k}">${c[0]}</button>`).join('')}</div>
  <div class="calg ${s?'lunamica':''}">${grid}</div>${s?`<div class="calz"><div class="calzh"><h3>${cuMare(calZiText(ales))}${ales===D.todayStr?' · azi':''}</h3>${azi}</div><div class="call">${pe.map(x=>calBtn(x,true)).join('')||'<p class="muted">Nimic în ziua asta.</p>'}</div>${calAdauga(ales)}</div>`:`<div class="call">${lista||'<div class="empty">Nimic în luna asta.</div>'}</div>`}`;
 },
});

const sedById=id=>(D.meetings||[]).find(m=>m.id===id);
const calById=id=>(D.calendar||[]).find(c=>c.id===id);

const calPana=v=>field('Până la',`<input type="date" name="pana" value="${esc(v.pana||'')}">`);
const calLoc=(v,t,ex)=>field(t,`<input name="loc" maxlength="300" value="${esc(v.loc||'')}"${ex?` placeholder="${ex}"`:''}>`);
// Câmpurile unei ședințe. Fără „Până la”, ține doar în ziua ei.
function sedForm(v){
  const pentru=(D.meetFor||[]).slice();if(v.pentru!==undefined&&!pentru.includes(v.pentru))pentru.push(v.pentru);
  const ora=field('Ora',`<input type="time" name="ora" required value="${esc(v.ora||'')}">`),pt=field('Pentru',`<select name="pentru">${opts(pentru.map(p=>[p,p||'Toți membrii']),v.pentru===undefined?pentru[0]:v.pentru)}</select>`);
  return `${field('Titlu',`<input name="titlu" maxlength="150" required value="${esc(v.titlu||'')}" placeholder="${CAL_SED[2]}">`)}
  <div class="two">${field('Data',`<input type="date" name="data" required value="${esc(v.data||'')}">`)}${calMulte()?calPana(v):ora}</div>
  <div class="two">${calMulte()?ora+calLoc(v,'Loc sau link','Sala A12'):calLoc(v,'Loc sau link','Sala A12 sau link Google Meet')+pt}</div>
  ${calMulte()?pt:''}${field('Ordinea de zi (opțional)',`<textarea name="ordine" maxlength="3000" placeholder="1. Bugetul balului">${esc(v.ordine||'')}</textarea>`)}`;
}
// Titlul și data ajung; la mentorat trebuie și cine ține trainingul și ora. La zile libere, ora și locul nu au sens.
function calForm(tip,v){
  const g=x=>esc(v[x]||''),m=tip==='ment';
  return `${field(m?'Numele trainingului':'Titlu',`<input name="titlu" maxlength="150" required value="${g('titlu')}" placeholder="${esc(calFel(tip)[2])}">`)}
  ${m?field('Cine îl ține',`<input name="cine" maxlength="120" required value="${g('cine')}" list="calCine" autocomplete="off" placeholder="Scrie sau alege un coleg">`):''}
  <div class="two">${field('Data',`<input type="date" name="data" required value="${g('data')}">`)}${calPana(v)}</div>
  ${tip==='liber'?'':m?`<div class="two">${field('De la ora',`<input type="time" name="ora" required value="${g('ora')}">`)}</div>`:`<div class="two">${field('Ora (opțional)',`<input type="time" name="ora" value="${g('ora')}">`)}${calLoc(v,'Locul (opțional)')}</div>`}`;
}
const calOameni=()=>`<datalist id="calCine">${[...new Set((D.allUsers||[]).map(u=>u.nume).filter(Boolean))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`;

// Casetele din „Ce adaugi?”, fiecare un obiect cu ce e scris în ea
const calCitesc=()=>$$('#modal .cas').map(c=>vals(c));
const calGoala=x=>!['titlu','cine','ora','loc','pana','ordine'].some(k=>String(x[k]||'').trim())&&(!x.data||x.data===modal.zi);
const calNumeC=k=>({ment:'Training',liber:'Perioada'})[k]||calFel(k)[1];
function calCaseta(tip,v,i,n){
  const nume=calNumeC(tip);
  return `<div class="cas" role="group" aria-label="${nume} ${i+1}" style="--c:${CAL_T[tip][2]}">${n>1?`<div class="cash"><b>${nume} ${i+1}</b><button type="button" class="iconb" data-act="calMinus" data-i="${i}" aria-label="Scoate ${nume} ${i+1}">${ic('x')}</button></div>`:''}${tip==='sed'?sedForm(v):calForm(tip,v)}</div>`;
}
const calButon=(tip,n)=>n>1?`Adaugă ${n} ${calFel(tip)[4]}`:'Adaugă';
// Butonul final numără casetele în care e scris ceva
function calNumara(){const b=$('#modal .cas-ok');if(b)b.textContent=calButon(modal.tip||'activ',calCitesc().filter(x=>!calGoala(x)).length);}
document.addEventListener('input',e=>{if(modal&&modal.type==='calPlus'&&e.target.closest('.cas'))calNumara();});
// Ce lipsește dintr-o casetă; '' dacă e bună
function calLipsa(tip,v){
  if(!v.titlu.trim())return tip==='ment'?'scrie numele trainingului.':'scrie un titlu.';
  if(tip==='ment'&&!v.cine.trim())return 'scrie cine ține trainingul.';
  if(!v.data)return 'alege data.';
  if(v.pana&&v.pana<v.data)return '„Până la” e înaintea datei de început.';
  if((v.pana||v.data)<D.todayStr)return 'data a trecut deja.';
  return (tip==='ment'||tip==='sed')&&!v.ora?'alege ora.':'';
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
  <p class="small"><b>Când:</b> ${s.pana?cuMare(calInterval(s.data,s.pana)):ziSapt+', '+fmtD(s.data)}, ora ${esc(s.ora)}<br><b>Unde:</b> ${loc}<br><span class="muted">Adăugată de ${esc(s.creatDe||'—')}</span></p>
  ${s.ordine?`<h3>Ordinea de zi</h3><p style="white-space:pre-wrap">${esc(s.ordine)}</p>`:''}
  ${s.poateEdita&&!anul?`<h3>Modifică</h3><form data-form="editMeeting" data-id="${esc(s.id)}">${sedForm(s)}<div class="row"><button class="btn">Salvează</button><button type="button" class="btn ghost danger" data-act="cancelMeeting" data-id="${esc(s.id)}">Anulează ședința</button></div></form>`:''}`;
 },
 newMeeting(m){
  if(!(D.meetFor||[]).length)return null;
  return `<h1>Ședință nouă</h1><p class="muted small">Apare în calendar pentru toți membrii.</p><form data-form="newMeeting">${sedForm({data:m.zi||''})}<button class="btn">Adaugă ședința</button></form>`;
 },
 // Orice se adaugă în calendar; `l` ține casetele, ca să rămână scrise când se schimbă felul sau se mai pune una
 calPlus(m){
  if(D.impersonating||!calNou())return null;
  const multe=calMulte(),tip=m.tip||'activ',l=m.l||[{data:m.zi||''}],f=calFel(tip),feluri=CAL_NOU.filter(x=>x[0]!=='ment'||multe).concat((D.meetFor||[]).length?[CAL_SED]:[]);
  return `<h1>Ce adaugi?</h1><div class="calt" role="group" aria-label="Felul">${feluri.map(([k,t])=>`<button type="button" class="${k===tip?'on':''}" aria-pressed="${k===tip}" style="--c:${CAL_T[k][2]};--f:${CAL_T[k][1]}" data-act="calTip" data-k="${k}">${t}</button>`).join('')}</div>
  <form data-form="calPlus" class="casete" novalidate>${l.map((v,i)=>calCaseta(tip,v,i,l.length)).join('')}${tip==='ment'?calOameni():''}
  ${multe&&l.length<CAL_MAX?`<button type="button" class="btn ghost cas-plus" data-act="calInca">+ Încă ${f[3]}</button>`:''}
  <p class="muted small">„Până la” pui doar dacă ține mai multe zile. Altfel, e doar pentru ziua aleasă.</p><button class="btn cas-ok">${calButon(tip,l.filter(x=>!calGoala(x)).length)}</button></form>`;
 },
 calItem(m){
  const c=calById(m.id);if(!c)return null;
  if(m.edit&&c.poateEdita)return `<h1>Modifică</h1><form data-form="calMod">${calForm(c.tip,c)}${c.tip==='ment'?calOameni():''}<div class="row"><button class="btn">Salvează</button><button type="button" class="btn ghost" data-act="calMod">Renunță</button></div></form>`;
  const loc=/^https?:\/\//i.test(c.loc)?linkA(c.loc,c.loc):esc(c.loc),n=c.pana?zileIntre(c.data,c.pana)+1:1,t=CAL_T[c.tip];
  return `<h1>${esc(c.titlu)}</h1><div class="row" style="margin:6px 0 10px"><span class="tag" style="background:${t[1]};color:${t[2]};border-color:transparent">${calTipNume(c.tip)}</span></div>
  <p>${c.pana?cuMare(calInterval(c.data,c.pana))+` <span class="muted">· ${n%100>=20||n%100===0?n+' de':n} zile</span>`:cuMare(calZiText(c.data))}${c.ora?', ora '+esc(c.ora):''}${c.cine?'<br>Ține: '+esc(c.cine):''}${loc?'<br>'+loc:''}<br><span class="muted small">Adăugat de ${esc(c.creatDe||'—')}</span></p>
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
 // Ce nu are loc la felul nou (ora, la zile libere) se ține minte până la întoarcere
 calTip(el){const v=modal.l||[];modal.l=calCitesc().map((x,i)=>Object.assign({},v[i],x));modal.tip=el.dataset.k;renderModal();},
 calInca(){const l=calCitesc();if(l.length>=CAL_MAX)return;const u=l[l.length-1]||{};modal.l=l.concat(u.pentru===undefined?{}:{pentru:u.pentru});renderModal();const c=$$('#modal .cas').pop();c.scrollIntoView({block:'nearest'});$('input',c).focus();},
 calMinus(el){const l=calCitesc();l.splice(Number(el.dataset.i),1);modal.l=l;renderModal();const b=$('#modal [data-act=calInca]');if(b)b.focus();},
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
  const tip=modal.tip||'activ',toate=calCitesc(),m={type:'calPlus',zi:modal.zi,tip,l:toate},c=campuri(f),pline=toate.map((v,i)=>({v,i})).filter(x=>!calGoala(x.v));
  for(const {v,i} of pline.length?pline:[{v:toate[0],i:0}]){
    const e=calLipsa(tip,v);if(!e)continue;
    const cas=$$('.cas',f)[i],gol=$$('input[required]',cas).find(x=>!x.value.trim())||$(/Până/.test(e)?'[name=pana]':'[name=data]',cas);cas.scrollIntoView({block:'nearest'});gol.focus();
    throw new Error(toate.length>1?`${calNumeC(tip)} ${i+1}: ${e}`:cuMare(e));
  }
  const lista=pline.map(({v})=>Object.assign({},v,{titlu:v.titlu.trim(),pana:v.pana===v.data?'':v.pana||''},v.cine===undefined?{}:{cine:v.cine.trim()}));
  const prima=lista.map(x=>x.data).sort()[0],date=lista.length>1?{lista}:lista[0];
  if(tip==='sed'){await api('addMeeting',date);modal=null;calLaZi(prima);return done(lista.length>1?`Toate cele ${lista.length} ședințe sunt în calendar`:'Ședință adăugată');}
  const noi=lista.map(v=>({id:'tmp'+(++NR_CAL),tip,titlu:v.titlu,cine:v.cine||'',data:v.data,pana:v.pana,ora:v.ora||'',loc:v.loc||'',creatDe:me().nume,poateEdita:false})),ids=new Set(noi.map(x=>x.id));
  modal=null;calLaZi(prima);
  peLoc({muta(){if(!noi.some(x=>calById(x.id)))D.calendar=(D.calendar||[]).concat(noi);},inapoi(){D.calendar=(D.calendar||[]).filter(y=>!ids.has(y.id));},
    trimite:al=>api('addCal',Object.assign({tip},date),al),gata(){toast(lista.length>1?`Toate ${lista.length} sunt în calendar`:'E în calendar');},esec:msg=>redeschide(m,c,msg)});
 },
 async calMod(f){
  const v=calVerif(vals(f)),id=modal.id,o=calById(id);if(!o)return;const snap=Object.assign({},o),c=campuri(f);
  modal={type:'calItem',id};calLaZi(v.data);
  peLoc({muta(){const y=calById(id);if(y)Object.assign(y,{ora:'',loc:''},v);},inapoi(){const y=calById(id);if(y)Object.assign(y,snap);},
    trimite:al=>api('updateCal',Object.assign({id},v),al),gata(){toast('Salvat');},esec:msg=>redeschide({type:'calItem',id,edit:true},c,msg)});
 },
 async dataPost(f){const v=vals(f);puneDataPost(modal.id,v.data,v.ora);},
});
