// 13_aplicatie.js — aplicația instalabilă, lucrul fără internet, tastatura, micșorarea pozelor și confirmările de vot.

const faraMiscare=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- tastatură: tot ce se apasă cu degetul se poate apăsa și cu Enter ---------- */
const SEL_APAS='[data-act]:not(button):not(a):not(input):not(select):not([tabindex])';
function accesibil(){$$(SEL_APAS).forEach(e=>{if(e.classList.contains('vc-tap')||e.classList.contains('vc-dot'))return;e.tabIndex=0;if(!e.querySelector('button,a,input'))e.setAttribute('role','button');});}
new MutationObserver(accesibil).observe(document.body,{childList:true,subtree:true});
accesibil();
document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[data-act][tabindex="0"]')){e.preventDefault();e.target.click();}
});

/* ---------- internet ---------- */
function stareNet(){document.body.classList.toggle('fara-net',navigator.onLine===false);}
addEventListener('offline',stareNet);
addEventListener('online',()=>{stareNet();if(token&&D&&!modal)refresh(true);});
stareNet();

// Serverul nu a răspuns și nu avem nimic salvat: contul rămâne conectat, omul poate reîncerca
function ecranFaraDate(){
  const net=navigator.onLine!==false;
  app.innerHTML=`<div class="login"><div class="box" style="text-align:center"><img src="${LOGO_ICON}" alt="USO"><h1>${net?'Serverul nu răspunde':'Fără internet'}</h1><p class="s">${net?'Datele nu s-au putut încărca. Încearcă din nou peste câteva secunde.':'Verifică legătura la internet, apoi încearcă din nou.'}</p><button class="btn" style="width:100%" data-act="reincearca">Încearcă din nou</button></div></div>`;
}
async function porneste(){
  const salvat=dinCache();if(!salvat)app.innerHTML=schelet();
  await refresh(salvat);
  if(!D){if(token)ecranFaraDate();else showLogin();}
  pushVerifica();
}
ACTIONS.reincearca=()=>porneste();

/* ---------- instalare ---------- */
let INSTAL=null;
const eInstalata=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const eIphone=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTAL=e;if(D&&view==='dash'&&!modal)renderApp();});
addEventListener('appinstalled',()=>{INSTAL=null;toast('Aplicația e instalată');if(D)renderApp();});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').then(urmaresteVersiunea).catch(e=>console.warn('Service worker',e));

/* ---------- versiune nouă: o filă rămasă deschisă trece singură la ea, când omul nu face nimic ---------- */
let LINISTE_MS=10000,MISCARE_LA=Date.now();
['pointerdown','pointermove','keydown','wheel','touchmove'].forEach(e=>addEventListener(e,()=>{MISCARE_LA=Date.now();},{passive:true}));
function potReincarca(){
  const acum=Date.now();
  return navigator.onLine!==false&&!modal&&!seScrie(document.body)&&!$('[aria-busy="true"]')&&!ASTEPT&&!LUCREAZA&&!LA_RAND.length&&!CERERI&&acum-CERERE_LA>=LINISTE_MS
    &&(document.hidden||acum-MISCARE_LA>=LINISTE_MS)&&!(D?D.impersonating:L.sent);
}
function urmaresteVersiunea(reg){
  let la=Date.now(),ceas=0;
  const cauta=()=>{if(!document.hidden&&Date.now()-la>300000){la=Date.now();reg.update().catch(()=>{});}};
  document.addEventListener('visibilitychange',cauta);setInterval(cauta,600000);
  if(!navigator.serviceWorker.controller)return; // prima vizită: pagina e deja cea nouă
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!ceas)ceas=setInterval(()=>{if(potReincarca()){clearInterval(ceas);location.reload();}},Math.min(3000,LINISTE_MS));});
}

