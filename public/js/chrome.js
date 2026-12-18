/* Site chrome: header, mobile menu, footer, back-to-top, scroll reveal, swipe rows, click tracking. Loaded on every page. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- Scroll reveal ---- */
  if ('IntersectionObserver' in window && !reduce){
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.12, rootMargin:'0px 0px -6% 0px'});
    $$('.rv').forEach(el => io.observe(el));
  } else $$('.rv').forEach(el => el.classList.add('in'));

  /* ---- Header: sliding pill on desktop ---- */
  const hd = $('#hd'), nav = $('.hd-nav');
  if (nav){
    const pill = $('.hd-pill', nav), links = $$('a', nav), cur = $('[aria-current="page"]', nav);
    const moveTo = el => {
      links.forEach(l => l.classList.toggle('is-on', l === el));
      if (!el){ pill.classList.remove('on'); return; }
      pill.classList.add('on'); pill.style.width = el.offsetWidth + 'px'; pill.style.transform = `translateX(${el.offsetLeft}px)`;
    };
    links.forEach(l => { l.addEventListener('mouseenter', () => moveTo(l)); l.addEventListener('focus', () => moveTo(l)); });
    nav.addEventListener('mouseleave', () => moveTo(cur));
    document.fonts.ready.then(() => moveTo(cur));
    addEventListener('resize', () => moveTo(cur));
  }

  /* ---- Header: hide on scroll down, show on scroll up ---- */
  // Distance-based: hide after ~56px of steady downward scroll, show after ~24px up.
  // (Comparing frame-to-frame deltas made it flicker on slow scrolls and trackpads.)
  let lastY = Math.max(0, scrollY), acc = 0, hidden = false, ticking = false;
  const setHidden = v => { if (v !== hidden){ hidden = v; hd.classList.toggle('is-hidden', v); } };
  const onScroll = () => {
    ticking = false;
    const y = Math.max(0, scrollY), d = y - lastY;
    lastY = y;
    hd.classList.toggle('is-scrolled', y > 8);
    if (document.body.classList.contains('menu-open') || y < 140){ acc = 0; setHidden(false); }
    else if (d){
      acc = (d > 0) === (acc > 0) ? acc + d : d;
      if (acc > 56) setHidden(true); else if (acc < -24) setHidden(false);
    }
    upTick();
  };
  addEventListener('scroll', () => { if (!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});

  /* ---- Mobile menu ---- */
  const btn = $('.hd-menu'), sheet = $('#mnav');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('.hd-menu-t', btn).textContent = open ? 'Close' : 'Menu';
    if (open) setHidden(false); else btn.focus({preventScroll:true});
  };
  if (btn && sheet){
    btn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    $$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
    matchMedia('(min-width:1061px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* ---- Footer: accordions only on phones ---- */
  const mq = matchMedia('(max-width:760px)');
  const syncCols = () => $$('.sf-col').forEach(d => { d.open = !mq.matches; });
  syncCols(); mq.addEventListener('change', syncCols);
  $$('.sf-col summary').forEach(s => s.addEventListener('click', e => { if (!mq.matches) e.preventDefault(); }));

  /* ---- Footer: live studio clock ---- */
  const ftTime = $('#ftTime'), ftState = $('#ftState'), ftClock = $('#ftClock');
  const tick = () => {
    if (!ftTime) return;
    const f = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit', weekday:'short', hour12:false});
    const p = Object.fromEntries(f.formatToParts(new Date()).map(x => [x.type, x.value]));
    const h = +p.hour, open = p.weekday !== 'Sun' && h >= 10 && h < 20;
    ftTime.textContent = `${p.hour}:${p.minute}`;
    ftState.textContent = open ? 'IST · Studio open' : 'IST · We reply by 10:00';
    ftClock.classList.toggle('open', open);
  };
  tick(); setInterval(tick, 30000);
  const toTop = e => { e && e.preventDefault(); scrollTo({top:0, behavior: reduce ? 'auto' : 'smooth'}); };
  $$('#ftUp').forEach(a => a.addEventListener('click', toTop));

  /* ---- Floating back-to-top with progress ring ---- */
  const up = $('#toTop'), ring = $('#toTopP');
  function upTick(){
    if (!up) return;
    const max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    up.classList.toggle('show', y > innerHeight * .8);
    if (ring) ring.style.strokeDashoffset = 138 * (1 - (max > 0 ? y / max : 0));
  }
  if (up) up.addEventListener('click', () => toTop());
  upTick();

  /* ---- Swipe rows on phones: dots that follow the scroll ---- */
  $$('.sw').forEach(row => {
    const items = [...row.children].filter(el => getComputedStyle(el).display !== 'none' && el.tagName !== 'svg'); if (items.length < 2) return;
    const dots = document.createElement('div'); dots.className = 'sw-dots'; dots.setAttribute('aria-hidden', 'true');
    items.forEach(() => dots.appendChild(document.createElement('i')));
    row.after(dots);
    const ds = [...dots.children];
    let t = false;
    const upd = () => {
      t = false;
      const x = row.scrollLeft, w = items[0].offsetWidth + 12;
      const i = Math.min(items.length - 1, Math.round(x / Math.max(1, w)));
      const atEnd = x + row.clientWidth >= row.scrollWidth - 4;
      ds.forEach((d, k) => d.classList.toggle('on', k === (atEnd ? items.length - 1 : i)));
    };
    row.addEventListener('scroll', () => { if (!t){ t = true; requestAnimationFrame(upd); } }, {passive:true});
    upd();
  });

  /* ---- Conversion tracking for contact clicks (GA4 / GTM / Meta) ---- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    const h = a.getAttribute('href') || '';
    const ev = a.dataset.track || (h.includes('wa.me') ? 'whatsapp_click' : h.startsWith('tel:') ? 'call_click' : h.startsWith('mailto:') ? 'email_click' : null);
    if (!ev) return;
    window.dataLayer && window.dataLayer.push({event: ev, link_url: h, page: location.pathname});
    window.gtag && window.gtag('event', ev, {link_url: h});
    window.fbq && window.fbq('track', 'Contact', {method: ev});
  });

  /* ---- Lead conversion: GA4 key event, Google Ads conversion, Meta Lead ---- */
  window.__lead = service => {
    const b = window.__SAHOO__ || {};
    window.dataLayer && window.dataLayer.push({event: 'generate_lead', service});
    if (window.gtag){
      window.gtag('event', 'generate_lead', {service, page: location.pathname});
      if (b.ads) window.gtag('event', 'conversion', {send_to: b.ads});
    }
    window.fbq && window.fbq('track', 'Lead', {content_name: service});
    window.clarity && window.clarity('event', 'lead');
  };
})();
