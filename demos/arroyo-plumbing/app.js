(function(){
document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
const t=document.querySelector('.toggle'),m=document.getElementById('menu');
if(t&&m){t.addEventListener('click',()=>{const o=m.classList.toggle('open');t.setAttribute('aria-expanded',String(o));t.setAttribute('aria-label',o?'Close menu':'Open menu');});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('open')){t.click();t.focus();}});}
// job quote estimator
const f=document.getElementById('builder');
if(f){const $=id=>document.getElementById(id),fmt=n=>'$'+Math.round(n).toLocaleString('en-US');
 const bases={clog:[129,249],heater:[450,1800],leak:[225,950],fixture:[99,349],camera:[249,449],remodel:[800,3500]};
 const jobLabels={clog:'Clog / drain',heater:'Water heater',leak:'Leak repair',fixture:'Toilet / faucet',camera:'Sewer camera',remodel:'Remodel rough-in'};
 const once={camera:149,jet:395,permit:95,flush:179};
 const calc=()=>{
  const job=f.querySelector('input[name=job]:checked').value;
  const urg=f.querySelector('input[name=urgency]:checked').value;
  const pipe=f.querySelector('input[name=pipe]:checked').value;
  const baths=+$('baths').value; $('bathsOut').textContent=baths;
  const sq=+$('sqft').value; $('sqftOut').textContent=sq.toLocaleString('en-US');
  let [lo,hi]=bases[job];
  // size factor: more baths / larger home nudges upper range
  const sizeAdd=Math.max(0,(baths-2)*40)+Math.max(0,Math.ceil((sq-2000)/500))*35;
  let pipeLo=0,pipeHi=0;
  if(pipe==='galvanized'){pipeLo=75;pipeHi=220;}
  else if(pipe==='unknown'){pipeLo=25;pipeHi=80;}
  else if(pipe==='copper'&&(job==='leak'||job==='remodel')){pipeLo=40;pipeHi=120;}
  let urgLo=0,urgHi=0;
  if(urg==='emergency'){urgLo=150;urgHi=220;}
  else if(urg==='scheduled'){urgLo=-20;urgHi=-40;}
  const ad=[...f.querySelectorAll('input[name=addon]:checked')].reduce((s,i)=>s+once[i.value],0);
  // avoid double-counting camera addon on camera job
  let extras=ad;
  if(job==='camera'&&f.querySelector('input[name=addon][value=camera]').checked) extras-=once.camera;
  if(job==='heater'&&f.querySelector('input[name=addon][value=flush]').checked){/* flush is fine as addon */}
  const totLo=Math.max(89,lo+pipeLo+urgLo+Math.round(sizeAdd*0.4)+extras);
  const totHi=hi+pipeHi+urgHi+sizeAdd+extras;
  const range=fmt(totLo)+'–'+fmt(totHi);
  $('rangeOut').textContent=range;
  $('baseOut').textContent=fmt(lo)+'–'+fmt(hi);
  $('urgOut').textContent=(urgLo||urgHi)?((urgLo>=0?'+':'')+fmt(urgLo)+' to '+(urgHi>=0?'+':'')+fmt(urgHi)):('$0');
  const pf=pipeLo||pipeHi||sizeAdd;
  $('pipeOut').textContent=pf?('+' + fmt(pipeLo+Math.round(sizeAdd*0.4))+'–'+fmt(pipeHi+sizeAdd)):('$0');
  $('once').textContent=fmt(extras);
  $('totalOut').textContent=range;
  $('mbPrice').textContent=range;
  let r;
  if(urg==='emergency'&&(job==='leak'||job==='clog')) r='Emergency dispatch recommended. Shut the main if water is spreading; a tech can stabilize tonight and quote the permanent fix on site.';
  else if(job==='heater'&&urg==='emergency') r='Same-day water heater swap is often possible when stock is on the truck. Bring the make/model if you have it.';
  else if(pipe==='galvanized'&&(job==='leak'||job==='remodel')) r='Galvanized sections often need replacement rather than patch. Expect a camera or cutaway check before the final number.';
  else if(job==='camera'||f.querySelector('input[value=camera][name=addon]')?.checked) r='Camera inspection gives a clear report before any dig or jet work — good call for older Tucson mains.';
  else if(job==='clog'&&f.querySelector('input[value=jet]')?.checked) r='Hydro jet after a stubborn snake is the right move for monsoon silt and grease.';
  else if(job==='remodel') r='Remodel rough-ins are quoted after a walkthrough. This ballpark covers typical bath/kitchen scope before fixtures.';
  else r='Solid starting range for a '+jobLabels[job].toLowerCase()+' on a '+baths+'-bath Tucson home. Final price set after on-site diagnosis.';
  $('rec').textContent='Recommendation: '+r;
  const plan=jobLabels[job]+' · '+urg+' · '+range;
  $('bookBtn').href='contact.html?plan='+encodeURIComponent(plan)+'&job='+encodeURIComponent(jobLabels[job]);
 };
 f.addEventListener('input',calc);f.addEventListener('change',calc);f.addEventListener('submit',e=>e.preventDefault());calc();
 const mb=$('mobileBar');if(mb&&'IntersectionObserver' in window){new IntersectionObserver(es=>es.forEach(e=>mb.classList.toggle('hide',e.isIntersecting))).observe(document.querySelector('.summary'));}}
// contact form
const q=document.getElementById('quoteForm');
if(q){const ok=document.getElementById('formSuccess');
 const params=new URLSearchParams(location.search);
 const plan=params.get('plan'); const jobParam=params.get('job');
 if(plan){const msg=document.getElementById('msg');msg.value='Interested in the example estimate: '+plan+'. ';}
 if(jobParam){const sel=document.getElementById('job'); const opts=[...sel.options].map(o=>o.value); if(opts.includes(jobParam)) sel.value=jobParam; else if(jobParam.toLowerCase().includes('emergency')) sel.value='Emergency / burst pipe';}
 const rules={name:v=>v.trim().length>1,phone:v=>v.replace(/\D/g,'').replace(/^1/,'').length===10,email:v=>!v||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),zip:v=>/^85\d{3}$/.test(v.trim()),job:v=>!!v};
 const check=id=>{const el=document.getElementById(id),good=rules[id](el.value);el.closest('.field').classList.toggle('invalid',!good);el.setAttribute('aria-invalid',String(!good));return good};
 Object.keys(rules).forEach(id=>document.getElementById(id).addEventListener(id==='job'?'change':'input',()=>{if(document.getElementById(id).closest('.field').classList.contains('invalid'))check(id)}));
 q.addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(rules).filter(id=>!check(id));
  if(bad.length){ok.hidden=true;document.getElementById(bad[0]).focus();return;}
  const n=document.getElementById('name').value.trim().split(' ')[0];
  ok.innerHTML='<b>Thanks, '+n.replace(/[<>&"]/g,'')+'! Request received (demo).</b><br>On a live site you would get a text back within minutes to confirm a time. Nothing was sent: this is a portfolio demo.';
  ok.hidden=false;ok.focus();q.querySelectorAll('input:not([type=radio]),select,textarea').forEach(i=>i.value='');});}
})();
