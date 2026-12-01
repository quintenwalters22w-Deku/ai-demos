(() => {
'use strict';
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- mobile nav ---------- */
const tog = document.querySelector('.toggle'), menu = $('menu');
const setMenu = o => { menu.classList.toggle('open', o); tog.setAttribute('aria-expanded', o); tog.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); };
tog.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); tog.focus(); } });

/* ---------- example chat (scripted, keyword-based, runs only in the browser) ---------- */
const log = $('log'), quick = $('quick'), form = $('chatForm'), input = $('msg');
const BIZ = 'Rillito Plumbing';
const FIELDS = ['job', 'urgency', 'zip', 'name', 'phone', 'slot'];
const AREAS = { '85701':'Downtown','85705':'Amphi','85710':'East side','85711':'Midtown','85712':'Midtown','85715':'Tanque Verde','85716':'Sam Hughes','85718':'Catalina Foothills','85719':'University','85730':'Southeast','85737':'Oro Valley','85742':'Northwest','85743':'Picture Rocks','85745':'West side','85747':'Rita Ranch','85748':'East side','85749':'Tanque Verde','85750':'Foothills','85755':'Oro Valley','85756':'Southside','85641':'Vail','85629':'Sahuarita','85653':'Marana','85658':'Marana' };
const SLOTS = {
  emergency: ['Tonight 8–9 PM (on-call tech)', 'Tomorrow 7–8 AM'],
  soon: ['Tomorrow 8–10 AM', 'Tomorrow 1–3 PM'],
  week: ['Thursday 10 AM–12 PM', 'Friday 2–4 PM'],
  quote: ['Free estimate Thursday 3–4 PM', 'Free estimate Saturday 9–10 AM']
};
let st, lead, chain = Promise.resolve(), runId = 0;

const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 80) : ms));

function addMsg(who, text, cls = '') {
  const d = document.createElement('div');
  d.className = 'msg ' + who + (cls ? ' ' + cls : '');
  if (who !== 'sys') { const s = document.createElement('small'); s.textContent = who === 'bot' ? BIZ + ' assistant' : 'You'; d.append(s); }
  d.append(document.createTextNode(text));
  log.append(d); log.scrollTop = log.scrollHeight;
  return d;
}
async function say(text, cls) {
  const id = runId;
  const t = document.createElement('div'); t.className = 'typing'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<span></span><span></span><span></span>';
  log.append(t); log.scrollTop = log.scrollHeight;
  await wait(Math.min(450 + text.length * 9, 1300));
  t.remove();
  if (id !== runId) throw new Error('stale'); // chat was restarted mid-reply: abort this turn
  addMsg('bot', text, cls);
}
function setQuick(list) {
  quick.innerHTML = '';
  list.forEach(label => { const b = document.createElement('button'); b.type = 'button'; b.className = 'qr'; b.textContent = label; b.addEventListener('click', () => send(label)); quick.append(b); });
}
function fill(k, v) {
  lead[k] = v;
  const row = document.querySelector(`#lcList [data-k="${k}"]`);
  row.querySelector('dd').textContent = v;
  row.classList.add('filled'); row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
  const n = FIELDS.filter(f => lead[f]).length;
  $('lcBar').style.width = (n / FIELDS.length * 100) + '%';
  $('lcProgress').textContent = `${n} of ${FIELDS.length} details captured`;
}
function status(txt, cls) { const s = $('lcStatus'); s.textContent = txt; s.className = 'lc-status' + (cls ? ' ' + cls : ''); }

function reset() {
  runId++; chain = Promise.resolve();
  st = 'job'; lead = {};
  log.innerHTML = ''; quick.innerHTML = '';
  document.querySelectorAll('#lcList div').forEach(r => { r.classList.remove('filled', 'flash'); r.querySelector('dd').textContent = '—'; });
  $('lcBar').style.width = '0'; $('lcProgress').textContent = `0 of ${FIELDS.length} details captured`;
  $('lcScore').hidden = true; status('Waiting for visitor');
  addMsg('sys', 'Example chat · fictional business · nothing is saved or sent');
  const id = runId;
  chain = chain.then(async () => {
    await say(`Hi there! 👋 I'm the virtual assistant for ${BIZ}. I can answer questions or get a plumber headed your way. What can I help with?`);
    setQuick(['I need a plumber', 'What are your hours?', 'Do you serve my area?', 'How much does it cost?']);
  }).catch(err => { if (err.message !== 'stale') console.error(err); });
}

