// 18_anunt.js — „Am modificat” și „Anunță” la materialele aflate la vot; notificările pe telefon pentru grafică.

/* ---------- „Am modificat”: designul s-a schimbat în Canva, linkul a rămas același ---------- */
const amModificatBtn=t=>t.respEmail===me().email&&!D.impersonating&&t.link&&['Grafica_PR','Sidequest_PR','Vot_Clip','Vot_Formular'].includes(t.tip)&&['La vot','Modificări'].includes(t.status)
  ?`<button class="btn sm" data-act="amModificat" data-id="${esc(t.id)}">${ic('rotate-ccw')} Am modificat</button>`:'';

/* ---------- „Anunță”: notificare pe telefon doar celor care nu au votat grafica ---------- */
const nevotat=t=>(t.lipsa||[]).filter(e=>e!==me().email).length;
function anuntaBtn(t){
  if(!serverMin('8.0.0')||D.impersonating||!['Grafica_PR','Sidequest_PR'].includes(t.tip)||t.status!=='La vot'||!(t.respEmail===me().email||isMgr()))return'';
  const n=nevotat(t);if(t.lipsa&&!n)return'';
  return `<button class="btn ghost sm" data-act="anunta" data-id="${esc(t.id)}">${ic('bell')} Anunță${!t.lipsa?'':n===1?' un coleg care n-a votat':` ${n} colegi care n-au votat`}</button>`;
}
const butoaneVot=t=>{const b=amModificatBtn(t)+anuntaBtn(t);return b?`<div class="row" style="margin-top:8px;gap:8px">${b}</div>`:'';};
function anuntText(a){
  if(a.dimineata)return`E prea târziu pentru notificări. Anunțul pleacă singur la ${a.dimineata}:00.`;
  const fara=a.fara||[],f=fara.length?` Fără notificări pornite: ${fara.join(', ')}.`:'';
  return a.n?`Anunț trimis pe telefon: ${a.n} din ${a.din}.${f}`:`Anunțul nu a ajuns la nimeni.${f}`;
}

/* ---------- notificările pe telefon ---------- */
const pushSuport=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const pushPoate=()=>serverMin('7.6.0')&&!D.impersonating&&canVote();
let PUSH_AICI=null; // null = nu știm încă; false = oprite pe dispozitivul ăsta; altfel abonarea browserului
const cuLimita=(p,ms,msg)=>{let c;return Promise.race([p,new Promise((ok,no)=>{c=setTimeout(()=>no(new Error(msg)),ms);})]).finally(()=>clearTimeout(c));};
async function pushReg(){
  // Dacă browserul a șters între timp partea care primește notificările, o punem la loc
  if(!await navigator.serviceWorker.getRegistration()&&navigator.serviceWorker.register)await navigator.serviceWorker.register('sw.js');
  return cuLimita(navigator.serviceWorker.ready,15000,'Aplicația nu e pregătită încă. Reîncarcă pagina și încearcă din nou.');
}
const b64Octeti=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));

