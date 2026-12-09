(function(){
"use strict";
var KEY="reviewhub-demo-v1";
var D=window.DEMO_DATA;
var state;
var NEW_REVIEWS=[
  {name:"Denise A.",rating:5,source:"Google",job:"Water heater replacement",text:"Quick, clean and fair. The crew explained everything before they started."},
  {name:"Kyle N.",rating:4,source:"Facebook",job:"Water softener service",text:"Good service and easy to book. Would use again."},
  {name:"Ruth C.",rating:5,source:"Google",job:"Toilet repair",text:"Fixed it fast and left the bathroom spotless. Thank you!"},
  {name:"Andre L.",rating:3,source:"Yelp",job:"Drain cleaning",text:"Drain works now. Arrival window was a little wide."},
  {name:"Sheila B.",rating:5,source:"Google",job:"Faucet install",text:"Friendly and professional. Faucet looks great."},
  {name:"Walt P.",rating:5,source:"Google",job:"Sewer camera inspection",text:"Showed me exactly what was going on. Honest advice."}
];
function clone(o){return JSON.parse(JSON.stringify(o));}
function fresh(){
  return {loggedIn:false,view:"dashboard",business:clone(D.business),settings:clone(D.settings),templates:clone(D.templates),
    reviews:clone(D.reviews),jobs:clone(D.jobs),newIdx:0,sel:null,filters:{rating:"all",source:"all",status:"all"},reqLog:[]};
}
function load(){
  try{var s=localStorage.getItem(KEY);if(s){var o=JSON.parse(s);if(o&&o.reviews)return o;}}catch(e){}
  return fresh();
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function stars(n){var s="";for(var i=1;i<=5;i++)s+=i<=n?"\u2605":'<span class="off">\u2605</span>';return '<span class="stars" aria-label="'+n+' out of 5 stars">'+s+'</span>';}
function dateOf(d){var t=new Date();t.setDate(t.getDate()-d);return t;}
function fmt(d){return dateOf(d).toLocaleDateString("en-US",{month:"short",day:"numeric"});}
function ago(d){return d===0?"Today":d===1?"Yesterday":d+" days ago";}
var toastT;
function toast(m){var t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove("show");},2600);}
function stats(){
  var r=state.reviews,n=r.length,sum=0,rep=0;
  r.forEach(function(x){sum+=x.rating;if(x.replied)rep++;});
  var last30=r.filter(function(x){return x.daysAgo<30;}),prev=r.filter(function(x){return x.daysAgo>=30&&x.daysAgo<60;});
  function avg(a){return a.length?a.reduce(function(s,x){return s+x.rating;},0)/a.length:0;}
  return {n:n,avg:n?sum/n:0,rate:n?Math.round(rep/n*100):0,unans:n-rep,last30:last30.length,prev30:prev.length,avg30:avg(last30),avgPrev:avg(prev)};
}
function fill(tpl,rev){
  var first=(rev.name||"there").split(" ")[0];
  return tpl.replace(/\{name\}/g,first).replace(/\{owner\}/g,state.business.owner).replace(/\{business\}/g,state.business.name).replace(/\{phone\}/g,state.business.phone);
}
/* ---------- chart ---------- */
function trendChart(){
  var W=640,H=240,pl=36,pr=36,pt=16,pb=30,B=6,i;
  var buckets=[];for(i=0;i<B;i++)buckets.push({s:0,c:0});
  state.reviews.forEach(function(r){var b=Math.floor(r.daysAgo/30);if(b<B){buckets[b].s+=r.rating;buckets[b].c++;}});
  buckets=buckets.reverse();
  var maxC=1;buckets.forEach(function(b){if(b.c>maxC)maxC=b.c;});
  var iw=W-pl-pr,ih=H-pt-pb,step=iw/B,svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Average rating and review count by month" width="100%">';
  for(i=0;i<=4;i++){var rv=1+i,y=pt+ih-(rv-1)/4*ih;svg+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" stroke="#2a2a2e"/><text x="'+(pl-8)+'" y="'+(y+4)+'" fill="#a0a0a8" font-size="11" text-anchor="end">'+rv+'</text>';}
  var pts=[];
  buckets.forEach(function(b,k){
    var x=pl+step*k+step/2,bh=b.c/maxC*ih*0.55;
    svg+='<rect x="'+(x-step*0.22)+'" y="'+(pt+ih-bh)+'" width="'+(step*0.44)+'" height="'+bh+'" fill="#3a3a3f" rx="3"/>';
    var idx=B-1-k,dt=dateOf(idx*30+15);
    svg+='<text x="'+x+'" y="'+(H-8)+'" fill="#a0a0a8" font-size="11" text-anchor="middle">'+dt.toLocaleDateString("en-US",{month:"short"})+'</text>';
    if(b.c){var a=b.s/b.c,y2=pt+ih-(a-1)/4*ih;pts.push([x,y2,a,b.c]);}
  });
  if(pts.length){
    svg+='<polyline fill="none" stroke="#e11d2e" stroke-width="3" stroke-linejoin="round" points="'+pts.map(function(p){return p[0]+","+p[1];}).join(" ")+'"/>';
    pts.forEach(function(p){svg+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="#fff" stroke="#e11d2e" stroke-width="3"><title>'+p[2].toFixed(1)+' avg from '+p[3]+' reviews</title></circle><text x="'+p[0]+'" y="'+(p[1]-10)+'" fill="#fff" font-size="11" text-anchor="middle" font-weight="700">'+p[2].toFixed(1)+'</text>';});
  }
  return svg+'</svg>';
}
/* ---------- views ---------- */
function vDashboard(){
  var s=stats(),dist=[0,0,0,0,0,0];state.reviews.forEach(function(r){dist[r.rating]++;});
  var diff=s.last30-s.prev30,delta=diff>=0?"+"+diff:""+diff;
  var recent=state.reviews.slice().sort(function(a,b){return a.daysAgo-b.daysAgo||b.id-a.id;}).slice(0,5);
  var h='<div class="grid kpis">'+
   '<div class="card kpi"><div class="label">Average rating</div><div class="value">'+s.avg.toFixed(1)+'</div><div class="sub">'+stars(Math.round(s.avg))+'</div></div>'+
   '<div class="card kpi"><div class="label">Total reviews</div><div class="value">'+s.n+'</div><div class="sub"><span class="up">'+delta+'</span> vs. previous 30 days ('+s.last30+' this month)</div></div>'+
   '<div class="card kpi"><div class="label">Response rate</div><div class="value">'+s.rate+'%</div><div class="sub">Replied to '+(s.n-s.unans)+' of '+s.n+' reviews</div></div>'+
   '<div class="card kpi"><div class="label">Needs a reply</div><div class="value">'+s.unans+'</div><div class="sub"><a href="#" data-go="inbox-unanswered" style="color:#fff">Open unanswered reviews</a></div></div></div>'+
   '<div class="grid two" style="margin-top:16px"><div class="card"><h3>Rating trend, last 6 months</h3>'+trendChart()+
   '<div class="chart-legend"><span><span class="dot" style="background:#e11d2e"></span>Average rating</span><span><span class="dot" style="background:#3a3a3f"></span>Reviews per month</span></div></div>'+
   '<div class="card bars"><h3>Rating breakdown</h3>'+[5,4,3,2,1].map(function(k){var p=s.n?dist[k]/s.n*100:0;return '<div class="row"><span style="width:28px">'+k+' \u2605</span><div class="track"><div class="fill" style="width:'+p+'%"></div></div><span style="width:28px;text-align:right">'+dist[k]+'</span></div>';}).join("")+
   '<h3 style="margin-top:18px">Where reviews come from</h3>'+["Google","Facebook","Yelp"].map(function(src){var c=state.reviews.filter(function(r){return r.source===src;}).length;var p=s.n?c/s.n*100:0;return '<div class="row"><span style="width:68px">'+src+'</span><div class="track"><div class="fill" style="width:'+p+'%;background:#fff"></div></div><span style="width:28px;text-align:right">'+c+'</span></div>';}).join("")+'</div></div>'+
   '<div class="card" style="margin-top:16px"><h3>Recent reviews</h3>'+recent.map(function(r){return '<div class="rev-item"><div class="rev-head">'+stars(r.rating)+'<strong>'+esc(r.name)+'</strong><span class="pill">'+esc(r.source)+'</span>'+(r.replied?'<span class="pill">Replied</span>':'<span class="pill red">Needs reply</span>')+'<span class="tiny muted" style="margin-left:auto">'+ago(r.daysAgo)+'</span></div><p class="rev-text">'+esc(r.text)+'</p></div>';}).join("")+
   '<div style="margin-top:10px"><button class="btn small" data-go="inbox">View all reviews</button></div></div>';
  return h;
}
function filtered(){
  var f=state.filters;
  return state.reviews.filter(function(r){
    if(f.rating==="low"&&r.rating>3)return false;
    if(f.rating!=="all"&&f.rating!=="low"&&r.rating!==+f.rating)return false;
    if(f.source!=="all"&&r.source!==f.source)return false;
    if(f.status==="unanswered"&&r.replied)return false;
    if(f.status==="replied"&&!r.replied)return false;
    return true;}).sort(function(a,b){return a.daysAgo-b.daysAgo||b.id-a.id;});
}
function opt(v,l,cur){return '<option value="'+v+'"'+(cur===v?" selected":"")+'>'+l+'</option>';}
function vInbox(){
  var f=state.filters,list=filtered(),sel=state.reviews.filter(function(r){return r.id===state.sel;})[0];
  if(sel&&list.indexOf(sel)<0&&false)sel=null;
  var h='<div class="filters"><select id="fRating" aria-label="Filter by rating">'+opt("all","All ratings",f.rating)+opt("5","5 stars",f.rating)+opt("4","4 stars",f.rating)+opt("3","3 stars",f.rating)+opt("2","2 stars",f.rating)+opt("1","1 star",f.rating)+opt("low","3 stars and below",f.rating)+'</select>'+
   '<select id="fSource" aria-label="Filter by source">'+opt("all","All sources",f.source)+opt("Google","Google",f.source)+opt("Facebook","Facebook",f.source)+opt("Yelp","Yelp",f.source)+'</select>'+
   '<select id="fStatus" aria-label="Filter by status">'+opt("all","All reviews",f.status)+opt("unanswered","Unanswered",f.status)+opt("replied","Replied",f.status)+'</select>'+
   '<span class="muted" style="align-self:center">'+list.length+' shown</span></div>';
  h+='<div class="inbox'+(sel?" detail-open":"")+'"><div class="list-col"><div class="list" id="revList">';
  if(!list.length)h+='<div class="empty">No reviews match these filters.</div>';
  list.forEach(function(r){h+='<button class="li'+(sel&&sel.id===r.id?" sel":"")+'" data-rev="'+r.id+'"><div class="rev-head">'+stars(r.rating)+'<strong>'+esc(r.name)+'</strong>'+(r.replied?'':'<span class="pill red">Needs reply</span>')+'</div><div class="tiny muted">'+esc(r.source)+' \u00b7 '+ago(r.daysAgo)+'</div><div class="snip">'+esc(r.text)+'</div></button>';});
  h+='</div></div><div class="detail-col">';
  if(!sel){h+='<div class="card empty">Select a review to read it and reply.</div>';}
  else{
    h+='<div class="card detail"><button class="btn small back" id="backBtn">&larr; All reviews</button><div class="rev-head">'+stars(sel.rating)+'<strong style="font-size:18px">'+esc(sel.name)+'</strong></div>'+
     '<div class="meta"><span class="pill">'+esc(sel.source)+'</span><span class="pill">'+esc(sel.job)+'</span><span class="tiny muted">'+fmt(sel.daysAgo)+' ('+ago(sel.daysAgo).toLowerCase()+')</span></div><blockquote>'+esc(sel.text)+'</blockquote>';
    if(sel.replied){h+='<div class="reply-sent"><div class="tiny muted">Your reply</div><p style="margin:6px 0 0">'+esc(sel.reply)+'</p></div><div class="row-actions" style="margin-top:12px"><button class="btn small" id="undoReply">Mark as unanswered</button></div>';}
    else{
      var sug=sel.rating>=5?"t1":sel.rating===4?"t2":"t3";
      h+='<div class="reply-box"><label>Reply template<select id="tplPick"><option value="">Choose a template...</option>'+state.templates.map(function(t){return '<option value="'+t.id+'"'+(t.id===sug?"":"")+'>'+esc(t.name)+'</option>';}).join("")+'</select></label>'+
       '<label>Your reply<textarea id="replyText" placeholder="Write a reply or pick a template above"></textarea></label>'+
       '<div class="row-actions"><button class="btn primary" id="sendReply">Post reply and mark replied</button><button class="btn" id="useSug">Use suggested template</button></div><div class="tiny muted">Demo only: nothing is posted to any review site.</div></div>';
    }
    h+='</div>';
  }
  return h+'</div></div>';
}
var STAGES=[["ready","Finished jobs"],["sent","Request sent"],["opened","Opened"],["reviewed","Reviewed"]];
function vRequests(){
  var c={ready:0,sent:0,opened:0,reviewed:0};state.jobs.forEach(function(j){c[j.status]++;});
  var sentAll=c.sent+c.opened+c.reviewed,conv=sentAll?Math.round(c.reviewed/sentAll*100):0;
  var h='<div class="pipeline">'+STAGES.map(function(s,i){return '<div class="stage'+(i===0?" hl":"")+'"><div class="n">'+c[s[0]]+'</div><div class="t">'+s[1]+'</div></div>';}).join("")+'</div>'+
   '<div class="card"><div class="row-actions" style="justify-content:space-between;margin-bottom:8px"><h3 style="margin:0">Finished jobs</h3><div class="row-actions"><span class="muted tiny">'+conv+'% of requests turned into reviews</span><button class="btn small primary" id="sendAll"'+(c.ready?"":" disabled")+'>Send all ready ('+c.ready+')</button></div></div>'+
   '<div class="tablewrap"><table class="table stack"><thead><tr><th>Customer</th><th>Job</th><th>Finished</th><th>Progress</th><th>Status</th><th></th></tr></thead><tbody>';
  state.jobs.forEach(function(j){
    var idx=["ready","sent","opened","reviewed"].indexOf(j.status),act="";
    if(j.status==="ready")act='<button class="btn small primary" data-send="'+j.id+'">Send request</button>';
    else if(j.status==="sent")act='<button class="btn small" data-adv="'+j.id+'">Simulate: customer opens</button>';
    else if(j.status==="opened")act='<button class="btn small" data-adv="'+j.id+'">Simulate: customer reviews</button>';
    else act='<span class="tiny muted">Done</span>';
    var lab={ready:"Ready to send",sent:"Sent",opened:"Opened",reviewed:"Reviewed"}[j.status];
    h+='<tr><td><strong>'+esc(j.customer)+'</strong></td><td>'+esc(j.job)+'</td><td>'+ago(j.doneDaysAgo)+'</td><td><div class="steps" aria-hidden="true">'+[1,2,3].map(function(k){return '<span class="step'+(idx>=k?" on":"")+'"></span>';}).join("")+'</div></td><td><span class="pill'+(j.status==="reviewed"?" white":j.status==="ready"?"":" red")+'">'+lab+'</span></td><td>'+act+'</td></tr>';
  });
  h+='</tbody></table></div></div><div class="card" style="margin-top:16px"><h3>Message preview</h3><p class="muted" style="margin-top:0">This is what a customer would get '+state.settings.delayHours+' hours after the job, by '+esc(state.settings.channel.toLowerCase())+'. Example text only.</p><blockquote style="margin:0;padding:12px 14px;border-left:3px solid #e11d2e;background:#1d1d20;border-radius:0 8px 8px 0">Hi Denise, thanks for choosing '+esc(state.business.name)+'! If we earned it, would you leave us a quick review? It takes 30 seconds: '+esc(state.business.googleLink)+'</blockquote></div>';
  return h;
}
function vSettings(){
  var b=state.business,s=state.settings;
  function f(id,l,v,t){return '<label>'+l+'<input id="'+id+'" type="'+(t||"text")+'" value="'+esc(v)+'"></label>';}
  var h='<div class="card"><h3>Business info</h3><div class="form-grid">'+f("sName","Business name",b.name)+f("sOwner","Owner name",b.owner)+f("sPhone","Phone",b.phone)+f("sEmail","Email",b.email)+f("sCity","Service area",b.city)+f("sHours","Hours",b.hours)+f("sLink","Review link",b.googleLink)+f("sFrom","Messages sent as",b.sendFrom)+'</div></div>'+
   '<div class="card" style="margin-top:16px"><h3>Review request timing</h3><div class="form-grid">'+
   '<label>Send request after job is done<select id="sDelay">'+[1,3,6,24].map(function(h){return opt(String(h),h+(h===1?" hour":" hours"),String(s.delayHours));}).join("")+'</select></label>'+
   '<label>How to send<select id="sChannel">'+["Text message","Email","Text message and email"].map(function(c){return opt(c,c,s.channel);}).join("")+'</select></label>'+
   '<label>Reminder if not opened<select id="sRemind">'+[2,3,5,7].map(function(h){return opt(String(h),"After "+h+" days",String(s.reminderDays));}).join("")+'</select></label>'+
   '<label>Quiet hours (no messages)<select id="sQuiet">'+["8:00 PM","9:00 PM","10:00 PM"].map(function(q){return opt(q,q+" to 8:00 AM",s.quietStart);}).join("")+'</select></label>'+
   '<label class="check"><input type="checkbox" id="sAuto"'+(s.autoReminder?" checked":"")+'> Send one reminder automatically</label></div></div>'+
   '<div class="card" style="margin-top:16px"><div class="row-actions" style="justify-content:space-between"><h3 style="margin:0">Reply templates</h3><button class="btn small" id="addTpl">+ Add template</button></div><p class="muted tiny">Use {name}, {owner}, {business} and {phone} to fill in details automatically.</p>'+
   state.templates.map(function(t){return '<div class="tpl" data-tpl="'+t.id+'"><input class="tn" value="'+esc(t.name)+'" aria-label="Template name"><textarea class="tb" aria-label="Template text">'+esc(t.body)+'</textarea><div class="row-actions"><button class="btn small" data-deltpl="'+t.id+'">Delete</button></div></div>';}).join("")+
   '<div class="row-actions"><button class="btn primary" id="saveSet">Save settings</button><span class="tiny muted">Saved in this browser only.</span></div></div>';
  return h;
}
var TITLES={dashboard:"Dashboard",inbox:"Reviews",requests:"Review requests",settings:"Settings"};
function render(){
  $("#login").hidden=state.loggedIn;$("#app").hidden=!state.loggedIn;
  if(!state.loggedIn)return;
  $("#bizName").textContent=state.business.name;
  var s=stats(),bd=$("#unansweredBadge");bd.textContent=s.unans;bd.classList.toggle("zero",!s.unans);
  $$("#nav button").forEach(function(b){b.classList.toggle("active",b.dataset.view===state.view);});
  $("#viewTitle").textContent=TITLES[state.view];
  var v=$("#view");
  v.innerHTML=state.view==="dashboard"?vDashboard():state.view==="inbox"?vInbox():state.view==="requests"?vRequests():vSettings();
  bind();
}
function go(view){state.view=view;save();render();window.scrollTo(0,0);}
function bind(){
  $$("[data-go]").forEach(function(a){a.onclick=function(e){e.preventDefault();var g=a.dataset.go;if(g==="inbox-unanswered"){state.filters={rating:"all",source:"all",status:"unanswered"};state.sel=null;go("inbox");}else go(g);};});
  if(state.view==="inbox"){
    ["Rating","Source","Status"].forEach(function(k){$("#f"+k).onchange=function(e){state.filters[k.toLowerCase()]=e.target.value;state.sel=null;save();render();};});
    $$("[data-rev]").forEach(function(b){b.onclick=function(){state.sel=+b.dataset.rev;save();render();};});
    var back=$("#backBtn");if(back)back.onclick=function(){state.sel=null;save();render();};
    var sel=state.reviews.filter(function(r){return r.id===state.sel;})[0];
    if(sel&&!sel.replied){
      $("#tplPick").onchange=function(e){var t=state.templates.filter(function(x){return x.id===e.target.value;})[0];if(t)$("#replyText").value=fill(t.body,sel);};
      $("#useSug").onclick=function(){var id=sel.rating>=5?"t1":sel.rating===4?"t2":"t3",t=state.templates.filter(function(x){return x.id===id;})[0];$("#tplPick").value=id;$("#replyText").value=fill(t.body,sel);};
      $("#sendReply").onclick=function(){var txt=$("#replyText").value.trim();if(!txt){toast("Write a reply or pick a template first.");return;}sel.replied=true;sel.reply=txt;save();render();toast("Reply marked as sent (demo: nothing was posted).");};
    }
    if(sel&&sel.replied){$("#undoReply").onclick=function(){sel.replied=false;sel.reply="";save();render();};}
  }
  if(state.view==="requests"){
    $$("[data-send]").forEach(function(b){b.onclick=function(){sendReq(b.dataset.send);};});
    $$("[data-adv]").forEach(function(b){b.onclick=function(){advance(b.dataset.adv);};});
    $("#sendAll").onclick=function(){var n=0;state.jobs.forEach(function(j){if(j.status==="ready"){j.status="sent";n++;}});save();render();toast(n+" requests sent (simulated, no real messages).");};
  }
  if(state.view==="settings"){
    $("#saveSet").onclick=saveSettings;
    $("#addTpl").onclick=function(){collect();state.templates.push({id:"t"+Date.now(),name:"New template",body:"Thank you, {name}! - {business}"});save();render();};
    $$("[data-deltpl]").forEach(function(b){b.onclick=function(){collect();state.templates=state.templates.filter(function(t){return t.id!==b.dataset.deltpl;});save();render();toast("Template deleted.");};});
  }
}
function jobById(id){return state.jobs.filter(function(j){return j.id===id;})[0];}
function sendReq(id){var j=jobById(id),b=$('[data-send="'+id+'"]');if(b){b.disabled=true;b.textContent="Sending...";}
  setTimeout(function(){j.status="sent";save();render();toast("Request sent to "+j.customer+" (simulated, no real message).");},700);}
function advance(id){var j=jobById(id);
  if(j.status==="sent"){j.status="opened";toast(j.customer+" opened the request.");}
  else if(j.status==="opened"){j.status="reviewed";var n=NEW_REVIEWS[state.newIdx%NEW_REVIEWS.length];state.newIdx++;
    var nid=Math.max.apply(null,state.reviews.map(function(r){return r.id;}))+1;
    state.reviews.push({id:nid,name:j.customer.split(" ")[0]+" "+(j.customer.split(" ")[1]||"X")[0]+".",rating:n.rating,source:n.source,daysAgo:0,job:j.job,text:n.text,replied:false});
    toast(j.customer+" left a review. It is now in your Reviews inbox.");}
  save();render();}
function collect(){
  var m={sName:"name",sOwner:"owner",sPhone:"phone",sEmail:"email",sCity:"city",sHours:"hours",sLink:"googleLink",sFrom:"sendFrom"};
  Object.keys(m).forEach(function(id){var e=$("#"+id);if(e)state.business[m[id]]=e.value;});
  var d=$("#sDelay");if(d){state.settings.delayHours=+d.value;state.settings.channel=$("#sChannel").value;state.settings.reminderDays=+$("#sRemind").value;state.settings.quietStart=$("#sQuiet").value;state.settings.autoReminder=$("#sAuto").checked;}
  $$(".tpl").forEach(function(el){var t=state.templates.filter(function(x){return x.id===el.dataset.tpl;})[0];if(t){t.name=$(".tn",el).value;t.body=$(".tb",el).value;}});
}
function saveSettings(){collect();save();render();toast("Settings saved.");}
function resetDemo(){
  if(!window.confirm("Reset the demo back to its starting example data?"))return;
  var li=state.loggedIn;state=fresh();state.loggedIn=li;save();render();toast("Demo reset to example data.");
}
function init(){
  state=load();
  $("#loginForm").onsubmit=function(e){e.preventDefault();state.loggedIn=true;state.view="dashboard";save();render();};
  $$("#nav button").forEach(function(b){b.onclick=function(){if(b.dataset.view==="inbox"&&state.view!=="inbox"){state.sel=null;}go(b.dataset.view);};});
  $("#resetBtn").onclick=resetDemo;$("#resetBtnM").onclick=resetDemo;
  function out(){state.loggedIn=false;save();render();}
  $("#logoutBtn").onclick=out;$("#logoutBtnM").onclick=out;
  render();
}
init();
})();
