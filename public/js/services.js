/* Services page: expanding panels + process road */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---- Services: expanding panels ---- */
  const svs = [...document.querySelectorAll('#svxRow .sv')];
  const svOpen = el => svs.forEach(x => x.classList.toggle('on', x === el));
  svs.forEach(el => {
    el.addEventListener('click', () => svOpen(el));
    el.addEventListener('focus', () => svOpen(el));
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && innerWidth > 980) svOpen(el); });
  });


  if (document.getElementById('prGrid')) {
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

  }
})();
