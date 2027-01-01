(() => {
"use strict";
const $ = (id) => document.getElementById(id);
const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
const options = {
  material: {name:"Forest Vein upgrade", desc:"Deep green stone with warm veining", per:28, days:2},
  waterfall:{name:"Waterfall island end", desc:"Matching stone down one side", cost:640, days:1},
  backsplash:{name:"Full-height backsplash", desc:"Matching stone behind the rear counter", cost:520, days:1},
  mitered:{name:"Thick mitered edge", desc:"A deeper profile around the island", cost:380, days:1},
  cooktop:{name:"Add a cooktop cutout", desc:"Additional polished island opening", cost:190, days:0}
};
const scenarios = [
 {title:"Material upgrade", who:"Elena V.", project:"Maple Street kitchen", area:48, changes:["material","waterfall"], path:"approve", ask:"I keep thinking about the green slab we saw. Could we switch to that and add a waterfall end to the island?", tag:"Customer approves"},
 {title:"Simplify the plan", who:"Marcus T.", project:"Harbor Lane kitchen", area:40, changes:["material","waterfall","backsplash"], path:"revise", ask:"We'd love the green stone, a waterfall end and a matching backsplash. What would that do to our budget?", tag:"Customer revises"},
 {title:"Keep the original", who:"Priya N.", project:"Cedar Court kitchen", area:36, changes:["mitered","cooktop"], path:"decline", ask:"Could you price a thicker edge and an extra cooktop cutout before we decide?", tag:"Customer declines"},
 {title:"No reply yet", who:"Jonah B.", project:"Willow Court kitchen", area:44, changes:["backsplash"], path:"silent", ask:"Please send me the cost of adding a full-height backsplash. I'll look at it when I get a chance.", tag:"Reminders, then owner"},
 {title:"Customer opts out", who:"Sofia R.", project:"Orchard Road kitchen", area:32, changes:["waterfall"], path:"stop", ask:"I'd like to consider a waterfall end for the island.", tag:"STOP respected"}
];
let s, idx=0, timer=null, auto=false, history=[], renderMsgKey="";
const sc=()=>scenarios[idx];
const first=()=>sc().who.split(" ")[0];
const costOf=(k)=>options[k].per ? options[k].per*sc().area : options[k].cost;
const added=()=>s.changes.reduce((a,k)=>a+costOf(k),0);
const baseCost=()=>sc().area*85;
const days=()=>s.changes.reduce((a,k)=>a+options[k].days,0);
const names=()=>s.changes.map(k=>options[k].name).join(", ");
const final=()=>["approved","declined","ownerHandoff","stopped"].includes(s.phase);
const editable=()=>s.phase==="draft"||s.phase==="revision";

function el(tag, cls, text){
 const e=document.createElement(tag);
 if(cls)e.className=cls;
 if(text!==undefined)e.textContent=text;
 return e;
}
function timeText(){
 const d=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
 const day=Math.floor(s.minute/1440), m=s.minute%1440;
 const h=Math.floor(m/60), min=m%60;
 return d[day%7]+(day>=7?" (week "+(Math.floor(day/7)+1)+")":"")+" "+((h%12)||12)+":"+String(min).padStart(2,"0")+" "+(h>=12?"PM":"AM");
}
function isQuiet(){const h=Math.floor((s.minute%1440)/60);return h<8||h>=20;}
function nextMorning(){const day=Math.floor(s.minute/1440),h=Math.floor((s.minute%1440)/60);return (day+(h>=20?1:0))*1440+480;}
function installDate(extra=0){
 const d=new Date(2027,0,15+extra);
 while(d.getDay()===0||d.getDay()===6)d.setDate(d.getDate()+1);
 return d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
}
function log(text,kind=""){s.events.push({time:timeText(),text,kind});}
function msg(who,text,version=null){s.messages.push({who,text,time:timeText(),version});}
function tick(n=5){s.minute+=n;}

function stopAuto(){
 auto=false;
 if(timer){clearTimeout(timer);timer=null;}
 $("autoBtn").textContent="▶ Auto-play this project";
}
function reset(){
 stopAuto();
 s={phase:"draft",changes:[...sc().changes],version:1,minute:$("late").checked?21*60+40:600,reminders:0,events:[],messages:[],recorded:false,revised:false,sentVersions:[],threshold:Number($("threshold").value)};
 log("Template complete. "+sc().who+" requested a change for "+sc().project+".");
 log("Cutting station placed on hold while the change is reviewed.");
 msg("customer",sc().ask);
 renderMsgKey="";
 render();
}

function submit(){
 if(!editable())return;
 if(!s.changes.length){
   setStatus("Select at least one change before sending.");
   return;
 }
 if(s.phase==="revision"){
   s.version++;
   s.revised=true;
   s.reminders=0;
   log("Created version "+s.version+". Earlier approval requests are now invalid.");
 }
 s.threshold=Number($("threshold").value);
 tick();
 log("Version "+s.version+" priced: "+names()+". Added "+money(added())+" and "+days()+" day"+(days()===1?"":"s")+" (example).");
 if(added()>s.threshold){
   s.phase="owner";
   log("Owner review requested: added cost exceeds "+(s.threshold===0?"the rule that every change needs review":money(s.threshold)+" (example)")+".","warn");
 }else{
   s.thresholdLabel=true;
   log("Within the shop's pre-approved pricing rules. No owner review needed.");
   queueDelivery();
 }
}
function queueDelivery(){
 if(isQuiet()){
   s.phase="held";
   log("Quiet hours: customer message held until 8:00 AM.","warn");
 }else deliver();
}
function deliver(){
 s.phase="customer";
 s.sentVersions.push(s.version);
 msg("shop","Hi "+first()+", here's change order v"+s.version+" for "+sc().project+": "+names()+". Added cost: "+money(added())+". New example total: "+money(baseCost()+added())+". Example install date: "+installDate(days())+". Reply APPROVE, REVISE or DECLINE. Reply STOP to opt out.",s.version);
 log("Approval request for version "+s.version+" sent (simulated).");
}
function finish(phase){
 s.phase=phase;
 if(phase==="approved"){
   log("Version "+s.version+" approved. Cutting station released with the updated order; example install "+installDate(days())+".","good");
   msg("shop","You're all set, "+first()+". We've recorded your approval of v"+s.version+". Your example install date is "+installDate(days())+".");
 }else if(phase==="declined"){
   log("Change declined. Original approved order released at "+money(baseCost())+" (example).","good");
   msg("shop","No problem, "+first()+". We'll keep your original Cloud Ivory order at "+money(baseCost())+" (example), with installation on "+installDate(0)+".");
 }
 if(!s.recorded){
   s.recorded=true;
   history.unshift({project:sc().project,phase,added:phase==="approved"?added():0,version:s.version});
 }
}
function customerReply(kind,typed){
 if(s.phase==="stopped"||final())return;
 if(kind==="stop"){
   // Opt-out is accepted during any active stage, including queued messages.
   tick(1);
   msg("customer",typed||"STOP");
   log("Customer opted out. All queued customer messages and reminders canceled.","warn");
   finish("stopped");
   log("Owner notified internally. Cutting station remains on hold.");
   return;
 }
 if(s.phase!=="customer"){
   setStatus("Wait until the customer has received the current change order.");
   return false;
 }
 tick(10);
 if(kind==="approve"){
   msg("customer",typed||"APPROVE v"+s.version);
   finish("approved");
 }else if(kind==="decline"){
   msg("customer",typed||"DECLINE. Please keep the original order.");
   finish("declined");
 }else if(kind==="revise"){
   msg("customer",typed||"REVISE. Could we take something out to lower the cost?");
   s.phase="revision";
   s.before=JSON.stringify([...s.changes].sort());
   log("Revision requested for version "+s.version+". Previous approval request invalidated; job remains on hold.");
 }
 return true;
}
function defaultReduction(){
 const before=JSON.parse(s.before||"[]");
 // Remove the most expensive change; if only one remains, use a cheaper alternative.
 const sorted=[...before].sort((a,b)=>costOf(b)-costOf(a));
 if(sorted.length>1)return before.filter(k=>k!==sorted[0]);
 const current=sorted[0];
 const cheaper=Object.keys(options).filter(k=>costOf(k)<costOf(current)).sort((a,b)=>costOf(b)-costOf(a));
 return cheaper.length?[cheaper[0]]:["cooktop"];
}
function unchangedRevision(){
 return s.phase==="revision" && JSON.stringify([...s.changes].sort())===s.before;
}
function noReply(){
 if(s.phase!=="customer")return;
 s.minute=(Math.floor(s.minute/1440)+1)*1440+10*60;
 if(s.reminders<2){
   s.reminders++;
   msg("shop","Reminder "+s.reminders+" of 2: Hi "+first()+", please review change order v"+s.version+" ("+money(baseCost()+added())+" example total). We're holding fabrication until we hear from you. Reply APPROVE, REVISE or DECLINE. Reply STOP to opt out.",s.version);
   log("No reply after one day. Reminder "+s.reminders+" of 2 sent at 10:00 AM (simulated).");
 }else{
   log("No reply after two reminders. Automated reminders stopped.","warn");
   finish("ownerHandoff");
   log("Owner assigned a follow-up task. Cutting station remains on hold.","warn");
 }
}
function act(action,typed){
 let result=true;
 switch(action){
 case "submit":
   if(unchangedRevision()){setStatus("Change at least one option to create a revised version, or use the suggested reduction.");return false;}
   if(!s.changes.length){setStatus("Select at least one change before sending.");return false;}
   submit();break;
 case "ownerYes":
   if(s.phase!=="owner")return false;
   tick();log("Owner approved version "+s.version+" for customer review.");queueDelivery();break;
 case "ownerBack":
   if(s.phase!=="owner")return false;
   tick();log("Owner returned version "+s.version+" for editing.");
   s.phase="revision";s.before=JSON.stringify([...s.changes].sort());break;
 case "morning":
   if(s.phase!=="held")return false;
   s.minute=nextMorning();log("Quiet hours ended. Queued message released.");deliver();break;
 case "approve":case "decline":case "revise":case "stop":
   result=customerReply(action,typed);break;
 case "reduce":
   if(s.phase!=="revision")return false;
   s.changes=defaultReduction();
   if(unchangedRevision()){
     tick(1);msg("customer","Please remove this last change and keep the original order.");
     finish("declined");break;
   }
   tick(1);msg("customer","Please use this instead: "+names()+".");
   submit();break;
 case "original":
   if(s.phase!=="revision")return false;
   tick(1);msg("customer","Let's stay with the original order.");finish("declined");break;
 case "noreply":noReply();break;
 case "stale":
   if(s.phase!=="customer"||s.sentVersions.length<2)return false;
   tick(1);
   const old=s.sentVersions[s.sentVersions.length-2];
   msg("customer","APPROVE v"+old);
   log("Late approval for version "+old+" ignored. Version "+s.version+" still requires a decision.","warn");
   break;
 case "reset":reset();return true;
 default:return false;
 }
 render();
 return result;
}

function autoAction(){
 switch(s.phase){
 case "draft":return "submit";
 case "owner":return "ownerYes";
 case "held":return "morning";
 case "revision":{
   if(!unchangedRevision()&&s.changes.length)return "submit";
   return "reduce";
 }
 case "customer":{
   const p=sc().path;
   if(p==="silent")return "noreply";
   if(p==="revise")return s.revised?"approve":"revise";
   if(p==="stop")return "stop";
   return p;
 }
 default:return null;
 }
}
function schedule(){
 if(!auto)return;
 if(final()){stopAuto();renderControls();return;}
 timer=setTimeout(()=>{
   timer=null;
   if(!auto)return;
   const a=autoAction();
   if(!a||act(a)===false){stopAuto();render();return;}
   schedule();
 },$("fast").checked?300:1300);
}
function setStatus(t){$("status").textContent=t;}

function preview(){
 const has=k=>{
   if(s.phase==="declined")return false;
   return s.changes.includes(k);
 };
 const fill=has("material")?"url(#newStone)":"url(#baseStone)";
 const side=has("material")?"#10372e":"#bfb29b";
 $("backsplash").innerHTML=has("backsplash")?'<path d="M55 100 L55 48 H545 V100Z" fill="'+fill+'" stroke="'+side+'"/>':'<g fill="#e2d9c9" stroke="#d0c5b1"><path d="M55 48H545V100H55Z"/><path d="M55 74H545 M110 48V100 M170 48V100 M230 48V100 M290 48V100 M350 48V100 M410 48V100 M470 48V100 M530 48V100" fill="none"/></g>';
 $("rear").innerHTML='<path d="M55 98H545L560 113H40Z" fill="'+fill+'"/><rect x="40" y="113" width="520" height="7" fill="'+side+'"/><rect x="55" y="120" width="490" height="42" fill="#b88b65"/><path d="M175 120V162 M295 120V162 M415 120V162" stroke="#966c4e"/><ellipse cx="449" cy="105" rx="26" ry="5" fill="#55574f"/>';
 const thick=has("mitered")?22:9;
 $("island").innerHTML='<ellipse cx="300" cy="222" rx="180" ry="8" fill="#ddd3c2"/>' +
 '<path d="M151 '+(163+thick)+'H424V220H151Z" fill="#a87550"/><path d="M240 '+(163+thick)+'V220 M330 '+(163+thick)+'V220" stroke="#875b3e"/>' +
 '<path d="M424 '+(163+thick)+'L467 '+(143+thick)+'V199L424 220Z" fill="#875b3e"/>' +
 (has("waterfall")?'<path d="M424 '+(163+thick)+'L467 '+(126+thick)+'V199L424 220Z" fill="'+fill+'" stroke="'+side+'"/>':'') +
 '<path d="M171 126H467L424 163H138Z" fill="'+fill+'" stroke="'+side+'" stroke-width="1"/>' +
 '<path d="M138 163H424V'+(163+thick)+'H138Z" fill="'+side+'"/>' +
 '<path d="M424 163L467 126V'+(126+thick)+'L424 '+(163+thick)+'Z" fill="'+side+'"/>' +
 (has("cooktop")?'<path d="M265 134H340L330 153H247Z" fill="#292e2b"/><ellipse cx="283" cy="143" rx="11" ry="4" fill="none" stroke="#aaa"/><ellipse cx="315" cy="143" rx="9" ry="4" fill="none" stroke="#aaa"/>':'');
 $("svgLabel").textContent=s.phase==="approved"?"Approved change":s.phase==="declined"?"Original order":"Proposed change";
 $("svgDesc").textContent=s.phase==="declined"?"Original Cloud Ivory kitchen island, example.":"Example kitchen: "+(names()||"no changes selected")+".";
}

function button(action,label,primary=false,disabled=false){
 const b=el("button","btn sm "+(primary?"primary":"ghost"),label);
 b.type="button";b.dataset.action=action;b.disabled=disabled;
 b.addEventListener("click",()=>{stopAuto();act(action);restoreFocus(action);});
 return b;
}
function restoreFocus(action){
 const same=$("actionButtons").querySelector('[data-action="'+action+'"]:not(:disabled)');
 const target=same||$("actionButtons").querySelector("button:not(:disabled)");
 if(target)target.focus({preventScroll:true});
}
function renderControls(){
 $("autoBtn").disabled=final();
 $("stepBtn").disabled=final();
 $("autoBtn").textContent=auto?"Ⅱ Pause auto-play":"▶ Auto-play this project";
}
function render(){
 const active=document.activeElement;
 const activeOption=active&&active.dataset?active.dataset.option:null;
 const c=sc();
 $("projectTitle").textContent=c.project;
 $("request").textContent="Example customer request: “"+c.ask+"”";
 $("customerTitle").textContent=c.who;
 $("version").textContent=(s.phase==="draft"?"Draft v":"Version ")+s.version+(s.phase==="revision"?" · revising":"");
 $("clock").textContent=timeText();
 document.querySelectorAll(".scenario").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===idx)));

 const list=$("optionList");list.replaceChildren();
 for(const [k,o] of Object.entries(options)){
   const label=el("label","option"+(s.changes.includes(k)?" selected":""));
   const input=el("input");input.type="checkbox";input.checked=s.changes.includes(k);input.disabled=!editable();input.dataset.option=k;
   input.addEventListener("change",()=>{
     stopAuto();
     if(input.checked)s.changes.push(k);else s.changes=s.changes.filter(x=>x!==k);
     render();
     const again=document.querySelector('[data-option="'+k+'"]');if(again)again.focus({preventScroll:true});
   });
   const txt=el("span","option-text");txt.append(el("b",null,o.name),el("small",null,o.desc));
   label.append(input,txt,el("span","option-price","+"+money(costOf(k))));
   list.append(label);
 }
 $("optionHint").textContent=s.phase==="revision"?"Edit the changes, then send a new version. The previous version can no longer be approved.":editable()?"Select or clear changes to update the preview and price.":"Options are locked while this version is reviewed or after a decision. Reset to try a different combination.";
 $("threshold").disabled=s.phase!=="draft";
 $("late").disabled=s.phase!=="draft";

 const rows=$("priceRows");rows.replaceChildren();
 function row(a,b,cls){const tr=el("tr",cls);const th=el("th",null,a);th.scope="row";tr.append(th,el("td",null,b));rows.append(tr);}
 row("Original Cloud Ivory · "+c.area+" sq ft @ $85",money(baseCost()));
 for(const k of s.changes){
   if(s.phase==="declined")row(options[k].name+" (declined)","$0","struck");
   else row(options[k].name,"+"+money(costOf(k)));
 }
 row("Installation date (example)",installDate(s.phase==="declined"?0:days()));
 $("total").textContent=money(baseCost()+(s.phase==="declined"?0:added()));

 const labels={draft:"Draft",owner:"Owner review",held:"Queued until morning",customer:"Awaiting customer",revision:"Revision requested",approved:"Approved",declined:"Original kept",ownerHandoff:"Owner follow-up",stopped:"Opted out"};
 const copy={
 draft:["Review and send", "The suggested project is already filled in. Adjust any options or shop rules, then prepare the change order."],
 owner:["Owner approval needed","The added cost is "+money(added())+" (example), above your review setting. Nothing has been sent to the customer for this version."],
 held:["Waiting for quiet hours to end","It's "+timeText()+". The approved request will wait until 8:00 AM before the customer receives a text."],
 customer:["Respond as the customer","Choose a reply or simulate a day without a response. Reminders used for this version: "+s.reminders+" of 2."],
 revision:["Prepare a revised order","Choose different options in the shop worksheet and send a new version, or use the suggested lower-cost revision."],
 approved:["Change approved","The customer approved version "+s.version+". The shop has the updated price, scope and installation date."],
 declined:["Original order restored","The customer kept the original design. No added charges or extra installation days apply."],
 ownerHandoff:["The owner takes it from here","Two reminders went unanswered. The automation stopped messaging the customer and created an internal owner task."],
 stopped:["All automated texts stopped","The customer's opt-out was recorded. No further automated messages will be sent, and the owner has an internal note."]
 };
 $("stateBadge").textContent=labels[s.phase];
 $("stateBadge").dataset.state=s.phase;
 $("actionTitle").textContent=copy[s.phase][0];
 $("actionText").textContent=copy[s.phase][1];
 setStatus(c.project+" (example): "+labels[s.phase]+".");

 const box=$("actionButtons");box.replaceChildren();
 const add=(a,l,p=false,d=false)=>box.append(button(a,l,p,d));
 if(s.phase==="draft")add("submit","Prepare and send change order",true,!s.changes.length);
 if(s.phase==="owner"){add("ownerYes","Approve as owner",true);add("ownerBack","Return for editing");}
 if(s.phase==="held")add("morning","Advance to 8:00 AM",true);
 if(s.phase==="customer"){
   add("approve","Approve v"+s.version,true);
   add("revise","Request revision");add("decline","Keep original");
   add("noreply",s.reminders<2?"Skip a day: no reply":"Skip a day: escalate to owner");
   if(s.sentVersions.length>1)add("stale","Simulate approval of old version");
 }
 if(s.phase==="revision"){
   add("submit","Send edited version",true,unchangedRevision()||!s.changes.length);
   add("reduce","Send suggested reduction");add("original","Keep original");
 }
 if(!final()&&s.phase!=="draft")add("stop","Customer replies STOP");
 if(final())add("reset","Run this project again",true);

 const released=s.phase==="approved"||s.phase==="declined";
 $("cutting").classList.toggle("released",released);
 $("cutTitle").textContent=released?"Released to cutting":"On hold — do not cut";
 $("cutText").textContent=s.phase==="approved"?"Approved version "+s.version+": "+names()+". Install "+installDate(days())+" (example).":s.phase==="declined"?"Original Cloud Ivory order. Install "+installDate(0)+" (example).":"Fabrication starts only after an explicit customer decision.";
 $("cutting").querySelector(".cut-icon").textContent=released?"✓":"Ⅱ";

 const p=s.phase==="draft"?0:["owner","held"].includes(s.phase)?1:final()?3:2;
 document.querySelectorAll("#progress li").forEach((li,i)=>{
   li.classList.toggle("done",i<p||final());
   li.classList.toggle("current",i===p&&!final());
   if(i===p&&!final())li.setAttribute("aria-current","step");else li.removeAttribute("aria-current");
 });

 const key=JSON.stringify([idx,s.messages,s.version,s.phase]);
 if(key!==renderMsgKey){
   const m=$("messages");m.replaceChildren();
   for(const item of s.messages){
     const b=el("div","msg "+item.who);
     b.append(el("small",null,(item.who==="shop"?"Brivvolet Stoneworks":c.who)+" · "+item.time));
     b.append(el("p",null,item.text));
     if(item.version&&(s.phase==="revision"||item.version<s.version||s.sentVersions.some(v=>v>item.version)))b.append(el("small","old","Superseded request"));
     m.append(b);
   }
   m.scrollTop=m.scrollHeight;
   renderMsgKey=key;
 }
 const canStop=!final()&&s.phase!=="draft";
 $("replyInput").disabled=!canStop;
 $("replyForm").querySelector("button").disabled=!canStop;

 const tl=$("timeline");tl.replaceChildren();
 for(const e of s.events){const li=el("li",e.kind);li.append(el("time",null,e.time),el("span",null,e.text));tl.append(li);}
 $("downloadBtn").disabled=!final();
 renderHistory();preview();renderControls();
}
function renderHistory(){
 $("kApproved").textContent=history.filter(h=>h.phase==="approved").length;
 $("kAdded").textContent=money(history.reduce((a,h)=>a+h.added,0));
 $("kOriginal").textContent=history.filter(h=>h.phase==="declined").length;
 $("kHeld").textContent=history.filter(h=>["stopped","ownerHandoff"].includes(h.phase)).length;
 const ul=$("history");ul.replaceChildren();
 if(!history.length){ul.append(el("li","muted","Finish a project to add its example result here."));return;}
 const labels={approved:"Change approved",declined:"Original kept",stopped:"Opted out",ownerHandoff:"Owner follow-up"};
 history.slice(0,6).forEach(h=>{const li=el("li");li.append(el("b",null,h.project),el("span",null,labels[h.phase]));ul.append(li);});
}

