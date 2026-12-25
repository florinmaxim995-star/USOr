// 00_core.js — stare globală, helperi, API, randare generală (router de view-uri, modal). Aici sunt declarate ACTIONS/VIEWS/FORMS (populate din celelalte fișiere). ÎNCARCĂ-SE PRIMUL.

'use strict';

const API='https://script.google.com/macros/s/AKfycbzkFqqI1Hr7TKTNw5bQhuzlIIv9_IEsTr76NWbARof8SkwD3dL2uECIh86oTLrJYjhQ/exec';

const LOGO_ICON='img/logo.png', LOGO_WIDE='img/logo-lat.png', LOGO_WIDE_NEGRU='img/logo-lat-negru.png';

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

/* ---------- ultima eroare, pentru „Nu merge ceva” (23_probleme.js) ---------- */
// Rămâne în fila asta, fără adrese de email, și se uită după o jumătate de oră
function noteazaEroare(e){
  const t=String(e&&e.message||e||'').replace(/\S+@\S+/g,'(email)').trim().slice(0,200);
  if(t)try{sessionStorage.setItem('uso_eroare',JSON.stringify({t,la:Date.now()}));}catch(x){}
}
function ultimaEroare(){try{const e=JSON.parse(sessionStorage.getItem('uso_eroare')||'null');return e&&Date.now()-e.la<30*60000?e.t:'';}catch(x){return '';}}
addEventListener('error',e=>{if(e.message)noteazaEroare(e.message+(e.lineno?' ('+String(e.filename||'').split('/').pop().split('?')[0]+':'+e.lineno+')':''));});
addEventListener('unhandledrejection',e=>noteazaEroare(e.reason));

/* ---------- preferințele contului ---------- */
// Serverul le ține pe cont (7.2); copia locală le aplică imediat, înainte să vină datele. În „Intră ca” se folosesc ale persoanei respective.
const PREF={tema:['intunecat','luminos','auto'],mod:['simplu','detaliat'],meteo:['da','nu'],gata:['ascuns','arata']};
const prefLocal=k=>k==='meteo'?(localStorage.getItem('uso_meteo_off')==='1'?'nu':'da'):localStorage.getItem('uso_'+k);
function scriePrefLocal(k,v){if(k==='meteo'){v==='nu'?localStorage.setItem('uso_meteo_off','1'):localStorage.removeItem('uso_meteo_off');}else localStorage.setItem('uso_'+k,v);}
function pref(k){const v=D&&D.impersonating?(D.prefs||{})[k]:prefLocal(k);return PREF[k].includes(v)?v:PREF[k][0];}
const simplu=()=>pref('mod')==='simplu';
const PREF_DRUM={}; // schimbări încă neconfirmate: un răspuns mai vechi al serverului nu le întoarce
let PREF_URCAT='', PREF_SEMN='';
function prefDinDate(){
  if(D.prefs&&!D.impersonating){
    const strain=localStorage.getItem('uso_pref_strain')==='1',sus={};
    Object.keys(PREF).forEach(k=>{
      const v=PREF_DRUM[k]||D.prefs[k];
      if(v){if(v!==prefLocal(k))scriePrefLocal(k,v);}
      else if(k==='mod')localStorage.removeItem('uso_mod');  // nealese pe cont: pornește pe Simplu (8.4)
      else if(strain)scriePrefLocal(k,PREF[k][0]);         // rămase de la contul dinainte
      else if(pref(k)!==PREF[k][0])sus[k]=pref(k);          // alese înainte să existe pe cont
    });
    localStorage.removeItem('uso_pref_strain');
    if(Object.keys(sus).length&&PREF_URCAT!==me().email&&!D._dinCache){PREF_URCAT=me().email;urcaPref(sus);}
  }
  aplicaPref();
}
function aplicaPref(){
  const s=Object.keys(PREF).map(pref).join();if(s===PREF_SEMN)return;PREF_SEMN=s;
  document.body.classList.toggle('simplu',simplu());aplicaTema();MEF='-';meteoAnim(meteoEfect(METEO&&METEO.acum));
}
function urcaPref(p){
  if(!serverMin('7.2.0'))return;
  Object.assign(PREF_DRUM,p);
  return api('setPrefs',{prefs:p}).then(r=>{if(D&&!D.impersonating)D.prefs=r.prefs;}).catch(e=>toast(e.message,'err')).finally(()=>Object.keys(p).forEach(k=>{if(PREF_DRUM[k]===p[k])delete PREF_DRUM[k];}));
}
function setPref(k,v){
  if(D&&D.impersonating){toast('Vezi setările altcuiva. Revino la contul tău ca să le schimbi pe ale tale.','err');renderModal();return;}
  scriePrefLocal(k,v);if(D&&D.prefs)D.prefs[k]=v;const p=D?urcaPref({[k]:v}):0;
  aplicaPref();renderApp();if(modal)renderModal();return p;
}


let token=localStorage.getItem('uso_token')||'';

let D=null, view=localStorage.getItem('uso_view')||'dash', modal=null;
// Scurtăturile aplicației instalate deschid direct o pagină: ?v=tasks
{const v=new URLSearchParams(location.search).get('v');if(['dash','events','cal','tasks','votes','team'].includes(v)){view=v;history.replaceState(null,'',location.pathname);}}

let F={q:'',status:'',dept:'',ev:'',mine:localStorage.getItem('uso_ale')!=='toate',scope:'',functie:''}, FILTRE=false, showArch=false, TM=localStorage.getItem('uso_tm8')||'list', EVB=localStorage.getItem('uso_evb8')||'list', VC_REJECT_OPEN=false;

const serverMin=v=>{const a=String(D.apiVersion||'0').split('.').map(Number),b=v.split('.').map(Number);for(let i=0;i<3;i++)if((a[i]||0)!==b[i])return (a[i]||0)>b[i];return true;};

