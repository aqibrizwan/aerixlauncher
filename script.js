/* ============================================================
   AERIX LAUNCHER — interaction layer
   ============================================================ */
'use strict';
const $ = (s, c) => (c || document).querySelector(s);
const $$ = (s, c) => [...(c || document).querySelectorAll(s)];
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(hover: none)').matches;

/* ---------- scroll progress bar + nav state ---------- */
const bar = $('#scrollBar'), nav = $('#topNav');
function onScroll() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - doc.clientHeight;
  bar.style.transform = 'scaleX(' + (max > 0 ? doc.scrollTop / max : 0) + ')';
  nav.classList.toggle('scrolled', doc.scrollTop > 40);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- mobile menu ---------- */
const burger = $('#hamburger'), mobileMenu = $('#mobileMenu');
burger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
$$('#mobileMenu a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));

/* ---------- hero particle canvas (voxel embers + starfield) ---------- */
(function heroFX() {
  const canvas = $('#fxCanvas');
  if (!canvas || prefersReduced) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], stars = [];
  const DPR = Math.min(devicePixelRatio || 1, 2);

  function resize() {
    W = canvas.offsetWidth; H = canvas.offsetHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    stars = Array.from({ length: 130 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.3 + .3, tw: Math.random() * Math.PI * 2, sp: .4 + Math.random() * .8
    }));
    particles = Array.from({ length: 42 }, () => spawn(true));
  }
  function spawn(seed) {
    const hues = ['255,46,46', '193,18,31', '255,138,60', '255,209,102'];
    return {
      x: Math.random() * W, y: seed ? Math.random() * H : H + 12,
      s: 2 + Math.random() * 5.2, vy: -(.18 + Math.random() * .45), vx: (Math.random() - .5) * .3,
      hue: hues[(Math.random() * hues.length) | 0], rot: Math.random() * Math.PI, vr: (Math.random() - .5) * .012,
      a: .25 + Math.random() * .5
    };
  }
  let raf;
  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (const st of stars) {
      st.tw += .02 * st.sp;
      ctx.globalAlpha = .35 + Math.sin(st.tw) * .35;
      ctx.fillStyle = '#dfe6ff';
      ctx.fillRect(st.x, st.y, st.r, st.r);
    }
    ctx.globalAlpha = 1;
    for (const p of particles) {
      p.y += p.vy; p.x += p.vx; p.rot += p.vr;
      if (p.y < -14) Object.assign(p, spawn(false));
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = 'rgba(' + p.hue + ',' + p.a + ')';
      ctx.shadowColor = 'rgba(' + p.hue + ',.9)'; ctx.shadowBlur = 9;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
      ctx.restore();
    }
    raf = requestAnimationFrame(tick);
  }
  resize(); tick();
  addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); tick(); }, { passive: true });
})();

/* ---------- hero 3D parallax tilt (mouse) ---------- */
(function tilt() {
  const zone = $('#tiltZone'), card = $('#tiltCard');
  if (!zone || !card || isTouch || prefersReduced) return;
  let rx = 0, ry = 0, tx = 0, ty = 0;
  zone.addEventListener('mousemove', e => {
    const r = zone.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - .5;
    const py = (e.clientY - r.top) / r.height - .5;
    tx = py * -10; ty = px * 14;
  });
  zone.addEventListener('mouseleave', () => { tx = 0; ty = 0; });
  (function loop(t) {
    rx += (tx - rx) * .07; ry += (ty - ry) * .07;
    const floatY = prefersReduced ? 0 : Math.sin((t || 0) / 1100) * 13;
    card.style.transform = 'translateY(' + floatY.toFixed(2) + 'px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    requestAnimationFrame(loop);
  })();
})();

/* ---------- proof bar fill on load ---------- */
setTimeout(() => { const barEl = $('#proofBar'); if (barEl) barEl.style.width = '88%'; }, 700);

/* ---------- cursor glow follower ---------- */
(function glow() {
  const g = $('#cursorGlow');
  if (!g || isTouch || prefersReduced) { if (g) g.style.display = 'none'; return; }
  let x = innerWidth / 2, y = innerHeight / 3, cx = x, cy = y;
  addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
  (function loop() {
    cx += (x - cx) * .08; cy += (y - cy) * .08;
    g.style.left = cx + 'px'; g.style.top = cy + 'px';
    requestAnimationFrame(loop);
  })();
})();

