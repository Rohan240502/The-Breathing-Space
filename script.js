/* ====================================================
   THE BREATHING SPACE — script.js
   ==================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────
     1. CUSTOM CURSOR
  ───────────────────────────────────────── */
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Smooth follower via rAF
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Expand follower on interactive elements
  const hoverables = document.querySelectorAll('a, button, input, select, .loft-card, .audience-card, .review-card');
  hoverables.forEach(el => {
    el.addEventListener('mouseenter', () => follower.classList.add('hovered'));
    el.addEventListener('mouseleave', () => follower.classList.remove('hovered'));
  });


  /* ─────────────────────────────────────────
     2. NAVBAR — scroll effect & hamburger
  ───────────────────────────────────────── */
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('nav-open');
    hamburger.classList.toggle('open');
  });

  // Close mobile menu on link click
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('nav-open');
      hamburger.classList.remove('open');
    });
  });


  /* ─────────────────────────────────────────
     3. SCROLL REVEAL
  ───────────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-right, .reveal-left');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));


  /* ─────────────────────────────────────────
     4. PARALLAX HERO IMAGE
  ───────────────────────────────────────── */
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      heroImg.style.transform = `scale(1.06) translateY(${scrollY * 0.3}px)`;
    }, { passive: true });
  }


  /* ─────────────────────────────────────────
     5. RESERVATION FORM
  ───────────────────────────────────────── */
  const form       = document.getElementById('reservation-form');
  const overlay    = document.getElementById('modal-overlay');
  const modalClose = document.getElementById('modal-close');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  }

  if (modalClose) {
    modalClose.addEventListener('click', () => {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
      form.reset();
    });
  }

  if (overlay) {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }


  /* ─────────────────────────────────────────
     6. RESERVE BUTTON CTA (navbar)
  ───────────────────────────────────────── */
  const reserveBtn = document.getElementById('reserve-btn');
  if (reserveBtn) {
    reserveBtn.addEventListener('click', () => {
      document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    });
  }


  /* ─────────────────────────────────────────
     7. MARQUEE — pause on hover
  ───────────────────────────────────────── */
  const marqueeInner = document.querySelector('.marquee-inner');
  if (marqueeInner) {
    marqueeInner.parentElement.addEventListener('mouseenter', () => {
      marqueeInner.style.animationPlayState = 'paused';
    });
    marqueeInner.parentElement.addEventListener('mouseleave', () => {
      marqueeInner.style.animationPlayState = 'running';
    });
  }


  /* ─────────────────────────────────────────
     8. SMOOTH ANCHOR SCROLL
  ───────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  /* ─────────────────────────────────────────
     9. LOFT CARDS — tilt on hover
  ───────────────────────────────────────── */
  document.querySelectorAll('.loft-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-10px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });


  /* ─────────────────────────────────────────
     10. AUDIENCE CARDS — stagger on load
  ───────────────────────────────────────── */
  const audienceCards = document.querySelectorAll('.audience-card');
  audienceCards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.1}s`;
  });


  /* ─────────────────────────────────────────
     11. ACTIVE NAV HIGHLIGHTING
  ───────────────────────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(a => a.style.color = '');
        const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (active) active.style.color = 'var(--amber-lt)';
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => navObserver.observe(s));


  /* ─────────────────────────────────────────
     12. TYPING EFFECT — hero eyebrow
  ───────────────────────────────────────── */
  const eyebrow = document.querySelector('.hero-eyebrow');
  if (eyebrow) {
    const text = eyebrow.textContent;
    eyebrow.textContent = '';
    let i = 0;
    setTimeout(() => {
      const typeInterval = setInterval(() => {
        eyebrow.textContent += text[i++];
        if (i >= text.length) clearInterval(typeInterval);
      }, 38);
    }, 400);
  }


  /* ─────────────────────────────────────────
     13. COUNTER ANIMATION — about stats
  ───────────────────────────────────────── */
  const statNums = document.querySelectorAll('.stat-num');
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.textContent);
      if (isNaN(target)) return;
      let current = 0;
      const step = Math.ceil(target / 30);
      const interval = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current;
        if (current >= target) clearInterval(interval);
      }, 50);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  statNums.forEach(n => counterObserver.observe(n));


  /* ─────────────────────────────────────────
     14. MOBILE NAV OPEN STYLES (inject)
  ───────────────────────────────────────── */
  const style = document.createElement('style');
  style.textContent = `
    @media (max-width: 900px) {
      .nav-links.nav-open {
        display: flex !important;
        flex-direction: column;
        position: fixed;
        inset: 0;
        background: rgba(26, 58, 42, 0.98);
        backdrop-filter: blur(20px);
        align-items: center;
        justify-content: center;
        gap: 40px;
        z-index: 99;
      }
      .nav-links.nav-open a {
        font-size: 1.4rem !important;
        letter-spacing: 0.08em;
      }
      .hamburger.open span:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); }
      .hamburger.open span:nth-child(2) { opacity: 0; }
      .hamburger.open span:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); }
    }
  `;
  document.head.appendChild(style);


  /* ─────────────────────────────────────────
     15. PAGE LOAD FADE IN
  ───────────────────────────────────────── */
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.6s ease';
  window.addEventListener('load', () => {
    document.body.style.opacity = '1';
  });

  console.log(
    '%c✦ The Breathing Space ✦',
    'font-size:1.3rem; font-family:serif; background:#1a3a2a; color:#f5edd8; padding:10px 24px; border-radius:30px;'
  );
  console.log('%cWhere Art, Nature, and Stillness Meet.', 'color:#c8883a; font-style:italic;');
});
