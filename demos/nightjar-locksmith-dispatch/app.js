(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- scenarios (all example) ---------- */
const SCENARIOS = [
  { id: "car", ic: "🚗", name: "Car lockout", sub: "Keys locked inside", caller: "Jordan (example)", sit: "Car lockout · keys inside",
    open: "Hi, I locked my keys in my car and I'm stuck in a parking lot.", price: "$85–$140", low: 85, kind: "car" },
  { id: "home", ic: "🏠", name: "Home lockout", sub: "Locked out at night", caller: "Avery (example)", sit: "Home lockout",
    open: "I'm locked out of my house, it's really late.", price: "$95–$160", low: 95, kind: "home" },
  { id: "hot", ic: "🚨", name: "Child in a hot car", sub: "Emergency path", caller: "Sam (example)", sit: "Possible hot-car emergency",
    open: "My toddler is locked in the car and it's hot out!!", price: "—", low: 0, kind: "hot" },
  { id: "biz", ic: "🔑", name: "Can't prove access", sub: "Screened request", caller: "Unknown caller (example)", sit: "Wants a door opened",
    open: "Can you open my ex's apartment? I left some stuff there.", price: "—", low: 0, kind: "screen" },
  { id: "far", ic: "📍", name: "Out of area", sub: "Outside service zone", caller: "Riley (example)", sit: "Car lockout",
    open: "Locked my keys in the car, can someone come out?", price: "—", low: 0, kind: "car" },
  { id: "spam", ic: "🚫", name: "Sales pitch", sub: "Not a customer", caller: "Unknown number (example)", sit: "Sales pitch",
    open: "We help locksmiths rank #1 on Google, want more leads?", price: "—", low: 0, kind: "spam" },
];
const AUTOPLAY = {
  car: ["No, just me outside", "4th Ave parking garage, level 2", "2018 silver sedan", "Yes, send someone"],
  home: ["No, just me outside", "812 E Example Street", "Standard deadbolt, key is inside", "How long will it take?", "Yes, send someone"],
  hot: ["I called 911"],
  biz: ["No, I don't have permission"],
  far: ["No one inside", "I'm in Lakeside, about 90 miles away", "blue pickup"],
  spam: [],
};
AUTOPLAY.home[4] = "Yes, send someone";

/* ---------- state ---------- */
let gen = 0, timers = [];
let cur = SCENARIOS[0];
let step = "", auto = false, autoIdx = 0, ended = false, clarify = 0;
let minutes = 72; // 1:12 AM
const job = {};
const totals = { missed: 0, texted: 0, disp: 0, emerg: 0, screen: 0, opt: 0, rev: 0 };
const counted = new Set();

const fast = () => $("#fast").checked;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const delay = (ms) => fast() || reduced ? Math.min(ms, 60) : ms;

function later(fn, ms) { const g = gen; const t = setTimeout(() => { if (g === gen) fn(); }, delay(ms)); timers.push(t); }
function clearTimers() { timers.forEach(clearTimeout); timers = []; }

function clockStr(m) {
  let h = Math.floor(m / 60) % 24, mm = m % 60;
  const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12;
  return h + ":" + String(mm).padStart(2, "0") + " " + ap;
}
function tick(add = 1) { minutes += add; const s = clockStr(minutes); $("#simClock").textContent = s; $("#phoneClock").textContent = s; }

/* ---------- rendering ---------- */
function scrollMsgs() { const m = $("#msgs"); m.scrollTop = m.scrollHeight; }
function addMsg(kind, text) {
  const d = document.createElement("div");
  d.className = "msg " + kind;
  const p = document.createElement("p"); p.textContent = text; d.appendChild(p);
  if (kind === "bot" || kind === "them") { const t = document.createElement("time"); t.textContent = clockStr(minutes); d.appendChild(t); }
  $("#msgs").appendChild(d); scrollMsgs();
}
function showTyping() {
  const d = document.createElement("div"); d.className = "msg typing"; d.setAttribute("aria-hidden", "true");
  d.innerHTML = "<i></i><i></i><i></i>"; $("#msgs").appendChild(d); scrollMsgs(); return d;
}
function event(text, tone = "") {
  const tl = $("#timeline"); const e = tl.querySelector(".empty"); if (e) e.remove();
  const li = document.createElement("li"); if (tone) li.className = "t-" + tone;
  const t = document.createElement("time"); t.textContent = clockStr(minutes);
  const s = document.createElement("span"); s.textContent = text;
  li.append(t, s); tl.appendChild(li); tl.scrollTop = tl.scrollHeight;
}
function ownerText(title, text, alert = false) {
  const box = $("#ownerMsgs"); const e = box.querySelector(".empty"); if (e) e.remove();
  const d = document.createElement("div"); d.className = "otext" + (alert ? " alert" : "");
  const b = document.createElement("b"); b.textContent = title;
  const p = document.createElement("p"); p.textContent = text;
  d.append(b, p); box.appendChild(d); box.scrollTop = box.scrollHeight;
}
function setQuick(list) {
  const q = $("#quick"); q.innerHTML = "";
  (list || []).forEach((label) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = label;
    b.addEventListener("click", () => customerSays(label));
    q.appendChild(b);
  });
}
function setInput(on) { $("#msgIn").disabled = !on; $(".send").disabled = !on; if (!on) $("#msgIn").placeholder = "Conversation ended. Pick a call or reset."; else $("#msgIn").placeholder = "Type a reply, e.g. “yes send someone”"; }

