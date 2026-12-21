// 21_harti.js — fundalul hărții: OpenFreeMap (gratuit, fără cont), desenat cu MapLibre GL (BSD-3), luminos sau negru după temă.
// MapLibre se încarcă doar când deschizi harta. Dacă dispozitivul sau serviciul nu îl poate afișa, rămâne harta OpenStreetMap.
const HARTA_STIL='https://tiles.openfreemap.org/styles/bright';
const HARTA_SURSE=['© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>','<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a>'];
let HARTA_RABDARE=12000,HARTA_FUNDAL=null,HARTA_TEMA='',HARTA_JSON='';

const incarcaScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Nu s-a încărcat '+src));};document.head.append(s);});
// Puntea caută window.L; site-ul are propriul L, așa că biblioteca se pune acolo doar cât se încarcă
const incarcaGl=Lf=>window.HARTA_GL||(window.HARTA_GL=(async()=>{
  await incarcaScript('js/maplibre-gl-5.24.2.js');const vechi=window.L;window.L=Lf;
  try{await incarcaScript('js/leaflet-maplibre-0.1.4.js');}finally{if(vechi===undefined)delete window.L;else window.L=vechi;}
})().catch(e=>{window.HARTA_GL=null;throw e;}));
const areWebgl=()=>{try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return false;const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();return true;}catch(e){return false;}};

// Varianta neagră: aceleași straturi, în culorile site-ului; drumurile mari sunt aurii
function hartaNeagra(l){
  const id=l.id,s=l['source-layer'],p=l.paint=l.paint||{};
  if(l.type==='background')p['background-color']='#16130e';
  else if(l.type==='fill'){
    p['fill-color']=s==='water'?'#173743':s==='park'||/grass|wood/.test(id)?'#1d2c1b':s==='building'?'#2b251b':/school|hospital/.test(id)?'#262017':/transportation|aeroway/.test(s)?'#29241b':'#1c1812';
    if(p['fill-outline-color'])p['fill-outline-color']=s==='building'?'#40372a':'#29241b';
  }else if(l.type==='line'){
    p['line-color']=s==='waterway'?'#1f4a5a':s==='boundary'?'#6b6150':/casing/.test(id)?'#0f0d09':/rail|cable/.test(id)?'#4d473b':id==='ferry'?'#2f6475':/motorway|trunk/.test(id)?'#c79a3c':/primary/.test(id)?'#b38d3d':/secondary|link/.test(id)?'#7f693a':/minor/.test(id)?'#4b4335':'#3c3629';
  }else if(l.type==='symbol'){
    if(/oneway/.test(id))p['icon-opacity']=.35;
    else if(!/shield/.test(id)){
      p['text-color']=/water/.test(s)?'#86bccd':s==='place'?'#f3ead6':s==='poi'?'#b9ae97':'#d9cdb0';p['text-halo-color']='#16130e';p['text-halo-width']=1.3;
      if(s==='poi')p['icon-opacity']=.7;
    }
  }
  return l;
}
// Numele în română, unde există
function hartaStil(json,neagra){
  const st=JSON.parse(json);
  st.layers=st.layers.filter(l=>!(l.paint&&l.paint['fill-pattern'])).map(l=>{
    if(l.layout&&/name:latin/.test(JSON.stringify(l.layout['text-field']||'')))l.layout['text-field']=['coalesce',['get','name:ro'],['get','name']];
    return neagra?hartaNeagra(l):l;
  });
  return st;
}
const hartaTema=()=>temaLuminoasa()?'luminos':'intunecat';
async function hartaFundal(){
  const tema=hartaTema(),Lf=HARTA.Lf;if(HARTA_TEMA===tema)return;HARTA_TEMA=tema;
  const pune=(strat,fel)=>{if(HARTA_TEMA!==tema)return false;if(HARTA_FUNDAL)HARTA_FUNDAL.remove();HARTA_FUNDAL=strat.addTo(HARTA);HARTA.getContainer().dataset.fundal=fel;return true;};
  const simplu=e=>{if(HARTA_TEMA===tema&&HARTA.getContainer().dataset.fundal!=='simplu-'+tema){console.warn('Harta simplă',e);pune(Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}),'simplu-'+tema);}};
  HARTA.getContainer().classList.toggle('noapte',tema!=='luminos');
  let gata=false;setTimeout(()=>{if(!gata)simplu(new Error('harta nu răspunde'));},HARTA_RABDARE);
  try{
    if(!areWebgl())throw new Error('fără WebGL');
    const [,json]=await Promise.all([incarcaGl(Lf),HARTA_JSON||fetch(HARTA_STIL).then(r=>{if(!r.ok)throw new Error('stil '+r.status);return r.text();})]);HARTA_JSON=json;
    const strat=Lf.maplibreGL({style:hartaStil(json,tema!=='luminos'),fadeDuration:0,attributionControl:{customAttribution:HARTA_SURSE[1]}});
    if(!pune(strat,'vector-'+tema))return;
    const gl=strat.getMaplibreMap();gl.on('load',()=>{gata=true;});gl.on('error',e=>{if(!gata&&HARTA_FUNDAL===strat)simplu(e.error);});
  }catch(e){gata=true;simplu(e);}
}
