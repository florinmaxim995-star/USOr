// 22_raport.js — task-urile care se închid cu un răspuns scurt și raportul mic al evenimentului, care se face singur din ele.

// t.cere = ce răspuns așteaptă task-ul, t.info = { v, t } = răspunsul. Lista e aceeași cu CERE din server.
const CERE={
  buget:{p:'cât, în lei',e:'Cât costă evenimentul, în lei',r:v=>'Buget: '+cati(v,'1 leu','lei')},
  bani:{p:'cât, în lei',e:'Cât s-a strâns din sponsorizări, în lei',r:v=>'Strânși: '+cati(v,'1 leu','lei')},
  oameni:{p:'câți au venit',e:'Câți oameni au venit',r:v=>cati(v,'Un om','oameni')},
  liber:{e:'Perioada e liberă?',l:[['liber','Liber'],['ocupat','Se suprapune']]},
  cum:{e:'Cum a fost?',l:[['super','Super','laugh'],['bine','Bine','smile'],['greu','Greu','frown']]}
};
const mii=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const cati=(n,unu,multi)=>n===1?unu:`${mii(n)} ${n!==0&&(n%100===0||n%100>19)?'de ':''}${multi}`;
// „4200”, „4.200”, „4 200 lei” → 4200; altceva → null
function dinNumar(s){
  const x=String(s||'').toLowerCase().replace(/\s|lei|ron/g,'');
  if(/^\d{1,3}([.,]\d{3})+$/.test(x))return Number(x.replace(/[.,]/g,''));
  return /^\d{1,8}([.,]\d{1,2})?$/.test(x)?Math.round(Number(x.replace(',','.'))):null;
}
const cereScurt=t=>!!t&&serverMin('8.2.0')&&!!CERE[t.cere]&&!t.info;                         // se închide cu un răspuns, nu cu o bifă
const potScurt=t=>cereScurt(t)&&!CLOSED.includes(t.status)&&t.status!=='Propunere'&&canEditTask(t);
const infoText=t=>{const c=t.info&&CERE[t.cere];if(!c)return'';return c.l?(c.l.find(x=>x[0]===t.info.v)||['',''])[1]+(t.info.t?'. La anul: '+t.info.t:''):c.r(t.info.v);};
// Ce s-a scris și nu s-a trimis rămâne aici dacă pagina se redesenează
const CIORNE={},ciorna=id=>CIORNE[me().email+'|'+id]||{};
const scrieCiorna=(id,x)=>{const k=me().email+'|'+id;CIORNE[k]=Object.assign(CIORNE[k]||{},x);};

