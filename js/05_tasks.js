// 05_tasks.js — task-uri: board Kanban, listă, carusel/galerie poze, checklist, etichete, membri, șabloane de task, sidequest.

const SETTABLE=['De făcut','În lucru','La vot'];

// Linkuri Drive: ce fel de resursă e, imaginea ei (prima pagină la PDF/documente) și pagina care se poate afișa în aplicație.

function driveInfo(u){
  const s=String(u||'');
  if(!/^https?:\/\/(drive|docs)\.google\.com\//i.test(s))return null;
  const rk=(s.match(/[?&]resourcekey=([\w-]+)/i)||[])[1]||'',q=c=>rk?`${c}resourcekey=${rk}`:'';
  let m=s.match(/\/folders\/([\w-]{15,})/i);
  if(m)return {kind:'folder',embed:`https://drive.google.com/embeddedfolderview?id=${m[1]}${q('&')}#grid`};
  m=s.match(/\/forms\/(?:u\/\d+\/)?d\/((?:e\/)?[\w-]{15,})/i);
  if(m)return {kind:'form',embed:`https://docs.google.com/forms/d/${m[1]}/viewform?embedded=true`};
  const img=id=>`https://lh3.googleusercontent.com/d/${id}=w1600${q('?')}`;
  m=s.match(/\/(document|presentation|spreadsheets|drawings)\/(?:u\/\d+\/)?d\/([\w-]{20,})/i);
  if(m)return {kind:'doc',img:img(m[2]),embed:`https://${/^document$/i.test(m[1])?'drive.google.com/file':'docs.google.com/'+m[1].toLowerCase()}/d/${m[2]}/preview${q('?')}`};
  m=s.match(/\/file\/(?:u\/\d+\/)?d\/([\w-]+)/i)||s.match(/\/(?:open|uc|thumbnail)\?(?:[^#]*&)?id=([\w-]{15,})/i);
  return m?{kind:'file',img:img(m[1]),embed:`https://drive.google.com/file/d/${m[1]}/preview${q('?')}`}:null;
}
function imgSrcFor(u){const g=driveInfo(u);return g&&g.img||String(u||'');}
// Folderele, formularele și designurile Canva nu au o imagine a lor: se afișează ca pagină
const isFrameUrl=u=>isCanvaUrl(u)||esteClip(u)||['folder','form'].includes((driveInfo(u)||{}).kind);
const frameName=u=>isCanvaUrl(u)?'Deschide în Canva':esteClip(u)?'Deschide în '+numeClip(u):driveInfo(u).kind==='form'?'Deschide formularul':'Deschide folderul';
const mediaMsg=t=>`<div class="muted small" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px">${t}</div>`;
const frameHtml=(src,liber)=>`<iframe src="${esc(src)}" loading="lazy" allow="fullscreen" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff${liber?'':';pointer-events:none'}"></iframe>`;
function driveFail(img){img.insertAdjacentHTML('afterend',mediaMsg('Fișierul din Drive nu se poate afișa. În Drive: Share → General access → „Anyone with the link”.'));img.remove();}

const isCanvaUrl=u=>/^https?:\/\/((www\.)?canva\.com\/design\/|canva\.link\/)/i.test(String(u||''));
// Canva se lasă afișat într-o altă pagină doar la adresa …/design/ID/COD/view?embed. Un canva.link sau un link
// fără COD nu ajunge acolo (serverul desface canva.link la salvare), așa că întoarce null.

function canvaEmbedUrl(u){
  const m=String(u||'').match(/^https?:\/\/(?:www\.)?canva\.com\/design\/([\w-]+)\/([\w-]+)\/(?:view|watch|edit)/i);
  return m?`https://www.canva.com/design/${m[1]}/${m[2]}/view?embed`:null;
}
// Conținutul propriu-zis al previzualizării (fără cutia .vc-media din jur): embed live dacă e Canva,
// poză dacă e Drive/alt URL de imagine.

function mediaInnerHtml(link,liber){
  const canvaUrl=canvaEmbedUrl(link);
  if(canvaUrl)return frameHtml(canvaUrl,liber);
  if(isCanvaUrl(link))return mediaMsg('Designul Canva nu se poate afișa cu acest link. În Canva: Share → „Oricine cu linkul poate vizualiza” → Copy link, apoi pune linkul din nou.');
  const clip=clipEmbed(link);if(clip)return clipFrame(clip.src);
  if(esteClip(link))return mediaMsg(ic('play')+' Se vede doar în '+numeClip(link)+'. Apasă „Deschide”.');
  const g=driveInfo(link);
  if(g&&(g.kind==='folder'||g.kind==='form'||g.kind==='doc'&&liber))return frameHtml(g.embed,liber);
  if(g)return `<img src="${esc(imgSrcFor(link))}" alt="" draggable="false" style="object-fit:contain" onerror="driveFail(this)">`;
  return `<img src="${esc(imgSrcFor(link))}" alt="" draggable="false" onerror="this.parentElement.classList.add('broken')">`;
}
// Previzualizare pentru un singur link de resursă (fără carusel/navigare).

function mediaPreviewHtml(link){
  if(!link)return '';
  const isCanva=!!canvaEmbedUrl(link);
  return `<div class="vc-media${isCanva?' vc-canva':''}">${mediaInnerHtml(link,true)}</div>`;
}
// Scurtă notă despre cum se copiază corect linkul, ca să nu ajungă un link mort/privat/needitabil.

const LINK_HINT=`<details class="hint"><summary>Cum copiez linkul?</summary><p>Canva: <b>Share</b> → setează acces general pe „Oricine cu linkul poate <b>vizualiza</b>" (nu „poate edita") → <b>Copy link</b> (sau Download, dacă vrei doar poza) · Drive: click-dreapta pe fișier → <b>Share → General access → „Anyone with the link"</b>.</p></details>`;
// Un task poate avea mai multe poze/slide-uri (ex. carusel de Instagram): Link_Resursa + Galerie[].
// Caruselul arată unul singur pe rând, cu zone de atins în stânga/dreapta (ca la pozele de profil din
// Tinder), săgeți ‹ › peste imagine și puncte jos (ca la Instagram) — nu un rând de butoane cu text.

function mediaCarouselHtml(t,can,liber){
  if(t.tip==='Vot_Clip')return clipTask(t);
  const imgs=[t.link,...(t.galerie||[])].filter(Boolean);
  if(!imgs.length)return'';
  let i=GAL_IDX[t.id]||0; if(i>imgs.length-1)i=imgs.length-1; if(i<0)i=0;
  const multi=imgs.length>1;
  const tapL=multi&&i>0?`<div class="vc-tap l" data-act="galPrev" data-id="${esc(t.id)}" title="Poza anterioară"></div>`:'';
  const tapR=multi&&i<imgs.length-1?`<div class="vc-tap r" data-act="galNext" data-id="${esc(t.id)}" title="Poza următoare"></div>`:'';
  const arrows=multi?`<button type="button" class="vc-arrow l" data-act="galPrev" data-id="${esc(t.id)}" ${i===0?'disabled':''} aria-label="Anterior">${ic('chevron-left')}</button><button type="button" class="vc-arrow r" data-act="galNext" data-id="${esc(t.id)}" ${i===imgs.length-1?'disabled':''} aria-label="Următor">${ic('chevron-right')}</button>`:'';
  const dots=multi?`<div class="vc-dots">${imgs.map((_,k)=>`<span class="vc-dot${k===i?' on':''}" data-act="galGoto" data-id="${esc(t.id)}" data-idx="${k}"></span>`).join('')}</div>`:'';
  const delBtn=can?`<button type="button" class="vc-delicon" data-act="galRemove" data-id="${esc(t.id)}" data-idx="${i}" title="Șterge acest slide">${ic('trash-2')}</button>`:'';
  const g=driveInfo(imgs[i]),isCanva=isCanvaUrl(imgs[i]),embed=!!canvaEmbedUrl(imgs[i]);
  // Un singur material rămâne interactiv (paginare, zoom, „…” din Canva); în carusel atingerile rămân ale noastre
  const box=`<div class="vc-media${embed?' vc-canva':''}">${mediaInnerHtml(imgs[i],liber&&!multi)}${tapL}${tapR}${arrows}${dots}${delBtn}</div>`;
  // Buton clar, mereu vizibil, de deschis linkul direct (nu doar un textuleț mic) — merge mereu,
  // indiferent dacă previzualizarea de mai sus s-a afișat sau nu (ex. Canva partajat ca „editare”).
  const openBtn=`<a class="btn ghost sm" href="${safeUrl(imgs[i])}" target="_blank" rel="noopener noreferrer" style="margin-top:8px">${ic('link')} Deschide ${esteClip(imgs[i])?'în '+numeClip(imgs[i]):isCanva?'designul în Canva':g?(g.kind==='form'?'formularul':(g.kind==='folder'?'folderul':'fișierul')+' în Drive'):t.tip==='Vot_Formular'?'formularul':t.tip==='Vot_Text'?'linkul':'slide-ul '+(i+1)}</a>${liber&&g&&g.kind==='file'?` <button type="button" class="btn ghost sm" style="margin-top:6px" data-act="driveOpen" data-link="${esc(imgs[i])}">${ic('play')} Răsfoiește aici (PDF, video)</button>`:''}`;
  const canvaNote=embed?`<p class="muted small" style="margin:4px 0 0">Nu se vede graficul? Designul e privat: în Canva, Share → „Oricine cu linkul poate <b>vizualiza</b>”.</p>`:'';
  return `${box}${openBtn}${canvaNote}`;
}

function funcChips(){
  const byF={};D.allUsers.forEach(u=>{(byF[u.functie]=byF[u.functie]||{functie:u.functie,n:0}).n++;});
  const active=D.tasks.filter(x=>!CLOSED.includes(x.status));
  const rows=Object.keys(byF).sort().map(f=>({functie:f,count:active.filter(x=>x.respFunctie===f).length}));
  return `<div class="fchips">${rows.map(r=>`<div class="fchip ${F.functie===r.functie?'on':''}" data-act="pickFunc" data-f="${esc(r.functie)}">${esc(r.functie)}<b>${r.count}</b></div>`).join('')}</div>`;
}

function filteredTasks(){
  let t=tasksWithArchived().slice();
  if(F.q){const q=norm(F.q);t=t.filter(x=>norm(x.titlu+' '+x.respNume+' '+evName(x.idEv)).includes(q));}
  if(F.status)t=t.filter(x=>x.status===F.status);
  if(F.dept)t=t.filter(x=>x.dept===F.dept);
  if(F.ev)t=t.filter(x=>x.idEv===F.ev);
  if(F.mine&&!D.limitat)t=t.filter(eAlMeu);
  if(F.scope==='general')t=t.filter(x=>x.idEv==='GENERAL'||x.idEv==='SIDEQUEST');
  if(F.scope==='event')t=t.filter(x=>x.idEv!=='GENERAL'&&x.idEv!=='SIDEQUEST');
  if(F.functie)t=t.filter(x=>x.respFunctie===F.functie);
  return t;
}

const COLS=[
 {k:'todo',t:'De făcut',st:['De făcut','Cerere nouă'],set:'De făcut'},
 {k:'prog',t:'În lucru',st:['În lucru'],set:'În lucru'},
 {k:'vote',t:'La vot',st:['La vot','Modificări'],set:'La vot'},
 {k:'done',t:'Finalizat',st:['Finalizat','Aprobat','Respins'],set:null}
];

const colOf=s=>(COLS.find(c=>c.st.includes(s))||{}).k||'';

function postit(t){
  const closed=CLOSED.includes(t.status),can=canEditTask(t)&&!closed;
  const completable=can&&!VOTABLE.includes(t.tip)&&!CER_DATE.includes(t.tip)&&!cereScurt(t)&&t.status!=='Propunere';
  const dl=t.deadData?fmtD(t.deadData)+(t.deadOra?' '+esc(t.deadOra):''):'fără termen';
  return `<div class="pi ${pcls(t.dept||t.id)} ${can?'':'nodrag'}" style="--rot:${rot(t.id)}deg;position:relative" data-drag="${can?'1':''}" data-id="${esc(t.id)}" data-act="openTask">${completable?`<label class="pidone" title="Bifează ca finalizat"><input type="checkbox" aria-label="Bifează ca finalizat" data-act="quickDone" data-id="${esc(t.id)}"></label>`:''}<div class="pt">${esc(t.titlu)}</div>
  ${t.asteapta?`<div class="muted small">${ic('hourglass')} așteaptă ${esc(t.asteapta)}</div>`:''}<div class="pm">${mutareTag(t)}<span>${esc(evName(t.idEv))}</span><span>${esc(t.dept)}</span><span>${t.respNume?esc(t.respNume):'<i>Nealocat</i>'}</span><span class="${isOverdue(t)?'late':''}">${dl}</span>${t.alocatLa&&t.respEmail?`<span>${ic('clock')} ${ago(t.alocatLa)}</span>`:''}</div>
  ${statBtn(t,'st')}</div>`;
}

function boardView(t){
  t=t.filter(x=>showArch||x.status!=='Arhivat').sort(byDead);
  return `<div class="board">${COLS.map(c=>{const items=t.filter(x=>c.st.includes(x.status)),fin=c.k==='done';
    return `<div class="col" data-col="${c.k}"><h4>${c.t}<i>${items.length}</i></h4>${fin?`<div class="muted small" style="padding:16px;text-align:center">Trage aici ce e gata.${items.length?' Cele finalizate sunt strânse sub tablou.':''}</div>`:items.map(postit).join('')||'<div class="muted small" style="padding:16px;text-align:center">Nimic aici.</div>'}</div>`;}).join('')}</div>${finalizateHtml(t)}`;
}

function funcView(t){
  t=t.filter(x=>showArch||x.status!=='Arhivat');
  const byMail={};D.allUsers.forEach(u=>byMail[u.email]=u);
  const relevant=D.canSeeAll?D.allUsers:D.allUsers.filter(u=>u.email===me().email||t.some(x=>x.respEmail===u.email));
  const groups=relevant.map(u=>({k:u.email,title:u.functie,sub:u.nume+(u.dept?' · '+u.dept:''),items:t.filter(x=>x.respEmail===u.email)}));
  const un=t.filter(x=>!x.respEmail||!byMail[x.respEmail]);
  if(un.length)groups.push({k:'none',title:'Nealocate',sub:'Fără responsabil',items:un});
  return `<div class="fgrid">${groups.map(g=>{
    const act=g.items.filter(x=>!CLOSED.includes(x.status)).sort(byDead),fin=g.items.length-act.length,shown=act.slice(0,12);
    return `<div class="fpi ${pcls(g.k)}" style="--rot:${rot(g.k)}deg"><h5>${esc(g.title)}</h5><div class="sub">${esc(g.sub)} · ${act.length} active${fin?' · '+fin+' închise':''}</div>
    ${shown.length?`<ul>${shown.map(x=>`<li data-act="openTask" data-id="${esc(x.id)}"><span>${esc(x.titlu)}</span><small class="${isOverdue(x)?'late':''}">${x.deadData?fmtD(x.deadData):esc(x.status)}</small></li>`).join('')}</ul>`:'<div class="none">Niciun task activ.</div>'}
    ${act.length>12?`<div class="more">+ încă ${act.length-12} task-uri</div>`:''}</div>`;}).join('')}</div>${finalizateHtml(t)}`;
}

// Lista pe grupe de timp: ce arde e deschis, restul se deschide la cerere
const GRUPE=[['tarziu','Întârziate',1],['azi','Azi',1],['sapt','Următoarele 7 zile',1],['apoi','Mai târziu',0],['fara','Fără termen',0],['alt','Așteaptă pe altcineva',0]];
const GRUP_N={};let GRUP_PAS=15;
const filtreAlese=()=>[F.q,F.status,F.dept,F.ev,F.scope,F.functie].filter(Boolean).length;
function grupate(t){
  const g={};t.forEach(x=>{const n=x.deadData?zilePana(x.deadData):null,k=x.asteapta?'alt':n===null?'fara':n<0?'tarziu':n===0?'azi':n<=7?'sapt':'apoi';(g[k]=g[k]||[]).push(x);});
  const tot=filtreAlese()>0||t.length<=10;let vreuna=false;
  return GRUPE.filter(([k])=>g[k]).map(([k,titlu,des])=>{
    const l=g[k],n=GRUP_N[k]||GRUP_PAS,d=tot||sectDes('g-'+k,des||!vreuna);vreuna=true;
    return `<details class="sect grup" ${tot?'':`data-sect="g-${k}" data-d="${d?1:0}"`} ${d?'open':''}><summary><span class="${k==='tarziu'?'late':''}">${titlu}</span> <span class="muted small">${l.length}</span>${ic('chevron-down')}</summary><div>${l.slice(0,n).map(x=>taskRow(x)).join('')}${l.length>n?`<button class="btn ghost sm" data-act="grupMulte" data-k="${k}">Arată încă ${Math.min(GRUP_PAS,l.length-n)}</button>`:''}</div></details>`;}).join('');
}
function tasksList(){
  let t=filteredTasks();
  if(TM==='board')return boardView(t);
  if(TM==='func'&&!D.limitat)return funcView(t);
  if(!showArch)t=t.filter(x=>x.status!=='Arhivat');
  const fin=finalizateHtml(t);t=t.filter(x=>!CLOSED.includes(x.status));t.sort(byDead);
  if(CLOSED.includes(F.status))return fin||list([]);
  if(!t.length)return `<div class="empty">${ic('check')}${filtreAlese()?'Niciun task pentru filtrele alese.':F.mine?'Nu ai nimic de făcut acum.':'Niciun task deschis.'}</div>`+fin;
  return grupate(t)+fin;
}
const filtreText=()=>filtreAlese()?` (${filtreAlese()})`:'';
const filtreNr=()=>{const e=$('#fnr');if(e)e.textContent=filtreText();const s=$('#fsterge');if(s)s.classList.toggle('hide',!filtreAlese());};

function checklistBox(t,can){
  const items=t.checklist||[];
  const doneN=items.filter(x=>x.d).length, pct=items.length?Math.round(doneN*100/items.length):0;
  return `<h3>Checklist${items.length?` (${doneN}/${items.length})`:''}</h3>
  ${items.length?`<div class="bar" style="margin-bottom:8px"><i style="width:${pct}%"></i></div>`:''}
  <div class="clist">${items.length?items.map((x,i)=>`<label class="citem"><input type="checkbox" data-act="toggleCl" data-i="${i}" ${x.d?'checked':''} ${can?'':'disabled'}><span class="${x.d?'done':''}">${esc(x.t)}</span>${can?`<button class="del" data-act="delCl" data-i="${i}" title="Șterge">${ic('x')}</button>`:''}</label>`).join(''):'<p class="muted small">Niciun pas încă.</p>'}</div>
  ${can?`<div class="row" style="margin-top:6px"><input id="clnew" placeholder="Pas nou…" maxlength="140" style="flex:1"><button class="btn ghost sm" data-act="addCl">+ Adaugă</button></div>`:''}`;
}

function labelsBox(t,can){
  const all=Object.keys(D.labelColors||{});
  if(!all.length)return'';
  return `<h3>Etichete</h3><div class="labels">${all.map(l=>{
    const on=(t.etichete||[]).includes(l), col=D.labelColors[l];
    return `<span class="lchip ${on?'on':''}" ${can?`data-act="toggleLabel" data-l="${esc(l)}"`:''} style="--lc:${col}">${esc(l)}</span>`;
  }).join('')}</div>`;
}

function membersBox(t,can){
  const m=t.membri||[];
  return `<h3>Membri</h3><div class="members">${t.respNume?`<span class="mchip main">${esc(t.respNume)} (principal)</span>`:'<span class="muted small">Fără responsabil principal.</span>'}${m.map(x=>`<span class="mchip">${esc(x.nume)}${can?`<button class="x" data-act="rmMember" data-email="${esc(x.email)}" title="Scoate">${ic('x')}</button>`:''}</span>`).join('')}</div>
  ${can&&m.length<5?`<div class="row" style="margin-top:6px"><input id="memNew" list="whol2" placeholder="Adaugă membru (nume sau funcție)" autocomplete="off" style="flex:1"><datalist id="whol2">${D.allUsers.map(u=>`<option value="${esc(cineU(u))}"></option>`).join('')}</datalist><button class="btn ghost sm" data-act="addMember">+ Adaugă</button></div>`:''}`;
}

function mTask(t){
  const arch=t.status==='Arhivat', closed=CLOSED.includes(t.status), can=canEditTask(t)&&!arch, votable=VOTABLE.includes(t.tip);
  const editing=can&&!!modal.editing;
  const votes=votesForTask(t.id), active=votes.filter(isActiveVote), old=votes.filter(v=>!isActiveVote(v));
  const needed=['Edu_Descriere','Intl_Validare','Pres_Descriere'].includes(t.tip)?1:t.votPana&&t.votPana<Date.now()?2:3, inVote=votable&&['La vot','Modificări'].includes(t.status);
  // până la prima completare, termenul task-ului nu trebuie luat drept data formularului / promovării
  const pre=x=>closed?esc(x):'';
  const editBtn=can?`<button class="btn ghost sm" data-act="${editing?'cancelEditTask':'editTask'}">${editing?''+ic('x')+' Anulează':''+ic('pencil')+' Editează'}</button>`:'';
  let edit='';const plus=[];
  if(editing){
    if(t.tip==='HR_Formular') edit=`<h3>Formular HR</h3>${field('Link formular','<input type="url" name="link" value="'+esc(t.link)+'" placeholder="https://…">')}<div class="two">${field('Deschis până la (dată)','<input type="date" name="deadData" value="'+pre(t.deadData)+'">')}${field('Ora','<input type="time" name="deadOra" value="'+pre(t.deadOra)+'">')}</div><div class="row"><button class="btn" data-act="saveTask">Salvează și finalizează</button>${editBtn}</div>`;
    else if(t.tip==='Promo_Planificare') edit=`<h3>Planificare promo</h3><div class="two">${field('Data promovării','<input type="date" name="deadData" value="'+pre(t.deadData)+'">')}${field('Ora','<input type="time" name="deadOra" value="'+pre(t.deadOra)+'">')}</div><div class="row"><button class="btn" data-act="saveTask">Salvează și finalizează</button>${editBtn}</div>`;
    else if(t.tip==='HR_Nr_Voluntari'){const ev=evById(t.idEv);edit=`<h3>Număr voluntari</h3>${field('Voluntari înscriși','<input type="number" min="0" name="nr" value="'+esc(ev&&ev.hrNrVoluntari!=null?ev.hrNrVoluntari:'')+'">')}<div class="row"><button class="btn" data-act="saveTask">Salvează și finalizează</button>${editBtn}</div>`;}
    else{
      const st=SETTABLE.includes(t.status)?SETTABLE:[t.status,...SETTABLE];
      edit=`<h3>Editare</h3>${field('Link resursă (sau încarcă o poză)','<div class="row"><input type="url" name="link" value="'+esc(t.link)+'" placeholder="https://… (ex. link Canva sau Drive)" style="flex:1"><input type="file" id="teImgFile" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none"><button type="button" class="btn ghost sm" data-act="pickImage" title="Încarcă o poză din telefon/calculator">'+ic('camera')+' Poză</button></div>'+LINK_HINT)}${field('Text / detalii','<textarea name="copy">'+esc(t.copy)+'</textarea>')}
      <div class="two">${(!closed||isMgr())?field('Status','<select name="status">'+st.map(s=>`<option value="${esc(s)}"${s===t.status?' selected':''}${SETTABLE.includes(s)?'':' disabled'}>${esc(s)}</option>`).join('')+'</select>'):'<div></div>'}<div></div></div>
      ${isMgr()?`<div class="two">${field('Termen','<input type="date" name="deadData" value="'+esc(t.deadData)+'">')}${field('Ora','<input type="time" name="deadOra" value="'+esc(t.deadOra)+'">')}</div>${field('Responsabil','<select name="resp">'+userOpts(t.respEmail)+'</select>')}${evSelect(t)}`:''}
      ${t.lipsa||t.tip==='Vot_Clip'?`${t.tip==='Vot_Clip'?bifeClip(t.det):''}<div class="bife">${bifaUrgent(t.det&&t.det.urgent)}</div>`:''}
      <div class="row"><button class="btn" data-act="saveTask">Salvează</button>${editBtn}
      ${!votable&&!closed&&!cereScurt(t)?'<button class="btn ghost" data-act="completeTask">'+ic('check')+' Finalizează</button>':''}
      ${isMgr()&&!t.obligatoriu?'<button class="btn danger" data-act="deleteTask">Șterge</button>':''}</div>
      ${votable&&!closed?`<h3>Retrimite la vot (după modificări)</h3>${field('Notă pentru echipă','<input name="nota" maxlength="500" placeholder="Ce s-a schimbat?">')}<button class="btn ghost" data-act="resetVote">${ic('rotate-ccw')} Retrimite la vot</button>`:''}`;
    }
  }else{
    const extra=t.tip==='HR_Nr_Voluntari'?`<p>Voluntari înscriși: <b>${(()=>{const ev=evById(t.idEv);return ev&&ev.hrNrVoluntari!=null?ev.hrNrVoluntari:'—';})()}</b></p>`:'';
    // Buton simplu de bifare, vizibil direct pe pagina task-ului (nu doar din „Editează”), pentru
    // orice task care se încheie printr-un singur click — fără vot, fără checklist.
    const quickDoneBtn=(can&&!votable&&!CER_DATE.includes(t.tip)&&!cereScurt(t)&&!closed&&t.status!=='Propunere')?'<button class="btn" data-act="completeTask">'+ic('check')+(serverMin('7.8.0')&&salaLipsa(t)?' Trece sala':' Am făcut task-ul')+'</button>':'';
    // Orice task care are nevoie de un link (Drive, Canva…) sau o poză ca să meargă la vot — fie
    // că e deja o grafică de sistem, fie un task General creat manual (ex. un afiș) — primește direct
    // caseta simplă de link/poză pe pagina principală. Niciun buton separat, nicio conversie manuală:
    // dacă task-ul era General, trimiterea linkului/pozei de aici îl transformă singură în grafică
    // votabilă și golește Checklist/Etichete/Membri (nu mai au sens pe o grafică).
    const textDeVotat=['Edu_Descriere','Intl_Validare'].includes(t.tip);
    const needsLinkFirst=can&&!textDeVotat&&!closed&&t.status!=='Propunere'&&(votable?!['La vot','Modificări','Cerere nouă'].includes(t.status):t.tip==='General'&&!t.obligatoriu);
    const quickLinkBox=needsLinkFirst&&t.tip==='Vot_Clip'?`<div class="sec" style="margin:10px 0" data-scope="qclip"><h3 style="margin-top:0">Pune clipul ca să meargă la vot</h3>${campuriClip(t.link,t.det)}<div class="bife">${bifaUrgent(false)}</div><button class="btn" data-act="clipTask">Trimite la vot</button></div>`:needsLinkFirst?`<div class="sec" style="margin:10px 0"><h3 style="margin-top:0">${t.tip==='Vot_Formular'?'Pune linkul formularului':'Pune linkul (Drive, Canva…) sau o poză'} ca să meargă la vot</h3><div class="row" data-scope="qlink"><input type="url" name="qlink" value="${esc(t.link)}" placeholder="https://… (ex. link Canva sau Drive)" style="flex:1"><input type="file" id="teImgFile" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none"><button type="button" class="btn ghost sm" data-act="pickImage" title="Încarcă o poză din telefon/calculator">${ic('camera')} Poză</button><button class="btn" data-act="quickLink">Trimite la vot</button>${votable?`<span style="flex-basis:100%">${bifaUrgent(false)}</span>`:''}</div>${LINK_HINT}</div>`:'';
    // Dacă există deja cel puțin o poză/link, se arată ca un carusel (cu săgeți, dacă sunt mai multe)
    // în loc de o singură imagine — plus o casetă mică pentru a adăuga încă un slide (ex. mai multe
    // variante/pagini ale aceleiași grafici, nu una care o înlocuiește pe prima).
    const hasMedia=!!t.link||!!(t.det&&t.det.whatsapp);
    const mediaBox=hasMedia?`<div class="sec" style="margin:10px 0">${mediaCarouselHtml(t,can&&!closed,true)}</div>`:'';
    const addMoreBox=(can&&!closed&&hasMedia&&!['Vot_Formular','Vot_Text','Vot_Clip'].includes(t.tip))?`<div class="row" data-scope="gaddlink" style="margin:4px 0 10px"><input type="url" name="gallink" placeholder="https://… (adaugă încă un slide, nu înlocuiește)" style="flex:1"><input type="file" id="galImgFile" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none"><button type="button" class="btn ghost sm" data-act="pickGalImage" title="Adaugă încă o poză">${ic('camera')} Poză</button><button class="btn ghost sm" data-act="galAddLink">${ic('plus')} Adaugă slide</button></div>${inVote?'<p class="muted small">'+ic('triangle-alert')+' E la vot: orice schimbare repornește votul de la zero.</p>':''}${LINK_HINT}`:'';
    // Ce nu e completat stă în spatele unui buton mic; în modul Simplu rămâne sub „Mai multe”
    const aer=!simplu(),linkMic=aer&&t.tip==='General'&&quickLinkBox&&!modal.x_link,slideMic=aer&&addMoreBox&&!modal.x_slide;
    if(linkMic)plus.push(['link','Link sau poză de pus la vot']);if(slideMic)plus.push(['slide','Încă un slide']);
    // Fiecare tip își cere datele direct pe pagina task-ului
    const ev=evById(t.idEv), deFacut=can&&!closed&&t.status!=='Propunere';
    const original=ev?(ev.textFinal||ev.proiecteText):'';
    const pasBox=!deFacut?'':textDeVotat&&t.status!=='La vot'?`<div data-scope="txt">${field('Textul de verificat (îl poți corecta)','<textarea name="copy" style="min-height:140px">'+esc(t.copy)+'</textarea>')}<div class="row">${t.potVota?'<button class="btn" data-act="textOk" data-vot="1">'+ic('check')+' Textul e bun, aprob</button>':''}<button class="btn ${t.potVota?'ghost':''}" data-act="textOk">Trimite la vot</button></div></div>`
      :t.tip==='Intl_Traducere'?`${original?`<h3>Textul în română</h3><p style="white-space:pre-wrap">${esc(original)}</p>`:''}<div data-scope="tr">${field('Traducerea în engleză','<textarea name="copy" style="min-height:140px">'+esc(ev&&t.copy===ev.proiecteText?'':t.copy)+'</textarea>')}${field('Link (opțional)','<input type="url" name="link" value="'+esc(t.link)+'" placeholder="https://…">')}<button class="btn" data-act="completeTask">${ic('check')} Traducerea e gata</button></div>`
      :t.tip==='Promo_Executie'?`<div data-scope="post">${field('Linkul postării','<input type="url" name="link" value="'+esc(t.link)+'" placeholder="https://instagram.com/…">')}${field('Sau scrie ce s-a făcut','<input name="copy" maxlength="500" value="'+esc(t.copy)+'" placeholder="ex. Am prezentat în 4 amfiteatre">')}<button class="btn" data-act="completeTask">${ic('check')} Promo realizat</button></div>`
      :t.tip==='HR_Formular'||t.tip==='Promo_Planificare'||t.tip==='HR_Nr_Voluntari'?'<button class="btn" data-act="editTask">Completează datele</button>':'';
    const aratCopy=t.copy&&!(pasBox&&(textDeVotat||['Intl_Traducere','Promo_Executie'].includes(t.tip)));
    edit=`${aratCopy?`<p style="white-space:pre-wrap">${esc(t.copy)}</p>`:''}${extra}${simplu()&&t.tip==='General'&&quickLinkBox?sect('tlink','Are un link sau o poză de pus la vot?',quickLinkBox,false):linkMic?'':quickLinkBox}${mediaBox}${slideMic?'':addMoreBox}${pasBox}${scurtBox(t)}${quickDoneBtn||editBtn?`<div class="row tact">${quickDoneBtn}${maApucBtn(t).replace(' sm"','"')}${editBtn}</div>`:''}`;
  }
  const eVar=t.tip==='Vot_Varianta';if(eVar)edit=variantaBox(t);
  const mv=myVote(t.id)||{};
  const voteBox=eVar?'':inVote&&!canVoteOn(t)&&canVote()&&t.respEmail===me().email?'<p class="muted small">Este propunerea ta, așa că o votează ceilalți.</p>':canVoteOn(t)?`<h3>Votul tău</h3><div data-scope="vote">
    <div class="row" style="margin-bottom:8px"><label><input type="radio" name="decizie" value="Bine" ${mv.decizie==='Bine'&&!mv.obs?'checked':''}> ${ic('heart')} Bine</label><label><input type="radio" name="decizie" value="Bine+" ${mv.decizie==='Bine'&&mv.obs?'checked':''}> ${ic('heart')} Bine, cu o mică observație</label><label><input type="radio" name="decizie" value="Nu e bine" ${myVote(t.id)&&myVote(t.id).decizie==='Nu e bine'?'checked':''}> ${ic('x')} Nu e bine</label></div>
    <div id="notebox" class="${mv.decizie==='Bine'&&mv.obs?'':'hide'}">${field('Observația ta (nu oprește aprobarea)','<textarea name="observatie" maxlength="500">'+esc(mv.decizie==='Bine'?mv.obs:'')+'</textarea>')}</div>
    <div id="rejbox" class="${myVote(t.id)&&myVote(t.id).decizie==='Nu e bine'?'':'hide'}">${field('Motiv','<select name="categorie">'+opts(catsFor(t))+'</select>')}${field('Observații (min. 15 caractere, 3 cuvinte)','<textarea name="obs"></textarea>')}</div>
    <button class="btn" data-act="submitVote">Trimite votul</button></div>`:'';
  const votesBox=eVar?'':votable?`${inVote&&canVoteOn(t)?schimbariHtml(t):''}${versiuniBox(t)}<h3>Voturi · ${ic('heart','inimă')} ${t.pro}${(inVote||!CLOSED.includes(t.status))&&!(t.det&&t.det.regula===2)&&(inVote||needed===1||!serverMin('6.9.0'))?`/${needed} necesare`:''} · ${ic('x','respins')} ${t.contra}</h3>${t.votPana?`<p class="small" style="margin:0 0 8px">${votPanaHtml(t)}${t.lipsa?'. '+regulaVot(t):needed>1&&inVote&&serverMin('6.6.2')?`. ${needed===2?'Ajung 2 '+ic('heart')+'':'Se aprobă cu 3 '+ic('heart')+''} sau doar cu ${ic('heart','inimă')} de la Președinte.`:needed===2&&serverMin('6.6.0')?'. Ajung 2 '+ic('heart','inimă')+' sau votul Președintelui.':''}</p>`:''}${active.length?active.map(v=>`<div class="vote ${v.decizie==='Bine'?'good':'bad'}"><b>${esc(v.votant)}</b> — ${esc(v.decizie)} <span class="muted">${esc(v.data)}</span>${facutHtml(v)}${v.categorie?`<div class="muted">${esc(v.categorie)}: ${esc(v.obs)}${motivAdmin(v)}</div>`:''}</div>`).join(''):'<p class="muted small">Niciun vot în runda curentă.</p>'}
    ${old.length?`<details><summary class="muted small">Runde vechi (${old.length})</summary>${old.map(v=>`<div class="vote old"><b>${esc(v.votant)}</b> — ${v.versiune?'V'+v.versiune+' · ':''}${esc(String(v.decizie).replace('[Runda veche] ',''))} <span class="muted">${esc(v.data)}</span>${facutHtml(v)}${v.obs?`<div>${esc(v.categorie)}: ${esc(v.obs)}${motivAdmin(v)}</div>`:''}</div>`).join('')}</details>`:''}`:'';
  const sq=(t.tip==='Sidequest_PR'&&(D.isPrMgr||isMgr()))?(t.status==='Cerere nouă'?`<h3>Sidequest</h3><div data-scope="sq">${field('Preia pentru','<select name="resp">'+userOpts(me().email)+'</select>')}<button class="btn" data-act="claimSq">Preia cererea</button></div>`:''):'';
  const rej=(t.tip==='Sidequest_PR'&&(D.isPrMgr||isMgr())&&['Cerere nouă','În lucru'].includes(t.status))?`<div data-scope="rej" style="margin-top:10px">${field('Respinge cererea (motiv, min. 5 caractere)','<input name="motiv" maxlength="500">')}<button class="btn danger sm" data-act="rejectSq">Respinge</button></div>`:'';
  const chat=chatTask(t.id), chatOpen=!['Arhivat','Aprobat','Respins'].includes(t.status);
  const chatBox=`<h3>Discuție</h3><div class="chat">${chat.length?chat.map(c=>`<div class="msg">${isMgr()?`<button class="del" data-act="delChat" data-row="${c.row}" title="Șterge">${ic('x')}</button>`:''}<small><b>${esc(c.autor)}</b> · ${esc(c.functie)} · ${esc(c.data)}</small><div style="white-space:pre-wrap">${esc(c.mesaj)}</div>${rxHtml(c)}</div>`).join(''):'<span class="muted small">Niciun mesaj.</span>'}</div>
    ${chatOpen?`<form data-form="chat" class="row"><input class="grow" name="mesaj" maxlength="5000" placeholder="Scrie un mesaj" autocomplete="off"><button class="btn">Trimite</button></form>`:'<p class="muted small">Discuția este închisă.</p>'}`;
  const general=t.tip==='General',pasi=(t.checklist||[]).length>0,colegi=(t.membri||[]).length>0,et=(t.etichete||[]).filter(l=>(D.labelColors||{})[l]);
  if(!editing&&!simplu()&&general&&can){if(!pasi&&!modal.x_pasi)plus.push(['pasi','Pași']);if(!colegi&&!modal.x_coleg)plus.push(['coleg','Coleg']);if(!modal.x_et&&Object.keys(D.labelColors||{}).length)plus.push(['et','Etichetă']);}
  const plusBox=plus.length?`<div class="plus">${plus.map(([k,l])=>`<button type="button" class="btn ghost sm" data-act="taskExtra" data-k="${k}">${ic('plus')} ${l}</button>`).join('')}</div>`:'';
  const despre=[['Departament',esc(t.dept)],['Tip',esc(TIP_LABEL[t.tip]||t.tip)+(t.obligatoriu?', obligatoriu':'')],['Creat de',esc(t.autorCerere)],['Primit',t.alocatLa&&t.respEmail?ago(t.alocatLa):'']].filter(x=>x[1]).map(([k,v])=>`<div class="small"><span class="muted">${k}:</span> ${v}</div>`).join('');
  return `${modal.back?`<button class="btn ghost sm" data-act="openEvent" data-id="${esc(modal.back)}" style="margin-bottom:10px">${ic('arrow-left')} Eveniment</button>`:''}
  <h1>${esc(t.titlu)}</h1><div class="row" style="margin:6px 0 10px">${statBtn(t)}${isOverdue(t)?'<span class="badge s-bad">întârziat</span>':''}${eVar?'':eticheteVot(t)}${et.map(l=>`<span class="lchip on" style="--lc:${D.labelColors[l]};cursor:default">${esc(l)}</span>`).join('')}</div>
  <div class="tinfo">${t.idEv==='GENERAL'?'':`<span>${ic('calendar-days')} ${esc(evName(t.idEv))}</span>`}<span>${ic('clock')} ${t.deadData?fmtD(t.deadData)+(t.deadOra?' '+esc(t.deadOra):''):'fără termen'}</span><span>${ic('users')} ${t.respNume?esc(t.respNume)+' ('+esc(t.respFunctie)+')':'nealocat'}</span></div>${butoaneVot(t)}
  ${t.asteapta?`<div class="note">${ic('hourglass')} Așteaptă ${esc(t.asteapta)}. Te poți pregăti între timp; vezi aici când e gata.</div>`:''}
  ${gataHtml(t)}${salaTask(t)}${postareTask(t)}<div data-scope="te">${edit}</div>${mutareHtml(t)}
  ${editing?'':contextBox(t)}
  ${simplu()?`${t.tip==='General'&&(t.checklist||[]).length?checklistBox(t,can):''}${voteBox}${sq}${rej}${chatBox}${sect('tmai','Mai multe',(t.tip==='General'?((t.checklist||[]).length?'':checklistBox(t,can))+labelsBox(t,can)+membersBox(t,can):'')+votesBox,false)}`
   :`${general?(pasi||modal.x_pasi?checklistBox(t,can):'')+(colegi||modal.x_coleg?membersBox(t,can):'')+(modal.x_et?labelsBox(t,can):''):''}${plusBox}
  ${voteBox}${inVote?votesBox:votesBox?sect('tvot','Voturi și versiuni',votesBox,false):''}${sq}${chatBox}
  ${(t.tip==='Grafica_PR'&&(D.isPrMgr||isMgr()))?sect('tfb','Feedback la graficile acestui eveniment',feedbackPostitsHtml(graficaFeedback(t.idEv)).replace(/<div class="hd">.*?<\/div>/,''),false):''}
  ${rej?sect('trej','Respinge cererea',rej,false):''}${sect('tdet','Detalii',despre,false)}`}`;
}


function mPostare(){
  return `<h1>Task nou</h1>${felTask('postare')}<form data-form="postare">
  ${field('Despre ce e postarea?','<input name="titlu" maxlength="120" required autofocus placeholder="ex. Mulțumim voluntarilor">')}
  <div class="two">${field('Format','<select name="format">'+opts(['Postare','Story','Carusel','Reel','Afiș'])+'</select>')}${field('Până când','<input type="date" name="deadData">')}</div>
  ${field('Detalii sau text','<textarea name="copy"></textarea>')}<button class="btn">Trimite cererea</button></form>`;
}

// „Cere o postare” e acum un fel de task: aceeași fereastră, cu alegerea sus
const felTask=k=>`<div class="vtog" style="margin:4px 0 12px">${[['task','Task','newTask'],['postare','Cerere de postare (o face PR)','cerePostare']].map(([v,l,a])=>`<button type="button" class="${k===v?'on':''}" data-act="${a}" data-ev="GENERAL">${l}</button>`).join('')}</div>`;

function mNewTask(idEv){
  const evs=D.events.filter(e=>e.status!=='Arhivat').sort((a,b)=>(a.data||'9999').localeCompare(b.data||'9999')).map(e=>[e.id,e.nume+(e.data?' · '+fmtD(e.data):'')]);
  const evFix=idEv&&idEv!=='GENERAL'?evById(idEv):null; // deschis de la un eveniment: nu se mai poate greși
  const dl=D.allUsers.map(u=>`<option value="${esc(cineU(u))}"></option>`).join('')+D.allUsers.map(u=>`<option value="${esc(u.functie)}"></option>`).join('');
  const templs=D.templates||[];
  return `<h1>Task nou</h1>${idEv&&idEv!=='GENERAL'?'':felTask('task')}<form data-form="newTask">
  ${evFix?`<div class="note" id="ntEv">${ic('calendar-days')} Pentru evenimentul <b>${esc(evFix.nume)}</b>${evFix.data?' · '+fmtD(evFix.data):''}<input type="hidden" name="idEv" value="${esc(evFix.id)}"></div>`:evs.length?field('La ce eveniment?','<select name="idEv">'+opts([['GENERAL','Niciunul (activitate generală)'],...evs],'GENERAL')+'</select>'):''}
  ${field('Ce trebuie făcut?','<input id="ntTitlu" name="titlu" maxlength="150" required autofocus placeholder="ex. Sunat la sponsor">')}
  ${field('Pentru cine? (scrie un nume SAU o funcție)','<input name="who" id="who" list="whol" autocomplete="off" placeholder="ex. Ana sau Manager PR"><datalist id="whol">'+dl+'</datalist>')}
  <div class="who2" id="whoh"></div>
  <input type="hidden" id="ntDept" name="dept" value="">
  <div class="two">${field('Termen','<input type="date" name="deadData">')}${field('Ora','<input type="time" name="deadOra">')}</div>
  <label class="citem" style="display:flex;align-items:center;gap:8px;margin:4px 0"><input type="checkbox" id="ntGrafica" name="esteGrafica" style="width:auto"> Este o grafică ce trebuie votată</label>
  <p id="ntGraficaHint" class="muted small hide" style="margin-top:-6px">Nu mai e nevoie de checklist/etichete — pui doar link-ul (sau o poză, din task după creare) și ajunge automat la vot.</p>
  <details class="more"><summary>Mai multe opțiuni</summary>
  ${templs.length?field('Șablon (opțional, precompletează)','<select id="ntSablon"><option value="">— fără șablon —</option>'+opts(templs.map(x=>[x.id,x.nume]),'')+'</select>'):''}
  ${field('Link','<input type="url" name="link" placeholder="https://…">')}${field('Detalii','<textarea name="copy"></textarea>')}
  <div id="ntChecklistWrap">${field('Checklist (un pas pe linie, opțional)','<textarea id="ntChecklist" name="checklistRaw" placeholder="Scrie textul&#10;Pregătește vizualul&#10;Trimite la aprobare"></textarea>')}</div>
  <div id="ntEtWrap">${Object.keys(D.labelColors||{}).length?`<div class="f"><span>Etichete</span><div class="labels">${Object.keys(D.labelColors).map(l=>`<label class="lchip" style="--lc:${D.labelColors[l]}"><input type="checkbox" name="etichete" value="${esc(l)}" style="width:auto;margin-right:5px">${esc(l)}</label>`).join('')}</div></div>`:''}</div>
  </details>
  <button class="btn">Adaugă task</button></form>`;
}

async function uploadTaskImageFile(file){
  if(!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)){toast('Acceptăm doar imagini PNG, JPG, WEBP sau GIF.','err');return;}
  const t0=curTask();const idTask=t0&&t0.id;if(!idTask)return;
  file=await micsoreaza(file);
  if(file.size>10*1024*1024){toast('Imaginea depășește 10 MB.','err');return;}
  const prevStatus=t0.status,urg=$('[data-scope=qlink] [name=urgent]');const extra=urg&&urg.checked?{urgent:true}:{};
  toast('Se încarcă poza…');
  const reader=new FileReader();
  reader.onload=()=>{
    const base64=String(reader.result).split(',')[1]||'';
    api('uploadTaskImage',{idTask,fileName:file.name,mimeType:file.type,base64,toVote:true,...extra}).then(()=>{
      const now=taskById(idTask);
      const autoSent=now&&now.status==='La vot'&&prevStatus!=='La vot';
      done(autoSent?'Poză încărcată — graficul a fost trimis automat la vot':'Poză încărcată');
    }).catch(e=>toast(e.message||'Eroare','err'));
  };
  reader.onerror=()=>toast('Nu am putut citi fișierul.','err');
  reader.readAsDataURL(file);
}
// A doua (sau a treia…) poză/slide pe ACELAȘI task — se adaugă în carusel, nu suprascrie prima.

async function uploadGalleryImageFile(file){
  if(!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)){toast('Acceptăm doar imagini PNG, JPG, WEBP sau GIF.','err');return;}
  const t0=curTask();const idTask=t0&&t0.id;if(!idTask)return;
  file=await micsoreaza(file);
  if(file.size>10*1024*1024){toast('Imaginea depășește 10 MB.','err');return;}
  toast('Se încarcă poza…');
  const reader=new FileReader();
  reader.onload=()=>{
    const base64=String(reader.result).split(',')[1]||'';
    api('addGalleryImage',{idTask,fileName:file.name,mimeType:file.type,base64}).then(()=>{
      done('Slide adăugat la carusel');
    }).catch(e=>toast(e.message||'Eroare','err'));
  };
  reader.onerror=()=>toast('Nu am putut citi fișierul.','err');
  reader.readAsDataURL(file);
}

function applyTemplate(id){
  if(!id)return;
  const tpl=(D.templates||[]).find(x=>x.id===id);if(!tpl)return;
  const ti=$('#ntTitlu');if(ti&&tpl.titlu)ti.value=tpl.titlu;
  const dp=$('#ntDept');if(dp)dp.value=tpl.dept||'';
  const cl=$('#ntChecklist');if(cl)cl.value=(tpl.checklist||[]).join('\n');
  $$('input[name=etichete]').forEach(c=>{c.checked=(tpl.etichete||[]).includes(c.value);});
}

// De ce nu poate ajunge un task într-o coloană ('' = poate)
function oprestiMutarea(t,to){
  if(!canEditTask(t)||CLOSED.includes(t.status))return'Nu poți muta acest task.';
  if(to.k==='done'&&VOTABLE.includes(t.tip))return'Acest task se finalizează prin vot.';
  if(to.k==='done'&&CER_DATE.includes(t.tip))return'Deschide task-ul și completează datele cerute.';
  if(to.k==='vote'&&!VOTABLE.includes(t.tip))return'Doar task-urile cu vot pot ajunge în „La vot”.';
  if(to.k!=='done'&&to.k!=='vote'&&['HR_Formular','Promo_Planificare','HR_Nr_Voluntari'].includes(t.tip))return'Deschide task-ul pentru a-l modifica.';
  return'';
}
async function kbCommit(id,colKey){
  const t=taskById(id);if(!t)return;const to=COLS.find(x=>x.k===colKey);if(!to)return;
  if(colOf(t.status)===to.k)return;
  const nu=oprestiMutarea(t,to);if(nu){toast(nu,'err');return;}
  if(to.k==='done'&&(cereSala(id)||opresteScurt(id)))return;
  // Post-it-ul rămâne pe loc în coloana nouă; serverul confirmă în fundal, iar la eroare se întoarce
  const status=to.k==='done'?'Finalizat':to.k==='vote'?'La vot':to.set, muta=()=>patchTask(id,x=>{x.status=status;}), snap=muta(), inapoi=()=>patchTask(id,x=>Object.assign(x,snap));
  return cuAnulare(to.k==='done'?'Task finalizat':to.k==='vote'?'Trimis la vot':'Mutat în „'+to.t+'”',
    ()=>bgSync(()=>to.k==='done'?api('completeTask',{idTask:id,link:t.link||'',copy:t.copy||''},muta):api('updateTask',{idTask:id,status},muta),inapoi),inapoi,muta);
}
// Cu mouse-ul, mutarea începe când tragi; cu degetul, după ce ții apăsat puțin, ca derularea paginii să meargă normal.
// Se mișcă o copie a post-it-ului, peste pagină: nu o taie marginea tabloului și nu o încurcă derularea.
const KB_TINE=230;
let KB_CLICK=0;
document.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.pi[data-drag="1"]');
  if(!card||e.button||e.target.closest('.pidone')||kbDrag&&kbDrag.active)return;
  if(kbDrag)clearTimeout(kbDrag.ceas);
  kbDrag={id:card.dataset.id,card,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,pid:e.pointerId,deget:e.pointerType!=='mouse',active:false};
  if(kbDrag.deget)kbDrag.ceas=setTimeout(kbIncepe,KB_TINE);
});
function kbIncepe(){
  const k=kbDrag;if(!k||k.active)return;
  if(!k.card.isConnected)k.card=$('.pi[data-drag="1"][data-id="'+CSS.escape(k.id)+'"]'); // pagina s-a redesenat între timp
  const t=k.card&&taskById(k.id);if(!t){kbDrag=null;return;}
  k.active=true;k.board=k.card.closest('.board');k.fereastra=k.card.closest('#modal');
  const r=k.card.getBoundingClientRect(),w=k.card.offsetWidth,g=k.card.cloneNode(true);
  k.ox=Math.min(w-10,Math.max(10,k.x0-r.left));k.oy=k.y0-r.top;
  g.className+=' kb-copie';g.setAttribute('aria-hidden','true');['data-act','data-id','data-drag','tabindex','role'].forEach(a=>g.removeAttribute(a));$$('.pidone',g).forEach(x=>x.remove());
  g.style.cssText=`width:${w}px`;document.body.append(g);k.copie=g;
  k.card.classList.add('kb-loc');document.body.classList.add('kb-trage');
  $$('.col',k.board).forEach(c=>{const to=COLS.find(x=>x.k===c.dataset.col);c.classList.toggle('nu',colOf(t.status)!==to.k&&!!oprestiMutarea(t,to));});
  try{k.card.setPointerCapture(k.pid);}catch(_){}
  if(k.deget&&navigator.vibrate)navigator.vibrate(15);
  kbMuta();k.raf=requestAnimationFrame(kbPas);
}
const kbColoana=k=>{const u=document.elementFromPoint(k.x,k.y),c=u&&u.closest('.col');return c&&k.board.contains(c)?c:null;};
function kbMuta(){
  const k=kbDrag;k.copie.style.transform=`translate(${k.x-k.ox}px,${k.y-k.oy}px) rotate(${Math.max(-5,Math.min(5,(k.x-k.x0)/40))}deg)`;
  const c=kbColoana(k);$$('.col.over').forEach(x=>x!==c&&x.classList.remove('over'));if(c)c.classList.add('over');
}
function kbPas(){
  const k=kbDrag;if(!k||!k.active)return;
  const b=k.board.getBoundingClientRect();
  if(k.x>Math.min(b.right,innerWidth)-45)k.board.scrollLeft+=10;else if(k.x<Math.max(b.left,0)+45)k.board.scrollLeft-=10;
  deruleaza(k.y,k.fereastra);kbMuta();k.raf=requestAnimationFrame(kbPas);
}
function kbGata(){
  const k=kbDrag;if(!k)return;kbDrag=null;clearTimeout(k.ceas);cancelAnimationFrame(k.raf);
  if(k.copie)k.copie.remove();if(k.card)k.card.classList.remove('kb-loc');
  document.body.classList.remove('kb-trage');$$('.col.over,.col.nu').forEach(x=>x.classList.remove('over','nu'));
}
document.addEventListener('pointermove',e=>{
  const k=kbDrag;if(!k||e.pointerId!==k.pid)return;
  k.x=e.clientX;k.y=e.clientY;
  if(k.active){kbMuta();return;}
  if(!k.deget&&!(e.buttons&1)&&e.isTrusted){kbGata();return;} // butonul a fost ridicat în afara ferestrei
  if(Math.hypot(k.x-k.x0,k.y-k.y0)<(k.deget?10:6))return;
  if(k.deget)kbGata();else kbIncepe(); // degetul s-a mișcat înainte de a ține apăsat: e derulare
});
document.addEventListener('pointerup',e=>{
  const k=kbDrag;if(!k||e.pointerId!==k.pid)return;
  if(!k.active){kbGata();return;}
  k.x=e.clientX;k.y=e.clientY;const c=kbColoana(k),col=c&&c.dataset.col;
  KB_CLICK=Date.now();kbGata();deseneazaAmanat();
  if(col)kbCommit(k.id,col);
});
document.addEventListener('pointercancel',e=>{if(kbDrag&&e.pointerId===kbDrag.pid){kbGata();deseneazaAmanat();}});
// Cât ții post-it-ul, pagina nu fuge sub deget
document.addEventListener('touchmove',e=>{if(kbDrag&&kbDrag.active)e.preventDefault();},{passive:false});
document.addEventListener('contextmenu',e=>{if(kbDrag&&kbDrag.deget)e.preventDefault();});
// Clickul de la sfârșitul mutării nu deschide task-ul
document.addEventListener('click',e=>{if(Date.now()-KB_CLICK<350&&e.target.closest&&e.target.closest('.board')){e.stopPropagation();e.preventDefault();}KB_CLICK=0;},true);

