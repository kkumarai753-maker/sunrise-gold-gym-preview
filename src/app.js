import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { webglAvailable, initHero, initLift } from './scenes.js';

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('js');

const C = window.GYM_CONFIG || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

/* ------------------------------------------------------------------ */
/* WhatsApp                                                            */
/* ------------------------------------------------------------------ */
const waLink = text => `https://wa.me/${String(C.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
const name = C.fullName || 'the gym';

function planMessage(plan, months) {
  const d = (C.durations || []).find(x => x.months === months);
  const price = plan.prices[months];
  const regular = plan.prices[1] * months;
  const save = regular - price;
  const lines = [
    `Hello ${name}! 👋`,
    ``,
    `I'd like to join with this membership:`,
    ``,
    `🏋️ *Plan:* ${plan.name}`,
    `📅 *Duration:* ${d ? d.label : months + ' Months'}`,
    `💰 *Price:* ${inr(price)}${months > 1 ? ` (${inr(price / months)}/month)` : ''}`
  ];
  if (save > 0) lines.push(`🎁 *Savings:* ${inr(save)}`);
  lines.push(``, `*Includes:*`, ...plan.features.map(f => `✅ ${f}`), ``, `Please share the next steps to activate my membership. Thank you!`);
  return lines.join('\n');
}

const generalMsg = () => `Hello ${name}! 👋\n\nI found you on your website and would like to know more about memberships, timings and a club tour.`;
const trialMsg = () => `Hello ${name}! 👋\n\nI'd like to book a *FREE trial session*. Please let me know the available slots.`;
const programMsg = p => `Hello ${name}! 👋\n\nI'm interested in your *${p}* program. Could you share details on timings, coaches and pricing?`;
const classMsg = (day, c) => `Hello ${name}! 👋\n\nI'd like to reserve a spot in *${c[1]}* on *${day} at ${c[0]}* (${c[2]}).`;

function toast(msg) {
  const t = $('#toast');
  t.innerHTML = `<svg class="ic" style="color:#25d366"><use href="#i-wa"/></svg> ${msg}`;
  t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}

function openWA(text) {
  toast('Opening WhatsApp…');
  const url = waLink(text);
  const win = window.open(url, '_blank', 'noopener');
  if (!win) location.href = url; // popup blocked → same tab
}

// Every [data-wa] link: build the message at click time and keep the link's
// default behaviour (opens wa.me natively - most reliable on phones, no popup blockers).
function messageFor(a) {
  const type = a.dataset.wa;
  if (type === 'trial') return trialMsg();
  if (type === 'program') return programMsg(a.dataset.program);
  if (type === 'plan') return planMessage(C.plans.find(p => p.id === a.dataset.plan), state.months);
  if (type === 'class') return classMsg(a.dataset.day, JSON.parse(a.dataset.cls));
  return generalMsg();
}
const setWA = a => { a.href = waLink(messageFor(a)); a.target = '_blank'; a.rel = 'noopener'; };
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-wa]');
  if (!a) return;
  setWA(a);
  toast('Opening WhatsApp…');
});
const prepWA = () => $$('a[data-wa]').forEach(setWA);

/* ------------------------------------------------------------------ */
/* Config → DOM                                                        */
/* ------------------------------------------------------------------ */
$$('[data-cfg]').forEach(el => {
  const k = el.dataset.cfg;
  if (k === 'hours0' && C.hours && C.hours[0]) el.textContent = `${C.hours[0].days} · ${C.hours[0].time}`;
  else if (C[k]) el.textContent = C[k];
});
if (C.fullName) document.title = `${C.fullName} | Forge Your Strongest Self`;
$('#year').textContent = new Date().getFullYear();
const hoursHTML = (C.hours || []).map(h => `<div><span>${h.days}</span><b>${h.time}</b></div>`).join('');
$('#hoursList').innerHTML = hoursHTML;
$('#hoursInline').textContent = (C.hours || []).map(h => `${h.days} · ${h.time}`).join('  |  ');
$('#hoursFooter').innerHTML = (C.hours || []).map(h => `<div><svg class="ic"><use href="#i-clock"/></svg><span>${h.days}: ${h.time}</span></div>`).join('');

/* ------------------------------------------------------------------ */
/* Membership                                                          */
/* ------------------------------------------------------------------ */
const state = { months: C.defaultDuration || 1 };
const dEl = $('#durationToggle');
const maxSave = m => Math.max(...C.plans.map(p => 1 - p.prices[m] / (p.prices[1] * m)));
dEl.innerHTML = '<span class="pill" aria-hidden="true"></span>' + C.durations.map(d => {
  const s = Math.round(maxSave(d.months) * 100);
  return `<button role="tab" data-m="${d.months}" aria-selected="${d.months === state.months}">${d.label}${s > 0 ? `<small><span class="hide-sm">Save up to </span>${s}% off</small>` : '<small>&nbsp;</small>'}</button>`;
}).join('');
const pill = $('.pill', dEl);
function movePill() {
  const b = $(`button[data-m="${state.months}"]`, dEl);
  pill.style.width = b.offsetWidth + 'px';
  pill.style.transform = `translateX(${b.offsetLeft}px)`;
}

