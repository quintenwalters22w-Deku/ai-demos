(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const money=n=>'$'+(Math.round(n/5)*5).toLocaleString();

/* mobile nav */
const t=$('.toggle'),m=$('#menu');
if(t&&m){const set=o=>{t.setAttribute('aria-expanded',o);t.setAttribute('aria-label',o?'Close menu':'Open menu');m.classList.toggle('open',o)};
t.addEventListener('click',()=>set(t.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('open')){set(false);t.focus()}});
addEventListener('resize',()=>{if(innerWidth>920&&m.classList.contains('open'))set(false)})}

/* FAQ accordion */
$$('.faq-q').forEach(b=>b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);$('#'+b.getAttribute('aria-controls')).hidden=!o}));

/* missed-call text-back thread */
const th=$('#thread');
if(th){const msgs=[['sys','Missed call · 7:48 PM'],['out',"Hi, this is Catalina Clean Co.! Sorry we missed your call. Are you after a regular clean, a deep clean or a move-out?"],['in','Move-out. We hand the keys back Friday 😬'],['out',"We can make that work! How many bedrooms and baths, roughly?"],['in','2 bed, 2 bath, about 1,100 sq ft'],['out',"Example range: $235–$285, inside oven, fridge & cabinets included. Thursday 9am or 1pm is open. Which works?"],['in','Thursday 9 please!'],['out',"You're booked Thu 9–11am ✅ We'll text when the crew is on the way. Reply STOP to opt out."]];
const add=(c,x)=>{const b=document.createElement('div');b.className='bub '+c;b.textContent=x;th.appendChild(b);while(th.scrollHeight>th.clientHeight+2&&th.children.length>1)th.removeChild(th.firstChild);return b};
let i=0;const step=()=>{if(i>=msgs.length){setTimeout(()=>{th.innerHTML='';i=0;step()},4500);return}const[c,x]=msgs[i++];
if(c==='out'&&i>1){const ty=add('typing','•••');ty.setAttribute('aria-hidden','true');setTimeout(()=>{ty.remove();add(c,x);setTimeout(step,1500)},900)}else{add(c,x);setTimeout(step,1300)}};
if(reduce)msgs.forEach(([c,x])=>add(c,x));else{const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();step()}},{threshold:.25});io.observe(th)}}

/* counters */
const cs=$$('[data-count]');
if(cs.length){const fin=(el,n)=>el.textContent=n.toLocaleString()+(el.dataset.suffix||'');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,n=+el.dataset.count;if(reduce)return fin(el,n);let s=null;const f=ts=>{s??=ts;const p=Math.min(1,(ts-s)/1300);el.textContent=Math.round(n*(1-Math.pow(1-p,3))).toLocaleString()+(el.dataset.suffix||'');if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.3});cs.forEach(c=>io.observe(c))}

