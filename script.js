// Brightline Electrical — "the blueprint" behaviour

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Menu
const burger = $('.burger'), nav = $('.nav');
burger?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});

// Reveal
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
}), { threshold: .12 }) : null;
$$('.in-view').forEach(el => io ? io.observe(el) : el.classList.add('on'));
$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

// ---- House explorer ----
const zones = {
  board: { n: 'ZONE 01 · METER BOX', t: 'Switchboard upgrade', d: 'Replace old ceramic fuses with circuit breakers and safety switches that cut power in milliseconds.', p: 'From $1,450', href: 'services.html#switchboards' },
  solar: { n: 'ZONE 02 · ROOF', t: 'Solar and batteries', d: 'Panels sized from your real power bills, with a battery so you use more of what you make.', p: 'Quote on site', href: 'services.html#solar' },
  alarm: { n: 'ZONE 03 · HALLWAY', t: 'Smoke alarms', d: 'Hard-wired, interconnected alarms: when one sounds, they all do.', p: 'From $189 each', href: 'services.html#safety' },
  light: { n: 'ZONE 04 · KITCHEN', t: 'Lighting and power', d: 'LED downlights, pendants over the bench, and extra power points where you actually need them.', p: 'From $95 per light', href: 'services.html#lighting' },
  ev: { n: 'ZONE 05 · GARAGE', t: 'EV charger', d: 'Charge up to six times faster than a wall socket, set up to run on your solar.', p: 'From $1,290', href: 'services.html#ev' },
};
const panel = $('#zone-panel');
function showZone(key) {
  const z = zones[key]; if (!z || !panel) return;
  $$('.hot').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zone === key)));
  $$('.zone-hl').forEach(g => g.classList.toggle('on', g.dataset.zone === key));
  panel.innerHTML = `<span class="mono">${z.n}</span><div><h3>${z.t}</h3><p>${z.d}</p></div>
    <div class="price">typical<strong>${z.p}</strong></div><a href="${z.href}">Spec and pricing →</a>`;
  panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
}
$$('.hot').forEach(b => b.addEventListener('click', () => showZone(b.dataset.zone)));

// ---- Safety check ----
const answers = {};
const meter = $('#meter'), resTitle = $('#res-title'), resText = $('#res-text');
$$('.yn').forEach(group => group.addEventListener('click', e => {
  const btn = e.target.closest('button'); if (!btn) return;
  $$('button', group).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  answers[group.dataset.q] = btn.dataset.v === 'yes';
  const done = Object.keys(answers).length;
  const yes = Object.values(answers).filter(Boolean).length;
  // Each "yes" raises the level; old fuses together with tripping is the most serious combination.
  const level = answers.fuses && answers.trip ? 3 : Math.min(yes, 2);
  meter.dataset.level = String(Math.min(level, 3));
  const msgs = [
    ['Looking good', 'Nothing here suggests a problem. A safety check every five years or so is still a good habit.'],
    ['Worth a check', 'Nothing urgent, but an electrician should look at your switchboard in the next few months.'],
    ['Book an inspection', 'These are common signs of an outdated or overloaded system. We recommend an inspection soon.'],
    ['Book an inspection now', 'Old fuses plus tripping or flickering can mean a real safety risk. Please book an inspection this week.'],
  ];
  const [t, d] = msgs[Math.min(level, 3)];
  resTitle.textContent = done < 3 ? `${t} (so far)` : t;
  resText.textContent = d;
}));

// ---- Before / after slider ----
$$('.compare').forEach(c => {
  const r = $('input', c);
  const set = () => c.style.setProperty('--pos', r.value + '%');
  r.addEventListener('input', set); set();
});

// ---- Live wire rail on the spec sheet ----
const spec = $('.spec');
if (spec) {
  const onScroll = () => {
    const r = spec.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
    spec.style.setProperty('--p', p.toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

// ---- Contact form ----
const form = $('#cform');
if (form) {
  const want = new URLSearchParams(location.search).get('service');
  const pre = want && form.querySelector(`input[name="service"][value="${want}"]`);
  if (pre) pre.checked = true;
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your name.',
    phone: v => /^(\+?61|0)[2-478]\d{8}$/.test(v.replace(/[\s()-]/g, '')) || 'Enter an Australian phone number.',
    suburb: v => v.trim().length >= 2 || 'Enter your suburb.',
  };
  const check = el => {
    const rule = rules[el.name]; if (!rule) return true;
    const r = rule(el.value), f = el.closest('.f');
    f.classList.toggle('bad', r !== true);
    if (r !== true) f.querySelector('.err').textContent = r;
    return r === true;
  };
  $$('input[name=name], input[name=phone], input[name=suburb]', form).forEach(el => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => el.closest('.f').classList.contains('bad') && check(el));
  });
  form.addEventListener('change', () => { if (form.querySelector('input[name=service]:checked')) $('#svc').classList.remove('bad'); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = $$('input[name=name], input[name=phone], input[name=suburb]', form).map(check).every(Boolean);
    const svc = !!form.querySelector('input[name=service]:checked');
    $('#svc').classList.toggle('bad', !svc);
    if (!ok || !svc) { form.querySelector('.bad input')?.focus(); return; }
    // DEMO ONLY: nothing is sent. Connect to Netlify Forms or similar for a real client.
    $('#t-name').textContent = form.elements.name.value.trim().split(' ')[0];
    form.hidden = true;
    const t = $('#thanks'); t.classList.add('show'); t.focus();
  });
}
