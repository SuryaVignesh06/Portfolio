(() => {
  const section = document.querySelector('#work');
  const root = document.getElementById('project-accordion');
  const prevBtn = document.getElementById('project-prev');
  const nextBtn = document.getElementById('project-next');
  const projects = window.portfolioData?.projects;
  if (!section || !root || !projects?.length) return;

  const CONFIG = {
    defaultIndex: -1,
    height: 460,
    gap: 10,
    radius: 0,
    expandRatio: 0.48,
    duration: 0.55,
    ease: 'power3.out',
    tilt: 6,
    stagger: 0.05,
  };

  const categoryLabels = {
    ai: 'AI Engineering',
    uiux: 'UI / UX Design',
    web: 'Web Development',
  };

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const count = projects.length;
  let active = CONFIG.defaultIndex;
  let hovered = -1;
  let locked = -1;
  let timeline = null;
  let firstRun = true;

  root.className = 'accordion-gallery';
  root.setAttribute('role', 'list');
  root.setAttribute('aria-label', 'Selected projects accordion gallery');
  root.style.setProperty('--ag-gap', `${CONFIG.gap}px`);
  root.style.setProperty('--ag-radius', `${CONFIG.radius}px`);
  root.style.height = `${CONFIG.height}px`;

  const panels = [];
  const verticals = [];
  const detailsEls = [];

  function paintGradient(panel, index) {
    const canvas = panel.querySelector('.ag-panel__bg');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    const styles = getComputedStyle(panel);
    const main = styles.getPropertyValue('--cloud-main').trim() || '#83cbef';
    const halo = styles.getPropertyValue('--cloud-halo').trim() || '#eea5ce';
    const accent = styles.getPropertyValue('--cloud-accent').trim() || '#ad9ce9';
    const phase = index * 2.39996;
    const strips = 23 + index % 4;
    for (let i = 0; i < strips; i++) {
      const x = Math.round(i * width / strips);
      const right = Math.round((i + 1) * width / strips);
      const t = (i + .5) / strips;
      const u = index % 2 ? 1 - t : t;
      // A stepped ribbon with a slightly different bend and taper on each card.
      const shape = index % 3 === 1
        ? Math.sin(u * Math.PI + .5)
        : Math.tanh((u - .48) * (7 + index % 3));
      const bend = .52 - .2 * shape + .085 * Math.sin(u * (3.7 + index % 4) + phase);
      const y = height * bend;
      const spread = height * (.19 + .05 * Math.sin(t * Math.PI + phase));
      const strength = Math.sin(Math.PI * t) ** 1.35;
      const ribbon = ctx.createLinearGradient(0, y - spread, 0, y + spread * 1.9);
      ribbon.addColorStop(0, `${halo}00`);
      ribbon.addColorStop(.23, halo);
      ribbon.addColorStop(.44, accent);
      ribbon.addColorStop(.62, main);
      ribbon.addColorStop(1, `${main}00`);
      ctx.globalAlpha = strength;
      ctx.fillStyle = ribbon;
      ctx.fillRect(x, 0, right - x, height);

      const seam = ctx.createLinearGradient(0, y - spread * .7, 0, y + spread * 1.32);
      seam.addColorStop(0, '#fff0');
      seam.addColorStop(.45, '#ffffff76');
      seam.addColorStop(1, '#fff0');
      ctx.fillStyle = seam;
      ctx.fillRect(x, 0, 1, height);
    }
    ctx.globalAlpha = 1;
  }

  projects.forEach((project, i) => {
    const slug = project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const panel = document.createElement('div');
    panel.className = 'ag-panel';
    panel.dataset.project = slug;
    panel.setAttribute('role', 'listitem');
    panel.setAttribute('tabindex', '0');
    panel.setAttribute('aria-label', project.title);

    const frame = document.createElement('div');
    frame.className = 'ag-panel__frame';

    const bg = document.createElement('canvas');
    bg.className = 'ag-panel__bg';
    bg.width = 420;
    bg.height = 420;
    bg.setAttribute('aria-hidden', 'true');
    const overlay = document.createElement('div');
    overlay.className = 'ag-panel__overlay';
    overlay.setAttribute('aria-hidden', 'true');
    frame.append(bg, overlay);

    const verticalTitle = document.createElement('span');
    verticalTitle.className = 'ag-panel__label';
    verticalTitle.textContent = project.title;

    const details = document.createElement('div');
    details.className = 'ag-panel__details';

    const topMeta = document.createElement('div');
    topMeta.className = 'ag-panel__meta';
    const badge = document.createElement('span');
    badge.className = 'ag-panel__badge meta';
    badge.textContent = categoryLabels[project.category] || 'Project';
    const indexTag = document.createElement('span');
    indexTag.className = 'ag-panel__num meta';
    indexTag.textContent = `${String(i + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
    topMeta.append(badge, indexTag);

    const body = document.createElement('div');
    body.className = 'ag-panel__body';

    const heading = document.createElement('h3');
    heading.className = 'ag-panel__title';
    heading.textContent = project.title;

    const desc = document.createElement('p');
    desc.className = 'ag-panel__desc';
    desc.textContent = project.description;

    const linksWrap = document.createElement('div');
    linksWrap.className = 'ag-panel__links';
    (project.links || []).forEach(([url, label]) => {
      const a = document.createElement('a');
      a.className = 'ag-panel__link';
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = `${label} ↗`;
      a.addEventListener('click', e => e.stopPropagation());
      linksWrap.append(a);
    });

    body.append(heading, desc, linksWrap);
    details.append(topMeta, body);
    panel.append(frame, verticalTitle, details);
    root.append(panel);

    panels.push(panel);
    verticals.push(verticalTitle);
    detailsEls.push(details);

    panel.addEventListener('mouseenter', () => {
      if (!matchMedia('(hover: hover)').matches) return;
      hovered = i;
      if (locked === -1) syncState();
    });
    panel.addEventListener('focus', () => {
      hovered = i;
      if (locked === -1) syncState();
    });
    panel.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      locked = locked === i ? -1 : i;
      if (locked === -1 && !panel.matches(':hover')) hovered = -1;
      syncState();
    });
    panel.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (i + 1) % count;
        locked = next;
        syncState();
        panels[next].focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = (i - 1 + count) % count;
        locked = prev;
        syncState();
        panels[prev].focus();
      } else if (e.key === 'Escape') {
        locked = -1;
        hovered = -1;
        syncState();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        locked = locked === i ? -1 : i;
        syncState();
      }
    });
  });

  panels.forEach(paintGradient);

  root.addEventListener('mouseleave', () => {
    hovered = -1;
    if (locked === -1) syncState();
  });

  document.addEventListener('click', e => {
    if (locked === -1) return;
    if (e.target.closest('#project-accordion') || e.target.closest('.ag-nav')) return;
    locked = -1;
    hovered = -1;
    syncState();
  });

  function stepProject(delta) {
    const base = active !== -1 ? active : (delta > 0 ? -1 : 0);
    const next = (base + delta + count) % count;
    locked = next;
    syncState();
  }

  prevBtn?.addEventListener('click', () => stepProject(-1));
  nextBtn?.addEventListener('click', () => stepProject(1));

  function syncState() {
    const nextActive = locked !== -1 ? locked : hovered;
    const changed = nextActive !== active;
    active = nextActive;
    panels.forEach((p, idx) => {
      const isAct = idx === active;
      const isLocked = idx === locked;
      p.classList.toggle('ag-panel--active', isAct);
      p.classList.toggle('ag-panel--locked', isLocked);
      if (isAct) p.setAttribute('aria-current', 'true');
      else p.removeAttribute('aria-current');
    });
    if (changed || firstRun) applyLayout(!firstRun);
  }

  function applyLayout(animate) {
    const r = Math.min(Math.max(CONFIG.expandRatio, 0.2), 0.85);
    const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
    const isMobile = window.innerWidth <= 760;
    const useGsap = typeof window.gsap !== 'undefined' && !isMobile;
    const dur = animate && !reducedMotion.matches ? CONFIG.duration : 0;

    if (timeline) {
      timeline.kill();
      timeline = null;
      if (isMobile) window.gsap.set(panels, { clearProps: 'transform' });
    }
    if (useGsap) {
      const tl = window.gsap.timeline();
      panels.forEach((panel, i) => {
        const isAct = i === active;
        const rot = active === -1 ? 0 : isAct ? 0 : i < active ? CONFIG.tilt : -CONFIG.tilt;
        tl.to(panel, {
          flexGrow: active === -1 ? 1 : isAct ? grow : 1,
          rotateY: rot,
          duration: dur,
          ease: CONFIG.ease,
        }, 0);

        const vert = verticals[i];
        const det = detailsEls[i];
        if (isAct) {
          tl.to(vert, { opacity: 0, duration: dur * 0.45, ease: CONFIG.ease }, 0);
          tl.to(det, { opacity: 1, y: 0, duration: dur, delay: dur ? CONFIG.stagger : 0, ease: CONFIG.ease }, 0);
        } else {
          tl.to(det, { opacity: 0, y: 14, duration: dur * 0.4, ease: CONFIG.ease }, 0);
          tl.to(vert, { opacity: 1, duration: dur * 0.75, ease: CONFIG.ease }, 0);
        }
      });
      timeline = tl;
    } else {
      panels.forEach((panel, i) => {
        const isAct = i === active;
        panel.style.flexGrow = isMobile ? '' : String(active === -1 ? 1 : isAct ? grow : 1);
        verticals[i].style.opacity = isAct ? '0' : '1';
        detailsEls[i].style.opacity = isAct ? '1' : '0';
        detailsEls[i].style.transform = isAct ? 'translateY(0)' : 'translateY(14px)';
      });
    }
  }

  function measure() {
    const isMobile = window.innerWidth <= 760;
    if (isMobile) {
      root.style.height = 'auto';
    } else {
      const targetH = Math.min(480, Math.max(360, Math.round(window.innerHeight * 0.56)));
      root.style.height = `${targetH}px`;
    }
    applyLayout(false);
    firstRun = false;
  }

  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      measure();
    });
  }, { passive: true });

  measure();
})();
