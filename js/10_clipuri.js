// 10_clipuri.js — clipuri în cardul de vot (YouTube, TikTok, Instagram, Facebook, CapCut, Drive), încărcarea fișierelor
// și votul „Alege varianta”.

(function(){const s=document.createElement('style');s.textContent=`
.vc-clip{aspect-ratio:9/16;max-height:70vh;margin:0 auto;background:#000}
.vc-clip.lat{aspect-ratio:16/9}
.vc-gol{aspect-ratio:16/9}
.var{border:1px solid var(--bd-soft);border-radius:var(--r2);padding:12px;background:var(--panel2);min-width:0}
.var.on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}
.var.win{border-color:var(--ok);box-shadow:0 0 0 1px var(--ok) inset}
.var .vc-media{border-radius:var(--r1);margin:8px 0}
.var-tx{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0}
.var-f{border:1px solid var(--bd-soft);border-radius:var(--r2);padding:12px;margin-bottom:10px}
.bife{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0 0 12px}
.bife input{width:auto}`;document.head.appendChild(s);})();

/* ---------- linkuri de clipuri ---------- */
const RE_CLIP=/^https?:\/\/(?:[\w-]+\.)*(?:youtube(?:-nocookie)?\.com|youtu\.be|tiktok\.com|instagram\.com|facebook\.com|fb\.watch|capcut\.(?:com|net))\//i;
const CLIP_NUME=[['YouTube',/youtu/i],['TikTok',/tiktok/i],['Instagram',/instagram/i],['Facebook',/facebook|fb\.watch/i],['CapCut',/capcut/i],['Google Drive',/google/i],['Canva',/canva/i]];
const esteClip=u=>RE_CLIP.test(String(u||''));
const numeClip=u=>{let h='';try{h=new URL(u).hostname;}catch(e){}return (CLIP_NUME.find(x=>x[1].test(h))||['link'])[0];};

