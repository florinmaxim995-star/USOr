// Ține fișierele site-ului pe dispozitiv, pentru pornire rapidă și fără internet. Datele de pe server nu trec pe aici.
// La fiecare versiune nouă, V trebuie să fie același cu ?v= din index.html.
const V='8.7.0', CACHE='uso-'+V;
const FISIERE=['./','manifest.webmanifest','css/serif-latin.woff2','css/serif-latin-ext.woff2','css/cinzel-latin.woff2','css/cinzel-latin-ext.woff2','img/logo.png','img/logo-lat.png','img/logo-lat-negru.png','img/favicon.png','img/app-192.png','css/app.css?v='+V,
  ...['iconuri','00_core','01_auth','02_dashboard','03_admin','04_events','05_tasks','06_votes','07_calendar','08_meteo','09_tema','10_clipuri','11_zilnic','12_dictare','13_aplicatie','14_setari','15_harta','16_secretariat','17_ghid','18_anunt','19_reactii','20_sala','21_harti','22_raport','23_probleme'].map(n=>'js/'+n+'.js?v='+V)];

self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FISIERE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('uso-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin)return; // serverul Apps Script, vremea și clipurile merg direct
  if(q.mode==='navigate'){
    // Pagina vine din internet, ca versiunile noi să apară imediat; copia salvată doar dacă rețeaua lipsește sau întârzie
    const retea=fetch(q),salvat=()=>caches.match('./');
    e.respondWith(Promise.race([retea,new Promise((ok,no)=>setTimeout(()=>salvat().then(r=>r?ok(r):no(new Error('lipsă')),no),4000))]).catch(()=>salvat().then(r=>r||retea)));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c=>c.match(q)).then(r=>r||fetch(q)));
});

// Anunțul de grafică (vezi 8e din Cod.gs): vine gol, textul e aici. Rămâne pe ecran până e apăsat sau închis.
const GRAFICA=['Grafică de votat',{body:'Te așteaptă o grafică la vot. Apasă ca să votezi.',icon:'img/app-192.png',tag:'grafica',renotify:true,requireInteraction:true,vibrate:[300,150,300,150,300]}];
const PROBA=['Proba a mers',{body:'Așa te anunțăm când e o grafică de votat.',icon:'img/app-192.png',tag:'proba',renotify:true,vibrate:[300]}];
// „Trimite-mi o probă” lasă un semn valabil un minut (vezi 18_anunt.js)
async function eProba(){
  const c=await caches.open('proba-uso'),r=await c.match('proba');if(!r)return false;
  const la=Number(await r.text());await c.delete('proba');return Date.now()-la<60000;
}
self.addEventListener('push',e=>e.waitUntil(eProba().catch(()=>false).then(p=>self.registration.showNotification(...(p?PROBA:GRAFICA)))));
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    const c=l.find(x=>x.url.startsWith(self.registration.scope));
    if(c){c.postMessage('voturi');return c.focus();}
    return self.clients.openWindow('./?v=votes');
  }));
});
