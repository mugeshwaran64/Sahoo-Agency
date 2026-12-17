/* Contact page: form -> lead + WhatsApp */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---- Prefill the service from ?service= (links from the Services page) ---- */
  const want = new URLSearchParams(location.search).get('service');
  if (want){ const sel = document.getElementById('gtNeed'); const o = sel && [...sel.options].find(x => x.value.toLowerCase() === want.toLowerCase() || x.text.toLowerCase() === want.toLowerCase()); if (o) sel.value = o.value; }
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

})();
