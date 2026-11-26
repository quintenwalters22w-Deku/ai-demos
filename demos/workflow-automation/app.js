(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>'$'+Math.round(n).toLocaleString('en-US');

/* nav */
const mb=$('.menu-btn'),menu=$('#menu');
mb.addEventListener('click',()=>{const o=menu.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.classList.remove('open');mb.setAttribute('aria-expanded','false')}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){menu.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.focus()}});

/* hero: before / after + pipeline loop */
const pipeCard=$('#pipeCard'),beforeCard=$('#beforeCard');
$$('.dt').forEach(b=>b.addEventListener('click',()=>{
  const after=b.dataset.mode==='after';
  $$('.dt').forEach(x=>x.setAttribute('aria-pressed',x===b));
  pipeCard.hidden=!after;beforeCard.hidden=after;
}));
const nodes=$$('#pipe li'),clock=$('#pcClock'),foot=$('#pcFoot');
const clocks=['Mon 7:12 AM','Mon 7:12 AM','Wed 9:00 AM','Wed 9:24 AM','Thu 4:00 PM','Fri 2:30 PM','Fri 5:10 PM'];
if(RM){nodes.forEach(n=>n.classList.add('on'));clock.textContent='Fri 5:10 PM';foot.innerHTML='Owner admin time on this job: <b>about 3 min</b> (example)';}
else{
  let i=0;
  setInterval(()=>{
    if(i>=nodes.length+2){i=0;nodes.forEach(n=>n.classList.remove('on','cur'));foot.innerHTML='Owner admin time on this job: <b>0 min</b> (example)';}
    if(i<nodes.length){nodes.forEach(n=>n.classList.remove('cur'));nodes[i].classList.add('on','cur');clock.textContent=clocks[i];
      if(i===nodes.length-1)foot.innerHTML='Lead to paid + reviewed. Owner admin time: <b>about 3 min</b> (example)';}
    i++;
  },1300);
}

