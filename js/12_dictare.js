// 12_dictare.js — dictare vocală în câmpurile de text (Web Speech API, română). Se pune doar text în câmp; nimic nu se
// trimite singur și sunetul nu ajunge pe serverul USO (în Chrome îl transcrie Google).

const Recunoastere=window.SpeechRecognition||window.webkitSpeechRecognition;
let DICT=null; // {el, rec, inainte, dupa, pornit, t}

if(Recunoastere)(function(){
  const s=document.createElement('style');s.textContent=`
.mic-w,label.f>span.mic-w{position:relative;display:block;min-width:0;font-size:inherit;color:inherit;margin:0;text-transform:none;letter-spacing:normal}
.row>.mic-w{flex:1 1 180px}
.mic-w>input,.mic-w>textarea{padding-right:42px}
.mic{position:absolute;right:5px;top:4px;width:32px;height:32px;border:0;border-radius:var(--r1);background:transparent;cursor:pointer;font-size:16px;line-height:32px;padding:0;text-align:center}
.mic:hover{background:var(--panel2)}
.mic.on{background:#dc2626;animation:micp 1.2s infinite}
@keyframes micp{50%{opacity:.55}}
@media(prefers-reduced-motion:reduce){.mic.on{animation:none}}`;document.head.appendChild(s);

  const bun=el=>(el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&['text',''].includes(el.getAttribute('type')||'')))
    &&!el.readOnly&&!el.disabled&&!el.list&&!el.closest('.login,.mic-w')&&!['fq','deptNew'].includes(el.id)&&!/^(who|pin|otp|email|functie|oras)$/.test(el.name)&&!el.inputMode;
  function puneMicrofoane(rad){
    const activ=document.activeElement;
    $$('textarea,input',rad).filter(bun).forEach(el=>{
      const w=document.createElement('span');w.className='mic-w';el.replaceWith(w);w.append(el);
      const b=document.createElement('button');b.type='button';b.className='mic';b.innerHTML=ic('mic');b.setAttribute('aria-label','Dictează');
      b.title='Dictează. În Chrome, sunetul ajunge la Google ca să fie transformat în text; noi păstrăm doar textul.';w.append(b);
    });
    if(activ&&activ!==document.activeElement&&activ.isConnected&&activ!==document.body)activ.focus({preventScroll:true}); // mutarea în pagină pierde focusul
    if(DICT&&!DICT.el.isConnected)opresteDictarea();
  }
  new MutationObserver(m=>{if(m.some(x=>x.addedNodes.length))puneMicrofoane(document.body);}).observe(document.body,{childList:true,subtree:true});
  puneMicrofoane(document.body);

  document.addEventListener('click',e=>{const b=e.target.closest('.mic');if(!b)return;e.preventDefault();
    const el=b.parentElement.querySelector('input,textarea');if(DICT&&DICT.el===el)opresteDictarea();else pornesteDictarea(el,b);});
  // Dacă omul corectează în timp ce dictează, textul lui rămâne și dictarea continuă de acolo
  document.addEventListener('input',e=>{if(DICT&&e.target===DICT.el&&!DICT.scriu){fixeaza();try{DICT.rec.abort();}catch(x){}}});
  document.addEventListener('submit',()=>opresteDictarea(),true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)opresteDictarea();});
})();

// Locul din text unde intră ce se dictează de acum
function fixeaza(){
  const el=DICT.el,v=el.value,p=el.selectionStart==null?v.length:el.selectionStart;
  DICT.inainte=v.slice(0,p);DICT.dupa=v.slice(el.selectionEnd==null?p:el.selectionEnd);
}
function scrieDictat(text){
  const el=DICT.el;let t=text.replace(/\s+/g,' ').trim();if(!t)return;
  const a=DICT.inainte;if(!a||/[.!?…]\s*$|\n\s*$/.test(a))t=t[0].toUpperCase()+t.slice(1);
  let v=a+(a&&!/\s$/.test(a)?' ':'')+t;const loc=v.length;if(DICT.dupa)v+=(/^\s/.test(DICT.dupa)?'':' ')+DICT.dupa;
  if(el.tagName==='INPUT'&&el.maxLength>0&&v.length>el.maxLength){v=v.slice(0,el.maxLength);if(!DICT.plin){DICT.plin=true;toast('Câmpul acesta ține cel mult '+el.maxLength+' de caractere','err');}}
  DICT.scriu=true;el.value=v;try{el.setSelectionRange(Math.min(loc,v.length),Math.min(loc,v.length));}catch(e){}
  el.dispatchEvent(new Event('input',{bubbles:true}));DICT.scriu=false;el.scrollTop=el.scrollHeight;
}
function pornesteDictarea(el,buton){
  opresteDictarea();
  const rec=new Recunoastere();rec.lang='ro-RO';rec.interimResults=true;
  rec.continuous=!/Android/i.test(navigator.userAgent); // pe Android, modul continuu repetă cuvintele; acolo repornim noi
  const d=DICT={el,rec,buton,erori:0};
  el.focus({preventScroll:true});fixeaza();buton.classList.add('on');buton.setAttribute('aria-label','Oprește dictarea');
  rec.onresult=e=>{if(DICT!==d||!d.activ)return;d.erori=0;let gata='',acum='';for(let i=0;i<e.results.length;i++)(e.results[i].isFinal?gata+=e.results[i][0].transcript+' ':acum+=e.results[i][0].transcript);scrieDictat(gata+acum);};
  rec.onerror=e=>{if(DICT!==d)return;
    if(['not-allowed','service-not-allowed','audio-capture'].includes(e.error)){toast(e.error==='audio-capture'?'Nu găsesc niciun microfon.':'Browserul nu are voie la microfon. Permite-l din setările site-ului.','err');opresteDictarea();}
    else if(e.error==='network'&&++d.erori>2){toast('Dictarea are nevoie de internet.','err');opresteDictarea();}
    else if(e.error==='language-not-supported'){toast('Browserul nu știe să dicteze în română.','err');opresteDictarea();}};
  // Browserul se oprește singur după o pauză: cât timp microfonul e activ, pornim din nou
  rec.onend=()=>{if(DICT!==d)return;d.activ=false;if(!d.el.isConnected){opresteDictarea();return;}fixeaza();d.t=setTimeout(()=>{if(DICT===d)asculta(d);},250);};
  asculta(d);
}
function asculta(d){try{d.rec.start();d.activ=true;}catch(e){if(DICT===d&&++d.erori>5)opresteDictarea();else d.t=setTimeout(()=>{if(DICT===d)asculta(d);},600);}}
function opresteDictarea(){
  const d=DICT;if(!d)return;DICT=null;clearTimeout(d.t);d.buton.classList.remove('on');d.buton.setAttribute('aria-label','Dictează');
  try{d.rec.stop();}catch(e){}
}
