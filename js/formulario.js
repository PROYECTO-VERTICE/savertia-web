(async () => {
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
  let ref = clean(params.get('ref'));
  const via = params.get('via');
  let verified = null;
  if (via) {
    form.inert = true;
    try {
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(via)) throw Error('invalid');
      const response = await fetch('https://tyxccydojqqcgotbuoru.supabase.co/functions/v1/diagnostic-intake?token=' + encodeURIComponent(via), {cache:'no-store',signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw Error('invalid');
      verified = await response.json();
      if (typeof verified.organization !== 'string' || typeof verified.source !== 'string') throw Error('invalid');
      ref = verified.organization;
      $('#link-token').value = via;
    } catch {
      const notice = document.createElement('p');
      notice.setAttribute('role','alert');
      notice.textContent = 'Este enlace de colaboración no está disponible. Pide a la asesoría un enlace actualizado. No se realizará ningún envío.';
      form.before(notice);
      form.hidden = true;
      form.addEventListener('submit', e => e.preventDefault());
      return;
    }
    form.inert = false;
  }
  if (ref) {
    const pretty = verified ? verified.organization + ' · ' + verified.source : ref.replace(/[-_]+/g, ' ').replace(/\b\p{L}/gu, c => c.toUpperCase());
    $('#origen').value = verified ? 'colaborador:' + verified.organization + ':' + verified.source : `colaborador:${ref}`;
    $('#recomendado').value = pretty;
    $('#recomendado').readOnly = true;
    $('#refOptional').textContent = 'Asignado por el enlace';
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
    if (verified) {
      $('#link-token').value = via;
      $('#recomendado').value = verified.organization + ' · ' + verified.source;
      $('#origen').value = 'colaborador:' + verified.organization + ':' + verified.source;
    }
    send.disabled = true;
    send.textContent = 'Enviando…';
  });

  // ---------- Interacción y resumen en vivo ----------
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (ref) $('#refInline').textContent = $('#refName').textContent;

  // Volver a un paso ya completado desde el indicador
  dots.forEach(d => d.addEventListener('click', () => {
    const i = +d.dataset.dot;
    if (i < cur) show(i);
  }));

  if (fine) {
    const dx = $('.dx'), spot = $('.dx .spot');
    dx.addEventListener('pointermove', e => {
      const r = dx.getBoundingClientRect();
      spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
      spot.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    form.addEventListener('pointermove', e => {
      const r = form.getBoundingClientRect();
      form.style.setProperty('--cx', `${e.clientX - r.left}px`);
      form.style.setProperty('--cy', `${e.clientY - r.top}px`);
    });
    $$('.fbtn').forEach(b => b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--bx', `${e.clientX - r.left}px`);
      b.style.setProperty('--by', `${e.clientY - r.top}px`);
    }));
    if (!reduce) $$('.tilt').forEach(el => {
      const glare = $('.glare', el);
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', `${(x - .5) * 7}deg`);
        el.style.setProperty('--rx', `${(.5 - y) * 7}deg`);
        if (glare) { glare.style.setProperty('--gx', `${x * 100}%`); glare.style.setProperty('--gy', `${y * 100}%`); }
        el.classList.add('is-tilting');
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Resumen en vivo
  const hoursMap = { 'Menos de 2': '≈70', '2 a 5': '≈160', '5 a 10': '≈350', 'Más de 10': '+460', 'No lo sé': '¿?' };
  const setText = (id, val, empty) => {
    const el = $('#' + id); const txt = val || empty;
    if (el.textContent === txt) return;
    el.textContent = txt;
    el.classList.toggle('empty', !val);
    if (val) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  };
  const track = ['empresa', 'sector', 'tamano', 'problema', 'horas_semana', 'nombre', 'email'];
  const update = () => {
    const fd = new FormData(form);
    setText('sEmpresa', (fd.get('empresa') || '').trim(), 'Sin indicar');
    setText('sSector', fd.get('sector'), 'Sin indicar');
    setText('sTamano', fd.get('tamano') ? `${fd.get('tamano')} personas` : '', 'Sin indicar');
    const areas = $$('#probs input:checked').map(i => i.value);
    setText('sAreas', areas.length ? (areas.length > 2 ? `${areas.slice(0, 2).join(', ')} y ${areas.length - 2} más` : areas.join(', ')) : '', 'Ninguna todavía');
    const h = fd.get('horas_semana');
    $('#sHoras').textContent = h ? hoursMap[h] : '–';
    $('#sHorasT').textContent = h === 'No lo sé'
      ? 'Lo calculamos juntos en la llamada'
      : 'horas al año en tareas que se podrían ordenar o automatizar';
    const done = track.filter(k => (fd.get(k) || '').toString().trim()).length + (areas.length ? 1 : 0);
    const pct = Math.round(done / (track.length + 1) * 100);
    $('#pct').textContent = pct;
    $('#meter').style.width = pct + '%';
  };
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  update();

  show(1);
  window.scrollTo(0, 0);
})();
