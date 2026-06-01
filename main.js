/* ─────────────────────────────────────────
   PAGE LOADER
───────────────────────────────────────── */
(function() {
  const loader = document.getElementById('loader');
  const progress = document.getElementById('loaderProgress');
  let p = 0;
  
  const dotsEl = document.querySelector('.dots');
  let dotsCount = 0;
  setInterval(() => {
    dotsCount = (dotsCount + 1) % 4;
    if (dotsEl) dotsEl.textContent = '.'.repeat(dotsCount);
  }, 400);

  const interval = setInterval(() => {
    p += 2 + Math.random() * 3;
    if (p >= 100) {
      p = 100;
      progress.style.width = '100%';
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = 'auto';
        initAnimations();
      }, 400);
    } else {
      progress.style.width = p + '%';
    }
  }, 100);
})();

/* ─────────────────────────────────────────
   FIREFLIES — Canvas Background
───────────────────────────────────────── */
(function () {
  const canvas = document.getElementById('bgc');
  const ctx    = canvas.getContext('2d');
  canvas.style.display = 'block';

  let W, H;
  let isDark = document.documentElement.getAttribute('data-theme') !== 'light';

  function acRGB()  { return isDark ? [123, 108, 255] : [70, 45, 200]; }
  function ac2RGB() { return isDark ? [167, 139, 250] : [110, 80, 230]; }

  const COUNT = 40;
  const flies = [];

  function mkFly() {
    const c = Math.random() < 0.65 ? acRGB() : ac2RGB();
    return {
      x:   Math.random() * W,
      y:   Math.random() * H,
      vx:  (Math.random() - 0.5) * 0.4,
      vy:  (Math.random() - 0.5) * 0.4,
      r:   1.8 + Math.random() * 3.0,
      phase:  Math.random() * Math.PI * 2,
      pspd:   0.45 + Math.random() * 1.1,
      baseOp: isDark ? 0.35 + Math.random() * 0.45 : 0.55 + Math.random() * 0.35,
      col: c
    };
  }

  function init() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    flies.length = 0;
    for (let i = 0; i < COUNT; i++) flies.push(mkFly());
    ctx.fillStyle = isDark ? '#060608' : '#f7f7fc';
    ctx.fillRect(0, 0, W, H);
  }

  let t = 0;
  function draw() {
    t += 0.03;

    ctx.fillStyle = isDark ? 'rgba(6,6,8,0.14)' : 'rgba(247,247,252,0.16)';
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < COUNT; i++) {
      const f = flies[i];

      f.x += f.vx + Math.sin(t * 0.4 + f.phase) * 0.12;
      f.y += f.vy + Math.cos(t * 0.3 + f.phase) * 0.10;

      f.vx += (Math.random() - 0.5) * 0.025;
      f.vy += (Math.random() - 0.5) * 0.025;
      f.vx = Math.max(-0.55, Math.min(0.55, f.vx));
      f.vy = Math.max(-0.55, Math.min(0.55, f.vy));

      if (f.x < -20) f.x = W + 20;
      if (f.x > W + 20) f.x = -20;
      if (f.y < -20) f.y = H + 20;
      if (f.y > H + 20) f.y = -20;

      const op = Math.max(0.05,
        f.baseOp + Math.sin(f.phase + t * f.pspd) * f.baseOp * 0.7
      );

      const c = (i % 3 === 0) ? ac2RGB() : acRGB();
      f.col = c;

      const haloR = f.r * (isDark ? 9 : 7);
      const grad  = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, haloR);
      grad.addColorStop(0,   `rgba(${c[0]},${c[1]},${c[2]},${(op * (isDark ? 0.28 : 0.35)).toFixed(3)})`);
      grad.addColorStop(0.4, `rgba(${c[0]},${c[1]},${c[2]},${(op * (isDark ? 0.10 : 0.14)).toFixed(3)})`);
      grad.addColorStop(1,   `rgba(${c[0]},${c[1]},${c[2]},0)`);
      ctx.beginPath();
      ctx.arc(f.x, f.y, haloR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${Math.min(0.95, op).toFixed(3)})`;
      ctx.fill();
    }
  }

  init();
  let animId;
  function loop() { draw(); animId = requestAnimationFrame(loop); }
  animId = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(animId); }
    else { animId = requestAnimationFrame(loop); }
  });

  window.addEventListener('resize', init, { passive: true });

  window._bgTheme = dark => {
    isDark = dark;
    ctx.fillStyle = dark ? '#060608' : '#f7f7fc';
    ctx.fillRect(0, 0, W, H);
  };
})();

/* ─────────────────────────────────────────
   CUSTOM CURSOR (Dot + Single Ring)
───────────────────────────────────────── */
(function () {
  const dot  = document.getElementById('cDot');
  const ring = document.getElementById('cRing');
  
  if (!dot) return;

  let mx = 0, my = 0;
  let dotX = 0, dotY = 0;
  let ringX = 0, ringY = 0;
  
  document.addEventListener('mousemove', e => { 
    mx = e.clientX; 
    my = e.clientY; 
  });

  (function raf() {
    requestAnimationFrame(raf);
    
    // Dot - fastest
    dotX += (mx - dotX) * 0.5;
    dotY += (my - dotY) * 0.5;
    
    // Ring - follows with delay
    ringX += (mx - ringX) * 0.3;
    ringY += (my - ringY) * 0.3;
    
    dot.style.left = dotX + 'px';
    dot.style.top  = dotY + 'px';
    
    if (ring) {
      ring.style.left = ringX + 'px';
      ring.style.top  = ringY + 'px';
    }
  })();

  const interactives = 'a, button, .tog, .sk-card, .pj, .bc, .cl, .chip, .sk-t, .btn, .stat, .testimonial, .timeline-content, .magnetic';
  
  if (ring) {
    document.querySelectorAll(interactives).forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('big'));
      el.addEventListener('mouseleave', () => ring.classList.remove('big'));
    });
  }
})();

/* ─────────────────────────────────────────
   THEME TOGGLE
───────────────────────────────────────── */
document.getElementById('tog').addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('tok').textContent = isDark ? '🌙' : '☀️';
  if (window._bgTheme) window._bgTheme(!isDark);
});

/* ─────────────────────────────────────────
   HAMBURGER / DRAWER
───────────────────────────────────────── */
const ham = document.getElementById('ham');
const drw = document.getElementById('drw');
ham.addEventListener('click', () => {
  const open = drw.classList.toggle('open');
  ham.classList.toggle('open', open);
  ham.setAttribute('aria-expanded', open);
  ham.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
function closeD() {
  drw.classList.remove('open');
  ham.classList.remove('open');
  ham.setAttribute('aria-expanded', 'false');
  ham.setAttribute('aria-label', 'Open menu');
}
document.addEventListener('click', e => {
  if (!ham.contains(e.target) && !drw.contains(e.target)) {
    drw.classList.remove('open');
    ham.classList.remove('open');
    ham.setAttribute('aria-expanded', 'false');
    ham.setAttribute('aria-label', 'Open menu');
  }
});

document.querySelectorAll('.drawer a').forEach(a => {
  a.addEventListener('click', closeD);
});

/* ─────────────────────────────────────────
   NAV HIDDEN ON SCROLL DOWN
───────────────────────────────────────── */
let lastScroll = 0;
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset;
  
  if (currentScroll > lastScroll && currentScroll > 100) {
    nav.classList.add('hidden');
  } else {
    nav.classList.remove('hidden');
  }
  
  lastScroll = currentScroll;
  
  nav.classList.toggle('shadow', currentScroll > 16);
}, { passive: true });

/* ─────────────────────────────────────────
   SCROLL REVEAL & INITIALIZATIONS
───────────────────────────────────────── */
function initAnimations() {
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { 
      if (e.isIntersecting) {
        e.target.classList.add('in');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.10, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.rv').forEach(el => revealObs.observe(el));

  activeNavLink();
  initCounters();
  initSkillBars();
  initTypewriter();
  initParallax();
  init3DTilt();
  initScrollProgress();
  initBackToTop();
}

/* ─────────────────────────────────────────
   ACTIVE NAV LINK
───────────────────────────────────────── */
function activeNavLink() {
  const navAs  = document.querySelectorAll('.n-links a');
  const activeObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navAs.forEach(a => a.classList.remove('active'));
        const active = document.querySelector(`.n-links a[href="#${e.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('section[id]').forEach(s => activeObs.observe(s));
}

/* ─────────────────────────────────────────
   ANIMATED COUNTERS
───────────────────────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target);
        if (!target) return;
        
        let current = 0;
        const increment = target / 50;
        const suffix = el.textContent.includes('+') ? '+' : '';
        
        const update = () => {
          current += increment;
          if (current < target) {
            el.textContent = Math.ceil(current) + suffix;
            requestAnimationFrame(update);
          } else {
            el.textContent = target + suffix;
          }
        };
        update();
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  
  counters.forEach(c => observer.observe(c));
}

/* ─────────────────────────────────────────
   SKILL BARS
───────────────────────────────────────── */
function initSkillBars() {
  const skillCards = document.querySelectorAll('.sk-card');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
      }
    });
  }, { threshold: 0.3 });
  
  skillCards.forEach(card => observer.observe(card));
}