// Task-urile unui eveniment arhivat nu mai vin automat în D.tasks (au fost mutate în Arhiva_Task-uri,
// pe server, ca aplicația să rămână rapidă pe termen lung — vezi getArchivedTasks). ARCH_TASKS e cache-ul
// local (doar în memorie) cu ce s-a cerut explicit de la server până acum: fie tot istoricul vizibil
// (bifa „arată arhivate”), fie task-urile unui singur eveniment arhivat (la deschiderea lui „Detalii”).
let ARCH_TASKS=null, ARCH_VOTES=null, ARCH_CHAT=[], ARCH_EV={}, ARCH_CONT='';
// Evenimentele vechi vin scurtate; dacă au fost deja cerute, rămân complete. La alt cont se golește tot istoricul.
function cuVechi(d){
  if(ARCH_CONT!==token){ARCH_CONT=token;ARCH_TASKS=null;ARCH_VOTES=null;ARCH_CHAT=[];ARCH_EV={};showArch=false;}
  (d.events||[]).forEach((e,i)=>{if(e.vechi&&ARCH_EV[e.id])d.events[i]=ARCH_EV[e.id];});return d;
}
// Un eveniment reactivat vine din nou cu datele curente: copia din istoric nu se mai arată
const dinArhiva=()=>{const am=new Set(D.tasks.map(t=>t.id));return (ARCH_TASKS||[]).filter(t=>!am.has(t.id));};
function chatTask(id){const l=D.chat.filter(c=>c.idTask===id),am=new Set(l.map(c=>c.row));return ARCH_CHAT.filter(c=>c.idTask===id&&!am.has(c.row)).concat(l);}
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
  return ARCH_VOTES&&!base.length?ARCH_VOTES.filter(v=>v.idTask===id):base;
}
// Folosit DOAR de listele globale (board/listă/pe funcții) — respectă bifa „arată arhivate”.
function tasksWithArchived(){return showArch&&ARCH_TASKS?dinListe().concat(dinArhiva().filter(t=>!t.altuia)):dinListe();}
// Contul care vede doar task-urile lui primește și materialele altora aflate la vot (`altuia`): ele stau doar la Voturi
const dinListe=()=>D.limitat?D.tasks.filter(t=>!t.altuia):D.tasks;
const areHarta=()=>serverMin('7.3.0')&&!D.limitat;
// Folosit la nivel de eveniment (card, progres, pagina de detalii) — independent de bifa globală: dacă
// istoricul evenimentului a fost deja cerut (la deschiderea lui), se vede, indiferent de „arată arhivate”.
function tasksForEvent(idEv){
  const base=dinListe().filter(t=>t.idEv===idEv);
  return ARCH_TASKS?base.concat(dinArhiva().filter(t=>t.idEv===idEv&&!t.altuia)):base;
}
let ARCH_LOADING=false;
// payload: {} pentru tot istoricul vizibil (bifa „arată arhivate”), sau {idEv} pentru un singur eveniment
// (la deschiderea unui eveniment arhivat). Adaugă la cache (nu înlocuiește), ca cele două cazuri să coexiste.
async function loadArchivedTasks(payload){
  if(ARCH_LOADING||!serverMin('6.5.0'))return; // serverele mai vechi nu au istoricul separat
  ARCH_LOADING=true;if(modal&&modal.type==='event')renderModal();
  try{
    const cont=token,r=await api('getArchivedTasks',payload||{});if(cont!==token||!D)return;
    (r.events||[]).forEach(e=>ARCH_EV[e.id]=e);cuVechi(D);
    {const am=new Set((r.chat||[]).map(c=>c.row));ARCH_CHAT=ARCH_CHAT.filter(c=>!am.has(c.row)).concat(r.chat||[]);}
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

let _dataFresh=false,OCUPAT_MS=1200;
const OCUPAT_REIA=4;

// Un răspuns care nu mai vine (telefon adormit, semnal pierdut) nu are voie să țină pe loc restul salvărilor
let API_MS=45000,LENT_MS=2500;
const CITIRI=['getData','getArchivedTasks','markOpened','getHarta','getRaport','semnal'];
let CERERI=0,CERERE_LA=0; // o versiune nouă nu reîncarcă pagina peste o cerere (vezi 13_aplicatie.js)
async function cereServer(body,scrie){
  const c=new AbortController();let ceas;
  const limita=new Promise((ok,no)=>{ceas=setTimeout(()=>{c.abort();const e=new Error('Serverul nu a răspuns la timp. '+(scrie?'Verifică dacă s-a salvat înainte să încerci din nou.':'Încearcă din nou.'));e.tarziu=true;no(e);},API_MS+body.length/20);});
  const cere=async()=>{
    let res;try{res=await fetch(API,{method:'POST',redirect:'follow',body,signal:c.signal,keepalive:document.hidden&&body.length<60000});}
    catch(e){throw new Error('Nu am putut ajunge la server. Verifică internetul și încearcă din nou.');}
    try{return await res.json();}catch(e){throw new Error('Răspuns invalid de la server.');}
  };
  CERERI++;try{return await Promise.race([limita,cere()]);}finally{clearTimeout(ceas);CERERI--;CERERE_LA=Date.now();}
}
// O salvare care durează se vede, ca omul să știe că apăsarea a mers
let IN_SALVARE=0;
function arataSalvarea(n){
  IN_SALVARE+=n;let e=$('#salvare');
  if(IN_SALVARE>0&&!e){e=document.createElement('div');e.id='salvare';e.setAttribute('role','status');e.textContent='Se salvează…';document.body.append(e);}
  else if(IN_SALVARE<=0&&e)e.remove();
}

// al = schimbarea din fundal căreia îi aparține cererea (vezi peLoc)
async function api(action,payload,al){
  _dataFresh=false;
  if(D&&D.impersonating&&!['getData','getArchivedTasks','markOpened','logout','getHarta','getRaport',...(serverMin('7.3.0')?['voteTask','alegeVarianta','completeTask','setInfo']:[])].includes(action))throw new Error(serverMin('7.3.0')?'Ești în contul altcuiva: de aici poți doar să votezi și să bifezi task-uri. Pentru restul, revino la contul tău.':'Aici poți doar să te uiți. Revino la contul tău ca să schimbi ceva.');
  // O mutare care încă se poate anula pleacă înaintea oricărei alte salvări
  if(ASTEPT&&!['getData','getArchivedTasks','markOpened','setPrefs','setLocatie','partajeaza','getHarta','semnal'].includes(action)){await ASTEPT.trimite();_dataFresh=false;}
  if(action==='logout'||action==='impersonate')await coadaGoala();
  const body=JSON.stringify(Object.assign({action,token},payload||{})),cont=token,scrie=!!token&&!!D&&!CITIRI.includes(action)&&!['setLocatie','logout'].includes(action);let j,lent=false;
  const ceasLent=scrie?setTimeout(()=>{lent=true;arataSalvarea(1);},LENT_MS):0;
  try{
  for(let i=0;;i++){
  j=await cereServer(body,scrie);
  // Mai mulți salvează deodată: serverul nu a scris nimic, deci cererea se poate repeta. Pauza diferă de la om la om.
  if(j.ok||i>=OCUPAT_REIA||cont!==token||!(j.ocupat||/^Serverul este ocupat/.test(j.error||'')))break;
  await new Promise(r=>setTimeout(r,OCUPAT_MS*(1+Math.random()*2)));}
  }catch(e){if(e.tarziu&&scrie&&!al)setTimeout(()=>refresh(true),0);throw e;} // vedem ce a apucat să se salveze
  finally{clearTimeout(ceasLent);if(lent)arataSalvarea(-1);}
  if(j.authError){localLogout();throw new Error(j.error||'Sesiune expirată.');}
  if(j.votObligatoriu)setTimeout(()=>refresh(true),0);
  if(!j.ok){const e=new Error(j.error||'Eroare necunoscută.');e.extra=j;throw e;}
  if(j.aviz)toast(j.aviz,'err');
  if(j.push)toast(j.push.dimineata?`Anunțul pe telefon pleacă la ${j.push.dimineata}:00`:`Anunț trimis pe telefon: ${j.push.n} din ${j.push.din}`);
  if(j.revot)toast('Materialul s-a schimbat: votul a repornit de la zero');
  if(j.data){D=cuVechi(j.data);D._primit=Date.now();if(ASTEPT)ASTEPT.reaplica();_dataFresh=true;salveazaCache();IN_DRUM.forEach(f=>{if(f!==al)f();});if(al)desenFundal();else{renderApp();if(modal)renderModal();}}
  return j;
}

// Ultimele date primite rămân pe dispozitiv: la deschidere site-ul le arată imediat și le actualizează în fundal.
// Nu se păstrează în „Intră ca”; se șterg la ieșirea din cont.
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

function toast(msg,type,act){
  if(type==='err'&&!(modal&&modal.type==='problema'))noteazaEroare(msg);
  const t=document.createElement('div');t.className='toast'+(type==='err'?' err':'');if(type==='err')t.setAttribute('role','alert');
  const s=document.createElement('span');s.textContent=msg;t.append(s);
  if(act){const b=document.createElement('button');b.type='button';b.textContent=act.label;b.onclick=()=>{t.remove();act.fn();};t.append(b);}
  $('#toasts').append(t);setTimeout(()=>t.remove(),act?act.ms:type==='err'?6000:3000);return t;
}

// Schimbarea se vede pe loc; pleacă spre server după câteva secunde, timp în care se poate anula
let UNDO_MS=5000, ASTEPT=null;
const IN_DRUM=new Set(); // schimbări trimise, dar neconfirmate: o actualizare pornită înainte nu le întoarce pe ecran
function cuAnulare(text,trimite,anuleaza,reaplica){
  if(!UNDO_MS)return trimite().then(r=>{if(r)toast(text);return r;});
  if(ASTEPT)ASTEPT.trimite();
  const a={reaplica,trimite(){clearTimeout(a.t);if(ASTEPT===a)ASTEPT=null;a.el.remove();if(!a.p){IN_DRUM.add(reaplica);a.p=trimite().finally(()=>IN_DRUM.delete(reaplica));}return a.p;}};
  a.el=toast(text,'',{label:'Anulează',ms:UNDO_MS+1000,fn(){if(a.p)return;clearTimeout(a.t);if(ASTEPT===a)ASTEPT=null;anuleaza();}});
  a.t=setTimeout(a.trimite,UNDO_MS);ASTEPT=a;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ASTEPT)ASTEPT.trimite();});
