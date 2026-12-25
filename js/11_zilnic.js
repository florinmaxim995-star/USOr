// 11_zilnic.js — votul obligatoriu pe tot ecranul, rezumatul zilnic din clopoțel, numărătoarea până la evenimente
// și setul de task-uri predefinite (panoul VPI).

(function(){const s=document.createElement('style');s.textContent=`
#votlock{position:fixed;inset:0;z-index:80;background:var(--bg);overflow:auto;padding:22px 14px 40px}
#votlock .in{max-width:720px;margin:0 auto}
#votlock h1{font-size:20px;margin:0 0 6px}
body.blocat{overflow:hidden}
.nr{display:flex;gap:16px;align-items:center;padding:12px 0;border-bottom:1px solid var(--bd-soft);cursor:pointer}
.nr b.z{min-width:52px;text-align:center;font-size:30px;line-height:1.1;color:var(--gold2)}
.set-r{border:1px solid var(--bd-soft);border-radius:var(--r2);padding:10px 12px;margin-bottom:8px}
.set-r .bife{margin:8px 0 0}
.set-r .two{margin:0}
.set-r label.f{margin:0}`;document.head.appendChild(s);})();

/* ---------- votul obligatoriu ---------- */
const oraAcum=()=>Number(new Date().toLocaleString('en-GB',{timeZone:'Europe/Bucharest',hour:'2-digit',hour12:false}).slice(0,2))%24;
// Voturi nedate după termen (24 de ore la neurgent și urgent, durata aleasă la „Alege varianta”)
const voturiObligatorii=()=>!D||D.impersonating?[]:D.tasks.filter(t=>t.status==='La vot'&&t.lipsa&&t.lipsa.includes(me().email)&&t.votPana&&t.votPana<=Date.now()&&!myVote(t.id)).sort((a,b)=>a.votPana-b.votPana);

let LOCK_KEY='',LOCK_X=false;
function blocheaza(fortat){
  let el=$('#votlock');const l=voturiObligatorii(),t=l[0];
  if(!t){if(el)el.remove();LOCK_KEY='';LOCK_X=false;document.body.classList.remove('blocat');starePagina();return;}
  const key=[t.id,(versCur(t)||{}).n,(t.det||{}).runda,(t.det||{}).faza,l.length].join('|');
  if(el&&key===LOCK_KEY&&!fortat)return; // nu ștergem ce scrie omul
  if(key!==LOCK_KEY)LOCK_X=false;
  LOCK_KEY=key;
  if(!el){el=document.createElement('div');el.id='votlock';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.insertBefore(el,$('#toasts'));}
  document.body.classList.add('blocat');starePagina();
  const v=t.tip==='Vot_Varianta';
  const media=v?'':t.tip==='Vot_Clip'?clipTask(t):mediaCarouselHtml(t,false,true);
  el.innerHTML=`<div class="in"><h1>${ic('vote')} Votează ca să continui</h1><p class="muted" style="margin:0 0 14px">${l.length===1?'Un material așteaptă':l.length+' materiale așteaptă'} votul tău de peste termen. Durează un minut, apoi te întorci la ce făceai.</p>
  <div class="card"><h2 style="margin:0 0 4px;font-size:16px">${esc(t.titlu)}</h2><div class="muted small" style="margin-bottom:10px">${esc(TIP_LABEL[t.tip]||t.tip)} · ${esc(evName(t.idEv))} · propus de ${esc(t.respNume||t.autorCerere||'echipă')} ${eticheteVot(t)}</div>
  ${v?`${t.copy?`<p style="white-space:pre-wrap">${esc(t.copy)}</p>`:''}${varianteHtml(t)}`
    :`<div style="max-width:420px;margin:0 auto">${media}</div>${t.copy?`<p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(t.copy)}</p>`:''}
    <div class="vc-actions"><button class="vc-btn nope" data-act="lockNope" aria-label="Nu e bine">${ic('x')}</button><button class="vc-btn like" data-act="lockLike" data-id="${esc(t.id)}" aria-label="Bine">${ic('heart')}</button></div>
    ${LOCK_X?`<div class="vc-reject" data-scope="lockx">${field('Motiv','<select name="categorie">'+opts(catsFor(t))+'</select>')}${field('Ce trebuie schimbat? (min. 15 caractere, 3 cuvinte)','<textarea name="obs"></textarea>')}<button class="btn" data-act="lockTrimite" data-id="${esc(t.id)}">Trimite ${ic('x')}</button></div>`:''}`}</div>
  <p style="text-align:center;margin-top:18px">${probPoate()?'<button class="btn ghost sm" data-act="openProblema">Nu merge ceva</button> ':''}<button class="btn ghost sm" data-act="logout">Ieșire din cont</button></p></div>`;
}
// Redesenează pagina, fereastra și ecranul de vot
const redeseneaza=()=>{renderApp();if(modal)renderModal();blocheaza(true);};
setInterval(()=>{if(D)blocheaza();},20000);

