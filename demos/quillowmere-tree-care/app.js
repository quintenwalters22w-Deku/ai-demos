(function () {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const names = {trim:"Trimming & pruning", remove:"Tree removal", stump:"Stump grinding", storm:"Storm cleanup", health:"Plant health care"};
  const money = n => "$" + Math.round(n).toLocaleString("en-US");
  const validService = s => Object.prototype.hasOwnProperty.call(names,s);
  function el(tag, cls, text) {
    const e=document.createElement(tag);
    if(cls) e.className=cls;
    if(text!==undefined) e.textContent=text;
    return e;
  }
  function press(buttons, active) { buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===active))); }

  const menu=$(".menu"), nav=$("#site-nav");
  function setMenu(open) {
    nav.classList.toggle("is-open",open);
    menu.setAttribute("aria-expanded",String(open));
    $("[data-menu-label]",menu).textContent=open?"Close":"Menu";
  }
  menu.addEventListener("click",()=>setMenu(menu.getAttribute("aria-expanded")!=="true"));
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && menu.getAttribute("aria-expanded")==="true"){setMenu(false);menu.focus();}
  });
  document.addEventListener("click",e=>{if(!e.target.closest(".site-header"))setMenu(false);});
  $$("a",nav).forEach(a=>a.addEventListener("click",()=>setMenu(false)));
  window.matchMedia("(min-width: 961px)").addEventListener("change",()=>setMenu(false));

  const filterState={};
  $$("[data-filter-group]").forEach(group=>{
    const key=group.dataset.filterGroup;
    const buttons=$$("[data-filter]",group);
    const items=$$('[data-filter-list="'+key+'"] .filter-item');
    const search=$('[data-search="'+key+'"]');
    let active="all";
    function apply(){
      const q=search?search.value.trim().toLowerCase():"";
      let shown=0;
      items.forEach(item=>{
        let ok=active==="all" || item.dataset.cats.split(" ").includes(active);
        if(q && !item.textContent.toLowerCase().includes(q))ok=false;
        if(key==="reviews"){
          const rating=$("#review-rating").value;
          if(rating!=="all" && item.dataset.rating!==rating)ok=false;
        }
        item.hidden=!ok;
        if(ok)shown++;
      });
      const noun={services:["service","services"],faq:["question","questions"],reviews:["example review","example reviews"]}[key];
      $("#"+key+"-count").textContent="Showing "+shown+" of "+items.length+" "+(items.length===1?noun[0]:noun[1]);
      $('[data-empty="'+key+'"]').hidden=shown!==0;
    }
    buttons.forEach(b=>b.addEventListener("click",()=>{active=b.dataset.filter;press(buttons,b);apply();}));
    if(search)search.addEventListener("input",apply);
    if(key==="reviews")$("#review-rating").addEventListener("change",apply);
    filterState[key]=()=>{active="all";press(buttons,buttons[0]);if(search)search.value="";if(key==="reviews")$("#review-rating").value="all";apply();};
    apply();
  });
  if($("#reset-reviews"))$("#reset-reviews").addEventListener("click",()=>filterState.reviews());

  // Gallery
  if($("#compare")){
    const range=$("#compare-range");
    function compare(v){
      range.value=String(v);
      const n=Number(range.value);
      $("#after-layer").style.clipPath="inset(0 0 0 "+n+"%)";
      $(".compare-divider").style.left=n+"%";
      range.setAttribute("aria-valuetext",n+"% before, "+(100-n)+"% after");
    }
    range.addEventListener("input",()=>compare(range.value));
    $$("[data-compare]").forEach(b=>b.addEventListener("click",()=>compare(b.dataset.compare)));
    const captions={
      trim:["Example: clearing an overgrown canopy away from a house.","trim"],
      removal:["Example: replacing a dead tree with a young shade tree.","remove"],
      stump:["Example: grinding an old stump and planting a small flower bed.","stump"]
    };
    $$("[data-gallery]").forEach(b=>b.addEventListener("click",()=>{
      const k=b.dataset.gallery;
      press($$("[data-gallery]"),b);
      ["before","after"].forEach(state=>{
        $("#"+state+"-layer").replaceChildren($("#scene-"+k+"-"+state).content.cloneNode(true));
      });
      $("#gallery-caption").textContent=captions[k][0];
      $("#gallery-link").href="estimator.html?service="+captions[k][1];
      compare(50);
    }));
    compare(50);
  }

  // Symptom guide and seasons
  const symptoms={
    roof:["trim","Selective pruning can create clearance while keeping the tree's natural shape. A good arborist will avoid stripping the top of a healthy tree."],
    lean:["health","A new lean or a cracked trunk deserves a prompt inspection. Keep clear of the area and have an arborist assess whether the tree can be saved or needs to be removed."],
    leaves:["health","Discolored or thinning leaves can come from watering problems, compacted soil, pests, or disease. Start with a plant health assessment before deciding on pruning."],
    stump:["stump","Grinding removes the stump below the surface, making the area easier to mow or replant. Mention any irrigation lines or nearby fences."],
    fallen:["storm","Stay away from hanging branches and anything near power lines. Once the area is safe, a cleanup crew can clear limbs and restore access to paths and driveways."]
  };
  $$("[data-symptom]").forEach(b=>b.addEventListener("click",()=>{
    press($$("[data-symptom]"),b);
    const s=symptoms[b.dataset.symptom];
    $("#symptom-title").textContent=names[s[0]];
    $("#symptom-text").textContent=s[1];
    $("#symptom-link").href="estimator.html?service="+s[0];
  }));
  const seasons={
    spring:[["Look for winter damage","Check from the ground for broken or hanging branches left by winter weather."],["Watch the new growth","Notice uneven leafing, spots, or signs of insects as trees begin growing."],["Refresh the root zone","Add a modest layer of mulch, keeping it several inches away from the trunk."]],
    summer:[["Monitor water needs","Check soil moisture during dry spells, especially around recently planted trees."],["Clear summer growth","Look for branches reaching toward roofs, paths, and driveways."],["Note signs of stress","Early leaf drop or scorching can point to heat, drought, or root problems."]],
    fall:[["Plan a pre-winter check","Identify dead limbs and weak unions before wind, snow, or ice adds stress."],["Care for young trees","Adjust watering as temperatures change, based on local rainfall and soil."],["Clear around the base","Keep gutters and drainage areas free of accumulated leaves and fallen twigs."]],
    winter:[["Inspect bare branches","On deciduous trees, leafless branches make structural issues easier to see."],["Choose pruning time by species","Dormant-season pruning suits many trees, but timing varies by species and climate."],["Plan spring planting","Choose planting locations with mature height, sunlight, and utility lines in mind."]]
  };
  function renderSeason(k){
    const panel=$("#season-panel");
    panel.replaceChildren(...seasons[k].map((s,i)=>{
      const a=el("article");a.append(el("span","season-number","0"+(i+1)),el("h3","",s[0]),el("p","",s[1]));return a;
    }));
  }
  if($("#season-panel")){
    renderSeason("spring");
    $$("[data-season]").forEach(b=>b.addEventListener("click",()=>{press($$("[data-season]"),b);renderSeason(b.dataset.season);}));
  }

  // Transfer data through URL fallback and session storage.
  function transfer(data){
    const q=new URLSearchParams();
    q.set("from",data.type);
    if(data.type==="crew"){q.set("crew",String(data.crew));}
    else{
      q.set("jobs",JSON.stringify(data.jobs));
    }
    return "contact.html?"+q.toString()+"#booking";
  }

  // Estimator
  const rates={
    trim:[180,350,620,950],remove:[450,900,1650,2600],stump:[120,200,320,450],
    storm:[300,650,1100,1700],health:[110,175,260,360]
  };
  const sizes={small:"small",medium:"medium",large:"large",xlarge:"very large"};
  const access={easy:[1,"easy access"],moderate:[1.15,"moderate access"],tight:[1.35,"tight access"]};
  const debris={haul:[75,"haul away debris"],mulch:[40,"keep some wood chips"],leave:[0,"leave debris on site"]};
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  function validJob(j){
    return j && validService(j.service) && own(sizes,j.size) && own(access,j.access) && own(debris,j.debris) &&
      Number.isInteger(j.quantity) && j.quantity>=1 && j.quantity<=10;
  }
  function describe(j){
    return names[j.service]+": "+j.quantity+" × "+sizes[j.size]+" "+(j.service==="stump"?(j.quantity===1?"stump":"stumps"):(j.quantity===1?"tree":"trees"))+
      "; "+access[j.access][1]+"; "+debris[j.debris][1]+(j.grind?"; include stump grinding":"")+(j.power?"; near power lines — utility assessment needed":"");
  }
  function jobCosts(j){
    const i=Object.keys(sizes).indexOf(j.size);
    const base=rates[j.service][i]*j.quantity;
    return {base:base,access:base*(access[j.access][0]-1),cleanup:debris[j.debris][0]*j.quantity,
      grind:j.grind?[100,160,230,300][i]*j.quantity:0,hours:[1.5,3,5,7][i]*j.quantity*access[j.access][0]};
  }
  function summarize(jobs){
    const t={base:0,access:0,cleanup:0,grind:0,hours:0};
    jobs.forEach(j=>{const c=jobCosts(j);Object.keys(t).forEach(k=>t[k]+=c[k]);});
    const total=t.base+t.access+t.cleanup+t.grind;
    t.range=money(Math.floor(total*.85/5)*5)+"–"+money(Math.ceil(total*1.15/5)*5);
    return t;
  }

  const ef=$("#estimate-form");
  if(ef){
    let saved=[];
    const initial=params.get("service");
    if(validService(initial))$('input[name="service"][value="'+initial+'"]').checked=true;
    function current(){
      const service=$('input[name="service"]:checked',ef).value;
      return {service:service,size:$("#size").value,quantity:Number($("#quantity").value),
        access:$("#access").value,debris:$('input[name="debris"]:checked',ef).value,
        grind:service==="remove" && $("#add-stump").checked,power:$("#power").checked};
    }
    function update(){
      const j=current();
      const removable=j.service==="remove";
      $("#add-stump").disabled=!removable;
      if(!removable)$("#add-stump").checked=false;
      $("#stump-help").textContent=removable?"Example: additional $100 to $300 per tree, depending on size":"Available as an add-on when tree removal is selected.";
      $("#power-warning").hidden=!$("#power").checked;
      const ok=validJob(j);
      $("#quantity-error").textContent=ok?"":"Enter a whole number from 1 to 10.";
      $("#quantity").setAttribute("aria-invalid",String(!ok));
      const carry=$("#carry-estimate");
      $("#add-job").disabled=!ok || saved.length>=5;
      $("#saved-panel").hidden=saved.length===0;
      $("#saved-jobs").replaceChildren(...saved.map((s,i)=>{
        const li=el("li");
        const b=el("button","text-button","Remove");
        b.type="button";b.setAttribute("aria-label","Remove saved job "+(i+1));
        b.addEventListener("click",()=>{saved.splice(i,1);$("#estimate-status").textContent="Saved job removed.";update();});
        li.append(el("span","",describe(s)),b);return li;
      }));
      if(!ok){
        $("#estimate-range").textContent="—";$("#estimate-time").textContent="Correct the number of trees to continue.";
        $("#breakdown").replaceChildren();carry.href="#";carry.setAttribute("aria-disabled","true");return;
      }
      const jobs=saved.concat([j]),t=summarize(jobs);
      $("#estimate-range").textContent=t.range;
      const h=Math.round(t.hours*2)/2;
      $("#estimate-time").textContent=jobs.length+" "+(jobs.length===1?"job":"jobs")+" · approximately "+h+" crew "+(h===1?"hour":"hours")+" (example)";
      const lines=[["Tree work",t.base],["Access adjustment",t.access],["Cleanup",t.cleanup]];
      if(t.grind)lines.push(["Added stump grinding",t.grind]);
      $("#breakdown").replaceChildren(...lines.map(l=>{const li=el("li");li.append(el("span","",l[0]),el("strong","",money(l[1])));return li;}));
      carry.removeAttribute("aria-disabled");
      carry.href=transfer({type:"estimate",jobs:jobs.map(x=>Object.assign({},x))});
    }
    ef.addEventListener("input",update);
    ef.addEventListener("change",update);
    ef.addEventListener("submit",e=>e.preventDefault());
    $("#add-job").addEventListener("click",()=>{
      const j=current();
      if(!validJob(j)||saved.length>=5)return;
      saved.push(j);
      $("#quantity").value="1";$("#size").value="medium";$("#access").value="easy";
      $('input[name="debris"][value="haul"]').checked=true;
      $("#add-stump").checked=false;$("#power").checked=false;
      update();
      $("#estimate-status").textContent=saved.length>=5?"Five jobs saved. This estimate includes those jobs plus your current job.":"Job saved. A new current job has been added to the total.";
    });
    $("#reset-estimate").addEventListener("click",()=>{
      saved=[];ef.reset();
      $('input[name="service"][value="trim"]').checked=true;
      update();$("#estimate-status").textContent="Estimate reset.";
      // Re-write the current estimate only when the user continues.
    });
    $("#carry-estimate").addEventListener("click",e=>{
      if(!validJob(current())){e.preventDefault();$("#quantity").focus();}
    });
    update();
  }

  // Storm board
  const crews=[
    {name:"Crew Alder",region:"Northeast",caps:["Limb cleanup","Narrow access"],available:true,window:"2-hour example window"},
    {name:"Crew Birch",region:"Northeast",caps:["Heavy removal"],available:false,window:"Fully booked"},
    {name:"Crew Cedar",region:"Southeast",caps:["Heavy removal","Limb cleanup"],available:true,window:"3-hour example window"},
    {name:"Crew Dogwood",region:"Southeast",caps:["Narrow access"],available:true,window:"4-hour example window"},
    {name:"Crew Elm",region:"Midwest",caps:["Limb cleanup","Narrow access"],available:false,window:"Working on another job"},
    {name:"Crew Fir",region:"Midwest",caps:["Heavy removal","Limb cleanup"],available:true,window:"3-hour example window"},
    {name:"Crew Juniper",region:"West",caps:["Limb cleanup","Narrow access"],available:true,window:"2-hour example window"},
    {name:"Crew Maple",region:"West",caps:["Heavy removal"],available:false,window:"Fully booked"}
  ];

  // Booking shared attachment state
  let attached=null;
  function attach(data){
    attached=data;
    if(!$("#attached"))return;
    $("#attached").hidden=!data;
    if(!data){$("#attached-text").textContent="";return;}
    if(data.type==="crew"){
      const c=crews[data.crew];
      $("#attached-text").textContent="Example storm crew: "+c.name+" · "+c.region+" · "+c.window;
      $("#booking-service").value="storm";
    }else{
      $("#attached-text").textContent=data.jobs.map((j,i)=>(i+1)+". "+describe(j)).join("\n\n")+"\n\nExample estimate: "+summarize(data.jobs).range;
      $("#booking-service").value=data.jobs[0].service;
    }
  }

  if($("#storm-grid")){
    function renderStorm(){
      const region=$("#storm-region").value,cap=$("#storm-cap").value,only=$("#storm-available").checked;
      const list=crews.map((c,i)=>({c,i})).filter(({c})=>(region==="all"||c.region===region)&&(cap==="all"||c.caps.includes(cap))&&(!only||c.available));
      $("#storm-count").textContent="Showing "+list.length+" of "+crews.length+" example crews";
      const cards=list.map(({c,i})=>{
        const card=el("article","crew");
        card.append(el("span","status "+(c.available?"available":"busy"),c.available?"Available":"Unavailable"),
          el("h3","",c.name),el("p","crew-region",c.region),el("p","",c.caps.join(" · ")),el("p","crew-window",c.window));
        if(c.available){
          const a=el("a","btn small apricot","Request this crew");
          a.href=transfer({type:"crew",crew:i});
          a.setAttribute("aria-label","Request "+c.name+" ("+c.region+")");
          a.addEventListener("click",e=>{
            if($("#booking-form")){
              e.preventDefault();
              if(!$("#confirmation").hidden)resetBooking();
              attach({type:"crew",crew:i});
              $("#booking").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
              $("#name").focus({preventScroll:true});
            }
          });
          card.append(a);
        }else{card.append(el("span","crew-disabled","No example openings"));}
        return card;
      });
      if(!cards.length)cards.push(el("p","storm-empty","No example crews match these filters. Try another region or include unavailable crews."));
      $("#storm-grid").replaceChildren(...cards);
    }
    ["#storm-region","#storm-cap","#storm-available"].forEach(s=>$(s).addEventListener("change",renderStorm));
    renderStorm();
  }

  const bf=$("#booking-form");
  function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function resetBooking(){
    bf.reset();attached=null;attach(null);
    $$(".field",bf).forEach(f=>clearError(f));
    $("#form-errors").hidden=true;
    $("#confirm-details").replaceChildren();
    $("#confirmation").hidden=true;bf.hidden=false;
    history.replaceState(null,"",location.pathname+"#booking");
  }
  function clearError(f){
    const err=$(".error",f),input=$("input,select,textarea",f);
    if(err)err.textContent="";
    if(input)input.removeAttribute("aria-invalid");
  }
  if(bf){
    const today=new Date();today.setHours(0,0,0,0);
    const min=new Date(today);min.setDate(min.getDate()+1);
    const max=new Date(today);max.setDate(max.getDate()+90);
    $("#date").min=iso(min);$("#date").max=iso(max);

    const from=params.get("from");
    if(from==="estimate"){
      try{
        const jobs=JSON.parse(params.get("jobs")||"null");
        if(Array.isArray(jobs)&&jobs.length>0&&jobs.length<=6&&jobs.every(validJob))attach({type:"estimate",jobs:jobs});
      }catch(e){}
    }else if(from==="crew"){
      const raw=params.get("crew");
      const i=Number(raw);
      if(raw!==null && /^\d+$/.test(raw) && crews[i] && crews[i].available)attach({type:"crew",crew:i});
    }else if(validService(params.get("service"))){
      $("#booking-service").value=params.get("service");
    }
    $("#clear-attached").addEventListener("click",()=>{
      attach(null);history.replaceState(null,"",location.pathname+"#booking");
      $("#booking-service").focus();
    });

    const fields=["name","email","phone","zip","state","booking-service","date","time","notes","consent"].map(id=>document.getElementById(id));
    fields.forEach(f=>{
      const desc=[f.id+"-error"];
      const hint=f.closest(".field").querySelector(".hint");
      if(hint){hint.id=f.id+"-hint";desc.push(hint.id);}
      f.setAttribute("aria-describedby",desc.join(" "));
    });
    function validate(f){
      const v=f.type==="checkbox"?f.checked:f.value.trim();
      switch(f.id){
        case "name":return v.length<2?"Enter a name with at least 2 characters.":"";
        case "email":return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?"":"Enter a valid email address.";
        case "phone":{
          if(!v)return "";
          const digits=v.replace(/\D/g,"");
          return /^[+\d\s().-]+$/.test(v)&&(digits.length===10||(digits.length===11&&digits[0]==="1"))?"":"Enter a 10-digit US phone number or leave this blank.";
        }
        case "zip":return /^\d{5}(-\d{4})?$/.test(v)?"":"Enter a 5-digit ZIP code or ZIP+4.";
        case "state":return v?"":"Select a state.";
        case "booking-service":return v?"":"Select a service.";
        case "date":{
          if(!v)return "Choose a preferred date.";
          if(v<iso(min)||v>iso(max))return "Choose a date from tomorrow through the next 90 days.";
          const d=new Date(v+"T12:00:00");
          if(Number.isNaN(d.getTime()))return "Choose a valid date.";
          if(d.getDay()===0)return "Routine visits are not available on Sundays. Choose another day.";
          return "";
        }
        case "time":{
          if(!v)return "Choose a preferred time.";
          const dv=$("#date").value;
          if(dv && new Date(dv+"T12:00:00").getDay()===6 && v==="afternoon")return "Saturday visits are morning only. Choose morning or another day.";
          return "";
        }
        case "notes":return v.length>1200?"Keep project details to 1,200 characters or fewer.":"";
        case "consent":return v?"":"Confirm that you understand this is a demo.";
      }
      return "";
    }
    function show(f){
      const msg=validate(f);
      $("#"+f.id+"-error").textContent=msg;
      if(msg)f.setAttribute("aria-invalid","true");else f.removeAttribute("aria-invalid");
      return msg;
    }
    fields.forEach(f=>{
      f.addEventListener("blur",()=>{if(f.value || f.getAttribute("aria-invalid")==="true")show(f);});
      ["input","change"].forEach(evt=>f.addEventListener(evt,()=>{
        if(f.getAttribute("aria-invalid")==="true" || f.id==="time")show(f);
        if(f.id==="date" && $("#time").value)show($("#time"));
      }));
    });
    bf.addEventListener("submit",e=>{
      e.preventDefault();
      const bad=fields.filter(f=>show(f));
      if(bad.length){
        const box=$("#form-errors");
        const list=el("ul");
        bad.forEach(f=>{
          const li=el("li");
          const a=el("a","",validate(f));a.href="#"+f.id;
          a.addEventListener("click",ev=>{ev.preventDefault();f.focus();});
          li.append(a);list.append(li);
        });
        box.replaceChildren(el("strong","","Please correct the following:"),list);
        box.hidden=false;box.focus();return;
      }
      $("#form-errors").hidden=true;
      const selected=id=>{const s=document.getElementById(id);return s.options[s.selectedIndex].text;};
      const details=[
        ["Name",$("#name").value.trim()],["Email",$("#email").value.trim()],
        ["Location",$("#state").value+" "+$("#zip").value.trim()],
        ["Service",selected("booking-service")],
        ["Preferred visit",new Date($("#date").value+"T12:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})+" · "+selected("time")]
      ];
      if($("#phone").value.trim())details.splice(2,0,["Phone",$("#phone").value.trim()]);
      if(attached)details.push(["Included",$("#attached-text").textContent]);
      if($("#notes").value.trim())details.push(["Project details",$("#notes").value.trim()]);
      $("#confirm-details").replaceChildren(...details.map(d=>{const row=el("div");row.append(el("dt","",d[0]),el("dd","",d[1]));return row;}));
      bf.hidden=true;
      $("#attached").hidden=true;
      $("#confirmation").hidden=false;
      $("#confirmation").focus();
      
    });
    $("#new-request").addEventListener("click",()=>{resetBooking();$("#name").focus();});
  }
  
})();
