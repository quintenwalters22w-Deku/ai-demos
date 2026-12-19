(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return '$'+Math.round(n).toLocaleString('en-US')}

/* menu */
var mb=$('.menu-btn'),menu=$('#menu');
mb.addEventListener('click',function(){var o=menu.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
$$('#menu a').forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('open');mb.setAttribute('aria-expanded','false')})});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){menu.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.focus()}});

/* data */
var AUTOS=[
 {id:'recep',ic:'📞',name:'Virtual receptionist',desc:'Answers every call 24/7, books the job and sends urgent ones straight to you.',rec:'Catches the calls you can’t pick up',leak:'Unanswered calls',w:22,node:1},
 {id:'text',ic:'💬',name:'Missed-call text-back',desc:'Texts missed callers in seconds so they don’t dial the next shop.',rec:'Saves callers before they move on',leak:'Missed callers calling competitors',w:20,node:2},
 {id:'chat',ic:'🌐',name:'Website chat',desc:'Answers questions and takes quote requests on your site, day or night.',rec:'Turns late-night visitors into leads',leak:'Website visitors who leave',w:14,node:3},
 {id:'lead',ic:'🔁',name:'Lead recovery',desc:'Follows up open quotes and old leads on a schedule, politely.',rec:'Wins back quotes that went quiet',leak:'Quotes nobody followed up',w:16,node:4},
 {id:'rev',ic:'⭐',name:'Review requests',desc:'Asks happy customers for a review right after the job is done.',rec:'Grows your reviews every week',leak:'Happy customers who never review',w:12,node:5},
 {id:'flow',ic:'⚙️',name:'Workflow automation',desc:'Moves leads, jobs, invoices and reminders between your tools.',rec:'Kills copy-paste admin',leak:'Hours of copy-paste admin',w:16,node:6}
];
var TRADES={plumbing:{job:'a water heater repair',urgent:'a burst pipe'},hvac:{job:'an AC tune-up',urgent:'a no-cool emergency'},roofing:{job:'a roof inspection',urgent:'an active leak'},electrical:{job:'a panel upgrade',urgent:'a power outage'},landscaping:{job:'a yard cleanup',urgent:'a broken sprinkler line'},cleaning:{job:'a move-out clean',urgent:'a same-day clean'},pest:{job:'a quarterly service',urgent:'a wasp nest'}};
var sel={recep:true,text:true,chat:false,lead:false,rev:true,flow:false};

/* tiles */
var tiles=$('#tiles');
tiles.innerHTML=AUTOS.map(function(a){return '<button type="button" class="tile" data-id="'+a.id+'" aria-pressed="false"><span class="ic" aria-hidden="true">'+a.ic+'</span><b>'+a.name+'</b><span class="sw" aria-hidden="true"></span><small>'+a.desc+'</small><span class="rec">'+a.rec+'</span></button>'}).join('');
$$('.tile').forEach(function(t){t.addEventListener('click',function(){sel[t.dataset.id]=!sel[t.dataset.id];clearPreset();update(true)})});
var PRESETS={starter:['text','rev'],phones:['recep','text','chat'],all:AUTOS.map(function(a){return a.id}),none:[]};
$$('[data-preset]').forEach(function(b){b.setAttribute('aria-pressed','false');b.addEventListener('click',function(){
  var p=PRESETS[b.dataset.preset];AUTOS.forEach(function(a){sel[a.id]=p.indexOf(a.id)>-1});
  clearPreset();b.setAttribute('aria-pressed','true');update(true)})});
function clearPreset(){$$('[data-preset]').forEach(function(b){b.setAttribute('aria-pressed','false')})}
$('#bTrade').addEventListener('change',function(){update(false)});

