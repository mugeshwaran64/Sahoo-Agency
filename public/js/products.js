
(() => {
  const steps = [...document.querySelectorAll('#flSteps .fs')], panes = [...document.querySelectorAll('#flPanes .pane')];
  const DUR = 4500, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, t, seen = false, hold = false;
  function show(k){
    i = (k + steps.length) % steps.length;
    steps.forEach((s, n) => { s.classList.remove('on'); void s.offsetWidth; s.classList.toggle('on', n === i); });
    panes.forEach((p, n) => p.classList.toggle('on', n === i));
    play();
  }
  function play(){
    clearTimeout(t);
    steps.forEach(s => s.style.setProperty('--fdur', (reduce || hold || !seen) ? '0ms' : DUR + 'ms'));
    if (reduce || hold || !seen) return;
    t = setTimeout(() => show(i + 1), DUR);
  }
  steps.forEach((s, n) => s.addEventListener('click', () => { hold = true; show(n); }));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); }, {threshold:.35}).observe(document.getElementById('flPanes'));
})();

;


