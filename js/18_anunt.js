// 18_anunt.js — „Am modificat” la materialele aflate la vot și notificările pe telefon pentru grafică.

/* ---------- „Am modificat”: designul s-a schimbat în Canva, linkul a rămas același ---------- */
const amModificatBtn=t=>t.respEmail===me().email&&!D.impersonating&&t.link&&['Grafica_PR','Sidequest_PR','Vot_Clip','Vot_Formular'].includes(t.tip)&&['La vot','Modificări'].includes(t.status)
  ?`<button class="btn sm" data-act="amModificat" data-id="${esc(t.id)}">${ic('rotate-ccw')} Am modificat</button>`:'';

/* ---------- notificările pe telefon ---------- */
const pushSuport=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const pushPoate=()=>serverMin('7.6.0')&&!D.impersonating&&canVote();
let PUSH_AICI=null; // null = nu știm încă; false = oprite pe dispozitivul ăsta; altfel abonarea browserului
const pushReg=()=>Promise.race([navigator.serviceWorker.ready,new Promise((ok,no)=>setTimeout(()=>no(new Error('Aplicația nu e pregătită încă. Reîncarcă pagina și încearcă din nou.')),10000))]);
const b64Octeti=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));

async function pushAboneaza(){
  const cheie=D.pushCheie||(await api('pushStart')).cheie,reg=await pushReg(),k=b64Octeti(cheie);
  let s=await reg.pushManager.getSubscription();
  if(s&&s.options&&s.options.applicationServerKey&&String(new Uint8Array(s.options.applicationServerKey))!==String(k)){await s.unsubscribe();s=null;}
  if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});
  await api('pushSet',{adresa:s.endpoint});
  localStorage.setItem('uso_push',me().email);PUSH_AICI=s;D.pushCheie=cheie;D.pushEu=true;return reg;
}
async function pushPorneste(){
  if(await Notification.requestPermission()!=='granted')throw new Error('Notificările sunt blocate. Le permiți din setările browserului, la acest site.');
  const reg=await pushAboneaza();
  await reg.showNotification('Notificările sunt pornite',{body:'Te anunțăm când e o grafică de votat.',icon:'img/app-192.png',tag:'pornit'});
}
async function pushOpreste(){
  localStorage.removeItem('uso_push');const s=PUSH_AICI;PUSH_AICI=false;
  if(s){await s.unsubscribe().catch(()=>{});await api('pushStop',{adresa:s.endpoint});}
}
// La ieșirea din cont, dispozitivul nu mai primește nimic; la următoarea intrare a aceluiași om pornesc la loc
function pushTace(){
  PUSH_AICI=null;if(!pushSuport())return;
  navigator.serviceWorker.getRegistration().then(r=>r&&r.pushManager.getSubscription()).then(s=>s&&s.unsubscribe()).catch(()=>{});
}
async function pushVerifica(){
  if(!D||!token||!pushSuport()||!pushPoate())return;
  try{
    const reg=await navigator.serviceWorker.getRegistration(),s=reg&&await reg.pushManager.getSubscription(),alMeu=localStorage.getItem('uso_push')===me().email;
    if(alMeu&&Notification.permission==='granted'&&(!s||!D.pushEu)){await pushAboneaza();}
    else PUSH_AICI=s&&alMeu?s:false;
    if(reg&&!votePending().length&&reg.getNotifications)(await reg.getNotifications({tag:'grafica'})).forEach(n=>n.close());
  }catch(e){PUSH_AICI=false;console.warn('Notificări',e);}
  desenFundal();
}

// Invitația de pe Acasă și de la Voturi, până le pornește; „Nu acum” o ascunde 7 zile
function pushInvitatie(){
  if(!pushPoate()||!pushSuport()||PUSH_AICI!==false||Notification.permission==='denied'||Date.now()<Number(localStorage.getItem('uso_push_nu')||0))return'';
  return `<div class="note"><b>Află pe telefon când e o grafică de votat</b><div class="row" style="margin-top:8px"><button class="btn sm" data-act="pushDa">${ic('bell')} Pornește notificările</button><button class="btn ghost sm" data-act="pushNuAcum">Nu acum</button></div></div>`;
}
function pushContHtml(){
  if(!pushPoate())return'';
  const t='<h3>Notificări pe telefon</h3>';
  if(!pushSuport())return t+`<p class="muted small">${eIphone()&&!eInstalata()?'Pe iPhone, pune întâi aplicația pe ecranul principal și deschide-o de acolo.':'Browserul acesta nu poate primi notificări.'}</p>`;
  if(Notification.permission==='denied')return t+'<p class="muted small">Sunt blocate. Le permiți din setările browserului, la acest site.</p>';
  return t+`<label class="citem"><input type="checkbox" data-push="1" ${PUSH_AICI?'checked':''}> Anunță-mă când e o grafică de votat</label><p class="muted small">Se repetă la 3 ore, între 9 și 21, până votezi. Doar pe dispozitivul ăsta.</p>`;
}
document.addEventListener('change',e=>{
  if(!e.target.dataset||!e.target.dataset.push)return;const el=e.target,vrea=el.checked;
  run(el,async()=>{try{await(vrea?pushPorneste():pushOpreste());}finally{renderApp();if(modal)renderModal();}});
});
// Apăsarea pe notificare, când aplicația e deja deschisă
if('serviceWorker' in navigator&&navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{
  if(e.data!=='voturi'||!D||seScrie($('#modal'))||seScrie(app))return;
  modal=null;view='votes';localStorage.setItem('uso_view',view);renderModal();renderApp();refresh(true);
});

Object.assign(ACTIONS,{
 amModificat(el){
  const id=el.dataset.id,t=taskById(id);if(!t)return;
  const snap={status:t.status,pro:t.pro,contra:t.contra},muta=()=>patchTask(id,x=>Object.assign(x,{status:'La vot',pro:0,contra:0})),inapoi=()=>patchTask(id,x=>Object.assign(x,snap));
  muta();return cuAnulare('Votul repornește pentru toți',()=>bgSync(()=>api('resetVoteRound',{idTask:id,nota:'Modificat, același link'},muta),inapoi),inapoi,muta);
 },
 pushDa(el){return run(el,async()=>{try{await pushPorneste();toast('Notificările sunt pornite');}finally{renderApp();if(modal)renderModal();}});},
 pushNuAcum(){localStorage.setItem('uso_push_nu',String(Date.now()+7*864e5));renderApp();},
});
