/* ==========================================================
   CONFIG — todo lo editable del sitio está aquí.
   Cambia un valor, guarda, haz push y el sitio se actualiza.
   ========================================================== */
const CONFIG = {
  brand: {
    name: 'Smenos',
    tagline: 'Si es menos, es más',
  },

  siteUrl: 'https://godelcomplete9.github.io/smenos/',

  contact: {
    email: 'andresulloa97@gmail.com', // vacío = se ocultan los botones de correo
    linkedin: '',   // URL completa de LinkedIn (vacío = no se muestra)
    github: 'godelcomplete9',
  },

  // Correos prellenados de los botones «Diagnóstico gratis»
  mail: {
    default:  { subject: 'Diagnóstico gratis de 15 min',
                body: 'Hola, Smenos. Me interesa el diagnóstico gratis de 15 minutos.\n\nEmpresa:\nNúmero de empleados:\nTeléfono (opcional):\n' },
    plan:     { subject: 'Diagnóstico gratis · plan {plan}',
                body: 'Hola, Smenos. Me interesa el plan {plan}. ¿Podemos agendar el diagnóstico gratis de 15 minutos?\n\nEmpresa:\nNúmero de empleados:\n' },
    founders: { subject: 'Quiero ser cliente fundador',
                body: 'Hola, Smenos. Me interesa ser cliente fundador (uno de los primeros 3 pilotos).\n\nEmpresa:\nÁrea para el piloto:\n' },
    calc:     { subject: 'Mi cálculo de ahorro · plan {plan}' },
  },

  // Precios "desde", MXN + IVA
  plans: {
    // Todos los planes son 100% locales.
    // Piloto y Empresa corren en una laptop de la empresa (sin comprar equipo).
    piloto:    { name: 'Piloto',         setup: 25000, monthly: 3500,
                 note: 'Piloto: cuenta solo a los empleados del área del piloto (hasta ~500 archivos). Corre en una laptop de tu empresa.' },
    empresa:   { name: 'Empresa',        setup: 50000, monthly: 6000,
                 note: 'Empresa: toda la empresa, con permisos por rol y sincronización automática. Corre en una laptop de tu empresa.' },
    // Plan de baja latencia y alta velocidad: equipo dedicado que configuramos (equipo aparte).
    velocidad: { name: 'Alta velocidad', setup: 80000, monthly: 10000,
                 note: 'Alta velocidad: baja latencia y más usuarios a la vez. El cálculo no incluye el costo del equipo.' },
  },

  calculator: {
    defaultPlan: 'empresa',
    weeksPerYear: 48,
    hoursPerDay: 8,
    paybackLimitMonths: 24,
    inputs: {
      employees: { value: 15,  min: 3,  max: 200, step: 1 },
      hours:     { value: 4,   min: 1,  max: 15,  step: 0.5 },
      cost:      { value: 100, min: 50, max: 400, step: 10 },
      recover:   { value: 50,  min: 20, max: 80,  step: 5 },
    },
  },

  // Demo del hero (datos de ejemplo, ficticios)
  demo: [
    {
      q: '¿Cuánto vendió la sucursal Norte en marzo?',
      a: 'La sucursal Norte vendió <b>$1,284,500</b> en marzo, 6% más que en febrero.',
      sources: ['ventas_2026.xlsx · hoja Marzo', 'ventas_2026.xlsx · hoja Febrero'],
    },
    {
      q: '¿Qué plazo prometimos en la última propuesta?',
      a: 'Prometimos entregar en <b>6 semanas</b> a partir de la firma, con 40% de anticipo.',
      sources: ['propuesta_cliente_v3.docx · pág. 4'],
    },
    {
      q: '¿Quién aprobó el cambio de proveedor de empaque?',
      a: 'Lo aprobó la gerencia de compras en la junta del <b>14 de febrero</b>.',
      sources: ['minuta_compras_feb.pdf · pág. 2', 'comparativo_proveedores.pptx · diapositiva 7'],
    },
  ],

  // Repos públicos de IA (estrellas reales al publicar; se actualizan solas al cargar)
  repos: [
    { name: 'deepsearch-academic', stars: 187,
      desc: 'Búsqueda profunda con más de 1,000 referencias, inferencia local y generación de reportes.' },
    { name: 'open-deepthink', stars: 155,
      desc: 'Motor multiagente para razonamiento largo, destilación de datos y ciberseguridad.' },
    { name: 'spin-rag', stars: 11,
      desc: 'Técnica de búsqueda en documentos para reconstruir registros de negocio dañados.' },
    { name: 'colibri-ling-flash-3.0', stars: 0,
      desc: 'Corre modelos de IA grandes en el equipo que ya tienes: C puro, sin dependencias.' },
  ],
};

