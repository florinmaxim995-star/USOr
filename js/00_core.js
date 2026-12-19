// 00_core.js — stare globală, helperi, API, randare generală (router de view-uri, modal). Aici sunt declarate ACTIONS/VIEWS/FORMS (populate din celelalte fișiere). ÎNCARCĂ-SE PRIMUL.

'use strict';

const API='https://script.google.com/macros/s/AKfycbzkFqqI1Hr7TKTNw5bQhuzlIIv9_IEsTr76NWbARof8SkwD3dL2uECIh86oTLrJYjhQ/exec';

const LOGO_ICON='data:image/png;base64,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', LOGO_WIDE='data:image/png;base64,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';

const CLOSED=['Arhivat','Aprobat','Finalizat','Respins'];

const VOTABLE=['Grafica_PR','Sidequest_PR','Edu_Descriere','Intl_Validare','Pres_Descriere','Vot_Formular','Vot_Text','Vot_Clip','Vot_Varianta'];

const TIP_LABEL={Proiecte_Principal:'Prezentare Proiecte',Edu_Descriere:'Validare descriere',Grafica_PR:'Grafică PR',HR_Formular:'Formular HR',HR_Nr_Voluntari:'Nr. voluntari',Promo_Planificare:'Planificare promo',Promo_Executie:'Execuție promo',FR_Principal:'Sponsori FR',Intl_Validare:'Validare intl.',Intl_Traducere:'Traducere',Pres_Descriere:'Validare Președinte',Sidequest_PR:'Sidequest',Vot_Formular:'Formular la vot',Vot_Text:'Text la vot',Vot_Clip:'Clip',Vot_Varianta:'Alege varianta',General:'General'};

const STATUS_CLS={'De făcut':'s-todo','În lucru':'s-prog','La vot':'s-vote','Modificări':'s-mod','Aprobat':'s-ok','Finalizat':'s-ok','Respins':'s-bad','Arhivat':'s-arch','Cerere nouă':'s-new','Anulat':'s-bad'};

// Nu se închid din bifă: cer date completate în task
const CER_DATE=['HR_Formular','HR_Nr_Voluntari','Promo_Planificare','Promo_Executie','Intl_Traducere'];

const $=(s,r=document)=>r.querySelector(s);

const $$=(s,r=document)=>[...r.querySelectorAll(s)];

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function nameTag(full){
  full=String(full||'').trim();
  if(!full)return '';
  const sp=full.indexOf(' ');
  if(sp===-1)return `<span class="ntag">${esc(full)}</span>`;
  return `${esc(full.slice(0,sp))} <span class="ntag">${esc(full.slice(sp+1))}</span>`;
}

const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();

const normTight=s=>norm(s).replace(/[^a-z0-9]/g,'');

const safeUrl=u=>/^https?:\/\//i.test(u||'')?esc(u):'#';

const fmtD=d=>d?String(d).split('-').reverse().join('.'):'—';

const app=$('#app');


let token=localStorage.getItem('uso_token')||'';

let D=null, view=localStorage.getItem('uso_view')||'dash', modal=null;

let F={q:'',status:'',dept:'',ev:'',mine:false,scope:'',functie:''}, showArch=false, TM=localStorage.getItem('uso_tm')||(window.innerWidth<700?'list':'board'), EVB=localStorage.getItem('uso_evb')||'board', MORE_OPEN=false, EXPANDED_EVS=new Set(), VC_REJECT_OPEN=false;

const serverMin=v=>{const a=String(D.apiVersion||'0').split('.').map(Number),b=v.split('.').map(Number);for(let i=0;i<3;i++)if((a[i]||0)!==b[i])return (a[i]||0)>b[i];return true;};