Object.assign(ACTIONS,{
 lockLike(el){return trimiteVot(taskById(el.dataset.id),'Bine');},
 lockNope(){LOCK_X=true;blocheaza(true);const o=$('#votlock textarea');if(o)o.focus();},
 lockTrimite(el){return run(el,async()=>{const v=vals(el.closest('[data-scope]')),o=(v.obs||'').trim();
   if(o.length<15||o.split(/\s+/).length<3)throw new Error('Scrie un motiv mai detaliat (minim 15 caractere, 3 cuvinte).');
   await trimiteVot(taskById(el.dataset.id),'Nu e bine',v.categorie,o);});},
});

/* ---------- rezumatul zilnic și numărătoarea ---------- */
const eEveniment=t=>!!evById(t.idEv);
// Task-urile create automat la eveniment nu apar una câte una în clopoțel
const eAutomat=t=>eEveniment(t)&&(t.obligatoriu||!!(t.det&&t.det.zile!==undefined));
const eAlMeu=t=>t.respEmail===me().email||(t.membri||[]).some(m=>m.email===me().email)||(!t.respEmail&&normTight(me().functie)===normTight(t.respFunctie));
const eDinDept=t=>!!normTight(me().dept)&&normTight(me().dept)===normTight(t.dept);
const deschise=()=>dinListe().filter(t=>!CLOSED.includes(t.status)&&t.status!=='Propunere'&&(D.canSeeAll||eAlMeu(t)||eDinDept(t)));
const zilePana=d=>Math.round((Date.parse(d)-Date.parse(D.todayStr))/864e5);
const textZile=n=>n===0?'este azi':n===1?'mai este o zi':n>1?`mai sunt ${n} ${n%100>=20||n%100===0&&n>0?'de ':''}zile`:n===-1?'a fost ieri':`a fost acum ${-n} ${-n%100>=20?'de ':''}zile`;
const cateTask=n=>n===0?'niciun task deschis':n===1?'un task deschis':`${n} ${n%100>=20||n%100===0?'de ':''}task-uri deschise`;
const evActive=()=>D.events.filter(e=>e.status!=='Arhivat'&&e.data).sort((a,b)=>a.data.localeCompare(b.data));

const rezKey=()=>'uso_rez_'+me().email;
const rezumatNou=()=>oraAcum()>=8&&localStorage.getItem(rezKey())!==D.todayStr&&(deschise().length>0||evActive().length>0);