/* estimator */
const form=$('#estForm');
if(form){
const TYPES={standard:{n:'Standard clean',mult:1,min:129,job:'Standard recurring clean',inc:[]},deep:{n:'Deep clean',mult:1.55,min:229,job:'Deep clean',inc:['baseboards','hardwater']},moveout:{n:'Move-in/out clean',mult:1.75,min:279,job:'Move-in / move-out clean',inc:['baseboards','hardwater','oven','fridge','cabinets']},postcon:{n:'Post-construction clean',mult:2.2,min:399,job:'Post-construction clean',inc:['baseboards','cabinets']}};
const FREQ={weekly:[.20,'Weekly'],biweekly:[.15,'Biweekly'],monthly:[.10,'Monthly'],once:[0,'One-time']};
const ADD={oven:35,fridge:35,windows:45,baseboards:40,patio:55,hardwater:40,cabinets:50};
const ADDN={oven:'oven',fridge:'fridge',windows:'inside windows',baseboards:'baseboards',patio:'patio/dust-storm wipe-down',hardwater:'hard-water glass',cabinets:'cabinets'};
const PET={none:0,one:15,many:25};
const LIM={beds:[0,7],baths:[1,6]};
const val={beds:3,baths:2};
const fmtN=(k,v)=>k==='beds'&&v===0?'Studio':String(v);
$$('.st-b').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.step,d=+b.dataset.d,[lo,hi]=LIM[k];val[k]=Math.min(hi,Math.max(lo,val[k]+d));$('#'+k).value=val[k];$('#'+k+'Out').textContent=fmtN(k,val[k]);calc()}));
const sq=$('#sqft');
let lastType='standard';
const calc=()=>{
 const fd=new FormData(form),type=fd.get('type'),T=TYPES[type],sqft=+sq.value,pets=fd.get('pets');
 // one-time only for move-out / post-construction
 const lockOnce=type==='moveout'||type==='postcon';
 $$('#freqOpts input').forEach(r=>{r.disabled=lockOnce&&r.value!=='once'});
 if(lockOnce)form.querySelector('input[name=freq][value=once]').checked=true;
 else if(lastType!==type&&(lastType==='moveout'||lastType==='postcon'))form.querySelector('input[name=freq][value=biweekly]').checked=true;
 lastType=type;$('#freqHint').hidden=!lockOnce;
 const freq=new FormData(form).get('freq');
 // included add-ons
 $$('input[name=add]').forEach(c=>{const inc=T.inc.includes(c.value),sm=c.parentElement.querySelector('small');sm.textContent=inc?'Included':'+$'+ADD[c.value]+'*'});
 const adds=new FormData(form).getAll('add');
 $$('.st-b').forEach(b=>{const k=b.dataset.step,[lo,hi]=LIM[k];b.disabled=(+b.dataset.d<0&&val[k]<=lo)||(+b.dataset.d>0&&val[k]>=hi)});
 $('#sqftOut').textContent=sqft.toLocaleString()+(sqft>=5000?'+':'')+' sq ft';
 const base=(40+15*val.beds+22*val.baths+.03*sqft)*T.mult;
 const paid=adds.filter(a=>!T.inc.includes(a));const addSum=paid.reduce((s,a)=>s+ADD[a],0)+PET[pets];
 const disc=FREQ[freq][0];
 let p=Math.max(T.min,(base+addSum)*(1-disc));
 const lo=p*.92,hi=p*1.1,mid=p;
 // labor
 let labor=mid/46;let crew=labor<3?1:labor<7.5?2:labor<11?3:4;if(type==='postcon')crew=Math.max(3,crew);if(type==='moveout')crew=Math.max(2,crew);
 const on=labor/crew,h1=Math.max(1.5,Math.round(on*2)/2),h2=h1+.5;
 const ro=$('#rangeOut');ro.textContent=money(lo)+' – '+money(hi);ro.classList.remove('bump');void ro.offsetWidth;ro.classList.add('bump');
 $('#resTitle').textContent=T.n+' · '+FREQ[freq][1].toLowerCase();
 $('#perOut').textContent=freq==='once'?'one-time visit':'per visit, '+FREQ[freq][1].toLowerCase()+' plan';
 $('#hrsOut').textContent=h1+'–'+h2+' hrs';
 $('#crewOut').textContent=crew+(crew===1?' cleaner':' cleaners');
 $('#discOut').textContent=disc?'−'+Math.round(disc*100)+'%':'None';
 const incUsed=adds.filter(a=>T.inc.includes(a)).length;
 $('#addOut').textContent=(addSum?'+$'+addSum:'None')+(incUsed?' · '+incUsed+' included':'');
 $('#crewViz').innerHTML='<i></i>'.repeat(crew);
 let rec='';
 if(type==='moveout')rec='📦 Inside oven, fridge and cabinets are already included. Book 1–2 days after the movers leave and before the walk-through (great for snowbird departures too).'+(sqft>=2400&&!adds.includes('windows')?' Larger homes: add inside windows to clear dusty tracks.':'');
 else if(type==='postcon')rec='🛠️ Book after the last trade leaves. Fine drywall dust settles for days, so we recommend a quick follow-up wipe 1 week later'+(adds.includes('windows')?'.':', and adding inside windows.');
 else if(type==='deep')rec=freq==='once'?'✨ Perfect seasonal reset after monsoon season. Switch to biweekly afterward to keep it that way and save 15%.':'✨ Deep clean every visit is rare. Most clients do one deep clean, then a standard plan. Try Standard + '+FREQ[freq][1].toLowerCase()+' to compare.';
 else if(freq==='once'){rec='💡 No pro clean in 3+ months? Choose Deep for the first visit so hard-water spots and baseboards get done, then a recurring plan saves up to 20%.'}
 else{const first=Math.max(TYPES.deep.min,(base*1.55+addSum));rec='💡 Your first visit is usually a deep clean (about '+money(first*.92)+'–'+money(first*1.1)+' example), then '+money(lo)+'–'+money(hi)+' per '+FREQ[freq][1].toLowerCase()+' visit with the same crew.'}
 if(pets==='many'&&type==='standard'&&!adds.includes('baseboards'))rec+=' 🐾 With 2+ pets, adding baseboards helps with hair along the edges.';
 if(!adds.includes('patio')&&type!=='postcon')rec+=' 🌪️ After a dust storm, add the patio wipe-down.';
 $('#rec').textContent=rec;
 $('#mbPrice').textContent=money(lo)+'–'+money(hi);
 const bedTxt=val.beds===0?'studio':val.beds+' bd';
 const msg=`Instant quote: ${T.n}, ${FREQ[freq][1].toLowerCase()}, ${bedTxt} / ${val.baths} ba, ${sqft.toLocaleString()} sq ft`+(paid.length?`, add-ons: ${paid.map(a=>ADDN[a]).join(', ')}`:'')+(pets!=='none'?`, pets: ${pets==='one'?'1':'2+'}`:'')+`. Example range ${money(lo)}–${money(hi)}, ~${h1}–${h2} hrs, ${crew} cleaner${crew>1?'s':''}.`;
 const href='contact.html?job='+encodeURIComponent(T.job)+'&msg='+encodeURIComponent(msg);
 $('#bookBtn').href=href;$('#mbBook').href=href;
};
form.addEventListener('change',calc);sq.addEventListener('input',calc);calc();
const bar=$('#mobileBar'),res=$('#result'),mb=$('#mbBook');
const upd=()=>{const r=res.getBoundingClientRect(),vis=r.top<innerHeight-40&&r.bottom>80,show=!vis&&innerWidth<=920;bar.classList.toggle('show',show);bar.setAttribute('aria-hidden',!show);mb.tabIndex=show?0:-1;document.body.classList.toggle('bar-on',show)};
addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd()}