addEventListener('pagehide',()=>{if(ASTEPT)ASTEPT.trimite();});

/* ---------- salvare în fundal: schimbarea se vede pe loc, serverul o confirmă după aceea ---------- */
// muta() aplică schimbarea pe D și se poate repeta; inapoi() o scoate. Salvările pleacă pe rând, ca ultima să rămână ultima.
const LA_RAND=[];let LUCREAZA=0;
function peLoc(o){IN_DRUM.add(o.muta);o.muta();renderApp();renderModal();LA_RAND.push(o);urmatoarea();}
function urmatoarea(toate){while(LA_RAND.length&&(toate||!LUCREAZA)){LUCREAZA++;trimiteUna(LA_RAND.shift()).finally(()=>{LUCREAZA--;urmatoarea();});}}
async function trimiteUna(o){
  try{const r=await o.trimite(o.muta);IN_DRUM.delete(o.muta);if(!r.data)await refresh(true);if(o.gata)o.gata(r);}
  catch(e){IN_DRUM.delete(o.muta);const m=e.message||'Eroare';
    if(!token||!D){toast(m,'err');return;}
    o.inapoi();desenFundal();if(o.esec)o.esec(m);else toast(m,'err');await refresh(true);}
}
// Înainte de a schimba contul, tot ce e pe drum trebuie să ajungă cu contul care a făcut-o
async function coadaGoala(){while(LUCREAZA||LA_RAND.length)await new Promise(r=>setTimeout(r,30));}
document.addEventListener('visibilitychange',()=>{if(document.hidden)urmatoarea(true);});
addEventListener('pagehide',()=>urmatoarea(true));
// Scrie cineva acolo acum? Atunci un răspuns din fundal nu redesenează peste text.
const eText=e=>!!e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)&&!/^(checkbox|radio|button|file|hidden)$/.test(e.type);
const seScrie=rad=>(rad.contains(document.activeElement)&&eText(document.activeElement))||$$('input,textarea',rad).some(e=>e.id!=='fq'&&eText(e)&&e.value!==e.defaultValue);
function desenFundal(){
  if(seScrie(app)){const l=$('#tl');if(l&&!seScrie(l))l.innerHTML=tasksList();}else renderApp();
  if(modal&&!seScrie($('#modal')))renderModal();
}
// Ce era scris într-o fereastră, ca să poată fi pus la loc dacă serverul refuză
const campuri=rad=>$$('[name]',rad).filter(e=>e.type!=='file').map(e=>({n:e.name,i:$$('[name="'+e.name+'"]',rad).indexOf(e),v:e.value,c:e.checked}));
function puneCampuri(rad,l){
  l.forEach(x=>{const e=$$('[name="'+x.n+'"]',rad)[x.i];if(!e)return;
    if(e.type==='checkbox'||e.type==='radio'){if(e.checked!==x.c){e.checked=x.c;e.dispatchEvent(new Event('change',{bubbles:true}));}}
    else if(e.value!==x.v){e.value=x.v;const d=e.closest('details');if(d)d.open=true;if(e.id==='who')e.dispatchEvent(new Event('input',{bubbles:true}));}});
}
function redeschide(m,l,msg){
  const pune=()=>{modal=m;renderModal();puneCampuri($('#modal'),l);},aici=modal&&(modal.type===m.type&&modal.id===m.id||m.type==='newTask'&&modal.type==='event'&&modal.id===m.ev);
  if((!modal||aici)&&!seScrie($('#modal'))&&!seScrie(app)){pune();toast(msg,'err');}
  else toast(msg,'err',{label:'Vezi ce ai scris',ms:20000,fn:pune});
}

