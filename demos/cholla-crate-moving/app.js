/* Cholla Crate Moving Co. (fictional) — instant quote assistant demo. All rates, slots, names and scores are examples. */
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const money=n=>"$"+Math.round(n).toLocaleString("en-US");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- example rate card ---------- */
const RATE={2:129,3:169,4:209}, TRIP=95, MINH=2;
const SIZES={
  few:{l:"A few items",crew:2,truck:"16 ft",tw:44,h:[2,3],pack:{full:150,partial:90},f:.5,pts:0},
  s1:{l:"Studio / 1-bed apartment",crew:2,truck:"16 ft",tw:44,h:[3,4],pack:{full:320,partial:160},f:.75,pts:0},
  s2:{l:"2-bed home",crew:3,truck:"20 ft",tw:54,h:[4,5.5],pack:{full:520,partial:260},f:1,pts:1},
  s3:{l:"3-bed house",crew:3,truck:"26 ft",tw:64,h:[6,8],pack:{full:780,partial:390},f:1.25,pts:2},
  s4:{l:"4+ bed house",crew:4,truck:"26 ft",tw:64,h:[7.5,10],pack:{full:1080,partial:540},f:1.5,pts:2}
};
const ACC={ground:{l:"Ground floor / no stairs",h:0},elev:{l:"Elevator",h:.25},f1:{l:"1 flight of stairs",h:.5},f2:{l:"2+ flights",h:1},carry:{l:"Long carry (75 ft+)",h:.5}};
const HEAVY={piano:{l:"Upright piano",p:225},grand:{l:"Grand piano",p:395},safe:{l:"Gun safe",p:175},pool:{l:"Pool table",p:250},gym:{l:"Treadmill / gym gear",p:85}};
const HAZ=[[/propane/,"propane tanks"],[/\bgas(oline)?\b|gas can|\bfuel\b/,"gasoline / fuel"],[/\bpaint/,"paint cans"],[/\bammo\b|ammunition|gunpowder/,"ammunition"],[/firework/,"fireworks"],[/chemical|bleach|chlorine|pesticide|fertili[sz]er/,"pool & garden chemicals"],[/oxygen tank/,"oxygen tanks"]];
const ZIPN={"85701":"Downtown","85704":"Casas Adobes","85705":"North-central","85706":"South side","85710":"Eastside","85711":"Midtown","85712":"Midtown","85713":"South Tucson","85716":"Midtown","85718":"Catalina Foothills","85719":"U of A","85730":"Eastside","85737":"Oro Valley","85741":"Northwest","85742":"Marana / NW","85743":"Picture Rocks","85745":"Westside","85747":"Rita Ranch","85748":"Eastside","85749":"Tanque Verde","85750":"Foothills","85755":"Oro Valley","85756":"South side","85641":"Vail","85614":"Green Valley","85629":"Sahuarita","85653":"Marana","85658":"Marana"};
const ZONES={N:"85704 85718 85737 85741 85742 85743 85750 85755 85653 85658 85739",W:"85735 85745 85746",E:"85641 85710 85730 85747 85748 85749",S:"85614 85629 85706 85756 85757 85713 85714"};
const zoneOf=z=>{for(const k in ZONES)if(ZONES[k].includes(z))return k;return "C"};
const AREAS=[["catalina foothills","85718"],["oro valley","85737"],["marana","85742"],["green valley","85614"],["sahuarita","85629"],["rita ranch","85747"],["tanque verde","85749"],["south tucson","85713"],["picture rocks","85743"],["casas adobes","85704"],["foothills","85718"],["midtown","85716"],["downtown","85701"],["u of a","85719"],["university","85719"],["westside","85745"],["west side","85745"],["eastside","85710"],["east side","85710"],["vail","85641"]];
const FAR_AZ=["phoenix area","phoenix","tempe","mesa","scottsdale","chandler","gilbert","glendale","peoria","flagstaff","prescott","yuma","sierra vista","casa grande","maricopa"];
const OOS=["out of state","out-of-state","denver","colorado","california","los angeles","san diego","texas","dallas","austin","houston","el paso","las vegas","nevada","new mexico","albuquerque","utah","salt lake","oregon","portland","seattle","washington","florida","chicago","new york"];
const SLOTS={video:["Fri Dec 11 · 5:30 PM","Sat Dec 12 · 10:00 AM","Mon Dec 14 · 6:00 PM"],inhome:["Sat Dec 12 · 9:00 AM","Mon Dec 14 · 4:00 PM","Tue Dec 15 · 8:00 AM"]};
const EX={name:"Dana R.",phone:"(520) 555-0142",email:"dana@example.com"};

/* ---------- scripted paths (what the customer types) ---------- */
const PATHS={
  family:["3-bed house","85719","To Oro Valley, 85737","2 flights","Ground floor / no stairs","Upright piano","Partial packing (kitchen + fragile)","End of month (peak)","Yes, I can flex a few days","Video walkthrough (15 min)","Fri Dec 11 · 5:30 PM","Dana R.","(520) 555-0142"],
  sameday:["Studio / 1-bed apartment","85716","85745","1 flight of stairs","Elevator","None","We'll pack ourselves","Today (same-day)","Maria G.","520-555-0187"],
  long:["2-bed home","85742","Denver, CO","Yes, call me","Chris P.","520-555-0123","Evening"],
  hazard:["4+ bed house","85641","85614","Long carry (75 ft+)","2+ flights","Gun safe, treadmill, plus some propane tanks and leftover paint","Full packing","Next summer (July)","No, the date is fixed","In-home walkthrough","Sat Dec 12 · 9:00 AM","Lee T.","520-555-0166"],
  person:["2-bed home","85716","Honestly I'd rather talk to a real person","Sam K.","520-555-0199"],
  stop:["Studio / 1-bed apartment","85719","STOP"]
};

