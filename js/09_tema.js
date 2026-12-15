/* ---------- TEMA: întunecat (cum a fost mereu), luminos sau automat după telefon ---------- */
// Alegerea rămâne pe dispozitiv (uso_tema). Modul luminos e o suprapunere peste app.css, fără să-l modifice.

(function(){const s=document.createElement('style');s.textContent=`
:root{--glow:#2a1f0f}
html[data-tema=luminos]{color-scheme:light;--bg:#f7f3ea;--panel:#ffffff;--panel2:#f4eee1;--panel3:#efe7d6;--bd:#e3d9c4;--gold2:#8a6100;--tx:#1d1a14;--mu:#6b6250;--ok:#15803d;--bad:#c62828;--blue:#1d5fbf;--vio:#6d3fc9;--glow:#fff0c2}
html[data-tema=luminos] body{color:var(--tx)}
html[data-tema=luminos] input,html[data-tema=luminos] select,html[data-tema=luminos] textarea,html[data-tema=luminos] .seg{background:#fff}
html[data-tema=luminos] .btn:hover{background:#ffe48a}
html[data-tema=luminos] .btn.ghost:hover{background:var(--panel2)}
html[data-tema=luminos] .btn.danger{background:#fdecec;color:#b3261e;border-color:#f3c2c2}
html[data-tema=luminos] .top{background:rgba(247,243,234,.92)}
html[data-tema=luminos] .botnav{background:rgba(247,243,234,.97)!important}
html[data-tema=luminos] .hact{box-shadow:0 12px 32px rgba(60,45,10,.18)!important}
html[data-tema=luminos] .badge{background:#f1eadb}
html[data-tema=luminos] .s-todo{color:#7a6a45}
html[data-tema=luminos] .s-prog{background:#e6effb;border-color:#b9d0f0}
html[data-tema=luminos] .s-vote{background:#efe8fb;border-color:#d3c3f2}
html[data-tema=luminos] .s-mod{color:#b45309;background:#fdf0e1;border-color:#f1cfa3}
html[data-tema=luminos] .s-ok,html[data-tema=luminos] .chip.on{background:#e6f4ea;border-color:#b5dcc0}
html[data-tema=luminos] .s-bad{background:#fbe9e9;border-color:#efc0c0}
html[data-tema=luminos] .s-new{background:#fff4cc;border-color:#f0d77a}
html[data-tema=luminos] .bar{background:#ece4d2}
html[data-tema=luminos] .ov{background:rgba(40,32,15,.45)}
html[data-tema=luminos] .toast{background:#e6f4ea;border-color:#9fd1ae;box-shadow:0 6px 20px rgba(60,45,10,.18)}
html[data-tema=luminos] .toast.err{background:#fbe9e9;border-color:#efb0b0}
html[data-tema=luminos] .note,html[data-tema=luminos] .who2,html[data-tema=luminos] .prow{background:#fff6d6;border-color:#ecd27a}
html[data-tema=luminos] .boardtag.on{background:#e3f3e6;color:#15803d}
html[data-tema=luminos] .boardtag.off{background:#eee8dc}
html[data-tema=luminos] .imperbar{background:#fff1bf;color:#7a5500}
html[data-tema=luminos] .fchip b{background:#f1eadb}
html[data-tema=luminos] .pi::after,html[data-tema=luminos] .fpi::after{background:linear-gradient(135deg,rgba(0,0,0,.12) 50%,var(--bg) 50%)}
html[data-tema=luminos] .pi,html[data-tema=luminos] .fpi,html[data-tema=luminos] .dpost{box-shadow:0 6px 12px rgba(60,45,10,.18)}
html[data-tema=luminos] .trow:hover,html[data-tema=luminos] .team-card:hover,html[data-tema=luminos] .prow:hover{box-shadow:0 6px 16px rgba(60,45,10,.12)}
html[data-tema=luminos] .votecard{background:var(--panel);box-shadow:0 10px 28px rgba(60,45,10,.15)}
html[data-tema=luminos] .vc-btn,html[data-tema=luminos] .vc-reject{background:var(--panel)}
html[data-tema=luminos] .calf button{border-color:rgba(0,0,0,.12)!important}
html[data-tema=luminos] .calc{border-color:rgba(0,0,0,.08)}
html[data-tema=luminos] .calc.gol{border-color:transparent}
html[data-tema=luminos] .calc.azi{border-color:var(--gold)}
`;document.head.appendChild(s);})();

