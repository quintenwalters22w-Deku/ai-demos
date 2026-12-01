(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const money = n => '$' + Math.round(n).toLocaleString('en-US');

// Mobile nav
const tog = $('.toggle'), menu = $('#menu');
tog.addEventListener('click', () => { const o = menu.classList.toggle('open'); tog.setAttribute('aria-expanded', o); tog.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); });
$$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); tog.setAttribute('aria-expanded', false); }));

// Example leads (all fictional). plan = scripted outcome
const LEADS = [
 {id:1,name:'Rosa M.',job:'backyard paver patio',short:'Paver patio',quote:4200,days:74,month:'August',plan:'book'},
 {id:2,name:'Dale K.',job:'drip irrigation repair',short:'Drip irrigation',quote:680,days:41,month:'September',plan:'question'},
 {id:3,name:'Priya S.',job:'front-yard desert xeriscape',short:'Xeriscape',quote:5900,days:96,month:'July',plan:'later'},
 {id:4,name:'Tom B.',job:'artificial turf install',short:'Artificial turf',quote:7400,days:58,month:'September',plan:'late'},
 {id:5,name:'Marcus J.',job:'palo verde tree trimming',short:'Tree trimming',quote:540,days:37,month:'September',plan:'stop'},
 {id:6,name:'Elena V.',job:'landscape lighting',short:'Lighting',quote:2300,days:65,month:'August',plan:'followup'},
 {id:7,name:'Greg H.',job:'yearly maintenance plan',short:'Maintenance plan',quote:1980,days:49,month:'September',plan:'none'},
 {id:8,name:'Ana R.',job:'gravel and boulder refresh',short:'Gravel refresh',quote:1450,days:112,month:'July',plan:'lost'}
];
const first = l => l.name.split(' ')[0];

const TONES = {
 friendly: l => `Hi ${first(l)}, it's Mesquite & Stone Landscaping. Just checking in on the ${l.job} we quoted back in ${l.month}. Any questions I can answer? Reply STOP to opt out.`,
 seasonal: l => `Hi ${first(l)}, Mesquite & Stone here. Fall is the best time in Tucson for a ${l.job}, and we can hold the ${l.month} price through November. Want to get on the schedule? Reply STOP to opt out.`,
 direct: l => `Hi ${first(l)}, still interested in the ${l.job} from Mesquite & Stone? Reply YES and we'll book a time. Reply STOP to opt out.`
};
const FOLLOW = [
 null,
 l => `Hi ${first(l)}, one quick follow-up on your ${l.job}. If now's not the right time, just say "later" and we'll check back in the spring.`,
 l => `Last note from us, ${first(l)}: your ${l.job} quote is saved whenever you're ready. Have a great week!`
];

// Render lead picker
const list = $('#leadList');
LEADS.forEach(l => {
  const li = document.createElement('li');
  li.innerHTML = `<label><input type="checkbox" value="${l.id}" checked><span><b>${l.name}</b><span class="lj">${l.short} · ${l.days} days ago</span></span><span class="lq">${money(l.quote)}<small>quoted</small></span></label>`;
  list.appendChild(li);
});
const selected = () => $$('#leadList input:checked').map(i => LEADS.find(l => l.id == i.value));
const tone = () => $('input[name=tone]:checked').value;
const seqLen = () => +$('input[name=seq]:checked').value;
function updateSetup(){
  const s = selected();
  $('#selCount').textContent = `${s.length} of ${LEADS.length} selected`;
  $('#selAll').textContent = s.length === LEADS.length ? 'Clear all' : 'Select all';
  const l = s[0] || LEADS[0];
  $('#pvName').textContent = `(to ${l.name})`;
  $('#preview').textContent = TONES[tone()](l);
  $('#run').disabled = running || !s.length;
}
$('#selAll').addEventListener('click', () => { const all = selected().length === LEADS.length; $$('#leadList input').forEach(i => i.checked = !all); updateSetup(); });
$$('#leadList input, input[name=tone], input[name=seq]').forEach(i => i.addEventListener('change', updateSetup));