let S, run=0, busy=false, autoQ=[], heavySel=new Set();
const fresh=()=>({size:null,from:null,to:null,long:false,longOk:null,accFrom:null,accTo:null,heavy:null,hazard:[],packing:null,date:null,flex:null,quoted:false,walk:null,slot:null,name:null,phone:null,email:null,callTime:null,mode:"quote",step:null,done:false,stopped:false,ack:"",finish:null,lastOpts:[],lastMulti:false});
class Abort extends Error{}
const isFast=()=>$("#fast").checked;
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- chat UI ---------- */
const msgs=$("#msgs"), quick=$("#quick"), input=$("#msgIn"), sendBtn=$(".send");
function scrollDown(){msgs.scrollTop=msgs.scrollHeight}
function addMsg(html,cls){const li=document.createElement("li");li.className="msg "+cls;li.innerHTML=html;msgs.appendChild(li);scrollDown();return li}
async function say(html,cls=""){
  const tok=run;
  const t=document.createElement("li");t.className="msg a typing";t.setAttribute("aria-hidden","true");t.innerHTML="<i></i><i></i><i></i>";msgs.appendChild(t);scrollDown();
  await wait(isFast()?110:Math.min(1500,550+html.replace(/<[^>]+>/g,"").length*9));
  if(tok!==run){t.remove();throw new Abort()}
  t.remove();
  const li=document.createElement("li");li.className="msg a "+cls;li.innerHTML=html;
  const lbl=document.createElement("span");lbl.className="sr";lbl.textContent="Assistant: ";li.prepend(lbl);
  msgs.appendChild(li);scrollDown();
}
function userMsg(text){const li=addMsg(esc(text),"u");const l=document.createElement("span");l.className="sr";l.textContent="You: ";li.prepend(l)}
function clearOpts(){quick.innerHTML=""}
function showOpts(opts,multi){
  S.lastOpts=opts||[];S.lastMulti=!!multi;clearOpts();
  if(multi){
    heavySel=new Set();
    Object.keys(HEAVY).filter(k=>k!=="grand").forEach(k=>{
      const b=document.createElement("button");b.type="button";b.className="qr";b.textContent=HEAVY[k].l;b.setAttribute("aria-pressed","false");b.dataset.k=k;
      b.onclick=()=>{const on=!heavySel.has(k);on?heavySel.add(k):heavySel.delete(k);b.classList.toggle("sel",on);b.setAttribute("aria-pressed",on);done.textContent=heavySel.size?"Done ("+heavySel.size+")":"None of these"};
      quick.appendChild(b);
    });
    const done=document.createElement("button");done.type="button";done.className="qr done-btn";done.textContent="None of these";
    done.onclick=()=>handle(heavySel.size?[...heavySel].map(k=>HEAVY[k].l).join(", "):"None");
    quick.appendChild(done);return;
  }
  (opts||[]).forEach(o=>{const b=document.createElement("button");b.type="button";b.className="qr";b.textContent=o;b.onclick=()=>handle(o.replace(/^Use example: /,""));quick.appendChild(b)});
}
function setInputEnabled(on){input.disabled=!on;sendBtn.disabled=!on}

/* ---------- parsers ---------- */
function pSize(t){
  if(/\b(4|5|6|four|five|six)\s*\+?\s*(plus)?[\s-]*(bed|br|bd|bedroom|room)/.test(t))return "s4";
  if(/\b(3|three)[\s-]*(bed|br|bd|bedroom|room)/.test(t))return "s3";
  if(/\b(2|two)[\s-]*(bed|br|bd|bedroom|room)/.test(t))return "s2";
  if(/\b(1|one)[\s-]*(bed|br|bd|bedroom|room)|studio|casita/.test(t))return "s1";
  if(/\bfew\b|single item|couple (of )?(items|things)|just (a|one|the)|one item|couch|sofa|dresser/.test(t))return "few";
  if(/\bapartment|\bapt\b|condo/.test(t))return "s1";
  return null;
}
function findLocs(t){
  const out=[];const taken=[];
  const add=(i,len,loc)=>{if(loc.zip&&out.some(o=>o.loc.zip===loc.zip))return;if(taken.some(([a,b])=>i<b&&i+len>a))return;taken.push([i,i+len]);out.push({i,loc})};
  AREAS.forEach(([n,z])=>{const i=t.indexOf(n);if(i>=0)add(i,n.length,{zip:z,label:ZIPN[z]+" "+z,zone:zoneOf(z),kind:"local"})});
  FAR_AZ.forEach(n=>{const i=t.indexOf(n);if(i>=0)add(i,n.length,{label:"Phoenix area / far AZ",kind:"far"})});
  OOS.forEach(n=>{const i=t.indexOf(n);if(i>=0){add(i,n.length,{label:n==="out of state"||n==="out-of-state"?"Out of state":n.replace(/\b\w/g,c=>c.toUpperCase()),kind:"oos"})}});
  for(const m of t.matchAll(/\b(\d{5})\b/g)){const z=m[1];let loc;
    if(/^85[67]/.test(z))loc={zip:z,label:(ZIPN[z]||"Tucson area")+" "+z,zone:zoneOf(z),kind:"local"};
    else if(/^8[56]/.test(z))loc={zip:z,label:"ZIP "+z+" (outside area)",kind:"far"};
    else loc={zip:z,label:"ZIP "+z+" (out of state)",kind:"oos"};
    add(m.index,5,loc)}
  return out.sort((a,b)=>a.i-b.i).map(o=>o.loc);
}
function pAcc(t){
  if(/elevat/.test(t))return "elev";
  if(/long carry|long walk|far from|carry|75\s*ft|parking lot/.test(t))return "carry";
  if(/no stairs|ground|single[- ]?stor|one[- ]stor|1[- ]stor|first floor|1st floor|no steps/.test(t))return "ground";
  if(/(2|two|3|three|4|four)\s*\+?\s*flights?|2\+|3rd|third|4th|fourth/.test(t))return "f2";
  if(/(1|one|single)\s*flights?|2nd floor|second floor|stairs|upstairs|steps|split level/.test(t))return "f1";
  if(/^\s*(no|none|nope|nah)\b/.test(t))return "ground";
  return null;
}
function pHeavy(t){const s=new Set();
  if(/grand piano|baby grand/.test(t))s.add("grand");else if(/piano/.test(t))s.add("piano");
  if(/\bsafe\b/.test(t))s.add("safe");if(/pool table|billiard/.test(t))s.add("pool");if(/treadmill|gym|elliptical|weights|exercise bike|peloton/.test(t))s.add("gym");
  return s}