// Task-urile unui eveniment arhivat nu mai vin automat în D.tasks (au fost mutate în Arhiva_Task-uri,
// pe server, ca aplicația să rămână rapidă pe termen lung — vezi getArchivedTasks). ARCH_TASKS e cache-ul
// local (doar în memorie) cu ce s-a cerut explicit de la server până acum: fie tot istoricul vizibil
// (bifa „arată arhivate”), fie task-urile unui singur eveniment arhivat (la deschiderea lui „Detalii”).
let ARCH_TASKS=null, ARCH_VOTES=null;
function mergeArchTasks(newTasks){
  const map={};
  (ARCH_TASKS||[]).forEach(t=>map[t.id]=t);
  (newTasks||[]).forEach(t=>map[t.id]=t);
  ARCH_TASKS=Object.values(map);
}
// Voturile n-au un id unic propriu în obiectul din frontend — le identificăm după (idTask+email+data),
// suficient de unic ca să nu dubleze aceeași intrare la o nouă cerere care se suprapune cu una veche.
function mergeArchVotes(newVotes){
  const map={};
  (ARCH_VOTES||[]).forEach(v=>map[v.idTask+'|'+v.email+'|'+v.data]=v);
  (newVotes||[]).forEach(v=>map[v.idTask+'|'+v.email+'|'+v.data]=v);
  ARCH_VOTES=Object.values(map);
}
// Voturile unui task, inclusiv cele arhivate (dacă au fost deja cerute) — pentru „Runde vechi” pe
// pagina unui task arhivat, unde D.votes singur nu mai are nimic (au fost mutate în Arhiva_Voturi).
function votesForTask(id){
  const base=D.votes.filter(v=>v.idTask===id);
  return ARCH_VOTES?base.concat(ARCH_VOTES.filter(v=>v.idTask===id)):base;
}
// Folosit DOAR de listele globale (board/listă/pe funcții) — respectă bifa „arată arhivate”.
function tasksWithArchived(){return showArch&&ARCH_TASKS?D.tasks.concat(ARCH_TASKS):D.tasks;}
// Folosit la nivel de eveniment (card, progres, pagina de detalii) — independent de bifa globală: dacă
// istoricul evenimentului a fost deja cerut (la deschiderea lui), se vede, indiferent de „arată arhivate”.
function tasksForEvent(idEv){
  const base=D.tasks.filter(t=>t.idEv===idEv);
  return ARCH_TASKS?base.concat(ARCH_TASKS.filter(t=>t.idEv===idEv)):base;
}
let ARCH_LOADING=false;
// payload: {} pentru tot istoricul vizibil (bifa „arată arhivate”), sau {idEv} pentru un singur eveniment
// (la deschiderea unui eveniment arhivat). Adaugă la cache (nu înlocuiește), ca cele două cazuri să coexiste.
async function loadArchivedTasks(payload){
  if(ARCH_LOADING||!serverMin('6.5.0'))return; // serverele mai vechi nu au istoricul separat
  ARCH_LOADING=true;
  try{
    const r=await api('getArchivedTasks',payload||{});
    mergeArchTasks(r.tasks||[]);
    mergeArchVotes(r.votes||[]);
    renderApp(); if(modal)renderModal();
  }catch(e){
    toast(e.message||'Nu am putut încărca istoricul arhivat.','err');
  }finally{
    ARCH_LOADING=false;
  }
}

let L={functions:[],unclaimed:[],claiming:false,functie:localStorage.getItem('uso_fn')||'',mode:'otp',sent:false,masked:'',err:''};

/* ---------- API ---------- */
// Multe acțiuni de scriere vin acum cu datele proaspete atașate direct în răspuns (j.data),
// ca să nu mai fie nevoie de un al doilea request către server doar ca să reîncărcăm totul
// (fiecare request Apps Script are un cost fix de latență — de-l dubla la fiecare salvare se simțea).
// _dataFresh ține minte dacă ultimul api() a adus deja D la zi, ca done() să nu mai ceară un refresh în plus.

let _dataFresh=false;

async function api(action,payload){
  _dataFresh=false;
  if(D&&D.impersonating&&!['getData','getArchivedTasks','markOpened','logout'].includes(action))throw new Error('Ești în „Vezi ca”, unde poți doar să te uiți. Revino la contul tău sau intră direct în contul acela.');
  const res=await fetch(API,{method:'POST',redirect:'follow',body:JSON.stringify(Object.assign({action,token},payload||{}))});
  let j; try{j=await res.json();}catch(e){throw new Error('Răspuns invalid de la server.');}
  if(j.authError){localLogout();throw new Error(j.error||'Sesiune expirată.');}
  if(j.votObligatoriu)setTimeout(()=>refresh(true),0);
  if(!j.ok){const e=new Error(j.error||'Eroare necunoscută.');e.extra=j;throw e;}
  if(j.aviz)toast(j.aviz,'err');
  if(j.revot)toast('Materialul s-a schimbat: votul a repornit de la zero');
  if(j.data){D=j.data;_dataFresh=true;salveazaCache();renderApp();if(modal)renderModal();}
  return j;
}

