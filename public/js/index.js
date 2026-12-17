
  /* ---- Letter definitions (used by the footer SAHOO) ---- */
  const DEFS = [
    { pos:'top',    h:9,   key:'S', term:'Strategy',      p:'n.', def:'Research-led positioning that gives your brand a reason to win.' },
    { pos:'bottom', h:5,   key:'A', term:'Aesthetics',    p:'n.', def:'Identity systems — logo, type, colour — built to be remembered.' },
    { pos:'top',    h:3.5, key:'H', term:'Human-centred', p:'adj.', def:'Experiences designed around how real people decide and buy.' },
    { pos:'bottom', h:9,   key:'O', term:'Online',        p:'adj.', def:'Websites and stores engineered for speed, search and sales.' },
    { pos:'top',    h:9,   key:'O', term:'Optimisation',  p:'n.', def:'Ads, SEO and data loops that compound growth every month.' },
  ];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Hero: entrance + rotating word ---- */
  const hero = document.querySelector('.hero');
  const rot = document.getElementById('rot');
  const words = [...rot.children];
  let wi = 0;
  const fit = () => { const pad = parseFloat(getComputedStyle(rot).paddingLeft) * 2; rot.style.width = words[wi].offsetWidth + pad + 'px'; };
  document.fonts.ready.then(() => {
    fit();
    requestAnimationFrame(() => hero.classList.add('ready'));
    setTimeout(() => hero.classList.add('live'), reduce ? 0 : 2000);
    if (reduce) return;
    setTimeout(() => ripple(hero.clientWidth / 2, hero.clientHeight * .45), 700);
    countUp();
    setInterval(() => {
      const prev = words[wi];
      prev.classList.replace('on', 'out');
      setTimeout(() => prev.classList.remove('out'), 800);
      wi = (wi + 1) % words.length;
      words[wi].classList.add('on');
      fit();
    }, 2600);
  });
  addEventListener('resize', fit);
  addEventListener('load', fit);
  document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', fit);
  document.fonts.load('700 40px Poppins').then(fit);

  /* ---- Hero: numbers count up ---- */
  function countUp(){
    hero.querySelectorAll('[data-count]').forEach(el => {
      const end = +el.dataset.count, t0 = performance.now() + 900, dur = 1600;
      const tick = now => {
        const p = Math.min(1, Math.max(0, (now - t0) / dur));
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + '+';
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0+';
      requestAnimationFrame(tick);
    });
  }

  /* ---- Hero: glass box grid ---- */
  const cellsEl = document.getElementById('cells');
  let cols = 0, rows = 0, cell = 0, hotI = -1, warmSet = [];
  function buildGrid(){
    const w = hero.clientWidth, h = hero.clientHeight;
    cols = Math.max(5, Math.round(w / (innerWidth < 640 ? 56 : 86)));
    cell = w / cols; rows = Math.ceil(h / cell);
    hero.style.setProperty('--cols', cols);
    hero.style.setProperty('--cell', cell + 'px');
    cellsEl.style.setProperty('--cols', cols);
    cellsEl.style.setProperty('--cell', cell + 'px');
    if (cellsEl.children.length !== cols * rows) cellsEl.innerHTML = '<i></i>'.repeat(cols * rows);
  }
  buildGrid();
  addEventListener('resize', buildGrid);
  const svcsEl = hero.querySelector('.svcs'), baseEl = hero.querySelector('.h-base');
  const fitSvcs = () => { if (innerWidth <= 980) return; svcsEl.style.setProperty('--svb', Math.max(0, hero.getBoundingClientRect().bottom - baseEl.getBoundingClientRect().top + 14) + 'px'); };
  document.fonts.ready.then(() => { fitSvcs(); setTimeout(fitSvcs, 1600); });
  addEventListener('resize', fitSvcs);
  const C = () => cellsEl.children;

  function light(i){
    if (i === hotI) return;
    if (hotI > -1) C()[hotI]?.classList.remove('hot');
    warmSet.forEach(k => C()[k]?.classList.remove('warm'));
    warmSet = [];
    hotI = i;
    if (i < 0) return;
    C()[i]?.classList.add('hot');
    const c = i % cols, r = (i / cols) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
      if (!dx && !dy) continue;
      const cc = c + dx, rr = r + dy;
      if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) continue;
      const k = rr * cols + cc; C()[k].classList.add('warm'); warmSet.push(k);
    }
  }
  function ripple(x, y){
    const c0 = x / cell, r0 = y / cell;
    [...C()].forEach((el, i) => {
      const d = Math.hypot(i % cols + .5 - c0, ((i / cols) | 0) + .5 - r0);
      setTimeout(() => { el.classList.add('wave'); setTimeout(() => el.classList.remove('wave'), 320); }, d * 55);
    });
  }
  if (!reduce && matchMedia('(pointer:fine)').matches){
    hero.addEventListener('pointerenter', () => hero.classList.add('hover'));
    hero.addEventListener('pointerleave', () => {
      hero.classList.remove('hover'); light(-1);
      hero.style.setProperty('--px', '0px'); hero.style.setProperty('--py', '0px');
    });
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      hero.style.setProperty('--mx', x + 'px'); hero.style.setProperty('--my', y + 'px');
      hero.style.setProperty('--px', (x / r.width - .5) * -26 + 'px');
      hero.style.setProperty('--py', (y / r.height - .5) * -18 + 'px');
      light(Math.min(rows - 1, (y / cell) | 0) * cols + Math.min(cols - 1, (x / cell) | 0));
    });
    hero.addEventListener('pointerdown', e => {
      if (e.target.closest('a,button,.svc,.h-base')) return;
      const r = hero.getBoundingClientRect(); ripple(e.clientX - r.left, e.clientY - r.top);
    });
  }
  let heroOn = true;
  new IntersectionObserver(([e]) => heroOn = e.isIntersecting).observe(hero);
  if (!reduce){
    setInterval(() => {
      if (!heroOn || document.hidden) return;
      const c = C(), k = c[Math.random() * c.length | 0];
      if (k.classList.contains('hot')) return;
      k.classList.add('flash');
      setTimeout(() => k.classList.remove('flash'), 900);
    }, 420);
  }

  /* ---- Selected work: continuously gliding, draggable wheel ---- */
  const wheel = document.getElementById('wheel'), whStage = document.getElementById('whStage');
  const wcs = [...wheel.querySelectorAll('.wc')], WN = wcs.length;
  const SPEED = 1 / 4200;            // cards per ms: one card every ~4.2 s
  const whLogo = document.getElementById('whLogo'), whTxt = document.getElementById('whTxt');
  const whName = document.getElementById('whName'), whCat = document.getElementById('whCat'), whGo = document.getElementById('whGo');
  const whDots = [...document.getElementById('whDots').children];
  let wPos = 0, wActive = -1, wGeo = {};
  const mod = (v, m) => ((v % m) + m) % m;
  function wMeasure(){
    const W = whStage.clientWidth;
    const cw = Math.round(W < 640 ? Math.min(250, W * .56) : Math.min(255, Math.max(190, W * .152)));
    const R = Math.max(W * (W < 640 ? 1.7 : 1.3), 760);
    whStage.style.setProperty('--cw', cw + 'px');
    const ch = wcs[0].offsetHeight;
    const dh = W < 640 ? 176 : 172, top0 = W < 640 ? 20 : 26;
    whStage.style.setProperty('--dh', dh + 'px');
    whStage.style.setProperty('--sh', Math.round(top0 + ch + dh - 6) + 'px');
    wGeo = {W, cw, R, step: (cw * 1.04) / R, top0};
  }
  function wLayout(){
    const {W, cw, R, step, top0} = wGeo;
    wcs.forEach((c, i) => {
      const d = mod(i - wPos + WN / 2, WN) - WN / 2, a = d * step;
      const x = W / 2 + R * Math.sin(a) - cw / 2, y = top0 + R * (1 - Math.cos(a));
      const far = Math.abs(R * Math.sin(a)) - (W / 2 - cw * .3);
      const wrapFade = Math.max(0, Math.min(1, (WN / 2 - Math.abs(d)) / .8));
      c.style.transform = `translate3d(${x}px,${y}px,0) rotate(${a}rad)`;
      c.style.opacity = Math.max(0, Math.min(1, 1 - far / cw, wrapFade)).toFixed(3);
      c.style.zIndex = 20 - Math.round(Math.abs(d) * 2);
    });
    const act = mod(Math.round(wPos), WN);
    if (act !== wActive) wSetActive(act);
  }
  function wSetActive(i){
    const first = wActive < 0; wActive = i;
    wcs.forEach((c, k) => c.classList.toggle('on', k === i));
    whDots.forEach((d, k) => d.classList.toggle('on', k === i));
    const c = wcs[i];
    const fill = () => {
      whLogo.innerHTML = c.dataset.logo ? `<img src="${c.dataset.logo}" alt="">` : `<b>${c.dataset.name[0]}</b>`;
      whLogo.style.color = getComputedStyle(c).getPropertyValue('--c');
      whName.textContent = c.dataset.name; whCat.textContent = c.dataset.cat; whCat.style.color = whLogo.style.color;
      whGo.href = c.href;
      whTxt.classList.remove('swap');
    };
    if (first || reduce) return fill();
    whTxt.classList.add('swap'); setTimeout(fill, 180);
  }

  // motion: glide continuously; "seek" eases to a chosen card, then gliding resumes
  let seek = null, holdUntil = 0, wHover = false, wSeen = false, dragging = false, wRun = false, last = 0;
  function wTick(now){
    const dt = Math.min(50, now - (last || now)); last = now;
    if (seek !== null){
      wPos += (seek - wPos) * .12;
      if (Math.abs(seek - wPos) < .002){ wPos = seek; seek = null; holdUntil = now + 1800; }
    } else if (!dragging && !wHover && now > holdUntil && !reduce){
      wPos += dt * SPEED;
    }
    wLayout();
    const keep = seek !== null || (wSeen && !document.hidden && !reduce);
    wRun = keep;
    if (keep) requestAnimationFrame(wTick); else last = 0;
  }
  const wKick = () => { if (!wRun){ wRun = true; last = 0; requestAnimationFrame(wTick); } };
  const wSeek = to => { seek = to; wKick(); };
  const wGoTo = i => { const base = Math.round(wPos); wSeek(base + (mod(i - base + WN / 2, WN) - WN / 2)); };
  document.getElementById('whPrev').addEventListener('click', () => wSeek(Math.round(wPos) - 1));
  document.getElementById('whNext').addEventListener('click', () => wSeek(Math.round(wPos) + 1));
  whDots.forEach((d, k) => d.addEventListener('click', () => wGoTo(k)));
  wcs.forEach(c => {
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') wHover = true; });
    c.addEventListener('pointerleave', () => { wHover = false; });
  });
  new IntersectionObserver(([e]) => { wSeen = e.isIntersecting; if (wSeen) wKick(); }, {threshold:.2}).observe(whStage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wKick(); });

  // drag / swipe
  let dX = null, dPos = 0, dMoved = false;
  whStage.addEventListener('pointerdown', e => {
    if (e.target.closest('.wh-dome')) return;
    dX = e.clientX; dPos = wPos; dMoved = false; seek = null;
  });
  addEventListener('pointermove', e => {
    if (dX === null) return;
    const dx = e.clientX - dX;
    if (!dMoved && Math.abs(dx) > 6){ dMoved = true; dragging = true; whStage.classList.add('drag'); }
    if (dMoved){ wPos = dPos - dx / (wGeo.cw * 1.04); wLayout(); }
  });
  const dEnd = () => {
    if (dX === null) return;
    dX = null; dragging = false; whStage.classList.remove('drag');
    if (dMoved){ wSeek(Math.round(wPos)); setTimeout(() => dMoved = false, 50); }
  };
  addEventListener('pointerup', dEnd);
  addEventListener('pointercancel', dEnd);
  wcs.forEach((c, i) => c.addEventListener('click', e => {
    if (dMoved){ e.preventDefault(); return; }
    if (i !== wActive){ e.preventDefault(); wGoTo(i); }
  }));

  wMeasure(); wLayout();
  addEventListener('resize', () => { wMeasure(); wLayout(); });
  document.fonts.ready.then(() => { wMeasure(); wLayout(); });

  /* ---- How we work: road through the cards, filled as you scroll ---- */
  const prGrid = document.getElementById('prGrid'), prRoad = document.getElementById('prRoad');
  const prPath = document.getElementById('prPath'), prFill = document.getElementById('prFill');
  const prSteps = [...prGrid.querySelectorAll('.st')];
  let prLen = 0, prStops = [], prTick = false;
  function prDraw(){
    const W = prGrid.clientWidth, H = prGrid.clientHeight;   // offsets ignore reveal/tilt transforms
    const pts = prSteps.map(st => { const o = st.querySelector('.st-out'); return [st.offsetLeft + o.offsetLeft + o.offsetWidth / 2, st.offsetTop + o.offsetTop + o.offsetHeight / 2]; });
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++){   // Catmull-Rom -> Bezier
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, k = .9 / 6;
      d += ` C${p1[0] + (p2[0] - p0[0]) * k} ${p1[1] + (p2[1] - p0[1]) * k} ${p2[0] - (p3[0] - p1[0]) * k} ${p2[1] - (p3[1] - p1[1]) * k} ${p2[0]} ${p2[1]}`;
    }
    prRoad.setAttribute('viewBox', `0 0 ${W} ${H}`);
    prRoad.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
    prLen = prPath.getTotalLength();
    // where each card sits along the road (chord-length estimate)
    const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
    const tot = seg.reduce((a, b) => a + b, 0) || 1;
    let acc = 0; prStops = [0, ...seg.map(v => (acc += v) / tot)];
    prFill.style.strokeDasharray = prLen;
    prUpdate();
  }
  function prUpdate(){
    prTick = false;
    let p = 1;
    if (!reduce){
      const r = prGrid.getBoundingClientRect(), vh = innerHeight;
      p = Math.min(1, Math.max(0, (vh * .62 - r.top) / Math.max(1, r.height - vh * .1)));
    }
    prFill.style.strokeDashoffset = prLen * (1 - p);
    const pt = prPath.getPointAtLength(Math.max(.001, p) * prLen);
    prRoad.querySelectorAll('circle').forEach(c => { c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); });
    prSteps.forEach((st, i) => st.classList.toggle('on', p >= prStops[i] - .02));
    prRoad.classList.toggle('idle', p < .01 || p > .995);
  }
  prDraw();
  addEventListener('resize', prDraw);
  document.fonts.ready.then(prDraw);
  addEventListener('load', prDraw);
  addEventListener('scroll', () => { if (!prTick){ prTick = true; requestAnimationFrame(prUpdate); } }, {passive:true});

  /* ---- Proof: auto-sliding dashboards + world map pins ---- */
  const pfData = [...document.querySelectorAll('#pfData span')], pfTrack = document.getElementById('pfTrack');
  const pfDots = [...document.querySelectorAll('#pfDots button')], pfPins = [...document.querySelectorAll('.pf-map .pin-st')];
  const pfNum = document.getElementById('pfNum'), pfOrd = document.getElementById('pfOrd'), pfProg = document.getElementById('pfProg'), pfCap = document.getElementById('pfCap');
  const PFDUR = 4200; let pfI = 0, pfT, pfHold = false, pfSeen = false, pfRaf;
  const inr = n => n.toLocaleString('en-IN');
  function pfCount(to, pre){
    cancelAnimationFrame(pfRaf);
    if (reduce){ pfNum.textContent = pre + inr(to); return; }
    const t0 = performance.now(), d = 900;
    const step = now => { const k = Math.max(0, Math.min(1, (now - t0) / d)), e = 1 - Math.pow(1 - k, 3);
      pfNum.textContent = pre + inr(Math.round(to * e)); if (k < 1) pfRaf = requestAnimationFrame(step); };
    pfRaf = requestAnimationFrame(step);
  }
  function pfShow(i){
    pfI = (i + pfData.length) % pfData.length;
    const d = pfData[pfI].dataset;
    pfTrack.style.transform = `translateX(${-pfI * 100}%)`;
    pfDots.forEach((x, k) => x.classList.toggle('on', k === pfI));
    pfPins.forEach(p => p.classList.toggle('on', p.dataset.c === d.c));
    pfCount(+d.v, d.p);
    pfOrd.textContent = d.o + ' orders';
    pfCap.innerHTML = `Store <b>${pfI + 1}</b> of ${pfData.length}`;
    pfPlay();
  }
  function pfPlay(){
    clearTimeout(pfT); pfProg.classList.remove('run');
    if (reduce || pfHold || !pfSeen) return;
    pfProg.style.setProperty('--pfdur', PFDUR + 'ms'); void pfProg.offsetWidth; pfProg.classList.add('run');
    pfT = setTimeout(() => pfShow(pfI + 1), PFDUR);
  }
  pfDots.forEach((b, k) => b.addEventListener('click', () => pfShow(k)));
  pfPins.forEach(p => p.addEventListener('click', () => { const k = pfData.findIndex(x => x.dataset.c === p.dataset.c); if (k > -1) pfShow(k); }));
  const pfWin = document.querySelector('.pf-win');
  pfWin.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse'){ pfHold = true; pfPlay(); } });
  pfWin.addEventListener('pointerleave', () => { pfHold = false; pfPlay(); });
  pfPins.forEach(p => p.classList.toggle('on', p.dataset.c === pfData[0].dataset.c));
  new IntersectionObserver(([e]) => { pfSeen = e.isIntersecting; pfPlay(); }, {threshold:.35}).observe(document.getElementById('pfScreen'));

  /* ---- Get in touch: simple form -> WhatsApp ---- */
  const gtForm = document.getElementById('gtForm');
  gtForm.querySelectorAll('input,textarea').forEach(el => el.addEventListener('input', () => el.classList.remove('bad')));
  gtForm.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    const hint = document.getElementById('gtHint');
    for (const id of ['gtName', 'gtPhone']) if (!v(id)){ const el = document.getElementById(id); el.classList.add('bad'); el.focus(); hint.textContent = 'Please add your ' + (id === 'gtName' ? 'name.' : 'phone number.'); return; }
    hint.textContent = 'We usually reply within a few hours.';
    const lines = [`Hi, I'm ${v('gtName')}.`, `Service: ${v('gtNeed')}`, `Phone: ${v('gtPhone')}`];
    if (v('gtEmail')) lines.push(`Email: ${v('gtEmail')}`);
    if (v('gtMsg')) lines.push('', v('gtMsg'));
    const payload = {name: v('gtName'), phone: v('gtPhone'), email: v('gtEmail'), service: v('gtNeed'), message: v('gtMsg'), page: location.pathname};
    fetch('/api/leads', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload), keepalive:true}).catch(() => {});
    window.dataLayer && window.dataLayer.push({event:'generate_lead', service: payload.service});
    window.fbq && window.fbq('track', 'Lead', {content_name: payload.service});
    window.open((window.__SAHOO__ && window.__SAHOO__.wa || '') + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });

  /* ---- Services: expanding panels ---- */
  const svs = [...document.querySelectorAll('#svxRow .sv')];
  const svOpen = el => svs.forEach(x => x.classList.toggle('on', x === el));
  svs.forEach(el => {
    el.addEventListener('click', () => svOpen(el));
    el.addEventListener('focus', () => svOpen(el));
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && innerWidth > 980) svOpen(el); });
  });


