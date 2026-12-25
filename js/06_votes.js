// 06_votes.js — votare: card de vot (swipe), chat pe vot, respingere cu categorii, resetare vot.

const CATS=['Text / conținut','Grafică / design','Dată / oră','Greșeli de scriere','Informații lipsă','Altele'];
// Categorii specifice pentru respingerea unei grafici (task Grafica_PR), ca motivul ales
// să rămână strict pe subiect — mai precise decât generalul "Grafică / design" din CATS.

const CATS_GRAFICA=['Culori','Font sau tipografie','Compoziție sau layout','Imagine sau fundal','Logo sau elemente de brand','Text sau conținut greșit','Claritate mesaj (nu se înțelege ce transmite)','Calitate tehnică (rezoluție, pixelat)','Dimensiune sau format greșit','Nu respectă tema evenimentului','Schimbă tot design-ul','Altele'];

const CATS_FORMULAR=['Întrebări lipsă','Întrebări neclare','Greșeli de scriere','Prea lung','Setări sau acces','Date sau termene greșite','Altele'];
const CATS_TEXT=['Conținut','Ton sau formulare','Greșeli de scriere','Informații lipsă','Dată sau oră','Prea lung','Altele'];
const CATS_CLIP=['Montaj sau ritm','Sunet sau muzică','Text pe ecran','Imagine sau calitate','Durată','Informații greșite sau lipsă','Logo sau elemente de brand','Schimbă tot clipul','Altele'];
const catsFor=t=>t.tip==='Grafica_PR'?CATS_GRAFICA:t.tip==='Vot_Formular'?CATS_FORMULAR:t.tip==='Vot_Text'?CATS_TEXT:t.tip==='Vot_Clip'?CATS_CLIP:CATS;

