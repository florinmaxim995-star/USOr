// 01_auth.js — autentificare: login (OTP/PIN), logout, revendicare funcție, impersonare (admin), setare PIN, cont.

// Linkul din emailul de aprobare deschide direct locul pentru cod, cu funcția aleasă
function codDinLink(){
  const m=/^#cod=(.+)/.exec(location.hash);if(!m)return;
  try{L.functie=decodeURIComponent(m[1]);L.mode='otp';L.sent=true;L.masked='';}catch(e){}
  try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
}
async function showLogin(){
  D=null;modal=null;$('#modal').classList.add('hide');
  codDinLink();drawLogin();
  if(!L.functions.length){try{const r=await api('getLoginOptions');L.functions=r.functions;L.unclaimed=r.unclaimed||[];L.cerere=!!r.cerere;if(!L.functie||!L.functions.includes(L.functie)){L.functie=L.functions[0]||'';L.sent=false;}}catch(e){L.err=e.message;}drawLogin();}
}

function drawLogin(){
  // Ce e deja scris rămâne când schimbi funcția
  ['email','nume'].forEach(k=>{const e=$(`.login input[name=${k}]`);if(e&&e.value!==e.defaultValue)L[k]=e.value;});
  const email=L.email===undefined?localStorage.getItem('uso_email')||'':L.email;
  const fsel=!L.functions.length&&!L.err?'<div class="sk" style="height:44px;margin:0 0 16px" role="status" aria-label="Se încarcă funcțiile"></div>':`<label class="f"><span>Funcția ta</span><select id="fsel" name="functie">${opts(L.functions,L.functie)}</select></label>`;
  const isUnclaimed=L.unclaimed.includes(L.functie);
  let body, showSeg=true;
  if(L.trimisa){
    showSeg=false;body='<button class="btn ghost" style="width:100%" data-act="otpBack">Înapoi</button>';
  } else if(isUnclaimed&&!L.sent){
    showSeg=false;
    body=`<p class="note" style="margin-bottom:14px">Funcția <b>${esc(L.functie)}</b> nu are cont încă. ${L.cerere?'Trimite cererea, iar după aprobare primești codul de acces pe email.':'Completează mai jos ca să o ceri: confirmi emailul cu un cod, apoi conducerea aprobă cererea.'}</p>
    <form data-form="claimReq">${fsel}${field('Numele tău','<input name="nume" maxlength="80" required autofocus autocomplete="name" value="'+esc(L.nume||'')+'" placeholder="ex. Popescu Andrei">')}${field('Email (Gmail)',emailInp(''))}<button class="btn" style="width:100%">${L.cerere?'Trimite cererea':'Cere funcția'}</button></form>`;
  } else if(L.mode==='pin'&&!isUnclaimed){
    body=`<form data-form="loginPin">${fsel}${field('PIN (6 cifre)','<input class="pin" type="password" name="pin" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="current-password" required>')}<button class="btn" style="width:100%">Intră</button></form>`;
  } else if(!L.sent){
    body=`<form data-form="otpReq">${fsel}${field('Emailul contului tău',emailInp(email))}<button class="btn" style="width:100%">Trimite cod pe email</button>${L.cerere?'<div class="row" style="justify-content:center;margin-top:10px"><button type="button" class="btn ghost sm" data-act="amCod">Am deja un cod</button></div>':''}</form>`;
  } else {
    body=`<form data-form="otpVerify"><p class="muted small">${!L.masked?`Scrie codul primit pe email pentru <b>${esc(L.functie)}</b>.`:L.cerere?`Dacă <b>${esc(L.masked)}</b> e emailul contului, codul ajunge imediat. E valabil 10 minute. Nu a venit? Caută în Spam sau verifică adresa.`:`Cod trimis la <b>${esc(L.masked)}</b>. Valabil 10 minute.`}</p>${field('Cod de 6 cifre','<input class="pin" name="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" autofocus required>')}<button class="btn" style="width:100%">Confirmă</button><div class="row" style="margin-top:10px"><button type="button" class="btn ghost sm" data-act="otpBack">Înapoi</button></div></form>`;
  }
  const prima=!$('.login.gata');
  app.innerHTML=`<div class="login gata ${prima?'intra':''}"><div class="box"><img src="${LOGO_ICON}" alt="USO"><h1>USO Management</h1><p class="s">Uniunea Studenților din Oradea</p>
  ${showSeg?`<div class="seg"><button class="${L.mode==='otp'?'on':''}" data-act="loginMode" data-m="otp">Cod pe email</button><button class="${L.mode==='pin'?'on':''}" data-act="loginMode" data-m="pin">PIN</button></div>`:''}
  ${L.info?`<p class="note">${esc(L.info)}</p>`:''}${L.err?`<p class="err small" role="alert">${esc(L.err)}</p>`:''}${body}</div></div>`;
}

function emailInp(v){return `<input name="email" type="email" required maxlength="120" autocomplete="email" value="${esc(v||L.email||'')}" placeholder="nume@gmail.com">`;}

async function afterLogin(r){
  L.info='';token=r.token;localStorage.setItem('uso_token',token);localStorage.setItem('uso_fn',L.functie);L.err='';L.sent=false;
  app.innerHTML=schelet();await refresh();if(!D&&token)ecranFaraDate();if(D&&!D.impersonating)localStorage.setItem('uso_email',me().email);pushVerifica();
}

function localLogout(){if(D&&!D.impersonating)localStorage.setItem('uso_email',me().email);L.email=undefined;localStorage.removeItem('uso_prev_token');modal=null;renderModal();pushTace();token='';localStorage.removeItem('uso_token');localStorage.removeItem('uso_cache');localStorage.setItem('uso_pref_strain','1');D=null;PREF_URCAT='';L.sent=false;ECRAN='';blocheaza();showLogin();}

