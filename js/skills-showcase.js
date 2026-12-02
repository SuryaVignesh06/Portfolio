(() => {
  const section = document.getElementById('skills');
  if (!section) return;

  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const AUTO_INTERVAL_MS = 6000;
  const IMG_BASE = './images/skills/';

  // Curated best icons rendered in crisp pixel-art format in the background
  const BEST_PIXEL_ICONS = [
    { file: 'python.png', name: 'Python', role: 'ai', top: 14, left: 7, size: 52, rot: -8 },
    { file: 'pytorch.png', name: 'PyTorch', role: 'ai', top: 48, left: 5, size: 46, rot: 7 },
    { file: 'ai.png', name: 'AI', role: 'ai', top: 78, left: 11, size: 48, rot: -10 },
    { file: 'figma.png', name: 'Figma', role: 'uiux', top: 16, left: 88, size: 50, rot: 8 },
    { file: 'xd.png', name: 'Adobe XD', role: 'uiux', top: 46, left: 91, size: 44, rot: -7 },
    { file: 'react.png', name: 'React', role: 'frontend', top: 76, left: 87, size: 52, rot: 10 },
    { file: 'javascript.png', name: 'JavaScript', role: 'frontend', top: 24, left: 17, size: 44, rot: 9 },
    { file: 'typescript.png', name: 'TypeScript', role: 'frontend', top: 69, left: 78, size: 44, rot: -9 },
  ];

  const ROLES = [
    {
      id: 'ai',
      label: 'AI Engineer',
      description: 'Intelligent applications, LLM integrations, and agentic automation turning foundation models into reliable products.',
      tags: [
        { label: 'Python', icon: 'python.png' },
        { label: 'Flask', icon: 'flask.png', invert: true },
        { label: 'PyTorch', icon: 'pytorch.png' },
        { label: 'TensorFlow', icon: 'tensorflow.png' },
        { label: 'NLP', icon: 'nlp.png' },
        { label: 'Fine-tuning', icon: 'finetune.png' },
        { label: 'RAG & APIs', icon: 'api.png' },
      ],
    },
    {
      id: 'uiux',
      label: 'UI/UX Designer',
      description: 'Cohesive design systems, tactile prototypes, and intuitive user journeys shaped around real human behavior.',
      tags: [
        { label: 'Figma', icon: 'figma.png' },
        { label: 'Adobe XD', icon: 'xd.png' },
        { label: 'Prototyping', icon: 'prototype.png' },
        { label: 'Design Systems', icon: 'designsys.png' },
        { label: 'Illustrator', icon: 'illustrator.png' },
        { label: 'Photoshop', icon: 'photoshop.png' },
        { label: 'Canva', icon: 'canva.png' },
      ],
    },
    {
      id: 'frontend',
      label: 'Front-end Dev',
      description: 'Responsive, accessible web interfaces with expressive motion, crisp typography, and clean architecture.',
      tags: [
        { label: 'JavaScript', icon: 'javascript.png' },
        { label: 'React', icon: 'react.png' },
        { label: 'TypeScript', icon: 'typescript.png' },
        { label: 'HTML5', icon: 'html5.png' },
        { label: 'CSS3', icon: 'css3.png' },
        { label: 'Tailwind', icon: 'tailwind.png' },
        { label: 'Node.js', icon: 'nodejs.png' },
      ],
    },
  ];

  section.innerHTML = `
    <div class="skills-bg-icons" aria-hidden="true"></div>
    <div class="skills-stage-shell">
      <div class="eyebrow">What I bring to the table</div>
      <p class="skills-lead">A builder’s mind. A designer’s <span class="pixel gradient-type">eye.</span></p>

      <div class="skills-deck-wrap">
        <button type="button" class="skills-arrow skills-arrow--prev" aria-label="Previous discipline">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
        </button>

        <article class="skills-card" role="region" aria-label="My Skills & Disciplines">
          <div class="skills-card__body">
            <div class="skills-title-box">
              <h2 class="skills-active-title pixel gradient-type" aria-live="polite"></h2>
              <canvas class="skills-role-pixels" aria-hidden="true" hidden></canvas>
            </div>
            <p class="skills-active-desc"></p>

            <div class="skills-marquee" aria-label="Skills list">
              <div class="skills-marquee__track"></div>
            </div>
          </div>

          <div class="skills-card__footer">
            <span class="skills-counter meta">01 / 0${ROLES.length}</span>
            <div class="skills-progress-dots" role="tablist" aria-label="Select discipline">
              ${ROLES.map((r, i) => `
                <button type="button" class="skills-pdot${i === 0 ? ' is-active' : ''}" data-role-idx="${i}" role="tab" aria-selected="${i === 0}" aria-label="${r.label}">
                  <i></i>
                </button>
              `).join('')}
            </div>
          </div>
        </article>

        <button type="button" class="skills-arrow skills-arrow--next" aria-label="Next discipline">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>
  `;

  const bgIconsHost = section.querySelector('.skills-bg-icons');
  const prevBtn = section.querySelector('.skills-arrow--prev');
  const nextBtn = section.querySelector('.skills-arrow--next');
  const titleBox = section.querySelector('.skills-title-box');
  const titleEl = section.querySelector('.skills-active-title');
  const pixelCanvas = section.querySelector('.skills-role-pixels');
  const descEl = section.querySelector('.skills-active-desc');
  const marqueeEl = section.querySelector('.skills-marquee');
  const marqueeTrack = section.querySelector('.skills-marquee__track');
  const counterEl = section.querySelector('.skills-counter');
  const pdots = [...section.querySelectorAll('.skills-pdot')];

  // Render curated best icons in crisp pixel-art format onto 18x18 pixel canvases
  const PIXEL_GRID = 18;
  bgIconsHost.innerHTML = BEST_PIXEL_ICONS.map((item, idx) => {
    const dur = (5.2 + (idx % 3) * 1.1).toFixed(2);
    const delay = (-idx * 0.8).toFixed(2);
    const depth = (0.45 + (idx % 3) * 0.3).toFixed(2);
    return `
      <span class="skills-bg-icon"
            data-role="${item.role}"
            data-depth="${depth}"
            style="--sx:${item.left}%;--sy:${item.top}%;--srot:${item.rot}deg;--ssize:${item.size}px;--sdur:${dur}s;--sdelay:${delay}s;">
        <canvas class="skills-pixel-sprite" width="${PIXEL_GRID}" height="${PIXEL_GRID}" data-src="${IMG_BASE}${item.file}" aria-hidden="true"></canvas>
      </span>`;
  }).join('');

  bgIconsHost.querySelectorAll('canvas.skills-pixel-sprite').forEach((canvas) => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      ctx.clearRect(0, 0, PIXEL_GRID, PIXEL_GRID);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, PIXEL_GRID, PIXEL_GRID);
      const frame = ctx.getImageData(0, 0, PIXEL_GRID, PIXEL_GRID);
      const d = frame.data;
      // Quantize alpha for crisp hard pixel blocks
      for (let i = 0; i < d.length; i += 4) {
        d[i + 3] = d[i + 3] > 95 ? 255 : 0;
      }
      ctx.putImageData(frame, 0, 0);
    };
    img.src = canvas.dataset.src;
  });

  const bgIconEls = [...bgIconsHost.querySelectorAll('.skills-bg-icon')];

  let activeIdx = 0;
  let autoTimer = 0;
  let pixelAnimFrame = 0;
  let inView = false;
  let isCardHovered = false;

  function runPixelTitleTransition(fromText, toText) {
    if (motionQuery?.matches || !pixelCanvas) {
      titleEl.textContent = toText;
      return;
    }
    const ctx = pixelCanvas.getContext('2d');
    if (!ctx) {
      titleEl.textContent = toText;
      return;
    }

    cancelAnimationFrame(pixelAnimFrame);
    titleEl.textContent = toText;
    const width = Math.max(200, titleBox.clientWidth);
    const height = Math.max(48, titleBox.clientHeight);
    pixelCanvas.width = width;
    pixelCanvas.height = height;

    const makeRaster = (text) => {
      const c = document.createElement('canvas');
      c.width = width;
      c.height = height;
      const p = c.getContext('2d');
      const css = getComputedStyle(titleEl);
      p.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      p.letterSpacing = css.letterSpacing;
      p.textAlign = 'center';
      p.textBaseline = 'middle';
      const grad = p.createLinearGradient(width * 0.12, 0, width * 0.88, 0);
      grad.addColorStop(0, '#c8c4f8');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(1, '#d8d4e8');
      p.fillStyle = grad;
      p.fillText(text, width / 2, height / 2, width * 0.96);
      return c;
    };

    const srcA = makeRaster(fromText);
    const srcB = makeRaster(toText);
    const sample = document.createElement('canvas');
    const sampleCtx = sample.getContext('2d', { willReadFrequently: true });
    const field = document.createElement('canvas');
    const fieldCtx = field.getContext('2d');

    titleEl.style.visibility = 'hidden';
    pixelCanvas.hidden = false;

    const start = performance.now();
    const duration = 440;

    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      if (progress >= 1) {
        pixelCanvas.hidden = true;
        titleEl.style.visibility = '';
        return;
      }

      const breakup = Math.sin(progress * Math.PI);
      const cell = Math.max(3, Math.round(3 + breakup * 9));
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      sample.width = field.width = cols;
      sample.height = field.height = rows;

      const masks = [srcA, srcB].map((src) => {
        sampleCtx.clearRect(0, 0, cols, rows);
        sampleCtx.drawImage(src, 0, 0, cols, rows);
        return sampleCtx.getImageData(0, 0, cols, rows).data;
      });

      const outImg = fieldCtx.createImageData(cols, rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const noise = (((Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663)) >>> 0) % 997) / 997;
          const layer = noise < progress ? 1 : 0;
          if (noise > 0.36 && noise < 0.54 && breakup > 0.72) continue;
          const idx = (y * cols + x) * 4;
          if (masks[layer][idx + 3] < 40) continue;
          outImg.data[idx] = masks[layer][idx];
          outImg.data[idx + 1] = masks[layer][idx + 1];
          outImg.data[idx + 2] = masks[layer][idx + 2];
          outImg.data[idx + 3] = 255;
        }
      }
      fieldCtx.putImageData(outImg, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(field, 0, 0, width, height);

      pixelAnimFrame = requestAnimationFrame(step);
    }

    pixelAnimFrame = requestAnimationFrame(step);
  }

  function renderMarquee(role) {
    const chipsHtml = role.tags.map((t) => `
      <span class="skills-marquee__chip">
        <img src="${IMG_BASE}${t.icon}" alt="" class="${t.invert ? 'is-light-invert' : ''}" loading="eager" decoding="async">
        <span>${t.label}</span>
      </span>`).join('');
    // Duplicate track for seamless continuous marquee loop
    marqueeTrack.innerHTML = chipsHtml + chipsHtml;
    marqueeTrack.style.animation = 'none';
    void marqueeTrack.offsetWidth;
    marqueeTrack.style.animation = '';
  }

  function applyRole(nextIdx, { animate = true, resetTimer = true } = {}) {
    const prevIdx = activeIdx;
    activeIdx = (nextIdx + ROLES.length) % ROLES.length;
    const prevRole = ROLES[prevIdx];
    const role = ROLES[activeIdx];

    if (animate && prevIdx !== activeIdx) {
      runPixelTitleTransition(prevRole.label, role.label);
    } else {
      titleEl.textContent = role.label;
    }

    counterEl.textContent = `0${activeIdx + 1} / 0${ROLES.length}`;

    descEl.classList.add('is-swapping');
    marqueeEl.classList.add('is-swapping');
    setTimeout(() => {
      descEl.textContent = role.description;
      renderMarquee(role);
      descEl.classList.remove('is-swapping');
      marqueeEl.classList.remove('is-swapping');
    }, animate ? 120 : 0);

    pdots.forEach((dot, i) => {
      const isAct = i === activeIdx;
      dot.classList.toggle('is-active', isAct);
      dot.setAttribute('aria-selected', String(isAct));
      const bar = dot.querySelector('i');
      if (bar) {
        bar.style.animation = 'none';
        void bar.offsetWidth;
        if (isAct && inView && !isCardHovered && !motionQuery?.matches) {
          bar.style.animation = `skills-progress ${AUTO_INTERVAL_MS}ms linear forwards`;
        }
      }
    });

    bgIconEls.forEach((el) => {
      el.classList.toggle('is-highlighted', el.dataset.role === role.id);
    });

    if (resetTimer) restartAutoCycle();
  }

  function restartAutoCycle() {
    clearInterval(autoTimer);
    if (!inView || isCardHovered || motionQuery?.matches) return;
    autoTimer = setInterval(() => {
      applyRole(activeIdx + 1, { animate: true, resetTimer: false });
    }, AUTO_INTERVAL_MS);

    const activeBar = pdots[activeIdx]?.querySelector('i');
    if (activeBar) {
      activeBar.style.animation = 'none';
      void activeBar.offsetWidth;
      activeBar.style.animation = `skills-progress ${AUTO_INTERVAL_MS}ms linear forwards`;
    }
  }

  const cardEl = section.querySelector('.skills-card');
  cardEl.addEventListener('mouseenter', () => {
    isCardHovered = true;
    clearInterval(autoTimer);
    const activeBar = pdots[activeIdx]?.querySelector('i');
    if (activeBar) activeBar.style.animationPlayState = 'paused';
  });
  cardEl.addEventListener('mouseleave', () => {
    isCardHovered = false;
    const activeBar = pdots[activeIdx]?.querySelector('i');
    if (activeBar) activeBar.style.animationPlayState = 'running';
    restartAutoCycle();
  });

  prevBtn.addEventListener('click', () => applyRole(activeIdx - 1));
  nextBtn.addEventListener('click', () => applyRole(activeIdx + 1));
  pdots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.roleIdx);
      if (idx !== activeIdx) applyRole(idx);
    });
  });

  // Subtle pointer parallax on pixel background icons
  let parallaxPending = false;
  let lastPtrX = 0;
  let lastPtrY = 0;
  section.addEventListener('pointermove', (e) => {
    if (motionQuery?.matches || e.pointerType === 'touch') return;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    if (parallaxPending) return;
    parallaxPending = true;
    requestAnimationFrame(() => {
      parallaxPending = false;
      const rect = section.getBoundingClientRect();
      const nx = (lastPtrX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (lastPtrY - rect.top) / Math.max(1, rect.height) - 0.5;
      bgIconEls.forEach((el) => {
        const depth = Number(el.dataset.depth || 1);
        el.style.setProperty('--px', `${(nx * 18 * depth).toFixed(1)}px`);
        el.style.setProperty('--py', `${(ny * 14 * depth).toFixed(1)}px`);
      });
    });
  }, { passive: true });

  applyRole(0, { animate: false, resetTimer: false });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) {
        section.classList.add('is-arrived');
        restartAutoCycle();
      } else {
        clearInterval(autoTimer);
      }
    }, { threshold: 0.15 }).observe(section);
  } else {
    inView = true;
    section.classList.add('is-arrived');
    restartAutoCycle();
  }
})();
