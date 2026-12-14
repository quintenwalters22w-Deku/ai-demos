/* Saffron Ridge Painting & Stucco — fictional portfolio example. Browser-only demo logic. */
(function(){
"use strict";
var RM=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var money=function(n){return "$"+Math.round(n).toLocaleString("en-US")};

/* Mobile nav */
var tg=$(".toggle"),menu=$("#menu");
function setMenu(open){if(!tg)return;tg.setAttribute("aria-expanded",open);tg.setAttribute("aria-label",open?"Close menu":"Open menu");menu.classList.toggle("open",open)}
if(tg){tg.addEventListener("click",function(){setMenu(tg.getAttribute("aria-expanded")!=="true")});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&tg.getAttribute("aria-expanded")==="true"){setMenu(false);tg.focus()}});
window.addEventListener("resize",function(){if(innerWidth>860)setMenu(false)})}

/* Before/after visualizer */
var vr=$("#visRange");
if(vr){var after=$("#visAfter"),handle=$("#visHandle");
 var upd=function(){var v=vr.value;after.style.clipPath="inset(0 0 0 "+v+"%)";handle.style.left=v+"%";vr.setAttribute("aria-valuetext","Showing "+(100-v)+"% after")};
 vr.addEventListener("input",upd);upd();
 var stage=$(".vis-stage"),drag=false;
 var fromPt=function(x){var r=stage.getBoundingClientRect();vr.value=Math.max(0,Math.min(100,Math.round((x-r.left)/r.width*100)));upd()};
 stage.addEventListener("pointerdown",function(e){drag=true;fromPt(e.clientX);stage.setPointerCapture&&stage.setPointerCapture(e.pointerId)});
 stage.addEventListener("pointermove",function(e){if(drag)fromPt(e.clientX)});
 ["pointerup","pointercancel"].forEach(function(t){stage.addEventListener(t,function(){drag=false})});
 var ah=$(".house.after");
 $$(".swatch").forEach(function(b){b.addEventListener("click",function(){
  $$(".swatch").forEach(function(x){x.classList.remove("on");x.setAttribute("aria-pressed","false")});
  b.classList.add("on");b.setAttribute("aria-pressed","true");
  ah.style.setProperty("--body",b.dataset.body);ah.style.setProperty("--parapet",b.dataset.trim);ah.style.setProperty("--trim",b.dataset.trim);ah.style.setProperty("--door",b.dataset.door);
  if(+vr.value>60){vr.value=35;upd()}
 })});
}

/* Missed-call text-back thread */
var thread=$("#thread");
if(thread){
 var script=[["sys","Missed call · (520) 555-0199 · 6:42 PM"],["biz","Hi, this is Saffron Ridge Painting! Sorry we missed you — we're probably on a ladder. What can we help with?"],["cust","Need the outside of our house repainted. Some cracks in the stucco too."],["biz","We can help with both. Roughly how big is the home, and is it in an HOA?"],["cust","About 2,000 sq ft, single story. Yes — Rancho Vistoso HOA."],["biz","Perfect — we'll bring your HOA's approved palette. Want a free walk-through Thursday 8am or Friday 2pm?"],["cust","Friday 2pm works"],["biz","You're booked for Friday at 2pm ✅ Feel free to text photos of the cracks beforehand."],["owner","Owner notified: exterior + stucco repair · ~2,000 sq ft · HOA · walk-through Fri 2pm"]];
 var timer=null,started=false;
 var add=function(k,t){var d=document.createElement("div");d.className="bub "+k;d.textContent=t;thread.appendChild(d)};
 var play=function(){clearTimeout(timer);thread.innerHTML="";
  if(RM){script.forEach(function(s){add(s[0],s[1])});return}
  var i=0;(function next(){if(i>=script.length)return;var s=script[i++];
   if(s[0]==="biz"){var ty=document.createElement("div");ty.className="typing";ty.setAttribute("aria-hidden","true");ty.innerHTML="<i></i><i></i><i></i>";thread.appendChild(ty);
    timer=setTimeout(function(){ty.remove();add(s[0],s[1]);timer=setTimeout(next,700)},900)}
   else{add(s[0],s[1]);timer=setTimeout(next,s[0]==="sys"?500:1000)}})()};
 if("IntersectionObserver" in window){new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting&&!started){started=true;play();o.disconnect()}})},{threshold:.3}).observe(thread)}else play();
 $("#tbReplay").addEventListener("click",play);
}

/* FAQ */
$$(".faq-q").forEach(function(b){b.addEventListener("click",function(){var o=b.getAttribute("aria-expanded")==="true";b.setAttribute("aria-expanded",!o);document.getElementById(b.getAttribute("aria-controls")).hidden=o})});

