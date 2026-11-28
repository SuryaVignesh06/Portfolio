(() => {
  const root = document.documentElement;
  const running = 'hero-entry-running';
  if (!root.classList.contains(running)) return;

  const canvas = document.getElementById('hero-entry');
  const paint = canvas.getContext('2d');
  const mask = document.createElement('canvas');
  const maskPaint = mask.getContext('2d');
  if (!paint || !maskPaint || scrollY > 8) {
    root.classList.remove(running);
    return;
  }

  const portrait = document.querySelector('.hero-portrait');
  const heroBackground = getComputedStyle(document.querySelector('.hero-cover')).backgroundColor;
  const charcoal = (heroBackground.match(/\d+(?:\.\d+)?/g) || [25, 25, 25]).slice(0, 3).map(Number);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const flightDuration = 1680;
  const fadeDuration = 290;
  const exhaust = ['#d1d1d1', '#7a7a7a', heroBackground];
  const ink = { o: '#353535', s: '#828282', w: '#f5f5f5', b: '#b3b3b3', h: '#cccccc' };
  const jet = [
    '.......oo............',
    '......osho...........',
    '..oo..oshwo..........',
    '.osho.oshhwo..ooo....',
    '.ohhwooshhhwoobboo...',
    'oosshhhhhwwwwwhhwwoo.',
    'osshhhwwwwwwwwwwwwwwo',
    'oossshhhhhhhhhhwoo...',
    '.ohhwooshhhwoo.......',
    '.osho.oshhwo.........',
    '..oo..oshwo..........',
    '......osho...........',
    '.......oo............',
  ];
  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };

  let width;
  let height;
  let cellSize;
  let pixels;
  let arrivals;
  let stars;
  let duration;
  let path;
  let request;
  let start;
  let portraitReady = !portrait;

  if (portrait) portrait.decode().catch(() => {}).finally(() => { portraitReady = true; });

  function finish() {
    cancelAnimationFrame(request);
    listeners.abort();
    root.classList.remove(running);
    canvas.remove();
  }

  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    cellSize = Math.max(2, Math.ceil(Math.sqrt(width * height / 150000)));
    const density = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    paint.setTransform(density, 0, 0, density, 0, 0);
    mask.width = Math.ceil(width / cellSize);
    mask.height = Math.ceil(height / cellSize);
    pixels = maskPaint.createImageData(mask.width, mask.height);
    arrivals = new Float32Array(mask.width * mask.height);
    stars = new Uint8Array(arrivals.length);
    const x = -.12 * width;
    const y = .98 * height;
    const dx = 1.24 * width;
    const dy = -.92 * height;
    const length = Math.hypot(dx, dy);
    path = { x, y, dx, dy, angle: Math.atan2(dy, dx) };
    duration = flightDuration;

    for (let row = 0; row < mask.height; row++) {
      for (let col = 0; col < mask.width; col++) {
        const i = row * mask.width + col;
        const noise = ((Math.imul(col + 1, 73856093) ^ Math.imul(row + 1, 19349663)) >>> 0) % 997 / 997;
        const px = (col + .5) * cellSize - x;
        const py = (row + .5) * cellSize - y;
        const along = clamp((px * dx + py * dy) / (length * length));
        const across = Math.abs(px * dy - py * dx) / length;
        const trailDelay = 780 * (across / Math.min(width, height)) ** .83;
        const time = along * flightDuration + trailDelay + noise * 80;
        arrivals[i] = time;
        stars[i] = noise < .003 ? 108 + (row * 41 + col * 13) % 138 : 0;
        duration = Math.max(duration, time + fadeDuration);
      }
    }
  }

  function drawTrail(elapsed) {
    const starlight = smooth((elapsed - 130) / 360);
    const [red, green, blue] = charcoal;
    for (let i = 0; i < arrivals.length; i++) {
      const age = elapsed - arrivals[i];
      const offset = i * 4;
      if (age < 0) {
        const star = stars[i] * starlight;
        pixels.data[offset] = star;
        pixels.data[offset + 1] = star;
        pixels.data[offset + 2] = star;
        pixels.data[offset + 3] = 255;
      } else {
        pixels.data[offset] = red;
        pixels.data[offset + 1] = green;
        pixels.data[offset + 2] = blue;
        pixels.data[offset + 3] = 255 * (1 - smooth((age - 76) / (fadeDuration - 76)));
      }
    }
    maskPaint.putImageData(pixels, 0, 0);
    paint.clearRect(0, 0, width, height);
    paint.imageSmoothingEnabled = false;
    paint.drawImage(mask, 0, 0, mask.width * cellSize, mask.height * cellSize);
  }

  function drawJet(elapsed) {
    if (elapsed >= flightDuration) return;
    const t = elapsed / flightDuration;
    const unit = Math.max(3, Math.min(6, Math.round(Math.min(width, height) / 120)));
    const noseX = path.x + path.dx * t;
    const noseY = path.y + path.dy * t;
    paint.save();
    paint.translate(Math.round(noseX), Math.round(noseY));
    paint.rotate(path.angle);

    const rhythm = Math.floor(elapsed / 37) % 4;
    for (let i = 0; i < 11; i++) {
      paint.globalAlpha = 1 - i / 12;
      paint.fillStyle = exhaust[Math.min(2, Math.floor((i + rhythm) / 4))];
      const spread = (i * 7 % 9 - 4) * .55;
      paint.fillRect((-20 - i * 1.23) * unit, spread * unit, (3 - i / 5) * unit, unit);
    }
    paint.globalAlpha = 1;
    for (const [row, line] of jet.entries()) {
      for (const [col, pixel] of [...line].entries()) {
        if (!ink[pixel]) continue;
        paint.fillStyle = ink[pixel];
        paint.fillRect((col - 20) * unit, (row - 6) * unit, unit, unit);
      }
    }
    paint.restore();
  }

  function frame(now) {
    start ??= now;
    const elapsed = now - start;
    if (!width || !height) {
      finish();
      return;
    }
    if (elapsed >= duration) {
      finish();
      return;
    }

    drawTrail(elapsed);
    drawJet(elapsed);
    request = requestAnimationFrame(frame);
  }

  const options = { signal: listeners.signal };
  addEventListener('resize', measure, options);
  addEventListener('pointerdown', finish, options);
  addEventListener('keydown', finish, options);
  addEventListener('scroll', () => { if (scrollY > 8) finish(); }, { ...options, passive: true });
  addEventListener('hashchange', finish, options);
  motion.addEventListener('change', finish, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); }, options);
  if (document.hidden) {
    finish();
    return;
  }
  measure();
  paint.fillStyle = '#000';
  paint.fillRect(0, 0, width, height);
  canvas.dataset.painted = '';

  const waitStart = performance.now();
  function startWhenReady(now) {
    if (portraitReady || now - waitStart >= 650) frame(now);
    else request = requestAnimationFrame(startWhenReady);
  }
  request = requestAnimationFrame(startWhenReady);
})();