// Campaign state
let running = false, timers = [], st, threads = {}, where = {}, tags = {}, selId = null;
const COLS = ['queued','texted','talking','booked','later','optout'];
function resetState(){
  timers.forEach(clearTimeout); timers = []; running = false;
  st = {sent:0, replies:0, booked:0, rev:0, day:0};
  threads = {}; where = {}; tags = {}; selId = null;
  $$('.col .cards').forEach(c => c.innerHTML = '');
  $('#feed').innerHTML = '<li class="empty">Nothing yet. Press "Run recovery campaign".</li>';
  $('#thread').innerHTML = '<p class="empty">Run the campaign, then tap a lead card to read its texts.</p>';
  $('#phWho').textContent = 'Tap any lead card';
  $('#summary').hidden = true; $('#bar').style.width = '0';
  stats(); counts();
}
function stats(){
  $('#sDay').textContent = 'Day ' + Math.floor(st.day);
  $('#sSent').textContent = st.sent; $('#sReplies').textContent = st.replies; $('#sBooked').textContent = st.booked; $('#sRev').textContent = money(st.rev);
}
function counts(){ COLS.forEach(c => { const col = $(`.col[data-col=${c}]`); col.querySelector('h4 b').textContent = col.querySelectorAll('.lc').length; }); }
function move(l, col, tag){
  where[l.id] = col; tags[l.id] = tag;
  let card = $(`.lc[data-id="${l.id}"]`);
  if (!card){ card = document.createElement('button'); card.type = 'button'; card.className = 'lc'; card.dataset.id = l.id; card.addEventListener('click', () => show(l.id)); }
  card.innerHTML = `<b>${l.name}</b><span>${l.short} · ${money(l.quote)}</span><i>${tag}</i>`;
  card.setAttribute('aria-label', `${l.name}, ${l.short}, ${tag}. Show conversation`);
  card.classList.toggle('sel', selId === l.id);
  $(`.col[data-col=${col}] .cards`).appendChild(card);
  card.style.animation = 'none'; card.offsetHeight; card.style.animation = '';
  counts();
}
const dayLabel = d => d < 1 ? 'Day 0' : 'Day ' + Math.floor(d);
function msg(l, who, text, d){
  (threads[l.id] = threads[l.id] || []).push({who, text, d});
  if (selId === l.id) show(l.id);
}
function feed(text, cls, d){
  const f = $('#feed'); const e = f.querySelector('.empty'); if (e) e.remove();
  const li = document.createElement('li'); li.className = cls || ''; li.innerHTML = `${text}<em>${dayLabel(d)} · example</em>`;
  f.prepend(li);
}
function show(id){
  selId = id; const l = LEADS.find(x => x.id == id);
  $$('.lc').forEach(c => c.classList.toggle('sel', c.dataset.id == id));
  $('#phWho').textContent = `${l.name} · ${l.short}`;
  const t = threads[id] || [];
  const body = $('#thread');
  body.innerHTML = t.length ? t.map(m => m.who === 'sys' ? `<p class="tx sys">${m.text}</p>` : `<p class="tx ${m.who}">${m.text}<small>${dayLabel(m.d)}</small></p>`).join('') : '<p class="empty">No texts yet for this lead.</p>';
  body.scrollTop = body.scrollHeight;
}

// Build scripted events for one lead
function script(l, n){
  const ev = [], at = (d, fn) => ev.push({d, fn});
  const send = (d, k) => at(d, () => { st.sent++; msg(l, 'biz', k === 0 ? TONES[tone()](l) : FOLLOW[k](l), d); move(l, 'texted', k === 0 ? 'Text 1 sent' : `Follow-up ${k} sent`); });
  const reply = (d, text) => at(d, () => { st.replies++; msg(l, 'cust', text, d); move(l, 'talking', 'Replied'); feed(`<b>${l.name}</b> replied about the ${l.job}.`, 'reply', d); });
  const offer = d => at(d, () => { st.sent++; msg(l, 'biz', `Great to hear, ${first(l)}! We can come by for a quick walkthrough Tue 9:00 AM or Thu 1:00 PM. Which works?`, d); move(l, 'talking', 'Times offered'); });
  const book = (d, slot) => at(d, () => { msg(l, 'cust', slot === 'Thu' ? 'Thursday at 1 works.' : 'Tuesday 9am is perfect.', d); msg(l, 'biz', `You're booked for ${slot === 'Thu' ? 'Thursday at 1:00 PM' : 'Tuesday at 9:00 AM'}. See you then!`, d); st.sent++; st.booked++; st.rev += l.quote; msg(l, 'sys', 'Added to owner calendar · owner alerted by text', d); move(l, 'booked', `${slot} walkthrough`); feed(`<b>Booked:</b> ${l.name}, ${l.job}, ${slot === 'Thu' ? 'Thu 1:00 PM' : 'Tue 9:00 AM'}. Quoted ${money(l.quote)}.`, 'book', d); });
  const stopSeq = d => at(d, () => msg(l, 'sys', 'Follow-ups stopped automatically', d));
  send(0, 0);
  const follows = k => { for (let i = 1; i < Math.min(n, k + 1); i++) send(i === 1 ? 4 : 10, i); };
  switch (l.plan){
    case 'book': reply(0.6, 'Oh good timing, we were just talking about this. Yes, still interested!'); offer(0.7); book(1.2, 'Thu'); break;
    case 'question': reply(1.1, 'Does that price still include the new timer?'); at(1.2, () => { st.sent++; msg(l, 'biz', 'Yes, the quote includes the new 6-zone timer and labor. Want us to come take care of it?', 1.2); }); at(1.8, () => msg(l, 'cust', 'Ok let\'s do it.', 1.8)); offer(1.9); book(2.3, 'Tue'); break;
    case 'later': reply(2.0, 'Not right now, the budget is tight until spring.'); at(2.1, () => { st.sent++; msg(l, 'biz', 'Totally understand. We\'ll check back in February. Enjoy the fall!', 2.1); msg(l, 'sys', 'Reminder set for February · sequence paused', 2.1); move(l, 'later', 'Check back Feb'); feed(`${l.name} said "not now". Reminder set for February.`, '', 2.1); }); break;
    case 'stop': reply(0.4, 'STOP'); at(0.45, () => { st.replies--; msg(l, 'sys', 'Opted out · number added to do-not-text list', 0.45); move(l, 'optout', 'Never texted again'); feed(`${l.name} opted out. No more texts will be sent.`, 'stop', 0.45); }); break;
    case 'followup': follows(1); reply(4.5, 'Sorry, been a crazy month! Yes, I still want the lighting done before the holidays.'); offer(4.6); book(5.1, 'Tue'); break;
    case 'late': follows(2); if (n >= 3){ reply(10.6, 'Thanks for not giving up on us! Ready to move forward on the turf.'); offer(10.7); book(11.2, 'Thu'); } else at(8, () => { msg(l, 'sys', 'No reply · sequence finished', 8); move(l, 'later', 'No reply'); }); break;
    case 'none': follows(2); at(n >= 3 ? 13 : 8, () => { msg(l, 'sys', 'No reply · sequence finished, kept for the spring list', n >= 3 ? 13 : 8); move(l, 'later', 'No reply'); }); break;
    case 'lost': reply(3.2, 'We ended up going with someone else, but thanks for following up.'); at(3.3, () => { st.sent++; msg(l, 'biz', `Thanks for letting us know, ${first(l)}. We\'re here if you ever need us!`, 3.3); msg(l, 'sys', 'Marked lost · follow-ups stopped', 3.3); move(l, 'later', 'Went elsewhere'); feed(`${l.name} chose another company. Marked lost, no more texts.`, '', 3.3); }); break;
  }
  return ev;
}