/* ─────────────────────────────────────────
   TYPEWRITER EFFECT
───────────────────────────────────────── */
function initTypewriter() {
  const phrases = [
    'I build real, working products with the power of modern AI tools.',
    'From typing platforms to digital greeting cards, I turn ideas into live websites.',
    'Shipped 5+ production apps used by real people.',
    'Agentic Software Engineer crafting beautiful web experiences.'
  ];
  
  const typewriter = document.getElementById('typewriter');
  if (!typewriter) return;
  typewriter.classList.add('cursor-blink');
  
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  
  function type() {
    const currentPhrase = phrases[phraseIndex];
    
    if (isDeleting) {
      typewriter.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typewriter.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
    }
    
    let delay = isDeleting ? 30 : 50;
    
    if (!isDeleting && charIndex === currentPhrase.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 500;
    }
    
    setTimeout(type, delay);
  }
  
  setTimeout(type, 1500);
}

/* ─────────────────────────────────────────
   MOUSE PARALLAX (Smoother)
───────────────────────────────────────── */
function initParallax() {
  const hero = document.getElementById('hero');
  const heroContent = document.getElementById('heroContent');
  const shapes = document.querySelectorAll('.shape');
  
  if (!hero) return;
  
  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;
  
  hero.addEventListener('mousemove', (e) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    
    targetX = (clientX / innerWidth - 0.5) * 20;
    targetY = (clientY / innerHeight - 0.5) * 15;
  }, { passive: true });
  
  hero.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
  }, { passive: true });
  
  function animate() {
    requestAnimationFrame(animate);
    
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    
    if (heroContent) {
      heroContent.style.transform = `translate(${currentX}px, ${currentY}px)`;
    }
    
    shapes.forEach((shape, i) => {
      const factor = (i + 1) * 0.6;
      shape.style.transform = `translate(${currentX * factor}px, ${currentY * factor}px)`;
    });
  }
  
  animate();
}

/* ─────────────────────────────────────────
   3D TILT EFFECT (Light)
───────────────────────────────────────── */
function init3DTilt() {
  const cards = document.querySelectorAll('.tilt-card');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = (y - centerY) / 30;
      const rotateY = (centerX - x) / 30;
      
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0) rotateY(0)';
    });
  });
}

/* ─────────────────────────────────────────
   SCROLL PROGRESS BAR
───────────────────────────────────────── */
function initScrollProgress() {
  const progressBar = document.getElementById('scrollProgress');
  
  window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    
    if (progressBar) {
      progressBar.style.width = scrollPercent + '%';
    }
  }, { passive: true });
}

/* ─────────────────────────────────────────
   MAGNETIC BUTTONS
───────────────────────────────────────── */
document.querySelectorAll('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const r  = btn.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width  / 2) * 0.15;
    const dy = (e.clientY - r.top  - r.height / 2) * 0.15;
    btn.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  btn.addEventListener('mouseleave', () => { 
    btn.style.transform = ''; 
  });
});

/* ─────────────────────────────────────────
   BACK TO TOP BUTTON
───────────────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });
  
  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}