async function run(btn,fn){if(btn){btn.disabled=true;btn.setAttribute('aria-busy','true');}try{await fn();}catch(e){toast(e.message||'Eroare','err');}finally{if(btn&&btn.isConnected){btn.disabled=false;btn.removeAttribute('aria-busy');}}}

function vals(root){const o={};$$('[name]',root).forEach(i=>{if(i.type==='radio'){if(i.checked)o[i.name]=i.value;}else if(i.type==='checkbox')o[i.name]=i.checked;else if(i.type!=='file')o[i.name]=i.value;});return o;}

/* ---------- helpers domeniu ---------- */

const me=()=>D.user;

const isMgr=()=>D.canManage;

const canEditTask=t=>!t._nou&&!t.altuia&&t.tip!=='Vot_Varianta'&&((isMgr()&&!D.limitat)||(t.membri||[]).some(m=>m.email===me().email)||t.respEmail===me().email||(!t.respEmail&&normTight(me().functie)===normTight(t.respFunctie))||((!D.limitat||!t.respEmail&&t.status!=='Propunere')&&!!normTight(me().dept)&&normTight(me().dept)===normTight(t.dept))||(t.tip==='Sidequest_PR'&&D.isPrMgr));

const canProiecte=()=>isMgr()||normTight(me().dept).includes('proiecte');

const canFr=()=>isMgr()&&!D.limitat||normTight(me().dept)==='fr'; // ceilalți primesc doar numele sponsorilor confirmați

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
  try{ const r=await apiCall(); if(r&&r.ok===false) throw new Error(r.error||'Eroare'); if(r&&r.autoClosed) refresh(true); if(r&&r.puneSala&&!seScrie($('#modal'))&&taskById(r.puneSala))fereastraSala(taskById(r.puneSala)); if(r&&r.cereSala&&!seScrie($('#modal')))cereSala(r.cereSala); if(r&&r.cereInfo&&!seScrie($('#modal')))opresteScurt(r.cereInfo); return r; }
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

const userOpts=sel=>`<option value="">— Nealocat —</option>`+D.allUsers.map(u=>`<option value="${esc(u.email)}"${u.email===sel?' selected':''}>${u.liber?esc(cineU(u)):esc(u.functie)+' — '+esc(u.nume)}</option>`).join('');

const linkA=(u,l)=>u?`<a href="${safeUrl(u)}" target="_blank" rel="noopener noreferrer">${esc(l||u)}</a>`:'';

/* ---------- LOGIN ---------- */

async function refresh(silent){
  try{const r=await api('getData');if(!_dataFresh){D=cuVechi(r);D._primit=Date.now();IN_DRUM.forEach(f=>f());if(ASTEPT)ASTEPT.reaplica();salveazaCache();}if(silent)desenFundal();else{renderApp();renderModal();}}
  catch(e){if(!silent)toast(e.message,'err');}
}

/* ---------- RENDER APP ---------- */

const TABS=[['dash','Acasă'],['events','Evenimente'],['tasks','Task-uri'],['votes','Voturi'],['team','Echipă']];

// Pe telefon, jos: paginile de zi cu zi. Restul e la „Mai mult”.
const TAB_JOS=['dash','tasks','votes','cal'];
const TAB_ICONS={dash:ic('house'),events:ic('calendar-days'),tasks:ic('list-checks'),votes:ic('vote'),team:ic('users')};

// Elementul pe care era focusul se regăsește după redesenare, ca tastatura să nu piardă locul
const cheieFocus=rad=>{const a=document.activeElement;return a&&rad.contains(a)&&a.dataset&&a.dataset.act?'[data-act]'+Object.entries(a.dataset).map(([k,v])=>`[data-${k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}="${CSS.escape(v)}"]`).join(''):'';};
const puneFocus=(rad,cheie)=>{const e=cheie&&$(cheie,rad);if(e)e.focus({preventScroll:true});};
// Sub fereastră sau sub votul obligatoriu, restul paginii nu primește focus
function starePagina(){const l=$('#votlock'),lock=!!l,pr=lock&&!!modal&&modal.type==='problema';$('#app').toggleAttribute('inert',lock||!!modal);$('#modal').toggleAttribute('inert',lock&&!pr);$('#modal').classList.toggle('peste',pr);if(l)l.toggleAttribute('inert',pr);}