const pHaz=t=>HAZ.filter(([r])=>r.test(t)).map(h=>h[1]);
function pPack(t){if(/partial|kitchen|fragile|some|just the/.test(t))return "partial";if(/full|everything|all of it|pack it all/.test(t))return "full";if(/ourselves|myself|self|we('ll| will)? pack|no\b|none|nope|i('ll| will) pack/.test(t))return "self";return null}
function pDate(t){const d={same:false,peak:false,heat:false,wknd:false};let hit=false;
  if(/today|same[- ]?day|asap|right now|tonight|this afternoon|in a few hours/.test(t)){d.same=true;hit=true}
  if(/end of (the )?month|month[- ]end|\b(30|31)(st|th)?\b|\b1st\b|first of (the )?month|peak/.test(t)){d.peak=true;hit=true}
  if(/summer|june|july|august|september|\bjun\b|\bjul\b|\baug\b|\bsep\b/.test(t)){d.heat=true;hit=true}
  if(/saturday|sunday|weekend|\bsat\b|\bsun\b/.test(t)){d.wknd=true;hit=true}
  const m=t.match(/\b(\d{1,2})\/(\d{1,2})\b/);if(m){hit=true;const mo=+m[1],dy=+m[2];if(dy>=28||dy===1)d.peak=true;if(mo>=6&&mo<=9)d.heat=true}
  if(/weekday|mid[- ]?month|monday|tuesday|wednesday|thursday|friday|next week|next month|january|february|march|april|\bmay\b|october|november|december|\bjan\b|\bfeb\b|\bmar\b|\bapr\b|\bdec\b|in \d+ weeks?/.test(t))hit=true;
  return hit?d:null}