// De ce nu pot porni aici: 'lipsa' = dispozitivul nu știe, 'blocat' = omul sau telefonul le-a refuzat, '' = pot
const pushStare=()=>!pushSuport()?'lipsa':Notification.permission==='denied'?'blocat':'';
// Sigur oprite aici (cât nu știm încă, nu arătăm nimic)
const pushOprit=()=>!PUSH_AICI&&!(PUSH_AICI===null&&!pushStare()&&Notification.permission==='granted');
function pushDeCe(){
  const s=pushStare(),lista=l=>`<ol class="small" style="margin:8px 0;padding-left:20px">${l.map(x=>`<li>${x}</li>`).join('')}</ol>`;
  if(s==='lipsa'){
    if(eIphone())return eInstalata()?'<p class="small">Telefonul are nevoie de iOS 16.4 sau mai nou. Îl actualizezi din Configurări, General, Actualizare software.</p>'
      :`<p class="small">Pe iPhone, notificările merg doar din aplicația pusă pe ecranul principal:</p>${ghidIphone}<p class="small">Apoi deschide USO de pe ecran și pornește-le de acolo.</p>`;
    return /FBAN|FBAV|Instagram|; wv\)/.test(navigator.userAgent)?'<p class="small">Ai deschis site-ul din altă aplicație (Instagram, Facebook). Deschide-l în Chrome și pornește-le de acolo.</p>'
      :'<p class="small">Browserul acesta nu poate primi notificări. Folosește Chrome, Edge sau Firefox.</p>';
  }
  if(s==='blocat')return '<p class="small"><b>Sunt blocate pe dispozitivul ăsta.</b> Aplicația nu le poate debloca singură. Fă așa:</p>'+
    (eIphone()?lista(['Deschide Configurări, apoi Notificări.','Alege USO din listă și pornește „Permite notificările”.','Întoarce-te aici.'])
    :/Android/.test(navigator.userAgent)?lista(['Ține apăsat pe iconița USO, apoi Informații aplicație, Notificări, Permite.','Dacă folosești Chrome: apasă pe iconița din stânga adresei, Permisiuni, Notificări, Permite.','Întoarce-te aici.'])
    :lista(['Apasă pe iconița din stânga adresei site-ului.','La Notificări, alege Permite.','Reîncarcă pagina.']));
  return'';
}

async function pushAboneaza(){
  const cheie=D.pushCheie||(await api('pushStart')).cheie,reg=await pushReg(),k=b64Octeti(cheie);
  if(!cheie)throw new Error('Serverul nu a putut pregăti notificările. Încearcă din nou.');
  let s=await reg.pushManager.getSubscription();
  if(s&&s.options&&s.options.applicationServerKey&&String(new Uint8Array(s.options.applicationServerKey))!==String(k)){await s.unsubscribe();s=null;}
  if(!s)try{s=await cuLimita(reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k}),20000,'Serviciul de notificări al telefonului nu răspunde. Verifică internetul și încearcă din nou.');}
  catch(e){
    if(e.name==='NotAllowedError')throw new Error('Notificările sunt blocate pe dispozitivul ăsta.');
    if(e.name==='AbortError')throw new Error('Serviciul de notificări al browserului e oprit sau nu are internet. Încearcă din Chrome.');
    throw e;
  }
  await api('pushSet',{adresa:s.endpoint});
  localStorage.setItem('uso_push',me().email);PUSH_AICI=s;D.pushCheie=cheie;D.pushEu=true;return reg;
}
async function pushPorneste(){
  if(pushStare()==='lipsa')throw new Error('Dispozitivul acesta nu poate primi notificări încă.');
  // Unele browsere ascund întrebarea: spunem unde e, în loc să pară că butonul nu face nimic
  let rasp;const ceas=setTimeout(()=>toast('Aștept răspunsul tău. Dacă nu vezi întrebarea, apasă pe clopoțelul sau iconița de lângă adresa site-ului și alege Permite.','err'),8000);
  try{rasp=await cuLimita(Promise.resolve(Notification.requestPermission()),60000,'Nu ai răspuns la întrebarea browserului. Apasă din nou când ești gata.');}finally{clearTimeout(ceas);}
  if(rasp==='denied')throw new Error('Notificările sunt blocate pe dispozitivul ăsta. În Setări vezi cum le deblochezi.');
  if(rasp!=='granted')throw new Error('Nu ai ales „Permite”. Apasă din nou și alege Permite.');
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
    else PUSH_AICI=s&&alMeu&&Notification.permission==='granted'?s:false;
    if(reg&&!votePending().length&&reg.getNotifications)(await reg.getNotifications({tag:'grafica'})).forEach(n=>n.close());
  }catch(e){PUSH_AICI=false;console.warn('Notificări',e);}
  desenFundal();
}
// Omul se întoarce din setările telefonului: vedem dacă le-a permis
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&D&&token&&pushPoate()&&pushOprit()){if(pushStare())desenFundal();else pushVerifica();}});