Object.assign(VIEWS, {
 tasks(){
  if(simplu())return tasksSimplu();
  const seg=(act,l,on)=>`<div class="vtog">${l.map(([k,t])=>`<button class="${on===k?'on':''}" aria-pressed="${on===k}" data-act="${act}" data-m="${k}">${t}</button>`).join('')}</div>`,toate=tasksWithArchived();
  return `<div class="row sec"><h2 class="grow tp" style="margin:0">${D.limitat?'Task-urile mele':'Task-uri'}</h2><button class="btn" data-act="newTask" data-ev="GENERAL">+ Task nou</button></div>
  <div class="row tbara">${D.limitat?'':seg('ale',[['mele','Ale mele'],['toate','Toate']],F.mine?'mele':'toate')}<button class="btn ghost sm" data-act="filtre" aria-expanded="${FILTRE}">Filtre<span id="fnr">${filtreText()}</span> ${ic(FILTRE?'chevron-up':'chevron-down')}</button><button id="fsterge" class="btn ghost sm ${filtreAlese()?'':'hide'}" data-act="faraFiltre">${F.functie?esc(F.functie)+' ':'Șterge filtrele '}${ic('x')}</button>${daTaskuriBtn()}</div>
  ${FILTRE?`<div class="card filtre"><input id="fq" aria-label="Caută" placeholder="Caută un task, un om sau un eveniment" value="${esc(F.q)}">
   <div class="filters"><select id="fst" aria-label="Status"><option value="">Toate statusurile</option>${opts([...new Set(toate.map(t=>t.status))],F.status)}</select>
   <select id="fdp" aria-label="Departament"><option value="">Toate departamentele</option>${opts([...new Set(toate.map(t=>t.dept))].sort(),F.dept)}</select>
   <select id="fev" aria-label="Eveniment"><option value="">Toate evenimentele</option>${opts([['GENERAL','Activitate generală'],['SIDEQUEST','Postări Sidequest'],...D.events.map(e=>[e.id,e.nume])],F.ev)}</select></div>
   <div class="row">${seg('scope',[['','Toate'],['general','Generale'],['event','La evenimente']],F.scope)}${seg('tmode',[['list','Listă'],['board','Tablou'],...(D.limitat?[]:[['func','Pe funcții']])],D.limitat&&TM==='func'?'list':TM)}<label class="small"><input type="checkbox" data-act="toggleArch" ${showArch?'checked':''}> arată și arhivate</label></div>
   ${D.canSeeAll?funcChips():''}</div>`:''}<div id="tl">${tasksList()}</div>`;
 },
});