;



;

(() => {
  const g = document.getElementById('shipRoutes'); if (!g) return;
  const box = document.getElementById('shipBox'), beams = [...g.querySelectorAll('.bm')];
  const pins = [...document.querySelectorAll('.pf-map .tp[data-i]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // nearest first, then outwards, so the web grows naturally
  const order = beams.map((b, i) => [i, b.querySelector('.bm-ray').getTotalLength()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  let k = 0, seen = false, busy = false, timer;
  const ease = t => 1 - Math.pow(1 - t, 3);
  function fly(b, done){
    const ray = b.querySelector('.bm-ray'), glow = b.querySelector('.bm-glow'), L = ray.getTotalLength(), seg = Math.min(26, L * .45);
    [ray, glow].forEach(p => { p.style.strokeDasharray = `${seg} ${L + seg}`; p.style.strokeDashoffset = seg; });
    b.classList.add('go');
    const dur = 380 + L * 2.1, t0 = performance.now();
    const step = now => {
      const t = Math.max(0, Math.min(1, (now - t0) / dur)), e = ease(t), off = seg - e * (L + seg * .15);
      ray.style.strokeDashoffset = off; glow.style.strokeDashoffset = off;
      b.style.setProperty('--p', e);
      if (t < 1) return requestAnimationFrame(step);
      b.classList.remove('go'); b.classList.add('linked');
      pins[+b.dataset.i].classList.add('on');
      done();
    };
    requestAnimationFrame(step);
  }
  function reset(){ beams.forEach(b => b.classList.add('fade')); pins.forEach(p => p.classList.add('fade'));
    setTimeout(() => { beams.forEach(b => b.classList.remove('linked', 'fade')); pins.forEach(p => p.classList.remove('on', 'fade')); }, 900); }
  function next(){
    if (!seen){ busy = false; return; } busy = true;
    if (k === order.length){ timer = setTimeout(() => { reset(); k = 0; timer = setTimeout(next, 1000); }, 3200); return; }
    fly(beams[order[k++]], () => { timer = setTimeout(next, 70); });
  }
  if (reduce){ beams.forEach(b => b.classList.add('linked')); pins.forEach(p => p.classList.add('on')); return; }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !busy) next(); }, {threshold:.3}).observe(box);
})();