/* ==========================================================
   Utilidades
   ========================================================== */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const fmtMoney = new Intl.NumberFormat('es-MX', {
  style: 'currency', currency: 'MXN', minimumFractionDigits: 0, maximumFractionDigits: 0,
});
const fmtInt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
const fmtDec1 = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtNum = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 });

const money = (n) => fmtMoney.format(Math.round(n)).replace('-', '−');
const hours = (n) => `${fmtInt.format(Math.round(n))} h`;

function mailLink(subject, body) {
  const q = [`subject=${encodeURIComponent(subject)}`];
  if (body) q.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${CONFIG.contact.email}?${q.join('&')}`;
}

function mailFor(kind) {
  const M = CONFIG.mail;
  if (kind.startsWith('plan:')) {
    const plan = CONFIG.plans[kind.slice(5)];
    const name = plan ? plan.name : '';
    return mailLink(M.plan.subject.replace('{plan}', name), M.plan.body.replace('{plan}', name));
  }
  const m = M[kind] || M.default;
  return mailLink(m.subject, m.body);
}

/* ==========================================================
   Contacto y precios
   ========================================================== */
function setupContact() {
  const c = CONFIG.contact;
  const hasMail = Boolean(c.email);
  $$('[data-mail]').forEach((a) => {
    a.hidden = !hasMail;
    if (hasMail && a.dataset.mail !== 'calc') a.href = mailFor(a.dataset.mail);
  });
  $$('[data-no-mail]').forEach((a) => { a.hidden = hasMail; });
  if (c.email) {
    const li = $('[data-if="email"]');
    li.hidden = false;
    $('[data-contact-href="email"]').href = `mailto:${c.email}`;
    $('[data-contact="email"]').textContent = c.email;
  }
  if (c.linkedin) {
    $('[data-if="linkedin"]').hidden = false;
    $('[data-contact-href="linkedin"]').href = c.linkedin;
  }
  if (c.github) {
    $('[data-contact-href="github"]').href = `https://github.com/${c.github}`;
    $('[data-contact="github"]').textContent = `github.com/${c.github}`;
  }

  $$('[data-price]').forEach((el) => {
    const [plan, key] = el.dataset.price.split('.');
    if (CONFIG.plans[plan]) el.textContent = money(CONFIG.plans[plan][key]);
  });
  $$('[data-plan-name]').forEach((el) => {
    const p = CONFIG.plans[el.dataset.planName];
    if (p) el.textContent = p.name;
  });

  const y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
}

/* ==========================================================
   Calculadora de ahorro
   ========================================================== */
const state = {};

function computeSavings(s, plan) {
  const C = CONFIG.calculator;
  const horasPerdidas = s.employees * s.hours * C.weeksPerYear;
  const horasRecuperadas = horasPerdidas * (s.recover / 100);
  const jornadas = horasRecuperadas / C.hoursPerDay;
  const ahorroAnual = horasRecuperadas * s.cost;
  const ahorroMensual = ahorroAnual / 12;
  const costoAnio1 = plan.setup + plan.monthly * 12;
  const costoAnio2 = plan.monthly * 12;
  const netoAnio1 = ahorroAnual - costoAnio1;
  const netoAnio2 = ahorroAnual - costoAnio2;
  const divisor = ahorroMensual - plan.monthly;
  const meses = divisor > 0 ? plan.setup / divisor : Infinity;
  const conviene = divisor > 0 && meses <= C.paybackLimitMonths;
  return { horasPerdidas, horasRecuperadas, jornadas, ahorroAnual, ahorroMensual,
    costoAnio1, costoAnio2, netoAnio1, netoAnio2, divisor, meses, conviene };
}