/* intent helpers */
const has = (t, re) => re.test(t);
function jobFrom(t) {
  if (has(t, /water heater|hot water|heater/)) return 'Water heater';
  if (has(t, /leak|burst|pipe|flood|drip|spray/)) return 'Leak / burst pipe';
  if (has(t, /drain|clog|backed|back up|sewer|slow/)) return 'Drain / clog';
  if (has(t, /toilet|faucet|sink|disposal|shower|fixture/)) return 'Toilet / faucet / fixture';
  if (has(t, /gas/)) return 'Gas line';
  if (has(t, /something else|other/)) return 'Other plumbing';
  return null;
}
function urgFrom(t) {
  if (has(t, /emergenc|right now|asap|urgent|flood|now\b/)) return ['emergency', 'Emergency (now)'];
  if (has(t, /today|tomorrow|soon/)) return ['soon', 'Today / tomorrow'];
  if (has(t, /week|whenever|no rush|flexible/)) return ['week', 'This week'];
  if (has(t, /quote|estimate|just look|pricing/)) return ['quote', 'Just a quote'];
  return null;
}
function faq(t) {
  if (has(t, /hour|open|close|saturday|sunday|weekend|holiday/)) return `Our office is open Mon–Sat, 7 AM–6 PM, and our on-call tech handles emergencies 24/7, including holidays. (Example hours.)`;
  if (has(t, /financ|payment plan|monthly payment/)) return `Yes, financing is available on bigger jobs like water heater and repipe work, subject to approval. (Example answer.)`;
  if (has(t, /price|cost|how much|fee|charge|expensive|cheap|rate/)) return `Ballpark examples: trip/diagnostic fee $79 (waived if you book the repair), drain clearing from $149, faucet or toilet repair from $129, water heater replacement from $1,450 installed. The tech confirms the exact price on site before any work starts. (Example ranges.)`;
  if (has(t, /area|serve|service|come out|where|marana|oro valley|vail|sahuarita|tucson|foothills|green valley/)) return `We cover the Tucson metro: central Tucson, the Foothills, Oro Valley, Marana, Vail, Rita Ranch and Sahuarita. Share your ZIP and I'll confirm. (Example service area.)`;
  if (has(t, /warrant|guarantee/)) return `Repairs come with a 1-year labor warranty, and parts carry the manufacturer's warranty. (Example policy.)`;
  if (has(t, /licens|insur|bonded/)) return `Yes, licensed and insured in Arizona. (Example business.)`;
  if (has(t, /human|person|real|owner|someone call|talk to/)) return `Happy to have the owner call you. Let me grab a few quick details so they know what you need.`;
  return null;
}
const PROMPT = {
  job: () => ['What do you need help with?', ['Leak / burst pipe', 'Water heater', 'Drain clog', 'Toilet or faucet', 'Something else']],
  urgency: () => ['How soon do you need someone?', ['Emergency, right now', 'Today or tomorrow', 'This week', 'Just want a quote']],
  zip: () => ["What's the ZIP code for the job?", ['85718', '85705', '85641', '85295 (outside area)']],
  name: () => ["Great. What's your first name?", ['Dana', 'Marcus']],
  phone: () => ["And the best number for the tech to text or call? (Use a made-up number, this is a demo.)", ['(520) 555-0147']],
  slot: () => [`Here's what's open. Which works best?`, [...SLOTS[lead.uKey], 'Have the owner call me instead']],
  done: () => ['Anything else I can help with?', ['What should I do until then?', 'What are your hours?', 'Restart example']]
};
async function prompt() { const [q, opts] = PROMPT[st](); await say(q); setQuick(opts); }