/* calc */
var C={calls:$('#cCalls'),miss:$('#cMiss'),job:$('#cJob'),close:$('#cClose'),admin:$('#cAdmin'),rate:$('#cRate')};
function num(el,def){var v=parseFloat(el.value);if(isNaN(v)||v<0)return def;return Math.min(v,parseFloat(el.max)||v)}
function compute(){
  var calls=num(C.calls,40)*4.33,miss=num(C.miss,25)/100,job=num(C.job,450),close=num(C.close,40)/100,admin=num(C.admin,10),rate=num(C.rate,60);
  var missed=calls*miss,leads=0,left=missed;
  if(sel.recep){leads+=left*0.85*0.6;left*=0.15}
  if(sel.text){leads+=left*0.45*0.6;left*=0.55}
  if(sel.chat)leads+=calls*0.025;
  if(sel.lead)leads+=calls*0.025;
  var jobs=leads*close,rev=jobs*job;
  var adminSaved=sel.flow?admin*0.45:0;
  var hours=adminSaved+(sel.recep?missed/4.33*0.1:0)+(sel.text?0.5:0)+(sel.chat?1:0)+(sel.lead?1.5:0)+(sel.rev?1:0);
  var baseJobs=calls*(1-miss)*close+jobs;
  var reviews=sel.rev?baseJobs*0.18:0;
  var cov=AUTOS.reduce(function(s,a){return s+(sel[a.id]?a.w:0)},0);
  return {leads:leads,jobs:jobs,rev:rev,hours:hours,reviews:reviews,cov:cov,adminPct:admin?adminSaved/admin:0,rate:rate,admin:admin};
}
function r1(n){return n<10?Math.round(n*10)/10:Math.round(n)}

function update(announce){
  var on=AUTOS.filter(function(a){return sel[a.id]});
  $$('.tile').forEach(function(t){t.setAttribute('aria-pressed',sel[t.dataset.id]?'true':'false')});
  var r=compute();
  $('#covNum').textContent=r.cov+'%';$('#meter').setAttribute('aria-valuenow',r.cov);$('#meter').setAttribute('aria-valuetext',r.cov+' percent of leaks covered');
  $('#meterArc').style.strokeDashoffset=(314.16*(1-r.cov/100)).toFixed(1);
  $('#oLeads').textContent=Math.round(r.leads);$('#oHours').textContent=r1(r.hours);$('#oRev').textContent=Math.round(r.reviews);
  var tr=TRADES[$('#bTrade').value]||TRADES.plumbing,f=[];
  if(sel.recep)f.push('📞 A call about '+tr.urgent+' comes in after hours → the receptionist answers, books it and texts you the details.');
  if(sel.text)f.push(sel.recep?'💬 Caller hangs up before anyone answers → text-back replies within seconds.':'💬 You miss a call on a job site → text-back replies within seconds with a booking link.');
  if(sel.chat)f.push('🌐 Someone checks your site at 10 PM → chat answers and takes '+tr.job+' quote request.');
  if(sel.lead)f.push('🔁 A quote isn’t booked after 2 days → lead recovery sends a friendly follow-up, then another.');
  if(sel.flow)f.push('⚙️ Job gets booked → workflow puts it on the calendar, the job list and the invoice, no typing.');
  if(sel.rev)f.push(sel.flow?'⭐ Invoice gets paid → a review request goes out automatically.':'⭐ Job marked done → a review request goes out the same day.');
  $('#flow').innerHTML=f.length?f.map(function(x){return '<li>'+esc(x)+'</li>'}).join(''):'<li class="empty">Turn on a piece to see how it hands off.</li>';
  var gaps=AUTOS.filter(function(a){return !sel[a.id]});
  $('#gaps').innerHTML=gaps.length?gaps.map(function(a){return '<li>'+esc(a.leak)+'</li>'}).join(''):'<li class="ok">Nothing. Every leak on this list is covered.</li>';
  /* calc output */
  $('#rJobs').textContent=r1(r.jobs);$('#rRev').textContent=money(r.rev);$('#rHours').textContent=r1(r.hours);
  $('#barAdm').style.width=Math.round(r.adminPct*100)+'%';
  $('#barLbl').textContent=sel.flow?'About '+Math.round(r.adminPct*100)+'% of your admin time handed off (example)':'Turn on workflow automation to hand off admin time';
  var net=r.rev-99,val=r.hours*4.33*r.rate;
  var be=on.length?(net>0?'At the starting price ($1,000 setup + $99/mo'+(on.length>1?'; multi-piece packs are quoted on a call':'')+'), these example numbers would cover setup in about '+Math.max(1,Math.ceil(1000/net*4.33))+' week'+(Math.ceil(1000/net*4.33)>1?'s':'')+', plus about '+money(val)+'/mo of your time back.':'With these numbers, the payoff is mostly time: about '+money(val)+'/mo of your hours back.'):'Pick at least one automation above to see the math.';
  $('#rBe').textContent=be;
  $('#cUsing').textContent=on.length?on.map(function(a){return a.name}).join(', '):'nothing selected yet';
  $('#fPack').value=on.map(function(a){return a.name}).join(', ');
  if(announce)$('#bLive').textContent=on.length+' of 6 automations on. '+r.cov+' percent of leaks covered, about '+Math.round(r.leads)+' leads caught per month (example).';
}
Object.keys(C).forEach(function(k){C[k].addEventListener('input',function(){var o=$('#'+C[k].id+'O');if(o)o.textContent=C[k].value+(k==='miss'||k==='close'?'%':'');update(false)})});
update(false);

