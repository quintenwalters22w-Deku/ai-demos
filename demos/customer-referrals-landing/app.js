(() => {
"use strict";
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n);
const num = n => new Intl.NumberFormat("en-US",{maximumFractionDigits:1}).format(n);
const menuBtn=document.querySelector(".menu-btn");
const menu=$("menu");
function closeMenu(focus=false){
 menu.classList.remove("open");
 menuBtn.setAttribute("aria-expanded","false");
 if(focus)menuBtn.focus();
}
menuBtn.addEventListener("click",()=>{
 const open=menuBtn.getAttribute("aria-expanded")!=="true";
 menuBtn.setAttribute("aria-expanded",String(open));
 menu.classList.toggle("open",open);
});
menu.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu();});
document.addEventListener("click",e=>{if(!e.target.closest(".header"))closeMenu();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.classList.contains("open"))closeMenu(true);});
window.matchMedia("(min-width:901px)").addEventListener("change",()=>closeMenu());

const trades={
 plumbing:{job:"water heater repair",need:"a leaking kitchen faucet"},
 hvac:{job:"heating tune-up",need:"a heating system inspection"},
 electric:{job:"light fixture installation",need:"a new outdoor outlet"},
 cleaning:{job:"house cleaning",need:"a move-out cleaning"}
};
let stage=0, branch="active", timer=null;
const reward=()=>document.querySelector('input[name="reward"]:checked').value;
function el(tag,cls,text){
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text!==undefined)n.textContent=text;
 return n;
}
function message(who,text,customer=false,link=false){
 const m=el("div","msg"+(customer?" customer":""));
 m.append(el("b","",who),document.createTextNode(text));
 if(link)m.append(el("span","demo-link","example.com/tavrennel/jordan"));
 return m;
}
function stop(){
 if(timer!==null){clearInterval(timer);timer=null;}
 $("playBtn").setAttribute("aria-pressed","false");
 $("playBtn").textContent="▶ Play full example";
}
function choice(label,fn){
 const b=el("button","",label);b.type="button";b.addEventListener("click",fn);$("choices").append(b);
}
function render(){
 const t=trades[$("trade").value];
 const credit=reward()==="credit";
 const owner="Tavrennel Home Services (example)";
 const chat=$("chat");chat.replaceChildren();
 const lead=$("leadCard");lead.hidden=true;lead.replaceChildren();
 const choices=$("choices");choices.replaceChildren();
 let label="",title="",status="Example";
 const ended=branch!=="active";
 if(branch==="stop"){
  label="Journey ended · Opt-out";title="The customer opts out. Messages stop.";status="Opted out";
  chat.append(message("Jordan (example customer)","STOP",true),message("Owner board (example)","Jordan opted out. No further referral messages will be sent, and Jordan is excluded from future invitations."));
 }else if(branch==="decline"){
  label="Journey ended · No referral";title="No pressure. No follow-up nudges.";status="Closed";
  chat.append(message("Jordan (example customer)","No one comes to mind right now, but thank you!",true),message("Owner board (example)","Invitation closed. The system won't send Jordan another reminder for this job."));
 }else{
  const thanks=credit?" Once their job is booked, I'll apply a $25 credit to your next visit.":"";
  if(stage===0){
   label="Step 1 of 4 · Completed job";title="The job is done. The invitation goes out.";
   chat.append(message(owner,"Hi Jordan, thanks for choosing us for your "+t.job+". Know someone who could use a hand?"+thanks+(credit?"":" Feel free to pass our name along.")+" Here's your personal referral link.",false,true));
   choice("Not right now",()=>setBranch("decline"));
   choice("Customer replies STOP",()=>setBranch("stop"));
  }else if(stage===1){
   label="Step 2 of 4 · Customer shares";title="Jordan shares the link with a neighbor.";
   chat.append(message("Jordan to Casey (example)","I just had Tavrennel out for a "+t.job+". They were tidy and explained everything. Here's their link if you still need help with "+t.need+".",true,true),message("System (example)","Jordan chose the recipient and shared the link. No contacts were uploaded."));
   choice("Casey opens the link",()=>next());
  }else if(stage===2){
   label="Step 3 of 4 · New lead";title="A new lead arrives with the full story.";status="New lead";
   chat.append(message("Casey (example neighbor)","Hi! Jordan sent me your link. Could someone help with "+t.need+"?",true));
   lead.hidden=false;
   lead.append(el("strong","","Owner alert · Example referral"),document.createTextNode("Casey needs "+t.need+". Referred by Jordan. Next step: call Casey to arrange a visit."));
  }else{
   label="Step 4 of 4 · Thank you";title="Casey's visit is booked. Jordan gets thanked.";status="Booked";
   chat.append(message(owner,"Thanks for sending Casey our way, Jordan. Casey's visit is now booked."+(credit?" I've noted your $25 credit for your next visit.":" We really appreciate you recommending us.")));
   lead.hidden=false;
   lead.append(el("strong","","Owner board · Example referral closed"),document.createTextNode(credit?"Booked referral recorded. Example $25 reward flagged for the owner.":"Booked referral recorded. Thank-you message completed."));
  }
 }
 $("stageLabel").textContent=label;$("stageTitle").textContent=title;$("simStatus").textContent=status;
 document.querySelectorAll(".progress li").forEach((li,i)=>{
  li.classList.toggle("done",i<stage);
  li.classList.toggle("active",i===stage&&!ended);
  if(i===stage&&!ended)li.setAttribute("aria-current","step");else li.removeAttribute("aria-current");
 });
 const finished=stage===3||ended;
 $("nextStep").textContent=finished?"Start over ↺":"Next step →";
 $("playBtn").disabled=false;
}
function resetSim(renderIt=true){stop();stage=0;branch="active";if(renderIt)render();}
function setBranch(b){
 stop();branch=b;render();$("nextStep").focus({preventScroll:true});
}
function next(manual=true){
 if(manual)stop();
 if(stage===3||branch!=="active"){resetSim();return;}
 stage++;render();
 if(stage===3)stop();
}
$("nextStep").addEventListener("click",()=>{
 const hadFocus=document.activeElement===$("nextStep");
 next();
 if(hadFocus)$("nextStep").focus({preventScroll:true});
});
$("simReset").addEventListener("click",()=>resetSim());
$("playBtn").addEventListener("click",()=>{
 if(timer!==null){stop();return;}
 if(stage===3||branch!=="active")resetSim();
 timer=setInterval(()=>next(false),2200);
 $("playBtn").setAttribute("aria-pressed","true");
 $("playBtn").textContent="Ⅱ Pause example";
});
$("trade").addEventListener("change",()=>resetSim());
document.querySelectorAll('input[name="reward"]').forEach(r=>r.addEventListener("change",()=>resetSim()));

