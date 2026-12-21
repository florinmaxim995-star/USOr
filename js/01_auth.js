// 01_auth.js — autentificare: login (OTP/PIN), logout, revendicare funcție, impersonare (admin), setare PIN, cont.

async function showLogin(){
  D=null;modal=null;$('#modal').classList.add('hide');
  drawLogin();
  if(!L.functions.length){try{const r=await api('getLoginOptions');L.functions=r.functions;L.unclaimed=r.unclaimed||[];if(!L.functie||!L.functions.includes(L.functie))L.functie=L.functions[0]||'';}catch(e){L.err=e.message;}drawLogin();}
}

function drawLogin(){
  const fsel=!L.functions.length&&!L.err?'<div class="sk" style="height:44px;margin:0 0 16px" role="status" aria-label="Se încarcă funcțiile"></div>':`<label class="f"><span>Funcția ta</span><select id="fsel" name="functie">${opts(L.functions,L.functie)}</select></label>`;
  const isUnclaimed=L.unclaimed.includes(L.functie);
  let body, showSeg=true;
  if(isUnclaimed&&!L.sent){
    showSeg=false;
    body=`<p class="note" style="margin-bottom:14px">Funcția <b>${esc(L.functie)}</b> nu are cont activ încă. Completează mai jos ca să o ceri: confirmi emailul cu un cod, apoi conducerea aprobă cererea.</p>
    <form data-form="claimReq">${fsel}${field('Numele tău','<input name="nume" maxlength="80" required autofocus placeholder="ex. Popescu Andrei">')}${field('Email (Gmail)','<input name="email" type="email" required placeholder="nume@gmail.com">')}<button class="btn" style="width:100%">Cere funcția</button></form>`;
  } else if(L.mode==='pin'&&!isUnclaimed){
    body=`<form data-form="loginPin">${fsel}${field('PIN (6 cifre)','<input class="pin" type="password" name="pin" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="current-password" required>')}<button class="btn" style="width:100%">Intră</button></form>`;
  } else if(!L.sent){
    body=`<form data-form="otpReq">${fsel}<button class="btn" style="width:100%">Trimite cod pe email</button></form>`;
  } else {
    body=`<form data-form="otpVerify"><p class="muted small">Cod trimis la <b>${esc(L.masked)}</b>. Valabil 10 minute.</p>${field('Cod de 6 cifre','<input class="pin" name="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" autofocus required>')}<button class="btn" style="width:100%">Confirmă</button><div class="row" style="margin-top:10px"><button type="button" class="btn ghost sm" data-act="otpBack">Altă funcție</button></div></form>`;
  }
  const prima=!$('.login.gata');
  app.innerHTML=`<div class="login gata ${prima?'intra':''}"><div class="box"><img src="${LOGO_ICON}" alt="USO"><h1>USO Management</h1><p class="s">Uniunea Studenților din Oradea</p>
  ${showSeg?`<div class="seg"><button class="${L.mode==='otp'?'on':''}" data-act="loginMode" data-m="otp">Cod pe email</button><button class="${L.mode==='pin'?'on':''}" data-act="loginMode" data-m="pin">PIN</button></div>`:''}
  ${L.info?`<p class="note">${esc(L.info)}</p>`:''}${L.err?`<p class="err small" role="alert">${esc(L.err)}</p>`:''}${body}</div></div>`;
}

async function afterLogin(r){
  token=r.token;localStorage.setItem('uso_token',token);localStorage.setItem('uso_fn',L.functie);L.err='';L.sent=false;
  app.innerHTML=schelet();await refresh();if(!D&&token)ecranFaraDate();pushVerifica();
}

function localLogout(){pushTace();token='';localStorage.removeItem('uso_token');localStorage.removeItem('uso_cache');localStorage.setItem('uso_pref_strain','1');D=null;PREF_URCAT='';L.sent=false;ECRAN='';blocheaza();showLogin();}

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
  <p class="muted small">La schimbarea PIN-ului, celelalte sesiuni sunt închise. Dacă ai uitat PIN-ul, intră cu cod pe email și setează unul nou.</p>`}`;
}


Object.assign(ACTIONS, {
 logout(el){MORE_OPEN=false;return run(el,async()=>{try{await api('logout');}catch(e){}localLogout();});},
 openAccount(){MORE_OPEN=false;renderApp();openModal({type:'account'});},
 loginMode(el){L.mode=el.dataset.m;L.err='';drawLogin();},
 openImpersonate(){MORE_OPEN=false;renderApp();openModal({type:'impersonate'});},
 stopImpersonate(el){return run(el,async()=>{const prev=localStorage.getItem('uso_prev_token');if(!prev){localLogout();return;}if(ASTEPT)await ASTEPT.trimite();await coadaGoala();localStorage.removeItem('uso_prev_token');token=prev;localStorage.setItem('uso_token',token);await refresh();});},
 otpBack(){L.sent=false;L.claiming=false;drawLogin();},
});

Object.assign(FORMS, {
 async otpReq(f){const v=vals(f);L.functie=v.functie;L.info='';const r=await api('requestOtp',{functie:v.functie});L.masked=r.maskedEmail;L.sent=true;L.claiming=false;L.err='';drawLogin();},
 async claimReq(f){const v=vals(f);L.functie=v.functie;L.info='';const r=await api('claimFunction',{functie:v.functie,nume:v.nume,email:v.email});L.masked=r.maskedEmail;L.sent=true;L.claiming=true;L.err='';drawLogin();},
 async otpVerify(f){const v=vals(f);let r;
  try{r=await api(L.claiming?'claimVerify':'verifyOtp',{functie:L.functie,otp:v.otp});}
  catch(e){if(!(e.extra&&e.extra.pending))throw e;L.sent=false;L.claiming=false;L.err='';L.info=e.message;drawLogin();return;}
  await afterLogin(r);if(!r.hasPin)toast('Poți seta un PIN din „Setări”.');},
 async loginPin(f){const v=vals(f);L.functie=v.functie;const r=await api('loginPin',{functie:v.functie,pin:v.pin});await afterLogin(r);},
 async impersonate(f){const v=vals(f);const r=resolveWho(v.who);if(!r.u)throw new Error(r.n>1?'Mai multe potriviri — fii mai specific.':'Nu găsesc persoana/funcția „'+v.who+'”.');
  await intraCa(r.u.email);},
 async setPin(f){const v=vals(f);await api('setPin',{pin:v.pin,currentPin:v.currentPin});modal=null;await done('PIN salvat');},
});
