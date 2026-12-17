const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const EMAIL = 'cloudlunetech@gmail.com'; // also in the HTML pages

// Menu
const btn = $('.menu-btn'), menu = $('.nav-links');
btn.addEventListener('click', () => btn.setAttribute('aria-expanded', menu.classList.toggle('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

// Scroll: header and progress line
const header = $('.site-header'), bar = $('.progress');
const onScroll = () => {
  header.classList.toggle('stuck', scrollY > 20);
  bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Headlines rise word by word
$$('.split').forEach(h => {
  h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');
});
$$('.card, .picks fieldset, .row-svc, .story > *').forEach(el => el.classList.add('reveal'));
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { threshold: 0.15 });
$$('.split, .reveal, .art.inline').forEach(el => seen.observe(el));

// Journey: the picture follows the step being read
const stages = $$('.stage');
if (stages.length) {
  const show = key => {
    stages.forEach(s => s.classList.toggle('on', s.dataset.stage === key));
    $$('.visual .art').forEach(a => a.classList.toggle('on', a.dataset.art === key));
  };
  show(stages[0].dataset.stage);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) show(e.target.dataset.stage); }), { rootMargin: '-45% 0px -45% 0px' });
  stages.forEach(s => io.observe(s));
}

// Plan builder
const chips = $$('.chip');
chips.forEach(c => c.addEventListener('click', () => {
  c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
  const picked = chips.filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.textContent);
  $('#count').textContent = picked.length;
  $('#count-label').textContent = picked.length === 1 ? 'service picked' : 'services picked';
  $('#picked').innerHTML = picked.map(p => `<li>${p}</li>`).join('');
  $('.moon').style.setProperty('--n', picked.length);
  $('#send-plan').href = picked.length ? 'contact.html?plan=' + encodeURIComponent(picked.join(', ')) : 'contact.html';
}));

// Contact form
const form = $('#contact-form');
if (form) {
  const plan = new URLSearchParams(location.search).get('plan');
  if (plan) { form.message.value = 'I am interested in: ' + plan + '\n\n'; form.service.value = 'The full journey'; }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const subject = `[CloudLune] ${d.get('service')} - ${d.get('name')}`;
    const body = `Name: ${d.get('name')}\nEmail: ${d.get('email')}\nService: ${d.get('service')}\n\n${d.get('message')}`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('.form-msg').classList.add('show');
  });
}

// Pointer: soft light, magnetic buttons, tilting cards
if (fine && !calm) {
  addEventListener('pointermove', e => {
    document.body.style.setProperty('--mx', e.clientX + 'px');
    document.body.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });
  $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
  $$('.card:not(form)').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--x', x * 100 + '%'); c.style.setProperty('--y', y * 100 + '%');
      c.style.setProperty('--rx', (.5 - y) * 8 + 'deg'); c.style.setProperty('--ry', (x - .5) * 8 + 'deg');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
}

