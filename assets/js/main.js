(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const themeColor = document.querySelector('[data-theme-color]');
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const progress = document.querySelector('.scroll-progress__fill');
  const header = document.querySelector('.site-header');

  // The browser preference is the default; an explicit choice is remembered locally.
  const getCurrentTheme = () => root.dataset.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const updateThemeControl = () => {
    const dark = getCurrentTheme() === 'dark';
    if (!themeToggle) return;
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
    if (themeColor) themeColor.setAttribute('content', dark ? '#15211d' : '#f4f0e7');
  };

  try {
    const savedTheme = localStorage.getItem('anurag-portfolio-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
  } catch (error) {
    // The system preference remains available when browser storage is blocked.
  }
  updateThemeControl();
  systemTheme.addEventListener?.('change', () => {
    if (!root.dataset.theme) updateThemeControl();
  });

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    try { localStorage.setItem('anurag-portfolio-theme', theme); } catch (error) { /* Storage is optional. */ }
    updateThemeControl();
  };

  themeToggle?.addEventListener('click', () => {
    const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    if (!reducedMotion && typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => applyTheme(nextTheme));
    } else {
      applyTheme(nextTheme);
    }
  });

  // Keep mobile navigation's visual, focus and accessibility states in sync.
  const closeMenu = (returnFocus = false) => {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
    nav.inert = true;
    body.classList.remove('menu-open');
    if (returnFocus) menuToggle.focus();
  };

  const openMenu = () => {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation');
    nav.classList.add('is-open');
    nav.inert = false;
    body.classList.add('menu-open');
  };

  menuToggle?.addEventListener('click', () => {
    menuToggle.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
  });

  nav?.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });

  document.addEventListener('pointerdown', (event) => {
    if (menuToggle?.getAttribute('aria-expanded') !== 'true') return;
    if (!nav?.contains(event.target) && !menuToggle?.contains(event.target)) closeMenu();
  });

  const desktopBreakpoint = window.matchMedia('(min-width: 761px)');
  const syncNavigation = () => {
    if (!menuToggle || !nav) return;
    if (desktopBreakpoint.matches) {
      nav.inert = false;
      nav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
      body.classList.remove('menu-open');
    } else if (menuToggle.getAttribute('aria-expanded') !== 'true') {
      nav.inert = true;
    }
  };
  desktopBreakpoint.addEventListener?.('change', syncNavigation);
  syncNavigation();

  // Scroll progress fallback for browsers without scroll-driven animation support.
  const cssScrollTimeline = !reducedMotion && CSS.supports?.('animation-timeline: scroll()');
  let scrollQueued = false;
  const updateScrollChrome = () => {
    const scrollable = Math.max(1, root.scrollHeight - window.innerHeight);
    if (progress && !cssScrollTimeline) {
      const fraction = Math.min(1, Math.max(0, window.scrollY / scrollable));
      progress.style.transform = `scaleX(${fraction})`;
    }
    header?.classList.toggle('is-scrolled', window.scrollY > 8);
    scrollQueued = false;
  };
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    window.requestAnimationFrame(updateScrollChrome);
    scrollQueued = true;
  }, { passive: true });
  window.addEventListener('resize', updateScrollChrome, { passive: true });
  updateScrollChrome();

  // Reveal sections only when they approach the viewport; content stays visible without JS.
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('reveal', 'is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });

    revealItems.forEach((item, index) => {
      item.classList.add('reveal');
      item.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 70}ms`);
      revealObserver.observe(item);
    });
  }

  // Keep the navigation indicator aligned with the section currently being read.
  const navigationLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const observedSections = [...document.querySelectorAll('main section[id]')];
  if ('IntersectionObserver' in window && navigationLinks.length && observedSections.length) {
    const activeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = `#${entry.target.id}`;
        navigationLinks.forEach((link) => {
          if (link.getAttribute('href') === target) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -58% 0px', threshold: 0 });
    observedSections.forEach((section) => activeObserver.observe(section));
  }

  // Small magnetic response on the main CTA; only enabled for a precise pointer.
  if (finePointer && !reducedMotion) {
    document.querySelectorAll('[data-magnetic]').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const bounds = button.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        button.style.translate = `${x * 7}px ${y * 6}px`;
      });
      button.addEventListener('pointerleave', () => { button.style.removeProperty('translate'); });
    });
  }

  // A restrained cursor detail on desktop; native cursor remains on touch and reduced-motion devices.
  const cursor = document.querySelector('.custom-cursor');
  if (cursor && finePointer && !reducedMotion) {
    body.classList.add('has-custom-cursor');
    let cursorFrame = 0;
    window.addEventListener('pointermove', (event) => {
      if (cursorFrame) cancelAnimationFrame(cursorFrame);
      cursorFrame = requestAnimationFrame(() => {
        cursor.style.left = `${event.clientX}px`;
        cursor.style.top = `${event.clientY}px`;
        cursor.classList.add('is-visible');
        cursorFrame = 0;
      });
    }, { passive: true });
    document.addEventListener('pointerover', (event) => {
      if (event.target.closest('a, button')) cursor.classList.add('is-active');
    });
    document.addEventListener('pointerout', (event) => {
      if (event.target.closest('a, button')) cursor.classList.remove('is-active');
    });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  }

  // Copy-to-clipboard enhancement; the mailto link remains the primary contact path.
  const copyButton = document.querySelector('[data-copy-email]');
  const copyStatus = document.querySelector('.copy-status');
  copyButton?.addEventListener('click', async () => {
    const email = copyButton.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      if (copyStatus) copyStatus.textContent = 'Email copied to clipboard.';
    } catch (error) {
      if (copyStatus) copyStatus.textContent = `Email: ${email}`;
    }
  });

  // The footer detail is deliberately quiet and works with mouse, touch and keyboard.
  const easterEggButton = document.querySelector('[data-easter-egg]');
  const easterEggNote = document.querySelector('[data-easter-note]');
  easterEggButton?.addEventListener('click', () => {
    const open = easterEggButton.getAttribute('aria-expanded') !== 'true';
    easterEggButton.setAttribute('aria-expanded', String(open));
    if (easterEggNote) easterEggNote.hidden = !open;
  });

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