function inchideTask(id){
  const muta=()=>patchTask(id,x=>{x.status='Finalizat';}),snap=muta(),inapoi=()=>patchTask(id,x=>Object.assign(x,snap));if(!snap)return;
  return cuAnulare('Task finalizat',()=>bgSync(()=>api('completeTask',{idTask:id},muta),inapoi),inapoi,muta);
}
Object.assign(ACTIONS, {
 quickDone(el){if(cereSala(el.dataset.id))return;return inchideTask(el.dataset.id);},
 cerePostare(){openModal({type:'postare'});},
 // Salvează textul, îl trimite la vot și, la „aprob”, dă și votul
 textOk(el){return run(el,async()=>{const id=curTask().id,v=vals(el.closest('[data-scope]'));
   if(!(v.copy||'').trim())throw new Error('Textul e gol. Așteaptă textul de la Proiecte sau scrie-l aici.');
   await api('updateTask',{idTask:id,copy:v.copy,status:'La vot'});
   if(el.dataset.vot){const t=taskById(id);await api('voteTask',{idTask:id,decizie:'Bine',vazut:voteSig(t),...voteVers(t)});}
   await done(el.dataset.vot?'Text aprobat':'Trimis la vot');});},
 editTask(){if(modal&&modal.type==='task'){modal.editing=true;renderModal();}},
 cancelEditTask(){if(modal&&modal.type==='task'){modal.editing=false;renderModal();}},
 openTask(el){if((taskById(el.dataset.id)||{})._nou){toast('Task-ul se salvează. Îl poți deschide imediat.');return;}modal={type:'task',id:el.dataset.id,back:modal&&modal.type==='event'?modal.id:null,editing:false};renderModal();$('#modal').scrollTop=0;
  if(!serverMin('7.9.0'))api('markOpened',{idTask:el.dataset.id}).then(r=>{if(r&&r.moved)refresh(true);}).catch(()=>{});},
 toggleCl(el){const t=curTask();if(!t)return;const i=Number(el.dataset.i);
   const snap=patchTask(t.id,x=>{const items=x.checklist.slice();items[i]={...items[i],d:el.checked};x.checklist=items;});
   return bgSync(()=>api('setChecklist',{idTask:t.id,items:taskById(t.id).checklist}),()=>patchTask(t.id,x=>Object.assign(x,snap)));},
 addCl(el){const t=curTask();if(!t)return;const inp=$('#clnew');const v=(inp&&inp.value||'').trim();if(!v){toast('Scrie întâi pasul, apoi apasă Adaugă.','err');if(inp)inp.focus();return;}
   const snap=patchTask(t.id,x=>{x.checklist=[...(x.checklist||[]),{t:v,d:false}];});
   if(inp)inp.value='';
   return bgSync(()=>api('setChecklist',{idTask:t.id,items:taskById(t.id).checklist}),()=>patchTask(t.id,x=>Object.assign(x,snap)));},
 delCl(el){const t=curTask();if(!t)return;const i=Number(el.dataset.i);
   const snap=patchTask(t.id,x=>{const items=x.checklist.slice();items.splice(i,1);x.checklist=items;});
   return bgSync(()=>api('setChecklist',{idTask:t.id,items:taskById(t.id).checklist}),()=>patchTask(t.id,x=>Object.assign(x,snap)));},
 toggleLabel(el){const t=curTask();if(!t)return;const l=el.dataset.l;
   const snap=patchTask(t.id,x=>{let et=(x.etichete||[]).slice();et=et.includes(l)?et.filter(y=>y!==l):[...et,l];x.etichete=et;});
   return bgSync(()=>api('setLabels',{idTask:t.id,etichete:taskById(t.id).etichete}),()=>patchTask(t.id,x=>Object.assign(x,snap)));},
 rmMember(el){const t=curTask();if(!t)return;const email=el.dataset.email;
   const snap=patchTask(t.id,x=>{x.membri=(x.membri||[]).filter(m=>m.email!==email);});
   return bgSync(()=>api('setMembers',{idTask:t.id,emails:taskById(t.id).membri.map(m=>m.email)}),()=>patchTask(t.id,x=>Object.assign(x,snap)));},
 addMember(el){const t=curTask();if(!t)return;const inp=$('#memNew');const v=(inp&&inp.value||'').trim();if(!v){toast('Scrie întâi numele sau funcția.','err');if(inp)inp.focus();return;}
   const r=resolveWho(v);if(!r.u){toast(r.n>1?'Mai multe potriviri — fii mai specific.':'Nu găsesc persoana/funcția.','err');return;}
   const snap=patchTask(t.id,x=>{const m=(x.membri||[]).slice();if(!m.some(y=>y.email===r.u.email))m.push({email:r.u.email,nume:r.u.nume,functie:r.u.functie});x.membri=m;});
   if(inp)inp.value='';
   return bgSync(()=>api('setMembers',{idTask:t.id,emails:taskById(t.id).membri.map(m=>m.email)}),()=>patchTask(t.id,x=>Object.assign(x,snap)));},
 newTask(el){openModal({type:'newTask',ev:el.dataset.ev});},
 tmode(el){TM=el.dataset.m;localStorage.setItem('uso_tm8',TM);if(TM==='func')F.mine=false;renderApp();},
 scope(el){F.scope=el.dataset.m;renderApp();},
 ale(el){F.mine=el.dataset.m==='mele';localStorage.setItem('uso_ale',el.dataset.m);if(F.mine&&TM==='func')TM='list';renderApp();},
 filtre(){FILTRE=!FILTRE;renderApp();if(FILTRE&&innerWidth>=700){const q=$('#fq');if(q)q.focus();}},
 faraFiltre(){Object.assign(F,{q:'',status:'',dept:'',ev:'',scope:'',functie:''});renderApp();},
 grupMulte(el){const k=el.dataset.k;GRUP_N[k]=(GRUP_N[k]||GRUP_PAS)+GRUP_PAS;renderApp();},
 // „+ Pași”, „+ Coleg”: arată căsuța cerută fără să piardă ce e deja scris în fereastră
 taskExtra(el){const c=campuri($('#modal')),li=['#clnew','#memNew'].map(s=>[s,($(s)||{}).value]);modal['x_'+el.dataset.k]=true;renderModal();puneCampuri($('#modal'),c);li.forEach(([s,v])=>{const e=$(s);if(e&&v)e.value=v;});const f=$({pasi:'#clnew',coleg:'#memNew',link:'[name=qlink]',slide:'[name=gallink]'}[el.dataset.k]||'#x',$('#modal'));if(f)f.focus();},
 pickFunc(el){const f=el.dataset.f;F.functie=F.functie===f?'':f;if(F.functie)F.mine=false;renderApp();},
 approveProp(el){const id=el.dataset.id,pune=s=>{const x=taskById(id);if(x)x.status=s;if(D.kpi.pendingProposals!==undefined)D.kpi.pendingProposals=D.tasks.filter(t=>t.status==='Propunere').length;};
   peLoc({muta(){pune('De făcut');},inapoi(){pune('Propunere');},trimite:al=>api('approveProposal',{idTask:id},al),gata(){toast('Propunere aprobată');}});},
 rejectProp(el){const motiv=prompt('Motivul respingerii (opțional):')||'';return run(el,async()=>{await api('rejectProposal',{idTask:el.dataset.id,motiv});await done('Propunere respinsă');});},
 pickImage(){const f=$('#teImgFile');if(f)f.click();},
 driveOpen(el){const b=el.parentElement.querySelector('.vc-media'),g=driveInfo(el.dataset.link);if(!b||!g)return;$$('img,iframe,.muted',b).forEach(x=>x.remove());b.insertAdjacentHTML('afterbegin',frameHtml(g.embed,true));el.remove();},
 pickGalImage(){const f=$('#galImgFile');if(f)f.click();},
 galPrev(el){const id=el.dataset.id;GAL_IDX[id]=Math.max(0,(GAL_IDX[id]||0)-1);renderApp();if(modal)renderModal();},
 galNext(el){const id=el.dataset.id,t=taskById(id);if(!t)return;const n=[t.link,...(t.galerie||[])].filter(Boolean).length;GAL_IDX[id]=Math.min(n-1,(GAL_IDX[id]||0)+1);renderApp();if(modal)renderModal();},
 galGoto(el){const id=el.dataset.id;GAL_IDX[id]=Number(el.dataset.idx)||0;renderApp();if(modal)renderModal();},
 galAddLink(el){return run(el,async()=>{
   const v=vals(el.closest('[data-scope]'));
   if(!v.gallink)throw new Error('Lipește mai întâi un link.');
   await api('addGalleryLink',{idTask:curTask().id,link:v.gallink});
   await done('Slide adăugat la carusel');});},
 galRemove(el){if(!confirm('Ștergi acest slide din carusel?'))return;return run(el,async()=>{
   const id=el.dataset.id,idx=Number(el.dataset.idx);
   await api('removeGalleryItem',{idTask:id,idx});
   GAL_IDX[id]=Math.max(0,idx-1);
   await done('Slide șters');});},
 quickLink(el){return run(el,async()=>{
   const t=curTask(),v=vals(el.closest('[data-scope]')),prevStatus=t.status;
   if(!v.qlink)throw new Error('Lipește mai întâi un link.');
   await api('updateTask',{idTask:t.id,link:v.qlink,toVote:true,...(v.urgent?{urgent:true}:{})});
   const now=taskById(t.id);
   const autoSent=now&&now.status==='La vot'&&prevStatus!=='La vot';
   await done(autoSent?'Link trimis — a fost trimis automat la vot':'Link salvat');});},
 saveTask(el){
   const t=curTask(),rad=el.closest('[data-scope]'),v=vals(rad),p={idTask:t.id};
   // Aici serverul verifică datele și creează pasul următor, așa că așteptăm răspunsul
   if(['HR_Formular','Promo_Planificare','HR_Nr_Voluntari'].includes(t.tip))return run(el,async()=>{
     if(t.tip==='HR_Nr_Voluntari')p.nrVoluntari=v.nr;else{if(t.tip==='HR_Formular')p.link=v.link;p.deadData=v.deadData;p.deadOra=v.deadOra;}
     await api('updateTask',p);if(modal)modal.editing=false;await done('Salvat');});
   p.link=v.link;p.copy=v.copy;if(v.nota)p.nota=v.nota;['urgent','stadiu','premium'].forEach(k=>{if(v[k]!==undefined)p[k]=v[k];});
   if(v.status&&v.status!==t.status&&SETTABLE.includes(v.status))p.status=v.status;
   if(isMgr()){p.deadData=v.deadData;p.deadOra=v.deadOra;if((v.resp||'')!==t.respEmail)p.respEmail=v.resp;if(v.idEv!==undefined&&v.idEv!==t.idEv)p.idEv=v.idEv;}
   const m=Object.assign({},modal,{editing:true}),c=campuri(rad);modal.editing=false;salveazaPeLoc(t,p,m,c);},
 completeTask(el){if(cereSala(curTask().id))return;const t=curTask(),id=t.id,rad=el.closest('[data-scope]'),v=vals(rad),m=Object.assign({},modal),c=campuri(rad),snap=JSON.parse(JSON.stringify(t));
   const pune=x=>{x.status='Finalizat';if(v.link!==undefined)x.link=v.link;if(v.copy!==undefined)x.copy=v.copy;},p={idTask:id,link:v.link,copy:v.copy};modal.editing=false;
   if(v.copy===undefined){const muta=()=>patchTask(id,pune),inapoi=()=>patchTask(id,x=>Object.assign(x,snap));muta();return cuAnulare('Task finalizat',()=>bgSync(()=>api('completeTask',p,muta),inapoi),inapoi,muta);}
   peLoc({muta(){const x=taskById(id);if(x)pune(x);},inapoi(){const x=taskById(id);if(x)Object.assign(x,snap);},trimite:al=>api('completeTask',p,al),gata(){toast('Task finalizat');},esec:msg=>redeschide(m,c,msg)});},
 deleteTask(el){if(!confirm('Ștergi definitiv acest task?'))return;return run(el,async()=>{const t=curTask();const back=modal&&modal.back;await api('deleteTask',{idTask:t.id});modal=back?{type:'event',id:back}:null;await done('Task șters');});},
 claimSq(el){return run(el,async()=>{const v=vals(el.closest('[data-scope]'));await api('claimSidequest',{idTask:curTask().id,respEmail:v.resp||me().email});await done('Cerere preluată');});},
 rejectSq(el){return run(el,async()=>{const v=vals(el.closest('[data-scope]'));await api('rejectSidequest',{idTask:curTask().id,motiv:v.motiv});await done('Cerere respinsă');});},
 delChat(el){if(!confirm('Ștergi mesajul?'))return;return run(el,async()=>{await api('deleteChatMsg',{idTask:curTask().id,row:Number(el.dataset.row)});await done();});},
});

