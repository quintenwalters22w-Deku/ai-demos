const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* menu */
const mb=$('.menu-btn'),menu=$('#menu');
mb.addEventListener('click',()=>{const o=menu.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
menu.addEventListener('click',e=>{if(e.target.closest('a')){menu.classList.remove('open');mb.setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){menu.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.focus()}});

/* before/after: range value = % of width showing "before" from the left */
const ba=$('#ba'),rng=$('#baRange'),baLive=$('#baLive');
function setBA(v,announce){
  v=Math.max(0,Math.min(100,+v));rng.value=v;ba.style.setProperty('--pos',v+'%');
  const txt=v>=95?'Showing the before site (example)':v<=5?'Showing the after site (example)':`Showing ${Math.round(v)}% before, ${Math.round(100-v)}% after`;
  rng.setAttribute('aria-valuetext',txt);
  $$('[data-ba]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ba===v)));
  if(announce)baLive.textContent=txt;
}
rng.addEventListener('input',()=>setBA(rng.value));
rng.addEventListener('change',()=>setBA(rng.value,true));
$$('[data-ba]').forEach(b=>b.addEventListener('click',()=>setBA(b.dataset.ba,true)));
setBA(50);

/* site builder */
const TR={
  plumb:{name:'Rillito Plumbing',head:'Leak? Clog? No hot water?',sub:'Same-day service, upfront pricing.',svc:['Water heaters','Drain cleaning','Leak repair','Repipes'],rev:'"Showed up in an hour and fixed the leak." (example review)',em:'24/7 emergency plumbing'},
  hvac:{name:'Saguaro Comfort Air',head:'AC out in 110°? We\'re on the way.',sub:'Repairs, tune-ups and new systems.',svc:['AC repair','Tune-ups','Heat pumps','Ductwork'],rev:'"House was cool again by dinner." (example review)',em:'Same-day AC repair'},
  roof:{name:'Sabino Peak Roofing',head:'Monsoon damage? Free roof check.',sub:'Tile, shingle and flat roofs.',svc:['Leak repair','Tile roofs','Flat roofs','Inspections'],rev:'"Clear quote, clean job site." (example review)',em:'Storm tarping available'},
  elec:{name:'Pima Spark Electric',head:'Licensed electricians, on time.',sub:'Panels, lighting, EV chargers.',svc:['Panel upgrades','EV chargers','Lighting','Troubleshooting'],rev:'"Explained everything before starting." (example review)',em:'After-hours electrical'},
  land:{name:'Tanque Verde Yards',head:'Desert yards that look great.',sub:'Low-water design and upkeep.',svc:['Xeriscape','Drip irrigation','Cleanups','Pavers'],rev:'"Yard finally looks finished." (example review)',em:'Monsoon cleanups booking now'},
  pest:{name:'Catalina Pest Guard',head:'Scorpions inside? Not for long.',sub:'Scorpions, roaches, termites.',svc:['Scorpions','Termites','Rodents','Monthly plans'],rev:'"No scorpions since the first visit." (example review)',em:'Same-day scorpion service'}
};
const AREAS=['Tucson','Marana','Oro Valley','Vail','Sahuarita','Catalina Foothills'];
const bT=$('#bTrade'),bN=$('#bName');
const feats={call:$('#fCall'),quote:$('#fQuote'),rev:$('#fReviews'),areas:$('#fAreas'),em:$('#fEmerg')};
function pages(){return $$('#bPages input:checked').map(i=>i.value)}
function mockHTML(phone){
  const t=TR[bT.value],nm=esc(bN.value.trim()||t.name),f={};for(const k in feats)f[k]=feats[k].checked;const pg=pages();
  let h='';
  if(f.em)h+=`<div class="m-emerg">⚡ ${esc(t.em)}</div>`;
  h+=`<div class="m-bar"><b>${nm}</b>${pg.length?`<span class="m-nav">${pg.slice(0,4).map(esc).join(' · ')}</span>`:''}${f.call?'<span class="m-callbtn">📞 520-555-0142</span>':''}</div>`;
  h+=`<div class="m-hero"><div><small>${f.areas?'Tucson & nearby towns':'Example business'}</small><strong>${esc(t.head)}</strong><p>${esc(t.sub)}</p>`;
  const ctas=[];if(f.call)ctas.push('<span class="c">Tap to call</span>');if(f.quote)ctas.push('<span class="q">Free quote</span>');
  h+=ctas.length?`<div class="m-ctas">${ctas.join('')}</div>`:'<p class="m-none">No clear next step for the visitor</p>';
  h+='</div>';
  if(f.quote)h+='<div class="m-form"><b>Get a quote</b><i></i><i></i><span>Send</span></div>';
  h+='</div>';
  if(pg.includes('Services'))h+=`<div class="m-tiles">${t.svc.map(s=>`<span>${esc(s)}</span>`).join('')}</div>`;
  if(f.rev)h+=`<div class="m-rev"><span class="st">★★★★★</span><span>4.9 example rating · ${esc(t.rev)}</span></div>`;
  if(f.areas)h+=`<div class="m-areas">${AREAS.map(a=>`<span>📍 ${a}</span>`).join('')}</div>`;
  if(pg.length)h+=`<div class="m-pages">Pages: Home, ${pg.map(esc).join(', ')}</div>`;
  if(phone&&f.call)h+='<div class="m-sticky">📞 Tap to call</div>';
  return h;
}
function score(){
  const f={};for(const k in feats)f[k]=feats[k].checked;const pg=pages();
  let s=20+(f.call?22:0)+(f.quote?18:0)+(f.rev?14:0)+(f.areas?8:0)+(f.em?4:0)+(pg.includes('Services')?6:0)+(pg.includes('Service areas')?4:0)+(pg.includes('Reviews')?4:0);
  s=Math.min(100,s);
  let tip;
  if(!f.call)tip='Biggest gap: no click-to-call. On a phone, that is where most trade jobs start.';
  else if(!f.quote)tip='Add a quote form so after-hours visitors can still reach you.';
  else if(!f.rev)tip='Add reviews. New visitors look for proof before they call.';
  else if(!f.areas)tip='List your service areas so people in Marana or Vail know you cover them.';
  else tip='Strong setup: clear next step, proof and coverage up front.';
  return {s,tip};
}
let rt;
function render(){
  $('#mockDesk').innerHTML=mockHTML(false);$('#mockPhone').innerHTML=mockHTML(true);
  const nm=(bN.value.trim()||TR[bT.value].name).toLowerCase().replace(/[^a-z0-9]/g,'');
  $('#urlBar').textContent=(nm||'yourshop')+'.example';
  clearTimeout(rt);rt=setTimeout(()=>{const {s,tip}=score();$('#sNum').textContent=s;$('#sBar').style.width=s+'%';$('#sTip').textContent=tip},120);
}
bT.addEventListener('change',()=>{bN.placeholder='e.g. '+TR[bT.value].name;render()});
bN.addEventListener('input',render);
$('#builder').addEventListener('change',render);
$$('[data-preset]').forEach(b=>b.addEventListener('click',()=>{
  const p=b.dataset.preset;
  const on={all:{call:1,quote:1,rev:1,areas:1,em:1},lean:{call:1,quote:1,rev:0,areas:0,em:0},none:{}}[p];
  for(const k in feats)feats[k].checked=!!on[k];
  $$('#bPages input').forEach(i=>i.checked=p==='all'?true:p==='lean'?['Services'].includes(i.value):false);
  render();
}));
$$('.vt').forEach(b=>b.addEventListener('click',()=>{$('#frames').dataset.view=b.dataset.view;$$('.vt').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}));
render();

/* calculator */
const fmt=n=>'$'+Math.round(n).toLocaleString('en-US');
const one=n=>(Math.round(n*10)/10).toLocaleString('en-US');
function calc(){
  const v=+$('#cVis').value,b=+$('#cBefore').value,a=+$('#cAfter').value,c=+$('#cClose').value,j=Math.max(0,+$('#cJob').value||0);
  $('#oVis').textContent=v.toLocaleString('en-US');$('#oBefore').textContent=b.toFixed(1)+'%';$('#oAfter').textContent=a.toFixed(1)+'%';$('#oClose').textContent=c+'%';
  const ln=v*b/100,la=v*a/100,xj=Math.max(0,(la-ln)*c/100),xr=xj*j;
  $('#rNow').textContent=one(ln);$('#rAfter').textContent=one(la);$('#rJobs').textContent=one(xj);$('#rRev').textContent=fmt(xr);
  const mx=Math.max(ln,la,0.1);$('#barNow').style.height=(ln/mx*100)+'%';$('#barAfter').style.height=(la/mx*100)+'%';
  const net=xr-99;
  $('#rBe').textContent=a<=b?'With these example numbers the rebuild adds no extra leads. Try a higher "after" rate.':
    net<=0?'With these example numbers the extra jobs would not cover the $99/mo yet.':
    `At these example numbers, the $1,000 setup would be covered in about ${Math.max(1,Math.ceil(1000/net))} month${Math.ceil(1000/net)>1?'s':''}.`;
}
$('#calcForm').addEventListener('input',calc);calc();

/* faq */
$$('#faqList button').forEach(b=>b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!o));document.getElementById(b.getAttribute('aria-controls')).hidden=o}));

