// 23_probleme.js — „Nu merge ceva”: omul alege ce se întâmplă, restul (dispozitiv, versiune, ultima eroare) vine singur. VPI le vede la clopoțel și în Panou admin.

const PROB_UNDE=[['dash','Acasă'],['cal','Calendar'],['tasks','Task-uri'],['votes','Voturi'],['','Altundeva']];
const PROB_CE=[['vede','Nu se vede'],['apas','Apăs și nu face nimic'],['greu','Merge greu'],['alt','Altceva']];
const probCe=k=>(PROB_CE.find(x=>x[0]===k)||PROB_CE[3])[1];
const probTitlu=p=>p.unde+': '+probCe(p.ce).toLowerCase();
const probPoate=()=>serverMin('8.6.0')&&!D.impersonating;

/* ---------- ce se adaugă singur ---------- */
let SITE_VER=(/\?v=([\d.]+)/.exec((document.querySelector('script[src*="00_core.js"]')||{}).src||'')||[])[1]||'';
function dispozitiv(ua=navigator.userAgent,atinge=navigator.maxTouchPoints||0){
  const a=/iPhone|iPod/.test(ua)?'iPhone':/iPad/.test(ua)||/Macintosh/.test(ua)&&atinge>1?'iPad':/Android/.test(ua)?(/Mobile/.test(ua)?'telefon Android':'tabletă Android'):/Windows/.test(ua)?'calculator Windows':/Macintosh/.test(ua)?'calculator Mac':/CrOS/.test(ua)?'Chromebook':/Linux/.test(ua)?'calculator Linux':'dispozitiv necunoscut';
  const b=/Edg(e|A|iOS)?\//.test(ua)?'Edge':/SamsungBrowser/.test(ua)?'Samsung Internet':/OPR\/|OPT\/|Opera/.test(ua)?'Opera':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':/AppleWebKit/.test(ua)&&/iPhone|iPad/.test(ua)?'Safari':'alt browser';
  return a+', '+b;
}
const probDet=()=>({disp:dispozitiv()+(matchMedia('(display-mode: standalone)').matches||navigator.standalone?', aplicația instalată':''),ver:SITE_VER,mod:simplu()?'Simplu':'Detaliat',err:ultimaEroare()});

/* ---------- fereastra omului ---------- */
MODALS.problema=m=>{
  if(!probPoate())return null;
  if(m.gata)return `<div class="prob-ok">${ic('check')}<h1>Trimis</h1><p>Te anunțăm la clopoțel când e rezolvat.</p><button class="btn" data-act="closeModal">Gata</button></div>`;
  const d=probDet(),al=(l,ales,act)=>l.map(([k,t])=>`<button type="button" class="${k===ales?'on':''}" aria-pressed="${k===ales}" data-act="${act}" data-k="${k}">${t}</button>`).join('');
  return `<h1>Nu merge ceva</h1><p class="muted" style="margin-top:0">Ajunge la VPI, la clopoțel.</p>
  <form data-form="problema" class="prob">
  <h3 id="prU">Unde?</h3><div class="calt pr" role="group" aria-labelledby="prU">${al(PROB_UNDE,m.unde,'probUnde')}</div>
  <h3 id="prC">Ce se întâmplă?</h3><div class="calt pr" role="group" aria-labelledby="prC">${al(PROB_CE,m.ce,'probCe')}</div>
  ${field(m.ce==='alt'?'Câteva cuvinte':'Câteva cuvinte (dacă vrei)',`<input name="text" maxlength="500" autocomplete="off" placeholder="ex. luna nu apare pe calculator" value="${esc(m.text||'')}">`)}
  <div class="prob-s small"><b>Se adaugă singur</b><div>${[d.disp,d.ver&&'versiunea '+d.ver,'modul '+d.mod].filter(Boolean).map(esc).join(' · ')}</div>${d.err?`<div>Ultima eroare: ${esc(d.err)}</div>`:''}<div class="muted">Fără locație și fără PIN.</div></div>
  <button class="btn">Trimite</button></form>`;
};