// Mesajul apare imediat în discuție; dacă serverul îl refuză, dispare și textul revine în câmp
async function chatPeLoc(idTask,mesaj,f){
  const text=String(mesaj||'').trim();if(!text)throw new Error('Scrie un mesaj.');
  const tmp={idTask,autor:me().nume,functie:me().functie,email:me().email,data:'se trimite…',mesaj:text};
  D.chat=D.chat.concat(tmp);renderApp();if(modal)renderModal();
  try{await api('sendChat',{idTask,mesaj:text});await done();}
  catch(e){D.chat=D.chat.filter(c=>c!==tmp);renderApp();if(modal)renderModal();const ta=$('[data-form="'+f.dataset.form+'"] [name=mesaj]');if(ta)ta.value=text;throw e;}
}

Object.assign(FORMS, {
 async newTask(f){const v=vals(f);if(v.who){const r=resolveWho(v.who);if(!r.u)throw new Error(r.n>1?'Mai multe potriviri — alege din listă.':'Nu găsesc persoana/funcția „'+v.who+'”.');v.respEmail=r.u.email;v.dept=r.u.dept||'';}delete v.who;
  const lines=(v.checklistRaw||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,20);
  v.checklist=lines.map(x=>({t:x,d:false}));delete v.checklistRaw;
  v.etichete=$$('input[name=etichete]:checked',f).map(x=>x.value);
  const ev=modal&&modal.ev,c=campuri(f);modal=ev&&ev!=='GENERAL'?{type:'event',id:ev}:null;taskPeLoc(v,ev,c);},
 async postare(f){await api('addSidequest',vals(f));modal=null;F.scope='general';F.mine=false;view='tasks';await done('Cerere trimisă la PR & Marketing');},
 async chat(f){await chatPeLoc(curTask().id,vals(f).mesaj,f);},
});