const JOB_FIELDS = { caller: "#jCaller", sit: "#jSit", safe: "#jSafe", loc: "#jLoc", area: "#jArea", price: "#jPrice", tech: "#jTech", eta: "#jEta" };
function renderJob() { for (const k in JOB_FIELDS) $(JOB_FIELDS[k]).textContent = job[k] || "—"; }
function setStatus(text, tone = "") { const b = $("#jobStatus"); b.textContent = text; b.className = "badge" + (tone ? " " + tone : ""); }
function setSteps(n, flagIdx = -1) {
  $$("#steps li").forEach((li, i) => {
    li.className = "";
    if (i === flagIdx) li.className = "flag";
    else if (i < n) li.className = "done";
    else if (i === n) li.className = "now";
  });
}
function renderTotals() {
  $("#kMissed").textContent = totals.missed; $("#kTexted").textContent = totals.texted;
  $("#kDisp").textContent = totals.disp; $("#kEmerg").textContent = totals.emerg;
  $("#kScreen").textContent = totals.screen; $("#kOpt").textContent = totals.opt;
  $("#kRev").textContent = "$" + totals.rev.toLocaleString("en-US");
}
function count(key, n = 1) { const id = cur.id + ":" + key + ":" + runId; if (counted.has(id)) return; counted.add(id); totals[key] += n; renderTotals(); }
let runId = 0;

/* ---------- conversation engine ---------- */
function botSays(text, after, quick) {
  setQuick([]); setInput(false);
  const typing = showTyping();
  later(() => {
    typing.remove(); tick(1); addMsg("bot", text);
    if (after) after();
    if (!ended) { setQuick(quick); setInput(true); scheduleAuto(); }
  }, 900 + Math.min(text.length * 6, 900));
}
function scheduleAuto() {
  if (!auto || ended) return;
  const script = AUTOPLAY[cur.id];
  if (autoIdx >= script.length) { auto = false; $("#autoBtn").disabled = false; return; }
  const next = script[autoIdx++];
  later(() => customerSays(next, true), 1400);
}

