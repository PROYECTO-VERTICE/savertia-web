(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eur = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });

  // Año
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // Menú móvil
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }));

  // Diálogos
  $$('[data-open]').forEach(b => b.addEventListener('click', () => {
    const d = document.getElementById(b.dataset.open);
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
    if (d && d.showModal) d.showModal();
  }));
  $$('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  // Hero: asignar responsables
  const fix = $('#heroFix');
  if (fix) fix.addEventListener('click', () => {
    const people = ['Laura', 'Marc', 'Laura', 'Marc', 'Laura'];
    const when = ['hoy', 'hoy', 'mañana', 'hoy', 'mañana'];
    $$('#heroRows li').forEach((li, i) => {
      const st = $('.st', li);
      if (st.classList.contains('late')) {
        st.textContent = `Llamada ${when[i]} · ${people[i]}`;
        st.classList.remove('late'); st.classList.add('ok');
      }
    });
    $('#kpiLate').textContent = '0';
    $('#kpiLate').classList.remove('warn');
    fix.textContent = 'Todos tienen responsable y fecha';
    fix.disabled = true;
  });

  // Problemas: pestañas accesibles
  const tabs = $$('.sw');
  const select = (t, focus) => {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
      if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      if (k === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (k === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });

  // Método: capas isométricas
  const layers = $$('#stack .layer');
  const base = { 0: 304, 1: 208, 2: 112, 3: 16 };
  const phaseBtns = $$('#phases button');
  const setPhase = n => {
    phaseBtns.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.layer === n)));
    layers.forEach(g => {
      const i = +g.dataset.i;
      g.classList.toggle('on', i === n);
      g.classList.toggle('done', i < n);
      const lift = i === n ? -14 : 0;
      g.setAttribute('transform', `translate(0,${base[i] + lift})`);
    });
  };
  phaseBtns.forEach(b => b.addEventListener('click', () => setPhase(+b.dataset.layer)));
  setPhase(0);


  // ---------- Interacción al pasar el ratón ----------
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    // Foco de luz que sigue al ratón en la portada
    const hero = $('.hero'), spot = $('.spot');
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
      spot.style.setProperty('--my', `${e.clientY - r.top}px`);
    });

    // Paneles que se inclinan ligeramente hacia el cursor
    $$('.hero-panel, .stage .panel, .calc-panel').forEach(el => {
      el.classList.add('tilt');
      const glare = document.createElement('span'); glare.className = 'glare'; el.append(glare);
      let raf = 0;
      el.addEventListener('pointermove', e => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          el.style.setProperty('--ry', `${(px - .5) * 6}deg`);
          el.style.setProperty('--rx', `${(.5 - py) * 5}deg`);
          el.style.setProperty('--gx', `${px * 100}%`);
          el.style.setProperty('--gy', `${py * 100}%`);
          el.classList.add('is-tilting');
        });
      });
      el.addEventListener('pointerleave', () => {
        cancelAnimationFrame(raf);
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });

    // Brillo de los botones dorados donde está el cursor
    $$('.btn-gold').forEach(b => b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--bx', `${e.clientX - r.left}px`);
      b.style.setProperty('--by', `${e.clientY - r.top}px`);
    }));

    // Pestañas de problemas: cambian al detenerse un momento encima
    tabs.forEach(t => {
      let timer;
      t.addEventListener('pointerenter', () => { timer = setTimeout(() => select(t), 180); });
      t.addEventListener('pointerleave', () => clearTimeout(timer));
    });

    // Método: las capas y las fases responden al pasar por encima
    const methodEl = $('.method');
    let pinned = 0;
    phaseBtns.forEach(b => {
      b.addEventListener('pointerenter', () => setPhase(+b.dataset.layer));
      b.addEventListener('click', () => { pinned = +b.dataset.layer; });
    });
    layers.forEach(g => {
      g.addEventListener('pointerenter', () => setPhase(+g.dataset.i));
      g.addEventListener('click', () => { pinned = +g.dataset.i; setPhase(pinned); });
    });
    methodEl.addEventListener('pointerleave', () => setPhase(pinned));
  }

  // Ticker
  const pause = $('#toolsPause'), ticker = $('#ticker');
  if (reduce) { pause.hidden = true; }
  pause.addEventListener('click', () => {
    const p = ticker.classList.toggle('paused');
    pause.setAttribute('aria-pressed', p);
    pause.textContent = p ? 'Reanudar' : 'Pausar';
  });

  // Calculadora (solo en el navegador)
  const h = $('#hours'), r = $('#rate'), p = $('#pct');
  const calc = () => {
    const hours = +h.value, rate = +r.value, pct = +p.value;
    $('#hoursO').textContent = `${hours} h`;
    $('#rateO').textContent = `${rate} €`;
    $('#pctO').textContent = `${pct} %`;
    const freed = Math.round(hours * pct / 100);
    $('#freeH').textContent = `${freed} h`;
    $('#yearV').textContent = `${eur.format(freed * rate * 12)} €`;
  };
  [h, r, p].forEach(el => el.addEventListener('input', calc));
  calc();

  // Enlaces que preseleccionan el interés del formulario
  $$('[data-interest]').forEach(a => a.addEventListener('click', () => {
    const sel = $('#interest');
    const opt = [...sel.options].find(o => o.text === a.dataset.interest);
    if (opt) sel.value = opt.value;
  }));

  // Formulario: abre el correo del usuario con la solicitud preparada
  const form = $('#contactForm'), msg = $('#formMsg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let firstBad = null;
    $$('input[required], textarea[required]', form).forEach(el => {
      const bad = el.type === 'checkbox' ? !el.checked : !el.value.trim() || (el.type === 'email' && !el.checkValidity());
      el.setAttribute('aria-invalid', bad);
      if (bad && !firstBad) firstBad = el;
    });
    if (firstBad) {
      msg.className = 'form-msg err';
      msg.textContent = firstBad.type === 'checkbox'
        ? 'Para enviar la solicitud, acepta la Política de privacidad.'
        : 'Revisa los campos marcados: nombre, empresa y un correo válido son obligatorios.';
      firstBad.focus();
      return;
    }
    const d = new FormData(form);
    const subject = `Solicitud web: ${d.get('interes')} · ${d.get('empresa')}`;
    const body = `Nombre: ${d.get('nombre')}\nEmpresa: ${d.get('empresa')}\nCorreo: ${d.get('correo')}\nInterés: ${d.get('interes')}\n\n${d.get('mensaje') || ''}`;
    window.location.href = `mailto:admin@savertia.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    msg.className = 'form-msg';
    msg.textContent = 'Se ha abierto tu programa de correo con la solicitud preparada. Solo tienes que enviarla.';
  });
})();