scenarios.forEach((c,i)=>{
 const b=el("button","scenario");b.type="button";
 b.append(el("small",null,"0"+(i+1)+" / "+c.who),el("b",null,c.title),el("span",null,c.tag));
 b.addEventListener("click",()=>{idx=i;reset();});
 $("scenarios").append(b);
});
$("resetBtn").addEventListener("click",reset);
$("late").addEventListener("change",reset);
$("threshold").addEventListener("change",()=>{if(s.phase==="draft")s.threshold=Number($("threshold").value);});
$("stepBtn").addEventListener("click",()=>{stopAuto();const a=autoAction();if(a&&act(a)===false)render();else renderControls();});
$("autoBtn").addEventListener("click",()=>{
 if(auto){stopAuto();renderControls();return;}
 if(final())return;
 auto=true;renderControls();
 // Run the first step immediately so the visitor sees a response.
 const a=autoAction();if(a&&act(a)===false){stopAuto();render();return;}
 schedule();
});
$("replyForm").addEventListener("submit",e=>{
 e.preventDefault();
 const input=$("replyInput"),raw=input.value.trim();
 const cmd=raw.toUpperCase();
 let kind=({APPROVE:"approve",YES:"approve",REVISE:"revise",DECLINE:"decline",NO:"decline",STOP:"stop"})[cmd];
 const versionMatch=cmd.match(/^APPROVE\s+V?(\d+)$/);
 if(versionMatch){
   stopAuto();
   const v=Number(versionMatch[1]);
   if(s.phase==="customer"&&v!==s.version){
     tick(1);msg("customer",raw);log("Approval for version "+v+" ignored. Only version "+s.version+" is current.","warn");input.value="";render();input.focus();return;
   }
   if(v===s.version)kind="approve";
 }
 if(!kind){setStatus("Use APPROVE, REVISE, DECLINE or STOP for this simulated reply.");$("replyHelp").textContent="Please enter APPROVE, REVISE, DECLINE or STOP.";input.setAttribute("aria-invalid","true");return;}
 stopAuto();input.removeAttribute("aria-invalid");
 if(s.phase!=="customer"&&kind!=="stop"){
   $("replyHelp").textContent="The current change order hasn't been delivered yet. You can still reply STOP.";return;
 }
 $("replyHelp").textContent="Simulated reply. Use APPROVE, REVISE, DECLINE or STOP.";
 input.value="";act(kind,raw);
 if(!input.disabled)input.focus({preventScroll:true});else $("actionButtons").querySelector("button")?.focus({preventScroll:true});
});
$("clearBtn").addEventListener("click",()=>{history=[];renderHistory();});
$("downloadBtn").addEventListener("click",()=>{
 if(!final())return;
 const text=["DEMO RECORD — fictional example business","Brivvolet Stoneworks",sc().project+" — "+sc().who,"Outcome: "+$("stateBadge").textContent,"Requested changes: "+(names()||"None"),"Final example total: "+$("total").textContent,"",...s.events.map(e=>e.time+" — "+e.text),"","This is a demo, not a client result."].join("\n");
 const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
 const a=el("a");a.href=url;a.download="example-countertop-change-order.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});

const menu=$("menuBtn"),nav=$("nav");
function closeMenu(){menu.setAttribute("aria-expanded","false");nav.classList.remove("open");}
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open);});
nav.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){closeMenu();menu.focus();}});
document.addEventListener("click",e=>{if(!e.target.closest(".site-head"))closeMenu();});
window.matchMedia("(min-width: 961px)").addEventListener("change",e=>{if(e.matches)closeMenu();});

