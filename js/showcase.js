(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero-stage');
  const limit = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

  if (hero) {
    const sticky = hero.querySelector('.hero-sticky');
    const cover = hero.querySelector('.hero-cover');
    const portrait = cover.querySelector('.portrait-layer');
    const foregroundTitle = hero.querySelector('.hero-title-reveal');
    const chapters = [...hero.querySelectorAll('.hero-chapter')];
    const pixelCanvas = hero.querySelector('.hero-pixels');
    const drawPixels = window.createPixelTransition?.(pixelCanvas, foregroundTitle, chapters[0].firstElementChild);
    const nav = document.querySelector('.site-nav');
    const quote = cover.querySelector('.hero-slogan');
    const quoteText = quote.querySelector('p');
    const image = portrait.querySelector('img');
    const wrapQuote = matchMedia('(min-width: 901px) and (min-height: 550px)');
    // Right edge of the supplied portrait, in source-image pixels.
    const shoulder = [
      [0, 1078], [600, 1078], [648, 1078], [672, 1114],
      [696, 1156], [720, 1198], [744, 1244], [768, 1292],
      [792, 1330], [816, 1346], [840, 1360], [864, 1370],
      [888, 1378], [912, 1386], [937, 1392],
    ];

    function fitHeroQuote() {
      if (!wrapQuote.matches) return;
      const coverBounds = cover.getBoundingClientRect();
      const quoteBounds = quote.getBoundingClientRect();
      const bottom = quoteBounds.bottom - coverBounds.top;
      const imageHeight = image.offsetHeight;
      const imageWidth = image.offsetWidth;
      const imageTop = cover.clientHeight - imageHeight;
      const imageLeft = (cover.clientWidth - imageWidth) / 2;
      const quoteLeft = quoteBounds.left - coverBounds.left;
      const lineHeight = parseFloat(getComputedStyle(quoteText).lineHeight);
      const textRange = document.createRange();
      textRange.selectNodeContents(quoteText);

      function insetAt(y) {
        const row = limit((y - imageTop) / imageHeight * 937, 0, 937);
        const next = shoulder.findIndex(([sample]) => sample >= row);
        const [y1, x1] = shoulder[Math.max(0, next - 1)];
        const [y2, x2] = shoulder[next];
        const edge = y2 > y1 ? x1 + (x2 - x1) * (row - y1) / (y2 - y1) : x2;
        return limit(imageLeft + edge / 1678 * imageWidth + 16 - quoteLeft, 0, quoteBounds.width);
      }

      for (let lines = 4; lines <= 22; lines++) {
        const height = lines * lineHeight;
        const top = bottom - height;
        const samples = [0, ...shoulder.map(([row]) => imageTop + row / 937 * imageHeight - top)
          .filter(y => y > 0 && y < height), height];
        const curve = samples.map(y => `${insetAt(top + y).toFixed(1)}px ${y.toFixed(1)}px`);
        quote.style.setProperty('--hero-quote-height', `${height}px`);
        quote.style.setProperty('--hero-quote-curve', `polygon(0 0, ${curve.join(', ')}, 0 100%)`);
        if (textRange.getBoundingClientRect().bottom <= quote.getBoundingClientRect().top + height + 1) break;
      }
    }

    const quoteObserver = new ResizeObserver(fitHeroQuote);
    quoteObserver.observe(cover);
    document.fonts.ready.then(fitHeroQuote);
    // Single-scroll stops: Hero cover -> PORTFOLIO -> AI Engineer -> UI/UX Designer -> Next section (#about)
    const getStops = () => {
      const vh = Math.max(1, sticky.clientHeight);
      const nextSectionStop = Math.max(1.65, hero.offsetHeight / vh);
      return [0, .32, .84, 1.34, nextSectionStop];
    };
    let lastWheelEvent = -Infinity;
    let wheelCooldownUntil = 0;
    let wheelDistance = 0;
    let pending = false;
    let destination;
    let scrollTweenRaf = 0;

    function animateScrollTo(targetY, duration = 380) {
      cancelAnimationFrame(scrollTweenRaf);
      const startY = window.scrollY;
      const delta = targetY - startY;
      if (Math.abs(delta) < 1) {
        window.scrollTo(0, targetY);
        destination = undefined;
        return;
      }
      const startTime = performance.now();
      const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
      function tick(now) {
        const p = Math.min(1, (now - startTime) / duration);
        window.scrollTo({ top: startY + delta * easeOutCubic(p), behavior: 'instant' });
        if (p < 1) {
          scrollTweenRaf = requestAnimationFrame(tick);
        } else {
          destination = undefined;
        }
      }
      scrollTweenRaf = requestAnimationFrame(tick);
    }

    function goToStop(stop) {
      destination = stop;
      animateScrollTo(stop * sticky.clientHeight, 380);
    }

    function drawHero() {
      pending = false;
      hero.classList.toggle('is-cinematic', !motion.matches);
      const navVisible = hero.getBoundingClientRect().bottom <= sticky.clientHeight + 2;
      nav.classList.toggle('nav-waiting', !navVisible);
      nav.inert = !navVisible;
      if (motion.matches) {
        destination = undefined;
        pixelCanvas.hidden = true;
        cover.style.opacity = '';
        cover.inert = false;
        portrait.style.opacity = '';
        portrait.style.removeProperty('--portrait-y');
        portrait.style.removeProperty('--portrait-scale');
        chapters.forEach(chapter => {
          chapter.style.opacity = '';
          chapter.style.transform = '';
        });
        return;
      }

      const page = Math.max(0, -hero.getBoundingClientRect().top / Math.max(1, sticky.clientHeight));
      const fade = limit(page / .26);
      cover.style.opacity = 1 - limit((page - .04) / .22);
      cover.inert = fade === 1;
      portrait.style.setProperty('--portrait-scale', 1 - fade * .28);
      portrait.style.setProperty('--portrait-y', `${fade * 36}px`);
      portrait.style.opacity = 1 - fade;
      const titleIn = limit((page - .08) / .20);
      const titleOut = 1 - limit((page - .44) / .13);
      const pixelating = drawPixels?.(limit((page - .44) / .34), sticky);
      foregroundTitle.style.opacity = pixelating ? 0 : titleIn * titleOut;
      foregroundTitle.style.scale = String(.95 + .05 * titleIn);

      const beats = [[.52, 1.08], [1.08, 1.88]];
      chapters.forEach((chapter, index) => {
        const beat = beats[index];
        if (!beat) {
          chapter.style.opacity = 0;
          return;
        }
        const [start, end] = beat;
        const entry = limit((page - start) / .11);
        const exit = limit((end - page) / .12);
        chapter.style.opacity = pixelating && index === 0 ? 0 : Math.min(entry, exit);
        chapter.style.transform = `translate3d(0, ${(1 - entry) * 32}px, 0)`;
      });
    }

    addEventListener('scroll', () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(drawHero);
      }
    }, { passive: true });
    addEventListener('resize', drawHero);
    addEventListener('hashchange', () => {
      cancelAnimationFrame(scrollTweenRaf);
      destination = undefined;
    });
    motion.addEventListener('change', drawHero);
    function nextStop(page, direction) {
      const stops = getStops();
      return direction > 0
        ? stops.find(stop => stop > page + .03)
        : [...stops].reverse().find(stop => stop < page - .03);
    }
    addEventListener('wheel', event => {
      if (motion.matches || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const vh = Math.max(1, sticky.clientHeight);
      const stops = getStops();
      const lastStop = stops.at(-1);
      const actualPage = Math.max(0, scrollY / vh);
      if (actualPage > lastStop + .04) {
        destination = undefined;
        return;
      }
      const page = destination ?? actualPage;
      const direction = Math.sign(event.deltaY);
      if (!direction || (page < .02 && direction < 0)) return;
      if (direction > 0 && actualPage >= lastStop - .02) return;

      const now = performance.now();
      if (now - lastWheelEvent > 95) {
        wheelDistance = 0;
      }
      lastWheelEvent = now;

      event.preventDefault();
      if (now < wheelCooldownUntil) return;

      wheelDistance += Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? vh : 1);
      if (wheelDistance < 12) return;
      const next = nextStop(page, direction);
      if (next === undefined) return;
      wheelCooldownUntil = now + 340;
      wheelDistance = 0;
      goToStop(next);
    }, { passive: false });
    addEventListener('keydown', event => {
      if (motion.matches || event.repeat || event.defaultPrevented || !['PageDown', 'PageUp'].includes(event.key)) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;
      const stops = getStops();
      const page = destination ?? scrollY / Math.max(1, sticky.clientHeight);
      if (page > stops.at(-1) + .04) return;
      const next = nextStop(page, event.key === 'PageDown' ? 1 : -1);
      if (next === undefined) return;
      event.preventDefault();
      goToStop(next);
    });
    drawHero();
  }

  const revealGroups = [
    ['.intro .eyebrow', '.intro h2', '.intro-copy p', '.intro .actions', '.pixel-parade'],
    ['#sakhi-preview', '.sakhi-showcase-actions'],
    ['#open-source .eyebrow', '#open-source h2', '#open-source .source-row'],
    ['#experience .career-heading', '#experience .career-entry', '#experience .experience-text-loop'],
    ['#work .work-heading .eyebrow', '#work .work-heading h2', '#work .work-accordion-wrap'],
    ['#certificates .career-heading', '#featured-certificates', '#certificates .certificate-actions'],
    ['#footer .footer-main > div', '#footer .footer-bottom'],
    ['.section-header h2', '.talk-page h1', '.talk-page form', '.archive-intro h1', '.archive-toolbar'],
  ];

  const revealTargets = [];
  revealGroups.forEach(selectors => {
    let idx = 0;
    selectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(element => {
        if (element.closest('#skills')) return;
        element.classList.add('reveal', 'awaiting');
        element.style.setProperty('--reveal-delay', `${Math.min(idx * 90, 320)}ms`);
        revealTargets.push(element);
        idx++;
      });
    });
  });

  if (revealTargets.length && !motion.matches) {
    const showElement = (el) => {
      el.classList.remove('awaiting');
    };

    const reveals = 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          showElement(target);
          reveals.unobserve(target);
        });
      }, { threshold: 0.01, rootMargin: '0px 0px 20px 0px' })
      : null;

    revealTargets.forEach(el => {
      if (reveals) reveals.observe(el);
      else showElement(el);
    });

    // Guarantee elements already in or above the viewport reveal cleanly
    const sweepVisible = () => {
      const limitY = window.innerHeight + 20;
      for (const el of revealTargets) {
        if (!el.classList.contains('awaiting')) continue;
        if (el.getBoundingClientRect().top <= limitY) {
          showElement(el);
          reveals?.unobserve(el);
        }
      }
    };
    requestAnimationFrame(sweepVisible);
    addEventListener('scroll', sweepVisible, { passive: true });
    addEventListener('hashchange', () => setTimeout(sweepVisible, 60));
  } else {
    revealTargets.forEach(el => el.classList.remove('awaiting'));
  }

  const loop = document.querySelector('.sakhi-loop');
  if (loop) {
    const beats = [
      [0, 'intro'],
      [2600, 'island'],
      [4000, 'greeting'],
      [4850, 'greeted'],
      [6050, 'launch'],
      [7000, 'opening'],
      [7900, 'youtube'],
      [9250, 'read'],
      [10400, 'scanning'],
      [12800, 'ending'],
    ];
    const duration = 15000;
    const voiceStatus = loop.querySelector('.sakhi-voice-status');
    const statuses = {
      greeting: 'Listening…',
      greeted: 'Hey boss.',
      launch: 'Listening…',
      opening: 'Opening YouTube…',
      youtube: 'YouTube opened',
      read: 'Listening…',
      scanning: 'Reading your screen…',
    };
    let visible = false;
    let frame = 0;
    let elapsed = 0;
    let startedAt = 0;

    function tick(now) {
      elapsed = (now - startedAt) % duration;
      const scene = beats.findLast(([time]) => elapsed >= time)[1];
      if (loop.dataset.scene !== scene) {
        loop.dataset.scene = scene;
        voiceStatus.textContent = statuses[scene] ?? '';
      }
      frame = requestAnimationFrame(tick);
    }

    function updatePlayback() {
      cancelAnimationFrame(frame);
      const playing = visible && !document.hidden && !motion.matches;
      loop.toggleAttribute('data-playing', playing);
      if (motion.matches) {
        loop.dataset.scene = 'intro';
        elapsed = 0;
      } else if (playing) {
        loop.setAttribute('data-started', '');
        startedAt = performance.now() - elapsed;
        frame = requestAnimationFrame(tick);
      }
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.intersectionRatio >= .25;
        updatePlayback();
      }, { threshold: .25 });
      observer.observe(loop);
    } else {
      visible = true;
      updatePlayback();
    }
    motion.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
    updatePlayback();
  }

  document.querySelector('#talk-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = values.get('name').trim();
    const email = values.get('email').trim();
    const subject = values.get('subject').trim();
    const message = values.get('message').trim().replace(/\r\n?|\n/g, '\r\n');
    const body = [`Name: ${name}`, `Email: ${email}`, `Subject: ${subject}`, '', 'Message:', message].join('\r\n');
    const recipientLink = form.getAttribute('action');

    if (/@(?:gmail|googlemail)\.com$/i.test(email)) {
      const compose = new URL('https://mail.google.com/mail/');
      compose.search = new URLSearchParams({
        authuser: email,
        view: 'cm',
        fs: '1',
        to: recipientLink.slice('mailto:'.length),
        su: subject,
        body,
      }).toString();
      location.href = compose.href;
    } else {
      location.href = `${recipientLink}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  });

  // Active navigation underline for current page & current scroll section.
  const navLinks = [...document.querySelectorAll('.site-nav nav a')];
  if (navLinks.length) {
    const sections = hero ? navLinks.map(link => {
      const href = link.getAttribute('href');
      const id = link.hash.slice(1) || 'top';
      return [document.getElementById(id), href];
    }) : [];

    function setActiveHref(targetHref) {
      navLinks.forEach(link => {
        const match = link.getAttribute('href') === targetHref;
        link.classList.toggle('is-active', match);
        if (match) link.setAttribute('aria-current', hero ? 'location' : 'page');
        else link.removeAttribute('aria-current');
      });
    }

    function updateActiveNav() {
      if (!hero) {
        const normalizePath = path => path.replace(/\/$/, '').replace(/\.html$/, '');
        const path = normalizePath(location.pathname);
        const match = navLinks.find(link => !link.hash && normalizePath(link.pathname) === path);
        setActiveHref(match ? match.getAttribute('href') : null);
        return;
      }
      const triggerY = Math.min(window.innerHeight * 0.4, 280);
      const hit = sections.find(([el]) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top <= triggerY && r.bottom > triggerY;
      });
      setActiveHref(hit ? hit[1] : null);
    }

    let navRaf = 0;
    const scheduleNavUpdate = () => {
      if (navRaf) return;
      navRaf = requestAnimationFrame(() => {
        navRaf = 0;
        updateActiveNav();
      });
    };

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        const href = link.getAttribute('href');
        if (href) setActiveHref(href);
      });
    });
    window.addEventListener('scroll', scheduleNavUpdate, { passive: true });
    window.addEventListener('resize', scheduleNavUpdate, { passive: true });
    window.addEventListener('hashchange', updateActiveNav);
    updateActiveNav();
  }
})();
