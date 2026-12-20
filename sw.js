// Ține fișierele site-ului pe dispozitiv, pentru pornire rapidă și fără internet. Datele de pe server nu trec pe aici.
// La fiecare versiune nouă, V trebuie să fie același cu ?v= din index.html.
const V='7.3.1', CACHE='uso-'+V;
const FISIERE=['./','manifest.webmanifest','css/serif-latin.woff2','css/serif-latin-ext.woff2','css/cinzel-latin.woff2','css/cinzel-latin-ext.woff2','img/logo.png','img/logo-lat.png','img/logo-lat-negru.png','img/favicon.png','img/app-192.png','css/app.css?v='+V,
  ...['iconuri','00_core','01_auth','02_dashboard','03_admin','04_events','05_tasks','06_votes','07_calendar','08_meteo','09_tema','10_clipuri','11_zilnic','12_dictare','13_aplicatie','14_setari','15_harta'].map(n=>'js/'+n+'.js?v='+V)];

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