/* Count-up stats */
var cs=$$("[data-count]");
if(cs.length){var run=function(el){var t=+el.dataset.count,fmt=function(n){return n.toLocaleString("en-US")+(t>=100?"+":"")};if(RM){el.textContent=fmt(t);return}var s=null;(function f(ts){if(!s)s=ts;var p=Math.min(1,(ts-s)/1200);el.textContent=fmt(Math.round(t*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f)})(performance.now())};
 if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);io.unobserve(e.target)}})},{threshold:.4});cs.forEach(function(c){io.observe(c)})}else cs.forEach(run)}

/* Estimator (example pricing) */
var ef=$("#estForm");
if(ef){
 var g=function(id){return document.getElementById(id)},rv=function(n){var r=$("input[name="+n+"]:checked");return r?r.value:"0"};
 var r50=function(n){return Math.round(n/50)*50};
 $$(".step").forEach(function(b){b.addEventListener("click",function(){var i=g(b.dataset.t);i.value=Math.max(+i.min,Math.min(+i.max,(+i.value||0)+ +b.dataset.d));calc()})});
 var calc=function(){
  var I=g("doInt").checked,E=g("doExt").checked,C=g("doCab").checked;
  g("intSet").hidden=!I;g("extSet").hidden=!E;g("cabSet").hidden=!C;
  var rooms=Math.max(1,Math.min(20,parseInt(g("rooms").value,10)||1)),size=+g("roomSize").value,sq=+g("sqft").value,doors=+g("doors").value;
  g("sqftOut").textContent=sq.toLocaleString("en-US");g("doorsOut").textContent=doors;
  var lines=[],total=0,days=0,summary=[];
  if(I){var walls=rooms*(160+size*1.6)*(g("dark").checked?1.25:1);lines.push(["Interior walls · "+rooms+" room"+(rooms>1?"s":""),walls]);total+=walls;
   if(g("ceil").checked){var c=rooms*size*.95;lines.push(["Ceilings",c]);total+=c}
   if(g("trim").checked){var t=rooms*140;lines.push(["Trim & doors",t]);total+=t}
   days+=Math.max(1,Math.ceil(rooms/2.5));summary.push("Interior "+rooms+" rooms")}
  if(E){var st=rv("story"),ex=sq*1.95*(st==="2"?1.25:1);lines.push(["Exterior body & trim · "+sq.toLocaleString("en-US")+" sq ft"+(st==="2"?" · 2-story":""),ex]);total+=ex;
   var sr=[0,350,1100,2600][+rv("stucco")];if(sr){lines.push(["Stucco crack repair · "+["","hairline","moderate","major"][+rv("stucco")],sr]);total+=sr}
   if(g("elasto").checked){var el=sq*1.15;lines.push(["Elastomeric coating upgrade",el]);total+=el}
   if(g("walls").checked){lines.push(["Garden walls & gates",900]);total+=900}
   days+=Math.ceil(sq/900)+(+rv("stucco")>=2?1:0)+(st==="2"?1:0);summary.push("Exterior "+sq+" sq ft")}
  if(C){var cb=250+doors*95;lines.push(["Cabinet refinishing · "+doors+" fronts",cb]);total+=cb;days+=5;summary.push("Cabinets "+doors+" fronts")}
  if(g("consult").checked){lines.push(["Color consultation",125]);total+=125;summary.push("Color consult")}
  if(g("hoa").checked){if(E){lines.push(["HOA color match","incl."])}else{lines.push(["HOA color match",150]);total+=150}summary.push("HOA match")}
  var range=$("#estRange"),ul=$("#estLines"),tip=$("#estTip"),send=$("#estSend"),mb=$("#mbPrice");
  if(!I&&!E&&!C&&total<=0){range.textContent="Pick a project";g("estDays").textContent="Choose interior, exterior or cabinets to see an example range.";ul.innerHTML="";tip.textContent="";mb.textContent="—";send.setAttribute("href","contact.html");return}
  var lo=r50(total*.9),hi=r50(total*1.15);
  range.textContent=money(lo)+" – "+money(hi);mb.textContent=money(lo)+"–"+money(hi);
  g("estDays").textContent=days?("About "+days+" working day"+(days>1?"s":"")+" on site (example)"):"Consult only — about 1 hour";
  ul.innerHTML="";lines.forEach(function(l){var li=document.createElement("li");var a=document.createElement("span");a.textContent=l[0];var b=document.createElement("span");b.textContent=typeof l[1]==="number"?money(Math.round(l[1]/10)*10):l[1];li.appendChild(a);li.appendChild(b);ul.appendChild(li)});
  var t2="Tip: ";
  if(E&&+rv("stucco")>=2&&!g("elasto").checked)t2+="with coin-width cracks, ask about elastomeric — it bridges small cracks and sheds monsoon rain.";
  else if(E&&g("elasto").checked&&rv("stucco")==="0")t2+="your stucco sounds healthy — a quality 100% acrylic may do the job for less. We'll check on the walk-through.";
  else if(E)t2+="October–May is prime exterior season in Tucson. Book early for spring.";
  else if(C)t2+="most kitchens are back in use within about 5 days; doors are sprayed off-site.";
  else if(g("dark").checked)t2+="going dark to light usually needs a primer coat — already included above.";
  else t2+="add a color consult and we'll put large sample boards on your walls in morning and evening light.";
  tip.textContent=t2;
  var job=[I,E,C].filter(Boolean).length>1?"Several of these":I?"Interior painting":E?(+rv("stucco")||g("elasto").checked?"Stucco repair / elastomeric":"Exterior painting"):"Cabinet refinishing";
  send.setAttribute("href","contact.html?job="+encodeURIComponent(job)+"&est="+encodeURIComponent(summary.join(", ")+" — example ballpark "+money(lo)+"–"+money(hi)));
 };
 ef.addEventListener("input",calc);ef.addEventListener("change",calc);ef.addEventListener("submit",function(e){e.preventDefault()});calc();
 var bar=$("#mobileBar"),res=$("#result");
 if(bar&&"IntersectionObserver" in window){var resVis=false;new IntersectionObserver(function(es){resVis=es[0].isIntersecting;tick()}).observe(res);
  var tick=function(){bar.classList.toggle("show",scrollY>300&&!resVis)};addEventListener("scroll",tick,{passive:true})}
}

