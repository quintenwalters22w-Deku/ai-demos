(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const esc = t => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const r50 = n => Math.round(n / 50) * 50;

  /* nav */
  const tog = $('.toggle'), nav = $('.site-head nav');
  if (tog) {
    const set = o => { tog.setAttribute('aria-expanded', o); tog.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); nav.classList.toggle('open', o); };
    tog.addEventListener('click', () => set(tog.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); tog.focus(); } });
    $$('a', nav).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('resize', () => { if (innerWidth > 900) set(false); });
  }

  /* counters */
  const cnt = $$('[data-count]');
  if (cnt.length) {
    const run = el => { const t = +el.dataset.count, dec = +(el.dataset.dec || 0); if (RM) { el.textContent = t.toFixed(dec); return; }
      const t0 = performance.now(); const step = now => { const p = Math.min(1, (now - t0) / 1200); el.textContent = (t * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }));
    cnt.forEach(c => io.observe(c));
  }

  /* faq */
  $$('.faq-q').forEach(b => b.addEventListener('click', () => {
    const o = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', !o); $('#' + b.getAttribute('aria-controls')).hidden = o;
  }));

  /* text-back thread */
  const thread = $('#thread');
  if (thread) {
    const script = [['sys', 'Missed call · Sat 4:52 PM · example'], ['out', "Hi, this is Javelina & Bloom! Sorry we missed you — our crew is on a job site. Is this about a new yard, drip/irrigation, or storm drainage?"], ['in', 'New yard. Want to get rid of our front lawn, the water bill is crazy'], ['out', "We can help with that! Roughly how big is the lawn? A photo works too 📷"], ['in', 'Maybe 1,000 sq ft. Midtown, HOA too'], ['out', "Perfect — a 1,000 sq ft conversion typically saves around 30,000 gallons a year (example). Free design walk options: Tue 7:30am or Wed 2pm?"], ['in', 'Tue works'], ['out', "Booked for Tue 7:30am ✅ We'll bring HOA-friendly rock samples and text a reminder Monday. Reply STOP to opt out."], ['sys', 'Owner notified: new lead · xeriscape · HOA · Midtown']];
    let timers = [];
    const play = () => {
      timers.forEach(clearTimeout); timers = []; thread.innerHTML = '';
      if (RM) { script.forEach(([c, t]) => thread.insertAdjacentHTML('beforeend', `<div class="bub ${c}">${t}</div>`)); return; }
      let t = 300;
      script.forEach(([c, txt]) => {
        if (c === 'out') { timers.push(setTimeout(() => thread.insertAdjacentHTML('beforeend', '<div class="bub out typing" aria-hidden="true"><i></i><i></i><i></i></div>'), t)); t += 900; }
        timers.push(setTimeout(() => { $('.typing', thread)?.remove(); thread.insertAdjacentHTML('beforeend', `<div class="bub ${c}">${txt}</div>`); }, t)); t += c === 'in' ? 1100 : 700;
      });
    };
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { play(); io.disconnect(); } }, { threshold: .3 });
    io.observe(thread); $('#replay').addEventListener('click', play);
  }

  /* chat widget */
  const fab = $('#chatFab'), panel = $('#chatPanel'), log = $('#chatLog'), opts = $('#chatOpts');
  const flows = {
    start: { say: "Hi! I'm the Javelina & Bloom after-hours assistant (example demo). What can I help with?", opts: [['Price my yard', 'price'], ['Monsoon drainage help', 'storm'], ['HOA approval', 'hoa'], ['Book a design walk', 'book'], ['Talk to a person', 'human']] },
    price: { say: 'Our instant estimate gives a range in under a minute — most front-yard conversions land between $6k–$12k (example). Want to open it?', opts: [['Open the estimator', 'go:estimate.html'], ['Book a design walk', 'book'], ['Back', 'start']] },
    storm: { say: 'Water against the slab or washed-out rock? Text a photo and the word STORM to (520) 555-0148 (example) and it goes straight to the owner. For non-urgent fixes, a dry creek bed or swale usually solves it.', opts: [['Book a drainage visit', 'book'], ['See drainage services', 'go:services.html#drainage'], ['Back', 'start']] },
    hoa: { say: 'We handle the HOA packet: plan drawing, plant list and rock samples. Most committees approve within 2–4 weeks (example timing).', opts: [['Book a design walk', 'book'], ['Back', 'start']] },
    book: { say: 'Great! Which day works for a free design walk?', opts: [['Tuesday', 'time'], ['Wednesday', 'time'], ['Saturday', 'time']] },
    time: { say: 'Morning or afternoon? (We do early starts in summer.)', opts: [['Morning 7–9am', 'done'], ['Afternoon 1–3pm', 'done']] },
    done: { say: "You're penciled in ✅ (demo — nothing was booked). We'll text a confirmation and bring rock samples. Anything else?", opts: [['Start over', 'start'], ['Contact form', 'go:contact.html']] },
    human: { say: "No problem — I've flagged this for the office. Someone will text you first thing in the morning (demo). Prefer to call? (520) 555-0148 (example).", opts: [['Start over', 'start']] }
  };
  const bub = (c, t) => { log.insertAdjacentHTML('beforeend', `<div class="bub ${c}">${t}</div>`); log.scrollTop = log.scrollHeight; };
  const go = k => {
    if (k.startsWith('go:')) { location.href = k.slice(3); return; }
    const f = flows[k]; opts.innerHTML = '';
    const show = () => { $('.typing', log)?.remove(); bub('out', f.say); f.opts.forEach(([l, n]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => { bub('in', l); go(n); }); opts.append(b); }); };
    if (RM) show(); else { log.insertAdjacentHTML('beforeend', '<div class="bub out typing" aria-hidden="true"><i></i><i></i><i></i></div>'); log.scrollTop = log.scrollHeight; setTimeout(show, 550); }
  };
  if (fab) {
    const open = o => { panel.hidden = !o; fab.setAttribute('aria-expanded', o); if (o) { if (!log.children.length) go('start'); setTimeout(() => (opts.querySelector('button') || $('#chatClose')).focus(), RM ? 0 : 600); } };
    fab.addEventListener('click', () => open(panel.hidden));
    $('#chatClose').addEventListener('click', () => { open(false); fab.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { open(false); fab.focus(); } });
  }

  /* estimator */
  const est = $('#est');
  if (est) {
    const P = { xeri: { lawn: 6.5, dirt: 5.25, rock: 4.75 }, drip: 1.8, plantsBase: 650, plants: .9, drainBase: 2400, drain: .5, hardRate: 9, hardShare: .15, hardMin: 1800, mob: 350 };
    const ADD = { boulders: ['Accent boulders (3)', 750], lights: ['Low-voltage lighting (6)', 1350], smart: ['Weather-aware controller', 420], basin: ['Rain-harvesting basins (2)', 680], hoa: ['HOA plan packet', 250], care: ['First-year care plan (4 visits)', 380] };
    const NAMES = { xeri: 'Xeriscape conversion', drip: 'Drip irrigation', plants: 'Native planting', drain: 'Monsoon drainage', hard: 'Patio / DG path' };
    const sq = $('#sqft'); let last = null;
    const calc = () => {
      const s = +sq.value, now = est.elements.now.value, area = est.elements.area.value, acc = +$('#access').value;
      const types = $$('input[name=type]:checked').map(i => i.value), adds = $$('input[name=add]:checked').map(i => i.value);
      $('#sqftOut').textContent = s.toLocaleString() + ' sq ft';
      $('#typeErr').hidden = types.length > 0;
      const lines = [];
      if (types.includes('xeri')) lines.push([NAMES.xeri + ` (${now === 'lawn' ? 'lawn removal' : now === 'dirt' ? 'weed clear' : 'old rock refresh'})`, s * P.xeri[now] * acc]);
      if (types.includes('drip')) lines.push([NAMES.drip, s * P.drip * acc]);
      if (types.includes('plants')) lines.push([NAMES.plants, (P.plantsBase + s * P.plants) * acc]);
      if (types.includes('drain')) lines.push([NAMES.drain, (P.drainBase + s * P.drain) * acc]);
      if (types.includes('hard')) lines.push([NAMES.hard, Math.max(P.hardMin, s * P.hardShare * P.hardRate) * acc]);
      adds.forEach(a => lines.push([ADD[a][0], ADD[a][1]]));
      if (lines.length) lines.unshift(['Design walk & mobilization', P.mob]);
      const tot = lines.reduce((a, l) => a + l[1], 0);
      const lo = r50(tot * .9), hi = r50(tot * 1.15);
      const days = types.length ? Math.max(1, Math.round(1 + s / 450 + (types.includes('hard') ? 1.5 : 0) + (types.includes('drain') ? 1 : 0))) : 0;
      let gal = 0;
      if (now === 'lawn' && types.includes('xeri')) gal = s * 30; else if (types.includes('drip')) gal = s * (now === 'lawn' ? 10 : 4);
      if (adds.includes('smart')) gal *= 1.1;
      gal = Math.round(gal / 100) * 100;
      $('#rangeOut').textContent = types.length ? `${money(lo)} – ${money(hi)}` : 'Pick a project';
      $('#daysOut').textContent = types.length ? `About ${days}–${days + 2} working days on site · ${area === 'both' ? 'front + back' : area + ' yard'} · example` : 'Choose at least one project type.';
      $('#galOut').textContent = gal ? `≈ ${gal.toLocaleString()} gal / year` : 'No lawn removal selected';
      $('#billOut').textContent = gal ? `≈ ${money(gal * .012)} / year off your water bill (example)` : 'Savings appear when you replace grass or add drip.';
      $('#meterFill').style.width = Math.min(100, gal / (s * 35) * 100) + '%';
      $('#breakdown').innerHTML = lines.map(l => `<li><span>${l[0]}</span><span>${money(l[1])}</span></li>`).join('') + (lines.length ? `<li class="tot"><span>Midpoint (example)</span><span>${money(tot)}</span></li>` : '');
      const rec = [];
      if (now === 'lawn' && types.includes('xeri') && !types.includes('drip')) rec.push('Add drip irrigation — new plants need it to survive the first summer.');
      if (s >= 1500 && !types.includes('drain')) rec.push('Bigger yards often need monsoon drainage; we\'ll check slope on the walk.');
      if (types.includes('xeri') && !adds.includes('hoa')) rec.push('In an HOA? Add the plan packet so approval doesn\'t delay your start.');
      if (types.includes('drip') && !adds.includes('smart')) rec.push('A weather-aware controller skips watering after storms.');
      $('#rec').textContent = rec[0] ? 'Tip: ' + rec[0] : 'Nice combo — this is a complete, low-water desert yard.';
      $('#mbPrice').textContent = types.length ? `${money(lo)}–${money(hi)}` : '—';
      $('#sendBtn').disabled = !types.length;
      last = { lo, hi, s, now, area, types, adds, gal };
    };
    est.addEventListener('input', calc); est.addEventListener('change', calc); calc();
    $('#sendBtn').addEventListener('click', () => {
      if (!last || !last.types.length) return;
      const job = last.types.length > 1 ? 'Full yard makeover' : { xeri: 'Xeriscape conversion', drip: 'Drip irrigation', plants: 'Full yard makeover', drain: 'Monsoon drainage', hard: 'Patio / DG / hardscape' }[last.types[0]];
      const msg = `From the instant estimate (example): ${last.area === 'both' ? 'front + back' : last.area} yard, ~${last.s.toLocaleString()} sq ft, currently ${last.now}. Projects: ${last.types.map(t => NAMES[t]).join(', ')}.${last.adds.length ? ' Add-ons: ' + last.adds.map(a => ADD[a][0]).join(', ') + '.' : ''} Range ${money(last.lo)}–${money(last.hi)}.${last.gal ? ` Est. water savings ≈ ${last.gal.toLocaleString()} gal/yr.` : ''}`;
      location.href = 'contact.html?' + new URLSearchParams({ job, msg, range: `${money(last.lo)}–${money(last.hi)}` });
    });
    const bar = $('#mobileBar'), res = $('#result'); let estIn = false, resIn = false;
    const upd = () => { const sh = estIn && !resIn; bar.classList.toggle('show', sh); document.body.classList.toggle('has-bar', sh); };
    new IntersectionObserver(es => { estIn = es[0].isIntersecting; upd(); }).observe(est);
    new IntersectionObserver(es => { resIn = es[0].isIntersecting; upd(); }, { threshold: .15 }).observe(res);
  }

  /* contact form */
  const form = $('#contactForm');
    const F = form ? form.elements : null;
  if (form) {
    const d = new Date(); d.setDate(d.getDate() + 1); const min = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; F.date.min = min;
    const q = new URLSearchParams(location.search);
    if (q.get('job')) { F.job.value = q.get('job'); F.msg.value = q.get('msg') || ''; const n = $('#prefillNote'); n.hidden = false; n.textContent = `We filled in your estimate (${q.get('range')}, example). Add your details below.`; }
    const rules = {
      name: v => v.trim().length >= 2 || 'Please enter your name.',
      phone: v => v.replace(/\D/g, '').replace(/^1/, '').length === 10 || 'Enter a 10-digit phone number.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email, like you@example.com.',
      zip: v => /^85[67]\d\d$/.test(v.trim()) || 'We serve Tucson-area ZIPs starting 856 or 857.',
      job: v => !!v || 'Choose a project type.',
      date: v => (v && v >= min) || 'Pick a date from tomorrow on.',
      consent: (v, el) => el.checked || 'Please OK texting so we can confirm your visit.'
    };
    const check = (k) => { const el = F[k], r = rules[k](el.value, el), f = el.closest('.field'), ok = r === true;
      f.classList.toggle('invalid', !ok); el.setAttribute('aria-invalid', !ok); $('#' + k + '-err').textContent = ok ? '' : r; return ok; };
    Object.keys(rules).forEach(k => ['input', 'change'].forEach(ev => F[k].addEventListener(ev, () => { if (F[k].closest('.field').classList.contains('invalid')) check(k); })));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = Object.keys(rules).filter(k => !check(k));
      if (bad.length) { F[bad[0]].focus(); return; }
      const s = $('#formSuccess'); s.hidden = false;
      s.innerHTML = `<strong>Thanks, ${esc(F.name.value.trim().split(' ')[0])}!</strong> This is a demo, so nothing was sent — but a real request would trigger an instant text confirming your design walk on ${new Date(F.date.value + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} for <em>${esc(F.job.value)}</em>.`;
      s.focus();
    });
  }
})();