/* builder */
const TR={
 roof:{biz:'Sabino Roofing',job:'Monsoon leak repair',cust:'Dana R.',ask:'Water coming in over the garage after last night\'s storm. Can someone look?',amt:1850,area:'Tanque Verde Rd'},
 plumb:{biz:'Rillito Plumbing',job:'Water heater replacement',cust:'Marco V.',ask:'Water heater is leaking from the bottom. Need a quote to replace.',amt:1650,area:'E Grant Rd'},
 hvac:{biz:'Catalina Comfort Air',job:'AC not cooling',cust:'Priya S.',ask:'AC running but blowing warm air. It\'s 104 out. Help!',amt:780,area:'N Oracle Rd'},
 elec:{biz:'Sentinel Peak Electric',job:'Panel upgrade',cust:'Tom H.',ask:'Breakers keep tripping. Thinking about a panel upgrade, can I get a price?',amt:2400,area:'S 6th Ave'},
 land:{biz:'Ironwood Yard Co.',job:'Desert landscape refresh',cust:'Lena K.',ask:'Want to redo the front yard with rock and drip irrigation. Quote?',amt:3200,area:'W Ina Rd'},
 pest:{biz:'Saguaro Shield Pest',job:'Scorpion treatment',cust:'Jo M.',ask:'Found 3 bark scorpions in the house this week. Need treatment ASAP.',amt:240,area:'E Speedway Blvd'}
};
const KEYS=['reply','intake','follow','book','invoice','review','summary'];
const boxes=$$('.toggles input'),tl=$('#timeline'),playBtn=$('#playBtn'),resetBtn=$('#resetBtn'),trade=$('#trade'),prog=$('#progBar');
const sAuto=$('#sAuto'),sTime=$('#sTime'),sCracks=$('#sCracks'),sOut=$('#sOut');
const on=()=>Object.fromEntries(boxes.map(b=>[b.value,b.checked]));
const fast=$('#fast');if(RM)fast.checked=true;
function updAuto(){const n=boxes.filter(b=>b.checked).length;sAuto.textContent=`${n} of 7`}
boxes.forEach(b=>b.addEventListener('change',updAuto));
function updTitle(){const t=TR[trade.value];$('#jobTitle').textContent=`${t.biz} (example) · ${t.job}`}
trade.addEventListener('change',updTitle);
$$('.presets .chip').forEach(c=>c.addEventListener('click',()=>{
  const p=c.dataset.preset;boxes.forEach(b=>b.checked=p==='all'?true:p==='none'?false:['reply','book'].includes(b.value));updAuto();
}));
let runId=0;
const wait=(ms,id)=>new Promise((res,rej)=>setTimeout(()=>id===runId?res():rej('cancel'),fast.checked?Math.min(ms,120):ms));
function ev({time,title,tag,body='',cls=''}){
  const li=document.createElement('li');li.className='ev '+cls;
  li.innerHTML=`<time>${esc(time)}</time><div class="box"><h4>${tag?`<span class="tag">${esc(tag)}</span>`:''}${esc(title)}</h4>${body}</div>`;
  tl.appendChild(li);tl.scrollTop=tl.scrollHeight;return li;
}
const bub=(cls,t,who)=>`<div class="bub ${cls}">${who?`<b>${esc(who)}:</b> `:''}${esc(t)}</div>`;
function resetStage(){
  runId++;tl.innerHTML='<li class="tl-empty">Press <b>Play example job</b> to watch it run.</li>';prog.style.width='0';
  sTime.textContent='-';sCracks.textContent='-';sOut.textContent='Not run yet';sOut.parentElement.className='wide';
  playBtn.disabled=false;playBtn.textContent='▶ Play example job';boxes.forEach(b=>b.disabled=false);trade.disabled=false;
}
resetBtn.addEventListener('click',resetStage);
async function typingThen(li,ms,id){const t=document.createElement('div');t.className='typing';t.setAttribute('aria-hidden','true');t.innerHTML='<i></i><i></i><i></i>';li.querySelector('.box').appendChild(t);await wait(ms,id);t.remove()}
async function play(){
  const id=++runId,o=on(),t=TR[trade.value],first=t.cust.split(' ')[0],owner='Owner';
  tl.innerHTML='';playBtn.disabled=true;playBtn.textContent='Playing…';boxes.forEach(b=>b.disabled=true);trade.disabled=true;
  sOut.textContent='Running…';sOut.parentElement.className='wide';
  let mins=0,cracks=0,lost=false,step=0;const total=11;
  const tick=()=>{step++;prog.style.width=Math.min(100,step/total*100)+'%';sTime.textContent=mins+' min';sCracks.textContent=cracks};
  const miss=(time,title,text,m)=>{cracks++;mins+=m;ev({time,title,tag:'Skipped',cls:'miss',body:`<p>${esc(text)}</p>${m?`<p><b>+${m} min</b> of your time</p>`:''}`});};
  try{
    sTime.textContent='0 min';sCracks.textContent='0';
    ev({time:'Mon 7:12 AM',title:'New lead comes in',tag:'Lead',body:`<p>Web form from ${esc(t.cust)} (example), near ${esc(t.area)}.</p>`+bub('in',t.ask,t.cust)});tick();await wait(1300,id);
    // reply
    if(o.reply){const li=ev({time:'Mon 7:12 AM',title:'Instant reply sent in 38 seconds',tag:'Auto'});await typingThen(li,800,id);
      li.querySelector('.box').insertAdjacentHTML('beforeend',bub('out',`Hi ${first}, this is ${t.biz}. Got your message and we're on it. What's a good time today for a quick call or visit? Reply STOP to opt out.`)+bub('in','Anytime after 2 works. Thank you!',first));}
    else miss('Mon 12:40 PM','No instant reply',`You see the lead at lunch, 5 hours later. ${first} has already called two other companies.`,15);
    tick();await wait(1400,id);
    // intake
    if(o.intake){ev({time:'Mon 7:13 AM',title:'Lead logged to your spreadsheet',tag:'Auto',body:`<table class="sheet" aria-label="Example spreadsheet row"><tr><th>Name</th><th>Job</th><th>Area</th><th>Status</th></tr><tr><td>${esc(t.cust)}</td><td>${esc(t.job)}</td><td>${esc(t.area)}</td><td>New</td></tr></table>`});}
    else miss('Mon 2:05 PM','No intake log','The address and details are buried in a text thread. You text back asking for them again.',10);
    tick();await wait(1200,id);
    ev({time:'Mon 3:30 PM',title:`You visit and send the quote: ${money(t.amt)} (example)`,tag:'You',body:'<p>This part is still you. The autopilot takes it from here.</p>'});tick();await wait(1200,id);
    // follow-up
    if(o.follow){const li=ev({time:'Wed 9:00 AM',title:'Quote follow-up, day 2',tag:'Auto'});await typingThen(li,700,id);
      li.querySelector('.box').insertAdjacentHTML('beforeend',bub('out',`Hi ${first}, just checking in on the quote for your ${t.job.toLowerCase()}. Any questions? Happy to get you on the schedule.`)+bub('in',"Sorry, busy week! Yes, let's do it.",first));}
    else if(!o.reply){cracks++;lost=true;ev({time:'Sat 8:15 PM',title:'Quote went cold',tag:'Lost',cls:'miss',body:`<p>No fast reply, no follow-up. ${first} went with the company that texted back first. Job lost.</p>`});}
    else miss('Sun 6:50 PM','No quote follow-up',`You remember the quote 6 days later and call. ${first} almost went with someone else.`,10);
    tick();
    if(lost)throw 'lost';
    await wait(1400,id);
    // booking
    if(o.book){ev({time:'Wed 9:24 AM',title:'Job booked on your calendar',tag:'Auto',body:`<p>Thu 8:00 AM, crew notified. ${esc(t.cust)} gets a confirmation.</p>`+bub('out',`You're booked for Thursday at 8:00 AM. We'll text a reminder the day before.`)});tick();await wait(1200,id);
      const li=ev({time:'Wed 4:00 PM',title:'Day-before reminder',tag:'Auto'});await typingThen(li,600,id);
      li.querySelector('.box').insertAdjacentHTML('beforeend',bub('out',`Reminder: ${t.biz} tomorrow at 8:00 AM. Reply C to confirm or R to reschedule.`)+bub('in','C',first));}
    else{miss('Wed 11:00 AM','No booking flow','Three rounds of phone tag to land on a day.',20);tick();await wait(900,id);
      miss('Thu 8:10 AM','No reminder',`${first} forgot. Nobody home, so the crew comes back Friday.`,45);}
    tick();await wait(1300,id);
    ev({time:'Thu 11:40 AM',title:'Job done',tag:'You',body:'<p>Your crew finishes the work.</p>'});tick();await wait(1100,id);
    // invoice
    let paidDay='Fri';
    if(o.invoice){const li=ev({time:'Thu 11:45 AM',title:'Invoice sent with pay link',tag:'Auto'});
      li.querySelector('.box').insertAdjacentHTML('beforeend',bub('out',`Thanks ${first}! Your invoice for ${money(t.amt)} (example) is ready. Pay securely here: [pay link]`));await wait(1200,id);
      const li2=ev({time:'Fri 2:30 PM',title:'Paid. Reminder was not needed this time',tag:'Auto',body:'<p>If it had sat unpaid, a polite reminder goes out on day 3 and day 7.</p>'});}
    else{paidDay='19 days later';miss('Thu 9:05 PM','No invoice flow','You type the invoice on the couch at night. It gets paid 19 days later after an awkward call.',25);}
    tick();await wait(1300,id);
    // review
    if(o.review){const li=ev({time:'Fri 5:10 PM',title:'Review ask after payment',tag:'Auto'});await typingThen(li,700,id);
      li.querySelector('.box').insertAdjacentHTML('beforeend',bub('out',`Thanks again, ${first}! If we did right by you, would you mind leaving a quick review? [review link]`)+bub('in','Done! Great crew.',first));}
    else miss('Fri','No review ask','Happy customer, but nobody asked. No review, and the next customer who looks you up never hears about this job.',0);
    tick();await wait(1300,id);
    // summary
    if(o.summary){ev({time:'Fri 6:00 PM',title:'Daily owner summary text',tag:'Auto',body:bub('own',`Today (example): 4 new leads, all replied. 2 quotes followed up. 3 jobs booked for next week. ${money(t.amt)} paid. 1 new review. Nothing needs you tonight.`,'To you')});}
    else miss('Fri 8:30 PM','No daily summary','You scroll through texts and notes to figure out where things stand.',15);
    tick();await wait(900,id);
    // outcome
    const good=cracks===0;
    ev({time:'Result',title:good?'Booked, done, paid and reviewed':`Job done, with ${cracks} crack${cracks>1?'s':''}`,cls:'end'+(good?'':' bad'),
      body:`<p>${good?`Lead to paid in 4 days. Your admin time on this job: about ${Math.max(mins,3)} min of glancing at texts.`:`You spent about ${mins} extra minutes on admin and the job ${paidDay==='Fri'?'got paid Friday':'got paid '+paidDay}. Turn the skipped steps on and play it again.`} (Example simulation.)</p>`});
    if(good)mins=Math.max(mins,3);
    sTime.textContent=mins+' min';sOut.textContent=good?'Paid + reviewed, nothing slipped (example)':`Job kept, ${cracks} crack${cracks>1?'s':''}, ~${mins} min of your time (example)`;
    sOut.parentElement.className='wide '+(good?'good':'bad');
  }catch(e){
    if(e==='cancel')return;
    if(e==='lost'){ev({time:'Result',title:'Job lost',cls:'end bad',body:`<p>Without a fast reply or a follow-up, the ${money(t.amt)} (example) job went to a competitor. Turn on Instant lead reply or Quote follow-up and play again.</p>`});
      sTime.textContent=mins+' min';sOut.textContent=`Lost the ${money(t.amt)} job (example)`;sOut.parentElement.className='wide bad';}
  }
  prog.style.width='100%';
  if(id===runId){playBtn.disabled=false;playBtn.textContent='↻ Play again';boxes.forEach(b=>b.disabled=false);trade.disabled=false;}
}
playBtn.addEventListener('click',play);
updAuto();updTitle();