/* Contact form */
var cf=$("#contactForm");
if(cf){
 var q=new URLSearchParams(location.search),dt=$("#date"),today=new Date();today.setDate(today.getDate()+1);
 var iso=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};dt.min=iso(today);
 if(q.get("job")){var js=$("#job");$$("option",js).forEach(function(o){if(o.textContent===q.get("job"))js.value=o.value})}
 if(q.get("est")){$("#msg").value="From the estimate tool: "+q.get("est");var pn=$("#prefillNote");pn.hidden=false;pn.textContent="We added your example ballpark to the form below."}
 var rules={name:function(v){return v.trim().length>=2||"Please enter your name."},
  phone:function(v){return v.replace(/\D/g,"").replace(/^1/,"").length===10||"Enter a 10-digit phone number."},
  email:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())||"Enter a valid email address."},
  zip:function(v){return /^85[67]\d\d$/.test(v.trim())||"We serve Tucson-area ZIP codes starting with 856 or 857."},
  job:function(v){return !!v||"Choose a project type."},
  date:function(v){return (!!v&&v>=dt.min)||"Pick a date from tomorrow onward."}};
 var check=function(id){var el=g2(id),r=id==="consent"?(el.checked||"Please allow us to text you about this request."):rules[id](el.value),f=el.closest(".field"),e=document.getElementById(id+"-err");
  if(r===true){f.classList.remove("invalid");el.removeAttribute("aria-invalid");e.textContent="";return true}f.classList.add("invalid");el.setAttribute("aria-invalid","true");e.textContent=r;return false};
 var g2=function(id){return document.getElementById(id)};
 Object.keys(rules).concat("consent").forEach(function(id){g2(id).addEventListener("blur",function(){if(g2(id).closest(".field").classList.contains("invalid"))check(id)});g2(id).addEventListener("change",function(){if(g2(id).closest(".field").classList.contains("invalid"))check(id)})});
 cf.addEventListener("submit",function(e){e.preventDefault();var bad=Object.keys(rules).concat("consent").filter(function(id){return !check(id)});
  var s=$("#formSuccess");
  if(bad.length){s.hidden=true;g2(bad[0]).focus();return}
  var first=g2("name").value.trim().split(/\s+/)[0],d=new Date(g2("date").value+"T12:00:00");
  s.innerHTML="";var h=document.createElement("h2");h.textContent="Thanks, "+first+" — you're on the schedule request list!";var p=document.createElement("p");
  p.textContent="In a real launch, you'd get a text at "+g2("phone").value+" within minutes to confirm a "+g2("job").value.toLowerCase()+" walk-through around "+d.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})+". This is a demo, so nothing was sent.";
  s.appendChild(h);s.appendChild(p);s.hidden=false;s.focus();
  $$("input,select,textarea,button[type=submit]",cf).forEach(function(x){x.disabled=true});
 });
}