// Ordinea: task-urile din afara evenimentelor, apoi fiecare eveniment activ
function rezumatHtml(){
  if(oraAcum()<8)return'';
  const t=deschise(),gen=t.filter(x=>!eEveniment(x)).sort(byDead),ale=gen.filter(eAlMeu),rest=gen.filter(x=>!eAlMeu(x));
  const rand=x=>`<div class="nrow" data-act="openTask" data-id="${esc(x.id)}"><div><b>${esc(x.titlu)}</b>${eAlMeu(x)?'':`<div class="muted small">${esc(x.respNume||'Nealocat')} · ${esc(x.dept)}</div>`}</div><small class="${isOverdue(x)?'dl late':''}">${x.deadData?fmtD(x.deadData):badge(x.status)}</small></div>`;
  const peDept={};rest.forEach(x=>{peDept[x.dept]=(peDept[x.dept]||0)+1;});
  const altele=!rest.length?'':D.canSeeAll?`<p class="small" style="margin:8px 0"><b>Celelalte departamente:</b> ${Object.keys(peDept).sort().map(d=>esc(d)+' '+peDept[d]).join(' · ')}</p>`
    :`<p class="small" style="margin:8px 0 4px"><b>Departamentul tău</b></p>${rest.slice(0,10).map(rand).join('')}`;
  const ev=evActive();
  if(!gen.length&&!ev.length)return'';
  return `<h3 style="margin-top:0">${ic('sun')} Rezumatul zilei, ${fmtD(D.todayStr)}</h3>
  <p class="small" style="margin:0 0 6px"><b>Task-uri obișnuite:</b> ${cateTask(ale.length)} la tine${rest.length?`, ${rest.length} la ceilalți`:''}</p>${ale.slice(0,8).map(rand).join('')}${ale.length>8?`<p class="muted small">… și încă ${ale.length-8}</p>`:''}${altele}
  ${ev.map(e=>`<div class="nrow" data-act="openEvent" data-id="${esc(e.id)}"><div><b>${ic('calendar-days')} ${esc(e.nume)}</b><div class="muted small">${cateTask(t.filter(x=>x.idEv===e.id).length)}${D.limitat?' la tine':''}</div></div><small>${textZile(zilePana(e.data))}</small></div>`).join('')}`;
}
// Pe Acasă: evenimentele care vin, cu numărătoarea, apoi promo, postările, ședințele și activitățile
function urmeazaHtml(){
  const ev=evActive().filter(e=>e.data>=D.todayStr),alt=calItems().filter(x=>['promo','post','sed','activ'].includes(x.k)&&x.zi>=D.todayStr&&!x.anul).sort((a,b)=>(a.zi+a.ora).localeCompare(b.zi+b.ora)).slice(0,3);
  return `<section class="sec"><div class="hd"><h2>Urmează</h2></div>${ev.length?`<div class="nr-l">${ev.slice(0,4).map(e=>{const n=zilePana(e.data),p=evProgress(e).p;
    return `<div class="nr" data-act="openEvent" data-id="${esc(e.id)}"><b class="z">${n===0?'Azi':n}</b><div class="grow"><div class="ttl">${esc(e.nume)}</div><div class="muted small">${n===0?'este ziua':n===1?'zi rămasă':(n%100>=20||n%100===0?'de ':'')+'zile rămase'} · ${fmtD(e.data).slice(0,5)}${salaEv(e)?' · '+esc(e.sala.nume):''}</div><div class="bar" role="img" aria-label="${p}% din task-urile obligatorii sunt gata"><i style="width:${p}%"></i></div></div></div>`;}).join('')}</div>`:''}
  ${alt.map(x=>`<div class="urm" data-act="${calAct(x)}" data-id="${esc(x.id)}"><span>${fmtD(x.zi).slice(0,5)}${x.ora?' '+esc(x.ora):''}</span><b>${esc(x.t)}</b></div>`).join('')}
  ${!ev.length&&!alt.length?'<p class="muted small">Nimic planificat.</p>':''}<button class="btn ghost sm" data-act="nav" data-v="cal">Deschide calendarul</button></section>`;
}