// Ultimele date primite rămân pe dispozitiv: la deschidere site-ul le arată imediat și le actualizează în fundal.
// Nu se păstrează în „Vezi ca”; se șterg la ieșirea din cont.
const CACHE_KEY='uso_cache';
function salveazaCache(){
  try{if(!D||D.impersonating||!token){localStorage.removeItem(CACHE_KEY);return;}
    const s=JSON.stringify({k:token.slice(-16),D});if(s.length<2500000)localStorage.setItem(CACHE_KEY,s);}catch(e){}
}
function dinCache(){
  try{const c=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');
    if(c&&c.D&&c.k===token.slice(-16)){D=c.D;D._dinCache=true;renderApp();return true;}}catch(e){}
  return false;
}

function toast(msg,type){const t=document.createElement('div');t.className='toast'+(type==='err'?' err':'');t.textContent=msg;$('#toasts').append(t);setTimeout(()=>t.remove(),type==='err'?6000:3000);}

async function run(btn,fn){if(btn)btn.disabled=true;try{await fn();}catch(e){toast(e.message||'Eroare','err');}finally{if(btn&&btn.isConnected)btn.disabled=false;}}

function vals(root){const o={};$$('[name]',root).forEach(i=>{if(i.type==='radio'){if(i.checked)o[i.name]=i.value;}else if(i.type==='checkbox')o[i.name]=i.checked;else if(i.type!=='file')o[i.name]=i.value;});return o;}

/* ---------- helpers domeniu ---------- */

const me=()=>D.user;

const isMgr=()=>D.canManage;

const canEditTask=t=>t.tip!=='Vot_Varianta'&&(isMgr()||(t.membri||[]).some(m=>m.email===me().email)||t.respEmail===me().email||(!t.respEmail&&normTight(me().functie)===normTight(t.respFunctie))||(!!normTight(me().dept)&&normTight(me().dept)===normTight(t.dept))||(t.tip==='Sidequest_PR'&&D.isPrMgr));

const canProiecte=()=>isMgr()||normTight(me().dept).includes('proiecte');

const canFr=()=>isMgr()||normTight(me().dept)==='fr';

const canVote=()=>me().poateVota||isMgr();

// Serverul decide ce poate vota fiecare (potVota); cardurile care ar fi refuzate nu intră în coadă
const canVoteOn=t=>VOTABLE.includes(t.tip)&&['La vot','Modificări'].includes(t.status)&&(t.potVota===undefined?canVote():t.potVota);

const evById=id=>D.events.find(e=>e.id===id);

const taskById=id=>D.tasks.find(t=>t.id===id)||(ARCH_TASKS&&ARCH_TASKS.find(t=>t.id===id));
// Modifică local un task (optimist, fără round-trip) și re-randează instant; întoarce o copie „înainte" pt revert la eroare

function patchTask(id,mutator){
  const t=taskById(id); if(!t) return null;
  const snap=JSON.parse(JSON.stringify(t));
  mutator(t);
  renderApp(); if(modal&&modal.type==='task'&&modal.id===id) renderModal();
  return snap;
}
// Trimite schimbarea pe server în fundal; la eroare, revino la starea dinainte (rollback) și arată mesajul

async function bgSync(apiCall,onFail){
  try{ const r=await apiCall(); if(r&&r.ok===false) throw new Error(r.error||'Eroare'); if(r&&r.autoClosed) refresh(true); return r; }
  catch(e){ onFail&&onFail(); renderApp(); if(modal&&modal.type==='task')renderModal(); toast(e.message||'Eroare','err'); }
}