/* ---------- salvarea unui task, pe loc ---------- */
function salveazaPeLoc(t,p,m,camp){
  const id=t.id,snap=JSON.parse(JSON.stringify(t)),u=p.respEmail?D.allUsers.find(x=>x.email===p.respEmail):null,eraVot=t.status==='La vot';
  peLoc({
    muta(){const x=taskById(id);if(!x)return;['link','copy','status','deadData','deadOra','idEv'].forEach(k=>{if(p[k]!==undefined)x[k]=p[k];});
      if(p.respEmail!==undefined)Object.assign(x,{respEmail:u?u.email:'',respNume:u?u.nume:'',respFunctie:u?u.functie:''});},
    inapoi(){const x=taskById(id);if(x)Object.assign(x,snap);},
    trimite:al=>api('updateTask',p,al),
    gata(){const x=taskById(id);toast(x&&x.status==='La vot'&&!eraVot&&!p.status?'Link salvat — graficul a fost trimis automat la vot':'Salvat');},
    esec:msg=>redeschide(m,camp,msg)});
}
let NR_TMP=0;
function taskPeLoc(v,ev,camp){
  const u=v.respEmail?D.allUsers.find(x=>x.email===v.respEmail):null,id='tmp'+(++NR_TMP),grafica=!!v.esteGrafica;
  const t={_nou:true,id,idEv:v.idEv||'GENERAL',dept:v.dept||(u&&u.dept)||(grafica?'PR & Marketing':'Birou'),tip:grafica?'Grafica_PR':'General',obligatoriu:false,titlu:v.titlu,
    respEmail:u?u.email:'',respNume:u?u.nume:'',respFunctie:u?u.functie:'',deadData:v.deadData||'',deadOra:v.deadOra||'',link:v.link||'',copy:v.copy||'',
    status:!isMgr()&&u&&u.email!==me().email?'Propunere':'De făcut',pro:0,contra:0,autorCerere:me().nume,checklist:v.checklist||[],etichete:v.etichete||[],membri:[],galerie:[]};
  peLoc({
    muta(){if(!D.tasks.some(x=>x.id===id))D.tasks=D.tasks.concat(t);},
    inapoi(){D.tasks=D.tasks.filter(x=>x.id!==id);},
    trimite:al=>api('addTask',v,al),
    gata(r){const la=t.idEv==='GENERAL'?'':' la „'+evName(t.idEv)+'”';toast(r.inlocuit||(r.proposed?'Propunere trimisă spre aprobare'+la:'Task adăugat'+la+(u&&u.email!==me().email?', pentru '+(u.liber?u.functie:u.nume):'')));},
    esec:msg=>redeschide({type:'newTask',ev},camp,msg)});
}
function votPeLoc(t,p,v,camp){
  const id=t.id,al=x=>x.idTask===id&&String(x.email).toLowerCase()===me().email&&isActiveVote(x),vechi=D.votes.filter(al);
  const nou={idTask:id,email:me().email,votant:me().nume,decizie:p.decizie,categorie:p.decizie==='Bine'?(p.observatie?'Mică observație':''):p.categorie||'',obs:p.decizie==='Bine'?p.observatie||'':p.obs||'',data:'acum',...(D.impersonating?{facutDe:D.impersonatedByName,inLocul:me().liber?IN_CONTUL:me().nume}:{})};
  peLoc({
    muta(){D.votes=D.votes.filter(x=>!al(x)).concat(nou);},
    inapoi(){D.votes=D.votes.filter(x=>!al(x)).concat(vechi);},
    trimite:m=>api('voteTask',p,m),
    gata(r){toast('Vot înregistrat · status: '+r.status);},
    esec:msg=>redeschide({type:'task',id},camp,msg)});
}

