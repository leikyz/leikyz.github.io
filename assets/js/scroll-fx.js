// Scroll effects for the homepage:
// - progress bar at the top
// - staggered reveal of blocks as they enter the viewport
// - section titles "decode" (scrambled letters settle into the real text)
// - active nav link follows the section in view
// - experience route: the line fills and the packet travels with the scroll
// - footer: TCP handshake plays once, copy-email button, fake ping
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));

  /* ---------- progress bar ---------- */
  const bar = $('.scroll-progress i');
  /* ---------- route ---------- */
  const route = $('#route');
  const hops = route ? $$('.hop', route) : [];
  /* ---------- stack boot ---------- */
  const boot = $('#boot');
  const mods = boot ? $$('.mod', boot) : [];
  const bootN = $('#boot-n');
  mods.forEach(m => $$('.sk', m).forEach((c, i) => c.style.setProperty('--c', i)));
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;

    if (route) {
      const r = route.getBoundingClientRect();
      const anchor = innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (anchor - r.top) / r.height));
      route.style.setProperty('--p', p.toFixed(4));
      hops.forEach(h => {
        const n = h.querySelector('.hop-node').getBoundingClientRect();
        h.classList.toggle('on', n.top + n.height / 2 < anchor);
      });
    }

    if (boot) {
      const r = boot.getBoundingClientRect();
      // 0 when the block's top reaches 90% of the viewport, 1 when its bottom reaches ~75%
      const start = innerHeight * 0.9, span = r.height + innerHeight * 0.15;
      const bp = reduce ? 1 : Math.min(1, Math.max(0, (start - r.top) / span));
      boot.style.setProperty('--bp', bp.toFixed(4));
      let n = 0;
      mods.forEach((m, i) => {
        const startAt = (i + 0.35) / mods.length * 0.92;
        const on = bp > startAt;
        m.classList.toggle('on', on);
        if (on) n++;
      });
      if (bootN) bootN.textContent = n;
    }


  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- reveal ---------- */
  const groups = [
    ['.projects .sec-head', 0],
    ['.others-head', 0],
    ['.pcard', 80],
    ['.hop-card', 0],
    ['.fx-pre, .fx-title, .fx-hs, .fx-mail', 110],
    ['.fx-tile', 90],
  ];
  const revealEls = [];
  groups.forEach(([sel, step]) => {
    $$(sel).forEach((el, i) => {
      el.setAttribute('data-rv', '');
      el.style.setProperty('--rv-d', `${i * step}ms`);
      revealEls.push(el);
    });
  });

  /* ---------- decode titles ---------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*+=';
  function decode(el) {
    if (reduce) return;
    const lang = document.documentElement.lang === 'en' ? 'langEn' : 'langFr';
    const final = (el.dataset[lang] || el.textContent).replace(/&amp;/g, '&');
    const start = performance.now(), dur = 700;
    el.classList.add('decoding');
    function frame(t) {
      const k = Math.min(1, (t - start) / dur);
      const fixed = Math.floor(final.length * k);
      let out = final.slice(0, fixed);
      for (let i = fixed; i < final.length; i++) {
        out += final[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (k < 1) requestAnimationFrame(frame);
      else {
        const now = document.documentElement.lang === 'en' ? 'langEn' : 'langFr';
        el.textContent = (el.dataset[now] || final).replace(/&amp;/g, '&');
        el.classList.remove('decoding');
      }
    }
    requestAnimationFrame(frame);
  }
  const titles = $$('main .section:not(.about) h2');

  /* ---------- observers ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        if (el.hasAttribute('data-rv')) el.classList.add('rv-in');
        if (el.tagName === 'H2') { el.classList.add('seen'); decode(el); }
        if (el.classList.contains('fx-hs')) el.classList.add('play');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    // At the very bottom of the page, elements in the last strip of the viewport
    // can never cross the margin: reveal whatever is left.
    addEventListener('scroll', () => {
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) {
        revealEls.forEach(el => el.classList.add('rv-in'));
      }
    }, { passive: true });
    revealEls.forEach(el => io.observe(el));
    titles.forEach(el => io.observe(el));
    const hs = $('.fx-hs');
    if (hs) io.observe(hs);
  } else {
    const hs = $('.fx-hs');
    if (hs) hs.classList.add('play');
  }

  /* ---------- active nav ---------- */
  const links = $$('#main-nav a[href^="#"]');
  const targets = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  function setActive() {
    const y = innerHeight * 0.35;
    let current = targets[0];
    targets.forEach(t => { if (t.getBoundingClientRect().top <= y) current = t; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = targets[targets.length - 1];
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current.id));
  }
  if (targets.length) {
    addEventListener('scroll', setActive, { passive: true });
    setActive();
  }

  /* ---------- footer: copy + ping ---------- */
  const copy = $('.fx-copy');
  if (copy) {
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copy.dataset.mail);
        copy.classList.add('done');
        const old = copy.textContent;
        copy.textContent = document.documentElement.lang === 'en' ? 'copied ✓' : 'copié ✓';
        setTimeout(() => { copy.textContent = old; copy.classList.remove('done'); }, 1600);
      } catch (_) { location.href = 'mailto:' + copy.dataset.mail; }
    });
  }
  const ping = $('#fx-ping');
  if (ping) {
    const tick = () => { ping.textContent = 9 + ((Math.random() * 14) | 0); };
    tick();
    setInterval(tick, 2200);
  }
})();