const ghidIphone='<ol class="small" style="margin:8px 0;padding-left:20px"><li>Deschide site-ul în Safari.</li><li>Apasă butonul Share (pătratul cu săgeată în sus).</li><li>Alege „Add to Home Screen” („Adaugă la ecranul principal”).</li></ol>';
function instalareContHtml(){
  if(eInstalata())return'';
  return `<h3>Aplicația pe telefon</h3>${eIphone()?ghidIphone:INSTAL?'<button class="btn sm" data-act="instaleaza">'+ic('download')+' Instalează aplicația</button>':'<p class="muted small">Pe Android: deschide site-ul în Chrome, apasă meniul cu trei puncte și alege „Adaugă la ecranul de pornire”. Pe iPhone: în Safari, Share, apoi „Add to Home Screen”.</p>'}`;
}
// O singură invitație pe Acasă, până o închide omul
function instalareAcasaHtml(){
  if(eInstalata()||localStorage.getItem('uso_instal')==='nu'||!(INSTAL||eIphone()))return'';
  return `<div class="note"><b>Pune USO pe ecranul telefonului</b>${eIphone()?ghidIphone:'<p class="small" style="margin:4px 0 8px">Se deschide ca o aplicație, mai repede.</p>'}<div class="row">${eIphone()?'':'<button class="btn sm" data-act="instaleaza">'+ic('download')+' Instalează</button>'}<button class="btn ghost sm" data-act="faraInstalare">Nu acum</button></div></div>`;
}
Object.assign(ACTIONS,{
 async instaleaza(){if(!INSTAL)return;const p=INSTAL;INSTAL=null;p.prompt();try{await p.userChoice;}catch(e){}if(D)renderApp();if(modal)renderModal();},
 faraInstalare(){localStorage.setItem('uso_instal','nu');renderApp();},
});

/* ---------- poze ---------- */
// În liste ajunge o variantă mică a pozei
const pozaMica=u=>imgSrcFor(u).replace(/=w1600(?=$|\?)/,'=w480');
// Pozele peste 3 MB se micșorează la cel mult 3000 px înainte de încărcare; GIF-urile și ce nu iese mai mic rămân cum sunt
async function micsoreaza(f){
  if(f.size<3*1024*1024||!/^image\/(png|jpe?g|webp)$/.test(f.type))return f;
  try{
    const b=await createImageBitmap(f),k=Math.min(1,3000/Math.max(b.width,b.height)),c=document.createElement('canvas');
    c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
    const tip=f.type==='image/jpeg'||f.type==='image/jpg'?'image/jpeg':'image/webp',r=await new Promise(ok=>c.toBlob(ok,tip,.92));
    if(!r||r.size>=f.size)return f;
    return new File([r],f.name.replace(/\.\w+$/,'')+'.'+r.type.split('/')[1].replace('jpeg','jpg'),{type:r.type});
  }catch(e){return f;}
}

/* ---------- confirmarea votului: cardul zboară, apare o inimă scurtă ---------- */
function zboara(card,dreapta){
  if(!card||faraMiscare()||!card.animate)return;
  const r=card.getBoundingClientRect(),start=card.style.transform||'none',c=card.cloneNode(true);
  if(!r.width)return;
  $$('iframe,video',c).forEach(x=>x.remove());
  card.style.transform='';const z=card.getBoundingClientRect();card.style.transform=start==='none'?'':start;
  c.className+=' vc-zbor';c.removeAttribute('data-id');c.style.cssText=`left:${z.left}px;top:${z.top}px;width:${z.width}px;height:${z.height}px;animation:none`;
  const i=document.createElement('div');i.className='vc-inima'+(dreapta?'':' nu');i.innerHTML=ic(dreapta?'heart':'x');
  document.body.append(c,i);
  c.animate([{transform:start,opacity:1},{transform:`translate(${dreapta?'':'-'}110vw,-40px) rotate(${dreapta?'':'-'}18deg)`,opacity:.4}],{duration:320,easing:'cubic-bezier(.4,0,1,1)'}).onfinish=()=>c.remove();
  i.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.5},{transform:'scale(1)',opacity:0}],{duration:320}).onfinish=()=>i.remove();
  setTimeout(()=>{c.remove();i.remove();},700);
}