/* ---------- theme strip (auto-scroll marquee, duplicated set) ---------- */
(function buildThemes() {
  const themes = [
    ['theme-teapots.jpg', 'Tea Party'], ['theme-rockets.jpg', 'Rocket Ride'], ['theme-nebula.jpg', 'Nebula'],
    ['theme-stardust.jpg', 'Stardust'], ['theme-aurora.jpg', 'Aurora'], ['theme-galaxy.jpg', 'Galaxy'],
    ['theme-moonrise.jpg', 'Moonrise'], ['theme-horizon.jpg', 'Event Horizon'], ['theme-static.jpg', 'Static'],
    ['theme-starcross.jpg', 'Star Cross'], ['theme-comet.jpg', 'Comet Grid']
  ];
  const track = $('#themeTrack');
  if (!track) return;
  const html = themes.map(([src, name]) =>
    '<div class="theme-card" role="img" aria-label="' + name + ' control theme"><img src="' + src + '" alt="' + name + ' control theme"><div class="theme-name"><span>' + name + '</span><i>✦</i></div></div>'
  ).join('');
  track.innerHTML = html + html; /* duplicate for seamless -50% loop */
})();

/* ---------- feature card tilt ---------- */
$$('.feat').forEach(card => {
  if (isTouch || prefersReduced) return;
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    card.style.transform = 'perspective(800px) rotateX(' + (-py * 7).toFixed(2) + 'deg) rotateY(' + (px * 8).toFixed(2) + 'deg) translateY(-4px)';
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

/* ---------- scroll reveal ---------- */
(function reveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
})();

/* ---------- stat count-up + proof bar ---------- */
(function counters() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      $$('[data-count]', en.target).forEach(el => {
        const target = +el.dataset.count, t0 = performance.now();
        (function step(t) {
          const p = Math.min((t - t0) / 1400, 1), e = 1 - Math.pow(2, -9 * p);
          el.textContent = Math.round(target * e);
          if (p < 1) requestAnimationFrame(step); else el.textContent = target;
        })(t0);
      });
      io.unobserve(en.target);
    });
  }, { threshold: .35 });
  const stats = $('#stats'); if (stats) io.observe(stats);
})();

/* ---------- lightbox ---------- */
(function lightbox() {
  const lb = $('#lightbox'), img = $('#lightboxImg');
  if (!lb || !img) return;
  const open = src => { img.src = src; lb.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
  $$('[data-full]').forEach(el => {
    el.addEventListener('click', () => open(el.dataset.full));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(el.dataset.full); }
    });
  });
  lb.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------- APK download ping ---------- */
$$('.apk-link').forEach(a => a.addEventListener('click', () => toast('yoink ✦ downloading Aerix Launcher…')));

/* ---------- copy email ---------- */
$('#copyEmail').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('sheikz.aqib@gmail.com'); toast('copied ✦ sheikz.aqib@gmail.com'); }
  catch (e) { toast('sheikz.aqib@gmail.com'); }
});

/* ---------- back to top ---------- */
$('#backTop').addEventListener('click', () => scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' }));

/* ---------- easter egg: tap the logo 7 times ---------- */
(function egg() {
  let taps = 0, tapTimer;
  const logo = $('#logoBtn');
  logo.addEventListener('click', () => {
    taps++; clearTimeout(tapTimer);
    tapTimer = setTimeout(() => taps = 0, 1600);
    if (taps === 7) { taps = 0; voxelConfetti(); toast('achievement unlocked ✦ aerix devotee'); }
  });
  function voxelConfetti() {
    if (prefersReduced) return;
    const c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;z-index:200;pointer-events:none';
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    c.width = innerWidth; c.height = innerHeight;
    const hues = ['#ff2e2e', '#c1121f', '#ff8a3c', '#ffd166', '#ffffff', '#ff5a5a'];
    const bits = Array.from({ length: 130 }, () => ({
      x: Math.random() * c.width, y: -30 - Math.random() * c.height * .4,
      s: 4 + Math.random() * 9, vy: 1.4 + Math.random() * 2.6, vx: (Math.random() - .5) * 1.6,
      color: hues[(Math.random() * hues.length) | 0], rot: Math.random() * 6.3, vr: (Math.random() - .5) * .14
    }));
    let frame = 0;
    (function fall() {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const b of bits) {
        b.y += b.vy; b.x += b.vx; b.rot += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.fillStyle = b.color; ctx.shadowColor = b.color; ctx.shadowBlur = 6;
        ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s); ctx.restore();
      }
      if (++frame < 260 && bits.some(b => b.y < c.height + 40)) requestAnimationFrame(fall);
      else c.remove();
    })();
  }
})();