// ---- Versiuni și termen de vot ----
const fmtMs=ms=>ms?new Date(ms).toLocaleString('ro-RO',{timeZone:'Europe/Bucharest',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
const versCur=t=>(t.versiuni||[]).slice(-1)[0];
const versPrev=t=>(t.versiuni||[]).slice(-2,-1)[0];
const votPanaHtml=t=>t.votPana?`<span class="dl ${t.votPana<Date.now()?'late':''}">${t.votPana<Date.now()?(t.lipsa?'vot obligatoriu din ':'vot întârziat, termen '):'de votat până '}${fmtMs(t.votPana)}</span>`:'';

// Ce s-a cerut la versiunea dinainte; cererea ta apare prima
function cerutInainte(t){
  const p=versPrev(t);if(!p)return [];
  const eu=v=>String(v.email).toLowerCase()===me().email;
  return D.votes.filter(v=>v.idTask===t.id&&v.versiune===p.n&&String(v.decizie).endsWith('Nu e bine')).sort((a,b)=>eu(b)-eu(a)).map(v=>({...v,eu:eu(v)}));
}
function schimbariHtml(t){
  const c=versCur(t),p=versPrev(t);if(!p)return'';
  const cer=cerutInainte(t);
  return `<div class="vc-reject" style="margin:0 auto 12px"><b>Versiunea V${c.n}</b>${c.nota?`<div class="small" style="margin-top:4px">Ce s-a schimbat: ${esc(c.nota)}</div>`:''}
  ${cer.length?`<div class="muted small" style="margin-top:8px">S-a cerut la V${p.n}:</div>${cer.map(v=>`<div class="small" style="margin-top:4px"><b>${v.eu?'Tu':esc(v.votant)}</b> — ${esc(v.categorie)}: ${esc(v.obs)}${motivAdmin(v)}</div>`).join('')}`:''}
  <button class="btn ghost sm" style="margin-top:10px" data-act="compare" data-id="${esc(t.id)}">Compară V${p.n} cu V${c.n}</button></div>`;
}
// Istoricul de pe pagina task-ului
function versiuniBox(t){
  const v=t.versiuni||[];if(!v.length)return'';
  return `<h3>Versiuni</h3>${v.slice().reverse().map(x=>`<div class="small" style="margin:4px 0"><b>V${x.n}</b> <span class="muted">${x.la?fmtMs(x.la)+' · ':''}${esc(x.autor)}</span>${x.nota?' — '+esc(x.nota):''}</div>`).join('')}${v.length>1?`<button class="btn ghost sm" style="margin-top:6px" data-act="compare" data-id="${esc(t.id)}">Compară versiunile</button>`:''}`;
}

function versMedia(v){
  const l=[v.link,...(v.galerie||[])].filter(Boolean);
  return l.map((u,i)=>isFrameUrl(u)?`${mediaPreviewHtml(u)}${linkA(u,frameName(u))}`
    :`<a href="${safeUrl(u)}" target="_blank" rel="noopener noreferrer" style="display:block;margin-bottom:8px"><img src="${esc(imgSrcFor(u))}" alt="V${v.n}, slide ${i+1}" style="width:100%;height:auto;display:block;border-radius:var(--r1)" onerror="this.replaceWith('Deschide slide-ul ${i+1}')"></a>`).join('');
}
function mCompare(t){
  const all=t.versiuni||[],c=versCur(t),p=all.slice(0,-1).find(v=>v.n===modal.cu)||versPrev(t);
  if(!c||!p)return '<p class="muted">Există o singură versiune.</p>';
  const links=v=>JSON.stringify([v.link,v.galerie]);
  const acelasi=links(c)===links(p)&&[c.link,...c.galerie].some(isCanvaUrl);
  const col=v=>`<div style="min-width:0"><b>V${v.n}</b><div class="muted small" style="margin-bottom:8px">${v.la?fmtMs(v.la):'&nbsp;'}</div>${versMedia(v)}${v.copy?`<div class="small" style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:8px">${esc(v.copy)}</div>`:''}</div>`;
  const cer=D.votes.filter(v=>v.idTask===t.id&&v.versiune===p.n&&v.obs);
  return `${modal.fromTask?`<button class="btn ghost sm" data-act="openTask" data-id="${esc(t.id)}" style="margin-bottom:10px">${ic('arrow-left')} Task</button>`:''}<h1>${esc(t.titlu)}</h1>
  ${all.length>2?field('Compară ultima versiune cu','<select id="cmpSel">'+all.slice(0,-1).reverse().map(v=>`<option value="${v.n}"${v.n===p.n?' selected':''}>V${v.n}</option>`).join('')+'</select>'):''}
  ${acelasi?'<div class="note">Ambele versiuni au același link Canva, așa că vezi designul de acum în ambele părți. Ca să rămână varianta veche, încarcă graficele ca poză.</div>':''}
  ${c.nota?`<p class="small">Ce s-a schimbat: ${esc(c.nota)}</p>`:''}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${col(p)}${col(c)}</div>
  ${cer.length?`<h3>Observații la V${p.n}</h3>${cer.map(v=>`<div class="small" style="margin:4px 0"><b>${esc(v.votant)}</b> — ${esc(v.categorie)}: ${esc(v.obs)}${motivAdmin(v)}</div>`).join('')}`:''}`;
}
document.addEventListener('change',e=>{
  if(e.target.id==='cmpSel'&&modal){modal.cu=Number(e.target.value);renderModal();}
  if(e.target.name==='decizie'){const b=$('#notebox');if(b)b.classList.toggle('hide',e.target.value!=='Bine+');}
});
let VC_NOTE_OPEN=false, VC_CHAT_OPEN=false;

function voteCardHtml(t){
  // La vot, graficul poate avea mai multe poze/slide-uri (carusel) — săgețile ‹ › nu declanșează
  // swipe-ul de vot (vezi guard-ul pe .vc-navwrap din listener-ul de pointerdown).
  if(t.tip==='Vot_Varianta')return'';
  const media=`<div class="vc-navwrap">${mediaCarouselHtml(t,false,true)}</div>`;
  const who=t.respNume||t.autorCerere||'Echipa';
  const initials=who.split(/\s+/).map(w=>w[0]||'').slice(0,2).join('').toUpperCase()||'?';
  return `<div class="votecard" data-id="${esc(t.id)}">
    <div class="vc-val like"></div><div class="vc-val nope"></div><div class="vc-stamp like">Bine</div><div class="vc-stamp nope">Nu e bine</div>
    <div class="vc-head"><span class="vc-av">${esc(initials)}</span><div><b>${esc(who)}</b><small>${esc(TIP_LABEL[t.tip]||t.tip)} · ${esc(evName(t.idEv))}</small></div></div>${eticheteVot(t)?`<div style="padding:0 14px 10px">${eticheteVot(t)}</div>`:''}
    ${media}
    ${['Grafica_PR','Vot_Formular','Vot_Text','Vot_Clip'].includes(t.tip)?`<div style="padding:12px 14px 0;font-weight:650">${esc(t.titlu)}</div>`:''}${t.copy?`<div class="vc-caption"${t.link?'':t.tip==='Vot_Clip'?'':' style="font-size:16px;line-height:1.55;min-height:180px;overflow-wrap:anywhere"'}>${esc(t.copy)}</div>`:(media?'':'<div class="vc-caption muted">Fără descriere încă.</div>')}
    <div class="vc-meta">${ic('heart','inimă')} ${t.pro} · ${ic('x','respins')} ${t.contra}${versCur(t)?' · V'+versCur(t).n:''}${t.votPana?' · '+votPanaHtml(t):''}</div>
  </div>`;
}

// Coada de vot, în ordinea afișată
let VOT_INTAI='';   // materialul ales de pe Acasă vine primul
const votePending=()=>D.tasks.filter(x=>canVoteOn(x)&&!myVote(x.id)).sort((a,b)=>(b.id===VOT_INTAI)-(a.id===VOT_INTAI)||byDead(a,b));
// Versiunea văzută de votant; serverul refuză votul dacă materialul s-a schimbat între timp (voteSignature_)
const voteVers=t=>versCur(t)?{versiune:versCur(t).n}:{};
const voteSig=t=>JSON.stringify([t.link||'',t.galerie||[],t.copy||'']);

async function castVote(decizie,categorie,obs,observatie){
  const card=$('.votecard'); // votul merge exact la cardul de pe ecran
  return trimiteVot(card&&taskById(card.dataset.id),decizie,categorie,obs,observatie);
}
async function trimiteVot(t,decizie,categorie,obs,observatie){
  if(!t)return;
  zboara($('#votlock .card')||$('.votecard[data-id="'+CSS.escape(t.id)+'"]'),decizie==='Bine');
  // Votul apare pe loc și trece la cardul următor; serverul îl confirmă în fundal (la eroare se anulează)
  const vechi=D.votes,cerere={idTask:t.id,decizie,categorie,obs,observatie,vazut:voteSig(t),...voteVers(t)};
  D.votes=D.votes.filter(v=>!(v.idTask===t.id&&String(v.email).toLowerCase()===me().email&&isActiveVote(v)))
    .concat({idTask:t.id,email:me().email,votant:me().nume,decizie,categorie:categorie||(observatie?'Mică observație':''),obs:obs||observatie||'',data:'acum',...(D.impersonating?{facutDe:D.impersonatedByName,inLocul:me().liber?IN_CONTUL:me().nume}:{})});
  VC_REJECT_OPEN=VC_NOTE_OPEN=VC_CHAT_OPEN=false;renderApp();
  try{
    const r=await api('voteTask',cerere);
    toast('Vot înregistrat'+(r.status&&r.status!=='La vot'?' · status: '+r.status:''));
    if(!_dataFresh)await refresh(true);
  }catch(e){D.votes=vechi;renderApp();toast(e.message||'Eroare','err');await refresh(true);}
}
// Discuția despre materialul de pe card, deschisă din 💬: întrebări și feedback, mesaj cu mesaj, fără să votezi.

function voteChatHtml(t){
  const chat=D.chat.filter(c=>c.idTask===t.id);
  return `<div class="vc-chat"><p class="muted small" style="margin:14px 0 6px">Mesajele ajung la ${esc((t.respNume||'autor').split(' ')[0])} și la cei care au scris aici. Votul rămâne separat.</p>
  <div class="chat" style="max-height:200px">${chat.length?chat.map(c=>`<div class="msg">${isMgr()?`<button class="del" data-act="delVoteChat" data-tid="${esc(t.id)}" data-row="${c.row}" title="Șterge">${ic('x')}</button>`:''}<small><b>${esc(c.autor)}</b> · ${esc(c.data)}</small><div style="white-space:pre-wrap">${esc(c.mesaj)}</div>${rxHtml(c)}</div>`).join(''):'<span class="muted small">Niciun mesaj încă.</span>'}</div>
  <form data-form="voteChat" data-id="${esc(t.id)}" class="row" style="margin-top:2px"><input name="mesaj" maxlength="5000" minlength="3" placeholder="Scrie un mesaj…" style="flex:1" required autocomplete="off"><button class="btn sm">Trimite</button></form></div>`;
}

// Formularul „Pune ceva la vot”; la schimbarea tipului, ce s-a scris rămâne în modal.v
function mPropune(){
  const t=modal.tip,v=modal.v||{},evs=D.events.filter(e=>e.status!=='Arhivat').map(e=>[e.id,e.nume]);
  const ex={grafica:'ex. Afiș Balul Bobocilor',formular:'ex. Înscriere voluntari',text:'ex. Text pentru postarea de 1 Decembrie',clip:'ex. Clip pentru Balul Bobocilor'}[t];
  return `<h1>Pune ceva la vot</h1><div class="seg" style="flex-wrap:wrap">${[['grafica','Grafică'],...(serverMin('6.9.0')?[['clip','Clip']]:[]),['formular','Formular'],['text','Text'],...(serverMin('6.9.0')?[['varianta','Alege varianta']]:[])].map(([k,l])=>`<button type="button" class="${k===t?'on':''}" data-act="propTip" data-t="${k}">${l}</button>`).join('')}</div>
  ${t==='varianta'?formVarianta():`<form data-form="propuneVot">${field('Titlu',`<input name="titlu" maxlength="150" required value="${esc(v.titlu)}" placeholder="${ex}">`)}
  ${t==='text'?field('Textul de votat','<textarea name="copy" required minlength="10" style="min-height:170px">'+esc(v.copy)+'</textarea>'):''}
  ${t==='grafica'?field('Poze (una sau mai multe)','<input type="file" id="propPoze" multiple accept="image/png,image/jpeg,image/webp,image/gif">'):''}
  ${t==='clip'?campuriClip(v.link,v,'link'):field({grafica:'Sau link (Canva, Drive)',formular:'Linkul formularului',text:'Link (opțional)'}[t],`<input type="url" name="link" value="${esc(v.link)}" ${t==='formular'?'required':''} placeholder="https://…">`)}
  ${t==='text'?'':field(t==='grafica'?'Textul postării (opțional)':t==='clip'?'Descriere (opțional)':'Ce să urmărească cei care votează (opțional)','<textarea name="copy">'+esc(v.copy)+'</textarea>')}
  ${evs.length?field('Eveniment','<select name="idEv">'+opts([['GENERAL','Fără eveniment'],...evs],v.idEv||'GENERAL')+'</select>'):''}
  ${serverMin('6.9.0')?`<div class="bife">${bifaUrgent(v.urgent)}</div><details class="hint"><summary>Când se aprobă?</summary><p>Neurgent: se încheie după ce votează toți; după 24 de ore votul devine obligatoriu. Urgent: ajunge ${ic('heart','inimă')} de la Președinte și încă 2 din Birou sau Secretariat. Un singur ${ic('x')} o întoarce la tine, cu feedback. Tu nu îți poți vota propria propunere.</p></details>`:`<p class="muted small">${serverMin('6.6.2')?'Se aprobă cu 3 voturi '+ic('heart','inimă')+' sau doar cu '+ic('heart','inimă')+' de la Președinte. După termenul de vot ajung 2 '+ic('heart','inimă')+'.':'Se aprobă cu 3 voturi '+ic('heart')+'; după termenul de vot ajung 2 sau votul Președintelui.'} Un singur ${ic('x')} o întoarce la tine, cu feedback. Tu nu îți poți vota propria propunere.</p>`}
  <button class="btn">Trimite la vot</button></form>`}`;
}
// Linkul, fișierul și detaliile unui clip
const campuriClip=(link,d,nume)=>`${field('Link (YouTube, Drive, TikTok, Instagram, Facebook, Canva, CapCut)',`<input type="url" name="${nume||'qlink'}" value="${esc(link)}" placeholder="https://…">`)}
  ${field('Sau un fișier din galerie (cel mult 50 MB)',`<input type="file" data-fis="clip" accept="${ACCEPT_CLIP}">`)}${modal&&modal.fis&&modal.fis.clip?`<p class="small" style="margin:-6px 0 8px">Ales: ${esc(modal.fis.clip.name)}</p>`:''}<p class="small muted" id="stareInc"></p>
  <p class="muted small" style="margin-top:-4px">Clipul trebuie să fie public, altfel colegii văd doar butonul „Deschide”. Pe Instagram și Facebook nu putem verifica asta automat.</p>
  <label class="citem" style="margin-bottom:12px"><input type="checkbox" name="whatsapp" ${d&&d.whatsapp?'checked':''}><span>Nu merge încărcarea: „Uită-te pe WhatsApp”</span></label>${bifeClip(d)}`;
const citesteB64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>no(new Error('Poza nu s-a putut citi.'));r.readAsDataURL(f);});

