/* ---------- VREMEA: animații în fundal și prognoza pe evenimente ---------- */
// Datele vin de la Open-Meteo (gratuit, fără cont). Locația: a telefonului, dacă membrul o dă; altfel orașul asociației.
// Coordonatele se rotunjesc la ~1 km și nu ajung pe serverul USO.

let METEO=null; // {acum:{cod,zi,vant}, zile:{'AAAA-LL-ZZ':{cod,ploaie,max,min}}, loc}
const meteoOprit=()=>pref('meteo')==='nu';

// Fundalul paginii trece pe <html>, ca animația să se vadă între carduri, sub conținut
(function(){const s=document.createElement('style');s.textContent='html{background:radial-gradient(1200px 500px at 80% -10%,var(--glow,#2a1f0f) 0%,transparent 60%),var(--bg)}body{background:transparent}';document.head.appendChild(s);})();

async function meteoLoc(){
  const dinOras=async()=>{
    const oras=(D&&D.orasMeteo)||'Oradea'; // fără oraș ales de VPI: orașul asociației
    const k='uso_geo_'+oras.toLowerCase();let c=JSON.parse(localStorage.getItem(k)||'null');
    if(!c){const r=await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=ro&name='+encodeURIComponent(oras))).json();
      const x=r&&r.results&&r.results[0];if(!x)return null;c={lat:x.latitude,lon:x.longitude,nume:x.name};localStorage.setItem(k,JSON.stringify(c));}
    return c;
  };
  const telefon=()=>new Promise(ok=>{
    if(!navigator.geolocation)return ok(null);
    navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lon:p.coords.longitude,nume:'locația ta'}),()=>ok(null),{timeout:8000,maximumAge:3600000});
  });
  let stare='prompt';try{stare=(await navigator.permissions.query({name:'geolocation'})).state;}catch(e){}
  // Permisiunea se cere o singură dată; dacă e refuzată, rămâne orașul asociației
  if(stare==='granted'||(stare==='prompt'&&!localStorage.getItem('uso_geo_intrebat'))){
    localStorage.setItem('uso_geo_intrebat','1');const c=await telefon();if(c)return c;
  }
  return dinOras();
}

