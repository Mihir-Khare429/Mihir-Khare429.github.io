(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const motion = !!gsap && !!ST && !reduced;
  const EMAIL = 'mihirkhare39@gmail.com';
  if (gsap && ST) gsap.registerPlugin(ST);

  /* ---------- smooth scrolling ---------- */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, anchors: { offset: -84 } });
    lenis.on('scroll', ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -84 });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  /* ---------- helpers ---------- */
  // wrap every word in a span, keeping nested elements (like the fading phrase) intact
  const splitWords = (root) => {
    const out = [];
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = Object.assign(document.createElement('span'), { className: 'w', textContent: part });
            out.push(w); frag.append(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(root);
    return out;
  };

  /* ---------- hero: one orchestrated entrance ---------- */
  const heroH = $('#hero-h');
  try {
    const words = splitWords(heroH);
    heroH.style.visibility = 'visible';
    if (motion) {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from(words, { yPercent: 70, opacity: 0, filter: 'blur(14px)', duration: 1.2, stagger: 0.055 }, 0.1)
        .from('.status', { y: 16, opacity: 0, duration: 0.9 }, 0)
        .from('.hero-lede, .hero-cta', { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, 0.7)
        .from('.live', { y: 60, opacity: 0, rotate: 2, duration: 1.4 }, 0.5)
        .from('.creds > *', { y: 14, opacity: 0, duration: 0.8, stagger: 0.07 }, 1.1)
        .from('.nav', { y: -30, opacity: 0, duration: 1 }, 0.2);
    }
  } catch (e) { heroH.style.visibility = 'visible'; }

  /* ---------- hero canvas: streams that fall into lanes, then loosen ---------- */
  const flow = $('#flow');
  if (flow) {
    const ctx = flow.getContext('2d');
    let w = 0, h = 0, dpr = 1, parts = [], running = false, raf = 0, t = 0;
    const pointer = { x: -9999, y: -9999 };
    const GATES = [0.2, 0.4, 0.6, 0.8];
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = flow.clientWidth; h = flow.clientHeight;
      flow.width = w * dpr; flow.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(900, Math.max(220, (w * h) / 1500)));
      parts = Array.from({ length: n }, () => spawn(true));
      ctx.fillStyle = '#06100F'; ctx.fillRect(0, 0, w, h);
    };
    const spawn = (anywhere) => ({
      x: anywhere ? Math.random() * w : -10,
      y: Math.random() * h,
      px: 0, py: 0,
      s: 0.7 + Math.random() * 1.6,
      hot: Math.random() < 0.12,
    });
    const step = () => {
      t += 0.004;
      ctx.fillStyle = 'rgba(6, 16, 15, 0.045)';
      ctx.fillRect(0, 0, w, h);
      const laneGap = h / 13;
      for (const p of parts) {
        p.px = p.x; p.py = p.y;
        const a = Math.sin(p.y * 0.0042 + t * 2.1) * 0.3 + Math.sin(p.x * 0.0031 + p.y * 0.0017 - t * 1.4) * 0.26;
        let vx = Math.cos(a) * p.s * 2.2, vy = Math.sin(a) * p.s * 2.2;
        // at each stage the stream is pulled into lanes, then loosens again
        for (const g of GATES) {
          const d = (p.x - g * w) / 70;
          const pull = Math.exp(-d * d);
          if (pull > 0.02) {
            const lane = Math.round(p.y / laneGap) * laneGap;
            vy += (lane - p.y) * 0.16 * pull;
            vx += 1.2 * pull;
          }
        }
        const dx = p.x - pointer.x, dy = p.y - pointer.y, dd = dx * dx + dy * dy;
        if (dd < 22000) { const f = (1 - dd / 22000) * 2.4; vx += (dx / Math.sqrt(dd + 1)) * f; vy += (dy / Math.sqrt(dd + 1)) * f; }
        p.x += vx; p.y += vy;
        if (p.x > w + 10 || p.y < -20 || p.y > h + 20) { Object.assign(p, spawn(false)); continue; }
        const fade = Math.min(1, p.x / (w * 0.35));
        ctx.strokeStyle = p.hot ? `rgba(255, 178, 62, ${0.75 * fade})` : `rgba(140, 239, 211, ${0.42 * fade})`;
        ctx.lineWidth = p.hot ? 1.4 : 1;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
    };
    const loop = () => { step(); raf = requestAnimationFrame(loop); };
    const start = () => { if (!running && !reduced) { running = true; loop(); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    size();
    if (reduced) { for (let i = 0; i < 260; i++) step(); }
    else {
      new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(flow);
      document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    }
    let rz = 0;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { size(); if (reduced) for (let i = 0; i < 260; i++) step(); }, 150); });
    if (finePointer) {
      const hero = $('.hero');
      hero.addEventListener('pointermove', (e) => { const r = flow.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; });
      hero.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });
    }
  }

  /* ---------- hero card: stage ticker (counter and chart only run if present) ---------- */
  const rowsEl = $('#rows');
  const PER_MS = 2_100_000 / 86_400_000;
  const t0 = performance.now();
  const fmt = new Intl.NumberFormat('en-US');
  const tick = () => { rowsEl.textContent = fmt.format(Math.floor((performance.now() - t0) * PER_MS)); };
  if (rowsEl) { tick(); setInterval(tick, reduced ? 1000 : 80); }

  const spark = $('#spark');
  if (spark) {
    const c = spark.getContext('2d');
    const W = spark.width, H = spark.height;
    const data = Array.from({ length: 48 }, (_, i) => 24.3 + Math.sin(i / 3) * 3 + (Math.random() - 0.5) * 5);
    const draw = () => {
      c.clearRect(0, 0, W, H);
      const min = 14, max = 34, x = (i) => (i / (data.length - 1)) * W, y = (v) => H - 6 - ((v - min) / (max - min)) * (H - 12);
      const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#8CEFD3'); g.addColorStop(1, '#FFB23E');
      c.beginPath(); data.forEach((v, i) => (i ? c.lineTo(x(i), y(v)) : c.moveTo(x(i), y(v))));
      c.strokeStyle = g; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
      c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      const f = c.createLinearGradient(0, 0, 0, H); f.addColorStop(0, 'rgba(255, 178, 62, .22)'); f.addColorStop(1, 'rgba(255, 178, 62, 0)');
      c.fillStyle = f; c.fill();
      c.beginPath(); c.arc(W - 5, y(data[data.length - 1]), 5, 0, 7); c.fillStyle = '#FFB23E'; c.fill();
    };
    draw();
    if (!reduced) setInterval(() => { data.push(24.3 + (Math.random() - 0.5) * 9); data.shift(); draw(); }, 700);
  }
  const stages = $$('#stages li');
  if (stages.length) {
    let si = 0;
    stages[0].classList.add('hot');
    if (!reduced) setInterval(() => { stages[si].classList.remove('hot'); si = (si + 1) % stages.length; stages[si].classList.add('hot'); }, 900);
  }

  /* ---------- section headings and reveals ---------- */
  if (motion) {
    $$('.h2[data-split]').forEach((h) => {
      const words = splitWords(h);
      gsap.from(words, { yPercent: 60, opacity: 0, filter: 'blur(10px)', duration: 1, ease: 'power4.out', stagger: 0.04, scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });
    ST.batch('[data-reveal]', {
      start: 'top 88%', once: true,
      onEnter: (els) => gsap.from(els, { y: 56, opacity: 0, filter: 'blur(8px)', duration: 1.1, ease: 'power3.out', stagger: 0.09, clearProps: 'filter' }),
    });
  }

  /* ---------- impact tiles: count up, draw bars, draw ring, pointer glow ---------- */
  const countTo = (el) => {
    const from = +el.dataset.from, to = +el.dataset.to;
    if (!motion) { el.textContent = to; return; }
    const o = { v: from };
    gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', delay: 0.25, onUpdate: () => { el.textContent = Math.round(o.v); } });
  };
  if (motion) {
    $$('.tile').forEach((tile) => {
      ST.create({
        trigger: tile, start: 'top 82%', once: true,
        onEnter: () => {
          $$('b[data-to]', tile).forEach(countTo);
          gsap.from($$('.bars span', tile), { scaleX: 0, duration: 1.4, ease: 'power4.out', stagger: 0.18, delay: 0.2 });
          const ring = $('.ring-now', tile);
          if (ring) gsap.from(ring, { strokeDashoffset: 100, duration: 1.8, ease: 'power3.out', delay: 0.3 });
        },
      });
    });
  }
  const bento = $('#bento');
  if (bento && finePointer) {
    bento.addEventListener('pointermove', (e) => {
      $$('.tile', bento).forEach((tile) => {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
        tile.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- experience: each card settles back as the next one arrives ---------- */
  if (motion) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 62rem) and (min-height: 46rem)', () => {
      const cards = $$('.xp');
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, {
          scale: 0.95 - (cards.length - 2 - i) * 0.012, filter: 'brightness(.8)', ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top 75%', end: 'top 18%', scrub: true },
        });
      });
    });

    /* ---------- projects: vertical scroll pans the row sideways ---------- */
    mm.add('(min-width: 62rem)', () => {
      const pin = $('#work-pin'), track = $('#work-track');
      pin.classList.remove('native');
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      return () => { tween.scrollTrigger && tween.scrollTrigger.kill(); tween.kill(); gsap.set(track, { clearProps: 'transform' }); pin.classList.add('native'); };
    });

    // the contact image drifts slowly inside its frame
    gsap.fromTo('.contact-bg', { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.contact-card', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.foot-word', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  /* ---------- stack tabs ---------- */
  const tablist = $('#tablist');
  if (tablist) {
    const tabs = $$('[role="tab"]', tablist), pill = $('.tab-pill', tablist);
    $$('.panel').forEach((p) => $$('li', p).forEach((li, i) => li.style.setProperty('--n', i)));
    const place = (tab) => {
      pill.style.width = `${tab.offsetWidth}px`; pill.style.height = `${tab.offsetHeight}px`;
      pill.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
    };
    const select = (tab, focus) => {
      tabs.forEach((tb) => {
        const on = tb === tab;
        tb.setAttribute('aria-selected', String(on)); tb.tabIndex = on ? 0 : -1;
        document.getElementById(tb.getAttribute('aria-controls')).hidden = !on;
      });
      place(tab); if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    const current = () => tabs.find((tb) => tb.getAttribute('aria-selected') === 'true');
    place(current());
    document.fonts && document.fonts.ready.then(() => place(current()));
    addEventListener('resize', () => place(current()));
  }

  /* ---------- about: words light up as the paragraph crosses the screen (CSS view timeline) ---------- */
  const about = $('#about-text');
  if (about && window.CSS && CSS.supports('animation-timeline: view()') && !reduced) {
    splitWords(about).forEach((w, i) => w.style.setProperty('--i', i));
  }

  /* ---------- nav: sliding pill, current section, small-screen menu ---------- */
  const navLinks = $('#nav-links');
  const links = $$('a', navLinks);
  const pill = Object.assign(document.createElement('span'), { className: 'nav-pill' });
  pill.setAttribute('aria-hidden', 'true');
  navLinks.prepend(pill);
  let active = null;
  const movePill = (a) => {
    links.forEach((l) => l.classList.toggle('lit', l === a));
    if (!a) { pill.style.opacity = 0; return; }
    const li = a.parentElement;
    pill.style.opacity = 1; pill.style.width = `${li.offsetWidth}px`; pill.style.transform = `translateX(${li.offsetLeft}px)`;
  };
  links.forEach((a) => {
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') movePill(a); });
    a.addEventListener('focus', () => movePill(a));
    a.addEventListener('blur', () => movePill(active));
  });
  navLinks.addEventListener('pointerleave', () => movePill(active));
  if ('IntersectionObserver' in window) {
    const byId = Object.fromEntries(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        active = byId[e.target.id] || null;
        links.forEach((l) => l.classList.toggle('on', l === active));
        movePill(active);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'contact', ...Object.keys(byId)].forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  const burger = $('#burger'), menu = $('#menu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); lenis && lenis.stop(); document.body.style.overflow = 'hidden'; }
    else { menu.classList.remove('open'); lenis && lenis.start(); document.body.style.overflow = ''; setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, 500); }
  };
  $$('li', menu).forEach((li, i) => li.firstElementChild.style.setProperty('--n', i));
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') setMenu(false); });

  /* ---------- copy the address ---------- */
  const copyLabel = $('#copy-label'), copyIco = $('#copy-ico');
  const copyMail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); copyLabel.textContent = 'Copied'; copyIco.setAttribute('href', '#i-check'); }
    catch (e) {
      copyLabel.textContent = 'Press Cmd+C to copy';
      const r = document.createRange(); r.selectNodeContents($('.mail'));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    }
    setTimeout(() => { copyLabel.textContent = 'Copy address'; copyIco.setAttribute('href', '#i-copy'); }, 1800);
  };
  $('#copy-mail').addEventListener('click', copyMail);

  /* ---------- magnetic primary button ---------- */
  if (motion && finePointer) {
    $$('[data-magnetic]').forEach((b) => {
      const xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.3); yTo((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- command menu ---------- */
  const palette = $('#palette'), q = $('#palette-q'), list = $('#palette-list');
  const go = (id) => () => goTo(id);
  const open = (url) => () => window.open(url, '_blank', 'noopener');
  const commands = [
    { name: 'Impact', hint: 'Jump', run: go('impact') },
    { name: 'Experience', hint: 'Jump', run: go('experience') },
    { name: 'Projects', hint: 'Jump', run: go('work') },
    { name: 'Stack', hint: 'Jump', run: go('stack') },
    { name: 'About and education', hint: 'Jump', run: go('about') },
    { name: 'Contact', hint: 'Jump', run: go('contact') },
    { name: 'Copy email address', hint: 'Copy', run: copyMail },
    { name: 'Write an email', hint: 'Open', run: () => { location.href = `mailto:${EMAIL}`; } },
    { name: 'GitHub profile', hint: 'Open', run: open('https://github.com/Mihir-Khare429') },
    { name: 'LinkedIn profile', hint: 'Open', run: open('https://www.linkedin.com/in/mihir-khare') },
    { name: 'Resume (PDF)', hint: 'Open', run: open('assets/files/Mihir-Khare-Resume.pdf') },
  ];
  let shown = commands, sel = 0;
  const run = (c) => { palette.close(); c.run(); };
  const paint = () => {
    list.replaceChildren(...(shown.length ? shown.map((c, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(i === sel));
      li.append(c.name, Object.assign(document.createElement('small'), { textContent: c.hint }));
      li.addEventListener('pointermove', () => { if (sel !== i) { sel = i; paint(); } });
      li.addEventListener('click', () => run(c));
      return li;
    }) : [Object.assign(document.createElement('li'), { className: 'palette-empty', textContent: 'Nothing matches that.' })]));
    list.children[sel] && list.children[sel].scrollIntoView({ block: 'nearest' });
  };
  const openPalette = () => { if (palette.open) return; q.value = ''; shown = commands; sel = 0; paint(); palette.showModal(); };
  $('#open-palette').addEventListener('click', openPalette);
  addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.open ? palette.close() : openPalette(); } });
  q.addEventListener('input', () => { const s = q.value.trim().toLowerCase(); shown = commands.filter((c) => `${c.name} ${c.hint}`.toLowerCase().includes(s)); sel = 0; paint(); });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; paint(); } }
    else if (e.key === 'Enter') { e.preventDefault(); if (shown[sel]) run(shown[sel]); }
  });
  palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });

  // triggers were created out of document order (the pinned row comes late), so sort before measuring
  if (ST) { ST.sort(); ST.refresh(); addEventListener('load', () => { ST.sort(); ST.refresh(); }); }
})();