// Forma paginii, cât vin datele
const schelet=()=>`<div class="top"><div class="sk" style="width:104px;height:38px"></div><div class="sk" style="width:40px;height:40px;margin-left:auto"></div></div><main aria-busy="true" aria-label="Se încarcă"><div class="sk" style="width:55%;height:32px;margin:8px 0 24px"></div><div class="acasa"><div class="sk" style="min-height:280px"></div><div class="sk" style="min-height:200px"></div></div></main>`;

// Cât ții un post-it sau un card, pagina nu se redesenează sub el; schimbările apar când îi dai drumul
let AMANAT=false;
const inMiscare=()=>!!(dpDrag||vcDrag||kbDrag&&kbDrag.active||hartaInMiscare());
function deseneazaAmanat(){if(!AMANAT||inMiscare())return;AMANAT=false;renderApp();if(modal)renderModal();}

let ECRAN='';
function renderApp(){
  if(!D)return;
  if(inMiscare()){AMANAT=true;return;}
  prefDinDate();
  const foc=cheieFocus(app),tabla=$('.board',app),scr=tabla?tabla.scrollLeft:0,schimbat=ECRAN!==view;ECRAN=view;
  if(view==='sq')view='tasks';
  if(view==='harta'&&!areHarta())view='dash';
  const TB=TABS.filter(([k])=>(!simplu()||TAB_SIMPLU.includes(k))&&(k!=='harta'||areHarta()));
  const cnt={votes:D.kpi.inVote+(D.signerSlot==='VPI'?D.kpi.pendingProposals||0:0)};
  app.innerHTML=`${D.impersonating?`<div class="imperbar">${ic('eye')} <span>Ești în contul <b>${esc(me().functie)}</b>${me().liber?'':' ('+esc(me().nume)+')'}${serverMin('7.3.0')?' · poți vota și bifa task-uri':' · doar vizualizare'}</span><button class="btn sm ghost" data-act="stopImpersonate">Ieși</button></div>`:''}
  <div class="offline" role="status">${ic('wifi-off')} Fără internet. Vezi ultimele date; nu se poate salva nimic acum.</div><header class="top"><img src="${logoLat()}" alt="USO"><div class="who"><b>${nameTag(me().nume)}</b><small>${esc(me().functie)}${me().dept?' · '+esc(me().dept):''}</small></div>
  <button class="btn ghost sm bell pin" data-act="openNotif" title="Notificări" aria-label="Notificări">${ic('bell')}${unread()?`<b class="bdg">${unread()}</b>`:''}</button><button class="btn ghost sm pin" data-act="openGhid" title="Ghid USO" aria-label="Ghid USO">${ic('circle-help')}</button>${probPoate()?`<button class="btn ghost sm pin doar-calc" data-act="openProblema" title="Nu merge ceva" aria-label="Nu merge ceva">${ic('circle-alert')}</button>`:''}<button class="btn ghost sm moreBtn ${simplu()?'':'doar-calc'}" data-act="meniu" title="Meniu" aria-label="Meniu">${ic('ellipsis')}</button></header>
  <nav class="toptabs" aria-label="Pagini">${TB.map(([k,l])=>`<button class="${view===k?'on':''}" ${view===k?'aria-current="page"':''} data-act="nav" data-v="${k}">${l}${cnt[k]?`<span class="cnt">${cnt[k]}</span>`:''}</button>`).join('')}</nav>
  <nav class="botnav" aria-label="Pagini">${(simplu()?TB:TAB_JOS.map(k=>TABS.find(x=>x[0]===k))).filter(([k])=>k!=='harta').map(([k,l])=>`<button class="${view===k?'on':''}" ${view===k?'aria-current="page"':''} data-act="nav" data-v="${k}"><span class="ic">${TAB_ICONS[k]}</span>${l}${cnt[k]?`<span class="cnt">${cnt[k]}</span>`:''}</button>`).join('')}${probPoate()?`<button data-act="openProblema" aria-label="Nu merge ceva"><span class="ic">${ic('circle-alert')}</span>Nu merge</button>`:''}${simplu()?'':`<button class="${TAB_JOS.includes(view)?'':'on'}" data-act="meniu"><span class="ic">${ic('ellipsis')}</span>Mai mult</button>`}</nav>
  <main id="view" class="${schimbat?'intra':''}">${VIEWS[view]()}</main><div class="foot"><span class="dot"></span>${D._dinCache?'Se actualizează…':'Sincronizat '+esc(D.serverTime)} · API v${esc(D.apiVersion)}</div>`;
  const t2=$('.board',app);if(t2&&!schimbat)t2.scrollLeft=scr;
  if(view==='harta')hartaMonteaza();
  accesibil();puneFocus(app,foc);blocheaza();
}

function taskRow(t,showEv){
  const completable=canEditTask(t)&&!CLOSED.includes(t.status)&&!VOTABLE.includes(t.tip)&&!CER_DATE.includes(t.tip)&&!cereScurt(t)&&t.status!=='Propunere';
  if(simplu())return taskRowSimplu(t,completable);
  return `<div class="trow" data-act="openTask" data-id="${esc(t.id)}">${completable?`<input type="checkbox" class="rowdone" aria-label="Bifează ca finalizat" data-act="quickDone" data-id="${esc(t.id)}" title="Bifează ca finalizat">`:'<span class="rowdone-sp"></span>'}<div class="tmain"><div class="ttl">${esc(titluScurt(t))}</div>
  <div class="tmeta">${[t.asteapta?`<span>${ic('hourglass')} așteaptă ${esc(t.asteapta)}</span>`:'',showEv===false||!evById(t.idEv)?'':`<span>${esc(evName(t.idEv))}</span>`,t.respEmail===me().email?'':`<span>${t.respNume?esc(t.respNume):'Nealocat'}</span>`,mutareTag(t)].join('')}</div></div>
  <div class="tside">${t.deadData?`<span class="dl ${isOverdue(t)?'late':''}">${termenScurt(t)}</span>`:''}${statBtn(t,'stx '+(STATUS_CLS[t.status]||''))}</div>${potScurt(t)?scurtHtml(t):''}</div>`;
}

