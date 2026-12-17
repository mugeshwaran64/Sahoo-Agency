
(() => {
  const qs = [...document.querySelectorAll('.qz-q')], cards = [...document.querySelectorAll('.pc')];
  const res = document.querySelector('.qz-res'), nameEl = document.getElementById('qzName'), whyEl = document.getElementById('qzWhy');
  const WHY = {
    shopify: ['Shopify', 'You want to start selling soon and run the store yourself. Shopify gets you there fastest.'],
    woo: ['WooCommerce', 'You want full control and plenty of content. WooCommerce on WordPress gives you that freedom.'],
    custom: ['Custom build', 'Your idea needs flows a ready-made platform can&rsquo;t handle well. A custom build fits it exactly.']
  };
  let last = '';
  function score(){
    const t = {shopify:0, woo:0, custom:0};
    qs.forEach(q => { const b = q.querySelector('button.on'); b.dataset.s.split(',').forEach(p => { const [k, v] = p.split(':'); t[k] += +v; }); });
    const best = Object.keys(t).sort((a, b) => t[b] - t[a])[0];
    cards.forEach(c => c.classList.toggle('pick', c.dataset.k === best));
    const row = document.getElementById('pcs'), pick = cards.find(c => c.dataset.k === best);
    if (row && pick && last && row.scrollWidth > row.clientWidth + 4) row.scrollTo({left: pick.offsetLeft - row.offsetLeft - 18, behavior: 'smooth'});
    if (best !== last){
      nameEl.textContent = WHY[best][0]; whyEl.innerHTML = WHY[best][1];
      res.classList.remove('swap'); void res.offsetWidth; res.classList.add('swap'); last = best;
    }
  }
  qs.forEach(q => q.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    q.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); score();
  })));
  score();
})();

;


