// 19_reactii.js — reacții la mesajele din discuții: apeși lung pe mesaj (sau pe fața mică de sub el) și alegi.

const RX=['❤️','👍','😂','🎉','👀','✅'];
let RX_DES=0,RX_LANT=Promise.resolve(); // mesajul cu alegerea deschisă; reacțiile pleacă pe rând
const rxMesaj=r=>D.chat.find(c=>c.row===Number(r));
const rxNume=e=>e===me().email?'Tu':(D.allUsers.find(u=>u.email===e)||{}).nume||'Un coleg';

function rxHtml(c){
  if(!c.row||!serverMin('7.7.0'))return'';
  const r=c.rx||[],pot=!D.impersonating,des=pot&&RX_DES===c.row,gr=RX.map(e=>[e,r.filter(x=>x.r===e)]).filter(x=>x[1].length);
  if(!pot&&!gr.length)return'';
  const al=(r.find(x=>x.e===me().email)||{}).r;
  return `<div class="rx" data-row="${c.row}">${gr.map(([e,l])=>`<button type="button" class="rxc ${al===e?'on':''}" data-act="reactie" data-e="${e}" ${pot?'':'disabled'} aria-pressed="${al===e}" title="${esc(l.map(x=>rxNume(x.e)).join(', '))}">${e} ${l.length}</button>`).join('')}${pot?`<button type="button" class="rxp" data-act="rxDes" aria-expanded="${des}" aria-label="Reacționează" title="Reacționează">🙂</button>`:''}${des?`<div class="rxa">${RX.map(e=>`<button type="button" class="${al===e?'on':''}" data-act="reactie" data-e="${e}" aria-label="${e}">${e}</button>`).join('')}<button type="button" class="rxt" data-act="rxCopie">Copiază textul</button>${gr.length?`<p class="small muted">${gr.map(([e,l])=>e+' '+esc(l.map(x=>rxNume(x.e)).join(', '))).join('<br>')}</p>`:''}</div>`:''}</div>`;
}
// Se redesenează doar rândul de reacții, ca să nu se piardă mesajul pe care îl scrii
function rxDeseneaza(...randuri){randuri.forEach(r=>{const c=r&&rxMesaj(r);if(c)$$(`.rx[data-row="${r}"]`).forEach(e=>{e.outerHTML=rxHtml(c);});});}
function rxDeschide(r){const v=RX_DES;RX_DES=v===r?0:r;rxDeseneaza(v,r);}

Object.assign(ACTIONS,{
 rxDes(el){rxDeschide(Number(el.closest('.rx').dataset.row));},
 reactie(el){
  const row=Number(el.closest('.rx').dataset.row),c=rxMesaj(row),eu=me().email;if(!c||D.impersonating)return;
  const vechi=(c.rx||[]).find(x=>x.e===eu),nou=vechi&&vechi.r===el.dataset.e?'':el.dataset.e;
  const pune=v=>()=>{const m=rxMesaj(row);if(m&&m.data===c.data)m.rx=(m.rx||[]).filter(x=>x.e!==eu).concat(v||[]);};
  const muta=pune(nou&&{e:eu,r:nou,la:Date.now()});
  RX_DES=0;IN_DRUM.add(muta);muta();rxDeseneaza(row);
  return RX_LANT=RX_LANT.then(()=>api('reactie',{idTask:c.idTask,row,email:c.email,data:c.data,r:nou},muta)).catch(e=>{pune(vechi)();rxDeseneaza(row);toast(e.message,'err');}).finally(()=>IN_DRUM.delete(muta));
 },
 async rxCopie(el){
  const row=Number(el.closest('.rx').dataset.row),c=rxMesaj(row);
  try{await navigator.clipboard.writeText(c.mesaj);toast('Text copiat');}catch(e){toast('Textul nu s-a putut copia.','err');}
  RX_DES=0;rxDeseneaza(row);
 },
});

// Apăsare lungă pe mesaj
{let t=0,x=0,y=0;const stop=()=>{clearTimeout(t);t=0;};
 document.addEventListener('pointerdown',e=>{
  stop();const m=e.target.closest&&e.target.closest('.msg'),r=m&&$('.rx',m);
  if(!r||e.button>0||e.target.closest('button,a')||!$('.rxp',r))return;
  x=e.clientX;y=e.clientY;t=setTimeout(()=>{t=0;const n=Number(r.dataset.row);if(RX_DES!==n)rxDeschide(n);if(navigator.vibrate)navigator.vibrate(15);},450);
 });
 document.addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-x,e.clientY-y)>10)stop();});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,stop));document.addEventListener('scroll',stop,true);
}
// Cine a reacționat la mesajele mele, în lista de la clopoțel
const rxNoi=()=>D.chat.filter(c=>c.email===me().email).flatMap(c=>(c.rx||[]).filter(x=>x.e!==c.email).map(x=>({id:c.idTask,la:x.la,cine:rxNume(x.e),text:`${x.r} la „${c.mesaj.length>60?c.mesaj.slice(0,60)+'…':c.mesaj}”`})));