function animateValue(el, to, format) {
  if (!el) return;
  const from = typeof el._v === 'number' ? el._v : to;
  el._v = to;
  el.dataset.value = to;
  if (reducedMotion || from === to || !isFinite(from) || !isFinite(to)) {
    el.textContent = format(to);
    return;
  }
  cancelAnimationFrame(el._raf);
  const start = performance.now();
  const dur = 650;
  const tick = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - t, 3);
    el.textContent = format(from + (to - from) * e);
    if (t < 1) el._raf = requestAnimationFrame(tick);
    else el.textContent = format(to);
  };
  el._raf = requestAnimationFrame(tick);
}

function setupCalculator() {
  const C = CONFIG.calculator;
  Object.entries(C.inputs).forEach(([key, cfg]) => {
    state[key] = cfg.value;
    $$(`[data-key="${key}"]`).forEach((input) => {
      input.min = cfg.min;
      input.max = cfg.max;
      input.step = cfg.step;
      input.value = cfg.value;
      const commit = (raw, final) => {
        let v = parseFloat(String(raw).replace(',', '.'));
        if (!isFinite(v)) { if (!final) return; v = state[key]; }
        if (final || input.type === 'range') v = Math.min(cfg.max, Math.max(cfg.min, v));
        else if (v < cfg.min || v > cfg.max) return; // espera a que termine de escribir
        state[key] = v;
        $$(`[data-key="${key}"]`).forEach((other) => {
          if (other !== input || final) other.value = v;
        });
        update();
      };
      input.addEventListener('input', () => commit(input.value, false));
      input.addEventListener('change', () => commit(input.value, true));
    });
  });

  // Plan (radios)
  const wrap = $('#plan-options');
  Object.entries(CONFIG.plans).forEach(([id, p]) => {
    const input = document.createElement('input');
    input.type = 'radio'; input.name = 'plan'; input.id = `plan-${id}`; input.value = id;
    if (id === C.defaultPlan) input.checked = true;
    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.innerHTML = `${p.name}<small>${money(p.setup)} + ${money(p.monthly)}/mes</small>`;
    input.addEventListener('change', update);
    wrap.append(input, label);
  });
  state.plan = C.defaultPlan;

  $('#calc-form').addEventListener('submit', (e) => e.preventDefault());
  update();
}