/* booking form */
const bf=$('#bookForm');
if(bf){const q=new URLSearchParams(location.search);
if(q.get('job')){const o=[...$('#job').options].find(o=>o.text===q.get('job'));if(o)$('#job').value=o.value||o.text}
if(q.get('msg'))$('#msg').value=q.get('msg');
const tm=new Date();tm.setDate(tm.getDate()+1);const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');$('#date').min=iso(tm);
const rules={name:v=>v.trim().length>1,phone:v=>v.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'').length===10,email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),zip:v=>/^85\d{3}$/.test(v.trim()),job:v=>!!v,date:v=>!!v&&v>=iso(tm),consent:(v,el)=>el.checked};
const check=id=>{const el=$('#'+id),ok=rules[id](el.value,el);el.closest('.field').classList.toggle('invalid',!ok);el.setAttribute('aria-invalid',!ok);return ok};
Object.keys(rules).forEach(id=>{const el=$('#'+id);el.addEventListener('blur',()=>{if(el.value&&id!=='consent')check(id)});el.addEventListener('input',()=>{if(el.closest('.field').classList.contains('invalid'))check(id)});el.addEventListener('change',()=>{if(el.closest('.field').classList.contains('invalid'))check(id)})});
bf.addEventListener('submit',e=>{e.preventDefault();const s=$('#formSuccess');const bad=Object.keys(rules).filter(id=>!check(id));if(bad.length){s.hidden=true;$('#'+bad[0]).focus();return}
const d=new Date($('#date').value+'T12:00');const ds=d.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});
s.textContent=`✅ Thanks, ${$('#name').value.trim().split(' ')[0]}! (Demo only, nothing was sent.) In real life you'd get a text at ${$('#phone').value.trim()} confirming your ${$('#job').value.toLowerCase()} on ${ds}, ${new FormData(bf).get('win').toLowerCase()}.`;s.hidden=false;s.focus()})}