/* calculator */
const ids=['Leads','Min','Rate','Cold','Job'];
function calc(){
  const v=Object.fromEntries(ids.map(k=>[k,+$('#c'+k).value]));
  $('#oLeads').textContent=v.Leads;$('#oMin').textContent=v.Min;$('#oRate').textContent=money(v.Rate);$('#oCold').textContent=v.Cold+'%';$('#oJob').textContent=money(v.Job);
  const hrs=v.Leads*4.3*v.Min*0.7/60,tv=hrs*v.Rate,jobs=v.Leads*4.3*(v.Cold/100)*0.25,rev=jobs*v.Job;
  $('#rHours').textContent=hrs.toFixed(hrs<10?1:0);$('#rTime').textContent=money(tv);$('#rJobs').textContent=jobs.toFixed(1);$('#rRev').textContent=money(rev);
  const net=tv+rev-99,be=$('#rBe');
  if(net<=0)be.innerHTML='At these numbers the monthly care costs more than it saves. Let\'s talk about a smaller setup.';
  else{const m=1000/net,w=Math.max(1,Math.ceil(m*4.3));
    be.innerHTML=`Setup could pay for itself in about <strong>${m<1?w+' week'+(w>1?'s':''):m.toFixed(1)+' months'}</strong>, then about <strong>${money(net)}/mo</strong> ahead after the $99 care plan (example estimate).`;}
}
ids.forEach(k=>$('#c'+k).addEventListener('input',calc));calc();