function update() {
  const checked = $('input[name="plan"]:checked');
  state.plan = checked ? checked.value : CONFIG.calculator.defaultPlan;
  const plan = CONFIG.plans[state.plan];
  const r = computeSavings(state, plan);
  window.__smenosLast = r; // útil para pruebas

  $$('input[type="range"]').forEach((el) => {
    const pct = ((el.value - el.min) / (el.max - el.min)) * 100;
    el.style.setProperty('--fill', `${pct}%`);
  });

  $('#plan-hint').textContent = plan.note;
  $('#employees-hint').textContent = state.plan === 'piloto'
    ? 'En el Piloto, cuenta solo a los empleados del área del piloto.'
    : 'Personas que consultan archivos de la empresa en su día a día.';
  $('#r-plan').textContent = plan.name;

  animateValue($('#r-saving'), r.ahorroAnual, money);
  animateValue($('#r-saving-month'), r.ahorroMensual, (v) => `${money(v)} al mes`);
  animateValue($('#r-lost'), r.horasPerdidas, hours);
  animateValue($('#r-recovered'), r.horasRecuperadas, hours);
  animateValue($('#r-days'), r.jornadas, (v) => `${fmtInt.format(Math.round(v))} jornadas de ${CONFIG.calculator.hoursPerDay} h`);
  animateValue($('#r-cost1'), r.costoAnio1, money);
  animateValue($('#r-net1'), r.netoAnio1, money);
  animateValue($('#r-net2'), r.netoAnio2, money);
  $('#r-net1').classList.toggle('is-negative', r.netoAnio1 < 0);
  $('#r-net2').classList.toggle('is-negative', r.netoAnio2 < 0);

  const pb = $('#r-payback');
  const verdict = $('#r-verdict');
  if (r.conviene) {
    animateValue(pb, r.meses, (v) => `${fmtDec1.format(v)} meses`);
    verdict.hidden = true;
  } else {
    cancelAnimationFrame(pb._raf);
    pb._v = undefined;
    pb.textContent = r.divisor > 0 ? `${fmtDec1.format(r.meses)} meses` : 'No se recupera';
    verdict.hidden = false;
    verdict.textContent = 'Con estos números este plan todavía no conviene; prueba el Piloto o platiquemos.';
  }

  animateValue($('#peek-saving'), r.ahorroAnual, money);
  $('#peek-payback').textContent = r.conviene
    ? `Se recupera en ${fmtDec1.format(r.meses)} meses`
    : 'Todavía no conviene';

  renderFormulas(r, plan);
  const mailCalc = $('[data-mail="calc"]');
  if (mailCalc && CONFIG.contact.email) {
    mailCalc.href = mailLink(CONFIG.mail.calc.subject.replace('{plan}', plan.name), calcMessage(r, plan));
  }
}

function calcMessage(r, plan) {
  const s = state;
  return [
    'Hola, Smenos. Hice mi cálculo en su sitio:',
    `• Plan: ${plan.name}`,
    `• ${fmtNum.format(s.employees)} empleados, ${fmtNum.format(s.hours)} h/semana buscando, ${money(s.cost)}/h, ${fmtNum.format(s.recover)}% recuperado`,
    `• Horas recuperadas: ${hours(r.horasRecuperadas)} al año (${fmtInt.format(Math.round(r.jornadas))} jornadas)`,
    `• Ahorro estimado: ${money(r.ahorroAnual)} al año (${money(r.ahorroMensual)}/mes)`,
    `• Costo año 1: ${money(r.costoAnio1)} · Neto año 1: ${money(r.netoAnio1)}`,
    r.conviene
      ? `• Se recupera en ${fmtDec1.format(r.meses)} meses · Desde el año 2: ${money(r.netoAnio2)} netos al año`
      : '• Con estos números el plan todavía no conviene',
    '',
    '¿Podemos agendar el diagnóstico gratis de 15 minutos?',
    'Empresa:',
  ].join('\n');
}

function renderFormulas(r, plan) {
  const s = state;
  const C = CONFIG.calculator;
  const items = [
    `<b>Horas perdidas al año</b> = ${fmtNum.format(s.employees)} personas × ${fmtNum.format(s.hours)} h a la semana × ${C.weeksPerYear} semanas = ${hours(r.horasPerdidas)}.`,
    `<b>Horas recuperadas</b> = ${hours(r.horasPerdidas)} × ${fmtNum.format(s.recover)}% = ${hours(r.horasRecuperadas)}. Entre ${C.hoursPerDay} h, son ${fmtInt.format(Math.round(r.jornadas))} jornadas de trabajo.`,
    `<b>Ahorro al año</b> = ${hours(r.horasRecuperadas)} × ${money(s.cost)} por hora = ${money(r.ahorroAnual)}. Entre 12, son ${money(r.ahorroMensual)} al mes.`,
    `<b>Costo del año 1</b> = ${money(plan.setup)} de implementación + ${money(plan.monthly)} × 12 meses = ${money(r.costoAnio1)}. Desde el año 2 solo pagas la mensualidad: ${money(r.costoAnio2)}.`,
    `<b>Neto</b> = ahorro − costo: ${money(r.netoAnio1)} el año 1 y ${money(r.netoAnio2)} cada año desde el año 2.`,
    r.divisor > 0
      ? `<b>Meses para recuperar</b> = ${money(plan.setup)} ÷ (${money(r.ahorroMensual)} de ahorro − ${money(plan.monthly)} de mensualidad) = ${fmtDec1.format(r.meses)} meses.`
      : `<b>Meses para recuperar</b>: el ahorro mensual (${money(r.ahorroMensual)}) no cubre la mensualidad (${money(plan.monthly)}), así que la implementación no se recupera.`,
  ];
  items.push(state.plan === 'velocidad'
    ? 'El plan Alta velocidad no incluye el costo del equipo dedicado.'
    : 'Piloto y Empresa corren en una laptop que ya tienes: no hay costo de equipo.');
  $('#formulas').innerHTML = items.map((t) => `<li><span>${t}</span></li>`).join('');
}

