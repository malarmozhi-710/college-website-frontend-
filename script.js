
(function () {
  'use strict';

  // ---------- Sticky nav shadow ----------
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---------- Mobile nav ----------
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.innerHTML = open ? '<i class=\"fa-solid fa-xmark\"></i>' : '<i class=\"fa-solid fa-bars\"></i>';
      toggle.setAttribute('aria-expanded', String(open));
    });
    // Close mobile nav when a link is clicked
    links.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        if (links.classList.contains('open')) {
          links.classList.remove('open');
          toggle.innerHTML = '<i class=\"fa-solid fa-bars\"></i>';
        }
      });
    });
  }

  // ---------- Scroll reveal ----------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------- Counter animation (hero / stats) ----------
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const dur = 1400;
    const start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = (decimals ? val.toFixed(decimals) : Math.floor(val).toLocaleString()) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && counters.length) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animateCount(e.target);
          co.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach((c) => co.observe(c));
  }

  // ---------- Toast ----------
  function showToast(msg, icon) {
    let t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.innerHTML = `<i class=\"fa-solid ${icon || 'fa-circle-check'}\"></i><span>${msg}</span>`;
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove('show'), 3800);
  }

  // ---------- Contact form ----------
  document.querySelectorAll('[data-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('[name=\"name\"]')?.value?.trim();
      const email = form.querySelector('[name=\"email\"]')?.value?.trim();
      if (!name || !email) {
        showToast('Please complete required fields', 'fa-triangle-exclamation');
        return;
      }
      const btn = form.querySelector('button[type=\"submit\"]');
      const original = btn?.innerHTML;
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class=\"fa-solid fa-spinner fa-spin\"></i> Sending…';
      }
      setTimeout(() => {
        showToast(`Thanks ${name.split(' ')[0]} — we'll be in touch shortly.`);
        form.reset();
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = original;
        }
      }, 900);
    });
  });

  // ---------- Lightbox gallery ----------
  const galleryItems = Array.from(document.querySelectorAll('[data-gallery] img'));
  if (galleryItems.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = `
      <button class=\"close\" aria-label=\"Close\" data-lb-close><i class=\"fa-solid fa-xmark\"></i></button>
      <button class=\"nav-arrow prev\" aria-label=\"Previous\" data-lb-prev><i class=\"fa-solid fa-chevron-left\"></i></button>
      <img alt=\"\" data-lb-img />
      <button class=\"nav-arrow next\" aria-label=\"Next\" data-lb-next><i class=\"fa-solid fa-chevron-right\"></i></button>
    `;
    document.body.appendChild(lb);
    const lbImg = lb.querySelector('[data-lb-img]');
    let idx = 0;
    const open = (i) => {
      idx = i;
      lbImg.src = galleryItems[idx].src;
      lbImg.alt = galleryItems[idx].alt || '';
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
    const move = (dir) => { idx = (idx + dir + galleryItems.length) % galleryItems.length; lbImg.src = galleryItems[idx].src; };
    galleryItems.forEach((img, i) => img.parentElement.addEventListener('click', () => open(i)));
    lb.querySelector('[data-lb-close]').addEventListener('click', close);
    lb.querySelector('[data-lb-prev]').addEventListener('click', () => move(-1));
    lb.querySelector('[data-lb-next]').addEventListener('click', () => move(1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    });
  }

  // ---------- Year ----------
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
})();