function calc(){
 const jobs=+$("cJobs").value,manual=+$("cManual").value,automated=+$("cAuto").value,rate=+$("cRate").value;
 $("oJobs").textContent=jobs;$("oManual").textContent=manual+" min";$("oAuto").textContent=automated+" min";$("oRate").textContent=money(rate);
 const saved=Math.max(0,jobs*(manual-automated)/60);
 $("rHours").textContent=saved.toFixed(1);
 $("rManual").textContent=(jobs*manual/60).toFixed(1)+" h";
 $("rAuto").textContent=(jobs*automated/60).toFixed(1)+" h";
 $("rValue").textContent=money(saved*rate);
 return {jobs,manual,automated,rate,saved};
}
["cJobs","cManual","cAuto","cRate"].forEach(id=>$(id).addEventListener("input",calc));
$("calcCta").addEventListener("click",()=>{
 const v=calc();
 $("fMsg").value="Example calculation: "+v.jobs+" change requests per month, "+v.manual+" minutes each manually and "+v.automated+" minutes with automation. Estimated time freed up: "+v.saved.toFixed(1)+" hours per month.";
});

const fields=[
 ["fName","eName",v=>v.length>=2?"":"Enter your name (at least 2 characters)."],
 ["fBiz","eBiz",v=>v.length>=2?"":"Enter your business name (at least 2 characters)."],
 ["fPhone","ePhone",v=>{const d=v.replace(/\D/g,"");return /^[\d\s()+.\-]+$/.test(v)&&(d.length===10||(d.length===11&&d[0]==="1"))?"":"Enter a valid 10-digit US phone number."} ]
];
function validate(){
 let firstBad=null;
 for(const [id,err,fn] of fields){
   const input=$(id),message=fn(input.value.trim());
   $(err).textContent=message;input.setAttribute("aria-invalid",String(!!message));
   if(message&&!firstBad)firstBad=input;
 }
 return firstBad;
}
$("demoForm").addEventListener("submit",e=>{
 e.preventDefault();$("confirm").hidden=true;
 const bad=validate();
 if(bad){bad.focus();return;}
 $("confirm").hidden=false;
});
$("demoForm").addEventListener("input",e=>{
 $("confirm").hidden=true;
 const f=fields.find(x=>x[0]===e.target.id);
 if(f&&e.target.getAttribute("aria-invalid")==="true"){
   const message=f[2](e.target.value.trim());$(f[1]).textContent=message;e.target.setAttribute("aria-invalid",String(!!message));
 }
});

reset();calc();
})();