const TEME=[['intunecat','🌙 Întunecat'],['luminos','☀️ Luminos'],['auto','Automat (ca telefonul)']];
const temaAleasa=()=>{const t=localStorage.getItem('uso_tema');return TEME.some(x=>x[0]===t)?t:'intunecat';};
const temaLuminoasa=()=>document.documentElement.dataset.tema==='luminos';
const MQ_LUMINOS=matchMedia('(prefers-color-scheme: light)');

// Logo-ul lat are literele „USO” albe: în modul luminos folosim o copie cu literele negre (emblema rămâne aurie)
let LOGO_WIDE_NEGRU='';
(function(){const im=new Image();im.onload=()=>{try{
  const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);
  const d=x.getImageData(0,0,c.width,c.height),p=d.data,start=Math.floor(c.width*.43);
  for(let i=0;i<p.length;i+=4){if((i/4)%c.width<start||!p[i+3])continue;const mx=Math.max(p[i],p[i+1],p[i+2]),mn=Math.min(p[i],p[i+1],p[i+2]);
    if(mx>110&&mx-mn<40){p[i]=17;p[i+1]=15;p[i+2]=12;}}
  x.putImageData(d,0,0);LOGO_WIDE_NEGRU=c.toDataURL('image/png');schimbaLogo();
}catch(e){}};im.src=LOGO_WIDE;})();
function schimbaLogo(){
  if(!LOGO_WIDE_NEGRU)return;const lum=temaLuminoasa();
  document.querySelectorAll('img').forEach(i=>{const s=i.getAttribute('src');
    if(lum&&s===LOGO_WIDE)i.setAttribute('src',LOGO_WIDE_NEGRU);else if(!lum&&s===LOGO_WIDE_NEGRU)i.setAttribute('src',LOGO_WIDE);});
}
new MutationObserver(schimbaLogo).observe(document.documentElement,{childList:true,subtree:true});

function aplicaTema(){
  const t=temaAleasa(),lum=t==='luminos'||(t==='auto'&&MQ_LUMINOS.matches);
  document.documentElement.dataset.tema=lum?'luminos':'intunecat';
  // Culorile din calendar sunt scrise în cod: pe fundal deschis trec pe nuanțe mai închise, ca să se citească
  if(typeof CAL_T!=='undefined'){
    CAL_T.ev[2]=lum?'#8a6100':'#ffdb58';CAL_T.post[2]=lum?'#5b3db5':'#c9b8ff';CAL_T.sed[2]=lum?'#1d5fbf':'#9cc7ff';
    CAL_T.ev[1]=lum?'rgba(255,200,40,.28)':'rgba(255,219,88,.18)';
  }
  let m=document.querySelector('meta[name=theme-color]');
  if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m);}
  m.content=lum?'#f7f3ea':'#12100d';
  if(typeof schimbaLogo==='function')schimbaLogo();
}
aplicaTema();
(MQ_LUMINOS.addEventListener?MQ_LUMINOS.addEventListener('change',()=>{if(temaAleasa()==='auto'){aplicaTema();if(D)renderApp();}}):0);

function temaContHtml(){
  const t=temaAleasa();
  return `<h3>Aspect</h3><div class="vtog" style="flex-wrap:wrap">${TEME.map(([k,l])=>`<button type="button" class="${t===k?'on':''}" data-act="setTema" data-t="${k}">${l}</button>`).join('')}</div>
  <p class="muted small">Se păstrează doar pe acest dispozitiv.</p>`;
}

Object.assign(ACTIONS,{
 setTema(el){localStorage.setItem('uso_tema',el.dataset.t);aplicaTema();renderApp();if(modal)renderModal();},
});
