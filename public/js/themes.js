
(() => {
  // Likes are remembered on this device. A shared count across all visitors needs a small backend.
  document.querySelectorAll('.like').forEach(b => {
    const key = 'sahoo-like-' + b.dataset.id, num = b.querySelector('span'), base = +b.dataset.base;
    const render = on => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); num.textContent = base + (on ? 1 : 0); };
    render(localStorage.getItem(key) === '1');
    b.addEventListener('click', () => {
      const on = !b.classList.contains('on');
      localStorage.setItem(key, on ? '1' : '0'); render(on);
      fetch('/api/themes/like', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id: b.dataset.id, delta: on ? 1 : -1})}).catch(() => {});
      b.classList.remove('pop'); void b.offsetWidth; if (on) b.classList.add('pop');
    });
  });
})();

;

(() => {
  // card preview height (for hover-scroll distance)
  const fit = () => document.querySelectorAll('.tk-prev').forEach(p => p.style.setProperty('--ph', p.clientHeight + 'px'));
  fit(); addEventListener('resize', fit);
  // live preview
  const lp = document.getElementById('lp'), frame = document.getElementById('lpFrame'), nameEl = document.getElementById('lpName'), buy = document.getElementById('lpBuy');
  const NAMES = window.__THEME_NAMES__ || {};
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.open;
    frame.innerHTML = document.getElementById('tpl-' + id).innerHTML;
    nameEl.textContent = NAMES[id] + ' · Live preview';
    buy.href = window.__SAHOO__.wa + '?text=' + encodeURIComponent(`Hi, I'm interested in the ${NAMES[id]} Shopify theme`); buy.target = '_blank';
    frame.classList.remove('mob'); lp.querySelectorAll('.lp-dev button').forEach((x, k) => x.classList.toggle('on', k === 0));
    lp.showModal(); lp.querySelector('.lp-stage').scrollTop = 0;
  }));
  lp.querySelectorAll('.lp-dev button').forEach(b => b.addEventListener('click', () => {
    lp.querySelectorAll('.lp-dev button').forEach(x => x.classList.toggle('on', x === b));
    frame.classList.toggle('mob', b.dataset.dev === 'mob');
  }));
  document.getElementById('lpX').addEventListener('click', () => lp.close());
  lp.addEventListener('click', e => { if (e.target === lp) lp.close(); });
})();

;