/* ---------- schimbări direct de pe card ---------- */
// Task pus la evenimentul greșit: conducerea îl mută. Cele create automat rămân la evenimentul lor.
const evSelect=t=>{
  if(!serverMin('7.5.0')||!isMgr()||t.obligatoriu||t.idEv==='SIDEQUEST'||t.det&&t.det.zile!==undefined)return'';
  const l=D.events.filter(e=>e.status!=='Arhivat').sort((a,b)=>(a.data||'9999').localeCompare(b.data||'9999')).map(e=>[e.id,e.nume+(e.data?' · '+fmtD(e.data):'')]);
  return field('Eveniment','<select name="idEv">'+opts([['GENERAL','Niciunul (activitate generală)'],...l],t.idEv)+'</select>');
};
const coloane=t=>COLS.filter(c=>c.k!==colOf(t.status)&&!oprestiMutarea(t,c));
const termenRapid=t=>isMgr()&&!['HR_Formular','Promo_Planificare','HR_Nr_Voluntari'].includes(t.tip);
const poateRapid=t=>!D.impersonating&&!simplu()&&t.status!=='Propunere'&&!CLOSED.includes(t.status)&&canEditTask(t)&&(coloane(t).length>0||termenRapid(t));
const statBtn=(t,cls)=>{const c=cls||'badge '+(STATUS_CLS[t.status]||'');return poateRapid(t)?`<button type="button" class="${c} stat" data-act="rapid" data-id="${esc(t.id)}" aria-label="Status: ${esc(t.status)}. Schimbă">${esc(t.status)}${ic('chevron-down')}</button>`:`<span class="${c}">${esc(t._nou?'Se salvează…':t.status)}</span>`;};
const maApucBtn=t=>t.status==='De făcut'&&!t.asteapta&&poateRapid(t)&&eAlMeu(t)&&coloane(t).some(c=>c.k==='prog')?`<button type="button" class="btn ghost sm" data-act="maApuc" data-id="${esc(t.id)}">Mă apuc de el</button>`:'';
MODALS.rapid=m=>{
  const t=taskById(m.id);if(!t||!poateRapid(t))return null;const c=coloane(t);
  return `<h2 style="margin:0 40px 4px 0">${esc(t.titlu)}</h2><p class="muted small" style="margin:0 0 12px">Acum: ${esc(t.status)}</p>
  ${c.length?`<div class="rapid">${c.map(x=>`<button type="button" class="btn ${x.k==='done'?'':'ghost'}" data-act="rapidStatus" data-k="${x.k}">${x.k==='done'?ic('check')+' ':''}${x.t}</button>`).join('')}</div>`:''}
  ${termenRapid(t)?`<div data-scope="rapid" style="margin-top:16px"><div class="two">${field('Termen','<input type="date" name="deadData" value="'+esc(t.deadData)+'">')}${field('Ora','<input type="time" name="deadOra" value="'+esc(t.deadOra)+'">')}</div>${field('Responsabil','<select name="resp">'+userOpts(t.respEmail)+'</select>')}${evSelect(t)}<button type="button" class="btn ghost" data-act="rapidSalveaza">Salvează</button></div>`:''}`;
};
Object.assign(ACTIONS,{
 rapid(el){openModal({type:'rapid',id:el.dataset.id,din:modal});},
 rapidStatus(el){const id=modal.id;modal=modal.din||null;renderModal();return kbCommit(id,el.dataset.k);},
 maApuc(el){return kbCommit(el.dataset.id,'prog');},
 rapidSalveaza(el){const m=modal,t=taskById(m.id),rad=el.closest('[data-scope]'),v=vals(rad),p={idTask:t.id};
   if(v.deadData!==(t.deadData||''))p.deadData=v.deadData;if(v.deadOra!==(t.deadOra||''))p.deadOra=v.deadOra;if((v.resp||'')!==(t.respEmail||''))p.respEmail=v.resp||'';if(v.idEv!==undefined&&v.idEv!==t.idEv)p.idEv=v.idEv;
   modal=m.din||null;if(Object.keys(p).length===1){renderModal();return;}
   salveazaPeLoc(t,p,m,campuri(rad));},
});

