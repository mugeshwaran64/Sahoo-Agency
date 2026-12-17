/* About page: Instagram row glides on its own, pauses on hover/touch, wraps seamlessly. */
(() => {
  const row = document.getElementById('igRow'); if (!row) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loop = row.dataset.loop === '1';
  const SPEED = 0.45; // px per frame
  let visible = false, hold = 0, raf = 0, acc = row.scrollLeft;

  const half = () => row.scrollWidth / 2;
  const frame = () => {
    raf = 0;
    if (!visible || reduce) return;
    if (performance.now() > hold){
      acc += SPEED;
      if (loop && acc >= half()) acc -= half();
      else if (!loop && acc >= row.scrollWidth - row.clientWidth - 1) acc = 0;
      row.scrollLeft = acc;
    } else acc = row.scrollLeft;
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const pause = ms => { hold = performance.now() + ms; acc = row.scrollLeft; };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, {threshold:.15}).observe(row);
  row.addEventListener('pointerdown', () => pause(3000));
  row.addEventListener('touchstart', () => pause(3000), {passive:true});
  row.addEventListener('wheel', () => pause(2500), {passive:true});
  row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = Infinity; });
  row.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') pause(400); });
  row.addEventListener('focusin', () => { hold = Infinity; });
  row.addEventListener('focusout', () => pause(400));
  row.addEventListener('scroll', () => { if (performance.now() <= hold) acc = row.scrollLeft; }, {passive:true});

  document.querySelectorAll('.ig-arw').forEach(b => b.addEventListener('click', () => {
    const card = row.querySelector('.ig-card'); const step = card ? card.offsetWidth + 12 : 300;
    pause(4000);
    row.scrollBy({left: step * +b.dataset.dir * 2, behavior: reduce ? 'auto' : 'smooth'});
  }));
})();