/* Website assistant (browser-only, scripted) */
var fab=$("#chatFab"),chat=$("#chat");
if(fab&&chat){
 var log=$("#chatLog"),quick=$("#chatQuick"),inp=$("#chatInput"),greeted=false,flow=null;
 var say=function(who,txt){var d=document.createElement("div");d.className="bub "+(who==="me"?"cust":"biz");d.textContent=txt;log.appendChild(d);log.scrollTop=log.scrollHeight};
 var bot=function(txt,qs){var go=function(){say("bot",txt);setQuick(qs||["Ballpark price","Stucco cracks","HOA colors","Book a walk-through","Talk to a person"])};if(RM)go();else{var ty=document.createElement("div");ty.className="typing";ty.setAttribute("aria-hidden","true");ty.innerHTML="<i></i><i></i><i></i>";log.appendChild(ty);log.scrollTop=log.scrollHeight;setTimeout(function(){ty.remove();go()},650)}};
 var setQuick=function(qs){quick.innerHTML="";qs.forEach(function(q){var b=document.createElement("button");b.type="button";b.textContent=q;b.addEventListener("click",function(){reply(q)});quick.appendChild(b)})};
 var open=function(o){chat.hidden=!o;fab.setAttribute("aria-expanded",o);if(o){if(!greeted){greeted=true;bot("Hi! I'm the Saffron Ridge assistant (demo). I can give example prices, explain stucco and HOA color options, or set up a free walk-through.")}setTimeout(function(){inp.focus()},50)}else fab.focus()};
 fab.addEventListener("click",function(){open(chat.hidden)});$("#chatClose").addEventListener("click",function(){open(false)});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!chat.hidden)open(false)});
 var reply=function(t){t=t.trim();if(!t)return;say("me",t);var l=t.toLowerCase();
  if(flow==="day"){flow="time";bot("Got it — "+t+". Morning (8–11) or afternoon (1–4)?",["Morning","Afternoon"]);return}
  if(flow==="time"){flow=null;bot("Great — I've noted your "+l+" walk-through request. In a real launch you'd get a text confirmation right away and the owner would get a summary. (Demo: nothing was booked.)");return}
  if(/open estimate/.test(l)){location.href="estimate.html";return}
  if(/price|cost|how much|ballpark|quote|estimate/.test(l))bot("Example ranges: interior rooms from about $425 each, a 1,800 sq ft single-story exterior around $3,200–$4,000, cabinets from $95 per door. Try the estimate page for a live example ballpark.",["Open estimate tool","Book a walk-through","Stucco cracks"]);
  else if(/stucco|crack|elastomeric|bubbl/.test(l))bot("Hairline cracks are common and usually cosmetic, but they let monsoon water in. We fill larger cracks, texture-match, prime the patches, and may recommend an elastomeric coating that bridges small cracks. Want us to look at yours?",["Book a walk-through","Ballpark price"]);
  else if(/hoa|color|colour|palette|match/.test(l))bot("We pull your HOA's approved palette, match faded colors from a chip, and prepare the architectural request for you. It's included with exterior jobs (example). Try the color slider on the home page for ideas!",["Book a walk-through","Ballpark price"]);
  else if(/cabinet|kitchen/.test(l))bot("Cabinet doors are sprayed off-site for a smooth finish; boxes are sprayed in place. Most kitchens are usable again in about 5 days (example).",["Ballpark price","Book a walk-through"]);
  else if(/book|walk|schedul|appoint|visit/.test(l)){flow="day";bot("Happy to set that up. What day works best?",["Tomorrow","This Friday","Next week"])}
  else if(/person|human|call|owner|talk/.test(l))bot("No problem — I'll flag this for the owner to call you back. You can also call or text (520) 555-0163 (example number).",["Book a walk-through"]);
  else if(/hour|open|when/.test(l))bot("Crews work Mon–Sat, 6am–4pm, with earlier starts in summer heat. This assistant answers 24/7.");
  else if(/area|where|oro|marana|vail|sahuarita|green valley/.test(l))bot("We cover Tucson, Oro Valley, Marana, Catalina Foothills, Vail, Sahuarita and Green Valley.");
  else bot("Good question! I can help with prices, stucco, HOA colors, cabinets or booking. Or tap “Talk to a person” and the owner will follow up.");
 };
 $("#chatForm").addEventListener("submit",function(e){e.preventDefault();reply(inp.value);inp.value=""});
}
})();