/* hero feed */
var FEED=[[1,'7:12 PM','Receptionist booked a leak repair (example)'],[2,'7:40 PM','Text-back saved a missed caller (example)'],[3,'9:58 PM','Chat took a quote request (example)'],[4,'8:05 AM','Lead recovery revived a 3-day-old quote (example)'],[6,'9:30 AM','Workflow sent the invoice + reminder (example)'],[5,'11:15 AM','Review request sent: ★★★★★ (example)']];
var feed=$('#feed'),fi=0;
function pushFeed(){var e=FEED[fi%FEED.length];fi++;
  var li=document.createElement('li');li.innerHTML='<time>'+e[1]+'</time><span>'+esc(e[2])+'</span>';feed.insertBefore(li,feed.firstChild);
  while(feed.children.length>4)feed.removeChild(feed.lastChild);
  $$('.node').forEach(function(n){n.classList.remove('lit')});var n=$('.node.n'+e[0]);if(n)n.classList.add('lit');}
for(var i=0;i<3;i++)pushFeed();
if(!reduce)setInterval(pushFeed,2600);

/* day in the life */
var DAY={
 without:[
  ['7:30 AM','Two voicemails from last night','You call back between jobs. One already booked someone else.','Lost: 1 job','bad'],
  ['10:15 AM','Phone rings under a sink','You can’t answer with wet hands. No message left.','Lost: 1 caller','bad'],
  ['12:40 PM','Lunch = typing jobs into the calendar','Copying addresses from texts into the schedule and invoices.','45 min of admin','bad'],
  ['3:20 PM','Three quotes from last week','No time to follow up. They go quiet.','Lost: 2 quotes','bad'],
  ['5:30 PM','Great job, happy customer','You mean to ask for a review. You forget.','0 new reviews','bad'],
  ['9:45 PM','Website visitor needs a quote','No one answers. They fill out a competitor’s form.','Lost: 1 lead','bad'],
  ['10:30 PM','Back at the kitchen table','Invoices, reminders and texts until midnight.','90 min of admin','bad']],
 with:[
  ['7:30 AM','Two jobs already on the calendar','The receptionist answered last night’s calls and booked both.','Booked: 2 jobs','good'],
  ['10:15 AM','Phone rings under a sink','Text-back replies in seconds. Customer picks a time by text.','Saved: 1 caller','good'],
  ['12:40 PM','Lunch is lunch','Workflow already put new jobs on the calendar and drafted invoices.','0 min of admin','good'],
  ['3:20 PM','Last week’s quotes','Lead recovery followed up twice. One customer says yes.','Won back: 1 quote','good'],
  ['5:30 PM','Great job, happy customer','Invoice paid → review request goes out automatically.','+1 review','good'],
  ['9:45 PM','Website visitor needs a quote','Chat answers questions and books an estimate for Thursday.','Booked: 1 lead','good'],
  ['6:00 PM','You’re home for dinner','Tomorrow’s schedule is already set. You get a summary text.','Evening off','good']]
};
DAY.with.push(DAY.with.splice(5,1)[0]); /* keep chronological: move 9:45 PM after 6:00 PM */
var SUM={without:{h:'Without the Pack',jobs:'0 booked after hours',lost:'5 leads lost',admin:'2+ hrs at night',reviews:'0',mood:'Done at midnight. Same thing tomorrow.'},
         with:{h:'With the Pack',jobs:'3 booked for you',lost:'0 leads lost',admin:'~0 hrs at night',reviews:'+1',mood:'Home for dinner. The system kept working.'}};