/* ---------- ce vede VPI ---------- */
const probLista=()=>D.impersonating?[]:D.probleme||[];
const probMele=()=>D.impersonating?[]:D.problemeMele||[];
const probNoi=()=>{const s=Number(localStorage.getItem(seenKey())||0);return probLista().filter(p=>p.la>s).length+probMele().filter(p=>p.rezLa>s).length;};
function candMs(ms){
  const zi=x=>new Date(x).toLocaleDateString('sv-SE'),z=zi(ms),d=new Date(ms),i=new Date();i.setDate(i.getDate()-1);
  return (z===zi(Date.now())?'azi':z===zi(i)?'ieri':d.toLocaleDateString('ro-RO',{day:'numeric',month:'long'}))+' la '+d.toLocaleTimeString('ro-RO',{hour:'2-digit',minute:'2-digit'});
}
const verMica=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return (x[i]||0)<(y[i]||0);return false;};
const probVeche=p=>!!(p.det.ver&&SITE_VER&&verMica(p.det.ver,SITE_VER));
const probCard=p=>`<div class="note prob-c"><b>${esc(probTitlu(p))}</b>${p.nr>1?` <span class="tag">de ${p.nr} ori</span>`:''}<div class="muted small">${esc(p.functie)}, ${candMs(p.la)}</div>
  ${p.text?`<p>„${esc(p.text)}”</p>`:''}
  <div class="small">${[p.det.disp,p.det.ver&&'versiunea '+p.det.ver,p.det.mod&&'modul '+p.det.mod].filter(Boolean).map(esc).join(' · ')}${probVeche(p)?' <b class="late">versiune veche</b>':''}</div>
  ${p.det.err?`<div class="small muted">Ultima eroare: ${esc(p.det.err)}</div>`:''}
  <div class="row"><button class="btn sm" data-act="probRezolvat" data-id="${esc(p.id)}">${ic('check')} Rezolvat</button><button class="btn ghost sm" data-act="probCopiaza" data-id="${esc(p.id)}">Copiază</button></div></div>`;
const probTitluri=l=>`<h3>Probleme anunțate <span class="muted small" style="white-space:nowrap">${l.length} de rezolvat</span></h3>`;
// La clopoțel: cele mai noi trei; toate sunt în Panou admin
function probNotif(){
  const l=probLista(),cate=D.canAdminUsers?3:l.length,s=Number(localStorage.getItem(seenKey())||0);
  return `${l.length?probTitluri(l)+l.slice(0,cate).map(probCard).join('')+(l.length>cate?`<div style="margin-bottom:16px"><button class="btn ghost sm" data-act="openAdmin">Vezi-le pe toate</button></div>`:''):''}
  ${probMele().map(p=>`<div class="nrow ${p.rezLa>s?'new':''}" data-act="openProblema"><div><b>S-a rezolvat: ${esc(probTitlu(p))}</b><div class="muted small">Dacă tot nu merge, apasă și anunță din nou.</div></div>${ic('check')}</div>`).join('')}`;
}
const probAdmin=()=>!serverMin('8.6.0')?'':probLista().length?probTitluri(probLista())+probLista().map(probCard).join(''):'<h3>Probleme anunțate</h3><p class="muted small" style="margin-top:-6px">Nimic de rezolvat.</p>';
const probText=p=>['Problemă în USO Management: '+probTitlu(p),p.text&&'„'+p.text+'”',p.functie+', '+candMs(p.la)+(p.nr>1?', de '+p.nr+' ori':''),
  [p.det.disp,p.det.ver&&'versiunea '+p.det.ver+(probVeche(p)?' (veche, acum e '+SITE_VER+')':''),p.det.mod&&'modul '+p.det.mod].filter(Boolean).join(', '),p.det.err&&'Ultima eroare: '+p.det.err].filter(Boolean).join('\n');

Object.assign(ACTIONS,{
 openProblema(){openModal({type:'problema',unde:PROB_UNDE.some(x=>x[0]===view)?view:'',ce:'',text:''});},
 probUnde(el){modal.text=vals($('#modal form')).text;modal.unde=el.dataset.k;renderModal();},
 probCe(el){modal.text=vals($('#modal form')).text;modal.ce=el.dataset.k;renderModal();},
 probRezolvat(el){const p=probLista().find(x=>x.id===el.dataset.id);if(!p)return;const toate=D.probleme.slice();
   const muta=()=>{D.probleme=(D.probleme||[]).filter(x=>x.id!==p.id);},inapoi=()=>{D.probleme=toate;renderApp();if(modal)renderModal();};
   muta();renderApp();renderModal();
   return cuAnulare('Rezolvat. Omul află la clopoțel.',()=>bgSync(()=>api('rezolvaProblema',{id:p.id},muta),inapoi),inapoi,muta);},
 async probCopiaza(el){const p=probLista().find(x=>x.id===el.dataset.id);if(!p)return;
   try{await navigator.clipboard.writeText(probText(p));toast('Text copiat');}catch(e){toast('Textul nu s-a putut copia.','err');}},
});
Object.assign(FORMS,{
 async problema(f){const m=modal,text=vals(f).text.trim();m.text=text;
   if(!m.ce)throw new Error('Alege ce se întâmplă.');
   if(m.ce==='alt'&&!text)throw new Error('Scrie în câteva cuvinte ce se întâmplă.');
   const loc=(TABS.find(x=>x[0]===view)||[])[1]||(view==='harta'?'Harta':'');
   const unde=m.unde?PROB_UNDE.find(x=>x[0]===m.unde)[1]:'Altundeva'+(loc&&!PROB_UNDE.some(x=>x[0]===view)?' ('+loc+')':'');
   await api('anuntaProblema',{unde,ce:m.ce,text,det:probDet()});
   if(modal===m){m.gata=true;renderModal();}else toast('Trimis. Te anunțăm la clopoțel când e rezolvat.');},
});