// Task-urile create automat au numele evenimentului la coadă; în listă el apare oricum dedesubt
const titluScurt=t=>{const e=evById(t.idEv),c=e?' — '+e.nume:'';return c&&t.titlu.endsWith(c)?t.titlu.slice(0,-c.length):t.titlu;};
// „azi”, „mâine”, „14 ian.”; anul doar când e altul
const termenScurt=t=>{const n=zilePana(t.deadData),o=t.deadOra&&n>=0?' '+esc(t.deadOra.slice(0,5)):'';return (n===0?'azi':n===1?'mâine':n===-1?'ieri':Number(t.deadData.slice(8))+' '+LUNI[Number(t.deadData.slice(5,7))-1].slice(0,3)+(t.deadData.slice(0,4)===D.todayStr.slice(0,4)?'':' '+t.deadData.slice(0,4)))+o;};
const list=(arr,showEv)=>arr.length?arr.map(t=>taskRow(t,showEv)).join(''):'<div class="empty">'+ic('check')+'Niciun task aici. Totul e la zi.</div>';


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
  if(D.impersonating)return[]; // mesajele omului rămân ale lui
  const eu=me().email,scris=new Set(D.chat.filter(c=>c.email===eu).map(c=>c.idTask));
  const al=t=>t&&!CLOSED.includes(t.status)&&(t.respEmail===eu||(t.membri||[]).some(m=>m.email===eu));
  return [...D.chat.filter(c=>c.email!==eu&&(scris.has(c.idTask)||al(taskById(c.idTask)))).map(c=>({id:c.idTask,la:roMs(c.data),cine:c.autor,text:c.mesaj})),
    ...D.votes.filter(v=>v.obs&&isActiveVote(v)&&v.email!==eu&&al(taskById(v.idTask))).map(v=>({id:v.idTask,la:roMs(v.data),cine:v.votant,text:(v.decizie==='Nu e bine'?'cere modificări: ':'')+v.categorie+': '+v.obs+(v.facutDe?' (motiv scris de administrator)':'')})),...inLoculMeu(),...mutariFeedback(),...rxNoi(),...salaNoi()]
    .filter(x=>taskById(x.id)).sort((a,b)=>b.la-a.la).slice(0,20);
};

const unread=()=>{const s=Number(localStorage.getItem(seenKey())||0);return myNew().filter(t=>t.alocatLa>s).length+myFeedback().filter(x=>x.la>s).length+(rezumatNou()?1:0)+voturiObligatorii().length+mutariNoi()+accesNoi()+probNoi();};

const hsh=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};

const rot=id=>((hsh(id)%7)-3)*0.35;

const pcls=s=>'c'+(1+hsh(s)%4);

function closeModalAnimated(){
  const m=$('.mdl'),care=modal;
  if(!m){modal=null;renderModal();return;}
  m.classList.add('closing');
  setTimeout(()=>{if(modal===care){modal=null;renderModal();}},100);
}

let FEREASTRA=null, FOC_INAPOI='';
function renderModal(){
  if(modal&&inMiscare()){AMANAT=true;return;}
  const el=$('#modal'),noua=modal&&!FEREASTRA,foc=noua?'':cheieFocus(el),inauntru=el.contains(document.activeElement);
  if(!modal){el.classList.add('hide');el.innerHTML='';if(FEREASTRA){FEREASTRA=null;starePagina();accesibil();puneFocus(app,FOC_INAPOI);}return;}
  if(noua)FOC_INAPOI=cheieFocus(app);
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
    else if(MODALS[modal.type]){h=MODALS[modal.type](modal);if(h==null){modal=null;return renderModal();}}
  }catch(err){console.error(err);noteazaEroare(err);h='<p class="err">Eroare la afișare.</p>';}
  const sc=el.scrollTop;
  el.innerHTML=`<div class="mdl ${noua?'deschide':''}" role="dialog" aria-modal="true" tabindex="-1"><button class="x" data-act="closeModal" aria-label="Închide">${ic('x')}</button>${h}</div>`;
  const tit=$('h1',el);if(tit)$('.mdl',el).setAttribute('aria-label',tit.textContent);
  el.classList.remove('hide');el.scrollTop=sc;FEREASTRA=modal;starePagina();
  accesibil();
  if(noua)$('.mdl',el).focus({preventScroll:true});else{puneFocus(el,foc);if(inauntru&&!el.contains(document.activeElement))$('.mdl',el).focus({preventScroll:true});}
  const ch=$('.chat',el);if(ch)ch.scrollTop=ch.scrollHeight;
}

function openModal(m){modal=m;renderModal();$('#modal').scrollTop=0;}

function resolveWho(q){
  q=norm(q);if(!q)return {u:null,n:0};
  const ex=D.allUsers.filter(u=>norm(cineU(u))===q||norm(u.functie)===q||norm(u.nume)===q);
  if(ex.length===1)return {u:ex[0],n:1};
  const m=D.allUsers.filter(u=>norm(u.nume).includes(q)||norm(u.functie).includes(q)||norm(u.email.split('@')[0]).includes(q));
  return {u:m.length===1?m[0]:null,n:m.length,list:m};
}