async function handle(raw) {
  const t = raw.toLowerCase().trim();
  quick.innerHTML = '';
  if (has(t, /^restart/)) { reset(); return; }

  /* step-specific parsing first */
  if (st === 'job') {
    const j = jobFrom(t);
    if (j) {
      fill('job', j); status('Qualifying', 'q');
      if (j === 'Gas line' && has(t, /smell/)) await say('If you smell gas, leave the house and call your gas utility or 911 first. Then we can help with the repair.', 'alert');
      await say(`Got it: ${j.toLowerCase()}. I can help with that.`);
      st = 'urgency'; return prompt();
    }
  } else if (st === 'urgency') {
    const u = urgFrom(t);
    if (u) {
      lead.uKey = u[0]; fill('urgency', u[1]);
      if (u[0] === 'emergency') {
        status('Urgent', 'hot');
        if (/Leak|heater/.test(lead.job || '')) await say("If water is still running, shut off the main valve (usually near the front hose bib or water meter). I'm flagging this as urgent for our on-call tech.", 'alert');
        else await say("I'm flagging this as urgent for our on-call tech.", 'alert');
      }
      st = 'zip'; return prompt();
    }
  } else if (st === 'zip') {
    const m = t.match(/\b(\d{5})\b/);
    if (m) {
      const z = m[1], area = AREAS[z] || (z.startsWith('857') ? 'Tucson' : null);
      if (area) { fill('zip', `${z} · ${area}`); await say(`Perfect, ${area} is in our service area.`); }
      else { fill('zip', `${z} · outside area`); await say(`${z} is outside our usual service area, but I'll pass your request to the owner, who can refer you or make an exception.`); }
      st = 'name'; return prompt();
    }
    if (!faq(t)) { await say('Could you share the 5-digit ZIP code for the job? Example: 85718.'); setQuick(PROMPT.zip()[1]); return; }
  } else if (st === 'name') {
    const clean = raw.replace(/^(my name is|i'?m|it'?s|this is)\s+/i, '').replace(/[^a-zA-Z' -]/g, '').trim();
    if (!faq(t) && clean.length >= 2 && clean.length <= 30 && !/\d/.test(raw)) {
      const nm = clean.split(/\s+/).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      fill('name', nm); await say(`Thanks, ${nm.split(' ')[0]}!`);
      st = 'phone'; return prompt();
    }
    if (!faq(t)) { await say("Sorry, I didn't catch that. What first name should the tech ask for?"); setQuick(PROMPT.name()[1]); return; }
  } else if (st === 'phone') {
    let d = raw.replace(/\D/g, ''); if (d.length === 11 && d[0] === '1') d = d.slice(1);
    if (d.length === 10) {
      fill('phone', `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`);
      st = 'slot'; return prompt();
    }
    if (!faq(t)) { await say('That number looks incomplete. Could you enter a 10-digit phone number? Example: (520) 555-0147.'); setQuick(PROMPT.phone()[1]); return; }
  } else if (st === 'slot') {
    const opts = SLOTS[lead.uKey];
    let pick = opts.find(o => o.toLowerCase() === t) || null;
    if (!pick && has(t, /owner|call me|callback|call back/)) pick = 'call';
    if (!pick) {
      const score = o => t.split(/[^a-z0-9]+/).filter(w => w.length > 1 && o.toLowerCase().includes(w)).length;
      const sc = opts.map(score), best = Math.max(...sc);
      if (best > 0 && sc[0] !== sc[1]) pick = opts[sc.indexOf(best)];
      else if (has(t, /first|1st|earliest|soonest/)) pick = opts[0];
      else if (has(t, /second|2nd|later/)) pick = opts[1];
    }
    if (pick) {
      if (pick === 'call') { fill('slot', 'Owner callback requested'); status('Callback requested', 'ok'); await say(`No problem. I've sent your details to the owner, who'll call you shortly during business hours (or right away for emergencies).`); }
      else { fill('slot', pick); status('Booked', 'ok'); await say(`You're booked for ${pick}, ${lead.name.split(' ')[0]}. You'll get a confirmation text, and the tech will text when they're on the way. (Example booking.)`); }
      const hot = lead.uKey === 'emergency' || lead.uKey === 'soon';
      const sc = $('lcScore');
      sc.textContent = `${hot ? '🔥 Hot lead' : '✅ Warm lead'} · ${lead.job} · ${lead.urgency} · ${lead.zip}. Sent to the owner by text + email the moment it qualified. (Example.)`;
      sc.hidden = false;
      st = 'done'; return prompt();
    }
    if (!faq(t)) { await say('Which time works? Tap one below, or ask the owner to call you.'); setQuick(PROMPT.slot()[1]); return; }
  } else if (st === 'done') {
    if (has(t, /until then|meantime|what should i do|tip/)) {
      await say(/Leak|heater/.test(lead.job) ? 'Keep the water shut off at the main, move anything valuable off the floor, and snap a photo or two for the tech.' : 'Avoid using that fixture or drain if you can, and jot down anything you noticed so the tech can diagnose faster.');
      return prompt();
    }
  }

  /* questions work at any step */
  const a = faq(t);
  if (a) {
    await say(a);
    if (st === 'job' && has(t, /human|person|real|owner|someone call|talk to/)) { return prompt(); }
    if (st === 'job') { await say('Want me to get someone scheduled?'); setQuick(['I need a plumber', 'What are your hours?', 'Do you serve my area?', 'How much does it cost?']); return; }
    return prompt();
  }
  if (st === 'job' && has(t, /plumber|book|schedul|appointment|help|fix|broken|repair|need/)) { return prompt(); }

  await say("I'm a simple example bot, so I didn't quite get that. A real one is trained on your business and handles far more. Try one of these:");
  return prompt();
}

function send(text) {
  text = String(text).trim(); if (!text) return;
  if (!/^restart/i.test(text)) addMsg('user', text);
  quick.innerHTML = '';
  const id = runId;
  chain = chain.then(() => id === runId ? handle(text) : null).catch(err => { if (err.message !== 'stale') console.error(err); });
}
form.addEventListener('submit', e => { e.preventDefault(); send(input.value); input.value = ''; });
$('restart').addEventListener('click', reset);
reset();

/* ---------- visitor-to-lead calculator ---------- */
const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
const nf = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString('en-US');
function calc() {
  const v = +$('visitors').value, cr = +$('chatRate').value, cl = +$('closeRate').value, j = +$('jobVal').value;
  $('visitorsOut').textContent = v.toLocaleString('en-US');
  $('chatRateOut').textContent = cr + '%'; $('closeRateOut').textContent = cl + '%'; $('jobValOut').textContent = fmt(j);
  const chats = v * cr / 100, jobs = chats * cl / 100, rev = jobs * j;
  $('kChats').textContent = nf(chats, 0); $('kJobs').textContent = nf(jobs, 1); $('kRev').textContent = fmt(rev);
  $('kBreak').textContent = `About ${nf(99 / j, 2)} booked jobs a month covers the $99/mo fee (one ${fmt(j)} job covers about ${nf(j / 99, 1)} months).`;
  $('kSetup').textContent = `The $1,000 starting setup is covered by about ${nf(1000 / j, 1)} ${1000 / j <= 1 ? 'job' : 'jobs'} at this job value.`;
}
['visitors', 'chatRate', 'closeRate', 'jobVal'].forEach(id => $(id).addEventListener('input', calc)); calc();

/* ---------- FAQ accordion ---------- */
document.querySelectorAll('.acc-item button').forEach(b => b.addEventListener('click', () => {
  const open = b.getAttribute('aria-expanded') === 'true';
  b.setAttribute('aria-expanded', String(!open)); $(b.getAttribute('aria-controls')).hidden = open;
}));

/* ---------- demo contact form ---------- */
const f = $('form'), notice = $('notice');
const rules = [
  ['fname', v => v.trim().length > 1], ['fbiz', v => v.trim().length > 1],
  ['fphone', v => { const d = v.replace(/\D/g, ''); return d.length === 10 || (d.length === 11 && d[0] === '1'); }],
  ['femail', v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())], ['ftrade', v => !!v]
];
rules.forEach(([id, fn]) => $(id).addEventListener(id === 'ftrade' ? 'change' : 'input', () => { const el = $(id); if (el.closest('.field').classList.contains('invalid') && fn(el.value)) { el.closest('.field').classList.remove('invalid'); el.setAttribute('aria-invalid', 'false'); } }));
f.addEventListener('submit', e => {
  e.preventDefault(); let first = null;
  rules.forEach(([id, fn]) => { const el = $(id), bad = !fn(el.value); el.closest('.field').classList.toggle('invalid', bad); el.setAttribute('aria-invalid', String(bad)); if (bad && !first) first = el; });
  if (first) { notice.textContent = ''; notice.classList.remove('ok'); first.focus(); return; }
  notice.textContent = `Thanks, ${$('fname').value.trim().split(' ')[0]}! This is a demo form, so nothing was sent. To reach me for real, call 520-474-0291 or email QuintenWalters22@outlook.com.`;
  notice.classList.add('ok'); f.reset();
});
})();