function run(){
  const s = selected(); if (!s.length) return;
  resetState(); running = true;
  $('#run').disabled = true; $('#reset').disabled = false;
  $$('.setup input, #speed').forEach(i => i.disabled = true);
  const n = seqLen(), end = n >= 3 ? 14 : 9;
  s.forEach(l => move(l, 'queued', 'Ready'));
  feed(`Campaign started: ${s.length} old estimates, ${$('input[name=tone]:checked').nextElementSibling.textContent.toLowerCase()} tone. Texts go out between 9 AM and 6 PM only.`, '', 0);
  const evs = [];
  s.forEach((l, i) => script(l, n).forEach(e => evs.push({d: e.d + (e.d === 0 ? i * 0.06 : 0), fn: e.fn})));
  evs.sort((a, b) => a.d - b.d);
  const msPerDay = 1500 / +$('#speed').value;
  evs.forEach(e => timers.push(setTimeout(() => { st.day = Math.max(st.day, e.d); e.fn(); stats(); }, e.d * msPerDay + 300)));
  for (let d = 1; d <= end; d++) timers.push(setTimeout(() => { st.day = Math.max(st.day, d); $('#bar').style.width = (d / end * 100) + '%'; stats(); }, d * msPerDay + 300));
  timers.push(setTimeout(() => finish(s, end), end * msPerDay + 600));
  if (!selId) show(s[0].id);
}
function finish(s, end){
  running = false; $('#bar').style.width = '100%';
  const sum = $('#summary');
  const rate = s.length ? Math.round(st.booked / s.length * 100) : 0;
  sum.innerHTML = `<h3>${end}-day campaign complete (example)</h3>
   <div><b>${s.length}</b>old estimates worked</div><div><b>${st.sent}</b>texts sent automatically</div>
   <div><b>${st.booked} (${rate}%)</b>walkthroughs booked</div><div><b>${money(st.rev)}</b>quoted value of booked jobs</div>
   <p>The owner touched none of this. Every opt-out was honored and nobody was texted after replying. All names, replies and figures are fictional example content.</p>`;
  sum.hidden = false;
  feed(`<b>Campaign finished.</b> ${st.booked} booked, ${money(st.rev)} in quoted work back on the calendar.`, 'book', end);
}
$('#run').addEventListener('click', run);
$('#reset').addEventListener('click', () => { resetState(); $$('.setup input, #speed').forEach(i => i.disabled = false); $('#reset').disabled = true; updateSetup(); });

// Calculator
function calc(){
  const q = Math.max(0, +$('#cQuotes').value || 0), j = Math.max(0, +$('#cJob').value || 0), r = Math.min(100, Math.max(0, +$('#cRate').value || 0));
  const jobs = q * r / 100, rev = jobs * j;
  $('#cJobs').textContent = jobs.toFixed(1); $('#cRev').textContent = money(rev);
  $('#cNote').textContent = rev > 0 ? `One won-back job at ${money(j)} covers about ${Math.floor(j / 99)} months of the $99 monthly fee. Your real results will vary.` : 'Enter your numbers to see an estimate.';
}
['#cQuotes','#cJob','#cRate'].forEach(s => $(s).addEventListener('input', calc));

resetState(); updateSetup(); calc();
})();
