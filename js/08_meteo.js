/* ---------- VREMEA: animații în fundal și prognoza pe evenimente ---------- */
// Datele vin de la Open-Meteo (gratuit, fără cont). Locația: a telefonului, dacă membrul o dă; altfel orașul asociației.
// Coordonatele se rotunjesc la ~1 km și nu ajung pe serverul USO.

let METEO=null; // {v, acum:{cod,zi,vant,temp,rafale,ploaie,zapada}, zile:{'AAAA-LL-ZZ':{cod,ploaie,max,min,ras,apus}}, ore:[…], dec, loc}
const METEO_V=2,METEO_LA_FIECARE=900000;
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
  if(c&&c.key===key&&c.m.v===METEO_V&&Date.now()-c.t<METEO_LA_FIECARE){METEO=c.m;return;}
  const j=await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,is_day,wind_speed_10m,temperature_2m,wind_gusts_10m,rain,showers,snowfall&hourly=weather_code,temperature_2m,precipitation_probability,is_day&forecast_hours=13&daily=weather_code,precipitation_probability_max,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=8`)).json();
  if(!j||!j.current||!j.daily)return;
  METEO=meteoDin(j,loc.nume);
  localStorage.setItem('uso_meteo',JSON.stringify({key,t:Date.now(),m:METEO}));
}
// Răspunsul serviciului → ce folosim noi. Ce lipsește rămâne null, iar textul se ia după codul vremii.
function meteoDin(j,nume){
  const c=j.current,zile={},dy=j.daily,h=j.hourly,nr=x=>typeof x==='number'?x:null,peOra=3600/(c.interval||900);
  dy.time.forEach((z,i)=>{zile[z]={cod:dy.weather_code[i],ploaie:dy.precipitation_probability_max[i]||0,max:dy.temperature_2m_max[i],min:dy.temperature_2m_min[i],ras:dy.sunrise?dy.sunrise[i]:'',apus:dy.sunset?dy.sunset[i]:''};});
  return {v:METEO_V,zile,loc:nume,dec:typeof j.utc_offset_seconds==='number'?j.utc_offset_seconds:-new Date().getTimezoneOffset()*60,
    acum:{cod:c.weather_code,zi:c.is_day===1,vant:c.wind_speed_10m||0,temp:nr(c.temperature_2m),rafale:nr(c.wind_gusts_10m),
      ploaie:nr(c.rain)===null?null:((c.rain||0)+(c.showers||0))*peOra,zapada:nr(c.snowfall)===null?null:c.snowfall*peOra},
    ore:h?h.time.map((t,i)=>({t,cod:h.weather_code[i],temp:h.temperature_2m[i],ploaie:h.precipitation_probability[i]||0,zi:h.is_day[i]===1})):[]};
}

// Codurile WMO de la Open-Meteo → efectul principal (pictograma și cuvântul)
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
const METEO_IC={soare:ic('sun'),nori:ic('cloud'),ploaie:ic('cloud-rain'),furtuna:ic('cloud-lightning'),zapada:ic('snowflake'),ceata:ic('cloud-fog'),vant:ic('wind'),stele:ic('moon')};

const mLim=(x,a,b)=>Math.max(a,Math.min(b,x));
const M_PLOAIE={51:.12,53:.2,55:.3,56:.15,57:.3,61:.35,63:.6,65:1,66:.4,67:.8,80:.4,81:.65,82:1,95:.7,96:.8,99:1};
const M_ZAPADA={71:.3,73:.55,75:1,77:.2,85:.4,86:.95};
// Cât de tare plouă sau ninge, pentru textul de pe Acasă
function meteoScena(a){
  const c=a.cod,s={ploaie:M_PLOAIE[c]||0,zapada:M_ZAPADA[c]||0};
  // Cantitatea măsurată (mm sau cm pe oră) corectează intensitatea din cod
  if(s.ploaie&&a.ploaie>0)s.ploaie=mLim(Math.sqrt(a.ploaie/12),.1,1);
  if(s.zapada&&a.zapada>0)s.zapada=mLim(Math.sqrt(a.zapada/3),.15,1);
  s.lapovita=!!(s.ploaie||s.zapada)&&c<95&&a.ploaie>0&&a.zapada>0;
  s.furtuna=c>=95;s.grindina=c===96||c===99;s.inghet=[56,57,66,67].includes(c);
  s.viscol=s.zapada>=.3&&(a.vant>=40||a.rafale>=60);
  return s;
}
const mAre=x=>x!==null&&x!==undefined;
function vremeText(a){
  const s=meteoScena(a),c=a.cod,tare=(x,f)=>x>=.95?(f||' foarte puternică'):x>=.8?' puternică':x<.42?' slabă':'';
  let t=s.grindina?'furtună cu grindină':s.furtuna?'furtună':s.viscol?'viscol':s.lapovita?'lapoviță':c===56||c===57?'burniță înghețată':s.inghet?'ploaie înghețată':c>=51&&c<=55?'burniță'
    :s.zapada?'ninsoare'+tare(s.zapada):s.ploaie?'ploaie'+tare(s.ploaie,' torențială'):c===45||c===48?'ceață':c===0?'senin':c===1?'mai mult senin':c===2?'parțial noros':'înnorat';
  if(a.vant>=20&&!s.viscol)t+=`, vânt ${Math.round(a.vant)} km/h`;
  return t;
}

// Prognoza pentru ziua evenimentului, dacă e în următoarele 7 zile
function meteoEvHtml(e){
  if(!METEO||!e||!e.data||e.anulat||e.status==='Arhivat')return'';
  const z=METEO.zile[e.data];if(!z)return'';
  const ef=meteoEfect({cod:z.cod,zi:true,vant:0});
  return ` · <span title="Prognoza pentru ziua evenimentului (${esc(METEO.loc)})">${METEO_IC[ef]} ${Math.round(z.max)}°${z.ploaie>=30?` · ${z.ploaie}% ${ef==='zapada'?'ninsoare':'ploaie'}`:''}</span>`;
}

// Ora locului pentru care e vremea, ca text „AAAA-LL-ZZTHH:MM”
const meteoOraLoc=()=>new Date(Date.now()+(METEO&&mAre(METEO.dec)?METEO.dec:-new Date().getTimezoneOffset()*60)*1000).toISOString().slice(0,16);
const meteoOre=()=>METEO&&METEO.ore?METEO.ore.filter(o=>o.t.slice(0,13)>=meteoOraLoc().slice(0,13)).slice(0,12):[];
// Vremea de acum, lângă dată, pe Acasă; apăsată, arată orele următoare
function vremeHtml(){
  const a=METEO&&METEO.acum;if(!a||meteoOprit()||!mAre(a.temp))return'';
  const t=`${METEO_IC[meteoEfect(a)]} ${Math.round(a.temp)}°, ${vremeText(a)}${METEO.loc==='locația ta'?'':' în '+esc(METEO.loc)}`;
  return meteoOre().length?`<button type="button" class="vreme" data-act="vremeOre">${t} ${ic('chevron-right')}</button>`:`<span class="vreme">${t}</span>`;
}
MODALS.vreme=()=>{
  const a=METEO&&METEO.acum;if(!a)return null;const z=METEO.zile[meteoOraLoc().slice(0,10)]||{},prog=typeof calItems==='function'?calItems().filter(x=>x.ora&&!x.anul):[];
  return `<h1>Vremea${METEO.loc==='locația ta'?'':' în '+esc(METEO.loc)}</h1><p>${METEO_IC[meteoEfect(a)]} <b>${mAre(a.temp)?Math.round(a.temp)+'°, ':''}${esc(vremeText(a))}</b>${z.ras?`<br><span class="muted small">Soarele răsare la ${z.ras.slice(11)} și apune la ${z.apus.slice(11)}.</span>`:''}</p>
  <h3>Orele următoare</h3>${meteoOre().map(o=>{const p=prog.filter(x=>x.zi===o.t.slice(0,10)&&x.ora.slice(0,2)===o.t.slice(11,13));
    return `<div class="vora"><b>${o.t.slice(11)}</b><span>${METEO_IC[meteoEfect({cod:o.cod,zi:o.zi,vant:0})]}</span><span>${Math.round(o.temp)}°</span><span class="muted">${o.ploaie>=20?o.ploaie+'% precipitații':''}</span>${p.map(x=>`<span class="vprog">${esc(x.ora+' '+x.t)}</span>`).join('')}</div>`;}).join('')}
  <p class="muted small">Calculată de Open-Meteo pentru zona ta. O ploaie scurtă, pe un singur cartier, poate să lipsească.</p>`;
};

/* --- animația: un singur canvas fix, sub tot conținutul --- */
let MC=null,MX=null,MEF='',MP=[],MRAF=0,MFL=0,MFLT=0,MA=null,MST=[],METEO_PROBA=null;
const meteoAcum=()=>METEO_PROBA||(METEO&&METEO.acum);
const rnd=(a,b)=>a+Math.random()*(b-a);
function meteoMarime(){if(!MC)return;const r=Math.min(devicePixelRatio||1,1.5);MC.width=innerWidth*r;MC.height=innerHeight*r;MX.setTransform(r,0,0,r,0,0);}
addEventListener('resize',()=>{meteoMarime();if(MC&&faraMiscare())meteoDeseneaza(MEF,0);});

function meteoAnim(ef){
  MA=meteoAcum();if(METEO_PROBA)ef=meteoEfect(MA);else if(meteoOprit())ef='';
  if(ef===MEF&&(!ef||MC))return;
  MEF=ef;cancelAnimationFrame(MRAF);
  if(!ef){if(MC)MC.remove();MC=null;return;}
  if(!MC){MC=document.createElement('canvas');MC.id='meteo';MC.setAttribute('aria-hidden','true');
    MC.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';document.body.prepend(MC);MX=MC.getContext('2d');}
  meteoMarime();
  const W=innerWidth,H=innerHeight;
  const n={ploaie:Math.min(110,W/9),furtuna:Math.min(130,W/8),zapada:Math.min(140,W/5),nori:5,ceata:3,vant:7,stele:Math.min(80,W/10),soare:0}[ef]|0;
  MP=Array.from({length:n},()=>({x:rnd(0,W),y:rnd(0,H),v:rnd(.5,1),r:rnd(0,1),f:rnd(0,6.28)}));
  MST=Array.from({length:Math.min(80,W/10)|0},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(0,1),f:rnd(0,6.28)}));
  MFLT=performance.now()+rnd(5000,12000);
  if(faraMiscare()){meteoDeseneaza(ef,0);return;} // dispozitivul cere mai puțină mișcare: vremea rămâne, ca imagine fixă
  meteoDeseneaza(ef,performance.now()); // primul cadru apare imediat
  const pas=t=>{meteoDeseneaza(ef,t);MRAF=requestAnimationFrame(pas);};
  MRAF=requestAnimationFrame(pas);
}

function meteoDeseneaza(ef,t){
  const W=innerWidth,H=innerHeight,x=MX,lum=typeof temaLuminoasa==='function'&&temaLuminoasa();x.clearRect(0,0,W,H);
  // Soarele și luna stau în dreapta titlului; la cer parțial noros se văd printre nori
  const [ax,ay]=locAstru(W),liber=!!MA&&MA.cod<=2,printreNori=ef==='nori'||ef==='vant';
  if(liber&&!MA.zi&&printreNori)stele(MST.slice(0,MST.length/2),t,lum);
  if(ef==='stele')stele(MP,t,lum);
  if(liber&&!MA.zi&&(ef==='stele'||printreNori))luna(ax,ay,lum);
  if(ef==='soare'||(liber&&MA.zi&&printreNori)){
    const cx=ax+Math.sin(t/5000)*4,cy=ay+Math.cos(t/7000)*3,r=Math.max(W,H)*.45*(1+Math.sin(t/3000)*.04);
    const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,205,100,.22)');g.addColorStop(.4,'rgba(255,180,70,.08)');g.addColorStop(1,'rgba(255,180,70,0)');
    x.fillStyle=g;x.fillRect(0,0,W,H);
    soare(cx,cy,t,lum);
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
}

const locAstru=W=>W<900?[W-36,140]:[W-90,170];
function stele(l,t,lum){
  l.forEach(p=>{const a=.15+.55*Math.abs(Math.sin(t/1500+p.f));MX.fillStyle=lum?`rgba(120,100,40,${a*.6})`:`rgba(255,250,230,${a})`;MX.beginPath();MX.arc(p.x,p.y*.7,.5+p.r,0,6.28);MX.fill();});
}
function soare(cx,cy,t,lum){
  const x=MX,r=17;x.save();x.translate(cx,cy);
  x.save();x.rotate(t/16000);x.strokeStyle=lum?'rgba(226,150,20,.55)':'rgba(255,205,100,.45)';x.lineWidth=2;x.lineCap='round';
  for(let i=0;i<12;i++){const l=i%2?5:8;x.rotate(Math.PI/6);x.beginPath();x.moveTo(r+6,0);x.lineTo(r+6+l+Math.sin(t/900+i)*1.2,0);x.stroke();}x.restore();
  const g=x.createRadialGradient(-5,-5,1,0,0,r);g.addColorStop(0,lum?'#ffdf7a':'#fff0b8');g.addColorStop(1,lum?'#f2a92b':'#ffc24d');
  x.globalAlpha=.92;x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,6.28);x.fill();x.restore();
}
// Faza lunii, de la luna nouă din 6 ianuarie 2000: 0 = nouă, .5 = plină
const fazaLunii=ms=>((ms-Date.UTC(2000,0,6,18,14))/86400000/29.530588853%1+1)%1;
function luna(cx,cy,lum){
  const x=MX,r=19,f=mLim(MA&&MA.faza!==undefined?MA.faza:fazaLunii(Date.now()),.06,.94),q=Math.cos(2*Math.PI*f);
  const g=x.createRadialGradient(cx,cy,0,cx,cy,110);g.addColorStop(0,lum?'rgba(150,130,70,.18)':'rgba(230,232,255,.18)');g.addColorStop(1,'rgba(200,200,220,0)');x.fillStyle=g;x.fillRect(cx-110,cy-110,220,220);
  x.save();x.translate(cx,cy);if(f>.5)x.scale(-1,1); // în descreștere e luminată partea stângă
  x.fillStyle=lum?'rgba(120,115,100,.2)':'rgba(255,255,255,.09)';x.beginPath();x.arc(0,0,r,0,6.28);x.fill();
  x.beginPath();x.arc(0,0,r,-Math.PI/2,Math.PI/2);x.ellipse(0,0,Math.abs(q)*r,r,0,Math.PI/2,-Math.PI/2,q>0);x.fillStyle=lum?'#c9ae62':'#f6f1da';x.fill();
  x.clip();x.fillStyle=lum?'rgba(130,105,45,.28)':'rgba(150,145,125,.28)'; // petele lunii, doar pe partea luminată
  [[5,-7,4.5],[9,3,3.5],[3,8,3],[-6,-3,5],[-8,7,2.5]].forEach(([a,b,c])=>{x.beginPath();x.arc(a,b,c,0,6.28);x.fill();});
  x.restore();
}

let METEO_LA=0;
async function meteoPorneste(){
  // Ultima vreme cunoscută apare imediat și rămâne dacă serviciul nu răspunde; se reîncearcă după 2 minute
  if(!METEO){try{const c=JSON.parse(localStorage.getItem('uso_meteo')||'null');if(c&&Date.now()-c.t<43200000)METEO=c.m;}catch(e){}if(METEO)meteoArata();}
  METEO_LA=Date.now();
  try{await meteoIa();}catch(e){METEO_LA=Date.now()-METEO_LA_FIECARE+120000;console.warn('Vremea nu s-a putut încărca',e);}
  meteoArata();
}
let METEO_VAZUT='';
function meteoArata(){
  meteoAnim(meteoEfect(METEO&&METEO.acum));
  // Pagina se redesenează doar dacă s-a schimbat ce scrie, și nu peste un text început
  const v=METEO?vremeText(METEO.acum)+JSON.stringify([METEO.acum.temp,METEO.zile,METEO.loc]):'';
  if(METEO&&D&&v!==METEO_VAZUT&&(view==='events'||view==='dash'||modal&&modal.type==='event')){METEO_VAZUT=v;desenFundal();}
}
const meteoVerifica=()=>{if(D&&!document.hidden&&Date.now()-METEO_LA>METEO_LA_FIECARE)meteoPorneste();};
setInterval(meteoVerifica,30000);document.addEventListener('visibilitychange',meteoVerifica);
(function(){const t=setInterval(()=>{if(D){clearInterval(t);meteoPorneste();}},300);})();

/* --- proba, pentru VPI: orice vreme, fără să aștepți să se întâmple --- */
const METEO_PROBE=[['Senin, ziua',{cod:0,zi:true}],['Noapte senină',{cod:0}],['Noapte cu lună plină',{cod:0,faza:.5}],['Parțial noros, ziua',{cod:2,zi:true}],['Parțial noros, noaptea',{cod:2}],['Înnorat',{cod:3,zi:true}],
  ['Ploaie',{cod:63,zi:true}],['Furtună',{cod:95,zi:true}],['Ninsoare',{cod:73,zi:true}],['Ceață',{cod:45,zi:true}],['Vânt',{cod:1,zi:true,vant:40}]].map(([t,a])=>[t,Object.assign({zi:false,vant:5},a)]);
function meteoProba(i){
  let c=document.getElementById('meteoProba');
  if(i===null){METEO_PROBA=null;if(c)c.remove();}
  else{const n=METEO_PROBE.length,k=(i+n)%n;METEO_PROBA=METEO_PROBE[k][1];
    if(!c){c=document.createElement('div');c.id='meteoProba';c.setAttribute('role','status');document.body.appendChild(c);}
    c.innerHTML=`<button type="button" class="btn ghost sm" data-act="probaVreme" data-i="${k-1}" aria-label="Vremea anterioară">${ic('chevron-left')}</button><span>Probă: <b>${esc(METEO_PROBE[k][0])}</b></span><button type="button" class="btn ghost sm" data-act="probaVreme" data-i="${k+1}" aria-label="Vremea următoare">${ic('chevron-right')}</button><button type="button" class="btn sm" data-act="probaStop">Gata</button>`;}
  MEF='-';meteoAnim(meteoEfect(meteoAcum()));
}
Object.assign(ACTIONS,{
 vremeOre(){openModal({type:'vreme'});},
 probaVreme(el){modal=null;renderModal();meteoProba(Number(el.dataset.i));},
 probaStop(){meteoProba(null);},
});

// Setarea din Cont
function meteoContHtml(){
  return `<h3>Vremea</h3><label class="citem"><input type="checkbox" id="meteoToggle" ${pref('meteo')==='nu'?'':'checked'}> Arată vremea, mereu${METEO?` (${esc(METEO.loc)})`:''}</label>
  ${faraMiscare()?'<p class="muted small">Dispozitivul tău cere mai puțină mișcare, așa că fundalul stă pe loc.</p>':''}
  ${D.canAdminUsers&&!D.impersonating?`<div style="margin-top:8px"><button type="button" class="btn ghost sm" data-act="probaVreme" data-i="0">Probează vremea</button></div>`:''}
  <p class="muted small">Vremea vine de la Open-Meteo. Pentru vreme, locația ta se folosește doar pe acest dispozitiv; dacă nu o dai, se folosește ${esc(D.orasMeteo||'Oradea')}.</p>`;
}
document.addEventListener('change',e=>{
  if(e.target.id!=='meteoToggle')return;
  setPref('meteo',e.target.checked?'da':'nu');
});