/* faq */
$$('#faqList button').forEach(b=>b.addEventListener('click',()=>{const x=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!x);document.getElementById(b.getAttribute('aria-controls')).hidden=x}));

/* form */
const form=$('#form'),msg=$('#formMsg');
function setErr(el,t){el.setAttribute('aria-invalid',t?'true':'false');$('#'+el.id+'-e').textContent=t||''}
form.addEventListener('submit',e=>{
  e.preventDefault();msg.className='form-msg';msg.textContent='';
  const n=$('#fn'),b=$('#fb'),p=$('#fp');let bad=null;
  const chk=(el,ok,t)=>{setErr(el,ok?'':t);if(!ok&&!bad)bad=el};
  chk(n,n.value.trim().length>=2,'Please enter your name.');
  chk(b,b.value.trim().length>=2,'Please enter your business name.');
  chk(p,p.value.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'').length===10,'Please enter a 10-digit phone number.');
  if(bad){bad.focus();msg.textContent='Please fix the highlighted fields.';return}
  msg.className='form-msg ok';
  msg.textContent=`Thanks, ${n.value.trim().split(' ')[0]}! This is a demo form, so nothing was sent. To set up a real call, text or call 520-474-0291.`;
  form.querySelector('button[type=submit]').textContent='Request received (demo)';
});
})();
