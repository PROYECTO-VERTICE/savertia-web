const icons = {
  gear: '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  flow: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><path d="M10 6h7v8M6 10v7h8"/>',
  brain: '<path d="M12 5a4 4 0 0 0-7 3 4 4 0 0 0-1 7 4 4 0 0 0 8 3m0-13a4 4 0 0 1 7 3 4 4 0 0 1 1 7 4 4 0 0 1-8 3V5m-6 7h3m6 0h3"/>',
  chart: '<path d="M3 3v18h18M7 16v-4m5 4V8m5 8V5"/>',
  link: '<path d="M9 15l6-6m-7 3-3 3a4 4 0 0 0 6 6l3-3m2-6 3-3a4 4 0 0 0-6-6l-3 3"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>'
};
const services = [
  ['gear', 'Consultoría y eficiencia empresarial', 'Detectamos cuellos de botella, tareas duplicadas y oportunidades de mejora.', 'Diagnóstico empresarial'],
  ['flow', 'Automatización de procesos', 'Reducimos trabajo manual mediante flujos, avisos y tareas automatizadas.', 'Automatización de procesos'],
  ['brain', 'Inteligencia artificial aplicada', 'Evaluamos y diseñamos asistentes y soluciones de IA útiles para tu operación.', 'Inteligencia artificial'],
  ['chart', 'Datos y control de negocio', 'Diseñamos cuadros de mando y sistemas de reporting para decidir con más claridad.', 'Diagnóstico empresarial'],
  ['link', 'Integración y digitalización', 'Conectamos herramientas, CRM y aplicaciones para evitar información dispersa.', 'Integración de herramientas'],
  ['users', 'Acompañamiento y formación', 'Ayudamos a tu equipo a adoptar cambios, medir resultados y mantener las mejoras.', 'Otro']
];
const sg = document.getElementById('servicegrid');
for (const [i, t, d, v] of services) {
  let el = document.createElement('article');
  el.className = 'service';
  el.innerHTML = `<div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[i]}</svg></div><h3>${t}</h3><p>${d}</p><a href="#contacto" data-interest="${v}">Me interesa ↗</a>`;
  sg.append(el)
}
const $ = id => document.getElementById(id);
const fmt = new Intl.NumberFormat('es-ES', {
  maximumFractionDigits: 1
});

function calc() {
  let h = +$('hours').value,
    r = +$('rate').value,
    p = +$('pct').value;
  let n = h * p / 100;
  $('hoursO').textContent = h + ' h';
  $('rateO').textContent = r + ' €';
  $('pctO').textContent = p + ' %';
  $('timeR').textContent = fmt.format(n) + ' h';
  $('moneyR').textContent = fmt.format(n * r * 12) + ' €'
}
for (const id of ['hours', 'rate', 'pct']) $(id).addEventListener('input', calc);
calc();
const nav = $('navlinks'),
  menu = $('menu');
menu.addEventListener('click', () => {
  let open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open))
});
document.addEventListener('click', e => {
  const a = e.target.closest('[data-interest]');
  if (a) $('interest').value = a.dataset.interest;
  if (e.target.closest('#navlinks a,#navlinks button')) {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false')
  }
  const b = e.target.closest('[data-open]');
  if (b) $(b.dataset.open).showModal();
  const c = e.target.closest('[data-close]');
  if (c) c.closest('dialog').close()
});
let request = '';
$('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  let f = new FormData(e.target);
  request = ['Solicitud de contacto — Savertia', 'Nombre: ' + f.get('nombre'), 'Empresa: ' + f.get('empresa'), 'Correo: ' + f.get('correo'), 'Interés: ' + f.get('interes'), 'Necesidad: ' + f.get('mensaje')].join('\n');
  $('formFeedback').textContent = 'Solicitud preparada. Todavía no se ha enviado.';
  $('formActions').classList.remove('hidden')
});
$('contactForm').addEventListener('input', () => {
  if (request) {
    request = '';
    $('formActions').classList.add('hidden');
    $('formFeedback').textContent = ''
  }
});
$('copyRequest').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(request);
    $('formFeedback').textContent = 'Solicitud copiada. Puedes enviarla por tu canal habitual.'
  } catch {
    let t = document.createElement('textarea');
    t.value = request;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.append(t);
    t.select();
    let ok = document.execCommand('copy');
    t.remove();
    $('formFeedback').textContent = ok ? 'Solicitud copiada.' : 'No se pudo copiar. Utiliza Guardar solicitud.'
  }
});
$('downloadRequest').addEventListener('click', () => {
  let u = URL.createObjectURL(new Blob([request], {
    type: 'text/plain;charset=utf-8'
  }));
  let a = document.createElement('a');
  a.href = u;
  a.download = 'solicitud-savertia.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000)
});
$('year').textContent = new Date().getFullYear();