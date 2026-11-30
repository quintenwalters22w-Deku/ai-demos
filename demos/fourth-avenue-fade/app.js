(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ABORT = Symbol('abort'), STOP = Symbol('stop');
  const fast = () => $('#fast').checked;

  /* ---------- example shop data ---------- */
  const BARBERS = { marco: 'Marco', jess: 'Jess', dre: 'Dre' };
  const BIDS = Object.keys(BARBERS);
  const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
  const SVC = { fade: ['Skin fade', 38], usual: ['Taper + beard', 52], cut: ['Classic cut', 32], walk: ['Walk-in cut', 32] };
  const SEED = [['marco', 9, 'Ray'], ['marco', 11, 'Eli'], ['marco', 12, 'Nate'], ['marco', 15, 'Chris'], ['jess', 9, 'Ana'], ['jess', 10, 'Ben'], ['jess', 13, 'Omar'], ['jess', 16, 'Kai'],
    ['dre', 10, 'Leo'], ['dre', 11, 'Max'], ['dre', 13, 'Sam'], ['dre', 14, 'Gabe'], ['dre', 17, 'Ty']];
  const WAIT0 = ['Tony', 'Mia', 'Rico', 'Jay'];
  const fmt = h => { const hh = ((h + 11) % 12) + 1; return `${hh}:00 ${h < 12 ? 'AM' : 'PM'}`; };
  const fmtM = (h, m) => { const hh = ((h + 11) % 12) + 1; return `${hh}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
  const ST_LABEL = { base: 'Booked', new: 'Pending', conf: 'Confirmed', risk: 'At risk', fill: 'Waitlist fill', noshow: 'No-show', done: 'Done ✓', hold: 'Held' };

  let st;
  function fresh() {
    st = { run: (st ? st.run : 0) + 1, busy: false, pending: null, grid: {}, wait: [...WAIT0], cur: null, cnt: 0,
      k: { book: 0, conf: 0, resch: 0, fill: 0, noshow: 0, rebook: 0, stop: 0, spam: 0, rev: 0 } };
    SEED.forEach(([b, h, who]) => { st.grid[b + '|' + h] = { id: ++st.cnt, b, h, who, svc: 'cut', s: 'base' }; });
  }

  /* ---------- rendering ---------- */
  function drawBoard(flashKey) {
    const tb = $('#board tbody'); tb.innerHTML = '';
    HOURS.forEach(h => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<th scope="row">${fmt(h).replace(':00', '')}</th>`;
      BIDS.forEach(b => {
        const a = st.grid[b + '|' + h], td = document.createElement('td');
        if (a) { td.className = 's-' + a.s; td.innerHTML = `<b>${esc(a.who)}</b><small>${ST_LABEL[a.s]}</small>`; td.setAttribute('aria-label', `${BARBERS[b]} ${fmt(h)}: ${a.who}, ${ST_LABEL[a.s]}`); }
        else { td.className = 's-open'; td.innerHTML = '<small>Open</small>'; td.setAttribute('aria-label', `${BARBERS[b]} ${fmt(h)}: open`); }
        if (flashKey && flashKey.includes(b + '|' + h)) td.classList.add('flash');
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    $('#waitlist').textContent = st.wait.length ? st.wait.join(', ') : 'empty';
  }
  const scrollIn = el => { el.scrollTop = el.scrollHeight; };
  const clearEmpty = el => { const e = el.querySelector('.empty,.ph-empty'); if (e) e.remove(); };
  let clockTxt = 'Thu Dec 3, 4:12 PM';
  function ev(when, label, detail, cls = '') {
    clockTxt = when; $('#simClock').textContent = when;
    const ol = $('#timeline'); clearEmpty(ol);
    const li = document.createElement('li'); li.className = cls;
    li.innerHTML = `<span class="tl-t">${esc(when)}</span><span class="tl-l">${esc(label)}</span>${detail ? `<span class="tl-d">${esc(detail)}</span>` : ''}`;
    ol.appendChild(li); scrollIn(ol);
  }
  function feed(text) {
    const ol = $('#feed'); clearEmpty(ol);
    const li = document.createElement('li'); li.innerHTML = `<time>${esc(clockTxt.replace(/^\w+ \w+ \d+, /, ''))}</time><span>${esc(text)}</span>`;
    ol.prepend(li);
    while (ol.children.length > 40) ol.lastChild.remove();
  }
  const KID = { book: 'kBook', conf: 'kConf', resch: 'kResch', fill: 'kFill', noshow: 'kNoShow', rebook: 'kRebook', stop: 'kStop', spam: 'kSpam', rev: 'kRev' };
  function kpi(key, by = 1) {
    st.k[key] += by; const el = document.getElementById(KID[key]);
    el.textContent = key === 'rev' ? money(st.k.rev) : st.k[key];
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  function drawKpis() { Object.keys(KID).forEach(k => { document.getElementById(KID[k]).textContent = k === 'rev' ? money(st.k[k]) : st.k[k]; }); }
  function bubble(cls, text) {
    const ol = $('#thread'); clearEmpty(ol);
    const li = document.createElement('li'); li.className = cls; li.textContent = text;
    ol.appendChild(li); scrollIn(ol); return li;
  }
  function wait(ms) {
    const run = st.run;
    return new Promise((res, rej) => setTimeout(() => run === st.run ? res() : rej(ABORT), fast() ? ms * 0.12 : ms));
  }
  async function biz(text) {
    const ol = $('#thread'); clearEmpty(ol);
    const t = document.createElement('li'); t.className = 'typing'; t.setAttribute('aria-label', 'Shop is typing');
    t.innerHTML = '<i></i><i></i><i></i>'; ol.appendChild(t); scrollIn(ol);
    try { await wait(Math.min(1700, 600 + text.length * 8)); } finally { t.remove(); }
    bubble('biz', text); await wait(350);
  }
  async function cus(text) { bubble('cus', text); await wait(450); }
  function note(text) { bubble('note', text); }
  function stamp(text) { bubble('stamp', text); }

  /* reply buttons. STOP is always offered. */
  function reply(opts, noStop) {
    const run = st.run, box = $('#replies');
    return new Promise((res, rej) => {
      st.pending = { rej, run }; box.innerHTML = '';
      const all = noStop ? opts : opts.concat([{ k: 'stop', label: 'STOP' }]);
      all.forEach(o => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.k = o.k; b.textContent = o.label;
        if (o.k === 'stop') b.className = 'stop'; else if (o.ghost) b.className = 'ghost';
        b.addEventListener('click', () => {
          if (run !== st.run) return;
          box.innerHTML = ''; st.pending = null;
          if (o.k === 'stop') rej(STOP); else res(o.k);
        });
        box.appendChild(b);
      });
      const first = box.querySelector('button');
      const ae = document.activeElement;
      if (first && (!ae || ae === document.body || ae.closest('.demo-sec'))) first.focus({ preventScroll: true });
    });
  }

  /* ---------- schedule helpers ---------- */
  const key = (b, h) => b + '|' + h;
  function openSlots({ barbers = BIDS, min = 9, n = 3, exclude } = {}) {
    const out = [], usedH = new Set();
    for (const h of HOURS) {
      if (h < min) continue;
      for (const b of barbers) {
        if (!st.grid[key(b, h)] && !usedH.has(h) && key(b, h) !== exclude) { out.push({ b, h }); usedH.add(h); break; }
      }
      if (out.length >= n) break;
    }
    return out;
  }
  function book(slot, who, svc, s = 'new') {
    const a = { id: ++st.cnt, b: slot.b, h: slot.h, who, svc, s };
    st.grid[key(slot.b, slot.h)] = a; drawBoard([key(slot.b, slot.h)]); return a;
  }
  function setS(a, s) { a.s = s; drawBoard([key(a.b, a.h)]); }
  function move(a, slot) {
    const old = key(a.b, a.h); delete st.grid[old];
    a.b = slot.b; a.h = slot.h; st.grid[key(a.b, a.h)] = a; drawBoard([old, key(a.b, a.h)]);
  }
  const slotLabel = s => `${fmt(s.h)} · ${BARBERS[s.b]}`;
  const price = a => SVC[a.svc][1];

  /* ---------- shared flows ---------- */
  async function confirmed(a) {
    setS(a, 'conf'); kpi('conf');
    ev('Fri Dec 4, 10:01 AM', 'Confirmed by client', `${a.who} replied C. Chair locked in.`, 'good');
    feed(`${a.who} confirmed ${fmt(a.h)} with ${BARBERS[a.b]}`);
    await biz(`Locked in ✅ See you tomorrow at ${fmt(a.h)} with ${BARBERS[a.b]}.`);
  }

  async function lifecycle(a, { skipConfirm = false, skip24 = false } = {}) {
    if (!skipConfirm) {
      await biz(`You're booked: ${SVC[a.svc][0]} with ${BARBERS[a.b]}, Sat Dec 5 at ${fmt(a.h)}. Reply C to confirm, R to reschedule. Reply STOP to opt out.`);
      ev('Thu Dec 3, 4:14 PM', 'Confirmation text sent', `${SVC[a.svc][0]} · ${BARBERS[a.b]} · ${fmt(a.h)} (example)`, 'out');
    }
    let isConf = a.s === 'conf';
    if (!skip24 && !isConf) {
      await wait(900);
      stamp('Fri Dec 4 · 10:00 AM');
      ev('Fri Dec 4, 10:00 AM', '24h reminder sent', 'Asks for C to confirm or R to reschedule.', 'out');
      await biz(`Hi ${a.who}! Reminder: ${BARBERS[a.b]} has you tomorrow at ${fmt(a.h)}. Reply C to confirm or R to reschedule.`);
      const k = await reply([{ k: 'C', label: 'C' }, { k: 'R', label: 'R' }, { k: 'none', label: '(no reply)', ghost: true }]);
      if (k === 'C') { await cus('C'); await confirmed(a); }
      else if (k === 'R') {
        await cus('R');
        const moved = await reschedule(a, 'Fri Dec 4, 10:03 AM');
        if (!moved) return;
      } else {
        note('No reply');
        ev('Fri Dec 4, 6:00 PM', 'No reply yet · gentle nudge', 'One follow-up text, then the waitlist rule kicks in.', 'warn');
        stamp('Fri Dec 4 · 6:00 PM');
        await biz(`Hey ${a.who}, just checking you're still good for ${fmt(a.h)} tomorrow? Reply C to keep it or R to move it.`);
        const k2 = await reply([{ k: 'C', label: 'C' }, { k: 'none', label: '(still no reply)', ghost: true }]);
        if (k2 === 'C') { await cus('C'); await confirmed(a); }
        else { note('No reply'); return atRisk(a); }
      }
    }
    // 2h reminder
    await wait(900);
    const h2 = a.h - 2;
    stamp(`Sat Dec 5 · ${fmt(h2)}`);
    ev(`Sat Dec 5, ${fmt(h2)}`, '2h reminder sent', `${a.who} · ${fmt(a.h)} with ${BARBERS[a.b]}`, 'out');
    await biz(`See you at ${fmt(a.h)} with ${BARBERS[a.b]} 💈 Running late? Just text us here. (Example shop: 4th Ave, Tucson)`);
    const k3 = await reply([{ k: 'arrive', label: 'On my way 👍' }, { k: 'noshow', label: "(doesn't show up)", ghost: true }]);
    if (k3 === 'arrive') { await cus('On my way 👍'); return completed(a); }
    note('Client never arrives');
    return noShow(a);
  }

  async function reschedule(a, when) {
    const opts = openSlots({ exclude: key(a.b, a.h), n: 3 });
    if (!opts.length) {
      await biz(`Saturday's fully booked, ${a.who}. Want me to keep your ${fmt(a.h)} and add you to the waitlist for another time?`);
      await reply([{ k: 'keep', label: 'Keep my time' }]); await cus('Keep my time');
      await confirmed(a); return true;
    }
    await biz(`No problem! Here's what's open Saturday:`);
    const k = await reply(opts.map((s, i) => ({ k: 'slot' + i, label: slotLabel(s) })));
    const s = opts[+k.slice(4)], from = `${fmt(a.h)} ${BARBERS[a.b]}`;
    await cus(slotLabel(s));
    move(a, s); a.s = 'conf'; drawBoard([key(a.b, a.h)]); kpi('resch'); kpi('conf'); kpi('rev', price(a));
    ev(when, 'Rescheduled on the board', `Moved from ${from} to ${slotLabel(s)}. Old chair reopened for other clients.`, 'good');
    feed(`${a.who} rescheduled: ${from} → ${slotLabel(s)} (saved, not cancelled)`);
    await biz(`Done! You're moved to ${fmt(a.h)} with ${BARBERS[a.b]} and confirmed. See you Saturday.`);
    return true;
  }

  async function atRisk(a) {
    await wait(700);
    const hr = a.h - 3, wl = st.wait[0];
    setS(a, 'risk');
    ev(`Sat Dec 5, ${fmt(hr)}`, 'Chair flagged at-risk', `${a.who}'s ${fmt(a.h)} is still unconfirmed 3h out (example rule).`, 'warn');
    feed(`At risk: ${fmt(a.h)} ${BARBERS[a.b]} unconfirmed`);
    await wait(900);
    if (!wl) {
      ev(`Sat Dec 5, ${fmtM(hr, 5)}`, 'Waitlist empty', 'Owner alerted to the open risk instead.', 'warn');
      return;
    }
    ev(`Sat Dec 5, ${fmtM(hr, 5)}`, 'Waitlist auto-offer sent', `Texted ${st.wait.slice(0, 2).join(' and ')} (example): first YES gets the ${fmt(a.h)} chair.`, 'out');
    await wait(1100);
    st.wait.shift();
    const lost = a.who;
    a.who = wl; a.s = 'fill'; a.svc = 'cut'; drawBoard([key(a.b, a.h)]);
    kpi('fill'); kpi('rev', price(a));
    ev(`Sat Dec 5, ${fmtM(hr, 9)}`, 'Gap filled from waitlist', `${wl} replied YES and took ${fmt(a.h)} with ${BARBERS[a.b]}. Others told it's taken.`, 'good');
    feed(`Waitlist fill: ${wl} took ${fmt(a.h)} ${BARBERS[a.b]}`);
    stamp(`Sat Dec 5 · ${fmtM(hr, 10)}`);
    await biz(`Hi ${lost}, we hadn't heard back so we released your ${fmt(a.h)} hold to keep the chair moving. No worries at all. Text us anytime to grab a new time!`);
    const k = await reply([{ k: 'ok', label: 'Ok, thanks' }]);
    if (k === 'ok') await cus('Ok, thanks');
  }

  async function noShow(a) {
    await wait(700);
    setS(a, 'noshow'); kpi('noshow');
    ev(`Sat Dec 5, ${fmtM(a.h, 15)}`, 'No-show logged', `Chair sat empty 15 min. ${a.who} marked no-show.`, 'bad');
    feed(`No-show: ${a.who} at ${fmt(a.h)} ${BARBERS[a.b]}`);
    await wait(1000);
    stamp('Sun Dec 6 · 10:00 AM');
    ev('Sun Dec 6, 10:00 AM', 'Polite rebook text sent', 'One friendly message the next morning, no guilt trip.', 'out');
    await biz(`Hi ${a.who}, we missed you yesterday, hope all's good! Want to grab another spot? ${BARBERS[a.b]} has Tue 4:00 PM or Wed 11:00 AM open.`);
    const k = await reply([{ k: 'rebook', label: 'Tue 4:00 works' }, { k: 'pass', label: 'No thanks' }]);
    if (k === 'rebook') {
      await cus('Tue 4:00 works');
      kpi('rebook'); kpi('rev', price(a));
      ev('Sun Dec 6, 10:04 AM', 'No-show rebooked', `${a.who} rebooked Tue 4:00 PM with ${BARBERS[a.b]} (example).`, 'good');
      feed(`Rebooked no-show: ${a.who} → Tue 4:00 PM`);
      await biz(`You're set for Tue 4:00 PM with ${BARBERS[a.b]}. Reminder coming the day before. See you then!`);
    } else {
      await cus('No thanks');
      ev('Sun Dec 6, 10:06 AM', 'Closed politely', 'No more follow-ups sent.', '');
      await biz('All good! We\'re here whenever you need a cut.');
    }
  }

  async function completed(a) {
    await wait(800);
    setS(a, 'done');
    ev(`Sat Dec 5, ${fmtM(a.h, 45)}`, 'Cut completed', `${a.who} · ${SVC[a.svc][0]} with ${BARBERS[a.b]} (example ticket ${money(price(a))})`, 'good');
    feed(`Completed: ${a.who} with ${BARBERS[a.b]}`);
    await wait(900);
    stamp(`Sat Dec 5 · ${fmtM(a.h + 2, 0)}`);
    ev(`Sat Dec 5, ${fmt(a.h + 2)}`, 'Review ask sent', 'Sent to every finished client, no review gating.', 'out');
    await biz(`Thanks for coming in, ${a.who}! If ${BARBERS[a.b]} took care of you, a quick review helps our little shop a ton: [example review link]`);
    const k = await reply([{ k: 'rev', label: 'Left a review ⭐' }, { k: 'later', label: 'Maybe later' }]);
    if (k === 'rev') { await cus('Done! ⭐'); feed(`${a.who} left a review (example)`); ev(`Sat Dec 5, ${fmtM(a.h + 2, 20)}`, 'Review left', 'Example only; not a real review.', 'good'); await biz('You\'re the best. See you in a few weeks! ✂️'); }
    else { await cus('Maybe later'); ev(`Sat Dec 5, ${fmtM(a.h + 2, 5)}`, 'No review, no nagging', 'No second ask sent.', ''); }
  }

  async function stopFlow() {
    $('#replies').innerHTML = '';
    bubble('cus', 'STOP');
    const a = st.cur;
    await biz(`You're unsubscribed from Fourth Avenue Fade Co. texts and won't get any more messages.${a && st.grid[key(a.b, a.h)] === a && a.s !== 'done' && a.s !== 'noshow' ? ' Your appointment is still on the books; call the shop to change it.' : ''}`);
    kpi('stop');
    ev(clockTxt, 'STOP honored', 'Number opted out. All reminders, waitlist offers and review asks for this client cancelled.', 'bad');
    feed('Opt-out honored (STOP)');
  }

  /* ---------- scenarios ---------- */
  const SCN = {
    async new() {
      setSub('Jordan · new client (example)');
      ev('Thu Dec 3, 4:12 PM', 'Text received', 'New client asking for a fade on Saturday.', 'in');
      await cus('Hi! Do you have anything Saturday for a skin fade? First time coming in.');
      const opts = openSlots({ n: 3, min: 10 });
      if (!opts.length) return full('Jordan');
      await biz(`Welcome to Fourth Avenue Fade Co.! 💈 Here's what's open Saturday for a fade:`);
      ev('Thu Dec 3, 4:12 PM', 'Open chairs offered', opts.map(slotLabel).join(' / '), 'out');
      const k = await reply(opts.map((s, i) => ({ k: 'slot' + i, label: slotLabel(s) })));
      const s = opts[+k.slice(4)];
      await cus(`${fmt(s.h)} with ${BARBERS[s.b]} please`);
      await biz('Great pick! What first name should I put it under?');
      await reply([{ k: 'name', label: 'Jordan' }]); await cus('Jordan');
      const a = st.cur = book(s, 'Jordan', 'fade'); kpi('book');
      feed(`Booked by text: Jordan, ${slotLabel(s)}`);
      ev('Thu Dec 3, 4:13 PM', 'Booked on the board', `${slotLabel(s)} · new client`, 'good');
      return lifecycle(a);
    },
    async regular() {
      setSub('Luis · regular (example)');
      ev('Thu Dec 3, 4:20 PM', 'Text received', 'Regular asking for his usual with Marco.', 'in');
      await cus('Hey it\'s Luis, can I get my usual with Marco this Saturday?');
      let opts = openSlots({ barbers: ['marco'], n: 3 }), other = false;
      if (!opts.length) { opts = openSlots({ n: 3 }); other = true; }
      if (!opts.length) return full('Luis');
      await biz(other ? `Hey Luis! Marco's booked solid Saturday, but these chairs are open for your taper + beard:` : `Hey Luis! 👋 Taper + beard with Marco, got it. He's open Saturday at:`);
      ev('Thu Dec 3, 4:20 PM', 'Recognized regular · favorite barber', `Offered ${opts.map(slotLabel).join(' / ')}`, 'out');
      const k = await reply(opts.map((s, i) => ({ k: 'slot' + i, label: other ? slotLabel(s) : fmt(s.h) })));
      const s = opts[+k.slice(4)];
      await cus(`${fmt(s.h)} 🙌`);
      const a = st.cur = book(s, 'Luis', 'usual'); kpi('book');
      feed(`Booked by text: Luis (regular), ${slotLabel(s)}`);
      ev('Thu Dec 3, 4:21 PM', 'Booked on the board', `${slotLabel(s)} · regular, usual service`, 'good');
      return lifecycle(a);
    },
    async walkin() {
      setSub('Devon · walk-in (example)');
      $('#simClock').textContent = clockTxt = 'Sat Dec 5, 11:40 AM';
      ev('Sat Dec 5, 11:40 AM', 'Text received', 'Walk-in asking for a chair right now.', 'in');
      await cus('Any chairs open right now? Just need a quick cut');
      const s = openSlots({ min: 12, n: 1 })[0];
      if (!s) return full('Devon');
      await biz(`Yes! ${BARBERS[s.b]} has the ${fmt(s.h)} chair open. Want me to hold it 15 min under your name?`);
      ev('Sat Dec 5, 11:40 AM', 'Live chair check', `Next open: ${slotLabel(s)}`, 'out');
      const k = await reply([{ k: 'hold', label: 'Hold it, I\'m Devon' }, { k: 'pass', label: 'Nah, I\'ll pass' }]);
      if (k === 'pass') { await cus('Nah, I\'ll pass'); await biz('No worries! Text anytime and I\'ll check the chairs.'); ev('Sat Dec 5, 11:42 AM', 'Closed', 'Chair stays open for others.', ''); return; }
      await cus('Hold it, I\'m Devon');
      const a = st.cur = book(s, 'Devon', 'walk', 'hold'); kpi('book');
      feed(`Walk-in hold: Devon, ${slotLabel(s)}`);
      ev('Sat Dec 5, 11:41 AM', 'Chair held 15 min', `${slotLabel(s)} held for Devon.`, 'good');
      await biz(`Held for you until ${fmtM(s.h, 15)}, Devon. We're at 4th Ave (example address). See you soon!`);
      const k2 = await reply([{ k: 'arrive', label: 'Walking in now' }, { k: 'noshow', label: "(doesn't show up)", ghost: true }]);
      if (k2 === 'arrive') { await cus('Walking in now'); a.s = 'conf'; kpi('conf'); drawBoard(); return completed(a); }
      note('Devon never shows');
      await wait(600);
      delete st.grid[key(a.b, a.h)]; drawBoard([key(a.b, a.h)]);
      ev(`Sat Dec 5, ${fmtM(s.h, 15)}`, 'Hold expired', 'Chair released back to open on the board. No penalty text for walk-ins.', 'warn');
      feed(`Walk-in hold released: ${slotLabel(s)}`);
    },
    async resched() {
      setSub('Sam · existing booking (example)');
      let a = Object.values(st.grid).find(x => x.who === 'Sam' && x.s !== 'done' && x.s !== 'noshow');
      if (!a) { const s = openSlots({ n: 1 })[0]; if (!s) return full('Sam'); a = book(s, 'Sam', 'cut', 'base'); }
      st.cur = a; setS(a, 'new');
      ev('Thu Dec 3, 5:02 PM', 'Text received', `Sam wants to move ${fmt(a.h)} with ${BARBERS[a.b]}.`, 'in');
      await cus(`Hi, it's Sam. Something came up, can I move my Saturday ${fmt(a.h)}?`);
      await biz(`No problem, Sam. You're with ${BARBERS[a.b]} at ${fmt(a.h)}.`);
      await reschedule(a, 'Thu Dec 3, 5:03 PM');
      return lifecycle(a, { skipConfirm: true });
    },
    async spam() {
      setSub('Unknown · (520) 555-0199 (example)');
      ev('Thu Dec 3, 2:31 PM', 'Text received', 'Unknown number, marketing language.', 'in');
      await cus('CONGRATS!! Your shop qualifies for a FREE top-3 Google ranking. Reply YES for a call from our SEO team today!!');
      await wait(400);
      kpi('spam');
      ev('Thu Dec 3, 2:31 PM', 'Flagged as sales / spam', 'No booking intent. No slot offered, owner not pinged, no link clicked.', 'warn');
      feed('Spam filtered: SEO pitch');
      await biz('Thanks, but we\'re not interested. This line is for appointments only.');
      const k = await reply([{ k: 'again', label: 'Send another pitch' }]);
      if (k === 'again') {
        await cus('Last chance!! 50% off our ranking package, today only. Call back now!');
        ev('Thu Dec 3, 2:40 PM', 'Repeat pitch ignored', 'Number muted for 30 days (example rule). No reply sent.', 'warn');
        feed('Repeat pitch ignored, number muted');
        note('No reply sent · number muted (example rule)');
      }
    }
  };
  async function full(who) {
    await biz(`Saturday's fully booked right now, ${who}. Want me to add you to the waitlist? I'll text the moment a chair opens.`);
    await reply([{ k: 'wl', label: 'Yes, add me' }]); await cus('Yes, add me');
    st.wait.push(who); drawBoard();
    ev(clockTxt, 'Added to waitlist', `${who} will get the next open chair offer.`, 'good');
    feed(`Waitlist: ${who} added`);
  }
  function setSub(t) { $('#phSub').textContent = t; }

  async function start(name, btn) {
    if (st.busy) return;
    st.busy = true; st.cur = null;
    $$('.scn').forEach(b => { b.disabled = true; b.setAttribute('aria-checked', b === btn ? 'true' : 'false'); });
    $('#thread').innerHTML = ''; $('#timeline').innerHTML = ''; $('#replies').innerHTML = '';
    const run = st.run;
    try { await SCN[name](); }
    catch (e) {
      if (e === ABORT) return;
      if (e === STOP) { try { await stopFlow(); } catch (e2) { if (e2 === ABORT) return; throw e2; } }
      else throw e;
    }
    if (run !== st.run) return;
    ev(clockTxt, 'Conversation finished', 'Pick another client to keep filling the board.', 'end');
    st.busy = false; st.cur = null;
    $$('.scn').forEach(b => { b.disabled = false; });
  }

  function reset() {
    if (st && st.pending) { const p = st.pending; st.pending = null; p.rej(ABORT); }
    fresh(); drawBoard(); drawKpis();
    clockTxt = 'Thu Dec 3, 4:12 PM'; $('#simClock').textContent = clockTxt;
    $('#thread').innerHTML = '<li class="ph-empty">Pick who\'s texting above to start a conversation.</li>';
    $('#replies').innerHTML = ''; setSub('Client\'s phone · simulated');
    $('#timeline').innerHTML = '<li class="empty">Events show up here as the sim clock jumps ahead: confirmation, 24h and 2h reminders, waitlist offers, rebooks and review asks.</li>';
    $('#feed').innerHTML = '<li class="empty">No activity yet.</li>';
    $$('.scn').forEach(b => { b.disabled = false; b.setAttribute('aria-checked', 'false'); });
  }

  $$('.scn').forEach(b => b.addEventListener('click', () => start(b.dataset.s, b)));
  $('#reset').addEventListener('click', reset);
  // arrow-key support for the scenario radiogroup
  $('.scenarios').addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const list = $$('.scn'), i = list.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); list[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length].focus();
  });
  reset();

  /* ---------- calculator ---------- */
  const ids = ['chairs', 'appts', 'nsr', 'ticket', 'cut'];
  function calc() {
    const [c, ap, ns, t, cut] = ids.map(i => +document.getElementById(i).value);
    $('#oChairs').textContent = c; $('#oAppts').textContent = ap; $('#oNsr').textContent = ns + '%'; $('#oTicket').textContent = money(t); $('#oCut').textContent = cut + '%';
    const nsMo = c * ap * 4.33 * ns / 100, lost = nsMo * t, rec = lost * cut / 100, net = rec - 99;
    $('#rNs').textContent = Math.round(nsMo); $('#rLost').textContent = money(lost); $('#rRec').textContent = money(rec);
    $('#rNet').textContent = (net < 0 ? '-' : '') + money(Math.abs(net));
    let be;
    if (net <= 0) be = 'not at these numbers';
    else { const wks = 1000 / net * 4.33; be = wks < 1 ? 'under a week' : wks < 8.5 ? Math.ceil(wks) + (Math.ceil(wks) === 1 ? ' week' : ' weeks') : Math.ceil(wks / 4.33) + ' months'; }
    $('#rBreak').textContent = be;
  }
  ids.forEach(i => document.getElementById(i).addEventListener('input', calc)); calc();

  /* ---------- FAQ ---------- */
  $$('#acc button').forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!open)); document.getElementById(b.getAttribute('aria-controls')).hidden = open;
  }));
})();
