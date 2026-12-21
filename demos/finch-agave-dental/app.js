/* Finch & Agave Dental Studio — recall & booking texts demo (example). Runs entirely in the browser. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fast = $('#fast');
  const wait = (ms) => new Promise(res => setTimeout(res, (fast.checked || reduce) ? Math.min(ms, 60) : ms));

  /* ---------- Schedule ---------- */
  const DAYS = [
    { k: 'Mon', d: 'Jan 4' }, { k: 'Tue', d: 'Jan 5' }, { k: 'Wed', d: 'Jan 6' },
    { k: 'Thu', d: 'Jan 7' }, { k: 'Fri', d: 'Jan 8' }
  ];
  const TIMES = ['8:00 AM', '9:00 AM', '10:00 AM', '11:30 AM', '1:30 PM', '3:00 PM'];
  // example taken slots (hygienist already booked)
  const TAKEN = new Set(['Mon-8:00 AM', 'Mon-10:00 AM', 'Mon-1:30 PM', 'Tue-11:30 AM', 'Tue-1:30 PM', 'Wed-8:00 AM', 'Wed-10:00 AM', 'Thu-9:00 AM', 'Thu-3:00 PM', 'Fri-8:00 AM', 'Fri-9:00 AM', 'Fri-1:30 PM', 'Tue-3:00 PM', 'Wed-3:00 PM', 'Thu-11:30 AM', 'Fri-11:30 AM', 'Mon-3:00 PM', 'Tue-8:00 AM', 'Wed-11:30 AM', 'Fri-3:00 PM', 'Mon-11:30 AM', 'Thu-8:00 AM']);
  const sid = (day, t) => day + '-' + t;
  const label = (s) => DAYS.find(d => d.k === s.day).k + ', ' + DAYS.find(d => d.k === s.day).d + ' at ' + s.t;
  const shortLabel = (s) => s.day + ' ' + s.t;

  let slots = {};   // id -> {state, who}
  let priyaSlot = { day: 'Thu', t: '1:30 PM' };

  function initSlots() {
    slots = {};
    DAYS.forEach(d => TIMES.forEach(t => {
      const id = sid(d.k, t);
      slots[id] = { state: TAKEN.has(id) ? 'busy' : 'open', who: '' };
    }));
    slots[sid(priyaSlot.day, priyaSlot.t)] = { state: 'book', who: 'Priya S.' };
  }
  function openSlots() {
    const out = [];
    DAYS.forEach(d => TIMES.forEach(t => { if (slots[sid(d.k, t)].state === 'open') out.push({ day: d.k, t }); }));
    return out;
  }
  function setSlot(s, state, who, flash) {
    slots[sid(s.day, s.t)] = { state, who: who || '' , flash: !!flash };
    renderSchedule();
  }
  function renderSchedule() {
    const g = $('#schedGrid');
    g.innerHTML = '';
    DAYS.forEach(d => {
      const h = document.createElement('div');
      h.className = 'day-h'; h.innerHTML = d.k + '<small>' + d.d + '</small>';
      g.appendChild(h);
    });
    TIMES.forEach(t => DAYS.forEach(d => {
      const s = slots[sid(d.k, t)];
      const el = document.createElement('div');
      el.className = 'slot s-' + s.state + (s.flash ? ' s-new' : '');
      el.dataset.slot = sid(d.k, t);
      const txt = { open: 'Open', busy: 'Taken', held: 'Held', book: 'Booked', moved: 'Freed up' }[s.state];
      el.innerHTML = '<b>' + t + '</b><small>' + (s.who ? esc(s.who) : txt) + '</small>';
      el.setAttribute('aria-label', d.k + ' ' + t + ': ' + (s.who ? txt + ', ' + s.who : txt));
      el.title = d.k + ' ' + t + ' · ' + (s.who ? txt + ' · ' + s.who : txt);
      g.appendChild(el);
    }));
    const open = openSlots().length;
    const booked = Object.values(slots).filter(s => s.state === 'book').length;
    $('#schedSum').textContent = 'Open hygiene slots next week: ' + open + ' · Booked: ' + booked;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ---------- Patients ---------- */
  const PATIENTS = {
    dana: { name: 'Dana W.', first: 'Dana', av: 'D', sub: 'Existing patient · cleaning due · example', visit: 'Cleaning + checkup (recall)', kind: 'recall' },
    marcus: { name: 'Marcus T.', first: 'Marcus', av: 'M', sub: 'New patient · asked about a first visit · example', visit: 'New-patient exam + cleaning', kind: 'new' },
    priya: { name: 'Priya S.', first: 'Priya', av: 'P', sub: 'Existing patient · visit on Thursday · example', visit: 'Cleaning + checkup', kind: 'confirm' },
    leo: { name: 'Leo M.', first: 'Leo', av: 'L', sub: 'Existing patient · cleaning due · example', visit: 'Cleaning + checkup (recall)', kind: 'recall' },
    sam: { name: 'Sam K.', first: 'Sam', av: 'S', sub: 'Existing patient · cleaning due · example', visit: 'Cleaning + checkup (recall)', kind: 'recall' }
  };
  const OPENERS = {
    dana: (o) => 'Hi Dana, it\'s Finch & Agave Dental Studio. It\'s been about 8 months since your last cleaning, and you\'re due! We have a few openings next week:\n' + offerText(o) + '\nReply 1, 2 or 3 to book, or tell us a day that works. Reply STOP to opt out.',
    leo: (o) => 'Hi Leo, it\'s Finch & Agave Dental Studio. You\'re due for your 6-month cleaning. Here are a few openings next week:\n' + offerText(o) + '\nReply 1, 2 or 3 to book. Reply STOP to opt out.',
    sam: (o) => 'Hi Sam, it\'s Finch & Agave Dental Studio. It\'s time for your next cleaning! Openings next week:\n' + offerText(o) + '\nReply 1, 2 or 3 to book. Reply STOP to opt out.',
    marcus: () => 'Hi Marcus! Thanks for reaching out to Finch & Agave Dental Studio. We\'d love to see you for a new-patient visit. Are you looking for a checkup and cleaning, or is something bothering you?',
    priya: () => 'Hi Priya, this is a reminder from Finch & Agave Dental Studio: you have a cleaning on ' + label(priyaSlot) + '. Reply C to confirm, R to reschedule, or X to cancel.'
  };
  const AUTOPLAY = {
    dana: ['2', 'C'],
    marcus: ['Checkup and cleaning', '1', 'C'],
    priya: ['R', '2', 'C'],
    leo: ['my back tooth has been hurting for two days'],
    sam: ['STOP']
  };
  function offerText(o) { return o.map((s, i) => (i + 1) + ') ' + label(s)).join('\n'); }

  /* ---------- State ---------- */
  let run = 0;           // increments on every reset/patient change; async steps check it
  let cur = null;        // patient key
  let st = {};
  let autoplay = false;

  function freshState() {
    return { phase: 'idle', offers: [], held: null, booked: null, urgent: false, optedOut: false, step: 0, newReason: '' };
  }

  const msgs = $('#msgs'), quick = $('#quick'), input = $('#msgIn'), sendBtn = $('.send');

  function addMsg(who, text, meta) {
    const li = document.createElement('li');
    li.className = 'msg ' + who;
    const p = document.createElement('p'); p.textContent = text;
    li.appendChild(p);
    if (meta) { const s = document.createElement('small'); s.textContent = meta; li.appendChild(s); }
    msgs.appendChild(li);
    msgs.scrollTop = msgs.scrollHeight;
    return li;
  }
  function showTyping(who) {
    const li = document.createElement('li');
    li.className = 'msg typing ' + who;
    li.setAttribute('aria-hidden', 'true');
    li.innerHTML = '<p><i></i><i></i><i></i></p>';
    msgs.appendChild(li); msgs.scrollTop = msgs.scrollHeight;
    return li;
  }
  async function office(text, myRun, meta) {
    const t = showTyping('office');
    await wait(900);
    t.remove();
    if (myRun !== run) return false;
    addMsg('office', text, meta || 'Finch & Agave · automated text (example)');
    return true;
  }
  async function patientAuto(text, myRun) {
    const t = showTyping('patient');
    await wait(1100);
    t.remove();
    if (myRun !== run) return false;
    addMsg('patient', text, PATIENTS[cur].first + ' (example)');
    return true;
  }

  function setQuick(list) {
    quick.innerHTML = '';
    list.forEach(q => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = q.label; b.dataset.v = q.value;
      b.addEventListener('click', () => patientSays(q.value, q.label));
      quick.appendChild(b);
    });
  }
  function lockInput(locked) { input.disabled = locked; sendBtn.disabled = locked; }

  function setSteps(n, opts = {}) {
    $$('#steps li').forEach((li, i) => {
      li.classList.toggle('done', i < n && !(opts.skipFrom !== undefined && i >= opts.skipFrom));
      li.classList.toggle('now', i === n && !opts.stopped);
      li.classList.toggle('skipped', opts.skipFrom !== undefined && i >= opts.skipFrom);
    });
  }
  function card(o) {
    if ('status' in o) { const s = $('#lStatus'); s.textContent = o.status; s.className = 'score ' + (o.cls || 's-none'); }
    if ('name' in o) $('#lName').textContent = o.name;
    if ('visit' in o) $('#lVisit').textContent = o.visit;
    if ('appt' in o) $('#lAppt').textContent = o.appt;
    if ('rem' in o) $('#lRem').textContent = o.rem;
    if ('next' in o) $('#lNext').textContent = o.next;
    if ('alert' in o) { $('#lAlert').textContent = o.alert; $('#alertBox').classList.toggle('hot', !!o.hot); }
  }

  /* ---------- Offer helpers ---------- */
  function pickOffers(pref) {
    // pref: {day?, part?} ; choose up to 3 open slots, spread across days
    let pool = openSlots();
    if (pref && pref.day) { const d = pool.filter(s => s.day === pref.day); if (d.length) pool = d; }
    if (pref && pref.part) {
      const isPm = s => /PM/.test(s.t);
      const p = pool.filter(s => pref.part === 'pm' ? isPm(s) : !isPm(s));
      if (p.length) pool = p;
    }
    const out = [], usedDays = new Set();
    for (const s of pool) { if (out.length < 3 && !usedDays.has(s.day)) { out.push(s); usedDays.add(s.day); } }
    for (const s of pool) { if (out.length < 3 && !out.includes(s)) out.push(s); }
    if (out.length < 3) for (const s of openSlots()) { if (out.length < 3 && !out.includes(s)) out.push(s); }
    return out.sort((a, b) => DAYS.findIndex(d => d.k === a.day) - DAYS.findIndex(d => d.k === b.day));
  }
  function offerButtons() {
    const list = st.offers.map((s, i) => ({ label: (i + 1) + ' · ' + shortLabel(s), value: String(i + 1) }));
    list.push({ label: 'None of these work', value: 'none of these work' });
    if (st.phase === 'confirm') return [{ label: 'C · Confirm', value: 'C' }, { label: 'R · Reschedule', value: 'R' }, { label: 'X · Cancel', value: 'X' }];
    list.push({ label: 'STOP', value: 'STOP' });
    return list;
  }

  /* ---------- Flow ---------- */
  async function startPatient(key) {
    run++; const myRun = run;
    cur = key; st = freshState(); autoplay = false;
    initSlots(); renderSchedule();
    msgs.innerHTML = ''; setQuick([]); lockInput(true);
    $$('.path').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === key)));
    const P = PATIENTS[key];
    $('#chatAv').textContent = P.av; $('#chatName').textContent = P.name; $('#chatSub').textContent = P.sub;
    card({ status: 'Reminder sent', cls: 's-wait', name: P.name, visit: P.visit, appt: '—', rem: '—', next: 'Waiting for reply', alert: 'Nothing needs a person right now.', hot: false });
    setSteps(1);

    if (key === 'marcus') {
      addMsg('sys', 'Marcus filled out the "Request a visit" form on the website at 8:52 PM (example).');
      if (!await office(OPENERS.marcus(), myRun)) return;
      st.phase = 'newReason';
      card({ status: 'New inquiry', cls: 's-wait', next: 'Asking what the visit is for' });
      setQuick([{ label: 'Checkup and cleaning', value: 'Checkup and cleaning' }, { label: 'Something is bothering me', value: 'Something is bothering me' }, { label: 'STOP', value: 'STOP' }]);
    } else if (key === 'priya') {
      addMsg('sys', 'Two days before Priya\'s appointment, the reminder goes out automatically (example).');
      if (!await office(OPENERS.priya(), myRun)) return;
      st.phase = 'priyaConfirm'; st.booked = priyaSlot;
      card({ status: 'Awaiting confirmation', cls: 's-wait', appt: label(priyaSlot), rem: 'Reminder sent 2 days before', next: 'Waiting for C, R or X' });
      setSteps(3);
      setQuick([{ label: 'C · Confirm', value: 'C' }, { label: 'R · Reschedule', value: 'R' }, { label: 'X · Cancel', value: 'X' }, { label: 'STOP', value: 'STOP' }]);
    } else {
      addMsg('sys', 'Weekly recall check: ' + P.first + ' is due for a cleaning. Reminder sent at 10:15 AM (example).');
      st.offers = pickOffers();
      if (!await office(OPENERS[key](st.offers), myRun)) return;
      st.phase = 'offer';
      setQuick(offerButtons());
    }
    if (myRun !== run) return;
    lockInput(false);
    input.placeholder = 'Reply as ' + P.first + '… (or STOP)';
  }

  async function optOut(myRun) {
    st.phase = 'done'; st.optedOut = true;
    setQuick([]);
    if (!await office('You\'re opted out of texts from Finch & Agave Dental Studio and won\'t get more reminders. Reply START anytime to opt back in.', myRun)) return;
    addMsg('sys', 'Opt-out saved (example). No more automated texts go to this number.');
    card({ status: 'Opted out', cls: 's-out', appt: '—', rem: 'None · opted out', next: 'Office can call instead if appropriate', alert: PATIENTS[cur].first + ' opted out of texts. Removed from recall and reminder lists.', hot: false });
    setSteps(2, { skipFrom: 2, stopped: true });
    lockInput(true);
  }

  async function urgent(myRun, said) {
    st.phase = 'done'; st.urgent = true;
    setQuick([]);
    if (!await office('Thanks for telling us, ' + PATIENTS[cur].first + '. I\'m letting our front desk know right now so someone from our team can reach out to you. If you have severe swelling, trouble breathing or swallowing, or bleeding that won\'t stop, please seek emergency care right away.', myRun)) return;
    addMsg('sys', 'Urgent reply flagged to the front desk (example). No automated booking.');
    card({ status: 'Urgent · needs a person', cls: 's-urgent', appt: st.booked ? label(st.booked) : '—', next: 'Front desk calls ' + PATIENTS[cur].first + ' today', alert: 'URGENT: ' + PATIENTS[cur].name + ' replied "' + said.slice(0, 80) + '". Please call them today. Recall texts paused for this patient.', hot: true });
    setSteps(2, { skipFrom: 2, stopped: true });
    lockInput(true);
  }

  async function hold(slot, myRun) {
    st.held = slot; st.phase = 'hold';
    setSlot(slot, 'held', PATIENTS[cur].first + ' · held');
    setSteps(3);
    card({ status: 'Slot held', cls: 's-wait', appt: label(slot) + ' (held)', next: 'Waiting for patient to confirm' });
    if (!await office('Great! I\'m holding ' + label(slot) + ' for you' + (PATIENTS[cur].kind === 'new' ? ' for a new-patient exam and cleaning' : '') + '. Reply C to confirm, or tell me if you\'d like a different time.', myRun)) return;
    setQuick([{ label: 'C · Confirm', value: 'C' }, { label: 'Pick a different time', value: 'different time' }, { label: 'STOP', value: 'STOP' }]);
  }

  async function book(myRun) {
    const slot = st.held;
    const prev = st.booked && !(st.booked.day === slot.day && st.booked.t === slot.t) ? st.booked : null;
    if (prev) setSlot(prev, 'moved', 'Freed up');
    setSlot(slot, 'book', PATIENTS[cur].name, true);
    st.booked = slot; st.held = null; st.phase = 'booked';
    setSteps(4);
    card({ status: 'Booked', cls: 's-book', appt: label(slot), next: 'Send reminders before the visit' });
    const extra = PATIENTS[cur].kind === 'new' ? ' Please arrive 15 minutes early so we can finish your new-patient forms.' : '';
    if (!await office('You\'re booked for ' + label(slot) + ' with Jamie, RDH.' + extra + ' We\'ll text you a reminder 2 days before. Need to change it? Just reply R.', myRun)) return;
    await wait(700);
    if (myRun !== run) return;
    addMsg('sys', 'Reminders scheduled: 2 days before and 2 hours before the visit (example).');
    setSteps(5);
    card({ status: prev ? 'Rescheduled' : 'Booked & confirmed', cls: 's-book', rem: '2 days before + 2 hours before', next: 'Nothing needed · on the schedule' });
    setQuick([{ label: 'R · Reschedule', value: 'R' }, { label: 'X · Cancel', value: 'X' }]);
  }

  async function offerAgain(myRun, pref, intro) {
    if (st.held) { setSlot(st.held, 'open', ''); st.held = null; }
    st.offers = pickOffers(pref);
    st.phase = 'offer';
    setSteps(2);
    if (!await office((intro || 'No problem. Here are some other openings:') + '\n' + offerText(st.offers) + '\nReply 1, 2 or 3.', myRun)) return;
    card({ status: 'Choosing a time', cls: 's-wait', next: 'Waiting for patient to pick a time' });
    setQuick(offerButtons());
  }

  function parseChoice(t) {
    const m = t.trim().match(/^(?:option\s*)?([123])\b|^the (first|second|third)\b/);
    if (!m) return -1;
    if (m[1]) return Number(m[1]) - 1;
    return { first: 0, second: 1, third: 2 }[m[2]];
  }
  function parsePref(t) {
    const pref = {};
    const days = { mon: 'Mon', monday: 'Mon', tue: 'Tue', tues: 'Tue', tuesday: 'Tue', wed: 'Wed', wednesday: 'Wed', thu: 'Thu', thur: 'Thu', thurs: 'Thu', thursday: 'Thu', fri: 'Fri', friday: 'Fri' };
    for (const w of t.toLowerCase().split(/[^a-z]+/)) if (days[w]) pref.day = days[w];
    if (/afternoon|evening|after lunch|\bpm\b|later in the day/.test(t.toLowerCase())) pref.part = 'pm';
    else if (/morning|\bam\b|early/.test(t.toLowerCase())) pref.part = 'am';
    return (pref.day || pref.part) ? pref : null;
  }
  const isStop = t => /^\s*(stop|unsubscribe|stopall|cancel texts|opt out|quit)\s*$/i.test(t);
  const isUrgent = t => /\b(pain|hurts?|hurting|ache|aching|swollen|swelling|broke|broken|cracked|chipped|bleeding|emergency|abscess|knocked out)\b/i.test(t);
  const isPerson = t => /\b(call me|talk to (a|someone)|speak to|person|human|front desk)\b/i.test(t);
  const yes = t => /^\s*(c|confirm(ed)?|yes|y|yep|yeah|ok(ay)?|sure|sounds good|that works|perfect)\b/i.test(t);

  async function handle(text, myRun) {
    const t = text.trim();
    const low = t.toLowerCase();
    if (st.phase === 'done' && st.optedOut) {
      if (/^\s*start\s*$/i.test(t)) {
        st.optedOut = false;
        if (!await office('You\'re opted back in to texts from Finch & Agave Dental Studio. We\'ll include you in the next recall reminder.', myRun)) return;
        card({ status: 'Opted back in', cls: 's-wait', rem: '—', next: 'Included in next weekly recall' });
        setQuick([]); lockInput(true);
      }
      return;
    }
    if (isStop(t) && st.phase !== 'done') return optOut(myRun);
    if (isUrgent(t)) return urgent(myRun, t);
    if (isPerson(t)) {
      setQuick([]);
      if (!await office('Of course! I\'ll have someone from our front desk call you. What\'s a good time to reach you?', myRun)) return;
      st.phase = 'done';
      card({ status: 'Wants a call', cls: 's-urgent', next: 'Front desk calls ' + PATIENTS[cur].first, alert: PATIENTS[cur].name + ' asked for a call from the front desk.', hot: true });
      lockInput(true);
      return;
    }

    switch (st.phase) {
      case 'newReason': {
        if (/bother|problem|issue|clean|check|exam|visit|new|yes|first/.test(low)) {
          st.newReason = /bother|problem|issue/.test(low) ? 'Something bothering them' : 'Checkup and cleaning';
          card({ visit: st.newReason === 'Checkup and cleaning' ? 'New-patient exam + cleaning' : 'New patient · front desk to check', next: 'Offering open times' });
          if (st.newReason !== 'Checkup and cleaning') {
            return urgent(myRun, t);
          }
          st.offers = pickOffers();
          st.phase = 'offer'; setSteps(2);
          if (!await office('Perfect. Here are a few openings for new patients next week:\n' + offerText(st.offers) + '\nReply 1, 2 or 3 to book.', myRun)) return;
          setQuick(offerButtons());
        } else {
          if (!await office('Happy to help! Are you looking for a checkup and cleaning, or is something bothering you?', myRun)) return;
          setQuick([{ label: 'Checkup and cleaning', value: 'Checkup and cleaning' }, { label: 'Something is bothering me', value: 'Something is bothering me' }, { label: 'STOP', value: 'STOP' }]);
        }
        return;
      }
      case 'offer': {
        const i = parseChoice(t);
        if (i >= 0 && st.offers[i]) return hold(st.offers[i], myRun);
        if (i >= 0) { if (!await office('Sorry, please reply 1, 2 or 3 to pick one of the times above.', myRun)) return; setQuick(offerButtons()); return; }
        const pref = parsePref(t);
        if (pref) return offerAgain(myRun, pref, 'Sure! Here are some openings that might fit:');
        if (/none|other|different|no\b|nope|can't|cant|later|next week/.test(low)) return offerAgain(myRun, null, 'No problem. Here are a few more openings:');
        if (!await office('Sorry, I didn\'t quite catch that. Reply 1, 2 or 3 to pick a time, or tell me a day that works (like "Wednesday afternoon").', myRun)) return;
        setQuick(offerButtons());
        return;
      }
      case 'hold': {
        if (yes(t)) return book(myRun);
        if (/different|other|change|another|no\b|nope/.test(low)) return offerAgain(myRun, parsePref(t));
        const pref = parsePref(t);
        if (pref) return offerAgain(myRun, pref, 'Sure! Here are some openings that might fit:');
        const i = parseChoice(t);
        if (i >= 0 && st.offers[i]) return hold(st.offers[i], myRun);
        if (!await office('Just reply C to confirm ' + label(st.held) + ', or tell me if you\'d like a different time.', myRun)) return;
        setQuick([{ label: 'C · Confirm', value: 'C' }, { label: 'Pick a different time', value: 'different time' }, { label: 'STOP', value: 'STOP' }]);
        return;
      }
      case 'priyaConfirm': {
        if (yes(t)) {
          st.phase = 'done'; setQuick([]);
          setSlot(priyaSlot, 'book', 'Priya S. ✓', true);
          if (!await office('Thanks, Priya! You\'re confirmed for ' + label(priyaSlot) + '. See you then!', myRun)) return;
          addMsg('sys', 'Second reminder scheduled for 2 hours before the visit (example).');
          setSteps(5);
          card({ status: 'Confirmed', cls: 's-book', rem: '2 hours before', next: 'Nothing needed · confirmed' });
          lockInput(true);
          return;
        }
        if (/^\s*r\b|resched|move|change|different/.test(low)) {
          st.phase = 'resched';
          st.offers = pickOffers();
          if (!await office('No problem, Priya. Here are some other openings next week:\n' + offerText(st.offers) + '\nReply 1, 2 or 3. Your Thursday time stays booked until you pick a new one.', myRun)) return;
          st.phase = 'offer';
          card({ status: 'Rescheduling', cls: 's-wait', next: 'Waiting for new time' });
          setSteps(2);
          setQuick(offerButtons());
          return;
        }
        if (/^\s*x\b|cancel/.test(low)) return cancelFlow(myRun);
        if (!await office('Please reply C to confirm, R to reschedule, or X to cancel.', myRun)) return;
        setQuick([{ label: 'C · Confirm', value: 'C' }, { label: 'R · Reschedule', value: 'R' }, { label: 'X · Cancel', value: 'X' }, { label: 'STOP', value: 'STOP' }]);
        return;
      }
      case 'booked': {
        if (/^\s*r\b|resched|move|change|different/.test(low)) {
          const keep = st.booked;
          st.offers = pickOffers(parsePref(t));
          st.phase = 'offer';
          if (!await office('Sure! Here are some other openings:\n' + offerText(st.offers) + '\nReply 1, 2 or 3. Your current time (' + shortLabel(keep) + ') stays booked until you pick a new one.', myRun)) return;
          card({ status: 'Rescheduling', cls: 's-wait', next: 'Waiting for new time' });
          setQuick(offerButtons());
          return;
        }
        if (/^\s*x\b|cancel/.test(low)) return cancelFlow(myRun);
        if (!await office('You\'re all set for ' + label(st.booked) + '. Reply R to reschedule or X to cancel.', myRun)) return;
        setQuick([{ label: 'R · Reschedule', value: 'R' }, { label: 'X · Cancel', value: 'X' }]);
        return;
      }
      case 'cancelled': {
        const i = parseChoice(t);
        if (i >= 0 && st.offers[i]) { st.booked = null; return hold(st.offers[i], myRun); }
        if (yes(t) || /rebook|book/.test(low)) { return; }
        return;
      }
    }
  }

  async function cancelFlow(myRun) {
    if (st.booked) setSlot(st.booked, 'moved', 'Freed up');
    st.booked = null; st.phase = 'cancelled';
    st.offers = pickOffers();
    if (!await office('Your appointment is cancelled. Would you like to rebook? Here are some openings:\n' + offerText(st.offers) + '\nReply 1, 2 or 3, or we\'ll check back in a few weeks.', myRun)) return;
    addMsg('sys', 'Freed slot goes back to the schedule and can be offered to patients on the recall list (example).');
    card({ status: 'Cancelled', cls: 's-wait', appt: 'Cancelled', rem: 'Stopped', next: 'Offer rebooking · slot freed' });
    setSteps(2);
    setQuick(st.offers.map((s, i) => ({ label: (i + 1) + ' · ' + shortLabel(s), value: String(i + 1) })));
  }

  let busy = false;
  async function patientSays(value, shown) {
    if (!cur || busy) return;
    if (st.phase === 'done' && !(st.optedOut && /^\s*start\s*$/i.test(value))) return;
    busy = true;
    const myRun = run;
    autoplay = false;
    setQuick([]); lockInput(true);
    addMsg('patient', shown || value, PATIENTS[cur].first + ' (example)');
    if (st.step < 2) { st.step = 2; if (st.phase !== 'priyaConfirm') setSteps(2); }
    await handle(value, myRun);
    if (myRun === run) {
      busy = false;
      if (!(st.phase === 'done' && !st.optedOut) && !(st.phase === 'done' && st.optedOut)) lockInput(false);
      if (st.phase === 'done' && st.optedOut) { lockInput(false); setQuick([{ label: 'START', value: 'START' }]); }
    } else busy = false;
  }

  /* ---------- Auto-play ---------- */
  async function playAuto() {
    if (!cur) return;
    const key = cur;
    await startPatient(key);
    const myRun = run;
    autoplay = true;
    for (const reply of AUTOPLAY[key]) {
      await wait(1300);
      if (myRun !== run || !autoplay) return;
      if (!await patientAuto(reply, myRun)) return;
      setQuick([]); lockInput(true);
      if (st.step < 2) { st.step = 2; if (st.phase !== 'priyaConfirm') setSteps(2); }
      await handle(reply, myRun);
      if (myRun !== run) return;
      busy = false;
      if (st.phase !== 'done') lockInput(false);
    }
    autoplay = false;
  }

  /* ---------- Wiring: demo ---------- */
  $$('.path').forEach(b => b.addEventListener('click', () => { busy = false; startPatient(b.dataset.p); }));
  $('#autoBtn').addEventListener('click', () => { busy = false; playAuto(); });
  $('#reset').addEventListener('click', () => { busy = false; startPatient(cur || 'dana'); });
  $('#composer').addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) return;
    input.value = '';
    patientSays(v, v);
  });

  /* ---------- Recall list run ---------- */
  const RECALL = [
    { n: 'Dana W.', last: 'Apr 2026', res: 'booked', slot: { day: 'Wed', t: '1:30 PM' }, txt: 'Booked Wed 1:30 PM' },
    { n: 'Owen B.', last: 'May 2026', res: 'later', txt: 'Replied "next month" · follow-up set' },
    { n: 'Harriet J.', last: 'Mar 2026', res: 'booked', slot: { day: 'Tue', t: '10:00 AM' }, txt: 'Booked Tue 10:00 AM' },
    { n: 'Chris P.', last: 'Jun 2026', res: 'none', txt: 'No reply · one follow-up in 7 days' },
    { n: 'Mina A.', last: 'Feb 2026', res: 'booked', slot: { day: 'Fri', t: '10:00 AM' }, txt: 'Booked Fri 10:00 AM' },
    { n: 'Victor L.', last: 'May 2026', res: 'out', txt: 'Replied STOP · opted out' },
    { n: 'Elena R.', last: 'Apr 2026', res: 'booked', slot: { day: 'Mon', t: '9:00 AM' }, txt: 'Booked Mon 9:00 AM' },
    { n: 'Gabe F.', last: 'Jun 2026', res: 'later', txt: 'Asked to be called · front desk alerted' }
  ];
  const STATUS = { booked: ['Booked', 'booked'], later: ['Follow-up', 'later'], none: ['No reply yet', 'none'], out: ['Opted out', 'out'] };
  let runId = 0;
  function renderRecall(states) {
    const tb = $('#recallBody'); tb.innerHTML = '';
    RECALL.forEach((r, i) => {
      const s = states[i];
      const tr = document.createElement('tr');
      const [lab, cls] = s === 'due' ? ['Due', ''] : s === 'sent' ? ['Reminder sent', 'sent'] : STATUS[r.res];
      tr.innerHTML = '<td>' + esc(r.n) + '</td><td>' + r.last + '</td><td><span class="st ' + cls + '">' + lab + '</span></td><td>' + (s === 'done' ? esc(r.txt) : '—') + '</td>';
      tb.appendChild(tr);
    });
  }
  function recallSummary(states) {
    const contacted = states.filter(s => s !== 'due').length;
    const booked = RECALL.filter((r, i) => states[i] === 'done' && r.res === 'booked').length;
    const out = RECALL.filter((r, i) => states[i] === 'done' && r.res === 'out').length;
    $('#runSum').textContent = RECALL.length + ' example patients due · ' + contacted + ' contacted · ' + booked + ' booked · ' + out + ' opted out';
  }
  function resetRecall() { runId++; const s = RECALL.map(() => 'due'); renderRecall(s); recallSummary(s); $('#runBtn').disabled = false; }
  $('#runReset').addEventListener('click', resetRecall);
  $('#runBtn').addEventListener('click', async () => {
    resetRecall();
    const my = runId;
    $('#runBtn').disabled = true;
    const states = RECALL.map(() => 'due');
    for (let i = 0; i < RECALL.length; i++) {
      states[i] = 'sent'; renderRecall(states); recallSummary(states);
      await wait(650); if (my !== runId) return;
      states[i] = 'done'; renderRecall(states); recallSummary(states);
      await wait(350); if (my !== runId) return;
    }
    $('#runBtn').disabled = false;
    $('#runBtn').textContent = '↻ Run it again';
  });

  /* ---------- Calculator ---------- */
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  function calc() {
    const due = +$('#cDue').value, un = +$('#cUn').value / 100, back = +$('#cBack').value / 100, val = +$('#cVal').value;
    $('#oDue').textContent = due; $('#oUn').textContent = Math.round(un * 100) + '%'; $('#oBack').textContent = Math.round(back * 100) + '%'; $('#oVal').textContent = money(val);
    const unbooked = due * un, recovered = unbooked * back, rev = recovered * val;
    $('#rUn').textContent = Math.round(unbooked);
    $('#rBack').textContent = Math.round(recovered);
    $('#rRev').textContent = money(rev);
    const be = Math.max(1, Math.ceil(99 / val));
    $('#rBe').textContent = be + (be === 1 ? ' visit' : ' visits');
    $('#rSum').textContent = 'Example: about ' + Math.round(recovered) + ' extra cleanings a month at ' + money(val) + ' each. Your own numbers will be different; these are assumptions you can change.';
  }
  $$('#calcForm input').forEach(i => i.addEventListener('input', calc));

  /* ---------- FAQ ---------- */
  $$('#acc button').forEach((b, idx, all) => {
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      document.getElementById(b.getAttribute('aria-controls')).hidden = open;
    });
    b.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowDown') j = (idx + 1) % all.length;
      if (e.key === 'ArrowUp') j = (idx - 1 + all.length) % all.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = all.length - 1;
      if (j !== null) { e.preventDefault(); all[j].focus(); }
    });
  });

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('#menuBtn'), nav = $('#nav');
  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }));

  /* ---------- Contact form (demo only) ---------- */
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    let ok = true, firstBad = null;
    const check = (id, test, msg) => {
      const el = $('#' + id), err = $('#' + id + '-e');
      const good = test(el.value.trim());
      err.textContent = good ? '' : msg;
      el.setAttribute('aria-invalid', String(!good));
      if (!good) { ok = false; firstBad = firstBad || el; }
    };
    check('fn', v => v.length >= 2, 'Please enter your name.');
    check('fb', v => v.length >= 2, 'Please enter your practice or business name.');
    check('fp', v => v.replace(/\D/g, '').length >= 10, 'Please enter a 10-digit phone number.');
    check('fe', v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'That email doesn\'t look right.');
    const msg = $('#formMsg');
    if (!ok) { msg.textContent = ''; firstBad.focus(); return; }
    msg.textContent = 'Thanks, ' + $('#fn').value.trim().split(' ')[0] + '! This is a demo form, so nothing was sent. To reach me for real, call or text 520-474-0291.';
    f.reset();
  });

  /* ---------- Init ---------- */
  initSlots(); renderSchedule(); calc(); resetRecall();
  startPatient('dana');
})();