Object.assign(VIEWS, {
 votes(){
  const t=D.tasks.filter(t=>VOTABLE.includes(t.tip)&&['La vot','Modificări'].includes(t.status)).sort(byDead);
  const canReview=me().poateVota||isMgr();
  const props=canReview?D.tasks.filter(x=>x.status==='Propunere'):[];
  const pending=votePending();
  const cur=pending[0];
  const aleMele=t.filter(x=>x.respEmail===me().email);
  const rand=x=>`<div class="trow" data-act="openTask" data-id="${esc(x.id)}"><div class="tmain"><div class="ttl">${esc(x.titlu)}</div><div class="tmeta">${evById(x.idEv)?`<span>${esc(evName(x.idEv))}</span>`:''}${x.tip==='Vot_Varianta'?'':`<span>${ic('heart','inimă')} ${x.pro} · ${ic('x','respins')} ${x.contra}</span>`}${x.lipsa?`<span>${x.lipsa.length===1?'mai lipsește un vot':'mai lipsesc '+x.lipsa.length+' voturi'}</span>`:''}${eticheteVot(x)}${versPrev(x)?`<span>V${versCur(x).n}</span>`:''}${votPanaHtml(x)}${myVote(x.id)?'<span>'+ic('check')+' ai votat</span>':''}</div>${butoaneVot(x)}</div>${x.status==='La vot'?'':`<div class="tside">${badge(x.status)}</div>`}</div>`;
  const nrMsg=cur?D.chat.filter(c=>c.idTask===cur.id).length:0;
  const cardSec=cur&&cur.tip==='Vot_Varianta'?`<div class="sec"><div class="hd"><h2>De votat <span class="muted small">(${pending.length} rămase)</span></h2></div><div class="card"><h2 style="margin:0 0 8px;font-size:16px">${esc(cur.titlu)}</h2><div class="row" style="margin-bottom:8px">${eticheteVot(cur)}${votPanaHtml(cur)}</div>${cur.copy?`<p style="white-space:pre-wrap">${esc(cur.copy)}</p>`:''}${(cur.det||{}).faza==='departajare'?`<div class="note">${regulaVot(cur)}</div>`:''}${varianteHtml(cur)}</div></div>`:cur?`<div class="sec"><div class="hd"><h2>De votat <span class="muted small">(${pending.length} rămase)</span></h2></div>
    ${schimbariHtml(cur)}<div class="votestack">${voteCardHtml(cur)}</div>
    ${D.signerSlot==='PRESEDINTE'&&!cur.lipsa&&serverMin('6.6.2')&&['Grafica_PR','Sidequest_PR','Vot_Formular','Vot_Text'].includes(cur.tip)&&!cur.contra?'<p class="muted small" style="text-align:center;margin:10px 0 0">'+ic('heart','inimă')+' de la tine aprobă materialul pe loc.</p>':''}
    <div class="vc-actions"><button class="vc-btn nope" data-act="voteNope" title="Nu e bine" aria-label="Nu e bine">${ic('x')}</button><button class="vc-btn" data-act="voteMsg" title="Mesaje" aria-label="Mesaje" style="position:relative;color:inherit">${ic('message-circle')}${nrMsg?`<b class="bdg">${nrMsg}</b>`:''}</button><button class="vc-btn like" data-act="voteLike" title="Bine" aria-label="Bine">${ic('heart')}</button></div>
    <div style="text-align:center;margin-top:12px"><button class="btn ghost sm" data-act="voteNote">${ic('heart')} Bine, cu o mică observație</button></div>
    <div class="vc-reject ${VC_NOTE_OPEN?'':'hide'}" id="vcNote">${field('Observația ta (nu oprește aprobarea)','<textarea name="observatie" id="vcNoteTxt" placeholder="ex: lipsește o virgulă după „Bun venit”"></textarea>')}
    <div class="row"><button class="btn" data-act="submitVoteNote">Votează „Bine”</button><button class="btn ghost" data-act="cancelVoteReject">Renunță</button></div></div>
    <div class="vc-reject ${VC_REJECT_OPEN?'':'hide'}" id="vcReject"><p class="muted small" style="margin-top:0">Ai apăsat ${ic('x')} — spune ce trebuie schimbat. Fără feedback, votul nu se trimite.</p>
    ${field('Motiv','<select name="categorie">'+opts(catsFor(cur))+'</select>')}${field('Observații (min. 15 caractere, 3 cuvinte)',`<textarea name="obs" id="vcObs" placeholder="${cur.tip==='Grafica_PR'?'ex: titlul e prea mic și greu de citit pe mobil':''}"></textarea>`)}
    <div class="row"><button class="btn" data-act="submitVoteReject">Trimite respingerea</button><button class="btn ghost" data-act="cancelVoteReject">Renunță</button></div>
    </div>${VC_CHAT_OPEN?`<div class="vc-reject">${voteChatHtml(cur)}</div>`:''}</div>`
    :(t.some(canVoteOn)?`<div class="sec"><div class="empty">${ic('party-popper')} Ai votat tot. Mulțumim!</div></div>`:'');
  return `<div class="row sec"><h2 class="grow tp" style="margin:0">Voturi</h2><button class="btn" data-act="propune">${ic('plus')} Pune ceva la vot</button></div>${pushInvitatie()}${cardSec}${props.length?`<div class="sec"><div class="hd"><h2>Propuneri de task</h2></div>${props.map(x=>`<div class="prow"><div><b>${esc(x.titlu)}</b><div class="muted small">pentru ${esc(x.respFunctie||'nealocat')}${x.respNume?' — '+esc(x.respNume):''} · propus de ${esc(x.autorCerere)}${x.deadData?' · termen '+fmtD(x.deadData):''}</div></div><div class="pa2">${D.signerSlot==='VPI'?`<button class="btn sm" data-act="approveProp" data-id="${esc(x.id)}">${ic('check')} Aprobă</button><button class="btn sm ghost" data-act="rejectProp" data-id="${esc(x.id)}">${ic('x')} Respinge</button>`:'<span class="muted small">Așteaptă VPI</span>'}</div></div>`).join('')}</div>`:''}
  ${aleMele.length?`<div class="sec"><div class="hd"><h2>Trimise de tine</h2></div>${aleMele.map(rand).join('')}</div>`:''}
  ${sect('vtoate',`Toate materialele la vot (${t.length})`,t.length?t.map(rand).join(''):'<div class="empty">Nimic în votare acum.</div>',!cur&&!aleMele.length&&!simplu())}
  ${D.limitat?(l=>sect('vrez',`Alegeri încheiate (${l.length})`,l.length?l.map(rand).join(''):'',false))(D.tasks.filter(x=>x.altuia&&x.tip==='Vot_Varianta'&&CLOSED.includes(x.status))):''}
  ${simplu()?'':sect('vfeed','Feedback recent la grafici',dashFeedbackPostits(),false)}`;
 },
});