const evName=id=>id==='SIDEQUEST'?'Postări Sidequest':id==='GENERAL'?'Activitate generală':(evById(id)?evById(id).nume:id);

const isOverdue=t=>!t.asteapta&&!CLOSED.includes(t.status)&&t.deadData&&t.deadData<D.todayStr;

const byDead=(a,b)=>(a.deadData||'9999').localeCompare(b.deadData||'9999')||(a.deadOra||'').localeCompare(b.deadOra||'');

const badge=s=>`<span class="badge ${STATUS_CLS[s]||''}">${esc(s)}</span>`;

const isActiveVote=v=>!String(v.decizie).startsWith('[');

const myVote=id=>{const t=taskById(id);if(t&&t.tip==='Vot_Varianta')return t.alegerea;return D.votes.find(v=>v.idTask===id&&isActiveVote(v)&&String(v.email).toLowerCase()===me().email);};

const field=(l,inner,cls)=>`<label class="f ${cls||''}"><span>${l}</span>${inner}</label>`;

const opts=(arr,sel)=>arr.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return `<option value="${esc(v)}"${v===sel?' selected':''}>${esc(l)}</option>`;}).join('');

const userOpts=sel=>`<option value="">— Nealocat —</option>`+D.allUsers.map(u=>`<option value="${esc(u.email)}"${u.email===sel?' selected':''}>${esc(u.functie)} — ${esc(u.nume)}</option>`).join('');

const linkA=(u,l)=>u?`<a href="${safeUrl(u)}" target="_blank" rel="noopener noreferrer">${esc(l||u)}</a>`:'';

/* ---------- LOGIN ---------- */

async function refresh(silent){
  try{const r=await api('getData');if(!_dataFresh){D=r;salveazaCache();}renderApp();renderModal();}
  catch(e){if(!silent)toast(e.message,'err');}
}

/* ---------- RENDER APP ---------- */

const TABS=[['dash','Acasă'],['events','Evenimente'],['tasks','Task-uri'],['votes','Voturi'],['team','Echipă']];

const TAB_ICONS={dash:'🏠',events:'📅',tasks:'✅',votes:'🗳️',team:'👥'};

function renderApp(){
  if(!D)return;
  if(view==='sq')view='tasks';
  const cnt={votes:D.kpi.inVote+(D.signerSlot==='VPI'?D.kpi.pendingProposals||0:0)};
  app.innerHTML=`${D.impersonating?`<div class="imperbar">👁 Vezi ca <b>${esc(me().nume)}</b> (${esc(me().functie)}) — doar vizualizare <button class="btn sm ghost" data-act="stopImpersonate">Revino la contul tău</button></div>`:''}
  ${(D.claims||[]).length?`<div class="imperbar">🔑 ${D.claims.length===1?'O cerere de acces așteaptă':D.claims.length+' cereri de acces așteaptă'} aprobarea ta <button class="btn sm ghost" data-act="openClaims">Vezi</button></div>`:''}
  <header class="top"><img src="${LOGO_WIDE}" alt="USO"><div class="who"><b>${nameTag(me().nume)}</b><small>${esc(me().functie)}${me().dept?' · '+esc(me().dept):''}</small></div>
  <button class="btn ghost sm bell pin" data-act="openNotif" title="Notificări">🔔${unread()?`<b class="bdg">${unread()}</b>`:''}</button>${D.canAdminUsers?'<button class="btn ghost sm pin" data-act="openAdmin" title="Panou admin">⚙️</button>':''}
  <button class="btn ghost sm moreBtn" data-act="toggleMore" title="Meniu">⋯</button>
  <div class="hact${MORE_OPEN?' show':''}"><button class="btn ghost sm" data-act="refresh" title="Reîncarcă">⟳<span class="lbl"> Reîncarcă</span></button>${D.canImpersonate&&!D.impersonating?'<button class="btn ghost sm" data-act="openImpersonate" title="Vezi ca altă funcție">👁 Vezi ca</button>':''}<button class="btn ghost sm" data-act="openAccount">Cont</button><button class="btn ghost sm" data-act="logout">Ieșire</button></div></header>
  <nav class="toptabs">${TABS.map(([k,l])=>`<button class="${view===k?'on':''}" data-act="nav" data-v="${k}">${l}${cnt[k]?`<span class="cnt">${cnt[k]}</span>`:''}</button>`).join('')}</nav>
  <nav class="botnav">${TABS.map(([k,l])=>`<button class="${view===k?'on':''}" data-act="nav" data-v="${k}"><span class="ic">${TAB_ICONS[k]}</span>${l}${cnt[k]?`<span class="cnt">${cnt[k]}</span>`:''}</button>`).join('')}</nav>
  <main id="view">${VIEWS[view]()}</main><div class="foot"><span class="dot"></span>${D._dinCache?'Se actualizează…':'Sincronizat '+esc(D.serverTime)} · API v${esc(D.apiVersion)}</div>`;
  blocheaza();
}