// Adresa care se poate reda în pagină; null = doar butonul „Deschide”
function clipEmbed(u){
  const s=String(u||'');let m;if(!esteClip(s))return null;
  if((m=s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/i)))return {src:'https://www.youtube-nocookie.com/embed/'+m[1]+'?playsinline=1&rel=0',lat:!/\/shorts\//i.test(s)};
  if((m=s.match(/tiktok\.com\/(?:.*\/)?(?:video|v|embed)\/(\d{10,})/i)))return {src:'https://www.tiktok.com/player/v1/'+m[1]};
  if((m=s.match(/instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/i)))return {src:`https://www.instagram.com/${/^p$/i.test(m[1])?'p':'reel'}/${m[2]}/embed/`};
  if(/facebook\.com\/(?:watch|reel|[^/]+\/videos|video\.php|[^/]+\/posts)|fb\.watch\//i.test(s))return {src:'https://www.facebook.com/plugins/video.php?show_text=false&href='+encodeURIComponent(s),lat:!/\/reel\//i.test(s)};
  return null;
}
const clipFrame=src=>`<iframe src="${esc(src)}" loading="lazy" allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#000"></iframe>`;
const deschide=(u,text)=>`<a class="btn ghost sm" href="${safeUrl(u)}" target="_blank" rel="noopener noreferrer" style="margin-top:8px" onpointerdown="event.stopPropagation()">${text||''+ic('link')+' Deschide în '+esc(numeClip(u))}</a>`;

// Player + buton „Deschide” pentru orice sursă de clip (și pentru Drive/Canva)
function clipHtml(u,poza){
  const e=clipEmbed(u),g=driveInfo(u);let box;
  if(e)box=`<div class="vc-media vc-clip${e.lat?' lat':''}">${clipFrame(e.src)}</div>`;
  else if(poza)box=mediaPreviewHtml(u);
  else if(g&&g.kind==='file')box=`<div class="vc-media vc-clip">${clipFrame(g.embed)}</div>`;
  else if(g||isCanvaUrl(u))box=mediaPreviewHtml(u);
  else if(esteClip(u))box=`<div class="vc-media vc-gol">${mediaMsg(ic('play')+' Clipul de pe '+esc(numeClip(u))+' nu se poate reda aici. Apasă „Deschide”.')}</div>`;
  else if(/\.(mp4|webm|mov)(\?|$)/i.test(u))box=`<div class="vc-media vc-clip"><video src="${esc(u)}" controls playsinline style="width:100%;height:100%"></video></div>`;
  else box=mediaPreviewHtml(u);
  return box+deschide(u,numeClip(u)==='link'?''+ic('link')+' Deschide linkul':'');
}
const clipTask=t=>t.link?clipHtml(t.link):t.det&&t.det.whatsapp?`<div class="vc-media vc-gol">${mediaMsg(ic('smartphone')+' Uită-te pe WhatsApp. Clipul a fost trimis pe grup.')}</div>`:'';

// Etichetele materialului: urgent, versiune de lucru / finală, premium
function eticheteVot(t){
  const d=t.det||{},l=[];
  if(d.urgent)l.push('<span class="badge s-bad">'+ic('flame')+' urgent</span>');
  if(d.stadiu)l.push(`<span class="badge s-prog">${d.stadiu==='finala'?'Finală':'Versiune de lucru'}</span>`);
  if(d.premium)l.push('<span class="badge s-mod">'+ic('triangle-alert')+' conține elemente premium</span>');
  return l.join(' ');
}
const numeDupaEmail=e=>(D.allUsers.find(u=>u.email===e)||{}).nume||e;
// Când se încheie votul, pe scurt
function regulaVot(t){
  if(!t.lipsa)return'';
  const n=t.lipsa.length,cine=n?`Mai ${n===1?'trebuie să voteze':'au de votat'}: ${t.lipsa.map(e=>esc(numeDupaEmail(e))).join(', ')}.`:'';
  const d=t.det||{};
  return (d.faza==='departajare'?'Egalitate: aleg Președintele, VPI, VPE și cine a propus. La 2–2 decide Președintele. '
    :d.urgent?'Urgent: se încheie cu '+ic('heart','inimă')+' de la Președinte și încă 2 din Birou sau Secretariat (după 24 de ore fără Președinte, contează VPI) ori după ce votează toți. '
    :'Se încheie după ce votează toți cei cu drept de vot. ')+cine;
}
const bifaUrgent=on=>`<label class="citem"><input type="checkbox" name="urgent" ${on?'checked':''}><span>${ic('flame')} Urgent</span></label>`;
const bifeClip=d=>`${field('Stadiu',`<select name="stadiu">${opts([['lucru','Versiune de lucru'],['finala','Finală']],(d||{}).stadiu||'lucru')}</select>`)}<div class="bife"><label class="citem"><input type="checkbox" name="premium" ${d&&d.premium?'checked':''}><span>Conține elemente premium</span></label></div>`;

/* ---------- încărcarea fișierelor ---------- */
const CLIP_MAX=50*1024*1024, CLIP_TIP=/^(video\/(mp4|quicktime|webm|3gpp|x-m4v|mpeg|x-matroska)|image\/(png|jpe?g|webp|gif))$/;
const ACCEPT_CLIP='video/mp4,video/quicktime,video/webm,video/3gpp,video/x-m4v,video/x-matroska';
function verificaClip(f){
  if(!CLIP_TIP.test(f.type))throw new Error('„'+f.name+'”: acceptăm clipuri MP4, MOV, WEBM, 3GP, MKV sau imagini PNG, JPG, WEBP, GIF.');
  if(f.size>CLIP_MAX)throw new Error('„'+f.name+'” are '+Math.ceil(f.size/1048576)+' MB. Limita este 50 MB.');
  if(f.type==='image/gif'&&f.size>MAX_UPLOAD)throw new Error('„'+f.name+'” depășește 10 MB, limita pentru imagini.');
}
// Până la 10 MB pleacă dintr-o bucată; peste, pe bucăți. Întoarce linkul din Drive.
async function incarcaClip(f,spune){
  f=await micsoreaza(f);
  verificaClip(f);const p=spune||(()=>{});
  if(f.size<=MAX_UPLOAD){p('Se încarcă…');return (await api('incarcaFisier',{fileName:f.name,mimeType:f.type,base64:await citesteB64(f)})).link;}
  const s=await api('clipStart',{fileName:f.name,mimeType:f.type,marime:f.size});
  for(let de=0;de<f.size;){
    p('Se încarcă… '+Math.floor(de*100/f.size)+'%');
    const b=f.slice(de,de+s.bucata),base64=await citesteB64(b);let r;
    for(let k=0;;k++){try{r=await api('clipBucata',{id:s.id,de,base64});break;}catch(e){if(k>=1||e.extra)throw e;}} // o reîncercare dacă a căzut netul
    if(r.gata){p('Încărcat');return r.link;}
    de+=b.size;
  }
  throw new Error('Încărcarea nu s-a terminat. Încearcă din nou.');
}
const spuneIn=sel=>text=>{const e=$(sel);if(e)e.textContent=text;};

/* ---------- „Alege varianta” ---------- */
let NIC_OPEN='';
const variantaDupaId=(t,id)=>(t.variante||[]).find(v=>v.id===id);
const numeVarianta=(t,id)=>id==='niciuna'?'Niciuna, refaceți':(variantaDupaId(t,id)||{}).titlu||'?';

function varCard(t,v,o){
  const a=t.alegerea&&t.alegerea.varianta===v.id,mea=v.autor===me().email;
  return `<div class="var ${a?'on':''} ${o.win?'win':''}"><b>${esc(v.titlu)}</b>${o.win?' <span class="badge s-ok">câștigătoare</span>':''}<div class="muted small">${mea?'varianta ta':'de '+esc(numeDupaEmail(v.autor))}${o.voturi!==undefined?` · ${o.voturi} ${o.voturi===1?'vot':'voturi'}`:''}</div>
  ${v.link?clipHtml(v.link,v.sursa==='imagine'):''}${v.text?`<div class="var-tx">${esc(v.text)}</div>`:''}
  ${o.vot?(mea?'<p class="muted small" style="margin:8px 0 0">Nu îți poți alege propria variantă.</p>':`<button class="btn ${a?'':'ghost'}" style="margin-top:10px;width:100%" data-act="alegVar" data-id="${esc(t.id)}" data-v="${esc(v.id)}">${a?''+ic('check')+' Aleasă de tine':'Aleg asta'}</button>`):''}</div>`;
}
// Variantele rundei curente, cu butoane dacă omul poate vota
function varianteHtml(t){
  const d=t.det||{},vot=t.potVota,eg=d.faza==='departajare'?d.egalitate||[]:null;
  const l=(t.variante||[]).filter(v=>v.runda===(d.runda||1)&&(!eg||!vot||eg.includes(v.id))),nic=vot&&(!eg||eg.includes('niciuna')),a=t.alegerea&&t.alegerea.varianta==='niciuna';
  const r=t.status==='Aprobat'||t.status==='Arhivat'||t.status==='Modificări'?(t.runde||[]).slice(-1)[0]:null;
  return `<div class="var-l">${l.map(v=>varCard(t,v,{vot,win:d.castigator===v.id,voturi:r?r.voturi[v.id]||0:undefined})).join('')}</div>
  ${nic?`<div style="margin-top:12px">${NIC_OPEN===t.id?`<div class="var" data-scope="nic">${field('De ce nu merge niciuna? (min. 15 caractere, 3 cuvinte; motivul îl văd toți)',`<textarea name="motiv">${esc(a?t.alegerea.motiv:'')}</textarea>`)}<div class="row"><button class="btn" data-act="trimiteNic" data-id="${esc(t.id)}">Trimite „Niciuna, refaceți”</button><button class="btn ghost" data-act="inchideNic">Renunță</button></div></div>`
    :`<button class="btn ${a?'':'ghost'}" style="width:100%" data-act="alegNic" data-id="${esc(t.id)}">${a?''+ic('check')+' Ai ales „Niciuna, refaceți”':''+ic('x')+' Niciuna, refaceți'}</button>`}</div>`:''}`;
}
function rundeHtml(t){
  const r=t.runde||[];if(!r.length)return'';
  return r.slice().reverse().map(x=>{
    const top=Object.keys(x.voturi).sort((a,b)=>x.voturi[b]-x.voturi[a]);
    return `<h3>Rezultat${r.length>1||(t.det||{}).runda>1?' V'+x.n:''}</h3>${top.map(k=>`<div class="small" style="margin:4px 0"><b>${esc(numeVarianta(t,k))}</b> — ${x.voturi[k]} ${x.voturi[k]===1?'vot':'voturi'}</div>`).join('')}${x.motive.map(m=>`<div class="vote bad"><b>${esc(m.nume)}</b> — Niciuna${facutHtml(m)}<div class="muted">${esc(m.motiv)}${motivAdmin(m)}</div></div>`).join('')}${(x.inLocul||[]).map(m=>`<p class="muted small" style="margin:4px 0">${esc(m.nume)}: alegere ${esc(facutText(m).replace('făcut','făcută'))}</p>`).join('')}`;
  }).join('');
}
// Conținutul paginii unui vot „Alege varianta”
function variantaBox(t){
  const d=t.det||{},alMeu=t.respEmail===me().email||isMgr(),vechi=(t.variante||[]).filter(v=>v.runda<(d.runda||1));
  return `<div class="row" style="margin-bottom:8px">${eticheteVot(t)}${d.runda>1?`<span class="tag">V${d.runda}</span>`:''}${t.votPana&&t.status==='La vot'?votPanaHtml(t):''}</div>
  ${t.copy?`<p style="white-space:pre-wrap">${esc(t.copy)}</p>`:''}${t.status==='La vot'?`<p class="muted small">${regulaVot(t)} Rezultatul apare la final.</p>`:''}
  ${t.status==='Modificări'&&alMeu?`<div class="note">A câștigat „Niciuna, refaceți”. Citește motivele și pune variantele noi.<br><button class="btn sm" style="margin-top:8px" data-act="refaVar" data-id="${esc(t.id)}">Pune variantele noi (V${(d.runda||1)+1})</button></div>`:''}
  ${varianteHtml(t)}${rundeHtml(t)}
  ${vechi.length?`<details style="margin-top:10px"><summary class="muted small">Variante din rundele vechi (${vechi.length})</summary><div class="var-l" style="margin-top:8px">${vechi.map(v=>varCard(t,Object.assign({},v,{titlu:'V'+v.runda+' · '+v.titlu}),{})).join('')}</div></details>`:''}
  ${isMgr()&&t.status!=='Arhivat'?'<button class="btn danger sm" style="margin-top:14px" data-act="deleteTask">Șterge votul</button>':''}`;
}

async function trimiteAlegerea(id,varianta,motiv){
  const t=taskById(id);if(!t)return;
  const r=await api('alegeVarianta',{idTask:id,varianta,motiv:motiv||'',runda:(t.det||{}).runda||1,faza:(t.det||{}).faza||'vot'});
  NIC_OPEN='';await done('Alegere înregistrată'+(r.status&&r.status!=='La vot'?' · votul s-a încheiat':''));
}

// Câmpurile de variante, folosite la propunere și la refacere. Fișierele alese stau în modal.fis.
function campuriVariante(){
  const v=modal.v||{},n=modal.n||(modal.n=2),fis=modal.fis||{};
  return Array.from({length:n},(_,k)=>`<div class="var-f"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b>Varianta ${k+1}</b>${n>2?`<button type="button" class="btn ghost sm" data-act="scoateVar" data-k="${k}">${ic('x')} Scoate</button>`:''}</div>
  ${field('Titlu',`<input name="vt${k}" maxlength="100" value="${esc(v['vt'+k])}" placeholder="ex. Afiș albastru">`)}${field('Link (YouTube, Drive, Canva, TikTok…)',`<input type="url" name="vl${k}" value="${esc(v['vl'+k])}" placeholder="https://…">`)}
  ${field('Sau un fișier (clip până la 50 MB, imagine până la 10 MB)',`<input type="file" data-fis="${k}" accept="image/png,image/jpeg,image/webp,image/gif,${ACCEPT_CLIP}">`)}${fis[k]?`<p class="small" style="margin:-6px 0 8px">Ales: ${esc(fis[k].name)}</p>`:''}
  ${field('Sau un text',`<textarea name="vx${k}" style="min-height:60px">${esc(v['vx'+k])}</textarea>`)}${field('Făcută de',`<select name="va${k}">${D.allUsers.map(u=>`<option value="${esc(u.email)}"${u.email===(v['va'+k]||me().email)?' selected':''}>${esc(cineU(u))}</option>`).join('')}</select>`)}</div>`).join('')
  +(n<6?'<button type="button" class="btn ghost sm" data-act="adaugaVar" style="margin-bottom:12px">+ Încă o variantă</button>':'')+'<p class="small muted" id="stareInc"></p>';
}
const tineVariante=()=>{const f=$('#modal form');if(f)modal.v=Object.assign(modal.v||{},vals(f));};
async function variantePregatite(v){
  const out=[],fis=modal.fis||{};
  for(let k=0;k<modal.n;k++){const x={titlu:v['vt'+k]||'',link:(v['vl'+k]||'').trim(),text:v['vx'+k]||'',autor:v['va'+k]};
    if(!x.link&&!x.text.trim()&&!fis[k])throw new Error('Varianta '+(k+1)+': pune un link, un fișier sau un text.');if(fis[k]&&!x.link)verificaClip(fis[k]);out.push(x);}
  for(let k=0;k<out.length;k++)if(fis[k]&&!out[k].link){out[k].imagine=/^image/.test(fis[k].type);out[k].link=await incarcaClip(fis[k],t=>spuneIn('#stareInc')('Varianta '+(k+1)+': '+t));}
  return out;
}
function formVarianta(){
  const v=modal.v||{},o=D.varOre||[12,72,48],evs=D.events.filter(e=>e.status!=='Arhivat').map(e=>[e.id,e.nume]);
  return `<form data-form="propuneVar">${field('Titlu',`<input name="titlu" maxlength="150" required value="${esc(v.titlu)}" placeholder="ex. Afișul pentru Bal">`)}${field('Descriere comună (opțional)',`<textarea name="descriere">${esc(v.descriere)}</textarea>`)}
  ${campuriVariante()}<div class="two">${field(`Cât durează votul (${o[0]}–${o[1]} ore)`,`<input type="number" name="ore" min="${o[0]}" max="${o[1]}" step="1" required value="${esc(v.ore||o[2])}">`)}${evs.length?field('Eveniment','<select name="idEv">'+opts([['GENERAL','Fără eveniment'],...evs],v.idEv||'GENERAL')+'</select>'):''}</div>
  <div class="bife">${bifaUrgent(v.urgent)}</div><p class="muted small">Fiecare alege o variantă sau „Niciuna, refaceți”. Rezultatul e ascuns până la final. Votul se încheie când au ales toți; după termen, votul devine obligatoriu.</p><button class="btn">Trimite la vot</button></form>`;
}
MODALS.refaVar=m=>{const t=taskById(m.id);return t?`<h1>Variante noi</h1><p class="muted small">${esc(t.titlu)} · runda V${((t.det||{}).runda||1)+1}</p><form data-form="refaVar">${campuriVariante()}<button class="btn">Pornește runda nouă</button></form>`:null;};

document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.fis;if(k===undefined||!modal)return;modal.fis=modal.fis||{};
  const f=e.target.files[0];if(!f){delete modal.fis[k];return;}try{verificaClip(f);modal.fis[k]=f;}catch(x){e.target.value='';delete modal.fis[k];toast(x.message,'err');}});