Object.assign(ACTIONS, {
 voteLike(){return castVote('Bine');},
 propune(){if(!serverMin('6.5.0')){toast('Butonul are nevoie de serverul nou (6.5.0). Anunță administratorul platformei.','err');return;}openModal({type:'propune',tip:'grafica',v:{},fis:{},n:2});},
 propTip(el){modal.v=Object.assign(modal.v||{},vals($('#modal form')));modal.tip=el.dataset.t;renderModal();},
 voteMsg(){VC_CHAT_OPEN=!VC_CHAT_OPEN;VC_REJECT_OPEN=VC_NOTE_OPEN=false;renderApp();const o=$('.vc-chat [name=mesaj]');if(o)o.focus();},
 voteNope(){VC_REJECT_OPEN=true;VC_NOTE_OPEN=VC_CHAT_OPEN=false;renderApp();const o=$('#vcObs');if(o)o.focus();},
 voteNote(){VC_NOTE_OPEN=true;VC_REJECT_OPEN=VC_CHAT_OPEN=false;renderApp();const o=$('#vcNoteTxt');if(o)o.focus();},
 submitVoteNote(el){return run(el,async()=>{const o=$('#vcNoteTxt').value.trim();if(!o)throw new Error('Scrie observația sau apasă pe inimă.');await castVote('Bine','','',o);});},
 compare(el){openModal({type:'compare',id:el.dataset.id,fromTask:!!(modal&&modal.type==='task')});},
 cancelVoteReject(){VC_REJECT_OPEN=VC_NOTE_OPEN=false;renderApp();},
 delVoteChat(el){if(!confirm('Ștergi mesajul?'))return;return run(el,async()=>{await api('deleteChatMsg',{idTask:el.dataset.tid,row:Number(el.dataset.row)});await done();});},
 submitVoteReject(el){return run(el,async()=>{const box=$('#vcReject');const v=vals(box);
   if(!v.obs||v.obs.trim().length<15||v.obs.trim().split(/\s+/).length<3)throw new Error('Scrie un motiv mai detaliat (minim 15 caractere, 3 cuvinte).');
   await castVote('Nu e bine',v.categorie,v.obs);});},
 resetVote(el){return run(el,async()=>{const t=curTask(),v=vals(el.closest('[data-scope]'));await api('resetVoteRound',{idTask:t.id,link:v.link,copy:v.copy,nota:v.nota});if(modal)modal.editing=false;await done('Retrimis la vot');});},
 submitVote(el){return run(el,async()=>{const t=curTask(),v=vals(el.closest('[data-scope]'));if(!v.decizie)throw new Error('Alege Bine sau Nu e bine.');
   const cuObs=v.decizie==='Bine+';if(cuObs&&!(v.observatie||'').trim())throw new Error('Scrie observația sau alege „Bine”.');
   if(v.decizie==='Nu e bine'&&((v.obs||'').trim().length<15||v.obs.trim().split(/\s+/).length<3))throw new Error('Scrie un motiv mai detaliat (minim 15 caractere, 3 cuvinte).');
   votPeLoc(t,{idTask:t.id,decizie:cuObs?'Bine':v.decizie,categorie:v.categorie,obs:v.obs,observatie:cuObs?v.observatie:'',vazut:voteSig(t),...voteVers(t)},v,campuri(el.closest('[data-scope]')));});},
});

