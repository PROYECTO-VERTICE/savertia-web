(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const form = $('#dx');
  const steps = $$('.step', form);
  const dots = $$('.steps li');
  const prev = $('#prev'), next = $('#next'), send = $('#send'), err = $('#ferr'), bar = $('#bar');
  let cur = 1;

  // Colaborador y sector desde el enlace: ?ref=asesoir&sector=inmobiliaria
  const params = new URLSearchParams(location.search);
  const clean = v => (v || '').replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 60);
  const ref = clean(params.get('ref'));
  if (ref) {
    const pretty = ref.replace(/[-_]+/g, ' ').replace(/\b\p{L}/gu, c => c.toUpperCase());
    $('#origen').value = `colaborador:${ref}`;
    $('#recomendado').value = pretty;
    $('#refName').textContent = pretty;
    $('#refNote').hidden = false;
  } else {
    $('#ckRef').hidden = true;
  }
  const sec = clean(params.get('sector')).toLowerCase();
  if (sec) {
    const opt = [...$('#sector').options].find(o => o.text.toLowerCase().startsWith(sec.slice(0, 6)));
    if (opt) $('#sector').value = opt.value || opt.text;
  }

  const show = n => {
    cur = n;
    steps.forEach(s => { s.hidden = +s.dataset.step !== n; });
    dots.forEach(d => {
      const i = +d.dataset.dot;
      d.classList.toggle('is-on', i === n);
      d.classList.toggle('is-done', i < n);
    });
    bar.style.width = `${(n / steps.length) * 100}%`;
    prev.hidden = n === 1;
    next.hidden = n === steps.length;
    send.hidden = n !== steps.length;
    err.textContent = '';
    const first = $('input:not([type=hidden]), select, textarea', steps[n - 1]);
    form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 250);
  };

  const validate = n => {
    const step = steps[n - 1];
    let firstBad = null;
    const msgs = [];
    $$('[aria-invalid]', step).forEach(el => el.removeAttribute('aria-invalid'));
    $$('input[required]:not([type=radio]):not([type=checkbox]), select[required], textarea[required]', step).forEach(el => {
      const bad = !el.value.trim() || (el.type === 'email' && !el.checkValidity());
      if (bad) { el.setAttribute('aria-invalid', 'true'); firstBad ||= el; }
    });
    const radioNames = [...new Set($$('input[type=radio][required]', step).map(r => r.name))];
    radioNames.forEach(name => {
      if (!$(`input[name="${name}"]:checked`, step)) {
        const fs = $(`input[name="${name}"]`, step).closest('fieldset');
        fs.setAttribute('aria-invalid', 'true');
        firstBad ||= $(`input[name="${name}"]`, step);
      }
    });
    const ck = $('input[type=checkbox][required]', step);
    if (ck && !ck.checked) { firstBad ||= ck; msgs.push('acepta la Política de privacidad'); }
    if (firstBad) {
      const email = $('input[type=email][aria-invalid]', step);
      err.textContent = email && email.value ? 'Revisa el correo electrónico: parece que no es válido.'
        : msgs.length && firstBad === ck ? 'Para enviar la solicitud, ' + msgs[0] + '.'
        : 'Completa los campos marcados para continuar.';
      firstBad.focus();
      return false;
    }
    return true;
  };

  next.addEventListener('click', () => { if (validate(cur)) show(cur + 1); });
  prev.addEventListener('click', () => show(cur - 1));
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && cur < steps.length) {
      e.preventDefault(); next.click();
    }
  });
  form.addEventListener('submit', e => {
    if (!validate(cur)) { e.preventDefault(); return; }
    send.disabled = true;
    send.textContent = 'Enviando…';
  });

  show(1);
  window.scrollTo(0, 0);
})();