// Invitația de pe Acasă și de la Voturi, până le pornește; „Nu acum” o ascunde 7 zile
function pushInvitatie(){
  if(!pushPoate()||!pushOprit()||Date.now()<Number(localStorage.getItem('uso_push_nu')||0))return'';
  const s=pushStare();
  return `<div class="note"><b>${s==='blocat'?'Notificările pentru grafică sunt blocate aici':'Află pe telefon când e o grafică de votat'}</b><div class="row" style="margin-top:8px">${s?'<button class="btn sm" data-act="openPush">Cum le pornesc</button>':`<button class="btn sm" data-act="pushDa">${ic('bell')} Pornește notificările</button>`}<button class="btn ghost sm" data-act="pushNuAcum">Nu acum</button></div></div>`;
}
function pushContHtml(){
  if(!pushPoate())return'';
  const t='<h3>Notificări pe telefon</h3>',de=pushDeCe();if(de)return t+de;
  return t+`<label class="citem"><input type="checkbox" data-push="1" ${PUSH_AICI?'checked':''}> Anunță-mă când e o grafică de votat</label><p class="muted small">Se repetă la 3 ore, între 9 și 21, până votezi. Doar pe dispozitivul ăsta.</p>${PUSH_AICI&&serverMin('8.0.0')?`<button type="button" class="btn ghost sm" data-act="pushProba">${ic('bell')} Trimite-mi o probă</button>`:''}`;
}
MODALS.push=()=>`<h1>Notificări pe telefon</h1>${(pushContHtml()||`<p>${D.impersonating?'Aici ești în contul altcuiva. Revino la contul tău ca să le pornești.':'Vin doar pentru grafica de votat, iar funcția ta nu votează. Restul noutăților sunt la clopoțel.'}</p>`).replace('<h3>Notificări pe telefon</h3>','')}`;
document.addEventListener('change',e=>{
  if(!e.target.dataset||!e.target.dataset.push)return;const el=e.target,vrea=el.checked;
  run(el,async()=>{try{await(vrea?pushPorneste():pushOpreste());}finally{renderApp();if(modal)renderModal();}});
});
// Apăsarea pe notificare, când aplicația e deja deschisă
if('serviceWorker' in navigator&&navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{
  if(e.data!=='voturi'||!D||seScrie($('#modal'))||seScrie(app))return;
  modal=null;view='votes';localStorage.setItem('uso_view',view);renderModal();renderApp();refresh(true);
});

// Textul notificării e în sw.js; semnul de mai jos îi spune că următoarea e doar o probă
const semnProba=pune=>cuLimita((async()=>{const c=await caches.open('proba-uso');if(pune)await c.put('proba',new Response(String(Date.now())));else await c.delete('proba');})(),2000,'').catch(()=>{});
Object.assign(ACTIONS,{
 amModificat(el){
  const id=el.dataset.id,t=taskById(id);if(!t)return;
  const snap={status:t.status,pro:t.pro,contra:t.contra},muta=()=>patchTask(id,x=>Object.assign(x,{status:'La vot',pro:0,contra:0})),inapoi=()=>patchTask(id,x=>Object.assign(x,snap));
  muta();return cuAnulare('Votul repornește pentru toți',()=>bgSync(()=>api('resetVoteRound',{idTask:id,nota:'Modificat, același link'},muta),inapoi),inapoi,muta);
 },
 anunta(el){return run(el,async()=>{const r=await api('anuntaVot',{idTask:el.dataset.id});toast(anuntText(r.anunt),r.anunt.n||r.anunt.dimineata?'':'err',{label:'Bine',ms:15000,fn(){}});});},
 openPush(){openModal({type:'push'});},
 pushDa(el){return run(el,async()=>{try{await pushPorneste();toast('Notificările sunt pornite');}finally{renderApp();if(modal)renderModal();}});},
 pushNuAcum(){localStorage.setItem('uso_push_nu',String(Date.now()+7*864e5));renderApp();},
 pushProba(el){return run(el,async()=>{
  if(!PUSH_AICI)throw new Error('Pornește întâi notificările.');
  await semnProba(true);
  try{await api('pushProba',{adresa:PUSH_AICI.endpoint});toast('Proba a plecat. Apare în câteva secunde.');}
  catch(e){await semnProba(false);if(e.extra&&e.extra.reia){PUSH_AICI=false;renderApp();if(modal)renderModal();}throw e;}
 });},
});