// Hero: a moon made of light, with the services in orbit
const canvas = $('#cosmos');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const names = ['Branding', 'Websites', 'Content', 'Marketing', 'Ads', 'SEO', 'Apps', 'AI'];
  const N = 1500, golden = Math.PI * (3 - Math.sqrt(5));
  const dots = Array.from({ length: N }, (_, i) => {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * golden;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  const stars = Array.from({ length: 180 }, () => [Math.random(), Math.random(), Math.random()]);
  let w, h, cx, cy, R, px = 0, py = 0, tx = 0, ty = 0, visible = true, raf;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = w > 900;
    cx = wide ? w * .745 : w / 2; cy = wide ? h * .52 : h * .27;
    R = wide ? Math.min(w * .13, h * .25) : Math.min(w * .27, h * .15);
  };
  const draw = ms => {
    const t = calm ? 4 : ms / 1000;
    px += (tx - px) * .05; py += (ty - py) * .05;
    ctx.clearRect(0, 0, w, h);
    for (const [x, y, z] of stars) {
      ctx.globalAlpha = .2 + .6 * Math.abs(Math.sin(t * (.3 + z) + x * 9));
      ctx.fillStyle = '#cdd8ff';
      ctx.fillRect(x * w + px * z * 30, y * h + py * z * 30, z * 1.8, z * 1.8);
    }
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(cx, cy, R * .2, cx, cy, R * 2);
    glow.addColorStop(0, 'rgba(61,123,255,.35)'); glow.addColorStop(.5, 'rgba(141,91,255,.12)'); glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow; ctx.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);

    const a = t * .18 + px, b = -.35 + py * .6, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    for (const [x, y, z] of dots) {
      const x1 = x * ca + z * sa, z1 = z * ca - x * sa, y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
      const lit = Math.max(0, -x1 * .55 - y1 * .55 + z2 * .6);
      ctx.fillStyle = `hsla(${225 - y1 * 30 + x1 * 25},100%,${55 + lit * 40}%,${z2 > 0 ? .25 + lit * .75 : .08})`;
      const s = 1 + Math.max(0, z2) * 1.6;
      ctx.fillRect(cx + x1 * R - s / 2, cy + y1 * R - s / 2, s, s);
    }

    // orbits and labels
    const tilt = -.32 + px * .15, ct = Math.cos(tilt), st = Math.sin(tilt);
    const point = (ang, rx, ry) => [cx + Math.cos(ang) * rx * ct - Math.sin(ang) * ry * st, cy + Math.cos(ang) * rx * st + Math.sin(ang) * ry * ct];
    const rings = [[R * 1.55, R * .5, .22], [R * 1.82, R * .85, -.14]];
    rings.forEach(([rx, ry, speed], k) => {
      for (let i = 0; i < 120; i++) {
        const q = i / 120 * Math.PI * 2;
        if (Math.sin(q) < 0 && Math.hypot(Math.cos(q) * rx, Math.sin(q) * ry) < R) continue; // hidden behind the moon
        ctx.strokeStyle = `rgba(150,185,255,${Math.sin(q) > 0 ? .45 : .15})`;
        ctx.beginPath(); ctx.moveTo(...point(q, rx, ry)); ctx.lineTo(...point(q + .06, rx, ry)); ctx.stroke();
      }
      names.filter((_, i) => i % 2 === k).forEach((name, i) => {
        const q = t * speed + i * Math.PI / 2 + k, front = Math.sin(q);
        const [x, y] = point(q, rx, ry);
        if (front < 0 && Math.hypot(x - cx, y - cy) < R * 1.1) return;
        ctx.globalAlpha = .45 + .55 * (front + 1) / 2;
        ctx.font = `600 ${w > 900 ? 13 : 11}px Manrope, sans-serif`;
        const tw = ctx.measureText(name).width + 26;
        const bx = Math.max(6, Math.min(w - tw - 6, x - tw / 2));
        ctx.fillStyle = 'rgba(8,10,34,.85)'; ctx.strokeStyle = 'rgba(150,185,255,.45)';
        ctx.beginPath(); ctx.roundRect(bx, y - 14, tw, 28, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#eef1ff'; ctx.textBaseline = 'middle'; ctx.fillText(name, bx + 13, y + 1);
        ctx.globalAlpha = 1;
      });
    });

    // shooting star
    const s = (t % 7) / 1.1;
    if (s < 1 && !calm) {
      const x = w * (.95 - s * .5), y = h * (.08 + s * .22);
      const g = ctx.createLinearGradient(x, y, x + 120, y - 52);
      g.addColorStop(0, `rgba(255,255,255,${1 - s})`); g.addColorStop(1, 'transparent');
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120, y - 52); ctx.stroke(); ctx.lineWidth = 1;
    }
    if (!calm && visible) raf = requestAnimationFrame(draw);
  };
  size(); raf = requestAnimationFrame(draw);
  addEventListener('resize', () => { size(); if (calm) draw(0); });
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf); visible = e.isIntersecting;
    if (visible) raf = requestAnimationFrame(draw);
  }).observe(canvas);
}