function taskRow(t,showEv){
  const completable=canEditTask(t)&&!CLOSED.includes(t.status)&&!VOTABLE.includes(t.tip)&&!CER_DATE.includes(t.tip)&&t.status!=='Propunere';
  return `<div class="trow" data-act="openTask" data-id="${esc(t.id)}">${completable?`<input type="checkbox" class="rowdone" data-act="quickDone" data-id="${esc(t.id)}" title="Bifează ca finalizat">`:'<span class="rowdone-sp"></span>'}<div class="tmain"><div class="ttl">${esc(t.titlu)}</div>
  <div class="tmeta">${t.asteapta?`<span>⏳ așteaptă ${esc(t.asteapta)}</span>`:''}${showEv===false?'':`<span>${esc(evName(t.idEv))}</span>`}<span>${esc(t.dept)}</span><span>${t.respNume?esc(t.respNume):'<i>Nealocat</i>'}</span><span class="tag">${esc(TIP_LABEL[t.tip]||t.tip)}</span>${t.alocatLa&&t.respEmail?`<span>⏱ primit ${ago(t.alocatLa)}</span>`:''}</div></div>
  <div class="tside">${badge(t.status)}<span class="dl ${isOverdue(t)?'late':''}">${t.deadData?fmtD(t.deadData)+(t.deadOra?' '+esc(t.deadOra):''):'fără termen'}</span></div></div>`;
}

const list=(arr,showEv)=>arr.length?arr.map(t=>taskRow(t,showEv)).join(''):'<div class="empty">Nimic de afișat.</div>';


let DASH_EDIT=false;

let GAL_IDX={};

const VIEWS={};

const ago=ms=>{if(!ms)return '';const m=Math.floor((Date.now()-ms)/60000);if(m<1)return 'acum';if(m<60)return 'acum '+m+' min';const h=Math.floor(m/60);if(h<24)return 'acum '+h+(h===1?' oră':' ore');const d=Math.floor(h/24);return 'acum '+d+(d===1?' zi':' zile');};

const seenKey=()=>'uso_seen_'+me().email;

const myNew=()=>D.tasks.filter(t=>!eAutomat(t)&&t.respEmail===me().email&&t.alocatLa&&!CLOSED.includes(t.status));

// „dd.MM.yyyy HH:mm” (ora României) → ms, la sfârșitul minutului
const roMs=s=>{const m=String(s||'').match(/^(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d)/);if(!m)return 0;
  const u=Date.UTC(+m[3],m[2]-1,+m[1],+m[4],+m[5]),p=new Date(u).toLocaleString('sv-SE',{timeZone:'Europe/Bucharest'});
  return u-(Date.parse(p.replace(' ','T')+'Z')-u)+59000;};
// Mesaje și cereri de modificare care mă privesc: task-urile mele sau discuțiile în care am scris
const myFeedback=()=>{
  const eu=me().email,scris=new Set(D.chat.filter(c=>c.email===eu).map(c=>c.idTask));
  const al=t=>t&&!CLOSED.includes(t.status)&&(t.respEmail===eu||(t.membri||[]).some(m=>m.email===eu));
  return [...D.chat.filter(c=>c.email!==eu&&(scris.has(c.idTask)||al(taskById(c.idTask)))).map(c=>({id:c.idTask,la:roMs(c.data),cine:c.autor,text:c.mesaj})),
    ...D.votes.filter(v=>v.obs&&isActiveVote(v)&&v.email!==eu&&al(taskById(v.idTask))).map(v=>({id:v.idTask,la:roMs(v.data),cine:v.votant,text:(v.decizie==='Nu e bine'?'cere modificări: ':'')+v.categorie+': '+v.obs}))]
    .filter(x=>taskById(x.id)).sort((a,b)=>b.la-a.la).slice(0,20);
};

