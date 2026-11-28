(() => {
  const host = document.getElementById('portfolio-text-loop');
  if (!host) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';

  const CONFIG = {
    text: 'AI ENGINEERING ✦ UI/UX DESIGN ✦ SYSTEMS THAT THINK ✦ DESIGN WITH INTENT',
    shape: 'wave',
    speed: 78,
    direction: 'forward',
    separator: '✦',
    curviness: 24,
    tilt: 0,
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: 1.5,
    uppercase: true,
    ribbon: true,
    ribbonWidth: 44,
    edgeFade: 0.28,
    pauseOnHover: true,
    draggable: true,
    scrollBoost: 0.75,
    color: '#16151c',
  };

  const VIEW_W = 1200;
  const VIEW_H = 190;
  const CX = VIEW_W / 2;
  const CY = VIEW_H / 2;
  const EDGE_PAD = 6;
  const FADE_STEPS = 8;
  const MAX_FLING = 2600;
  const MAX_BOOST = 1600;

  const smootherstep = t => t * t * t * (t * (t * 6 - 15) + 10);
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const wrap = (v, len) => ((v % len) + len) % len;

  function buildPath(shape, curviness, ribbonWidth) {
    const c = Math.max(0, curviness);
    const room = Math.max(16, CY - Math.max(0, ribbonWidth) / 2 - EDGE_PAD);
    if (shape === 'line') return `M -320 ${CY} L ${VIEW_W + 320} ${CY}`;
    const a = Math.min(c * 2.2, room * 2);
    return `M -320 ${CY} Q -160 ${CY - a} 0 ${CY} T 320 ${CY} T 640 ${CY} T 960 ${CY} T 1280 ${CY} T ${VIEW_W + 320} ${CY}`;
  }

  function buildFade(edgeFade) {
    const width = Math.min(1, Math.max(0, edgeFade)) * 0.3;
    if (width <= 0) return [];
    const stops = [];
    for (let i = 0; i <= FADE_STEPS; i++) {
      const t = i / FADE_STEPS;
      stops.push({ offset: t * width, opacity: smootherstep(t) });
    }
    for (let i = FADE_STEPS; i >= 0; i--) {
      const t = i / FADE_STEPS;
      stops.push({ offset: 1 - t * width, opacity: smootherstep(t) });
    }
    return stops;
  }

  function el(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    });
    return node;
  }

  const baseText = CONFIG.uppercase ? CONFIG.text.toUpperCase() : CONFIG.text;
  const unit = `${baseText}\u00A0${CONFIG.separator}\u00A0`;
  const d = buildPath(CONFIG.shape, CONFIG.curviness, CONFIG.ribbonWidth);
  const fade = buildFade(CONFIG.edgeFade);

  const uid = 'portfolio-textloop';
  const pathId = `${uid}-path`;
  const ribbonGradId = `${uid}-ribbon-grad`;
  const fadeId = `${uid}-fade`;
  const maskId = `${uid}-mask`;

  const root = document.createElement('div');
  root.className = `text-loop${CONFIG.draggable ? ' text-loop--draggable' : ''}`;

  const svg = el('svg', {
    class: 'text-loop-svg',
    viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
    preserveAspectRatio: 'xMidYMid slice',
    role: 'img',
    'aria-label': CONFIG.text,
  });

  const defs = el('defs');

  const ribbonGrad = el('linearGradient', { id: ribbonGradId, x1: '0', y1: '0', x2: '1', y2: '0' });
  [
    { offset: '0%', color: '#f6b8de' },
    { offset: '34%', color: '#d8c8fb' },
    { offset: '68%', color: '#fae2cc' },
    { offset: '100%', color: '#f6b8de' },
  ].forEach(s => {
    ribbonGrad.append(el('stop', { offset: s.offset, 'stop-color': s.color }));
  });
  defs.append(ribbonGrad);

  if (fade.length) {
    const fadeGrad = el('linearGradient', { id: fadeId, x1: '0', y1: '0', x2: '1', y2: '0' });
    fade.forEach(s => {
      fadeGrad.append(el('stop', { offset: s.offset, 'stop-color': '#ffffff', 'stop-opacity': s.opacity }));
    });
    defs.append(fadeGrad);
    const mask = el('mask', { id: maskId, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: VIEW_W, height: VIEW_H });
    mask.append(el('rect', { width: VIEW_W, height: VIEW_H, fill: `url(#${fadeId})` }));
    defs.append(mask);
  }

  const textStyle = `font-size:${CONFIG.fontSize}px;font-weight:${CONFIG.fontWeight};letter-spacing:${CONFIG.letterSpacing}px;`;
  const measureEl = el('text', { class: 'text-loop-measure', style: textStyle, 'aria-hidden': 'true' });
  measureEl.textContent = unit;

  const groupOuter = el('g', fade.length ? { mask: `url(#${maskId})` } : {});
  const transformAttr = CONFIG.tilt ? { transform: `rotate(${CONFIG.tilt} ${CX} ${CY})` } : {};
  const groupMain = el('g', transformAttr);

  // Main ribbon path
  const pathEl = el('path', {
    id: pathId,
    d,
    fill: 'none',
    stroke: CONFIG.ribbon ? `url(#${ribbonGradId})` : 'none',
    'stroke-width': CONFIG.ribbon ? CONFIG.ribbonWidth : 0,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });

  const headTextEl = el('text', {
    class: 'text-loop-text',
    style: textStyle,
    fill: CONFIG.color,
    dominantBaseline: 'central',
    'dominant-baseline': 'central',
    'aria-hidden': 'true',
    lengthAdjust: 'spacing',
  });
  const headPathEl = el('textPath', { startOffset: '0' });
  headPathEl.setAttribute('href', `#${pathId}`);
  headPathEl.setAttributeNS(XLINK_NS, 'xlink:href', `#${pathId}`);
  headTextEl.append(headPathEl);

  const tailTextEl = el('text', {
    class: 'text-loop-text',
    style: textStyle,
    fill: CONFIG.color,
    dominantBaseline: 'central',
    'dominant-baseline': 'central',
    'aria-hidden': 'true',
    lengthAdjust: 'spacing',
  });
  const tailPathEl = el('textPath', { startOffset: '0' });
  tailPathEl.setAttribute('href', `#${pathId}`);
  tailPathEl.setAttributeNS(XLINK_NS, 'xlink:href', `#${pathId}`);
  tailTextEl.append(tailPathEl);

  groupMain.append(pathEl, headTextEl, tailTextEl);
  groupOuter.append(groupMain);
  svg.append(defs, measureEl, groupOuter);
  root.append(svg);
  host.replaceChildren(root);

  let length = 0;
  let travel = 0;

  function apply() {
    if (!length) return;
    const offset = wrap(travel, length);
    headPathEl.setAttribute('startOffset', String(offset));
    tailPathEl.setAttribute('startOffset', String(offset - length));
  }

  function measure() {
    try {
      const nextLen = pathEl.getTotalLength();
      const unitWidth = measureEl.getComputedTextLength();
      if (!nextLen) return;
      length = nextLen;
      const reps = unitWidth > 0 ? Math.max(1, Math.round(length / unitWidth)) : 1;
      const loopStr = unit.repeat(reps);
      headPathEl.textContent = loopStr;
      tailPathEl.textContent = loopStr;
      headTextEl.setAttribute('textLength', String(length));
      tailTextEl.setAttribute('textLength', String(length));
      apply();
    } catch {}
  }

  measure();
  if (document.fonts?.ready) {
    document.fonts.ready.then(measure).catch(() => {});
  }

  const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const sign = CONFIG.direction === 'reverse' ? -1 : 1;
  const base = reduced ? 0 : Math.max(0, CONFIG.speed) * sign;
  const hover = { scale: 1 };
  const mainAngle = (CONFIG.tilt * Math.PI) / 180;
  const boosting = CONFIG.scrollBoost > 0 && !reduced;

  let fling = 0;
  let boost = 0;
  let scrollVelocity = 0;
  let scrollAt = 0;
  let scrollPos = window.scrollY;
  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;
  let velocity = 0;
  let running = false;
  let rafId = 0;
  let lastNow = 0;

  function step(dt) {
    if (dragging || !length) return;
    fling *= Math.exp(-dt / 0.55);
    if (boosting) {
      if (performance.now() - scrollAt > 90) scrollVelocity *= Math.exp(-dt / 0.12);
      const target = clamp(scrollVelocity * CONFIG.scrollBoost * 0.35 * sign, -MAX_BOOST, MAX_BOOST);
      boost += (target - boost) * (1 - Math.exp(-dt / 0.18));
    }
    const v = base * hover.scale + fling + boost;
    if (Math.abs(v) < 0.01) return;
    travel += v * dt;
    apply();
  }

  const gsapTick = (_, deltaMs) => {
    step(Math.min(0.05, deltaMs / 1000));
  };

  function fallbackFrame(now) {
    if (!running) return;
    const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 1 / 60;
    lastNow = now;
    step(dt);
    rafId = requestAnimationFrame(fallbackFrame);
  }

  function start() {
    if (running || reduced) return;
    running = true;
    if (typeof window.gsap !== 'undefined') {
      window.gsap.ticker.add(gsapTick);
    } else {
      lastNow = 0;
      rafId = requestAnimationFrame(fallbackFrame);
    }
  }

  function stop() {
    if (!running) return;
    running = false;
    if (typeof window.gsap !== 'undefined') {
      window.gsap.ticker.remove(gsapTick);
    }
    cancelAnimationFrame(rafId);
  }

  function glide(isHover) {
    if (typeof window.gsap !== 'undefined') {
      window.gsap.to(hover, {
        scale: isHover ? 0 : 1,
        duration: isHover ? 0.6 : 0.9,
        ease: isHover ? 'power2.out' : 'power2.inOut',
        overwrite: true,
      });
    } else {
      hover.scale = isHover ? 0 : 1;
    }
  }

  if (CONFIG.pauseOnHover) {
    root.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch') glide(true);
    });
    root.addEventListener('pointerleave', () => glide(false));
  }

  if (CONFIG.draggable) {
    root.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      pointerId = e.pointerId;
      root.setPointerCapture?.(e.pointerId);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      velocity = base * hover.scale + fling + boost;
      root.style.cursor = 'grabbing';
    });

    root.addEventListener('pointermove', e => {
      if (!dragging || e.pointerId !== pointerId) return;
      const now = performance.now();
      const scale = VIEW_W / (svg.getBoundingClientRect().width || VIEW_W);
      const delta = ((e.clientX - lastX) * Math.cos(mainAngle) + (e.clientY - lastY) * Math.sin(mainAngle)) * scale;
      travel += delta;
      apply();
      const dt = Math.max(1, now - lastT) / 1000;
      velocity = velocity * 0.6 + (delta / dt) * 0.4;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
    });

    const releaseDrag = e => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      root.style.cursor = '';
      if (reduced) return;
      const release = performance.now() - lastT > 90 ? 0 : clamp(velocity, -MAX_FLING, MAX_FLING);
      fling = release - (base * hover.scale + boost);
    };
    root.addEventListener('pointerup', releaseDrag);
    root.addEventListener('pointercancel', releaseDrag);
  }

  if (boosting) {
    window.addEventListener('scroll', () => {
      const pos = window.scrollY;
      const now = performance.now();
      if (now - scrollAt > 200) {
        scrollPos = pos;
        scrollAt = now;
        return;
      }
      const instant = (pos - scrollPos) / (Math.max(8, now - scrollAt) / 1000);
      scrollVelocity = scrollVelocity * 0.5 + instant * 0.5;
      scrollPos = pos;
      scrollAt = now;
    }, { passive: true });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    }).observe(root);
  } else {
    start();
  }
})();
