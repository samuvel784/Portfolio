/* ═══════════════════════════════════════════════════════════
   SAMUVEL — AURORA GLASS · interactions
   Vanilla JS, no dependencies. Every effect degrades safely.
═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ─────────── INTRO CURTAIN ─────────── */
  (function intro() {
    const curtain = $('#intro');
    const bar = $('#introBar');
    const pct = $('#introPct');
    if (!curtain) return;

    if (reduced) {
      curtain.remove();
      document.body.classList.add('is-ready');
      return;
    }

    const start = performance.now();
    const duration = 780;

    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      if (bar) bar.style.width = (eased * 100) + '%';
      if (pct) pct.textContent = Math.round(eased * 100) + '%';

      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          curtain.classList.add('done');
          document.body.classList.add('is-ready');
          document.dispatchEvent(new CustomEvent('intro:done'));
          setTimeout(() => curtain.remove(), 1000);
        }, 160);
      }
    }
    requestAnimationFrame(tick);
  })();

  /* ─────────── THEME ─────────── */
  (function theme() {
    const btn = $('#themeBtn');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!btn) return;

    function apply(mode) {
      root.setAttribute('data-theme', mode);
      btn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      if (meta) meta.setAttribute('content', mode === 'dark' ? '#07070b' : '#f6f5fb');
      try { localStorage.setItem('theme', mode); } catch (e) {}
    }

    apply(root.getAttribute('data-theme') || 'dark');

    btn.addEventListener('click', () => {
      apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });

    window.matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', (e) => {
      let saved = null;
      try { saved = localStorage.getItem('theme'); } catch (err) {}
      if (!saved) apply(e.matches ? 'light' : 'dark');
    });
  })();

  /* ─────────── NAV / SCROLL ─────────── */
  (function navigation() {
    const nav = $('#nav');
    const progress = $('#scrollProgress');
    const topBtn = $('#backToTop');
    const links = $$('.nav-links a');
    const pill = $('#navPill');
    const navLinks = $('.nav-links');
    const sections = $$('main section[id]');

    let lastY = window.scrollY;
    let ticking = false;

    function movePill(link) {
      if (!pill || !navLinks || !link || !link.offsetWidth) {
        if (pill) pill.style.opacity = '0';
        return;
      }
      pill.style.left = link.offsetLeft + 'px';
      pill.style.width = link.offsetWidth + 'px';
      pill.style.opacity = '1';
    }

    function setActive(id) {
      let matched = null;
      links.forEach(a => {
        const on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('is-active', on);
        if (on) matched = a;
      });
      movePill(matched);
    }

    function updateActive() {
      const marker = window.scrollY + window.innerHeight * 0.34;
      let current = null;
      sections.forEach(s => {
        if (s.offsetTop <= marker) current = s.id;
      });
      if (current) setActive(current);
    }

    function onScroll() {
      const y = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;

      if (progress) progress.style.width = (docH > 0 ? (y / docH) * 100 : 0) + '%';

      nav?.classList.toggle('is-scrolled', y > 12);

      if (y > 160 && y > lastY && !$('#drawer')?.classList.contains('is-open')) {
        nav?.classList.add('is-hidden');
      } else {
        nav?.classList.remove('is-hidden');
      }

      topBtn?.classList.toggle('is-visible', y > 700);
      updateActive();
      lastY = y;
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });

    onScroll();

    /* keep the pill aligned on resize */
    window.addEventListener('resize', () => {
      const active = $('.nav-links a.is-active');
      if (active) movePill(active);
      updateActive();
    }, { passive: true });

    topBtn?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  })();

  /* ─────────── DRAWER ─────────── */
  (function drawer() {
    const btn = $('#menuBtn');
    const panel = $('#drawer');
    if (!btn || !panel) return;

    function setOpen(open) {
      panel.classList.toggle('is-open', open);
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      panel.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    btn.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));
    $$('.drawer a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) {
        setOpen(false);
        btn.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) setOpen(false);
    }, { passive: true });
  })();

  /* ─────────── REVEAL ON SCROLL ─────────── */
  (function reveal() {
    const els = $$('.rv');
    if (!els.length) return;

    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-in'));
      return;
    }

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    els.forEach(el => obs.observe(el));
  })();

  /* ─────────── COUNT UPS ─────────── */
  (function counters() {
    const nums = $$('.count');
    if (!nums.length) return;

    function run(el) {
      const target = parseInt(el.dataset.target, 10) || 0;
      if (reduced) { el.textContent = target; return; }
      const start = performance.now();
      const dur = 1400;
      function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased);
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) { nums.forEach(run); return; }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { run(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(n => obs.observe(n));
  })();

  /* ─────────── TYPEWRITER ─────────── */
  (function typewriter() {
    const el = $('#typewriter');
    if (!el) return;

    const phrases = [
      'Designing and shipping real web products.',
      'From idea to live deployment.',
      'AI-assisted. Human-understood.',
      'Five products live and counting.'
    ];

    if (reduced) { el.textContent = phrases[0]; return; }

    let p = 0, i = 0, deleting = false;

    function tick() {
      const phrase = phrases[p];
      el.textContent = deleting ? phrase.slice(0, i--) : phrase.slice(0, i++);

      let delay = deleting ? 28 : 52;

      if (!deleting && i > phrase.length) {
        deleting = true;
        delay = 2200;
      } else if (deleting && i < 0) {
        deleting = false;
        p = (p + 1) % phrases.length;
        i = 0;
        delay = 380;
      }
      setTimeout(tick, delay);
    }

    setTimeout(tick, 1900);
  })();

  /* ─────────── HERO SPOTLIGHT + FLOAT PARALLAX ─────────── */
  (function heroMotion() {
    if (reduced || !finePointer) return;

    const hero = $('#home');
    const spot = $('#heroSpot');
    const cards = $$('.float-card .browser');
    if (!hero) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;

    function loop() {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;

      cards.forEach((card, idx) => {
        const depth = (idx + 1) * 4;
        card.style.transform = `translate3d(${(-cx * depth).toFixed(2)}px, ${(-cy * depth).toFixed(2)}px, 0)`;
      });

      if (Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }

    function kick() { if (!raf) raf = requestAnimationFrame(loop); }

    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (spot) {
        spot.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        spot.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      }
      kick();
    }, { passive: true });

    hero.addEventListener('mouseleave', () => { tx = 0; ty = 0; kick(); }, { passive: true });
  })();

  /* ─────────── SPECULAR GLOW + MAGNETIC ─────────── */
  (function pointerEffects() {
    if (reduced || !finePointer) return;

    $$('.glow-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });

    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.18;
        const dy = (e.clientY - r.top - r.height / 2) * 0.24;
        el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
      }, { passive: true });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  })();

  /* ─────────── FOOTER WORDMARK GLOW (slow in / slow out) ─────────── */
  (function footerGlow() {
    const word = $('.footer-word');
    if (!word) return;

    let timer = null;

    function on() {
      clearTimeout(timer);
      word.classList.add('is-glow');
    }
    function off() {
      clearTimeout(timer);
      word.classList.remove('is-glow');
    }

    word.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') on();
    });
    word.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') off();
    });

    /* touch / pen: colour blooms for a moment, then fades out slowly */
    word.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      on();
      timer = setTimeout(off, 1600);
    });

    /* keyboard users get the same treatment */
    word.addEventListener('focus', on);
    word.addEventListener('blur', off);

    /* on touch devices the wordmark is a link, so also bloom it
       when the footer scrolls into view — then fade as it leaves */
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((e) => { e.isIntersecting ? on() : off(); });
      }, { threshold: 0.55 });
      obs.observe(word);
    }
  })();

  /* ─────────── SKILL FILTERS ─────────── */
  (function filters() {
    const buttons = $$('.filter');
    const wrap = $('.skills-wrap');
    const groups = $$('.skill-group');
    if (!buttons.length || !wrap) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        buttons.forEach(b => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
        });

        if (filter === 'all') {
          wrap.classList.remove('is-filtered');
          groups.forEach(g => { g.classList.remove('is-hidden'); g.classList.remove('is-entering'); });
          return;
        }

        wrap.classList.add('is-filtered');
        groups.forEach(g => {
          const match = g.dataset.group === filter;
          g.classList.toggle('is-hidden', !match);
          if (match && !reduced) {
            g.classList.remove('is-entering');
            void g.offsetWidth;
            g.classList.add('is-entering');
          }
        });
      });
    });
  })();

  /* ─────────── TIMELINE PROGRESS ─────────── */
  (function timeline() {
    const tl = $('#timeline');
    const fill = $('#timelineFill');
    if (!tl || !fill || reduced) return;

    function update() {
      const r = tl.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh * 0.6 - r.top) / r.height));
      fill.style.transform = `scaleY(${p.toFixed(3)})`;
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  })();

  /* ─────────── COPY EMAIL + TOAST ─────────── */
  (function copyEmail() {
    const btn = $('#copyEmail');
    const toast = $('#toast');
    if (!btn) return;

    let timer = null;

    async function copy(text) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        ta.remove();
        return ok;
      }
    }

    btn.addEventListener('click', async () => {
      const ok = await copy(btn.dataset.email || 'samuvel072@gmail.com');
      if (!ok) return;

      btn.classList.add('is-copied');
      const label = $('.copy-label', btn);
      if (label) label.textContent = 'Copied';
      toast?.classList.add('is-on');

      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = 'Copy email';
        toast?.classList.remove('is-on');
      }, 2400);
    });
  })();

  /* ─────────── LIVE DATE / CLOCK ─────────── */
  (function clock() {
    const nowDate = $('#nowDate');
    const localTime = $('#localTime');
    const cardTime = $('#cardTime');

    function update() {
      const now = new Date();

      const date = new Intl.DateTimeFormat('en-US', {
        month: 'short', day: '2-digit', year: 'numeric'
      }).format(now);

      let time = '';
      try {
        time = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit', minute: '2-digit', hour12: false
        }).format(now);
      } catch (e) {
        time = now.toTimeString().slice(0, 5);
      }

      if (nowDate) nowDate.textContent = date;
      if (localTime) localTime.textContent = time;
      if (cardTime) cardTime.textContent = time + ' IST';
    }

    update();
    setInterval(update, 30000);
  })();

  /* ─────────── YEAR ─────────── */
  (function year() {
    const y = new Date().getFullYear();
    ['year', 'year2'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = y;
    });
  })();

  /* ─────────── MARQUEE LOOP ─────────── */
  (function marquee() {
    const track = $('#marqueeTrack');
    if (!track || reduced) return;
    track.innerHTML += track.innerHTML;
  })();

  /* ─────────── SMOOTH ANCHORS (respect nav) ─────────── */
  (function anchors() {
    $$('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
        history.replaceState(null, '', id);
      });
    });
  })();

})();