// Același control în listă, pe Acasă și pe pagina task-ului
function scurtHtml(t){
  const c=CERE[t.cere],id=esc(t.id),x=ciorna(t.id),v=x.v!==undefined?x.v:t.info?t.info.v:'';
  const ok=`<button type="button" class="btn sm qi-ok" data-act="scurtGata" data-id="${id}">${ic('check')} Gata</button>`;
  if(!c.l)return `<div class="qi" data-act="scurtNimic"><input class="qi-n" inputmode="numeric" autocomplete="off" maxlength="14" data-scurt="v" data-id="${id}" value="${esc(v)}" placeholder="${c.p}" aria-label="${c.e}">${ok}</div>`;
  const cum=t.cere==='cum';
  return `<div class="qi" data-act="scurtNimic" role="group" aria-label="${c.e}">${c.l.map(([k,n,i])=>`<button type="button" class="btn ghost sm ${i?'qi-f':''} ${v===k?'on':''}" ${cum?`aria-pressed="${v===k}"`:''} data-act="scurtAlege" data-id="${id}" data-v="${k}">${i?ic(i):''}<span>${n}</span></button>`).join('')}${cum&&v?`<input class="qi-t" maxlength="200" data-scurt="t" data-id="${id}" value="${esc(x.t!==undefined?x.t:(t.info&&t.info.t)||'')}" placeholder="La anul… (dacă vrei)" aria-label="Ce facem altfel la anul, opțional">${ok}`:''}</div>`;
}
// Pe pagina task-ului: controlul, apoi răspunsul, care se poate schimba până se închide evenimentul
function scurtBox(t){
  if(!serverMin('8.2.0')||!CERE[t.cere]||t.status==='Propunere')return'';
  const gata=CLOSED.includes(t.status),pot=canEditTask(t)&&t.status!=='Arhivat'&&!(gata&&D.impersonating);
  if(pot&&(gata?modal.scurt||!t.info:cereScurt(t)))return `<p class="qi-e">${CERE[t.cere].e}</p>${scurtHtml(t)}`;
  return t.info?`<p>${t.cere==='cum'?ic(CERE.cum.l.find(x=>x[0]===t.info.v)[2])+' ':''}<b>${esc(infoText(t))}</b>${pot?` <button class="btn ghost sm" data-act="scurtSchimba">${ic('pencil')} Schimbă</button>`:''}</p>`:'';
}
// Mutat pe tablă la „Finalizat” sau cu toți pașii bifați: deschide task-ul, unde se răspunde. true = a oprit închiderea.
function opresteScurt(id){
  const t=taskById(id);if(!cereScurt(t)||CLOSED.includes(t.status))return false;
  renderApp();if(!(modal&&modal.type==='task'&&modal.id===id))openModal({type:'task',id,editing:false});else{modal.editing=false;renderModal();}
  toast(CERE[t.cere].e+(CERE[t.cere].e.endsWith('?')?'':'?')+' Răspunsul închide task-ul.');return true;
}
function trimiteScurt(id,info){
  const t=taskById(id);if(!t)return;const gata=CLOSED.includes(t.status);if(modal)modal.scurt=false;
  const muta=()=>patchTask(id,x=>{x.info=info;if(!gata)x.status='Finalizat';}),snap=muta(),inapoi=()=>patchTask(id,x=>{Object.assign(x,snap);if(!snap.info)delete x.info;});
  return cuAnulare(gata?'Răspuns schimbat':'Task finalizat',()=>bgSync(()=>api('setInfo',{idTask:id,...info},muta).then(r=>{delete CIORNE[me().email+'|'+id];return r;}),inapoi),inapoi,muta);
}
Object.assign(ACTIONS,{
 scurtNimic(){},
 scurtSchimba(){modal.scurt=true;renderModal();},
 scurtAlege(el){
   const id=el.dataset.id,t=taskById(id),v=el.dataset.v;if(!t)return;
   if(t.cere!=='cum')return trimiteScurt(id,{v});
   scrieCiorna(id,{v});const q=el.closest('.qi'),n=document.createElement('div');n.innerHTML=scurtHtml(t);q.replaceWith(n.firstElementChild);
 },
 scurtGata(el){
   const id=el.dataset.id,t=taskById(id),q=el.closest('.qi');if(!t)return;
   if(t.cere==='cum'){const x=ciorna(id),tx=$('.qi-t',q).value.trim(),v=x.v||(t.info&&t.info.v);return trimiteScurt(id,tx?{v,t:tx}:{v});}
   const i=$('.qi-n',q),v=dinNumar(i.value);
   if(v===null||v>(t.cere==='oameni'?1e5:1e7)){toast(i.value.trim()?'Scrie doar numărul, de exemplu 4200.':CERE[t.cere].e+'?','err');i.focus();return;}
   return trimiteScurt(id,{v});
 },
});
document.addEventListener('input',e=>{const x=e.target.dataset;if(x&&x.scurt)scrieCiorna(x.id,{[x.scurt]:e.target.value});});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.scurt){e.preventDefault();$('.qi-ok',e.target.closest('.qi')).click();}});

/* ---------- raportul evenimentului ---------- */
const raportBtn=e=>serverMin('8.2.0')&&!D.limitat?`<button class="btn ghost sm" data-act="openRaport" data-id="${esc(e.id)}">${ic('list-checks')} Raport</button>`:'';
const RAP_IC={super:'laugh',bine:'smile',greu:'frown',oameni:'users',sala:'map-pin',buget:'banknote',bani:'banknote',sponsori:'gift',voluntari:'users',suprapus:'triangle-alert',materiale:'image',gata:'list-checks',idee:'lightbulb'};
MODALS.raport=m=>{
  const e=evById(m.id);if(!e||D.limitat)return null;
  const cap=`<button class="btn ghost sm" data-act="openEvent" data-id="${esc(e.id)}" style="margin-bottom:10px">${ic('arrow-left')} Eveniment</button>`,titlu=(n,d)=>`<h1>${esc(n)}</h1>${d?`<p class="muted small">${fmtD(d)}</p>`:''}`,r=m.r;
  if(!r){
    if(m.err)return cap+titlu(e.nume,e.data)+`<p class="err">${esc(m.err)}</p><button class="btn ghost" data-act="openRaport" data-id="${esc(e.id)}">Încearcă din nou</button>`;
    if(!m.cerut){m.cerut=true;api('getRaport',{idEv:m.id}).then(x=>{m.r=x.raport;},x=>{m.err=x.message||'Nu am putut aduce raportul.';}).then(()=>{if(modal===m)renderModal();});}
    return cap+titlu(e.nume,e.data)+'<p class="muted" role="status">Se face raportul…</p>';
  }
  return `${cap}${titlu(r.nume,r.data)}<ul class="rap">${r.randuri.map(x=>`<li>${ic(RAP_IC[x.k]||'check')}<span>${x.l?esc(x.t)+': '+x.l.map(l=>linkA(l.u,l.t)).join(', '):esc(x.t)}</span></li>`).join('')}</ul>
  ${r.inPlus.length?`<h3>Task-uri în plus</h3><ul class="rap">${r.inPlus.map(x=>`<li>${ic('plus')}<span>${esc(x.t)}${x.d?`<small>${esc(x.d)}</small>`:''}</span></li>`).join('')}</ul>`:''}${e.linkRaport?`<p>${linkA(e.linkRaport,'Raportul în Google Docs')}</p>`:''}`;
};
Object.assign(ACTIONS,{
 openRaport(el){openModal({type:'raport',id:el.dataset.id});},
});