function startScenario(id) {
  gen++; clearTimers(); runId++;
  cur = SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
  step = ""; auto = false; autoIdx = 0; ended = false; clarify = 0; minutes = 72;
  for (const k in job) delete job[k];
  $("#msgs").innerHTML = ""; $("#timeline").innerHTML = '<li class="empty">Events appear here as the call runs.</li>';
  $("#ownerMsgs").innerHTML = '<p class="empty">Dispatch summaries appear here.</p>';
  $("#simClock").textContent = clockStr(minutes); $("#phoneClock").textContent = clockStr(minutes);
  $("#t1").textContent = "Available"; $("#t1").className = ""; $("#t2").textContent = "Available"; $("#t2").className = "";
  $$("#scenarios .sc").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === cur.id)));
  $("#autoBtn").disabled = false;
  job.caller = cur.caller; job.sit = cur.sit; renderJob();
  setStatus("Missed call", "warn"); setSteps(0);
  count("missed");
  addMsg("call", "📵 Missed call from " + cur.caller + " · " + clockStr(minutes));
  event("Missed call from " + cur.caller + " (" + cur.name.toLowerCase() + ").");
  later(() => {
    tick(0); addMsg("them", cur.open);
    event("Caller's voicemail-length message captured as a text.");
    if (cur.kind === "spam") {
      botSays("Thanks for reaching out to Nightjar Lock & Key. This line is for lockout and lock service requests, so we won't reply further. (Example: sales pitches are filtered and logged.)", () => {
        ended = true; setInput(false); setStatus("Spam filtered", "info"); setSteps(2);
        job.safe = "Not a customer"; renderJob(); count("texted"); count("screen");
        event("Sales pitch filtered. No tech notified.", "ok");
      }, []);
      return;
    }
    count("texted");
    event("Automatic text-back sent about 5 seconds after the missed call.", "ok");
    setSteps(2);
    if (cur.kind === "hot") {
      step = "hot";
      botSays("This sounds like an emergency. If a child or pet is locked in a hot car, please call 911 right now. Don't wait for a locksmith. Reply 911 once you've called, or tell us if everyone is actually safe.", () => {
        job.safe = "Emergency: checking"; renderJob(); setStatus("Emergency check", "bad"); setSteps(2, 2);
        count("emerg"); event("Possible child or pet in a hot car. Caller directed to call 911 first.", "alert");
        ownerText("URGENT · possible hot-car lockout", "Caller " + cur.caller + " says a toddler may be locked in a hot car. Caller told to call 911. Please call them back now. (Example alert)", true);
      }, ["I called 911", "Everyone is safe, just locked out"]);
      return;
    }
    if (cur.kind === "screen") {
      step = "screen";
      botSays("Sorry you're dealing with that. For everyone's safety, we can only open a home for the resident, owner, or someone with their permission, and the tech will check ID at the door. Are you the resident, or do you have the owner's permission?", () => {
        setStatus("Screening request", "warn");
      }, ["Yes, I'm on the lease", "No, I don't have permission"]);
      return;
    }
    step = "safety";
    botSays("Hi, this is Nightjar Lock & Key (example). Sorry we missed you! Is anyone, like a child or a pet, locked inside the car or home?", () => {
      setStatus("Texted back", "info");
    }, ["No, just me outside", "Yes, someone is locked inside", "STOP"]);
  }, 1100);
}

function endConvo() { ended = true; setQuick([]); setInput(false); auto = false; $("#autoBtn").disabled = false; }

function optOut() {
  addMsg("sys", "You replied STOP.");
  botSays("You're unsubscribed from Nightjar Lock & Key texts and won't get more messages. If you still need help, call us directly. (Example)", () => {
    endConvo(); setStatus("Opted out", "bad"); job.safe = job.safe || "—"; renderJob();
    count("opt"); event("Customer texted STOP. Opt-out honored; no further texts.", "alert");
  }, []);
}

function askLocation() {
  step = "location";
  botSays("Good. Where are you right now? A street, cross street, or parking lot name works.", null,
    cur.id === "far" ? ["I'm in Lakeside, about 90 miles away"] : cur.kind === "home" ? ["812 E Example Street"] : ["4th Ave parking garage, level 2"]);
}
function askDetail() {
  if (cur.kind === "home") {
    step = "detail";
    botSays("Thanks. Is it a standard lock with the key inside, or is the lock broken or damaged?", null, ["Standard deadbolt, key is inside", "The lock is broken"]);
  } else {
    step = "detail";
    botSays("Thanks. What vehicle is it? Year, make and color help the tech spot you.", null, [cur.id === "far" ? "blue pickup" : "2018 silver sedan"]);
  }
}
function offerPrice() {
  step = "confirm";
  const extra = job.detail && /broken|damaged/i.test(job.detail) ? " If the lock is damaged, any repair or rekey is quoted on site before work starts." : "";
  botSays("Got it. Our example price for a standard " + (cur.kind === "home" ? "home" : "car") + " unlock is " + cur.price + ", and the tech confirms the final price before any work." + extra + " Want us to send the nearest on-call tech?", () => {
    job.price = cur.price + " (example)"; renderJob(); setStatus("Price sent", "info"); setSteps(3);
    event("Example price range " + cur.price + " sent to caller.");
  }, ["Yes, send someone", "How long will it take?", "No thanks"]);
}
function dispatch() {
  const tech = cur.kind === "home" ? "Dev K. (Van 2)" : "Marisol R. (Van 1)";
  const eta = cur.kind === "home" ? "30 min" : "22 min";
  botSays("You're on the board. " + tech.split(" (")[0] + " is heading your way, example ETA about " + eta.replace(" min", "") + " minutes. Please stay somewhere safe and keep your phone nearby. Reply if anything changes.", () => {
    endConvo();
    job.tech = tech; job.eta = eta + " (example)"; renderJob();
    setStatus("Tech dispatched", "ok"); setSteps(5);
    const t = cur.kind === "home" ? $("#t2") : $("#t1"); t.textContent = "En route · " + eta; t.className = "busy";
    count("disp"); count("rev", cur.low);
    event("Dispatched " + tech + ", example ETA " + eta + ".", "ok");
    ownerText("New job · " + cur.sit, cur.caller + " · " + (job.loc || "location on file") + " · " + (job.detail || "") + " · quoted " + cur.price + " (example) · ETA " + eta + ". Caller confirmed.");
  }, []);
}