$('#planGrid').innerHTML = C.plans.map(p => `
  <article class="plan reveal-up${p.popular ? ' popular' : ''}" data-tilt data-id="${p.id}">
    ${p.popular ? '<span class="tag">★ MOST POPULAR</span>' : ''}
    <h3>${p.name}</h3>
    <p class="tagline">${p.tagline}</p>
    <div class="price"><span class="amt"><sup>₹</sup><span class="num"></span></span><span class="per"></span></div>
    <div class="price-meta"></div>
    <ul>${p.features.map(f => `<li><svg class="ic"><use href="#i-check"/></svg>${f}</li>`).join('')}</ul>
    <a class="btn ${p.popular ? 'btn-gold' : 'btn-ghost'} magnetic" href="#" data-wa="plan" data-plan="${p.id}"><svg class="ic"><use href="#i-wa"/></svg> Join ${p.name}</a>
    <p class="sel"></p>
  </article>`).join('');

function renderPrices(animate) {
  const m = state.months;
  const d = C.durations.find(x => x.months === m);
  C.plans.forEach(p => {
    const card = $(`.plan[data-id="${p.id}"]`);
    const price = p.prices[m], regular = p.prices[1] * m, save = regular - price;
    const amt = $('.amt', card);
    $('.num', amt).textContent = Math.round(price).toLocaleString('en-IN');
    $('.per', card).textContent = m === 1 ? '/ month' : `/ ${d.label.toLowerCase()}`;
    $('.price-meta', card).innerHTML = m === 1
      ? '<span>Billed monthly · cancel anytime</span>'
      : `<span>${inr(price / m)}/month</span>${save > 0 ? `<span class="save">SAVE ${inr(save)}</span>` : ''}`;
    $('.sel', card).textContent = `${d.label} · sends plan details on WhatsApp`;
    const btn = $('[data-wa="plan"]', card);
    btn.href = waLink(planMessage(p, m)); btn.target = '_blank'; btn.rel = 'noopener';
    if (animate) { amt.classList.remove('flip'); void amt.offsetWidth; amt.classList.add('flip'); }
  });
}
dEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  state.months = +b.dataset.m;
  $$('button', dEl).forEach(x => x.setAttribute('aria-selected', x === b));
  movePill(); renderPrices(true);
});
renderPrices(false);
prepWA();
requestAnimationFrame(movePill);
window.addEventListener('resize', movePill);
document.fonts && document.fonts.ready.then(movePill);

// compare table
const cell = v => v === true ? '<svg class="ic y"><use href="#i-check"/></svg>' : v === false ? '<svg class="ic n"><use href="#i-x"/></svg>' : `<span>${v}</span>`;
$('#compareTable').innerHTML = `<thead><tr><th>Feature</th>${C.plans.map(p => `<th class="${p.popular ? 'pop' : ''}">${p.name}</th>`).join('')}</tr></thead>
  <tbody>${C.compare.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(cell).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;

// form plan options
$('#fPlan').insertAdjacentHTML('beforeend', C.plans.map(p => `<option>${p.name}</option>`).join(''));

/* ------------------------------------------------------------------ */
/* Schedule                                                            */
/* ------------------------------------------------------------------ */
const days = Object.keys(C.schedule || {});
const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
let activeDay = days.includes(today) ? today : days[0];
$('#dayTabs').innerHTML = days.map(d => `<button role="tab" data-d="${d}" aria-selected="${d === activeDay}">${d}</button>`).join('');
function renderDay() {
  $('#classList').innerHTML = C.schedule[activeDay].map((c, i) =>
    `<li style="animation-delay:${i * 0.06}s"><time>${c[0]}</time><div><b>${c[1]}</b><span>${c[2]} · Coach-led</span></div><a href="#" data-wa="class" data-day="${activeDay}" data-cls='${JSON.stringify(c).replace(/'/g, '&#39;')}'>Reserve</a></li>`).join('');
}
$('#dayTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  activeDay = b.dataset.d;
  $$('#dayTabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  renderDay(); prepWA();
});
renderDay();
prepWA();

/* ------------------------------------------------------------------ */
/* Trial form → WhatsApp                                               */
/* ------------------------------------------------------------------ */
$('#trialForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, err = $('#formError');
  const nm = f.name.value.trim(), goal = f.goal.value;
  f.name.classList.toggle('invalid', !nm); f.goal.classList.toggle('invalid', !goal);
  if (!nm || !goal) { err.textContent = 'Please add your name and primary goal.'; return; }
  err.textContent = '';
  const msg = [
    `Hello ${name}! 👋`, ``, `I'd like to claim a *FREE trial session*.`, ``,
    `👤 *Name:* ${nm}`, `🎯 *Goal:* ${goal}`, `🏋️ *Interested plan:* ${f.plan.value}`, `⏰ *Preferred time:* ${f.time.value}`
  ];
  if (f.msg.value.trim()) msg.push(`📝 *Note:* ${f.msg.value.trim()}`);
  msg.push(``, `Looking forward to hearing from you!`);
  openWA(msg.join('\n'));
});