/* ==========================================================
   Demo de chat del hero
   ========================================================== */
function setupDemo() {
  const log = $('#chat-log');
  if (!log || !CONFIG.demo.length) return;
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

  const bubble = (cls, html) => {
    const d = document.createElement('div');
    d.className = `msg ${cls}`;
    d.innerHTML = html;
    log.appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-in')));
    return d;
  };

  if (reducedMotion) return; // se queda la conversación estática del HTML

  let i = 0;
  const run = async () => {
    await sleep(2600); // deja ver primero el ejemplo inicial
    for (;;) {
      log.classList.add('is-fading');
      await sleep(500);
      log.innerHTML = '';
      log.classList.remove('is-fading');
      i = (i + 1) % CONFIG.demo.length;
      const item = CONFIG.demo[i];
      await sleep(250);
      bubble('msg-user', item.q);
      await sleep(800);
      const typing = bubble('msg-bot typing', '<i></i><i></i><i></i>');
      await sleep(1300);
      typing.remove();
      const ans = bubble('msg-bot', item.a);
      const chips = document.createElement('div');
      chips.className = 'chips';
      ans.appendChild(chips);
      for (const src of item.sources) {
        await sleep(380);
        const c = document.createElement('span');
        c.className = 'chip';
        c.textContent = src;
        chips.appendChild(c);
        requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('is-in')));
      }
      await sleep(4200);
    }
  };
  run();
}

/* ==========================================================
   Repos de GitHub
   ========================================================== */
function setupRepos() {
  const list = $('#repo-list');
  const block = $('#repos-block');
  if (!list) return;
  if (!CONFIG.repos.length || !CONFIG.contact.github) { block.hidden = true; return; }
  const user = CONFIG.contact.github;
  list.innerHTML = CONFIG.repos.map((r) => `
    <li><a href="https://github.com/${user}/${r.name}" target="_blank" rel="noopener">
      <span class="repo-name">${r.name}</span>
      <span class="repo-stars" data-repo="${r.name}"><span class="sr-only">Estrellas: </span>${fmtInt.format(r.stars)}</span>
      <span class="repo-desc">${r.desc}</span>
    </a></li>`).join('');

  // Actualiza las estrellas con el dato en vivo (si la API responde)
  if (!('fetch' in window)) return;
  CONFIG.repos.forEach((r) => {
    fetch(`https://api.github.com/repos/${user}/${r.name}`, { headers: { Accept: 'application/vnd.github+json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || typeof data.stargazers_count !== 'number') return;
        const el = $(`[data-repo="${r.name}"]`);
        if (el) el.innerHTML = `<span class="sr-only">Estrellas: </span>${fmtInt.format(data.stargazers_count)}`;
      })
      .catch(() => {});
  });
}

/* ==========================================================
   Scroll: revelado, header y botón flotante
   ========================================================== */
function setupScroll() {
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const reveals = $$('.reveal');
  if (!('IntersectionObserver' in window) || reducedMotion) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }

}

/* ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  setupContact();
  setupCalculator();
  setupRepos();
  setupScroll();
  setupDemo();
});