Object.assign(FORMS, {
 async propuneVot(f){
   const tip=modal.tip,v=vals(f),inp=$('#propPoze',f),poze=tip==='grafica'&&inp?[...inp.files]:[];
   if(tip==='grafica'&&!v.link&&!poze.length)throw new Error('Pune o poză sau un link.');
   if(poze.length+(v.link?1:0)>10)throw new Error('Cel mult 10 slide-uri la o grafică.');
   for(let i=0;i<poze.length;i++)poze[i]=await micsoreaza(poze[i]);
   for(const p of poze){if(!/^image\/(png|jpe?g|webp|gif)$/.test(p.type))throw new Error('Acceptăm doar imagini PNG, JPG, WEBP sau GIF.');if(p.size>10*1024*1024)throw new Error('„'+p.name+'” depășește 10 MB.');}
   const fisClip=tip==='clip'&&!v.link&&(modal.fis||{}).clip;
   if(tip==='clip'&&!v.link&&!fisClip&&!v.whatsapp)throw new Error('Pune un link, un fișier sau bifează „Uită-te pe WhatsApp”.');
   if(fisClip)v.link=await incarcaClip(fisClip,spuneIn('#stareInc'));
   const r=await api('propuneVot',{tip,urgent:!!v.urgent,...(tip==='clip'?{stadiu:v.stadiu,premium:!!v.premium,whatsapp:!!v.whatsapp}:{}),titlu:v.titlu,link:v.link||'',copy:v.copy||'',idEv:v.idEv||'GENERAL',cuPoza:poze.length>0});
   modal=null;renderModal();
   try{
     for(let i=0;i<poze.length;i++){
       toast(poze.length>1?`Se încarcă poza ${i+1} din ${poze.length}…`:'Se încarcă poza…');
       await api(i||v.link?'addGalleryImage':'uploadTaskImage',{idTask:r.id,fileName:poze[i].name,mimeType:poze[i].type,base64:await citesteB64(poze[i])});
     }
   }catch(e){await refresh(true);openModal({type:'task',id:r.id});throw new Error('Propunerea există, dar nu s-au încărcat toate pozele: '+e.message+' Adaugă-le de aici.');}
   await done('Trimis la vot');
 },
 async voteChat(f){await chatPeLoc(f.dataset.id,vals(f).mesaj,f);},
});