/* ------------------------------------------------------------------ */
/* Header, menu, smooth scroll                                         */
/* ------------------------------------------------------------------ */
const header = $('#header'), burger = $('.burger'), nav = $('#navLinks');
const setMenu = open => {
  nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
  document.body.classList.toggle('menu-open', open);
  if (lenis) open ? lenis.stop() : lenis.start();
};
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (id.length < 2 || a.dataset.wa) return;
  const t = $(id); if (!t) return;
  e.preventDefault(); setMenu(false);
  if (lenis) lenis.scrollTo(t, { offset: -80, duration: 1.4 });
  else t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}));

const sections = $$('main section[id]');
const onScroll = () => {
  header.classList.toggle('scrolled', scrollY > 30);
  let cur = 'home';
  sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
  $$('.nav-links>a:not(.btn)').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ------------------------------------------------------------------ */
/* Reveal, counters                                                    */
/* ------------------------------------------------------------------ */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
}), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
// stagger siblings
$$('.reveal-up').forEach(el => {
  const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal-up'));
  el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 5) * 0.08}s`);
  io.observe(el);
});

const countIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
  const o = { v: 0 };
  gsap.to(o, { v: end, duration: reduced ? 0 : 2, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-IN') + suf; } });
  countIO.unobserve(el);
}), { threshold: 0.5 });
$$('[data-count]').forEach(el => countIO.observe(el));

/* ------------------------------------------------------------------ */
/* 3D tilt, magnetic buttons, cursor                                   */
/* ------------------------------------------------------------------ */
if (finePointer && !reduced) {
  $$('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      const lift = el.classList.contains('popular') ? -14 : 0;
      el.style.transform = `perspective(1000px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg) translateY(${lift - 4}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 600); });
  });
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
  const cur = $('.cursor'); let cx = 0, cy = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerover', e => cur.classList.toggle('hover', !!e.target.closest('a,button,[data-tilt],select,input,textarea,summary')));
  gsap.ticker.add(() => { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; cur.style.transform = `translate(${cx}px,${cy}px)`; });
}

/* ------------------------------------------------------------------ */
/* Parallax images                                                     */
/* ------------------------------------------------------------------ */
if (!reduced) {
  $$('.parallax-img').forEach(el => gsap.fromTo(el, { backgroundPosition: '50% 0%' }, { backgroundPosition: '50% 100%', ease: 'none', scrollTrigger: { trigger: el, scrub: true } }));
  $$('.g').forEach((el, i) => gsap.fromTo(el, { y: 30 + (i % 3) * 20 }, { y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 60%', scrub: true } }));
}

/* ------------------------------------------------------------------ */
/* 3D scenes                                                           */
/* ------------------------------------------------------------------ */
const steps = $$('.lift-steps li');
const kgNum = $('#kgNum'), kgBar = $('#kgBar');
let lastKg = -1;
const onWeight = (kg, p) => {
  if (kg !== lastKg) { kgNum.textContent = kg; lastKg = kg; }
  kgBar.style.width = Math.min(100, p * 110) + '%';
  const idx = Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999 + 0.0001));
  steps.forEach((s, i) => s.classList.toggle('on', i <= idx));
};

if (webglAvailable()) {
  try {
    initHero($('#heroCanvas'), { brand: C.brand, reduced });
    const lift = initLift($('#liftCanvas'), { brand: C.brand, onWeight });
    if (reduced) lift.setProgress(1);
    else ScrollTrigger.create({
      trigger: '#lift', start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.2),
      pin: '.lift-pin', scrub: true, anticipatePin: 1,
      onUpdate: s => lift.setProgress(s.progress)
    });
  } catch (err) {
    console.warn('3D disabled:', err);
    document.documentElement.classList.add('no-webgl');
    onWeight(160, 1);
  }
} else {
  document.documentElement.classList.add('no-webgl');
  onWeight(160, 1);
}

/* ------------------------------------------------------------------ */
/* Loader + hero intro                                                 */
/* ------------------------------------------------------------------ */
function heroIntro() {
  if (reduced) return;
  gsap.from('.hero-title .line>span', { yPercent: 110, duration: 1.2, ease: 'power4.out', stagger: 0.12, delay: 0.1 });
  gsap.from('.hero-badge', { scale: 0.6, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', delay: 0.6 });
}
(function loader() {
  const el = $('.loader'), num = $('#loaderNum');
  const o = { v: 0 };
  const finish = () => {
    el.classList.add('done'); document.body.classList.remove('is-loading');
    $$('.hero .reveal-up').forEach(x => x.classList.add('in'));
    heroIntro(); ScrollTrigger.refresh();
  };
  if (reduced) { num.textContent = 160; finish(); return; }
  gsap.to(o, { v: 160, duration: 1.6, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(o.v); }, onComplete: finish });
})();
addEventListener('load', () => ScrollTrigger.refresh());
