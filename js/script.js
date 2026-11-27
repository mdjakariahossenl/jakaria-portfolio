(() => {
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  // Appearance preference: saved Light/Dark choice or follow the device setting.
  const themeSelect = $('#themeSelect');
  const themeColorMeta = $('#themeColorMeta');
  const deviceTheme = window.matchMedia('(prefers-color-scheme: light)');
  const savedTheme = (() => {
    try { return localStorage.getItem('portfolio-theme') || 'device'; }
    catch (_) { return 'device'; }
  })();
  const applyTheme = preference => {
    const resolved = preference === 'device' ? (deviceTheme.matches ? 'light' : 'dark') : preference;
    document.body.classList.toggle('light-theme', resolved === 'light');
    document.documentElement.dataset.theme = resolved;
    if (themeColorMeta) themeColorMeta.setAttribute('content', resolved === 'light' ? '#f6f8fc' : '#080e19');
    if (themeSelect) themeSelect.value = preference;
  };
  applyTheme(savedTheme);
  themeSelect?.addEventListener('change', () => {
    const preference = themeSelect.value;
    try { localStorage.setItem('portfolio-theme', preference); } catch (_) {}
    applyTheme(preference);
  });
  deviceTheme.addEventListener?.('change', () => {
    if (!themeSelect || themeSelect.value === 'device') applyTheme('device');
  });

  const menuToggle = $('#menuToggle'), navLinks = $('#navLinks');
  const closeMenu = () => {
    navLinks?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
  };
  menuToggle?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('#navLinks a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  const filters = $$('.filter-button'), cards = $$('.project-card');
  filters.forEach(button => {
    button.addEventListener('click', () => {
      filters.forEach(item => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      const selected = button.dataset.filter;
      cards.forEach((card, i) => {
        const categories = (card.dataset.category || '').split(' ');
        const show = selected === 'all' || categories.includes(selected);
        card.classList.toggle('hidden', !show);
        if (show) {
          card.classList.remove('filter-enter');
          requestAnimationFrame(() => {
            card.style.setProperty('--filter-delay', `${i * 55}ms`);
            card.classList.add('filter-enter');
          });
        }
      });
    });
    button.setAttribute('aria-pressed', String(button.classList.contains('active')));
  });

  const revealTargets = $$('.section-heading, .about-grid, .skill-card, .skill-note, .project-card, .timeline-item, .direction-card, .contact-card, .contact-inner > p, .contact-inner > h2');
  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    if (el.matches('.skill-card, .project-card, .contact-card')) el.style.setProperty('--reveal-delay', `${(i % 4) * 70}ms`);
  });
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach(el => observer.observe(el));
  } else revealTargets.forEach(el => el.classList.add('is-visible'));

  const progress = $('#readingProgress'), back = $('#backToTop');
  const sections = $$('main section[id]'), anchors = $$('#navLinks a[href^="#"]');
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
    back?.classList.toggle('visible', scrollY > 550);
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update();
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      anchors.forEach(a => {
        const active = a.getAttribute('href') === `#${entry.target.id}`;
        a.classList.toggle('active-link', active);
        if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    }), { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
  }
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
