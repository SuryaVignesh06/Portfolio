(() => {
  'use strict';
  const data = window.portfolioData;
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const certs = document.querySelector('#all-certificates, #featured-certificates');

  if (certs && data?.certificates?.length) {
    if (certs.id === 'all-certificates') {
      certs.innerHTML = data.certificates.map(cert => `
        <article class="certificate-card">
          <span class="meta">${cert.url === '#' ? 'In progress' : 'Certificate'}</span>
          <h2>${escape(cert.title)}</h2>
          <p>${escape(cert.description)}</p>
          ${cert.url === '#' ? '<span class="pending">Certificate coming soon</span>' : `<a class="text-link" href="${escape(cert.url)}" target="_blank" rel="noopener noreferrer">View certificate ↗</a>`}
        </article>`).join('');
    } else {
      initCircularCarousel(certs, data.certificates);
    }
  }

  function renderCertTexture(cert, index) {
    const w = 440;
    const h = 440;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const hasUrl = cert.url && cert.url !== '#';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Soft pastel gradient rising smoothly from the bottom of the card
    const bgGrad = ctx.createLinearGradient(0, h * 0.42, 0, h);
    bgGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    bgGrad.addColorStop(0.55, 'rgba(236, 194, 240, 0.35)');
    bgGrad.addColorStop(1, 'rgba(249, 217, 191, 0.72)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(20, 18, 28, 0.14)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // Eyebrow
    ctx.fillStyle = '#5a5663';
    ctx.font = '600 18px "Pixelify Sans", monospace';
    ctx.fillText(hasUrl ? `CERTIFICATE · ${String(index + 1).padStart(2, '0')}` : 'IN PROGRESS', 34, 54);

    // Wrapped title
    ctx.fillStyle = '#16151c';
    ctx.font = '700 36px "DM Sans", Arial, sans-serif';
    const titleLines = wrapText(ctx, cert.title, w - 68);
    let y = 122;
    titleLines.slice(0, 3).forEach(line => {
      ctx.fillText(line, 34, y);
      y += 44;
    });

    // Wrapped issuer description
    ctx.fillStyle = '#5a5663';
    ctx.font = '400 22px "DM Sans", Arial, sans-serif';
    const descLines = wrapText(ctx, cert.description, w - 68);
    y += 12;
    descLines.slice(0, 3).forEach(line => {
      ctx.fillText(line, 34, y);
      y += 30;
    });

    // CTA pill at bottom
    if (hasUrl) {
      ctx.fillStyle = '#19181f';
      roundRect(ctx, 34, h - 84, 214, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 20px "DM Sans", Arial, sans-serif';
      ctx.fillText('Open certificate ↗', 58, h - 53);
    } else {
      ctx.fillStyle = '#8b8597';
      ctx.font = '500 20px "DM Sans", Arial, sans-serif';
      ctx.fillText('Certificate coming soon', 34, h - 52);
    }

    return canvas.toDataURL('image/png');
  }

  function wrapText(ctx, text, maxW) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxW && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function initCircularCarousel(host, entries) {
    const CONFIG = {
      cardWidth: 205,
      aspectRatio: 1,
      gap: 24,
      tilt: -6,
      curve: 1,
      perspective: 2500,
      speed: 14,
      momentum: 0.6,
      parallax: 0.3,
      stretch: 0.5,
      depthFade: 0.42,
      fadeColor: '#ffffff',
      innerShade: 0.55,
      cornerRadius: 12,
      tiles: 8,
      overlap: 2.5,
      spring: 118,
      settleSpeed: 9,
      dragThreshold: 10,
    };

    const TO_RAD = Math.PI / 180;
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
    const wrap = deg => ((((deg + 180) % 360) + 360) % 360) - 180;
    const easeOut = t => 1 - Math.pow(1 - t, 4);
    const easeOutQuint = t => 1 - Math.pow(1 - t, 5);
    const rotateX = (p, deg) => {
      const r = deg * TO_RAD, c = Math.cos(r), s = Math.sin(r);
      return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
    };
    const rotateY = (p, deg) => {
      const r = deg * TO_RAD, c = Math.cos(r), s = Math.sin(r);
      return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
    };

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = entries.length;
    const step = 360 / count;
    const cardW = CONFIG.cardWidth;
    const cardH = cardW / CONFIG.aspectRatio;
    const pitch = cardW + CONFIG.gap;
    const chord = pitch / (2 * Math.sin(Math.PI / Math.max(count, 3)));
    const arc = (Math.max(count, 3) * pitch) / (2 * Math.PI);
    const radius = Math.max(chord + (arc - chord) * CONFIG.curve, cardW * 0.6);

    const tileLength = cardW / CONFIG.tiles;
    const bend = radius / CONFIG.curve;
    const tiles = Array.from({ length: CONFIG.tiles }, (_, index) => {
      const start = index * tileLength - (index > 0 ? CONFIG.overlap / 2 : 0);
      const end = (index + 1) * tileLength + (index < CONFIG.tiles - 1 ? CONFIG.overlap / 2 : 0);
      const center = (start + end) / 2 - cardW / 2;
      const alpha = center / bend;
      const shift = bend * Math.sin(alpha);
      const sink = bend * (1 - Math.cos(alpha));
      const turn = (alpha * 180) / Math.PI;
      return {
        index,
        total: CONFIG.tiles,
        start,
        end,
        size: end - start,
        move: `translate3d(${shift}px, 0px, ${-sink}px) rotateY(${turn}deg)`,
      };
    });

    host.className = 'circular-carousel';
    host.setAttribute('role', 'region');
    host.setAttribute('aria-roledescription', 'carousel');
    host.setAttribute('aria-label', 'Certificates circular carousel');
    host.tabIndex = 0;
    host.style.setProperty('--cc-fade', CONFIG.fadeColor);
    host.style.setProperty('--cc-radius', `${CONFIG.cornerRadius}px`);
    host.style.setProperty('--cc-inner', (1 - CONFIG.innerShade).toFixed(3));

    const view = document.createElement('div');
    view.className = 'circular-carousel__view';
    const stage = document.createElement('div');
    stage.className = 'circular-carousel__stage';
    const camera = document.createElement('div');
    camera.className = 'circular-carousel__camera';
    const ring = document.createElement('div');
    ring.className = 'circular-carousel__ring';

    camera.append(ring);
    stage.append(camera);
    view.append(stage);

    const caption = document.createElement('div');
    caption.className = 'circular-carousel__caption';
    const capTitle = document.createElement('a');
    capTitle.className = 'circular-carousel__title';
    capTitle.target = '_blank';
    capTitle.rel = 'noopener noreferrer';
    const capSub = document.createElement('span');
    capSub.className = 'circular-carousel__subtitle';
    const capCount = document.createElement('span');
    capCount.className = 'circular-carousel__count meta';
    caption.append(capTitle, capSub, capCount);

    host.replaceChildren(view, caption);

    const cardRefs = [];
    const buildTiles = () => entries.map((cert, index) => {
      const src = renderCertTexture(cert, index);
      const card = document.createElement('div');
      card.className = 'circular-carousel__card';
      card.dataset.ccIndex = String(index);
      card.setAttribute('role', 'group');
      card.setAttribute('aria-label', `${cert.title}, ${index + 1} of ${count}`);

      [false, true].forEach(back => {
        tiles.forEach(tile => {
          const strip = back ? tile.total - 1 - tile.index : tile.index;
          const first = strip === 0;
          const last = strip === tile.total - 1;
          const r = 'var(--cc-radius)';
          const frameRadius = `${first ? r : 0} ${last ? r : 0} ${last ? r : 0} ${first ? r : 0}`;
          const offset = back ? cardW - tile.end : tile.start;

          const tileEl = document.createElement('div');
          tileEl.className = 'circular-carousel__tile';
          tileEl.style.left = `${-tile.size / 2}px`;
          tileEl.style.top = `${-cardH / 2}px`;
          tileEl.style.width = `${tile.size}px`;
          tileEl.style.height = `${cardH}px`;
          tileEl.style.transform = tile.move + (back ? ' rotateY(180deg)' : '');
          tileEl.setAttribute('aria-hidden', 'true');

          const frameEl = document.createElement('div');
          frameEl.className = 'circular-carousel__frame';
          frameEl.style.height = `${cardH}px`;
          frameEl.style.borderRadius = frameRadius;

          if (!back) {
            const img = document.createElement('img');
            img.className = 'circular-carousel__photo';
            img.src = src;
            img.alt = '';
            img.draggable = false;
            img.style.left = `${-offset}px`;
            img.style.top = '0px';
            img.style.width = `${cardW}px`;
            img.style.height = `${cardH}px`;
            frameEl.append(img);
          } else {
            const backFill = document.createElement('div');
            backFill.className = 'circular-carousel__backfill';
            frameEl.append(backFill);
            const inner = document.createElement('div');
            inner.className = 'circular-carousel__inner';
            frameEl.append(inner);
          }
          const shade = document.createElement('div');
          shade.className = 'circular-carousel__shade';
          frameEl.append(shade);
          tileEl.append(frameEl);
          card.append(tileEl);
        });
      });

      ring.append(card);
      cardRefs.push(card);
      return card;
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cardRefs.length) buildTiles();
        host.setAttribute('data-ready', '');
        measure();
        wake();
      });
    } else {
      buildTiles();
      host.setAttribute('data-ready', '');
    }

    const state = {
      angle: 0,
      velocity: 0,
      target: null,
      dir: -1,
      press: null,
      drag: false,
      hover: false,
      pointer: { inside: false, x: 0, y: 0 },
      yaw: 0,
      pitch: 0,
      intro: reduced ? null : { start: performance.now() },
      introDone: reduced,
      holdUntil: 0,
      suppressClick: false,
      fit: 1,
      shift: 0,
      drop: 0,
      last: 0,
    };

    let activeIdx = -1;
    let raf = 0;
    let visible = true;

    const nearest = a => Math.round(a / step) * step;

    function measure() {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const room = 76;
      const width = rect.width * 0.94;
      const height = (rect.height - room) * 0.92;
      const P = CONFIG.perspective;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const corners = [[-cardW / 2, -cardH / 2], [cardW / 2, -cardH / 2], [-cardW / 2, cardH / 2], [cardW / 2, cardH / 2]];
      for (let a = -180; a <= 180; a += 7.5) {
        for (const [cx, cy] of corners) {
          let p = rotateX(rotateY([cx, cy, radius], a), CONFIG.tilt);
          p = [p[0], p[1], p[2] - radius];
          if (p[2] >= P * 0.95) continue;
          const k = P / (P - p[2]);
          minX = Math.min(minX, p[0] * k);
          maxX = Math.max(maxX, p[0] * k);
          minY = Math.min(minY, p[1] * k);
          maxY = Math.max(maxY, p[1] * k);
        }
      }
      const fit = Math.min(1, width / Math.max(maxX - minX, 1), height / Math.max(maxY - minY, 1));
      state.fit = fit;
      state.shift = -((minY + maxY) / 2) * fit - room / 2;
      state.drop = (rect.height / fit) * 0.55 + cardH;
      stage.style.perspective = `${P}px`;
      stage.style.transform = `translate3d(0, ${state.shift}px, 0) scale(${fit})`;
    }

    function updateCaption(idx) {
      if (idx === activeIdx) return;
      activeIdx = idx;
      const cert = entries[idx];
      if (!cert) return;
      if (cert.url && cert.url !== '#') {
        capTitle.textContent = `${cert.title} ↗`;
        capTitle.href = cert.url;
      } else {
        capTitle.textContent = cert.title;
        capTitle.removeAttribute('href');
      }
      capSub.textContent = cert.description;
      capCount.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
    }

    function advance(dt, now) {
      if (!state.introDone && state.intro) {
        if (now - state.intro.start >= 1400) {
          state.intro = null;
          state.introDone = true;
        }
      }
      const paused = state.hover || state.drag || now < state.holdUntil;
      const cruise = !reduced && !paused && !state.intro ? CONFIG.speed * state.dir : 0;
      let busy = Boolean(state.intro) || state.drag;

      if (state.drag || state.intro) {
        state.velocity = 0;
      } else if (state.target !== null) {
        let rem = dt;
        const damp = 2 * Math.sqrt(CONFIG.spring);
        while (rem > 0) {
          const h = Math.min(rem, 1 / 240);
          const accel = CONFIG.spring * (state.target - state.angle) - damp * state.velocity;
          state.velocity += accel * h;
          state.angle += state.velocity * h;
          rem -= h;
        }
        if (Math.abs(state.target - state.angle) < 0.004 && Math.abs(state.velocity) < 0.03) {
          state.angle = state.target;
          state.velocity = 0;
          state.target = null;
        }
        busy = true;
      } else {
        const tau = 0.18 + CONFIG.momentum * 1.5;
        state.velocity += (cruise - state.velocity) * (1 - Math.exp(-dt / tau));
        state.angle += state.velocity * dt;
        if (cruise === 0 && Math.abs(state.velocity) < CONFIG.settleSpeed) {
          state.target = nearest(state.angle);
        }
        busy = busy || cruise !== 0 || Math.abs(state.velocity) > 0.01 || state.target !== null;
      }

      if (now < state.holdUntil) busy = true;
      const ease = 1 - Math.exp(-dt / 0.35);
      const aimYaw = state.pointer.inside && !reduced ? state.pointer.x * CONFIG.parallax * 9 : 0;
      const aimPitch = state.pointer.inside && !reduced ? -state.pointer.y * CONFIG.parallax * 6 : 0;
      state.yaw += (aimYaw - state.yaw) * ease;
      state.pitch += (aimPitch - state.pitch) * ease;
      if (Math.abs(aimYaw - state.yaw) > 0.01 || Math.abs(aimPitch - state.pitch) > 0.01) busy = true;
      return busy;
    }

    function render(now) {
      const elapsed = state.intro ? now - state.intro.start : 0;
      const swell = 1 + CONFIG.stretch * 0.12 * Math.min(1, Math.abs(state.velocity) / 420);
      const R = radius * swell;
      camera.style.transform = `translate3d(0, 0, ${-R}px) rotateX(${CONFIG.tilt + state.pitch}deg) rotateY(${state.yaw}deg)`;
      ring.style.transform = `rotateY(${state.angle}deg)`;

      for (let i = 0; i < count; i++) {
        const card = cardRefs[i];
        if (!card) continue;
        const base = i * step;
        let lift = 0;
        if (state.intro) {
          const reach = Math.abs(wrap(base + state.angle));
          const delay = (reach / 180) * 480;
          const p = easeOutQuint(clamp((elapsed - delay) / 900, 0, 1));
          lift = (1 - p) * state.drop;
        }
        card.style.transform = `rotateY(${base}deg) translateZ(${R}px)${lift ? ` translateY(${lift}px)` : ''}`;
        const world = wrap(base + state.angle);
        const facing = Math.cos(world * TO_RAD);
        const fade = CONFIG.depthFade * Math.pow((1 - facing) / 2, 1.25);
        card.style.setProperty('--cc-depth', fade.toFixed(3));
      }

      const idx = ((Math.round(-state.angle / step) % count) + count) % count || 0;
      updateCaption(idx);
    }

    function frame(now) {
      raf = 0;
      const dt = state.last ? Math.min((now - state.last) / 1000, 0.05) : 1 / 60;
      state.last = now;
      const busy = advance(dt, now);
      render(now);
      if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame);
      else state.last = 0;
    }

    function wake() {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }

    host.addEventListener('pointerdown', e => {
      state.suppressClick = false;
      if (e.button !== 0) return;
      state.press = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        angle: state.angle,
        moved: false,
        origin: 0,
        samples: [{ time: performance.now(), angle: state.angle }],
      };
    });
    host.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') {
        state.pointer.inside = true;
        const rect = host.getBoundingClientRect();
        state.pointer.x = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
        state.pointer.y = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      }
      const press = state.press;
      if (!press || press.id !== e.pointerId) { wake(); return; }
      const delta = e.clientX - press.x;
      const cross = e.clientY - press.y;
      if (!press.moved) {
        if (Math.abs(delta) < CONFIG.dragThreshold) return;
        if (Math.abs(cross) > Math.abs(delta) * 1.2 && e.pointerType !== 'mouse') {
          state.press = null;
          return;
        }
        press.moved = true;
        press.origin = delta;
        state.drag = true;
        state.target = null;
        state.velocity = 0;
        host.setAttribute('data-dragging', '');
        try { host.setPointerCapture(e.pointerId); } catch {}
      }
      const perPixel = 180 / (Math.PI * radius * state.fit);
      state.angle = press.angle + (delta - press.origin) * perPixel;
      const now = performance.now();
      press.samples.push({ time: now, angle: state.angle });
      while (press.samples.length > 2 && now - press.samples[0].time > 110) press.samples.shift();
      wake();
    });
    function release(e) {
      const press = state.press;
      if (!press || press.id !== e.pointerId) return;
      state.press = null;
      if (!press.moved) return;
      state.drag = false;
      host.removeAttribute('data-dragging');
      state.suppressClick = true;
      const first = press.samples[0];
      const last = press.samples[press.samples.length - 1];
      const span = (last.time - first.time) / 1000;
      const vel = span > 0.008 ? clamp((last.angle - first.angle) / span, -1400, 1400) : 0;
      state.velocity = vel;
      if (Math.abs(vel) > 60) state.dir = Math.sign(vel);
      wake();
    }
    host.addEventListener('pointerup', release);
    host.addEventListener('pointercancel', release);
    host.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { state.hover = true; wake(); } });
    host.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse') { state.hover = false; state.pointer.inside = false; }
      wake();
    });
    host.addEventListener('click', e => {
      if (state.suppressClick) { state.suppressClick = false; return; }
      const card = e.target.closest('[data-cc-index]');
      if (!card) return;
      const index = Number(card.dataset.ccIndex);
      const cert = entries[index];
      if (cert?.url && cert.url !== '#') {
        window.open(cert.url, '_blank', 'noopener,noreferrer');
      } else {
        let target = -index * step;
        target += 360 * Math.round((state.angle - target) / 360);
        state.target = target;
        state.holdUntil = performance.now() + 2600;
        wake();
      }
    });
    host.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const base = state.target ?? Math.round(state.angle / step) * step;
        state.target = base - (e.key === 'ArrowRight' ? 1 : -1) * step;
        state.holdUntil = performance.now() + 2600;
        wake();
      }
    });

    let resizeRaf = 0;
    const scheduleMeasure = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; measure(); wake(); });
    };
    new ResizeObserver(scheduleMeasure).observe(host);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else { cancelAnimationFrame(raf); raf = 0; state.last = 0; }
    }).observe(host);

    updateCaption(0);
    measure();
    render(performance.now());
    wake();
  }

  // Preserve the existing clean routes into home sections.
  const routeSections = { '/about': 'about', '/skills': 'skills', '/project': 'work', '/certification': 'certificates', '/experience': 'experience' };
  const route = window.location.pathname.replace(/\/$/, '');
  if (!location.hash && routeSections[route]) requestAnimationFrame(() => document.getElementById(routeSections[route])?.scrollIntoView({ behavior: 'instant' }));
})();