const unread=()=>{const s=Number(localStorage.getItem(seenKey())||0);return myNew().filter(t=>t.alocatLa>s).length+myFeedback().filter(x=>x.la>s).length+(rezumatNou()?1:0)+voturiObligatorii().length;};

const hsh=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};

const rot=id=>((hsh(id)%7)-3)*0.6;

const pcls=s=>'c'+(1+hsh(s)%4);

function closeModalAnimated(){
  const m=$('.mdl');
  if(!m){modal=null;renderModal();return;}
  m.classList.add('closing');
  setTimeout(()=>{modal=null;renderModal();},150);
}

function renderModal(){
  const el=$('#modal');
  if(!modal){el.classList.add('hide');el.innerHTML='';return;}
  let h='';
  try{
    if(modal.type==='task'){const t=taskById(modal.id);if(!t){modal=null;return renderModal();}h=mTask(t);}
    else if(modal.type==='event'){const e=evById(modal.id);if(!e){modal=null;return renderModal();}h=mEvent(e);}
    else if(modal.type==='postare')h=mPostare();
    else if(modal.type==='propune')h=mPropune();
    else if(modal.type==='compare'){const t=taskById(modal.id);if(!t){modal=null;return renderModal();}h=mCompare(t);}
    else if(modal.type==='editEvent'){const e=evById(modal.id);if(!e){modal=null;return renderModal();}h=mEditEvent(e);}
    else if(modal.type==='newEvent')h=mNewEvent();
    else if(modal.type==='newTask')h=mNewTask(modal.ev);
    else if(modal.type==='notif')h=notifModal();
    else if(modal.type==='account')h=mAccount();
    else if(modal.type==='impersonate')h=mImpersonate();
    else if(modal.type==='admin')h=mAdmin();
    else if(modal.type==='claims')h=mClaims();
    else if(MODALS[modal.type]){h=MODALS[modal.type](modal);if(h==null){modal=null;return renderModal();}}
  }catch(err){console.error(err);h='<p class="err">Eroare la afișare.</p>';}
  const sc=el.scrollTop;
  el.innerHTML=`<div class="mdl"><button class="x" data-act="closeModal">×</button>${h}</div>`;
  el.classList.remove('hide');el.scrollTop=sc;
  const ch=$('.chat',el);if(ch)ch.scrollTop=ch.scrollHeight;
}

function openModal(m){modal=m;renderModal();$('#modal').scrollTop=0;}

function resolveWho(q){
  q=norm(q);if(!q)return {u:null,n:0};
  const ex=D.allUsers.filter(u=>norm(u.nume+' — '+u.functie)===q||norm(u.functie)===q||norm(u.nume)===q);
  if(ex.length===1)return {u:ex[0],n:1};
  const m=D.allUsers.filter(u=>norm(u.nume).includes(q)||norm(u.functie).includes(q)||norm(u.email.split('@')[0]).includes(q));
  return {u:m.length===1?m[0]:null,n:m.length,list:m};
}