Object.assign(ACTIONS,{
 alegVar(el){NIC_OPEN='';return run(el,()=>trimiteAlegerea(el.dataset.id,el.dataset.v));},
 alegNic(el){NIC_OPEN=el.dataset.id;redeseneaza();const o=$('[data-scope=nic] textarea');if(o)o.focus();},
 inchideNic(){NIC_OPEN='';redeseneaza();},
 trimiteNic(el){return run(el,()=>{const m=vals(el.closest('[data-scope]')).motiv.trim();if(m.length<15||m.split(/\s+/).length<3)throw new Error('Scrie de ce nu merge niciuna (minim 15 caractere, 3 cuvinte).');return trimiteAlegerea(el.dataset.id,'niciuna',m);});},
 adaugaVar(){tineVariante();modal.n=Math.min(6,modal.n+1);renderModal();},
 scoateVar(el){tineVariante();const k=Number(el.dataset.k),v=modal.v,f=modal.fis||{};
   for(let i=k;i<modal.n-1;i++){['vt','vl','vx','va'].forEach(p=>{v[p+i]=v[p+(i+1)];});if(f[i+1])f[i]=f[i+1];else delete f[i];}
   ['vt','vl','vx','va'].forEach(p=>delete v[p+(modal.n-1)]);delete f[modal.n-1];modal.n--;renderModal();},
 refaVar(el){openModal({type:'refaVar',id:el.dataset.id,n:2,v:{},fis:{}});},
 // Clip pus pe un task deja creat (ex. „Clip de promovare”)
 clipTask(el){return run(el,async()=>{const t=curTask(),v=vals(el.closest('[data-scope]')),f=(modal.fis||{}).clip;
   if(!v.qlink&&!f&&!v.whatsapp)throw new Error('Pune un link, un fișier sau bifează „Uită-te pe WhatsApp”.');
   const link=v.qlink||(f?await incarcaClip(f,spuneIn('#stareInc')):'');
   await api('updateTask',Object.assign({idTask:t.id,stadiu:v.stadiu,premium:!!v.premium,urgent:!!v.urgent,whatsapp:!link},link?{link}:{status:'La vot'}));
   if(modal)modal.fis={};await done('Trimis la vot');});},
});
Object.assign(FORMS,{
 async propuneVar(f){const v=vals(f),variante=await variantePregatite(v);await api('propuneVariante',{titlu:v.titlu,descriere:v.descriere,ore:Number(v.ore),idEv:v.idEv||'GENERAL',urgent:!!v.urgent,variante});modal=null;renderModal();await done('Trimis la vot');},
 async refaVar(f){const id=modal.id,variante=await variantePregatite(vals(f));await api('refaVariante',{idTask:id,variante});modal={type:'task',id};renderModal();await done('Runda nouă a pornit');},
});
