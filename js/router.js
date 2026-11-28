/**
 * Global Client-Side Router & URL Synchronizer for Surya Vignesh Portfolio
 * - Visible Clean Routing (/home, /about, /skills, /project, /certification, /experience)
 * - ScrollSpy dynamically updates the address bar URL as the user scrolls
 * - Intercepts nav clicks and updates browser history via pushState
 * - Auto-scrolls to target section on direct URL load (/project, /about, etc.)
 * - Automatic security enforcement: attaches rel="noopener noreferrer" to external links
 */

(function () {
  'use strict';

  // Section to route mapping
  const SECTION_TO_ROUTE = {
    'home': '/home',
    'about': '/about',
    'skills': '/skills',
    'certifications': '/certification',
    'projects': '/project',
    'experience': '/experience'
  };

  const ROUTE_TO_SECTION = {
    '/': 'home',
    '/home': 'home',
    '/about': 'about',
    '/skills': 'skills',
    '/certification': 'certifications',
    '/certifications': 'certifications',
    '/project': 'projects',
    '/projects': 'projects',
    '/experience': 'experience'
  };

  let isManualScroll = false;
  let scrollTimeout = null;

  // 1. Highlight active nav button and sync address bar
  function setActiveRoute(route, push = false) {
    const sectionId = ROUTE_TO_SECTION[route] || 'home';

    // Update nav item active classes
    const navItems = document.querySelectorAll('.bottom-nav .nav-item, .mobile-nav-drawer a');
    navItems.forEach(item => {
      const href = item.getAttribute('href');
      const targetSec = item.getAttribute('data-section') || (href ? href.replace('/', '').replace('#', '') : '');

      if (targetSec === sectionId || href === route || (sectionId === 'certifications' && (href === '/certification' || href === '/certifications')) || (sectionId === 'projects' && (href === '/project' || href === '/projects'))) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Update browser URL
    if (push) {
      if (window.location.pathname !== route) {
        window.history.pushState({ section: sectionId }, document.title, route);
      }
    } else {
      if (window.location.pathname !== route && !window.location.pathname.endsWith('.html')) {
        window.history.replaceState({ section: sectionId }, document.title, route);
      }
    }
  }

  // 2. Smoothly scroll to a section by ID
  function scrollToSection(sectionId, pushRoute = true) {
    const el = document.getElementById(sectionId);
    if (!el) return;

    isManualScroll = true;
    clearTimeout(scrollTimeout);

    const route = SECTION_TO_ROUTE[sectionId] || ('/' + sectionId);
    setActiveRoute(route, pushRoute);

    el.scrollIntoView({ behavior: 'smooth' });

    scrollTimeout = setTimeout(() => {
      isManualScroll = false;
    }, 900);
  }

  // 3. Intercept navigation clicks
  function initNavClicks() {
    document.addEventListener('click', function (e) {
      const anchor = e.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;

      // Ignore external links, mailto, tel, downloads
      if (
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        anchor.getAttribute('target') === '_blank' ||
        anchor.hasAttribute('download')
      ) {
        return;
      }

      // Check if it's one of our clean routes
      let cleanHref = href.split('#')[0].replace(/\/$/, '') || '/';
      if (cleanHref === '') cleanHref = '/';

      if (ROUTE_TO_SECTION[cleanHref]) {
        e.preventDefault();
        const targetSection = ROUTE_TO_SECTION[cleanHref];
        scrollToSection(targetSection, true);
        return;
      }

      // Check if it's an in-page hash
      if (href.startsWith('#')) {
        const secId = href.slice(1);
        if (document.getElementById(secId)) {
          e.preventDefault();
          scrollToSection(secId, true);
        }
      }
    });
  }

  // 4. ScrollSpy: Listen to scroll and update URL in address bar
  function initScrollSpy() {
    const sections = ['home', 'about', 'skills', 'certifications', 'projects', 'experience']
      .map(id => document.getElementById(id))
      .filter(Boolean);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      if (isManualScroll) return; // Don't override during click scroll

      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          const route = SECTION_TO_ROUTE[id];
          if (route) {
            setActiveRoute(route, false);
          }
        }
      });
    }, {
      root: null,
      threshold: 0.25,
      rootMargin: "-10% 0px -50% 0px"
    });

    sections.forEach(sec => observer.observe(sec));
  }

  // 5. Handle initial page load & URL path matching
  function handleInitialLoad() {
    let path = window.location.pathname;

    // Strip .html
    if (path.endsWith('.html')) {
      path = path.slice(0, -5);
      if (path.endsWith('/index')) path = path.slice(0, -6) || '/home';
    }

    const cleanPath = path.replace(/\/$/, '') || '/';
    const targetSection = ROUTE_TO_SECTION[cleanPath];

    if (targetSection && targetSection !== 'home') {
      setTimeout(() => {
        scrollToSection(targetSection, false);
      }, 400);
    } else {
      setActiveRoute('/home', false);
    }
  }

  // 6. Handle browser Back/Forward (popstate)
  window.addEventListener('popstate', (e) => {
    let path = window.location.pathname.replace(/\/$/, '') || '/';
    const targetSection = ROUTE_TO_SECTION[path] || (e.state && e.state.section) || 'home';
    scrollToSection(targetSection, false);
  });

  // 7. Security: Enforce rel="noopener noreferrer"
  function secureExternalLinks() {
    const anchors = document.querySelectorAll('a[target="_blank"]');
    anchors.forEach(a => {
      const rel = (a.getAttribute('rel') || '').toLowerCase();
      if (!rel.includes('noopener') || !rel.includes('noreferrer')) {
        a.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }

  // Initialize
  initNavClicks();
  secureExternalLinks();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initScrollSpy();
      handleInitialLoad();
      secureExternalLinks();
    });
  } else {
    initScrollSpy();
    handleInitialLoad();
  }

  const observer = new MutationObserver(() => secureExternalLinks());
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
