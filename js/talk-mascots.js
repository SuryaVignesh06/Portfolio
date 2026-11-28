(() => {
  const canvas = document.querySelector('.talk-mascots');
  const form = document.getElementById('talk-form');
  const paint = canvas?.getContext('2d');
  if (!paint || !form) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const unit = 3;
  const outline = '#272338';
  const mascots = [
    {
      x: 19, palette: ['#bcb2ee', '#8276bc', '#e3d9ff'], eyes: [[4, 5], [8, 5]],
      rows: [
        '...o.....o...', '..obo...obo..', '..oabooobao..',
        '.ooaaaaaaaaoo.', 'oaaaccccccaaao', 'oaaaccccccaaao',
        'oaaaccccccaaao', '.oaaaccccaaao.', '..oaaaaaaaao..',
        '...obbbbbo...', '...oo...oo...',
      ],
    },
    {
      x: 100, palette: ['#75c8af', '#479783', '#c7f4df'], eyes: [[3, 5], [8, 5]],
      rows: [
        '.....oo.....', '....obaao....', '..ooaaaaoo..',
        '.oaaaaaaaao.', 'oaaaccccaaao', 'oaaccccccaao',
        'oaaccccccaao', 'oaaaaccccaaao', '.oaaaaaaaao.',
        '..oobbboo..', '...o...o...',
      ],
    },
    {
      x: 177, palette: ['#edaa84', '#bd755f', '#ffe0ba'], eyes: [[4, 5], [9, 5]],
      rows: [
        '...ooooooo....', '..oaaaaaaao...', '.oaaaaaaaaao..',
        '.oacacacacao..', 'oaaacccccaao..', 'oaaacccccaaao.',
        'oaaacccccaaao.', '.oaaaaaaaao...', '..oabbbbao....',
        '..oabbbbaoo...', '..oo....ooo...',
      ],
    },
    {
      x: -45, palette: ['#82bbe2', '#517da7', '#d3ecff'], eyes: [[4, 5], [8, 5]],
      rows: [
        '.....o.......', '....obo......', '.....o.......',
        '..ooooooooo..', '.oaaaaaaaaao.', 'oaacccccccao.',
        'oaacccccccao.', 'oaaaaaaaaaao.', '.oabaaaabao..',
        '..obbbbboo...', '...ooo.ooo...',
      ],
    },
    {
      x: 255, palette: ['#ea9bbb', '#a86093', '#ffe2ef'], eyes: [[4, 5], [8, 5]],
      rows: [
        '..oo.....oo..', '.oaboo.ooabo.', '.oaaaaaaaaao.',
        'oaaaaaaaaaaao', 'oaacccccccaao', 'oaacccccccaao',
        'oaacccccccaao', '.oaaaaaaaaao.',
        '..oabbbbaoo..', '...oo..oo....',
      ],
    },
  ];
  const gatheredSlots = [12, 104, 199, 57, 152];

  let pointer = null;
  let activeField = null;
  let calledAt = null;
  let lastInput = -Infinity;
  let reaction = 1;
  let frame = 0;
  let lastPaint = -Infinity;
  let visible = !('IntersectionObserver' in window);

  function rect(color, x, y, w, h) {
    paint.fillStyle = color;
    paint.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function drawEye(x, y, target) {
    const dx = target ? target.x - x : 0;
    const dy = target ? target.y - y : 0;
    const distance = Math.max(19, Math.hypot(dx, dy));
    rect('#fff7e9', x - 2, y - 2, 6, 6);
    rect(outline, x + Math.round(dx / distance * 2), y + Math.round(dy / distance * 2), 2, 2);
  }

  function canvasPoint(clientX, clientY, bounds = canvas.getBoundingClientRect()) {
    return {
      x: (clientX - bounds.left) * canvas.width / bounds.width,
      y: (clientY - bounds.top) * canvas.height / bounds.height,
    };
  }

  function formTarget() {
    if (!activeField || calledAt === null) return pointer;
    const field = activeField.getBoundingClientRect();
    return canvasPoint(field.left + field.width / 2, field.top + field.height / 2);
  }

  function draw(now) {
    frame = 0;
    const resting = reducedMotion.matches;
    if (!resting && now - lastPaint < 32) {
      scheduleDraw();
      return;
    }
    lastPaint = now;
    paint.clearRect(0, 0, canvas.width, canvas.height);
    const gatheringTime = calledAt === null ? -1 : now - calledAt;
    const progress = Math.min(1, (now - lastInput) / 560);
    const gaze = formTarget();
    rect('#433e4d', 13, 82, 221, 1);
    for (const [i, mascot] of mascots.entries()) {
      if (i > 2 && gatheringTime < 0) continue;
      const arrivalDelay = i === 4 ? 420 : 240;
      const join = gatheringTime < 0 ? 0 : resting ? 1 : Math.max(0, Math.min(1, (gatheringTime - arrivalDelay) / 720));
      const easedJoin = join * join * (3 - 2 * join);
      const drift = resting ? 0 : Math.round(Math.sin(now / (550 + i * 95) + i * 2) * (4 + 7 * (1 - easedJoin)));
      const left = Math.round(mascot.x + (gatheredSlots[i] - mascot.x) * easedJoin + drift);
      const reacting = !resting && progress < 1 && i === reaction;
      const hop = reacting ? Math.round(9 * Math.sin(progress * Math.PI)) : 0;
      const step = resting ? 0 : Math.abs(Math.round(Math.sin(now / 135 + i * 1.2) * (join < 1 ? 3 : 1)));
      const top = 47 - hop - step;
      const [base, shade, light] = mascot.palette;
      const colors = { o: outline, a: base, b: shade, c: light };
      rect('#292632', left + 3, 84, 36, 2);
      for (const [y, row] of mascot.rows.entries()) {
        for (const [x, pixel] of [...row].entries()) {
          if (colors[pixel]) rect(colors[pixel], left + x * unit, top + y * unit, unit, unit);
        }
      }
      mascot.eyes.forEach(([x, y]) => drawEye(left + x * unit, top + y * unit, gaze));
      if (i === 1 && !resting && gatheringTime >= 0 && gatheringTime < 850) {
        const spread = Math.round(gatheringTime / 90);
        for (const side of [-1, 1]) {
          rect(light, left + 17 + side * (8 + spread), top - 12 - spread, 3, 3);
          rect(base, left + 17 + side * (12 + spread), top - 7, 2, 2);
        }
      } else if (reacting) {
        const sparkY = top - 8 - 8 * progress;
        rect(light, left + 16, sparkY, 7, 2);
        rect(light, left + 19, sparkY - 3, 2, 7);
      }
    }
    if (!resting && visible && !document.hidden) scheduleDraw();
  }

  function scheduleDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  addEventListener('pointermove', event => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || bounds.bottom < 0 || bounds.top > innerHeight) return;
    pointer = canvasPoint(event.clientX, event.clientY, bounds);
    scheduleDraw();
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => {
    pointer = null;
    scheduleDraw();
  });

  form.addEventListener('input', event => {
    activeField = event.target;
    lastInput = performance.now();
    if (calledAt === null) {
      calledAt = lastInput;
      reaction = 1;
    } else {
      reaction = Math.max(0, [...form.elements].indexOf(activeField)) % mascots.length;
    }
    scheduleDraw();
  });
  form.addEventListener('focusin', event => { activeField = event.target; scheduleDraw(); });
  form.addEventListener('focusout', event => {
    if (!form.contains(event.relatedTarget)) activeField = null;
    scheduleDraw();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) scheduleDraw();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', () => { if (visible && !document.hidden) scheduleDraw(); });

  reducedMotion.addEventListener('change', () => {
    pointer = null;
    lastInput = -Infinity;
    scheduleDraw();
  });
  draw(performance.now());
})();
