/* ============================================================
   Carmel Dog Shop — Shared JS
   Handles: scroll reveals (staggered), mobile nav, leash-line
   draw animation, back-to-top button, contact form UX, active nav.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Active nav link (based on current filename) ---------- */
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('[data-nav-link]').forEach(link => {
    const target = link.getAttribute('data-nav-link');
    if (target === page || (target === 'index.html' && (page === '' || page === 'index.html'))) {
      link.classList.add('active');
    }
  });

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        toggle.classList.remove('open');
      });
    });
  }

  /* ---------- Staggered scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-scale');
  revealEls.forEach((el, i) => {
    // stagger children inside a group by data-stagger-group, else use DOM order
    const group = el.closest('[data-stagger]');
    if (group) {
      const siblings = Array.from(group.querySelectorAll('.reveal, .reveal-scale'));
      const idx = siblings.indexOf(el);
      el.style.setProperty('--d', `${idx * 0.09}s`);
    }
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));

  /* ---------- Leash divider draw-in ---------- */
  document.querySelectorAll('.leash').forEach(svg => {
    const leashIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          leashIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    leashIO.observe(svg);
  });

  /* ---------- Testimonial quote-mark pop ---------- */
  document.querySelectorAll('.quote-mark').forEach(q => {
    const qIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          qIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    qIO.observe(q);
  });

  /* ---------- Scroll progress bar (top of page) ---------- */
  const progressBar = document.querySelector('.scroll-progress');

  /* ---------- Back to top (shows after ~350px, ring shows scroll %) ---------- */
  const backBtn = document.querySelector('.back-to-top');
  const ringCircle = document.querySelector('.back-to-top .ring circle');
  const RING_CIRCUMFERENCE = ringCircle ? 2 * Math.PI * ringCircle.r.baseVal.value : 0;
  if (ringCircle) {
    ringCircle.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    ringCircle.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;

    if (progressBar) progressBar.style.width = `${pct * 100}%`;

    if (backBtn) backBtn.classList.toggle('show', scrollTop > 350);
    if (ringCircle) ringCircle.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - pct)}`;
  }
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Hero parallax (subtle) ---------- */
  const parallaxEls = document.querySelectorAll('.hero-media img, .page-hero img');
  if (parallaxEls.length) {
    window.addEventListener('scroll', () => {
      parallaxEls.forEach(el => {
        const rect = el.parentElement.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const offset = window.scrollY * 0.18;
          el.style.transform = `translateY(${offset}px) scale(1.08)`;
        }
      });
    }, { passive: true });
  }

  /* ---------- Rating number count-up (4.9 / 68) ---------- */
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.getAttribute('data-count'));
    const isDecimal = el.getAttribute('data-count').includes('.');
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          let start = null;
          const duration = 1100;
          function step(ts) {
            if (!start) start = ts;
            const progress = Math.min((ts - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = target * eased;
            el.textContent = isDecimal ? value.toFixed(1) : Math.round(value);
            if (progress < 1) requestAnimationFrame(step);
            else el.textContent = isDecimal ? target.toFixed(1) : target;
          }
          requestAnimationFrame(step);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    countIO.observe(el);
  });

  /* ---------- Nav background solidify on scroll ---------- */
  const navHeader = document.querySelector('header.nav');
  if (navHeader) {
    window.addEventListener('scroll', () => {
      navHeader.style.boxShadow = window.scrollY > 12
        ? '0 8px 24px -16px rgba(36,49,42,0.35)'
        : 'none';
    }, { passive: true });
  }

  /* ---------- Contact form (mailto handoff + inline status) ---------- */
  const form = document.querySelector('#contact-form');
  if (form) {
    const status = document.querySelector('.form-status');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#name').value.trim();
      const email = form.querySelector('#email').value.trim();
      const message = form.querySelector('#message').value.trim();

      if (!name || !email || !message) {
        if (status) {
          status.textContent = 'Please fill in your name, email, and message.';
          status.style.background = 'rgba(192,107,62,0.14)';
          status.style.color = '#C06B3E';
          status.classList.add('show');
        }
        return;
      }

      const subject = encodeURIComponent(`Message from ${name} via carmeldogshop.com`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:bark@carmeldogshop.com?subject=${subject}&body=${body}`;

      if (status) {
        status.textContent = 'Opening your email app now — send it off and we\u2019ll reply soon!';
        status.style.background = 'rgba(62,110,119,0.12)';
        status.style.color = '#3E6E77';
        status.classList.add('show');
      }
    });
  }

  /* ---------- Lightbox (click any .clickable-img to view full size) ---------- */
  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    const lbCaption = lightbox.querySelector('.lightbox-caption');
    const lbClose = lightbox.querySelector('.lightbox-close');
    const lbPrev = lightbox.querySelector('.lightbox-prev');
    const lbNext = lightbox.querySelector('.lightbox-next');

    const items = Array.from(document.querySelectorAll('.clickable-img'));
    let currentIndex = 0;

    function openLightbox(index) {
      currentIndex = index;
      const target = items[currentIndex];
      const fullSrc = target.getAttribute('data-full') || target.querySelector('img').src;
      const caption = target.getAttribute('data-caption') || target.querySelector('img').alt || '';
      lbImg.src = fullSrc;
      lbImg.alt = caption;
      lbCaption.textContent = caption;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
      lbPrev.style.display = items.length > 1 ? 'flex' : 'none';
      lbNext.style.display = items.length > 1 ? 'flex' : 'none';
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }

    function showNext(dir) {
      currentIndex = (currentIndex + dir + items.length) % items.length;
      openLightbox(currentIndex);
    }

    items.forEach((item, i) => {
      item.addEventListener('click', () => openLightbox(i));
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => showNext(-1));
    if (lbNext) lbNext.addEventListener('click', () => showNext(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showNext(1);
      if (e.key === 'ArrowLeft') showNext(-1);
    });
  }

  /* ---------- Category card tilt-on-hover (subtle) ---------- */
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

});