function notifModal(){
  const s=Number(localStorage.getItem(seenKey())||0);
  const rows=myNew().sort((a,b)=>b.alocatLa-a.alocatLa);
  const fb=myFeedback();
  const vot=votePending(),rez=rezumatHtml();
  return `<h1>Notificări</h1>${vot.length?`<h3 style="margin-top:0">Votează</h3>${vot.map(x=>`<div class="nrow ${x.votPana&&x.votPana<Date.now()?'new':''}" data-act="openTask" data-id="${esc(x.id)}"><div><b>Votează: ${esc(x.titlu)}</b><div class="muted small">${esc(TIP_LABEL[x.tip]||x.tip)} ${eticheteVot(x)}</div></div><small>${votPanaHtml(x)}</small></div>`).join('')}`:''}${rez}${fb.length?`<h3>Mesaje și feedback</h3>${fb.map(x=>`<div class="nrow ${x.la>s?'new':''}" data-act="openTask" data-id="${esc(x.id)}"><div><b>${esc(taskById(x.id).titlu)}</b><div class="small">${esc(x.cine)}: ${esc(x.text)}</div></div><small>${ago(x.la-59000)}</small></div>`).join('')}<h3>Task-uri</h3>`:''}<p class="muted small">Task-urile primite de ${esc(me().functie)}, cele mai noi primele. Cele create automat la evenimente apar în rezumatul zilei.</p>
  ${rows.length?rows.map(x=>`<div class="nrow ${x.alocatLa>s?'new':''}" data-act="openTask" data-id="${esc(x.id)}"><div><b>${esc(x.titlu)}</b><div class="muted small">${esc(evName(x.idEv))} · ${badge(x.status)}</div></div><small>⏱ primit ${ago(x.alocatLa)}</small></div>`).join(''):'<div class="empty">Nu ai task-uri noi.</div>'}
`;
}


const curTask=()=>taskById(modal.id);

const done=async msg=>{if(msg)toast(msg);if(_dataFresh){renderApp();if(modal)renderModal();}else{await refresh();}};

const ACTIONS={};

const FORMS={};

const MODALS={}; // ferestre adăugate de alte fișiere: MODALS[tip](modal) întoarce HTML-ul sau null

/* ---------- evenimente globale ---------- */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(el&&el.tagName!=='INPUT'){const fn=ACTIONS[el.dataset.act];if(fn){const r=fn(el);if(r&&r.catch)r.catch(()=>{});}return;}
  if(MORE_OPEN&&!e.target.closest('.hact')){MORE_OPEN=false;renderApp();}
  if(e.target.id==='modal'){closeModalAnimated();}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.act==='toggleArch'){ACTIONS.toggleArch(t);return;}
  if(t.id==='fsel'){L.functie=t.value;L.sent=false;L.claiming=false;drawLogin();return;}
  if(t.name==='decizie'){const b=$('#rejbox');if(b)b.classList.toggle('hide',t.value!=='Nu e bine');return;}
  if(t.id==='fst'||t.id==='fdp'||t.id==='fev'||t.id==='fmine'){F.status=$('#fst').value;F.dept=$('#fdp').value;F.ev=$('#fev').value;F.mine=$('#fmine').checked;$('#tl').innerHTML=tasksList();}
  if(t.dataset&&t.dataset.act==='toggleCl'){ACTIONS.toggleCl(t);return;}
  if(t.dataset&&t.dataset.act==='quickDone'){ACTIONS.quickDone(t);return;}
  if(t.id==='ntSablon'){applyTemplate(t.value);return;}
  if(t.id==='ntGrafica'){const on=t.checked;const h=$('#ntGraficaHint'),cw=$('#ntChecklistWrap'),ew=$('#ntEtWrap');if(h)h.classList.toggle('hide',!on);if(cw)cw.classList.toggle('hide',on);if(ew)ew.classList.toggle('hide',on);return;}
  if(t.id==='teImgFile'&&t.files&&t.files[0]){uploadTaskImageFile(t.files[0]);t.value='';return;}
  if(t.id==='galImgFile'&&t.files&&t.files[0]){uploadGalleryImageFile(t.files[0]);t.value='';return;}
});

document.addEventListener('input',e=>{if(e.target.id==='who'){const h=$('#whoh');const q=e.target.value;if(!q){h.textContent='Alege o persoană sau o funcție — o completez pe cealaltă. Lasă gol = nealocat.';return;}const r=resolveWho(q);h.innerHTML=r.u?'✔ <b>'+esc(r.u.functie)+'</b> — '+esc(r.u.nume)+(r.u.dept?' · '+esc(r.u.dept):''):(r.n>1?r.n+' potriviri: '+r.list.slice(0,4).map(u=>esc(u.functie)).join(', ')+'…':'Nicio potrivire încă.');}
if(e.target.id==='fq'){F.q=e.target.value;$('#tl').innerHTML=tasksList();}});
document.addEventListener('submit',e=>{
  const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();
  const fn=FORMS[f.dataset.form];if(fn)run(f.querySelector('button:not([type=button])'),()=>fn(f));
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal){closeModalAnimated();}});