/* form */
const form=$('#form'),msg=$('#formMsg');
function setErr(el,t){el.setAttribute('aria-invalid',t?'true':'false');$('#'+el.id+'-e').textContent=t||''}
form.addEventListener('submit',e=>{
  e.preventDefault();msg.className='form-msg';msg.textContent='';
  const n=$('#fn'),bz=$('#fb'),p=$('#fp'),em=$('#fe');let bad=[];
  setErr(n,n.value.trim().length<2?'Please enter your name.':'');
  setErr(bz,!bz.value.trim()?'Please enter your business name.':'');
  setErr(p,p.value.replace(/\D/g,'').replace(/^1/,'').length!==10?'Please enter a 10-digit phone number.':'');
  setErr(em,em.value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())?'Please check the email address.':'');
  bad=[n,bz,p,em].filter(x=>x.getAttribute('aria-invalid')==='true');
  if(bad.length){msg.className='form-msg bad';msg.textContent=`Please fix ${bad.length} field${bad.length>1?'s':''} above.`;bad[0].focus();return}
  msg.className='form-msg ok';
  msg.textContent=`Thanks, ${n.value.trim().split(' ')[0]}! This is a demo form, so nothing was sent. To set up a real call, text or call 520-474-0291.`;
  form.querySelector('button[type=submit]').textContent='Request received (demo)';
});