/* ---------- panoul VPI: task-urile predefinite ---------- */
MODALS.setTaskuri=m=>{
  if(!m.set)m.set=(D.setTaskuri||[]).map(x=>({...x}));
  const depts=[...new Set([...(D.depts||[]),'Secretariat',...m.set.map(x=>x.dept)])];
  return `<button class="btn ghost sm" data-act="openAdmin" style="margin-bottom:10px">${ic('arrow-left')} Panou admin</button><h1>Task-uri la evenimente</h1>
  <p class="muted small">Ce se creează automat la un eveniment nou. Zilele sunt față de data evenimentului: −10 înseamnă cu 10 zile înainte, 2 înseamnă la 2 zile după. Evenimentele deja create nu se schimbă.</p>
  <form data-form="setTaskuri">${m.set.map((x,i)=>{const b=(n,l,on,dis)=>`<label class="citem"><input type="checkbox" name="${n}${i}" ${on?'checked':''} ${dis?'disabled':''}><span>${l}</span></label>`;
    return `<div class="set-r">${x.tip?`<b>${esc(x.titlu)}</b> <span class="muted small">${esc(x.dept)}</span>`:`<div class="two">${field('Titlu',`<input name="t${i}" maxlength="100" required value="${esc(x.titlu)}">`)}${field('Departament','<select name="d'+i+'">'+opts(depts,x.dept)+'</select>')}</div>`}
    <div class="bife" style="align-items:center"><label class="citem"><span>Zile</span><input type="number" name="z${i}" min="-120" max="${x.tip?0:60}" step="1" required value="${esc(x.zile)}" style="width:82px"></label>
    ${x.intl&&x.tip?'<span class="tag">doar la internaționale</span>':b('m','mic',x.mic||x.fix,x.fix)+b('r','mare',x.mare||x.fix,x.fix)+(x.tip?'':b('n','internațional',x.intl))}${x.tip?(x.oblig?'<span class="tag">obligatoriu</span>':''):b('o','obligatoriu',x.oblig)+(x.cere?'<span class="tag">intră în raport</span>':'')+`<button type="button" class="btn ghost sm" data-act="scoateSet" data-i="${i}">${ic('x')} Scoate</button>`}</div></div>`;}).join('')}
  <button type="button" class="btn ghost sm" data-act="adaugaSet">+ Task nou în set</button>
  <div class="row" style="margin-top:14px"><button class="btn">Salvează setul</button><button type="button" class="btn ghost" data-act="setImplicit">Revino la setul inițial</button></div></form>`;
};
function setDinForm(){
  const v=vals($('[data-form=setTaskuri]'));
  return modal.set.map((x,i)=>{const o={...x,zile:v['z'+i]===''?'':Number(v['z'+i])};
    if(!x.tip){o.titlu=v['t'+i];o.dept=v['d'+i];o.oblig=!!v['o'+i];o.intl=!!v['n'+i];}
    if(!x.fix&&!(x.intl&&x.tip)){o.mic=!!v['m'+i];o.mare=!!v['r'+i];}return o;});
}
Object.assign(ACTIONS,{
 openSet(){openModal({type:'setTaskuri'});},
 adaugaSet(){modal.set=setDinForm().concat({dept:(D.depts||['HR'])[0],titlu:'',zile:-7,mare:true});renderModal();},
 scoateSet(el){modal.set=setDinForm();modal.set.splice(Number(el.dataset.i),1);renderModal();},
 setImplicit(el){if(!confirm('Revii la setul inițial? Schimbările tale din set se pierd.'))return;return run(el,async()=>{await api('adminSetTaskuri',{implicit:true});if(modal)modal.set=null;await done('Setul inițial a revenit');});},
});
FORMS.setTaskuri=async()=>{const set=setDinForm();
  const gol=set.find(x=>!x.tip&&!x.intl&&!x.mic&&!x.mare);if(gol)throw new Error('„'+(gol.titlu||'Task nou')+'”: bifează mic, mare sau internațional.');
  await api('adminSetTaskuri',{set});if(modal)modal.set=null;await done('Set salvat');};