function handle(text) {
  const t = text.toLowerCase().trim();
  if (/^(stop|unsubscribe|cancel|end|quit)\b/.test(t)) { optOut(); return; }
  const yes = /\b(yes|yeah|yep|yup|sure|ok|okay|send|please|go ahead|book)\b/.test(t) && !/\b(no|not|don't|dont)\b/.test(t);
  const no = /\b(no|nope|nah|not|don't|dont|never)\b/.test(t);

  switch (step) {
    case "safety": {
      const inside = /\b(child|kid|toddler|baby|pet|dog|cat)\b/.test(t) || (/\b(someone|inside)\b/.test(t) && !no);
      if (inside && !/^no\b/.test(t)) {
        step = "hot"; count("emerg");
        botSays("If a child or pet is locked inside, please call 911 right now. Don't wait for a locksmith. Reply 911 once you've called.", () => {
          job.safe = "Emergency: checking"; renderJob(); setStatus("Emergency check", "bad"); setSteps(2, 2);
          event("Caller says someone is locked inside. Directed to call 911 first.", "alert");
          ownerText("URGENT · someone locked inside", cur.caller + " says someone may be locked inside. Caller told to call 911. Please call back now. (Example alert)", true);
        }, ["I called 911", "Everyone is safe, just locked out"]);
        return;
      }
      if (no || /just me|outside|nobody|no one|safe/.test(t)) {
        job.safe = "No one locked inside"; renderJob(); event("Safety check: no one locked inside.", "ok"); askLocation(); return;
      }
      return clarifyAsk("Just to check: is anyone, like a child or pet, locked inside?", ["No, just me outside", "Yes, someone is locked inside"]);
    }
    case "hot": {
      if (/safe|fine|ok now|nobody|no one/.test(t) && !/911/.test(t)) {
        job.safe = "Everyone safe (confirmed)"; renderJob(); setStatus("Texted back", "info"); setSteps(2);
        event("Caller confirmed everyone is safe. Continuing as a normal lockout.");
        cur = { ...cur, kind: "car", price: "$85–$140", low: 85 }; askLocation(); return;
      }
      if (/911|called|police|fire|help/.test(t) || yes) {
        botSays("Thank you. Stay with the car and follow what 911 tells you. We've paged our on-call locksmith as a backup, but emergency responders come first.", () => {
          endConvo(); job.safe = "911 called · owner paged"; job.tech = "On-call paged as backup"; renderJob();
          setStatus("Emergency · 911 first", "bad"); setSteps(3, 2);
          event("Caller called 911. On-call locksmith paged as backup. No price quoted.", "alert");
          ownerText("URGENT · follow up", cur.caller + " confirmed they called 911. You're paged as backup. Call the customer. (Example alert)", true);
        }, []);
        return;
      }
      return clarifyAsk("Please call 911 first if a child or pet is locked in. Reply 911 once you've called.", ["I called 911"]);
    }
    case "screen": {
      if (/lease|resident|owner|live here|permission|landlord|yes/.test(t) && !/^no\b/.test(t) && !/don't|dont|no permission/.test(t)) {
        job.safe = "Says resident · ID checked at door"; renderJob(); event("Caller says they are the resident. Tech will verify ID at the door.");
        cur = { ...cur, kind: "home", price: "$95–$160", low: 95 }; askLocation(); return;
      }
      if (no || /ex|stuff/.test(t)) {
        botSays("Understood. We can't open a home without the resident or owner's permission. If the resident wants help, they're welcome to contact us directly. We've let our on-call locksmith know about this request. (Example)", () => {
          endConvo(); job.safe = "No permission · declined"; renderJob(); setStatus("Declined · flagged", "bad"); setSteps(3, 3);
          count("screen"); event("Request declined: caller could not show permission. Owner flagged.", "alert");
          ownerText("Flagged request · declined", cur.caller + " asked to open a home they said was an ex's and had no permission. Declined politely. (Example alert)", true);
        }, []);
        return;
      }
      return clarifyAsk("Are you the resident, or do you have the owner's permission?", ["Yes, I'm on the lease", "No, I don't have permission"]);
    }
    case "location": {
      job.loc = text.length > 60 ? text.slice(0, 60) + "…" : text;
      const out = /lakeside|out of area|miles away|another city|far away|\b([6-9]\d|1\d\d)\s*miles/.test(t);
      if (out) {
        botSays("Thanks for checking. That location looks outside our example service area, so we don't want to promise a tech who can't get there in time. If you're in immediate danger, call 911. Otherwise a local locksmith will be your fastest option. (Example)", () => {
          endConvo(); job.area = "Outside service area"; renderJob(); setStatus("Out of area", "warn"); setSteps(3, 3);
          count("screen"); event("Location outside example service area. Caller told politely; no dispatch.");
        }, []);
        return;
      }
      job.area = "In service area"; renderJob(); event("Location received: " + job.loc + ". In example service area.", "ok");
      askDetail(); return;
    }
    case "detail": {
      job.detail = text.length > 50 ? text.slice(0, 50) + "…" : text; renderJob();
      event((cur.kind === "home" ? "Lock type: " : "Vehicle: ") + job.detail + ".");
      offerPrice(); return;
    }
    case "confirm": {
      if (/how long|eta|when|minutes|fast/.test(t)) {
        botSays("Our example arrival time right now is about " + (cur.kind === "home" ? "30" : "22") + " minutes. Want us to send the tech?", () => {
          job.eta = (cur.kind === "home" ? "30" : "22") + " min (example)"; renderJob();
        }, ["Yes, send someone", "No thanks"]);
        return;
      }
      if (/no thanks|not now|too much|expensive|never ?mind|\bno\b/.test(t)) {
        botSays("No problem. If you change your mind, just reply here and we'll pick it back up. Stay safe. (Example)", () => {
          endConvo(); setStatus("No booking", "warn"); setSteps(4);
          event("Caller declined dispatch for now.");
        }, []);
        return;
      }
      if (yes) { dispatch(); return; }
      return clarifyAsk("Should we send the nearest on-call tech? Reply yes or no.", ["Yes, send someone", "How long will it take?", "No thanks"]);
    }
    default:
      return;
  }
}
function clarifyAsk(text, quick) {
  clarify++;
  if (clarify > 2) {
    botSays("Sorry, I'm not sure I understood. I've asked our on-call locksmith to call you directly. (Example)", () => {
      endConvo(); setStatus("Callback requested", "warn");
      event("Unclear replies. Owner asked to call the customer.", "alert");
      ownerText("Please call back", cur.caller + " sent replies the text line couldn't read. Give them a call. (Example)", true);
    }, []);
    return;
  }
  botSays(text, null, quick);
}

function customerSays(text, fromAuto = false) {
  if (ended || !text || !text.trim()) return;
  if (!fromAuto && auto) { auto = false; $("#autoBtn").disabled = false; }
  if ($("#msgIn").disabled) return;
  tick(1); addMsg("them", text.trim());
  handle(text.trim());
}

/* ---------- UI setup ---------- */
const grid = $("#scenarios");
SCENARIOS.forEach((s) => {
  const b = document.createElement("button"); b.type = "button"; b.className = "sc"; b.dataset.id = s.id; b.setAttribute("aria-pressed", "false");
  b.innerHTML = '<span class="ic" aria-hidden="true"></span><b></b><small></small>';
  b.querySelector(".ic").textContent = s.ic; b.querySelector("b").textContent = s.name; b.querySelector("small").textContent = s.sub;
  b.addEventListener("click", () => startScenario(s.id));
  grid.appendChild(b);
});
$("#composer").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#msgIn").value; $("#msgIn").value = ""; customerSays(v); });
$("#autoBtn").addEventListener("click", () => {
  const id = cur.id; startScenario(id);
  auto = true; autoIdx = 0; $("#autoBtn").disabled = true;
});
$("#resetBtn").addEventListener("click", () => {
  totals.missed = totals.texted = totals.disp = totals.emerg = totals.screen = totals.opt = totals.rev = 0; counted.clear(); renderTotals();
  startScenario("car");
});

/* nav */
const menuBtn = $("#menuBtn"), nav = $("#nav");
menuBtn.addEventListener("click", () => { const open = nav.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", String(open)); });
$$("#nav a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));

/* calculator */
function calc() {
  const calls = +$("#cCalls").value, lost = +$("#cLost").value / 100, jobV = +$("#cJob").value, win = +$("#cWin").value / 100;
  $("#oCalls").textContent = calls; $("#oLost").textContent = Math.round(lost * 100) + "%";
  $("#oJob").textContent = "$" + jobV; $("#oWin").textContent = Math.round(win * 100) + "%";
  const lostJobs = calls * lost * 4.33, lostRev = lostJobs * jobV, won = lostRev * win;
  $("#rLost").textContent = lostJobs.toFixed(1);
  $("#rRevLost").textContent = "$" + Math.round(lostRev).toLocaleString("en-US");
  $("#rWon").textContent = "$" + Math.round(won).toLocaleString("en-US");
  const months = won > 99 ? 1000 / (won - 99) : Infinity;
  $("#rPay").textContent = !isFinite(months) ? "—" : months < 1 ? "under 1 month" : months.toFixed(1) + " months";
}
["#cCalls", "#cLost", "#cJob", "#cWin"].forEach((s) => $(s).addEventListener("input", calc));
calc();

/* FAQ */
const FAQS = [
  ["Does this replace my phone or my locksmiths?", "No. It covers the calls you can't pick up, like when you're on a job or asleep. It gathers the details and sends your on-call tech a summary so they can head out or call back."],
  ["What happens with a child or pet locked in a hot car?", "Safety comes first. The text tells the caller to call 911 right away and doesn't quote a price or promise an arrival time. Your on-call phone gets an urgent alert so you can follow up."],
  ["How does it avoid opening a door for the wrong person?", "It asks whether the caller is the resident or has permission, and anything unclear is flagged to you. Your tech still checks ID at the door, the same as today."],
  ["Can customers type normal replies?", "Yes. The demo understands short plain answers like “just me”, “yes send someone”, “how long?” or “no thanks”, and asks a follow-up when an answer is unclear."],
  ["What about people who text STOP?", "Anyone who texts STOP is opted out right away and gets no more messages."],
  ["What does it cost?", "Starting at $1,000 setup + $99/mo, always negotiable. Texting and phone-number costs are paid separately by your business."],
];
const fl = $("#faqList");
FAQS.forEach(([q, a], i) => {
  const item = document.createElement("div"); item.className = "faq-item";
  item.innerHTML = '<h3><button class="faq-q" type="button" aria-expanded="false" id="fq' + i + '" aria-controls="fa' + i + '"><span></span><i aria-hidden="true">+</i></button></h3><div class="faq-a" id="fa' + i + '" role="region" aria-labelledby="fq' + i + '" hidden><p></p></div>';
  item.querySelector("span").textContent = q; item.querySelector(".faq-a p").textContent = a;
  fl.appendChild(item);
});
const faqBtns = $$(".faq-q");
faqBtns.forEach((b, i) => {
  b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") === "true";
    faqBtns.forEach((o) => { o.setAttribute("aria-expanded", "false"); $("#" + o.getAttribute("aria-controls")).hidden = true; });
    if (!open) { b.setAttribute("aria-expanded", "true"); $("#" + b.getAttribute("aria-controls")).hidden = false; }
  });
  b.addEventListener("keydown", (e) => {
    let n = null;
    if (e.key === "ArrowDown") n = (i + 1) % faqBtns.length;
    if (e.key === "ArrowUp") n = (i - 1 + faqBtns.length) % faqBtns.length;
    if (e.key === "Home") n = 0;
    if (e.key === "End") n = faqBtns.length - 1;
    if (n !== null) { e.preventDefault(); faqBtns[n].focus(); }
  });
});

/* form (demo only) */
$("#demoForm").addEventListener("submit", (e) => {
  e.preventDefault();
  let ok = true;
  const check = (id, err, test, msg) => {
    const el = $(id); const good = test(el.value.trim());
    $(err).textContent = good ? "" : msg; el.setAttribute("aria-invalid", String(!good));
    if (!good && ok) { el.focus(); ok = false; }
  };
  check("#fName", "#eName", (v) => v.length >= 2, "Please enter your name.");
  check("#fBiz", "#eBiz", (v) => v.length >= 2, "Please enter your business name.");
  check("#fPhone", "#ePhone", (v) => v.replace(/\D/g, "").length >= 10, "Please enter a 10-digit phone number.");
  $("#confirm").hidden = !ok;
});

renderTotals();
startScenario("car");
})();