/* ---------- drag & drop (Kanban) — pe bază de pointer, funcționează cu degetul oriunde pe ecran (dreapta/jos) ---------- */

let kbDrag=null;


/* ---------- timp real (polling) ---------- */
setInterval(()=>{
  if(!token||!D||modal||document.hidden||DICT)return;
  const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
  refresh(true);
},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token&&D&&!modal)refresh(true);});


/* ---------- swipe stil Tinder pe cardul de vot curent ---------- */
let vcDrag=null;
document.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.votecard');
  if(!card||e.target.closest('a,button,iframe,video,.vc-tap,.vc-dots'))return;
  vcDrag={card,x0:e.clientX,y0:e.clientY,dx:0};
  card.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
  if(!vcDrag)return;
  const dx=e.clientX-vcDrag.x0,dy=e.clientY-vcDrag.y0;vcDrag.dx=dx;
  vcDrag.card.style.transform=`translate(${dx}px,${dy*0.15}px) rotate(${dx/18}deg)`;
  const like=vcDrag.card.querySelector('.vc-stamp.like'),nope=vcDrag.card.querySelector('.vc-stamp.nope');
  if(like)like.style.opacity=Math.max(0,Math.min(1,dx/90));
  if(nope)nope.style.opacity=Math.max(0,Math.min(1,-dx/90));
});
document.addEventListener('pointercancel',()=>{if(vcDrag){vcDrag.card.style.transform='';$$('.vc-stamp',vcDrag.card).forEach(x=>x.style.opacity=0);vcDrag=null;}});
document.addEventListener('pointerup',()=>{
  if(!vcDrag)return;
  const{card,dx}=vcDrag;vcDrag=null;
  card.style.transition='transform .32s cubic-bezier(.34,1.56,.64,1)';
  if(dx>120){card.style.transform='translate(700px,-60px) rotate(28deg)';setTimeout(()=>ACTIONS.voteLike(),180);}
  else if(dx<-120){card.style.transform='translate(0,0) rotate(0)';ACTIONS.voteNope();}
  else{card.style.transform='translate(0,0) rotate(0)';}
  setTimeout(()=>{if(card&&card.style)card.style.transition='';},260);
});

/* ---------- drag liber pentru post-it-urile de pe Panou (doar când e activat modul „Mută”) ---------- */

let dpDrag=null;
document.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.dpost.editing');
  if(!card)return;
  const grid=card.closest('#dpgrid'); if(!grid)return;
  const gr=grid.getBoundingClientRect();
  dpDrag={card,functie:card.dataset.functie,offX:e.clientX-gr.left-parseFloat(card.style.left||0),offY:e.clientY-gr.top-parseFloat(card.style.top||0),gr};
  card.classList.add('dragging');card.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
  if(!dpDrag)return;
  const x=e.clientX-dpDrag.gr.left-dpDrag.offX, y=e.clientY-dpDrag.gr.top-dpDrag.offY;
  dpDrag.card.style.left=x+'px';dpDrag.card.style.top=y+'px';
});
document.addEventListener('pointerup',()=>{
  if(!dpDrag)return;
  const {card,functie}=dpDrag;dpDrag=null;card.classList.remove('dragging');
  const p=dashPos();p[functie]={x:Math.round(parseFloat(card.style.left)),y:Math.round(parseFloat(card.style.top))};saveDashPos(p);
});

Object.assign(ACTIONS, {
 nav(el){view=el.dataset.v;MORE_OPEN=false;localStorage.setItem('uso_view',view);renderApp();},
 toggleMore(){MORE_OPEN=!MORE_OPEN;renderApp();},
 refresh(el){MORE_OPEN=false;return run(el,()=>refresh());},
 openNotif(){MORE_OPEN=false;openModal({type:'notif'});localStorage.setItem(seenKey(),String(Date.now()));if(oraAcum()>=8)localStorage.setItem(rezKey(),D.todayStr);renderApp();},
 closeModal(){closeModalAnimated();},
});