// Page XP bar: fills with scroll, levels up on each new section,
// and plays a "max level" burst when the bottom of the page is reached.
(function () {
  const hud = document.getElementById('xp-hud');
  if (!hud) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fill = document.getElementById('xp-fill');
  const ids = ['about', 'projects', 'skills', 'experience', 'contact'];
  const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
  const MAX = secs.length;

  let level = 0, maxed = false, settleTimer = 0, ready = false;

  function burst() {
    if (reduce) return;
    const box = hud.getBoundingClientRect();
    for (let i = 0; i < 46; i++) {
      const p = document.createElement('i');
      p.className = 'xp-spark';
      const x = box.left + Math.random() * box.width;
      p.style.left = x + 'px';
      p.style.setProperty('--dx', ((Math.random() - .5) * 160).toFixed(0) + 'px');
      p.style.setProperty('--dy', (-120 - Math.random() * 320).toFixed(0) + 'px');
      p.style.setProperty('--r', (Math.random() * 360).toFixed(0) + 'deg');
      p.style.animationDelay = (Math.random() * 180).toFixed(0) + 'ms';
      if (Math.random() > .5) p.classList.add('c');
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1600);
    }
  }

  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 1;
    fill.style.transform = `scaleX(${p})`;

    // current level = last section whose top passed 40% of the viewport
    let lv = 1;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= innerHeight * 0.35) lv = i + 1; });
    const atBottom = p > 0.995;
    if (atBottom) lv = MAX;

    if (lv !== level) {
      level = lv;
    }
    if (atBottom && !maxed) {
      maxed = true;
      hud.classList.add('maxed');
      document.body.classList.add('xp-max');
      hud.classList.remove('settled');
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => hud.classList.add('settled'), 5000);
      if (ready) burst();
    } else if (!atBottom && maxed && p < 0.97) {
      maxed = false;
      hud.classList.remove('maxed', 'settled');
      clearTimeout(settleTimer);
      document.body.classList.remove('xp-max');
    }
    hud.classList.toggle('visible', scrollY > 40);
  }

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
  ready = true;
})();

// Other projects: technology filter
(function () {
  const btns = document.querySelectorAll('.pfilter button');
  const cards = document.querySelectorAll('.pcard');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    let i = 0;
    cards.forEach(c => {
      const show = f === 'all' || c.dataset.tags.split(' ').includes(f);
      c.classList.toggle('off', !show);
      if (show) { c.classList.remove('pop'); void c.offsetWidth; c.style.setProperty('--d', (i++ * 50) + 'ms'); c.classList.add('pop'); }
    });
  }));
})();

// Featured projects: play the entrance once when they come into view
(function () {
  const feats = document.querySelectorAll('.feat');
  if (!feats.length) return;
  if (!('IntersectionObserver' in window)) { feats.forEach(f => f.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.3 });
  feats.forEach(f => io.observe(f));
})();