function pYN(t){if(/\b(no|nope|not|can't|cannot|fixed|firm|nah)\b/.test(t))return false;if(/\b(y|yes|yeah|yep|sure|ok|okay|flex|flexible|can|absolutely|call)\b/.test(t))return true;return null}
function pWalk(t){if(/video|facetime|virtual|zoom|phone walk/.test(t))return "video";if(/in[- ]?home|in person|come (out|by|over)|home visit|visit/.test(t))return "inhome";if(/e-?mail|send (it|me)/.test(t))return "email";return null}
function pSlot(t){const sl=SLOTS[S.walk]||[];
  let i=sl.findIndex(s=>t.includes(s.toLowerCase()));if(i>=0)return sl[i];
  const ord=[/\b(1|first|1st)\b/,/\b(2|second|2nd)\b/,/\b(3|third|3rd|last)\b/];
  i=sl.findIndex(s=>t.includes(s.slice(0,3).toLowerCase()));if(i>=0)return sl[i];
  i=ord.findIndex(r=>r.test(t));return i>=0?sl[i]:null}
function pName(x){const n=x.replace(/^(my name is|name'?s|i'?m|it'?s|this is)\s+/i,"").trim();return /^[A-Za-z][A-Za-z .'-]{1,39}$/.test(n)?n.replace(/\b\w/g,c=>c.toUpperCase()):null}
function pPhone(x){let d=x.replace(/\D/g,"");if(d.length===11&&d[0]==="1")d=d.slice(1);return d.length===10?`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`:null}
const pEmail=x=>(x.match(/[^\s@]+@[^\s@]+\.[a-z]{2,}/i)||[])[0]||null;
function pCall(t){const m=t.match(/morning|afternoon|evening|anytime|any time|night|lunch/);return m?({night:"evening",lunch:"afternoon","any time":"anytime"}[m[0]]||m[0]):null}

/* ---------- quote math ---------- */
function calc(){
  if(!S.size)return null;const z=SIZES[S.size];const rate=RATE[z.crew];
  let lo=z.h[0],hi=z.h[1];const rows=[];
  rows.push(["Move size",z.l]);rows.push(["Crew & truck",z.crew+" movers · "+z.truck+" truck"]);
  let drive=0;if(S.from&&S.to&&!S.long){drive=S.from.zone===S.to.zone?.25:.75;rows.push(["Drive between areas","+"+drive+" hr"])}
  let acc=0;["accFrom","accTo"].forEach((k,i)=>{if(S[k]){const a=ACC[S[k]];const h=+(a.h*z.f).toFixed(2);acc+=h;if(h)rows.push([(i?"Drop-off: ":"Pickup: ")+a.l.toLowerCase(),"+"+h+" hr"])}});
  let heat=0;if(S.date&&S.date.heat){heat=.5;rows.push(["Summer heat breaks","+0.5 hr"])}
  lo=Math.max(MINH,lo+drive+acc+heat);hi=Math.max(MINH,hi+drive+acc+heat);
  rows.splice(2,0,["Est. hours",lo+" – "+hi+" hr"],["Labor rate",money(rate)+"/hr"]);
  let mult=1;
  if(S.date){if(S.date.peak){mult+=.10;rows.push(["End-of-month peak","+10% labor"])}if(S.date.wknd&&!S.date.peak){mult+=.05;rows.push(["Weekend","+5% labor"])}}
  if(S.flex){mult-=.08;rows.push(["Flexible-date discount","−8% labor","neg"])}
  let add=TRIP;rows.push(["Truck & trip fee",money(TRIP)]);
  if(S.heavy)S.heavy.forEach(k=>{add+=HEAVY[k].p;rows.push([HEAVY[k].l,"+"+money(HEAVY[k].p)])});
  if(S.packing&&S.packing!=="self"){const p=z.pack[S.packing];add+=p;rows.push([(S.packing==="full"?"Full":"Partial")+" packing + materials","+"+money(p)])}
  if(S.date&&S.date.same){add+=150;rows.push(["Same-day rush","+$150"])}
  const L=Math.floor((lo*rate*mult+add)/10)*10, H=Math.ceil((hi*rate*mult+add)/10)*10;
  return {lo:L,hi:H,rows,z,hrs:[lo,hi]};
}
const dateLabel=d=>!d?"—":d.same?"Today (same-day)":[d.peak&&"end of month (peak)",d.heat&&"summer (heat)",d.wknd&&"weekend"].filter(Boolean).join(", ")||"weekday / regular";

/* ---------- lead score + owner text ---------- */
function score(){
  if(S.stopped)return ["stop","Opted out"];
  if(!S.size&&S.mode!=="person")return ["none","No lead yet"];
  if(S.long)return S.longOk===false?["cold","Cold"]:["warm","Warm · callback"];
  let p=S.size?SIZES[S.size].pts:0;
  if(S.date)p+=S.date.same?3:S.date.peak?2:S.date.heat?0:1;
  if(S.heavy&&S.heavy.size)p+=1;
  if(S.walk==="video"||S.walk==="inhome")p+=S.slot?3:1;else if(S.walk==="email")p+=1;
  if(S.phone)p+=1;if(S.mode==="person")p+=4;
  if(S.date&&S.date.same&&S.phone)p=Math.max(p,6);
  const k=p>=6?"hot":p>=3?"warm":"cold";const lbl={hot:"Hot 🔥",warm:"Warm",cold:"Cold"}[k];
  return [k,S.done?lbl:lbl+" · in progress"];
}
function summaryBits(){const b=[];if(S.size)b.push(SIZES[S.size].l);if(S.from)b.push(S.from.label+(S.to?" → "+S.to.label:""));if(S.date)b.push(dateLabel(S.date)+(S.flex?", flexible":""));
  const ex=extrasList();if(ex.length)b.push(ex.join(", "));return b}
function extrasList(){const e=[];["accFrom","accTo"].forEach((k,i)=>{if(S[k]&&S[k]!=="ground")e.push(ACC[S[k]].l.toLowerCase()+(i?" at drop-off":" at pickup"))});
  if(S.heavy)S.heavy.forEach(k=>e.push(HEAVY[k].l.toLowerCase()));if(S.packing&&S.packing!=="self")e.push(S.packing+" packing");if(S.hazard.length)e.push("asked about "+S.hazard.join(" & ")+" (declined)");return e}
function ownerText(kind){const who=[S.name||"Unnamed customer",S.phone||S.email].filter(Boolean).join(" · ");const q=calc();const rng=q&&!S.long?" Ballpark "+money(q.lo)+"–"+money(q.hi)+".":"";const bits=summaryBits().join(" · ");
  switch(kind){
    case "booked":return `🔥 HOT move lead (example): ${who}. ${bits}.${rng} ${S.walk==="video"?"Video":"In-home"} walkthrough booked ${S.slot}. Reply CALL to dial or EDIT to adjust the range.`;
    case "email":return `Warm lead (example): ${who} wants the quote by email. ${bits}.${rng} Follow-up email set for 2 days.`;
    case "same":return `⚡ SAME-DAY request (example): ${who}. ${bits}.${rng} Call within 15 min to confirm a crew is free today.`;
    case "long":return `🛣️ Long-distance callback (example): ${who}. ${bits}. Wants a call in the ${S.callTime}. Custom quote needed.`;
    case "longNo":return `FYI (example): an anonymous visitor asked about a long-distance move (${bits}) and declined a callback. No contact info.`;
    case "person":return `🙋 Wants a person (example): ${who}. Details so far: ${bits||"none yet"}. Call back ASAP.`;
    case "stop":return `✋ Opted out (example): customer replied STOP during the quote chat. Do not text. Details so far: ${bits||"none"}.`;
  }}
const NEXT={booked:()=>(S.walk==="video"?"Video":"In-home")+" walkthrough · "+S.slot,email:()=>"Quote emailed · follow up in 2 days",same:()=>"Owner calls in 15 min (same-day)",long:()=>"Long-distance callback · "+S.callTime,longNo:()=>"No callback wanted",person:()=>"Owner call-back ASAP",stop:()=>"Do not text (opted out)"};

/* ---------- render side panels ---------- */
let prevRows="",prevLead={};
function render(){
  const q=calc();const dl=$("#qRows");
  if(S.long){dl.innerHTML=`<div><dt>Route</dt><dd>${esc(S.from?S.from.label:"")} → ${esc(S.to?S.to.label:"")}</dd></div><div><dt>Type</dt><dd>Long-distance</dd></div>`;
    $("#qRange").textContent="Custom quote · callback";$("#qRange").className="";$("#truckLbl").textContent="Long-distance";setTruck(64,0);}
  else if(!q){dl.innerHTML="";$("#qRange").textContent="Answer a few questions…";$("#qRange").className="pending";$("#truckLbl").textContent="Truck: —";setTruck(44,0)}
  else{
    const old=new Set(prevRows.split("|"));
    dl.innerHTML=q.rows.map(([k,v,c])=>`<div class="${c||""}${old.has(k+v)?"":" new"}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
    prevRows=q.rows.map(r=>r[0]+r[1]).join("|");
    $("#qRange").textContent=money(q.lo)+" – "+money(q.hi);$("#qRange").className="";
    $("#truckLbl").textContent=q.z.truck+" truck";setTruck(q.z.tw,q.z.crew);
  }
  $(".q-total span").textContent=S.quoted||S.long?"Example ballpark":"Example ballpark (so far)";
  const [k,l]=score();const sc=$("#lScore");sc.className="score s-"+k;sc.textContent=l;
  const set=(id,v)=>{const el=$(id);v=v||"—";if(el.textContent!==v){el.textContent=v;if(v!=="—"){el.classList.remove("new");void el.offsetWidth;el.classList.add("new")}}};
  set("#lName",S.name);set("#lPhone",S.phone||S.email);set("#lMove",S.size?SIZES[S.size].l:"");
  set("#lRoute",S.from?S.from.label+(S.to?" → "+S.to.label:" → ?"):"");set("#lDate",S.date?dateLabel(S.date)+(S.flex?" · flexible":S.flex===false?" · fixed":""):"");
  set("#lExtras",extrasList().join(", "));
  set("#lNext",S.finish?NEXT[S.finish]():S.mode==="person"?"Collecting contact for call-back":S.step?"In chat: "+({size:"move size",from:"pickup",to:"destination",accFrom:"pickup access",accTo:"drop-off access",heavy:"heavy items",packing:"packing",date:"move date",flex:"date flexibility",walk:"walkthrough choice",slot:"picking a slot",name:"name",phone:"phone",email:"email",longAsk:"callback?",callTime:"call time"}[S.step]||S.step):"");
  const sms=$("#lSms");if(S.finish){sms.textContent=ownerText(S.finish);sms.classList.add("filled")}else{sms.textContent="Waiting for the customer to finish…";sms.classList.remove("filled")}
  const stepIx=S.finish?3:(["walk","slot","name","phone","email"].includes(S.step)&&S.quoted)?2:S.quoted?1:0;
  $$("#steps li").forEach((li,i)=>{li.className=i<stepIx||(S.finish&&i<=3&&S.finish!=="stop")?"done":i===stepIx?"on":"";if(i===stepIx&&!S.finish)li.setAttribute("aria-current","step");else li.removeAttribute("aria-current")});
}
function setTruck(w,crew){$("#truckBody").style.width=w+"%";$(".truck-cab").style.left=`calc(${w}% + 2px)`;$(".w2").style.left=`calc(${w}% + 14px)`;const c=$("#crewIcons");if(c.children.length!==crew){c.innerHTML="<i></i>".repeat(crew)}}

/* ---------- conversation flow ---------- */
const P={
  size:()=>({t:"Hi! 👋 I'm the Cholla Crate instant quote assistant <span class='mini' style='display:inline'>(example mover)</span>. I can put together a ballpark in about 2 minutes. <b>What are you moving?</b>",o:Object.values(SIZES).map(s=>s.l)}),
  from:()=>({t:"What ZIP or area are you moving <b>from</b>?",o:["85719 · U of A","85716 · Midtown","85742 · Marana / NW","85641 · Vail"]}),
  to:()=>({t:"And where <b>to</b>? A ZIP or area is fine.",o:["85737 · Oro Valley","85745 · Westside","85614 · Green Valley","Phoenix area","Out of state"]}),
  accFrom:()=>({t:`Any stairs or an elevator at the <b>pickup</b> (${esc(S.from.label)})?`,o:Object.values(ACC).map(a=>a.l)}),
  accTo:()=>({t:`And at the <b>new place</b> (${esc(S.to.label)})?`,o:Object.values(ACC).map(a=>a.l)}),
  heavy:()=>({t:"Anything heavy or special? Tap all that apply, then Done. (Or just type it.)",multi:true}),
  packing:()=>({t:"Want help <b>packing</b>? Our crew can do all of it or just the kitchen and fragile stuff.",o:["Full packing","Partial packing (kitchen + fragile)","We'll pack ourselves"]}),
  date:()=>({t:"When are you hoping to move?",o:["Mid-month weekday","Saturday","End of month (peak)","Next summer (July)","Today (same-day)"]}),
  flex:()=>({t:"Could you move a few days earlier or later if it's cheaper? Flexible dates save about <b>8%</b> on labor (example).",o:["Yes, I can flex a few days","No, the date is fixed"]}),
  walk:()=>({t:"Want to lock that in? A quick walkthrough turns the ballpark into a firm price.",o:["Video walkthrough (15 min)","In-home walkthrough","Just email me the quote","Talk to a person"]}),
  slot:()=>({t:`Here are open ${S.walk==="video"?"video":"in-home"} walkthrough times <span class='mini' style='display:inline'>(example slots)</span>:`,o:SLOTS[S.walk]}),
  name:()=>({t:S.mode==="person"?"What name should I give the owner?":S.long?"Great. What name should the coordinator ask for?":"Great. What name should I put this under?",o:["Use example: "+EX.name]}),
  phone:()=>({t:"And the best mobile number? "+(S.mode==="quote"&&!S.long&&!(S.date&&S.date.same)?"Your confirmation text goes there.":"")+" <span class='mini'>Reply STOP anytime to opt out of texts.</span>",o:["Use example: "+EX.phone]}),
  email:()=>({t:"What email should I send the quote to?",o:["Use example: "+EX.email]}),
  longAsk:()=>({t:`${esc((S.to&&S.to.kind!=="local"?S.to:S.from).label)} is outside our local area <span class='mini' style='display:inline'>(this example mover covers the Tucson metro, about 40 miles)</span>. Long-distance moves get a custom quote from our long-distance coordinator. <b>Want a callback?</b>`,o:["Yes, call me","No thanks"]}),
  callTime:()=>({t:"When's a good time to call?",o:["Morning","Afternoon","Evening"]})
};
async function ask(step){S.step=step;render();const p=P[step]();await say((S.ack?S.ack+" ":"")+p.t);S.ack="";showOpts(p.o,p.multi);maybeAuto()}
async function clarify(msg){await say(msg,"warn");showOpts(S.lastOpts,S.lastMulti);maybeAuto()}

async function showQuote(){
  S.quoted=true;S.step="quote";render();const q=calc();
  let notes=[];if(S.date&&S.date.heat)notes.push("☀️ Summer move: we'd start at 6 AM to beat the heat, and the range includes water breaks.");
  if(S.date&&S.date.peak)notes.push("📅 End of month is our busiest week. Booking the walkthrough soon holds your crew.");
  if(S.heavy&&(S.heavy.has("piano")||S.heavy.has("grand")))notes.push("🎹 Pianos ride with a padded skid board and an extra strap team.");
  const pre=S.ack?S.ack+" ":"";S.ack="";
  await say(pre+`Here's your example ballpark: <b>${money(q.lo)} – ${money(q.hi)}</b><ul><li>${q.z.crew} movers · ${q.z.truck} truck</li><li>About ${q.hrs[0]}–${q.hrs[1]} hours at ${money(RATE[q.z.crew])}/hr</li>${S.heavy&&S.heavy.size?"<li>"+[...S.heavy].map(k=>HEAVY[k].l).join(", ")+" included</li>":""}${S.packing!=="self"?"<li>"+(S.packing==="full"?"Full":"Partial")+" packing + materials</li>":""}${S.date&&S.date.same?"<li>Same-day rush fee</li>":""}</ul>${notes.map(n=>"<span class='mini'>"+n+"</span>").join("")}<span class='mini'>Example rates only, not a real quote. The firm price comes after a walkthrough.</span>`,"good");
}
async function next(){
  const need=f=>S[f]===null||S[f]===undefined;
  if(S.mode==="person"){if(need("name"))return ask("name");if(need("phone"))return ask("phone");return finish("person")}
  if(need("size"))return ask("size");if(need("from"))return ask("from");if(need("to"))return ask("to");
  if(S.long){if(S.longOk===null)return ask("longAsk");if(!S.longOk)return finish("longNo");if(need("name"))return ask("name");if(need("phone"))return ask("phone");if(need("callTime"))return ask("callTime");return finish("long")}
  for(const f of ["accFrom","accTo","heavy","packing","date"])if(need(f))return ask(f);
  const same=S.date.same;
  if(!same&&need("flex"))return ask("flex");
  if(!S.quoted)await showQuote();
  if(same){if(!S.sameNoted){S.sameNoted=true;S.ack="⚡ Same-day depends on which crews are free, so I've flagged the owner to call you within 15 minutes <span class='mini' style='display:inline'>(example)</span>."}if(need("name"))return ask("name");if(need("phone"))return ask("phone");return finish("same")}
  if(need("walk"))return ask("walk");
  if(S.walk==="email"){if(need("name"))return ask("name");if(need("email"))return ask("email");return finish("email")}
  if(need("slot"))return ask("slot");if(need("name"))return ask("name");if(need("phone"))return ask("phone");return finish("booked");
}
async function finish(kind){
  S.finish=kind;S.done=true;S.step=null;render();
  const fn=S.name?" "+esc(S.name.split(" ")[0]):"";
  const M={
    booked:`You're booked ✅ <b>${esc(S.slot)}</b>, ${S.walk==="video"?"video":"in-home"} walkthrough <span class='mini' style='display:inline'>(example)</span>. A confirmation text is headed to ${esc(S.phone)}. Thanks${fn}!`,
    email:`Done${fn}! In the real setup your itemized quote goes to <b>${esc(S.email)}</b> (this demo sends nothing). We'll check in by email in 2 days.`,
    same:`Thanks${fn}! The owner has your details and will call ${esc(S.phone)} within 15 minutes <span class='mini' style='display:inline'>(example)</span> to confirm a same-day crew.`,
    long:`All set${fn}. Our long-distance coordinator will call ${esc(S.phone)} in the <b>${esc(S.callTime)}</b> <span class='mini' style='display:inline'>(example)</span>.`,
    longNo:"No problem! If plans change, just message here. Good luck with the move 🚚",
    person:`Thanks${fn}. <b>Ray, the owner</b> <span class='mini' style='display:inline'>(example)</span> will call ${esc(S.phone)} within 15 minutes during business hours. Everything you told me is already in his text.`
  };
  await say(M[kind],"good");
  addMsg("Lead card sent to owner (example)","sys");
  showOpts(["Start a new quote"]);maybeAuto();
}
async function doStop(){
  S.stopped=true;S.finish="stop";S.done=true;S.step=null;autoQ=[];render();
  await say("You're opted out ✋ No more texts from Cholla Crate <span class='mini' style='display:inline'>(example)</span>. If you change your mind, give us a call. This chat is closed.","alert");
  addMsg("Opted out · do-not-text flag set (example)","sys");
  clearOpts();setInputEnabled(false);
}

async function process(text){
  const t=text.toLowerCase().trim();
  if(/^\s*(stop|stop all|stopall|unsubscribe|quit|end|cancel)\s*[.!]*\s*$/.test(t)||/\bstop texting\b/.test(t))return doStop();
  if(/^(start over|restart|new quote|start a new quote|reset)$/.test(t)){startChat();return "restart"}
  if(S.step!=="longAsk"&&S.mode!=="person"&&/\b(real person|a person|human|someone real|talk to (someone|a|the|ray|owner|you)|speak (to|with)|representative|the owner|call me)\b/.test(t)){
    S.mode="person";render();await say("No problem, I'll get you a real person. Just need two quick things so the owner can call you back.");return next();}
  const haz=pHaz(t).filter(h=>!S.hazard.includes(h));
  if(haz.length){S.hazard.push(...haz);render();
    await say(`Heads up: our crews can't load <b>${haz.join(" or ")}</b>. Flammable and hazardous items aren't allowed on the truck <span class='mini' style='display:inline'>(example policy)</span>. Use them up, give them away, or take them to a household hazardous-waste drop-off.`,"alert");}
  const st=S.step;let ok=false;
  // opportunistic slot-filling early in the chat
  if(["size","from","to"].includes(st)){
    const got=[];const sz=pSize(t);if(sz&&!S.size){S.size=sz;got.push(SIZES[sz].l)}
    let locs=findLocs(t);
    if(st==="to"&&locs.length&&S.from&&!S.to){S.to=locs[0];got.push("to "+locs[0].label)}
    else{if(!S.from&&locs.length){S.from=locs.shift();got.push("from "+S.from.label)}if(S.from&&!S.to&&locs.length){S.to=locs.shift();got.push("to "+S.to.label)}}
    const hv=pHeavy(t);if(hv.size&&!S.heavy){S.heavy=hv;got.push([...hv].map(k=>HEAVY[k].l.toLowerCase()).join(" + "))}
    if(S.from&&S.from.kind!=="local"||S.to&&S.to.kind!=="local")S.long=true;
    ok=(st==="size"&&S.size)||(st==="from"&&S.from)||(st==="to"&&S.to);
    if(got.length>1)S.ack="Got it: "+esc(got.join(" · "))+".";else if(got.length&&st==="size")S.ack="Got it, "+esc(SIZES[S.size].l.toLowerCase())+".";
    if(!ok){render();
      if(st==="size")return clarify(/house|home|place/.test(t)?"Happy to help. How many bedrooms is the house?":"Sorry, I didn't catch the size. Roughly how many bedrooms, or is it just a few items?");
      return clarify("I need a ZIP code or area name for that one, like <b>85719</b> or <b>Oro Valley</b>.");}
  } else if(st==="accFrom"||st==="accTo"){const a=pAcc(t);if(a){S[st]=a;ok=true}else if(!haz.length)return clarify("Just so I get the hours right: ground floor, stairs (how many flights), an elevator, or a long walk from the truck?");}
  else if(st==="heavy"){const hv=pHeavy(t);if(hv.size||/\b(none|nothing|no|nope|that's it|done|n\/a)\b/.test(t)||haz.length){S.heavy=hv;ok=true}else return clarify("Is there a piano, safe, pool table or gym equipment? If not, just say “none”.");}
  else if(st==="packing"){const p=pPack(t);if(p){S.packing=p;ok=true}else if(!haz.length)return clarify("Full packing, partial (kitchen + fragile), or are you packing it yourself?");}
  else if(st==="date"){const d=pDate(t);if(d){S.date=d;ok=true;if(d.same)S.ack=""}else return clarify("Roughly when? A date like 1/15, “end of month”, “a Saturday”, or “today” all work.");}
  else if(st==="flex"){const y=pYN(t);if(y!==null){S.flex=y;ok=true;S.ack=y?"Nice, I applied the flexible-date discount.":"No problem, I'll keep your date locked."}else return clarify("Could your date move a few days? Yes or no is fine.");}
  else if(st==="walk"){const w=pWalk(t);if(w){S.walk=w;ok=true}else return clarify("Video walkthrough, in-home walkthrough, or should I just email the quote?");}
  else if(st==="slot"){const s=pSlot(t);if(s){S.slot=s;ok=true}else return clarify("Pick one of those times, or say “first”, “second” or “third”.");}
  else if(st==="name"){const n=/^use example/i.test(t)?EX.name:pName(text);if(n){S.name=n;ok=true;S.ack="Thanks, "+esc(n.split(" ")[0])+"."}else return clarify("Just a first name and last initial is perfect.");}
  else if(st==="phone"){const p=/^use example/i.test(t)?EX.phone:pPhone(text);if(p){S.phone=p;ok=true}else return clarify("That number doesn't look right. A 10-digit mobile number, please, like (520) 555-0142.");}
  else if(st==="email"){const e=/^use example/i.test(t)?EX.email:pEmail(text);if(e){S.email=e;ok=true}else return clarify("That email doesn't look right. Mind checking it?");}
  else if(st==="longAsk"){const y=/call|yes|sure|ok|please|yeah/.test(t)&&!/no thanks|^no\b/.test(t)?true:/^no|no thanks|nope|not now/.test(t)?false:null;if(y!==null){S.longOk=y;ok=true}else return clarify("Want our coordinator to call you? Yes or no.");}
  else if(st==="callTime"){const c=pCall(t);if(c){S.callTime=c;ok=true}else return clarify("Morning, afternoon or evening?");}
  if(!ok&&haz.length){showOpts(S.lastOpts,S.lastMulti);maybeAuto();return}
  return next();
}

async function handle(text,auto){
  text=String(text||"").trim();if(!text)return;
  if(busy)return;
  if(!auto){autoQ=[];$$(".path").forEach(b=>b.setAttribute("aria-pressed","false"))}
  if(S.done){if(/start a new quote|start over|restart|new quote/i.test(text)){startChat()}return}
  const tok=run;busy=true;clearOpts();userMsg(text);
  try{await process(text)}catch(e){if(!(e instanceof Abort))console.warn(e)}
  finally{if(tok===run)busy=false}
  render();
}
let autoTimer=null;
function maybeAuto(){
  if(!autoQ.length)return;const tok=run;clearTimeout(autoTimer);
  autoTimer=setTimeout(function go(){if(tok!==run||!autoQ.length)return;if(busy){autoTimer=setTimeout(go,80);return}handle(autoQ.shift(),true)},isFast()?160:1000);
}
function startChat(keepAuto){
  run++;busy=false;clearTimeout(autoTimer);if(!keepAuto)autoQ=[];
  S=fresh();prevRows="";msgs.innerHTML="";clearOpts();setInputEnabled(true);render();
  const tok=run;ask("size").catch(e=>{if(!(e instanceof Abort))console.warn(e)});
  return tok;
}

/* ---------- wiring ---------- */
$("#composer").addEventListener("submit",e=>{e.preventDefault();const v=input.value;if(!v.trim()||busy||input.disabled)return;input.value="";handle(v)});
$("#personBtn").addEventListener("click",()=>{if(!S.done&&!busy)handle("Talk to a person")});
$("#reset").addEventListener("click",()=>{$$(".path").forEach(b=>b.setAttribute("aria-pressed","false"));startChat()});
$$(".path").forEach(b=>b.addEventListener("click",()=>{
  $$(".path").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));
  autoQ=PATHS[b.dataset.p].slice();startChat(true);
  // first user reply fires once the greeting has rendered
}));
// greeting finished -> maybeAuto is called inside ask(); nothing else needed.

/* menu */
const mb=$("#menuBtn"),nav=$("#nav");
mb.addEventListener("click",()=>{const o=mb.getAttribute("aria-expanded")!=="true";mb.setAttribute("aria-expanded",o);nav.classList.toggle("open",o)});
nav.addEventListener("click",e=>{if(e.target.tagName==="A"){mb.setAttribute("aria-expanded","false");nav.classList.remove("open")}});

/* FAQ accordion */
$$("#acc button").forEach((b,i,all)=>{
  b.addEventListener("click",()=>{const o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",o);document.getElementById(b.getAttribute("aria-controls")).hidden=!o});
  b.addEventListener("keydown",e=>{let j=null;if(e.key==="ArrowDown")j=(i+1)%all.length;if(e.key==="ArrowUp")j=(i-1+all.length)%all.length;if(e.key==="Home")j=0;if(e.key==="End")j=all.length-1;if(j!==null){e.preventDefault();all[j].focus()}});
});

/* calculator */
const C=id=>+document.getElementById(id).value;
function calcRun(){
  const req=C("cReq"),slow=C("cSlow")/100,lost=C("cLost")/100,job=C("cJob"),rec=C("cRec")/100;
  $("#oReq").textContent=req;$("#oSlow").textContent=Math.round(slow*100)+"%";$("#oLost").textContent=Math.round(lost*100)+"%";$("#oJob").textContent=money(job);$("#oRec").textContent=Math.round(rec*100)+"%";
  const lm=req*slow*lost,rev=lm*job,wm=lm*rec,win=rev*rec;
  $("#rLost").textContent=lm.toFixed(1);$("#rRev").textContent=money(rev);$("#rWin").textContent=money(win);
  const be=Math.ceil(1099/job);$("#rBreak").textContent=be+(be===1?" move":" moves");
  const months=win>99?Math.max(1,Math.ceil(1000/(win-99))):null;
  $("#rSum").textContent=months?`Example: winning back about ${wm.toFixed(1)} moves a month (${money(win)}) against $99/mo, so the $1,000 setup is covered in about ${months} month${months>1?"s":""}.`:"At these example numbers it doesn't pay for itself yet. Fewer slow replies means less to win back.";
}
$$("#calcForm input").forEach(i=>i.addEventListener("input",calcRun));calcRun();

startChat();
})();