var mode='without',playT=null;
function renderDay(){
  $('#timeline').innerHTML=DAY[mode].map(function(d){return '<li class="'+d[4]+'"><time>'+d[0]+'</time><div><b>'+esc(d[1])+'</b><p>'+esc(d[2])+'</p><span class="who">'+esc(d[3])+'</span></div></li>'}).join('');
  var s=SUM[mode];
  $('#daySum').innerHTML='<h3>'+s.h+' <span class="tag">example</span></h3><dl><div><dt>After-hours calls</dt><dd>'+s.jobs+'</dd></div><div><dt>Leads that slipped</dt><dd>'+s.lost+'</dd></div><div><dt>Admin at night</dt><dd>'+s.admin+'</dd></div><div><dt>New reviews</dt><dd>'+s.reviews+'</dd></div></dl><p class="mood">'+s.mood+'</p><small>Example day for Ridgeline Plumbing, a fictional shop.</small>';
}
function stopPlay(){if(playT){clearInterval(playT);playT=null}$('#timeline').classList.remove('playing');$('#playDay').textContent='▶ Play the day'}
function setMode(m,focus){mode=m;stopPlay();$$('.day-tabs [role=tab]').forEach(function(t){var on=t.dataset.mode===m;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(on&&focus)t.focus()});
  $('#p-day').setAttribute('aria-labelledby','t-'+m);renderDay()}
$$('.day-tabs [role=tab]').forEach(function(t,i,all){t.addEventListener('click',function(){setMode(t.dataset.mode)});
  t.addEventListener('keydown',function(e){var k=e.key;if(k==='ArrowRight'||k==='ArrowLeft'||k==='Home'||k==='End'){e.preventDefault();var j=k==='Home'?0:k==='End'?all.length-1:(i+(k==='ArrowRight'?1:-1)+all.length)%all.length;setMode(all[j].dataset.mode,true)}})});
$('#playDay').addEventListener('click',function(){
  if(playT){stopPlay();return}
  var tl=$('#timeline'),items=$$('li',tl),k=0;tl.classList.add('playing');this.textContent='■ Stop';
  function step(){items.forEach(function(li,j){li.classList.toggle('now',j===k);li.classList.toggle('done',j<k)});
    var d=DAY[mode][k];$('#dayLive').textContent=d[0]+': '+d[1]+'. '+d[3]+'.';
    if(!reduce)items[k].scrollIntoView({block:'nearest',behavior:'smooth'});
    k++;if(k>=items.length){clearInterval(playT);playT=null;setTimeout(function(){if(!playT){tl.classList.remove('playing');$('#playDay').textContent='▶ Play again'}},1400)}}
  step();playT=setInterval(step,1300);
});
renderDay();

/* faq */
$$('#faqList button').forEach(function(b){b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!o);document.getElementById(b.getAttribute('aria-controls')).hidden=o})});

/* form */
var form=$('#form');
function setErr(id,msg){var el=$('#'+id),e=$('#'+id+'-e');if(msg){el.setAttribute('aria-invalid','true');e.textContent=msg}else{el.removeAttribute('aria-invalid');e.textContent=''}return !msg}
form.addEventListener('submit',function(e){e.preventDefault();
  var ok=true,first=null;
  function chk(id,msg){var good=setErr(id,msg);if(!good&&!first)first=id;ok=ok&&good}
  chk('fn',$('#fn').value.trim().length<2?'Please enter your name.':'');
  chk('fb',$('#fb').value.trim().length<2?'Please enter your business name.':'');
  chk('fp',$('#fp').value.replace(/\D/g,'').replace(/^1/,'').length!==10?'Please enter a 10-digit phone number.':'');
  var em=$('#fe').value.trim();chk('fe',em&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)?'That email doesn’t look right.':'');
  if(!ok){$('#formMsg').textContent='';$('#'+first).focus();return}
  var pk=$('#fPack').value;
  $('#formMsg').textContent='Thanks, '+$('#fn').value.trim().split(' ')[0]+'! (Demo: nothing was sent.)'+(pk?' Your pack picks: '+pk+'.':'')+' To reach me for real, call or text 520-474-0291.';
  form.reset();update(false);
});
})();
