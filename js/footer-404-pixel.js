(() => {
  const canvas = document.getElementById('footer-404-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;   // 240
  const H = canvas.height;  // 160
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  const bgBuf = document.createElement('canvas');
  bgBuf.width = W;
  bgBuf.height = H;
  const bgCtx = bgBuf.getContext('2d');

  const charBuf = document.createElement('canvas');
  charBuf.width = W;
  charBuf.height = H;
  const charCtx = charBuf.getContext('2d');

  function buildBackdrop() {
    const img = bgCtx.createImageData(W, H);
    const data = img.data;
    const bayer4 = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const gx = (x - 160) / 118;
        const gy = (y - 54) / 86;
        const glow1 = Math.max(0, 1 - Math.sqrt(gx * gx + gy * gy));

        const cx = (x - 95) / 110;
        const cy = (y - 92) / 82;
        const glow2 = Math.max(0, 1 - Math.sqrt(cx * cx + cy * cy)) * 0.45;

        const vx = (x - W * 0.5) / (W * 0.51);
        const vy = (y - H * 0.5) / (H * 0.51);
        const vig = Math.max(0, 1 - Math.pow(Math.sqrt(vx * vx + vy * vy), 2.5));

        const g = Math.pow(Math.max(glow1, glow2), 1.38) * vig;
        const dither = (bayer4[y & 3][x & 3] / 16 - 0.5) * 0.028;
        const L = Math.max(0, Math.min(1, g + dither));

        const idx = (y * W + x) * 4;
        data[idx] = Math.min(255, Math.round(7 + L * 246));
        data[idx + 1] = Math.min(255, Math.round(7 + Math.pow(L, 1.42) * 134));
        data[idx + 2] = Math.min(255, Math.round(7 + Math.pow(L, 2.35) * 34));
        data[idx + 3] = 255;
      }
    }
    bgCtx.putImageData(img, 0, 0);
  }
  buildBackdrop();

  function setPx(grid, x, y, val) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < W && iy < H) grid[iy * W + ix] = val;
  }

  // Exact integer scanline polygon fill (zero fuzzy anti-aliasing)
  function fillPoly(grid, pts, val, dy = 0) {
    let minY = H, maxY = -1;
    const shifted = pts.map(([x, y]) => {
      const sy = y + dy;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
      return [x, sy];
    });
    minY = Math.max(0, Math.floor(minY));
    maxY = Math.min(H - 1, Math.ceil(maxY));
    const n = shifted.length;
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < n; i++) {
        const [x0, y0] = shifted[i];
        const [x1, y1] = shifted[(i + 1) % n];
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
          xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length - 1; k += 2) {
        const xStart = Math.max(0, Math.round(xs[k]));
        const xEnd = Math.min(W - 1, Math.round(xs[k + 1]));
        for (let x = xStart; x <= xEnd; x++) grid[y * W + x] = val;
      }
    }
  }

  function drawLine(grid, x0, y0, x1, y1, val, dy = 0, radius = 0) {
    const sy0 = y0 + dy;
    const sy1 = y1 + dy;
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, sy1 - sy0) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = sy0 + (sy1 - sy0) * t;
      if (radius <= 0) {
        setPx(grid, cx, cy, val);
      } else {
        const r = Math.ceil(radius);
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= radius * radius) setPx(grid, cx + ox, cy + oy, val);
          }
        }
      }
    }
  }

  const PALETTE = {
    1: [18, 9, 7],       // Ink outline
    2: [48, 34, 28],     // Hoodie shadow
    3: [94, 68, 48],     // Hoodie mid
    4: [176, 114, 62],   // Hoodie lit
    5: [246, 166, 86],   // Warm orange rim highlight
    6: [148, 76, 38],    // Skin shadow
    7: [216, 134, 72],   // Skin mid
    8: [255, 198, 128],  // Skin lit
    9: [255, 248, 234],  // Eye white
    10: [20, 11, 9],     // Hair / pupil / detail ink
    11: [42, 26, 24],    // Beanie dark
    12: [76, 46, 38],    // Beanie mid
    13: [164, 92, 46],   // Beanie lit brim
    14: [28, 18, 16],    // Pant shadow
    15: [54, 36, 28],    // Pant mid
    16: [114, 72, 42],   // Pant lit
    17: [24, 15, 13],    // Sneaker dark upper
    18: [66, 42, 30],    // Sneaker mid accent
    19: [214, 146, 82],  // Sneaker sole lit
    20: [120, 68, 32],   // Sneaker sole shade
    21: [255, 224, 154], // Wallet chain highlight
  };

  function drawFallingCharacter(phase) {
    const grid = new Uint8Array(W * H);
    const bob = Math.round(Math.sin(phase) * 2);
    const armShift = Math.round(Math.sin(phase * 1.4) * 1);

    // 1. Trailing left leg + side-profile sneaker
    fillPoly(grid, [[82,102],[92,100],[105,118],[110,136],[100,138],[94,122],[80,108]], 14, bob);
    fillPoly(grid, [[88,103],[92,102],[103,118],[107,134],[103,134],[97,118]], 15, bob);
    fillPoly(grid, [[100,136],[110,135],[120,141],[120,145],[104,143],[98,139]], 17, bob);
    fillPoly(grid, [[100,139],[119,142],[119,145],[103,143]], 20, bob);
    fillPoly(grid, [[106,136],[114,138],[114,140],[106,138]], 18, bob);

    // 2. Trailing right arm + compact natural hand
    fillPoly(grid, [[62,90],[54,84],[38,94],[29,99],[32,104],[44,100],[58,95]], 2, bob - armShift);
    fillPoly(grid, [[56,86],[40,95],[31,100],[33,102],[43,98],[58,91]], 3, bob - armShift);
    fillPoly(grid, [[55,86],[40,95],[32,99],[33,100],[41,96]], 4, bob - armShift);
    // Compact splayed streetwear hand
    fillPoly(grid, [[29,98],[33,103],[27,108],[20,106],[21,101]], 7, bob - armShift);
    fillPoly(grid, [[22,101],[27,102],[28,105],[21,105]], 8, bob - armShift);
    drawLine(grid, 21, 101, 18, 100, 7, bob - armShift, 0.9);
    drawLine(grid, 20, 103, 17, 103, 7, bob - armShift, 0.9);
    drawLine(grid, 21, 105, 18, 107, 7, bob - armShift, 0.9);
    drawLine(grid, 24, 106, 22, 109, 7, bob - armShift, 0.9);

    // 3. Draped hood behind shoulders & hoodie torso + creases
    fillPoly(grid, [[60,72],[51,74],[48,82],[54,87],[64,85]], 2, bob);
    fillPoly(grid, [[55,75],[51,80],[55,84],[60,82]], 3, bob);
    fillPoly(grid, [[60,79],[73,77],[88,92],[84,106],[74,109],[60,101],[55,91]], 3, bob);
    fillPoly(grid, [[64,79],[73,78],[86,91],[81,95],[68,85]], 4, bob);
    fillPoly(grid, [[67,79],[73,79],[85,90],[83,91],[71,81]], 5, bob);
    drawLine(grid, 61, 89, 72, 96, 2, bob);
    drawLine(grid, 72, 96, 78, 105, 2, bob);
    drawLine(grid, 64, 95, 71, 99, 2, bob);

    // 4. Reaching left arm + chunky expressive reaching hand
    fillPoly(grid, [[71,84],[75,80],[90,68],[101,54],[105,58],[94,73],[78,88]], 3, bob + armShift);
    fillPoly(grid, [[73,82],[89,69],[100,55],[102,57],[91,70],[76,84]], 4, bob + armShift);
    drawLine(grid, 76, 80, 89, 69, 5, bob + armShift);
    drawLine(grid, 89, 69, 100, 56, 5, bob + armShift);
    fillPoly(grid, [[100,54],[105,58],[110,53],[109,48],[104,48]], 7, bob + armShift);
    fillPoly(grid, [[103,48],[108,48],[109,52],[104,53]], 8, bob + armShift);
    drawLine(grid, 104, 49, 103, 45, 8, bob + armShift, 0.8);
    drawLine(grid, 106, 48, 106, 44, 8, bob + armShift, 0.8);
    drawLine(grid, 108, 49, 109, 44, 8, bob + armShift, 0.8);
    drawLine(grid, 109, 51, 112, 47, 8, bob + armShift, 0.8);

    // 5. Foreshortened baggy front pant leg + tilted 3/4 streetwear sneaker
    fillPoly(grid, [[77,94],[88,92],[108,87],[124,91],[122,107],[106,102],[85,107],[75,102]], 15, bob);
    fillPoly(grid, [[80,94],[107,88],[122,92],[120,95],[107,92],[83,97]], 16, bob);
    fillPoly(grid, [[87,100],[105,94],[116,97],[105,98],[89,104]], 14, bob);
    drawLine(grid, 121, 91, 120, 106, 1, bob);

    // Sneaker upper + curved sole tilted cleanly in perspective
    fillPoly(grid, [[121,90],[131,89],[138,96],[137,109],[128,113],[120,109],[119,99]], 17, bob);
    fillPoly(grid, [[124,92],[133,93],[136,99],[134,108],[127,111],[122,106],[122,98]], 20, bob);
    fillPoly(grid, [[125,94],[132,95],[134,99],[132,106],[127,108],[124,104],[124,99]], 19, bob);
    // Waffle/herringbone sneaker tread grooves
    drawLine(grid, 125, 97, 130, 96, 17, bob);
    drawLine(grid, 125, 100, 132, 101, 17, bob);
    drawLine(grid, 126, 103, 131, 103, 17, bob);
    drawLine(grid, 125, 105, 130, 106, 17, bob);

    // 6. Head + Neck + Clear Expressive Face + Horned Knit Beanie
    fillPoly(grid, [[65,73],[71,72],[73,80],[67,81]], 6, bob);
    fillPoly(grid, [[62,64],[71,61],[76,65],[78,70],[76,72],[75,76],[71,77],[64,75],[61,70]], 7, bob);
    fillPoly(grid, [[68,62],[74,64],[77,69],[74,74],[70,74],[69,67]], 8, bob);
    fillPoly(grid, [[60,64],[65,64],[66,73],[63,76],[59,72],[59,67]], 10, bob);
    fillPoly(grid, [[63,69],[65,69],[65,72],[63,72]], 7, bob);

    // Clear anime eyes looking up-right toward 404
    fillPoly(grid, [[67,65],[71,65],[71,68],[67,68]], 9, bob);
    fillPoly(grid, [[72,64],[75,64],[75,67],[72,67]], 9, bob);
    setPx(grid, 70, 66 + bob, 10);
    setPx(grid, 70, 67 + bob, 10);
    setPx(grid, 74, 65 + bob, 10);
    setPx(grid, 74, 66 + bob, 10);
    drawLine(grid, 67, 64, 70, 63, 10, bob);
    drawLine(grid, 72, 63, 74, 63, 10, bob);
    setPx(grid, 73, 72 + bob, 10);
    setPx(grid, 74, 72 + bob, 10);
    setPx(grid, 73, 73 + bob, 10);

    // Horned Knit Beanie cleanly angled above eyes
    fillPoly(grid, [[58,63],[61,55],[69,53],[75,57],[76,62],[66,63]], 12, bob);
    fillPoly(grid, [[60,60],[69,58],[76,60],[76,63],[67,63],[59,64]], 13, bob);
    drawLine(grid, 61, 55, 69, 53, 5, bob);
    drawLine(grid, 69, 53, 75, 57, 5, bob);
    fillPoly(grid, [[61,56],[59,50],[63,52],[64,55]], 12, bob);
    fillPoly(grid, [[71,55],[72,49],[75,51],[74,56]], 13, bob);

    // 7. Swinging pixel hip chain
    const swing = Math.round(Math.sin(phase * 1.2) * 1);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const cx = 72 + t * 9;
      const cy = 99 + bob + Math.sin(t * Math.PI) * 6 + swing * t;
      setPx(grid, cx, cy, 21);
    }

    // Crisp 1px dark outer silhouette outline pass
    const out = new Uint8Array(grid);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x;
        if (grid[idx] === 0 && (grid[idx - 1] || grid[idx + 1] || grid[idx - W] || grid[idx + W])) {
          out[idx] = 1;
        }
      }
    }

    const img = charCtx.createImageData(W, H);
    const data = img.data;
    for (let i = 0; i < out.length; i++) {
      const code = out[i];
      if (!code) continue;
      const [r, g, b] = PALETTE[code];
      const p = i * 4;
      data[p] = r;
      data[p + 1] = g;
      data[p + 2] = b;
      data[p + 3] = 255;
    }
    charCtx.putImageData(img, 0, 0);
  }

  const SMALL_FONT = {
    n: ['11110', '10001', '10001', '10001', '10001', '10001'],
    o: ['01110', '10001', '10001', '10001', '10001', '01110'],
    t: ['01000', '11110', '01000', '01000', '01001', '00110'],
    f: ['00111', '01000', '11110', '01000', '01000', '01000'],
    u: ['10001', '10001', '10001', '10001', '10001', '01111'],
    d: ['00001', '00001', '01111', '10001', '10001', '01111'],
    ' ': ['000', '000', '000', '000', '000', '000'],
  };

  const BIG_404 = {
    '4': [
      '000001110',
      '000011110',
      '000110110',
      '001100110',
      '011000110',
      '110000110',
      '111111111',
      '000000110',
      '000000110',
      '000000110',
      '000000110',
    ],
    '0': [
      '001111100',
      '011111110',
      '111000111',
      '111000111',
      '111010111',
      '111010111',
      '111000111',
      '111000111',
      '111000111',
      '011111110',
      '001111100',
    ],
  };

  const GLITCH_COLORS = ['#6cf3e6', '#ff6472', '#ffe082', '#95f59d', '#ffb154'];
  const GLITCH_SPOTS = [
    [114, 22, 0], [138, 30, 1], [170, 18, 2], [204, 30, 3],
    [138, 46, 0], [176, 52, 4], [210, 40, 3], [216, 66, 1],
  ];

  function drawNotFoundText(phase) {
    let cx = 114;
    const scaleSmall = 2;
    for (const ch of 'not found') {
      const glyph = SMALL_FONT[ch];
      if (!glyph) continue;
      for (let gy = 0; gy < glyph.length; gy++) {
        for (let gx = 0; gx < glyph[gy].length; gx++) {
          if (glyph[gy][gx] !== '1') continue;
          const px = cx + gx * scaleSmall;
          const py = 22 + gy * scaleSmall;
          ctx.fillStyle = '#c25410';
          ctx.fillRect(px + 1, py + 1, scaleSmall, scaleSmall);
          ctx.fillStyle = gy < 2 ? '#fff9e0' : '#ffdf8c';
          ctx.fillRect(px, py, scaleSmall, scaleSmall);
        }
      }
      cx += glyph[0].length * scaleSmall + (ch === ' ' ? 2 : 3);
    }

    let bx = 116;
    const sb = 3;
    for (const digit of '404') {
      const glyph = BIG_404[digit];
      for (let gy = 0; gy < glyph.length; gy++) {
        for (let gx = 0; gx < glyph[gy].length; gx++) {
          if (glyph[gy][gx] !== '1') continue;
          const px = bx + gx * sb;
          const py = 40 + gy * sb;
          ctx.fillStyle = '#ba4d0c';
          ctx.fillRect(px + 2, py + 2, sb, sb);
          ctx.fillStyle = gy < 3 ? '#fffbeb' : '#ffe59c';
          ctx.fillRect(px, py, sb, sb);
        }
      }
      bx += glyph[0].length * sb + 5;
    }

    GLITCH_SPOTS.forEach(([sx, sy, ci], idx) => {
      const blink = Math.floor(phase * 2.2 + idx * 1.3) % 5 === 0;
      const dy = Math.round(Math.sin(phase * 1.4 + idx) * 1);
      ctx.fillStyle = GLITCH_COLORS[(ci + (blink ? 1 : 0)) % GLITCH_COLORS.length];
      ctx.fillRect(sx, sy + dy, 2, 2);
    });
  }

  function render(now) {
    const phase = motion?.matches ? 0 : now / 520;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bgBuf, 0, 0);
    drawNotFoundText(phase);
    drawFallingCharacter(phase);
    ctx.drawImage(charBuf, 0, 0);
  }

  let raf = 0;
  let visible = true;
  let lastDraw = 0;

  function loop(now) {
    raf = 0;
    if (!visible || document.hidden || motion?.matches) return;
    if (now - lastDraw >= 85) {
      render(now);
      lastDraw = now;
    }
    raf = requestAnimationFrame(loop);
  }

  function wake() {
    render(performance.now());
    if (!raf && visible && !document.hidden && !motion?.matches) {
      raf = requestAnimationFrame(loop);
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else { cancelAnimationFrame(raf); raf = 0; }
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', wake);
  motion?.addEventListener('change', wake);
  wake();
})();