/* ---------- date ---------- */

function mImpersonate(){
  const opts2=D.allUsers.filter(u=>u.email!==me().email).map(u=>`<option value="${esc(cineU(u))}"></option>`).join('');
  return `<h1>Intră ca…</h1><p class="muted small">Doar tu, ca VPI, poți face asta. Vezi platforma exact ca funcția aleasă, cu setările ei.${serverMin('7.3.0')?' Poți vota și bifa task-uri în locul cuiva; se vede mereu că ai făcut-o tu, iar omul primește notificare.':''} Intrarea rămâne în jurnalul de activitate.</p>
  ${serverMin('7.3.0')?intraLista():`<form data-form="impersonate">${field('Funcție / persoană','<input name="who" list="wimp" autocomplete="off" required placeholder="ex. Manager HR sau Ana Pop"><datalist id="wimp">'+opts2+'</datalist>')}<button class="btn">Intră</button></form>`}`;
}

function mAccount(){
  const need=D.hasPin&&!D.pinFresh;
  return `<h1>Setări</h1><p class="muted small">${nameTag(me().nume)} ${me().liber?'· cont de funcție, fără om':`· ${esc(me().functie)} · ${esc(me().email)}`}</p>
  ${setariHtml()}${inlocuireHtml()}${instalareContHtml()}${D.impersonating?'':`
  <h3>${D.hasPin?'Schimbă PIN-ul':'Setează PIN-ul'}</h3>
  ${!D.hasPin&&!D.pinFresh?'<div class="note">Pentru siguranță, PIN-ul se poate seta doar la maxim 15 minute după autentificarea cu cod pe email. Ieși din cont și intră cu cod.</div>':''}
  <form data-form="setPin">${need?field('PIN curent','<input class="pin" type="password" name="currentPin" inputmode="numeric" maxlength="6" autocomplete="current-password">'):''}${field('PIN nou (exact 6 cifre, fără modele simple)','<input class="pin" type="password" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="new-password" required>')}<button class="btn">Salvează PIN-ul</button></form>
  <p class="muted small">La schimbarea PIN-ului, celelalte sesiuni sunt închise. Dacă ai uitat PIN-ul, intră cu cod pe email și setează unul nou.</p>
  ${serverMin('8.3.0')?`<h3>Dispozitivele tale</h3><p class="muted small">Ai pierdut telefonul sau ai uitat contul deschis undeva? Ieși de peste tot, apoi intră din nou aici.</p><button class="btn ghost" data-act="iesiDeTot">Ieși de pe toate dispozitivele</button>`:''}`}`;
}


Object.assign(ACTIONS, {
 logout(el){return run(el,async()=>{const prev=localStorage.getItem('uso_prev_token');try{await api('logout');if(prev)await api('logout',{token:prev});}catch(e){}localLogout();});},
 iesiDeTot(el){if(!confirm('Ieși din cont de pe toate dispozitivele, și de pe acesta?'))return;
  return run(el,async()=>{await api('iesiDeTot');L.info='Ai ieșit din cont de pe toate dispozitivele.';localLogout();});},
 openAccount(){renderApp();openModal({type:'account'});},
 loginMode(el){L.mode=el.dataset.m;L.err='';drawLogin();},
 openImpersonate(){renderApp();openModal({type:'impersonate'});},
 stopImpersonate(el){return run(el,async()=>{const prev=localStorage.getItem('uso_prev_token');if(!prev){localLogout();return;}if(ASTEPT)await ASTEPT.trimite();await coadaGoala();localStorage.removeItem('uso_prev_token');const alui=token;token=prev;localStorage.setItem('uso_token',token);await refresh();api('logout',{token:alui,doar:true}).catch(()=>{});});},
 otpBack(){L.sent=false;L.claiming=false;L.trimisa=false;L.info='';L.err='';drawLogin();},
 amCod(){L.sent=true;L.claiming=false;L.masked='';L.info='';L.err='';drawLogin();},
});

Object.assign(FORMS, {
 async otpReq(f){const v=vals(f);L.functie=v.functie;L.info='';const r=await api('requestOtp',{functie:v.functie,email:v.email});L.masked=r.maskedEmail;L.sent=true;L.claiming=false;L.err='';drawLogin();},
 async claimReq(f){const v=vals(f);L.functie=v.functie;L.info='';let r;
  try{r=await api('claimFunction',{functie:v.functie,nume:v.nume,email:v.email});}
  catch(e){if(!(e.extra&&e.extra.pending))throw e;L.trimisa=true;L.err='';L.info=e.message;drawLogin();return;}
  L.masked=r.maskedEmail;L.sent=true;L.claiming=true;L.err='';drawLogin();},
 async otpVerify(f){const v=vals(f);let r;
  try{r=await api(L.claiming?'claimVerify':'verifyOtp',{functie:L.functie,otp:v.otp});}
  catch(e){if(!(e.extra&&e.extra.pending))throw e;L.sent=false;L.claiming=false;L.err='';L.info=e.message;drawLogin();return;}
  await afterLogin(r);if(!r.hasPin)toast('Poți seta un PIN din „Setări”.');},
 async loginPin(f){const v=vals(f);L.functie=v.functie;const r=await api('loginPin',{functie:v.functie,pin:v.pin});await afterLogin(r);},
 async impersonate(f){const v=vals(f);const r=resolveWho(v.who);if(!r.u)throw new Error(r.n>1?'Mai multe potriviri — fii mai specific.':'Nu găsesc persoana/funcția „'+v.who+'”.');
  await intraCa(r.u.email);},
 async setPin(f){const v=vals(f);await api('setPin',{pin:v.pin,currentPin:v.currentPin});modal=null;await done('PIN salvat');},
});