const comparisons={
 before:{title:"A typical manual referral process",rows:[
 ["You remember to ask sometimes","Busy weeks go by and finished jobs get no follow-up."],
 ["Customers don't know who to contact","A neighbor calls the wrong number or searches for another company."],
 ["The source gets lost","A new caller says a friend recommended you, but nobody writes down the name."],
 ["Thank-yous slip through","You mean to thank your customer and forget until much later."]
 ]},
 after:{title:"The same process with referral automation",rows:[
 ["Every completed job gets an invitation","A thank-you goes out after your chosen delay, using wording you approved."],
 ["Customers share one simple link","Their friends and neighbors can request a visit directly."],
 ["Each lead names the referrer","Your alert includes the new customer's needs and who sent them."],
 ["The thank-you happens on cue","Booking or completing the referred job triggers the thank-you you approved."]
 ]}
};
function compare(key){
 $("compareTitle").textContent=comparisons[key].title;
 const ul=$("compareList");ul.replaceChildren();
 comparisons[key].rows.forEach(([h,p])=>{
  const li=el("li");const mark=el("span","mark"+(key==="after"?" good":""),key==="after"?"✓":"–");
  mark.setAttribute("aria-hidden","true");
  const d=el("div");d.append(el("strong","",h),el("p","",p));li.append(mark,d);ul.append(li);
 });
 document.querySelectorAll("[data-compare]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.compare===key)));
}
document.querySelectorAll("[data-compare]").forEach(b=>b.addEventListener("click",()=>compare(b.dataset.compare)));
compare("before");

const calcIds=["jobs","share","book","credit","ticket"];
let calcSummary="";
let announceTimer;
function calc(announce=false){
 const jobs=+$("jobs").value,share=+$("share").value,book=+$("book").value,ticket=+$("ticket").value,credit=+$("credit").value;
 const shared=jobs*share/100,booked=shared*book/100,revenue=booked*ticket,rewards=booked*credit;
 const net=revenue-rewards-99;
 $("jobsO").textContent=num(jobs);
 $("shareO").textContent=share+"%";
 $("bookO").textContent=book+"%";
 $("ticketO").textContent=money(ticket);
 $("creditO").textContent=money(credit);
 calcIds.forEach(id=>$(id).setAttribute("aria-valuetext",$(id+"O").textContent));
 $("revenue").textContent=money(revenue);
 $("rShare").textContent=num(shared);
 $("rBook").textContent=num(booked);
 $("rCredit").textContent=money(rewards);
 $("rNet").textContent=net<0?"−"+money(Math.abs(net)):money(net);
 $("barJobs").style.width=(jobs?100:0)+"%";
 $("barShare").style.width=(jobs?share:0)+"%";
 $("barBook").style.width=(jobs?share*book/100:0)+"%";
 calcSummary="I complete about "+jobs+" jobs a month, with an average job value of "+money(ticket)+". I'd like to discuss a referral system.";
 if(announce){
  clearTimeout(announceTimer);
  announceTimer=setTimeout(()=>{$("calcLive").textContent="Example monthly referral revenue "+money(revenue)+" from "+num(booked)+" booked referrals.";},350);
 }
}
$("calcForm").addEventListener("submit",e=>e.preventDefault());
$("calcForm").addEventListener("input",()=>calc(true));
$("calcReset").addEventListener("click",()=>{$("calcForm").reset();calc(true);});

document.querySelectorAll(".qa-btn").forEach(b=>b.addEventListener("click",()=>{
 const open=b.getAttribute("aria-expanded")!=="true";
 b.setAttribute("aria-expanded",String(open));
 $(b.getAttribute("aria-controls")).hidden=!open;
}));

const states="Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming".split("|");
states.forEach(s=>{const o=el("option","",s);o.value=s;$("fState").append(o);});
const form=$("demoForm");
const rules={
 Name:()=> $("fName").value.trim().length<2?"Enter your name (at least 2 characters).":"",
 Biz:()=> $("fBiz").value.trim().length<2?"Enter your business name.":"",
 Email:()=> /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($("fEmail").value.trim())?"":"Enter a valid email address.",
 Phone:()=>{
  const v=$("fPhone").value.trim();if(!v)return "";
  const d=v.replace(/\D/g,"");
  const ok=/^[+()\d\s.-]+$/.test(v)&&(d.length===10||(d.length===11&&d[0]==="1"));
  return ok?"":"Enter a valid 10-digit U.S. phone number or leave this blank.";
 },
 Trade:()=>$("fTrade").value?"":"Choose your trade.",
 State:()=>$("fState").value?"":"Choose your state or district.",
 Notes:()=>$("fNotes").value.trim().length<10?"Tell me a little about your referrals (at least 10 characters).":"",
 Ack:()=>$("fAck").checked?"":"Check this box to confirm you understand this is a demo."
};
let submitted=false;
function validate(key){
 const error=rules[key]();
 $("e"+key).textContent=error;
 $("f"+key).setAttribute("aria-invalid",String(Boolean(error)));
 return error;
}
function summary(){
 const box=$("errorSummary");box.replaceChildren();
 const errors=Object.keys(rules).filter(k=>rules[k]());
 box.hidden=!errors.length;
 if(errors.length){
  box.append(el("strong","","Please fix the following:"));
  const ul=el("ul");
  errors.forEach(k=>{
   const li=el("li"),a=el("a","",rules[k]());a.href="#f"+k;
   a.addEventListener("click",e=>{e.preventDefault();$("f"+k).focus();});
   li.append(a);ul.append(li);
  });
  box.append(ul);
 }
}
form.addEventListener("input",e=>{
 const key=Object.keys(rules).find(k=>"f"+k===e.target.id);
 if(key&&(submitted||$("f"+key).getAttribute("aria-invalid")==="true")){validate(key);if(submitted)summary();}
});
form.addEventListener("change",e=>{
 const key=Object.keys(rules).find(k=>"f"+k===e.target.id);
 if(key&&submitted){validate(key);summary();}
});
form.addEventListener("submit",e=>{
 e.preventDefault();submitted=true;
 const errors=Object.keys(rules).filter(k=>validate(k));
 summary();
 if(errors.length){$("errorSummary").focus();return;}
 $("confirmTitle").textContent="Thanks, "+$("fName").value.trim()+". Your example request is ready.";
 $("confirmDetails").textContent=$("fBiz").value.trim()+" · "+$("fTrade").value+" · "+$("fState").value;
 form.hidden=true;$("errorSummary").hidden=true;$("confirm").hidden=false;$("confirm").focus();
});
function clearForm(){
 form.reset();submitted=false;form.hidden=false;$("confirm").hidden=true;$("errorSummary").hidden=true;
 Object.keys(rules).forEach(k=>{$("e"+k).textContent="";$("f"+k).removeAttribute("aria-invalid");});
}
$("another").addEventListener("click",()=>{clearForm();$("fName").focus();});
$("useCalc").addEventListener("click",()=>{
 if(form.hidden)clearForm();
 const existing=$("fNotes").value.trim();
 if(!existing)$("fNotes").value=calcSummary;
 else if(!existing.includes(calcSummary))$("fNotes").value=(existing+"\n"+calcSummary).slice(0,1200);
 $("contact").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 $("fName").focus({preventScroll:true});
});
render();calc();
})();