/* after-hours chat widget (example) */
const fab=$('#chatFab'),panel=$('#chatPanel'),log=$('#chatLog'),opts=$('#chatOpts');
if(fab){let started=false,ctx={};
const say=(who,txt)=>{const b=document.createElement('div');b.className='bub '+(who==='bot'?'out':'in');b.textContent=txt;log.appendChild(b);log.scrollTop=log.scrollHeight};
const choices=list=>{opts.innerHTML='';list.forEach(([label,fn])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>{say('me',label);opts.innerHTML='';fn()});opts.appendChild(b)})};
const bot=(txt,list)=>{const ty=document.createElement('div');ty.className='bub typing';ty.textContent='•••';ty.setAttribute('aria-hidden','true');log.appendChild(ty);log.scrollTop=log.scrollHeight;setTimeout(()=>{ty.remove();say('bot',txt);choices(list)},reduce?50:650)};
const go=href=>()=>{location.href=href};
const menu=()=>bot("Hi! It's after hours, but I can help right now. What do you need?",[['Get a price',price],['Book a clean',book],['Move-out clean',moveout],['Dust storm cleanup',storm],['Talk to a person',person]]);
const price=()=>bot('How many bedrooms is your home?',[['1–2',()=>quote(2)],['3',()=>quote(3)],['4+',()=>quote(4)]]);
const quote=b=>{const r={2:[120,140],3:[140,165],4:[175,210]}[b];bot(`A ${b===4?'4+':b}-bedroom standard clean on a biweekly plan runs about $${r[0]}–$${r[1]} per visit (example pricing). Want to grab a time?`,[['Book a clean',book],['Open the full quote',go('quote.html')]])};
const book=()=>bot('Which day works best? (example openings)',['Thursday','Friday','Saturday'].map(d=>[d,()=>{ctx.day=d;win()}]));
const win=()=>bot('Morning or afternoon arrival?',[['Morning 8–10am',()=>done('8–10am')],['Afternoon 2–4pm',()=>done('2–4pm')]]);
const done=w=>bot(`Penciled in: ${ctx.day}, ${w} ✅ (demo). A team member confirms by text at 7am, or finish booking now.`,[['Finish booking',go('contact.html')],['Start over',menu]]);
const moveout=()=>bot('When do you hand back the keys?',[['This week',()=>mo('this week')],['Next week',()=>mo('next week')],['Just planning',()=>mo('later')]]);
const mo=w=>bot(`Got it${w==='later'?'':', '+w}. Move-out cleans include inside oven, fridge and cabinets, built around landlord checklists. Snowbird close-ups too.`,[['Book a clean',book],['Price my move-out',go('quote.html')]]);
const storm=()=>bot('Sorry about the haboob! Recurring clients get a sills, fans and patio wipe-down within about 48 hours (example). New clients welcome too.',[['Book a clean',book],['Start over',menu]]);
const person=()=>bot('Leave your number on the booking page and someone texts you first thing at 7am. During business hours, call (520) 555-0183 (example number).',[['Go to booking page',go('contact.html')],['Start over',menu]]);
const open=o=>{panel.hidden=!o;fab.setAttribute('aria-expanded',o);if(o){if(!started){started=true;menu()}setTimeout(()=>$('#chatClose').focus(),30)}};
fab.addEventListener('click',()=>open(panel.hidden));$('#chatClose').addEventListener('click',()=>{open(false);fab.focus()});
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){open(false);fab.focus()}})}
})();