/* ---------- task-urile finalizate: strânse jos, cu cine și când le-a încheiat; debifarea timp de 24 de ore ---------- */
const DEBIFARE_MS=24*3600*1000;
const gataDe=t=>(t.det&&t.det.gata)||null;
const eResponsabil=t=>t.respEmail?t.respEmail===me().email:normTight(me().functie)===normTight(t.respFunctie);
// Conducerea oricând; responsabilul, 24 de ore după finalizare. Serverul verifică din nou.
const poateDebifa=t=>serverMin('7.4.0')&&!D.impersonating&&t.status==='Finalizat'&&!VOTABLE.includes(t.tip)&&(isMgr()||(eResponsabil(t)&&!!gataDe(t)&&Date.now()-gataDe(t).la<DEBIFARE_MS));
const ziOra=ms=>new Date(ms).toLocaleString('ro-RO',{timeZone:'Europe/Bucharest',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const ziRo=ms=>new Date(ms).toLocaleDateString('sv-SE',{timeZone:'Europe/Bucharest'});
function gataText(t){
  const g=gataDe(t),f=t.det&&t.det.facut;if(!g)return'';
  return `Finalizat de ${f?facutText({facutDe:f.de,inLocul:f.loc}).replace('făcut de ',''):g.de}, ${ziOra(g.la)}`;
}
function laTimp(t){
  const g=gataDe(t);if(!g||!t.deadData)return'';
  const n=Math.round((Date.parse(ziRo(g.la))-Date.parse(t.deadData))/864e5);
  return n<=0?'<span class="badge s-ok">la timp</span>':`<span class="badge s-mod">cu ${n===1?'o zi':n+(n%100>=20||n%100===0?' de':'')+' zile'} întârziere</span>`;
}
// Pe pagina task-ului
const gataHtml=t=>{
  if(t.status!=='Finalizat'||!serverMin('7.4.0'))return bifatHtml(t);
  const txt=gataText(t),p=poateDebifa(t);if(!txt&&!p)return'';
  return `<div class="note"><div>${ic('check')} ${esc(txt||'Task finalizat')} ${laTimp(t)}</div>${p?`<div class="row" style="margin-top:8px"><button class="btn ghost sm" data-act="debifeaza" data-id="${esc(t.id)}">${ic('rotate-ccw')} Debifează, nu e gata</button>${isMgr()?'':`<span class="muted small">se poate până ${ziOra(gataDe(t).la+DEBIFARE_MS)}</span>`}</div>`:''}</div>`;
};
let FIN_N=20,FIN_IMP=false;
const finDeschis=()=>showArch||CLOSED.includes(F.status)||(D.impersonating?FIN_IMP:pref('gata')==='arata');
function finRand(t){
  const p=poateDebifa(t),txt=gataText(t);
  return `<div class="trow" data-act="openTask" data-id="${esc(t.id)}">${p&&!simplu()?`<input type="checkbox" class="rowdone" checked aria-label="Debifează: nu e gata" title="Debifează: nu e gata" data-act="debifeaza" data-id="${esc(t.id)}">`:simplu()?'':'<span class="rowdone-sp"></span>'}<div class="tmain"><div class="ttl">${esc(t.titlu)}</div>
  <div class="tmeta">${t.info?`<span><b>${esc(infoText(t))}</b></span>`:''}${txt?`<span>${ic('check')} ${esc(txt)}</span>`:''}<span>${esc(evName(t.idEv))}</span><span>${esc(t.dept)}</span><span>${t.respNume?esc(t.respNume):'<i>Nealocat</i>'}</span></div></div>
  <div class="tside">${t.status==='Finalizat'?laTimp(t)||badge(t.status):badge(t.status)}<span class="dl">${t.deadData?'termen '+fmtD(t.deadData):'fără termen'}</span>${p&&simplu()?`<button class="btn ghost" data-act="debifeaza" data-id="${esc(t.id)}">Nu e gata</button>`:''}</div></div>`;
}
function finalizateHtml(l){
  l=l.filter(t=>CLOSED.includes(t.status));if(!l.length)return'';
  const cand=t=>(gataDe(t)||{}).la||(t.deadData?Date.parse(t.deadData):0);l.sort((a,b)=>cand(b)-cand(a));
  const d=finDeschis();
  return `<div class="fin"><button type="button" class="fin-h" data-act="finArata" aria-expanded="${d}">${ic('check')} <b>Finalizate (${l.length})</b><span class="muted small">${d?'ascunde':'arată'}</span>${ic('chevron-down')}</button>${d?`<div class="fin-l">${l.slice(0,FIN_N).map(finRand).join('')}${l.length>FIN_N?`<p style="text-align:center"><button class="btn ghost sm" data-act="finMulte">Arată încă ${Math.min(20,l.length-FIN_N)}</button></p>`:''}</div>`:''}</div>`;
}
Object.assign(ACTIONS,{
 finArata(){const d=finDeschis();if(d&&showArch){showArch=false;F.status='';if(D.impersonating)FIN_IMP=false;else if(pref('gata')==='arata'){setPref('gata','ascuns');return;}renderApp();return;}if(CLOSED.includes(F.status)){F.status='';renderApp();return;}if(D.impersonating){FIN_IMP=!d;renderApp();}else setPref('gata',d?'ascuns':'arata');},
 finMulte(){FIN_N+=20;renderApp();},
 debifeaza(el){const id=el.dataset.id,t=taskById(id);if(!t||!poateDebifa(t)){toast('Nu mai poate fi debifat: au trecut 24 de ore. Cere conducerii să îl redeschidă.','err');renderApp();return;}
   const din=(gataDe(t)||{}).din||'De făcut',snap=patchTask(id,x=>{x.status=din;});
   toast('Task redeschis: '+din);
   return bgSync(()=>api('redeschideTask',{idTask:id}),()=>patchTask(id,x=>Object.assign(x,snap)));},
});