function notifModal(){
  const s=Number(localStorage.getItem(seenKey())||0);
  const rows=myNew().sort((a,b)=>b.alocatLa-a.alocatLa);
  const fb=myFeedback();
  const vot=votePending(),rez=rezumatHtml();
  return `<h1>Notificări</h1>${accesNotif()}${probNotif()}${pushPoate()&&pushOprit()?`<div class="nrow" data-act="openPush"><div><b>Notificările pe telefon sunt oprite aici</b><div class="muted small">Apasă ca să le pornești, pentru grafica de votat.</div></div>${ic('bell')}</div>`:''}${mutariNotif()}${vot.length?`<h3 style="margin-top:0">Votează</h3>${vot.map(x=>`<div class="nrow ${x.votPana&&x.votPana<Date.now()?'new':''}" data-act="openTask" data-id="${esc(x.id)}"><div><b>Votează: ${esc(x.titlu)}</b><div class="muted small">${esc(TIP_LABEL[x.tip]||x.tip)} ${eticheteVot(x)}</div></div><small>${votPanaHtml(x)}</small></div>`).join('')}`:''}${rez}${fb.length?`<h3>Mesaje și feedback</h3>${fb.map(x=>`<div class="nrow ${x.la>s?'new':''}" data-act="openTask" data-id="${esc(x.id)}"><div><b>${esc(taskById(x.id).titlu)}</b><div class="small">${esc(x.cine)}: ${esc(x.text)}</div></div><small>${ago(x.la-59000)}</small></div>`).join('')}<h3>Task-uri</h3>`:''}
  ${rows.length?rows.map(x=>`<div class="nrow ${x.alocatLa>s?'new':''}" data-act="openTask" data-id="${esc(x.id)}"><div><b>${esc(x.titlu)}</b><div class="muted small">${esc(evName(x.idEv))} · ${badge(x.status)}</div></div><small>${ic('clock')} primit ${ago(x.alocatLa)}</small></div>`).join(''):'<div class="empty">Nu ai task-uri noi.</div>'}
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
  if(e.target.id==='modal'){closeModalAnimated();}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.act==='toggleArch'){ACTIONS.toggleArch(t);return;}
  if(t.id==='fsel'){L.functie=t.value;L.sent=false;L.claiming=false;drawLogin();return;}
  if(t.name==='decizie'){const b=$('#rejbox');if(b)b.classList.toggle('hide',t.value!=='Nu e bine');return;}
  if(t.id==='fst'||t.id==='fdp'||t.id==='fev'){F.status=$('#fst').value;F.dept=$('#fdp').value;F.ev=$('#fev').value;$('#tl').innerHTML=tasksList();filtreNr();}
  if(t.dataset&&t.dataset.act==='toggleCl'){ACTIONS.toggleCl(t);return;}
  if(t.dataset&&t.dataset.act==='debifeaza'){ACTIONS.debifeaza(t);return;}
  if(t.dataset&&t.dataset.act==='quickDone'){ACTIONS.quickDone(t);return;}
  if(t.id==='ntSablon'){applyTemplate(t.value);return;}
  if(t.id==='ntGrafica'){const on=t.checked;const h=$('#ntGraficaHint'),cw=$('#ntChecklistWrap'),ew=$('#ntEtWrap');if(h)h.classList.toggle('hide',!on);if(cw)cw.classList.toggle('hide',on);if(ew)ew.classList.toggle('hide',on);return;}
  if(t.id==='teImgFile'&&t.files&&t.files[0]){uploadTaskImageFile(t.files[0]);t.value='';return;}
  if(t.id==='galImgFile'&&t.files&&t.files[0]){uploadGalleryImageFile(t.files[0]);t.value='';return;}
});

document.addEventListener('input',e=>{if(e.target.id==='who'){const h=$('#whoh');const q=e.target.value;if(!q){h.textContent='';return;}const r=resolveWho(q);h.innerHTML=r.u?''+ic('check')+' <b>'+esc(r.u.functie)+'</b> — '+esc(r.u.nume)+(r.u.dept?' · '+esc(r.u.dept):''):(r.n>1?r.n+' potriviri: '+r.list.slice(0,4).map(u=>esc(u.functie)).join(', ')+'…':'Nicio potrivire încă.');}
if(e.target.id==='fq'){F.q=e.target.value;$('#tl').innerHTML=tasksList();filtreNr();}});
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
  if(!inMiscare())refresh(true);
},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token&&D&&!modal)refresh(true);});


/* ---------- swipe stil Tinder pe cardul de vot curent ---------- */
let vcDrag=null;
// Dacă telefonul a înghițit ridicarea degetului (apel, notificare, schimbarea aplicației), tragerea rămasă în aer ar opri redesenarea paginii
function lasaMiscarile(){
  if(vcDrag){vcDrag.card.style.transform='';$$('.vc-stamp,.vc-val',vcDrag.card).forEach(x=>x.style.opacity=0);vcDrag=null;}
  dpGata(false);kbGata();deseneazaAmanat();
}
addEventListener('blur',lasaMiscarile);
document.addEventListener('visibilitychange',()=>{if(document.hidden)lasaMiscarile();});
document.addEventListener('pointerdown',e=>{if(e.isPrimary&&(vcDrag||dpDrag||kbDrag&&kbDrag.active))lasaMiscarile();},true);
document.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.votecard');
  if(!card||e.target.closest('a,button,iframe,video,.vc-tap,.vc-dots'))return;
  if(e.button||vcDrag)return;
  vcDrag={card,pid:e.pointerId,x0:e.clientX,y0:e.clientY,dx:0};
  card.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
  if(!vcDrag||e.pointerId!==vcDrag.pid)return;
  const dx=e.clientX-vcDrag.x0,dy=e.clientY-vcDrag.y0;vcDrag.dx=dx;
  vcDrag.card.style.transform=`translate(${dx}px,${dy*0.15}px) rotate(${dx/18}deg)`;
  const like=vcDrag.card.querySelector('.vc-stamp.like'),nope=vcDrag.card.querySelector('.vc-stamp.nope');
  if(like)like.style.opacity=Math.max(0,Math.min(1,dx/90));
  if(nope)nope.style.opacity=Math.max(0,Math.min(1,-dx/90));
  $$('.vc-val',vcDrag.card).forEach(v=>{v.style.opacity=Math.max(0,Math.min(1,(v.classList.contains('like')?dx:-dx)/160));});
});
document.addEventListener('pointercancel',()=>{if(vcDrag){vcDrag.card.style.transform='';$$('.vc-stamp,.vc-val',vcDrag.card).forEach(x=>x.style.opacity=0);vcDrag=null;deseneazaAmanat();}});
document.addEventListener('pointerup',e=>{
  if(!vcDrag||e.pointerId!==vcDrag.pid)return;
  const{card,dx}=vcDrag;vcDrag=null;
  if(dx>120){ACTIONS.voteLike();return;}
  card.style.transition='transform var(--t3) var(--spring)';$$('.vc-stamp,.vc-val',card).forEach(x=>x.style.opacity=0);
  if(dx<-120){card.style.transform='translate(0,0) rotate(0)';ACTIONS.voteNope();}
  else{card.style.transform='translate(0,0) rotate(0)';}
  setTimeout(()=>{if(card&&card.style)card.style.transition='';deseneazaAmanat();},330);
});

/* ---------- drag liber pentru post-it-urile de pe Panou (doar când e activat modul „Mută”) ---------- */

let dpDrag=null;
const DP_LAT=150;
document.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.dpost.editing'),grid=card&&card.closest('#dpgrid');
  if(!grid||e.button||dpDrag)return;
  const gr=grid.getBoundingClientRect(),l=parseFloat(card.style.left)||0,t=parseFloat(card.style.top)||0;
  dpDrag={card,grid,pid:e.pointerId,l,t,h:grid.style.minHeight,x:e.clientX,y:e.clientY,ox:e.clientX-gr.left-l,oy:e.clientY-gr.top-t};
  card.classList.add('dragging');try{card.setPointerCapture(e.pointerId);}catch(_){}
  dpDrag.raf=requestAnimationFrame(dpPas);
});
// Poziția se ia față de tabla de acum, deci derularea paginii nu o strică; post-it-ul nu iese din ecran
function dpPune(){
  const k=dpDrag,gr=k.grid.getBoundingClientRect(),x=Math.max(0,Math.min(gr.width-DP_LAT,k.x-gr.left-k.ox)),y=Math.max(0,Math.min(3000,k.y-gr.top-k.oy));
  k.card.style.left=x+'px';k.card.style.top=y+'px';
  if(y+190>gr.height)k.grid.style.minHeight=y+190+'px';
}
function dpPas(){if(!dpDrag)return;deruleaza(dpDrag.y,null);dpPune();dpDrag.raf=requestAnimationFrame(dpPas);}
function dpGata(pastreaza){
  const k=dpDrag;if(!k)return;if(pastreaza)dpPune();
  dpDrag=null;cancelAnimationFrame(k.raf);k.card.classList.remove('dragging');
  if(pastreaza){const p=dashPos();p[k.card.dataset.functie]={x:Math.round(parseFloat(k.card.style.left)),y:Math.round(parseFloat(k.card.style.top)),lat:Math.round(k.grid.clientWidth)};saveDashPos(p);}
  else{k.card.style.left=k.l+'px';k.card.style.top=k.t+'px';k.grid.style.minHeight=k.h;}
  deseneazaAmanat();
}
document.addEventListener('pointermove',e=>{if(dpDrag&&e.pointerId===dpDrag.pid){dpDrag.x=e.clientX;dpDrag.y=e.clientY;dpPune();}});
document.addEventListener('pointerup',e=>{if(dpDrag&&e.pointerId===dpDrag.pid){dpDrag.x=e.clientX;dpDrag.y=e.clientY;dpGata(true);}});
document.addEventListener('pointercancel',e=>{if(dpDrag&&e.pointerId===dpDrag.pid)dpGata(false);});

// Lângă marginea de sus sau de jos, pagina (sau fereastra deschisă) derulează singură
function deruleaza(y,fereastra){
  const p=y>innerHeight-70?10:y<70?-10:0;if(!p)return;
  if(fereastra)fereastra.scrollTop+=p;else window.scrollBy(0,p);
}
// Escape lasă post-it-ul unde era
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!(dpDrag||kbDrag&&kbDrag.active))return;
  e.stopPropagation();e.preventDefault();dpGata(false);kbGata();deseneazaAmanat();
},true);

Object.assign(ACTIONS, {
 nav(el){if(view!==el.dataset.v)scrollTo(0,0);view=el.dataset.v;localStorage.setItem('uso_view',view);if(modal){modal=null;renderModal();}renderApp();},
 meniu(){openModal({type:'meniu'});},
 refresh(el){if(modal){modal=null;renderModal();}return run(el,async()=>{await refresh();toast('Datele sunt la zi');});},
 openNotif(){openModal({type:'notif'});localStorage.setItem(seenKey(),String(Date.now()));if(oraAcum()>=8)localStorage.setItem(rezKey(),D.todayStr);renderApp();},
 closeModal(){closeModalAnimated();},
});

/* ---------- meniul: tot ce nu e de zi cu zi ---------- */
MODALS.meniu=()=>{
  const r=(act,i,t,sub,cls,x)=>`<button type="button" class="men ${cls||''}" data-act="${act}" ${x||''}>${i}<span>${t}${sub?`<small>${sub}</small>`:''}</span>${ic('chevron-right')}</button>`;
  // Paginile care nu încap jos pe telefon; pe calculator sunt deja sus
  const pag=TABS.filter(([k])=>!(simplu()?TAB_SIMPLU:TAB_JOS).includes(k)&&(k!=='harta'||areHarta())).map(([k,l])=>r(k==='harta'?'openHarta':'nav',TAB_ICONS[k],l,'',simplu()?'':'doar-tel',`data-v="${k}"`)).join('');
  return `<h1>Mai mult</h1><div class="meniu">${pag}
  ${D.impersonating?'':r('schimbaMod',ic('list-checks'),simplu()?'Treci pe Detaliat':'Treci pe Simplu',simplu()?'Toate paginile, tabloul și filtrele':'Text mai mare, doar ce ai de făcut')}${r('openAccount',ic('smartphone'),'Setări','Aspect, locație, PIN')}${pushPoate()?r('openPush',ic('bell'),'Notificări pe telefon',PUSH_AICI?'Pornite aici':'Oprite aici'):''}${r('openGhid',ic('circle-help'),'Ghid USO','Cum se face orice în aplicație')}${probPoate()?r('openProblema',ic('circle-alert'),'Nu merge ceva','Anunță VPI în câteva secunde'):''}
  ${D.canAdminUsers?r('openAdmin',ic('settings'),'Panou admin'):''}${D.canImpersonate&&!D.impersonating?r('openImpersonate',ic('eye'),'Intră ca…','Vezi aplicația ca altă funcție'):''}
  ${r('refresh',ic('refresh-cw'),'Reîncarcă')}${r('logout',ic('key-round'),'Ieșire')}</div>`;
};