async function meteoIa(){
  const loc=await meteoLoc();if(!loc)return;
  const lat=Math.round(loc.lat*100)/100,lon=Math.round(loc.lon*100)/100,key=lat+','+lon;
  const c=JSON.parse(localStorage.getItem('uso_meteo')||'null');
  if(c&&c.key===key&&Date.now()-c.t<3600000&&c.m.acum.temp!==undefined){METEO=c.m;return;}
  const j=await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,is_day,wind_speed_10m,temperature_2m&daily=weather_code,precipitation_probability_max,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=8`)).json();
  if(!j||!j.current||!j.daily)return;
  const zile={};j.daily.time.forEach((z,i)=>{zile[z]={cod:j.daily.weather_code[i],ploaie:j.daily.precipitation_probability_max[i]||0,max:j.daily.temperature_2m_max[i],min:j.daily.temperature_2m_min[i]};});
  METEO={acum:{cod:j.current.weather_code,zi:j.current.is_day===1,vant:j.current.wind_speed_10m||0,temp:j.current.temperature_2m===undefined?null:j.current.temperature_2m},zile,loc:loc.nume};
  localStorage.setItem('uso_meteo',JSON.stringify({key,t:Date.now(),m:METEO}));
}

// Codurile WMO de la Open-Meteo → efectul din fundal
function meteoEfect(a){
  if(!a)return'';const c=a.cod;
  if(c>=95)return'furtuna';
  if((c>=71&&c<=77)||c===85||c===86)return'zapada';
  if((c>=51&&c<=67)||(c>=80&&c<=82))return'ploaie';
  if(c===45||c===48)return'ceata';
  if(a.vant>=30)return'vant';
  if(c<=1)return a.zi?'soare':'stele';
  return'nori';
}
const METEO_IC={soare:ic('sun'),nori:ic('cloud'),ploaie:ic('cloud-rain'),furtuna:ic('cloud-lightning'),zapada:ic('snowflake'),ceata:ic('cloud-fog'),vant:ic('wind'),stele:ic('sun')};

// Prognoza pentru ziua evenimentului, dacă e în următoarele 7 zile
function meteoEvHtml(e){
  if(!METEO||!e||!e.data||e.anulat||e.status==='Arhivat')return'';
  const z=METEO.zile[e.data];if(!z)return'';
  const ef=meteoEfect({cod:z.cod,zi:true,vant:0});
  return ` · <span title="Prognoza pentru ziua evenimentului (${esc(METEO.loc)})">${METEO_IC[ef]} ${Math.round(z.max)}°${z.ploaie>=30?` · ${z.ploaie}% ${ef==='zapada'?'ninsoare':'ploaie'}`:''}</span>`;
}

// Vremea de acum, lângă dată, pe Acasă
const METEO_NUME={soare:'senin',nori:'nori',ploaie:'ploaie',furtuna:'furtună',zapada:'ninsoare',ceata:'ceață',vant:'vânt',stele:'senin'};
function vremeHtml(){
  const a=METEO&&METEO.acum;if(!a||meteoOprit()||a.temp==null)return'';const ef=meteoEfect(a);
  return `<span class="vreme">${ef==='stele'?ic('moon'):METEO_IC[ef]} ${Math.round(a.temp)}°, ${METEO_NUME[ef]}${METEO.loc==='locația ta'?'':' în '+esc(METEO.loc)}</span>`;
}

/* --- animația: un singur canvas fix, sub tot conținutul --- */
let MC=null,MX=null,MEF='',MP=[],MRAF=0,MFL=0,MFLT=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
function meteoMarime(){if(!MC)return;const r=Math.min(devicePixelRatio||1,1.5);MC.width=innerWidth*r;MC.height=innerHeight*r;MX.setTransform(r,0,0,r,0,0);}
addEventListener('resize',()=>{meteoMarime();if(MC&&faraMiscare())meteoDeseneaza(MEF,0);});

function meteoAnim(ef){
  if(meteoOprit())ef='';
  if(ef===MEF&&(!ef||MC))return;
  MEF=ef;cancelAnimationFrame(MRAF);
  if(!ef){if(MC)MC.remove();MC=null;return;}
  if(!MC){MC=document.createElement('canvas');MC.id='meteo';MC.setAttribute('aria-hidden','true');
    MC.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';document.body.prepend(MC);MX=MC.getContext('2d');}
  meteoMarime();
  const W=innerWidth,H=innerHeight;
  const n={ploaie:Math.min(110,W/9),furtuna:Math.min(130,W/8),zapada:Math.min(140,W/5),nori:5,ceata:3,vant:7,stele:Math.min(80,W/10),soare:0}[ef]|0;
  MP=Array.from({length:n},()=>({x:rnd(0,W),y:rnd(0,H),v:rnd(.5,1),r:rnd(0,1),f:rnd(0,6.28)}));
  MFLT=performance.now()+rnd(5000,12000);
  if(faraMiscare()){meteoDeseneaza(ef,0);return;} // dispozitivul cere mai puțină mișcare: vremea rămâne, ca imagine fixă
  const pas=t=>{meteoDeseneaza(ef,t);MRAF=requestAnimationFrame(pas);};
  MRAF=requestAnimationFrame(pas);
}

function meteoDeseneaza(ef,t){
  const W=innerWidth,H=innerHeight,x=MX,lum=typeof temaLuminoasa==='function'&&temaLuminoasa();x.clearRect(0,0,W,H);
  if(ef==='soare'){
    const cx=W*.85+Math.sin(t/5000)*25,cy=30+Math.cos(t/7000)*10,r=Math.max(W,H)*.45*(1+Math.sin(t/3000)*.04);
    const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,205,100,.22)');g.addColorStop(.4,'rgba(255,180,70,.08)');g.addColorStop(1,'rgba(255,180,70,0)');
    x.fillStyle=g;x.fillRect(0,0,W,H);
  }
  if(ef==='ploaie'||ef==='furtuna'){
    x.strokeStyle=lum?'rgba(70,95,130,.3)':'rgba(170,190,220,.3)';x.lineWidth=1;x.beginPath();
    MP.forEach(p=>{const l=10+p.r*10,v=7+p.v*6;x.moveTo(p.x,p.y);x.lineTo(p.x+l*.25,p.y+l);p.y+=v;p.x+=v*.25;if(p.y>H){p.y=-20;p.x=rnd(-50,W);}});
    x.stroke();
    if(ef==='furtuna'){
      if(t>MFLT){MFL=.16;MFLT=t+rnd(6000,14000);}
      if(MFL>0){x.fillStyle=lum?`rgba(40,40,70,${MFL*.4})`:`rgba(220,225,255,${MFL})`;x.fillRect(0,0,W,H);MFL-=.008;}
    }
  }
  if(ef==='zapada'){
    x.fillStyle=lum?'rgba(130,155,185,.75)':'rgba(255,255,255,.6)';
    MP.forEach(p=>{const r=1+p.r*1.8;x.beginPath();x.arc(p.x,p.y,r,0,6.28);x.fill();p.y+=.35+p.v*.7;p.x+=Math.sin(t/1200+p.f)*.4;if(p.y>H+5){p.y=-5;p.x=rnd(0,W);}});
  }
  if(ef==='nori'){
    MP.forEach((p,i)=>{const s=70+p.r*90,y=40+i*(H*.09);x.fillStyle=lum?'rgba(110,115,130,.07)':'rgba(210,210,220,.05)';
      [[0,0,1],[.8,-.3,.8],[1.5,0,.9],[.7,.25,.9]].forEach(([dx,dy,k])=>{x.beginPath();x.arc(p.x+dx*s,y+dy*s,s*.6*k,0,6.28);x.fill();});
      p.x+=.08+p.v*.15;if(p.x>W+s)p.x=-3*s;});
  }
  if(ef==='ceata'){
    MP.forEach((p,i)=>{const y=H*(.25+i*.25),g=x.createLinearGradient(0,y-90,0,y+90);g.addColorStop(0,'rgba(200,200,205,0)');g.addColorStop(.5,lum?'rgba(140,140,150,.10)':'rgba(200,200,205,.07)');g.addColorStop(1,'rgba(200,200,205,0)');
      x.fillStyle=g;x.save();x.translate(Math.sin(t/6000+p.f)*60,0);x.fillRect(-80,y-90,W+160,180);x.restore();});
  }
  if(ef==='vant'){
    MP.forEach(p=>{p.x+=1.5+p.v*2;p.y+=Math.sin(t/700+p.f)*.6+.3;p.r+=.03;if(p.x>W+20){p.x=-20;p.y=rnd(0,H*.8);}
      x.save();x.translate(p.x,p.y);x.rotate(p.r*6);x.fillStyle='rgba(214,150,60,.35)';x.beginPath();x.ellipse(0,0,7,3.5,0,0,6.28);x.fill();x.restore();});
  }
  if(ef==='stele'){
    MP.forEach(p=>{const a=.15+.55*Math.abs(Math.sin(t/1500+p.f));x.fillStyle=lum?`rgba(120,100,40,${a*.6})`:`rgba(255,250,230,${a})`;x.beginPath();x.arc(p.x,p.y*.7,.5+p.r,0,6.28);x.fill();});
  }
}

let METEO_LA=0;
async function meteoPorneste(){
  // Ultima vreme cunoscută apare imediat și rămâne dacă serviciul nu răspunde; se reîncearcă după 2 minute
  if(!METEO){try{const c=JSON.parse(localStorage.getItem('uso_meteo')||'null');if(c&&Date.now()-c.t<43200000)METEO=c.m;}catch(e){}if(METEO)meteoArata();}
  METEO_LA=Date.now();
  try{await meteoIa();}catch(e){METEO_LA=Date.now()-3480000;console.warn('Vremea nu s-a putut încărca',e);}
  meteoArata();
}
function meteoArata(){
  meteoAnim(meteoEfect(METEO&&METEO.acum));
  if(METEO&&D){if(view==='events'||view==='dash')renderApp();if(modal&&modal.type==='event')renderModal();}
}
const meteoVerifica=()=>{if(D&&!document.hidden&&Date.now()-METEO_LA>3600000)meteoPorneste();};
setInterval(meteoVerifica,30000);document.addEventListener('visibilitychange',meteoVerifica);
(function(){const t=setInterval(()=>{if(D){clearInterval(t);meteoPorneste();}},300);})();

// Setarea din Cont
function meteoContHtml(){
  return `<h3>Vremea</h3><label class="citem"><input type="checkbox" id="meteoToggle" ${pref('meteo')==='nu'?'':'checked'}> Arată vremea, mereu${METEO?` (${esc(METEO.loc)})`:''}</label>
  ${faraMiscare()?'<p class="muted small">Dispozitivul tău cere mai puțină mișcare, așa că fundalul stă pe loc.</p>':''}
  <p class="muted small">Vremea vine de la Open-Meteo. Pentru vreme, locația ta se folosește doar pe acest dispozitiv; dacă nu o dai, se folosește ${esc(D.orasMeteo||'Oradea')}.</p>`;
}
document.addEventListener('change',e=>{
  if(e.target.id!=='meteoToggle')return;
  setPref('meteo',e.target.checked?'da':'nu');
});
