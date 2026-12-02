(() => {
  const footers = [...document.querySelectorAll('.showcase-footer')];
  if (!footers.length) return;

  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  // 8x8 Bayer ordered dithering matrix
  const BAYER8 = [
     0, 32,  8, 40,  2, 34, 10, 42,
    48, 16, 56, 24, 50, 18, 58, 26,
    12, 44,  4, 36, 14, 46,  6, 38,
    60, 28, 52, 20, 62, 30, 54, 22,
     3, 35, 11, 43,  1, 33,  9, 41,
    51, 19, 59, 27, 49, 17, 57, 25,
    15, 47,  7, 39, 13, 45,  5, 37,
    63, 31, 55, 23, 61, 29, 53, 21,
  ];

  const bayer = (x, y) => (BAYER8[((y & 7) << 3) | (x & 7)] + 0.5) / 64;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function hash2(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function valueNoise2(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }

  function fbm(x, y, octaves = 3) {
    let v = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      v += valueNoise2(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return v / norm;
  }

  function mixRgb(c1, c2, t) {
    return [
      c1[0] + (c2[0] - c1[0]) * t,
      c1[1] + (c2[1] - c1[1]) * t,
      c1[2] + (c2[2] - c1[2]) * t,
    ];
  }

  function ditherQuantize(val, x, y, step = 4) {
    const d = (bayer(x, y) - 0.5) * step;
    return clamp(Math.round((val + d) / step) * step, 0, 255);
  }

  function createFooterScene(footer) {
    let canvas = footer.querySelector('.footer-scene-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'footer-scene-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      footer.prepend(canvas);
    }
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let baseH = 0;
    let skyTopPad = 0;
    let frameImg = null;
    let frameData = null;

    // Cached static buffers
    let skyBuf = null;
    let terrainBuf = null;
    let terrainAlpha = null;
    let trunkBuf = null;
    let trunkAlpha = null;
    let canopyPixels = []; // [{ x, y, r, g, b, swayWeight, phase }]

    // Geometry curves
    let horizonY = 0;
    let shoreArr = null;
    let mainHillArr = null;
    let distHillArr = null;
    let treeX = 0;
    let treeBaseY = 0;
    let treeScale = 1;
    let crownCy = 0;
    let swingAnchorX = 0;
    let swingAnchorY = 0;
    let swingRopeLen = 0;
    let grassBlades = [];
    let shorelineReeds = [];
    let flowers = [];

    // Clouds & horizon cumulus bank
    let clouds = [];
    let wisps = [];
    let horizonCloudTile = null;
    let horizonTileW = 0;
    let horizonTileH = 0;

    // Animated actors
    let birds = [];
    let fallingLeaves = [];
    let boat = null;
    let fishActors = [];
    let ripples = [];
    let droplets = [];
    let splashes = [];
    let boatRippleTimer = 0;

    function setPx(buf, x, y, r, g, b, a = 255) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix < 0 || iy < 0 || ix >= W || iy >= H || a <= 0) return;
      const idx = (iy * W + ix) * 4;
      if (a >= 254) {
        buf[idx] = r;
        buf[idx + 1] = g;
        buf[idx + 2] = b;
        buf[idx + 3] = 255;
      } else {
        const srcA = a / 255;
        const dstA = buf[idx + 3] / 255;
        const outA = srcA + dstA * (1 - srcA);
        if (outA > 0) {
          buf[idx] = Math.round((r * srcA + buf[idx] * dstA * (1 - srcA)) / outA);
          buf[idx + 1] = Math.round((g * srcA + buf[idx + 1] * dstA * (1 - srcA)) / outA);
          buf[idx + 2] = Math.round((b * srcA + buf[idx + 2] * dstA * (1 - srcA)) / outA);
          buf[idx + 3] = Math.round(outA * 255);
        }
      }
    }

    function blendPx(buf, x, y, r, g, b, a) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix < 0 || iy < 0 || ix >= W || iy >= H || a <= 0) return;
      const idx = (iy * W + ix) * 4;
      if (a >= 254) {
        buf[idx] = r;
        buf[idx + 1] = g;
        buf[idx + 2] = b;
        buf[idx + 3] = 255;
      } else {
        const srcA = a / 255;
        const dstA = buf[idx + 3] / 255;
        const outA = srcA + dstA * (1 - srcA);
        if (outA > 0) {
          buf[idx] = Math.round((r * srcA + buf[idx] * dstA * (1 - srcA)) / outA);
          buf[idx + 1] = Math.round((g * srcA + buf[idx + 1] * dstA * (1 - srcA)) / outA);
          buf[idx + 2] = Math.round((b * srcA + buf[idx + 2] * dstA * (1 - srcA)) / outA);
          buf[idx + 3] = Math.round(outA * 255);
        }
      }
    }

    function drawPixelLine(buf, x0, y0, x1, y1, r, g, b, a = 255) {
      let ix0 = Math.round(x0);
      let iy0 = Math.round(y0);
      const ix1 = Math.round(x1);
      const iy1 = Math.round(y1);
      const dx = Math.abs(ix1 - ix0);
      const dy = Math.abs(iy1 - iy0);
      const sx = ix0 < ix1 ? 1 : -1;
      const sy = iy0 < iy1 ? 1 : -1;
      let err = dx - dy;
      while (true) {
        setPx(buf, ix0, iy0, r, g, b, a);
        if (ix0 === ix1 && iy0 === iy1) break;
        const e2 = err << 1;
        if (e2 > -dy) { err -= dy; ix0 += sx; }
        if (e2 < dx) { err += dx; iy0 += sy; }
      }
    }

    function drawFilledEllipse(buf, cx, cy, rx, ry, r, g, b, a = 255) {
      const x0 = Math.floor(cx - rx);
      const x1 = Math.ceil(cx + rx);
      const y0 = Math.floor(cy - ry);
      const y1 = Math.ceil(cy + ry);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;
          if (dx * dx + dy * dy <= 1.0) {
            blendPx(buf, x, y, r, g, b, a);
          }
        }
      }
    }

    function drawThickSeg(buf, x0, y0, x1, y1, radius, r, g, b, a = 255) {
      const steps = Math.max(3, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.2));
      const ri = Math.ceil(radius);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = lerp(x0, x1, t);
        const cy = lerp(y0, y1, t);
        for (let oy = -ri; oy <= ri; oy++) {
          for (let ox = -ri; ox <= ri; ox++) {
            if (ox * ox + oy * oy <= radius * radius + 0.15) {
              blendPx(buf, cx + ox, cy + oy, r, g, b, a);
            }
          }
        }
      }
    }

    function buildCloudSprite(w, h, puffs, seed) {
      const buf = new Uint8ClampedArray(w * h * 4);
      const alpha = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let density = 0;
          let shadeAccum = 0;
          let shadeWeight = 0;
          for (let p = 0; p < puffs.length; p++) {
            const pf = puffs[p];
            const dx = (x - pf.cx) / pf.rx;
            const dy = (y - pf.cy) / pf.ry;
            const d2 = dx * dx + dy * dy;
            if (d2 < 1.42) {
              const wVal = Math.max(0, 1 - d2);
              density = Math.max(density, wVal);
              const light = clamp(0.57 - dx * 0.44 - dy * 0.58, 0, 1);
              shadeAccum += light * wVal;
              shadeWeight += wVal;
            }
          }
          const n = fbm(x * 0.11 + seed * 17.3, y * 0.14 + seed * 9.1, 4);
          const edge = density + (n - 0.5) * 0.36;
          const threshold = 0.23 + bayer(x, y) * 0.18;
          if (edge > threshold) {
            const light = shadeWeight > 0 ? shadeAccum / shadeWeight : 0.5;
            const bottomFade = smoothstep(h - 1, h * 0.56, y);
            const lit = clamp(light * 0.85 + bottomFade * 0.24 + (n - 0.5) * 0.14, 0, 1);
            let col;
            if (lit > 0.78) col = [254, 255, 253];
            else if (lit > 0.60) col = [240, 252, 248];
            else if (lit > 0.42) col = [212, 240, 235];
            else if (lit > 0.26) col = [168, 214, 210];
            else col = [126, 182, 180];
            const a = clamp(Math.round(smoothstep(threshold, threshold + 0.16, edge) * 244), 0, 255);
            const idx = (y * w + x) * 4;
            buf[idx] = ditherQuantize(col[0], x, y, 4);
            buf[idx + 1] = ditherQuantize(col[1], x, y, 4);
            buf[idx + 2] = ditherQuantize(col[2], x, y, 4);
            buf[idx + 3] = a;
            alpha[y * w + x] = a;
          }
        }
      }
      return { w, h, buf, alpha };
    }

    function buildHorizonCloudTile() {
      horizonTileW = Math.max(400, W);
      horizonTileH = Math.max(32, Math.round(baseH * 0.16));
      horizonCloudTile = new Uint8ClampedArray(horizonTileW * horizonTileH * 4);
      for (let y = 0; y < horizonTileH; y++) {
        const ny = y / horizonTileH;
        for (let x = 0; x < horizonTileW; x++) {
          const ang = (x / horizonTileW) * Math.PI * 2;
          const nx1 = Math.cos(ang) * 2.6 + 4.1;
          const nz1 = Math.sin(ang) * 2.6 + 7.3;
          const puff = fbm(nx1 + nz1 * 0.4, ny * 2.3 + 1.2, 4);
          const puff2 = fbm(nx1 * 2.2 - 3.0, ny * 4.0 + 5.1, 3);
          const crest = 0.22 + puff * 0.56 + puff2 * 0.18;
          const heightMask = smoothstep(crest - 0.11, crest + 0.14, ny);
          const baseFade = smoothstep(1.0, 0.65, ny);
          const dens = heightMask * (0.46 + 0.54 * baseFade);
          if (dens > bayer(x, y) * 0.42 + 0.08) {
            const topLight = clamp(1 - (ny - (1 - crest)) * 1.5, 0, 1);
            const col = topLight > 0.54
              ? [249, 255, 252]
              : topLight > 0.28
                ? [218, 245, 239]
                : [176, 224, 217];
            const idx = (y * horizonTileW + x) * 4;
            horizonCloudTile[idx] = ditherQuantize(col[0], x, y, 4);
            horizonCloudTile[idx + 1] = ditherQuantize(col[1], x, y, 4);
            horizonCloudTile[idx + 2] = ditherQuantize(col[2], x, y, 4);
            horizonCloudTile[idx + 3] = clamp(Math.round(dens * 230), 0, 238);
          }
        }
      }
    }

    function buildGeometryAndStaticLayers() {
      const rect = footer.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const cssW = Math.max(320, rect.width || window.innerWidth);
      const cssH = Math.max(360, rect.height || 580);
      const extCssH = Math.max(0, (canvasRect.height || cssH) - cssH);

      // High-density crisp pixels balanced for smooth 30fps on desktop and mobile
      const isMobile = cssW < 700;
      baseH = clamp(Math.round(cssH / (isMobile ? 2.3 : 1.92)), 210, 290);
      skyTopPad = Math.round(baseH * (extCssH / cssH));
      H = baseH + skyTopPad;
      W = clamp(Math.round(baseH * (cssW / cssH)), 220, isMobile ? 310 : 560);

      canvas.width = W;
      canvas.height = H;
      frameImg = ctx.createImageData(W, H);
      frameData = frameImg.data;

      // Zoomed-in composition framing the grassy knoll, lush tree + swing, river, and rising sky/clouds above
      horizonY = skyTopPad + Math.round(baseH * 0.42);
      treeX = Math.round(W * 0.645);

      distHillArr = new Float32Array(W);
      mainHillArr = new Float32Array(W);
      shoreArr = new Float32Array(W);

      for (let x = 0; x < W; x++) {
        const u = x / W;
        distHillArr[x] = horizonY + Math.sin(u * 4.5 + 0.4) * (baseH * 0.022) + (u < 0.45 ? -baseH * 0.012 : baseH * 0.008);

        // Closer zoomed grassy knoll crest for the tree & swing
        const knoll = Math.exp(-Math.pow((u - 0.645) / 0.165, 2)) * (baseH * 0.105);
        const rightSlope = smoothstep(0.62, 1.0, u) * (baseH * 0.052);
        const leftMeadow = Math.sin(u * 6.0) * (baseH * 0.012);
        mainHillArr[x] = skyTopPad + baseH * 0.458 - knoll - rightSlope + leftMeadow;

        // Curved river/lake bank sitting cleanly above bottom links
        const shoreWave = Math.sin(u * 4.8 - 0.35) * (baseH * 0.018) + Math.cos(u * 10.6) * (baseH * 0.006);
        const cove = Math.exp(-Math.pow((u - 0.45) / 0.34, 2)) * (baseH * 0.036);
        shoreArr[x] = skyTopPad + baseH * 0.568 - cove + shoreWave;
        if (shoreArr[x] < mainHillArr[x] + baseH * 0.054) {
          shoreArr[x] = mainHillArr[x] + baseH * 0.054;
        }
      }

      treeBaseY = Math.round(mainHillArr[treeX]) + 3;

      // 1. Pre-dithered Sky Gradient fading smoothly into transparency above the footer seam
      skyBuf = new Uint8ClampedArray(W * H * 4);
      const sunX = W * 0.24;
      const sunY = skyTopPad + baseH * 0.12;
      const cTopLeft = [34, 134, 132];
      const cTopRight = [68, 168, 160];
      const cMid = [82, 190, 178];
      const cHorizon = [178, 240, 226];
      const cWarm = [224, 253, 242];

      for (let y = 0; y < H; y++) {
        const vSky = clamp((y - skyTopPad * 0.35) / Math.max(1, horizonY - skyTopPad * 0.35), 0, 1);
        for (let x = 0; x < W; x++) {
          const u = x / W;
          const topCol = mixRgb(cTopLeft, cTopRight, u);
          let col;
          if (vSky < 0.52) {
            col = mixRgb(topCol, cMid, Math.pow(vSky / 0.52, 1.08));
          } else {
            col = mixRgb(cMid, cHorizon, Math.pow((vSky - 0.52) / 0.48, 0.92));
          }
          const sd = Math.hypot((x - sunX) / (W * 0.48), (y - sunY) / (baseH * 0.42));
          const sunGlow = Math.max(0, 1 - sd);
          col = mixRgb(col, cWarm, Math.pow(sunGlow, 2.0) * 0.25);

          let skyAlpha = 255;
          if (skyTopPad > 0 && y < skyTopPad) {
            const wave = fbm(u * 3.8 + 1.1, y * 0.03 + 0.5, 3);
            const startY = skyTopPad * (0.04 + wave * 0.22);
            const endY = skyTopPad;
            const tAlpha = smoothstep(startY, endY, y);
            const ditherFade = tAlpha - (bayer(x, y) - 0.5) * 0.08;
            skyAlpha = clamp(Math.round(ditherFade * 255), 0, 255);
          }

          const idx = (y * W + x) * 4;
          skyBuf[idx] = ditherQuantize(col[0], x, y, 4);
          skyBuf[idx + 1] = ditherQuantize(col[1], x, y, 4);
          skyBuf[idx + 2] = ditherQuantize(col[2], x, y, 4);
          skyBuf[idx + 3] = skyAlpha;
        }
      }

      // 2. Multi-Layer Volumetric Clouds (continuing above #footer into the upper sky) & High Wisps
      buildHorizonCloudTile();
      clouds = [
        // Upper clouds continuing above the footer boundary
        { x: W * 0.09, y: Math.max(2, skyTopPad * 0.18), speed: 2.8, ampY: 0.9, sprite: buildCloudSprite(Math.round(W * 0.22), Math.round(baseH * 0.115), [
          { cx: W * 0.060, cy: baseH * 0.064, rx: W * 0.046, ry: baseH * 0.030 },
          { cx: W * 0.110, cy: baseH * 0.045, rx: W * 0.056, ry: baseH * 0.038 },
          { cx: W * 0.160, cy: baseH * 0.068, rx: W * 0.048, ry: baseH * 0.028 },
          { cx: W * 0.105, cy: baseH * 0.078, rx: W * 0.080, ry: baseH * 0.024 },
        ], 7) },
        { x: W * 0.44, y: Math.max(4, skyTopPad * 0.34), speed: 3.4, ampY: 1.0, sprite: buildCloudSprite(Math.round(W * 0.20), Math.round(baseH * 0.105), [
          { cx: W * 0.055, cy: baseH * 0.058, rx: W * 0.042, ry: baseH * 0.026 },
          { cx: W * 0.100, cy: baseH * 0.040, rx: W * 0.052, ry: baseH * 0.034 },
          { cx: W * 0.145, cy: baseH * 0.060, rx: W * 0.044, ry: baseH * 0.026 },
        ], 8) },
        { x: W * 0.80, y: Math.max(3, skyTopPad * 0.22), speed: 2.4, ampY: 0.8, sprite: buildCloudSprite(Math.round(W * 0.21), Math.round(baseH * 0.110), [
          { cx: W * 0.058, cy: baseH * 0.062, rx: W * 0.044, ry: baseH * 0.028 },
          { cx: W * 0.105, cy: baseH * 0.042, rx: W * 0.054, ry: baseH * 0.036 },
          { cx: W * 0.152, cy: baseH * 0.064, rx: W * 0.046, ry: baseH * 0.026 },
        ], 9) },
        // Mid & horizon clouds
        { x: W * 0.03, y: skyTopPad + baseH * 0.05, speed: 3.1, ampY: 0.9, sprite: buildCloudSprite(Math.round(W * 0.24), Math.round(baseH * 0.125), [
          { cx: W * 0.065, cy: baseH * 0.070, rx: W * 0.052, ry: baseH * 0.033 },
          { cx: W * 0.115, cy: baseH * 0.050, rx: W * 0.062, ry: baseH * 0.041 },
          { cx: W * 0.168, cy: baseH * 0.072, rx: W * 0.054, ry: baseH * 0.033 },
          { cx: W * 0.112, cy: baseH * 0.084, rx: W * 0.084, ry: baseH * 0.028 },
        ], 1) },
        { x: W * 0.34, y: skyTopPad + baseH * 0.10, speed: 4.3, ampY: 1.1, sprite: buildCloudSprite(Math.round(W * 0.22), Math.round(baseH * 0.115), [
          { cx: W * 0.060, cy: baseH * 0.064, rx: W * 0.046, ry: baseH * 0.030 },
          { cx: W * 0.110, cy: baseH * 0.045, rx: W * 0.056, ry: baseH * 0.038 },
          { cx: W * 0.160, cy: baseH * 0.068, rx: W * 0.048, ry: baseH * 0.028 },
          { cx: W * 0.105, cy: baseH * 0.078, rx: W * 0.080, ry: baseH * 0.024 },
        ], 2) },
        { x: W * 0.72, y: skyTopPad + baseH * 0.04, speed: 2.6, ampY: 0.8, sprite: buildCloudSprite(Math.round(W * 0.25), Math.round(baseH * 0.135), [
          { cx: W * 0.070, cy: baseH * 0.078, rx: W * 0.054, ry: baseH * 0.034 },
          { cx: W * 0.125, cy: baseH * 0.049, rx: W * 0.066, ry: baseH * 0.044 },
          { cx: W * 0.182, cy: baseH * 0.074, rx: W * 0.056, ry: baseH * 0.034 },
          { cx: W * 0.125, cy: baseH * 0.090, rx: W * 0.092, ry: baseH * 0.029 },
        ], 3) },
        { x: W * 0.17, y: skyTopPad + baseH * 0.23, speed: 5.8, ampY: 1.2, sprite: buildCloudSprite(Math.round(W * 0.17), Math.round(baseH * 0.085), [
          { cx: W * 0.048, cy: baseH * 0.048, rx: W * 0.038, ry: baseH * 0.022 },
          { cx: W * 0.090, cy: baseH * 0.036, rx: W * 0.048, ry: baseH * 0.028 },
          { cx: W * 0.130, cy: baseH * 0.050, rx: W * 0.040, ry: baseH * 0.022 },
        ], 4) },
        { x: W * 0.56, y: skyTopPad + baseH * 0.25, speed: 4.9, ampY: 1.0, sprite: buildCloudSprite(Math.round(W * 0.16), Math.round(baseH * 0.080), [
          { cx: W * 0.045, cy: baseH * 0.046, rx: W * 0.036, ry: baseH * 0.020 },
          { cx: W * 0.082, cy: baseH * 0.034, rx: W * 0.045, ry: baseH * 0.026 },
          { cx: W * 0.118, cy: baseH * 0.048, rx: W * 0.036, ry: baseH * 0.020 },
        ], 6) },
        { x: W * 0.86, y: skyTopPad + baseH * 0.19, speed: 5.2, ampY: 1.1, sprite: buildCloudSprite(Math.round(W * 0.19), Math.round(baseH * 0.092), [
          { cx: W * 0.052, cy: baseH * 0.052, rx: W * 0.042, ry: baseH * 0.024 },
          { cx: W * 0.100, cy: baseH * 0.038, rx: W * 0.054, ry: baseH * 0.030 },
          { cx: W * 0.148, cy: baseH * 0.054, rx: W * 0.042, ry: baseH * 0.023 },
        ], 5) },
      ];

      wisps = [
        { x: W * 0.12, y: skyTopPad * 0.6 + baseH * 0.08, len: Math.round(W * 0.09), speed: 6.8 },
        { x: W * 0.48, y: skyTopPad * 0.45 + baseH * 0.05, len: Math.round(W * 0.11), speed: 6.1 },
        { x: W * 0.80, y: skyTopPad * 0.7 + baseH * 0.09, len: Math.round(W * 0.08), speed: 7.4 },
      ];

      birds = [
        { x: W * 0.34, y: skyTopPad + baseH * 0.12, speed: 9.8, phase: 0.3 },
        { x: W * 0.365, y: skyTopPad + baseH * 0.10, speed: 9.4, phase: 1.9 },
        { x: W * 0.78, y: skyTopPad * 0.65 + baseH * 0.08, speed: 8.6, phase: 3.1 },
      ];

      // 3. Rolling Grassy Hills Buffer
      terrainBuf = new Uint8ClampedArray(W * H * 4);
      terrainAlpha = new Uint8Array(W * H);

      for (let x = 0; x < W; x++) {
        const dyDist = Math.round(distHillArr[x]);
        const my = Math.round(mainHillArr[x]);
        const sy = Math.round(shoreArr[x]);
        const slope = (mainHillArr[Math.min(W - 1, x + 2)] - mainHillArr[Math.max(0, x - 2)]) / 4;

        for (let y = dyDist; y < my; y++) {
          if (y < 0 || y >= H) continue;
          const distDepth = clamp((y - dyDist) / 18, 0, 1);
          const n = fbm(x * 0.045, y * 0.09, 2);
          const col = mixRgb([146, 206, 134], [108, 174, 108], distDepth * 0.65 + n * 0.35);
          const idx = (y * W + x) * 4;
          terrainBuf[idx] = ditherQuantize(col[0], x, y, 4);
          terrainBuf[idx + 1] = ditherQuantize(col[1], x, y, 4);
          terrainBuf[idx + 2] = ditherQuantize(col[2], x, y, 4);
          terrainBuf[idx + 3] = 255;
          terrainAlpha[y * W + x] = 1;
        }

        for (let y = my; y <= sy; y++) {
          if (y < 0 || y >= H) continue;
          const hFrac = clamp((y - my) / Math.max(1, sy - my), 0, 1);
          const wave = fbm(x * 0.028 + y * 0.015, y * 0.06, 3);
          const grassMicro = hash2(x, y);
          const slopeLight = clamp(0.56 - slope * 0.95, 0.15, 0.96);
          const crestGlow = (1 - hFrac) * 0.35;
          let lum = slopeLight * 0.55 + wave * 0.36 + crestGlow * 0.42 + (grassMicro - 0.5) * 0.10;

          const shDx = x - (treeX + 12 + hFrac * 32);
          const shDy = y - (treeBaseY + 4 + hFrac * 6);
          const treeShadowDist = Math.hypot(shDx / 34, shDy / 9.5);
          if (treeShadowDist < 1.0 && x > treeX - 10) {
            lum -= smoothstep(1.0, 0.35, treeShadowDist) * 0.31;
          }
          lum = clamp(lum, 0, 1);

          let col;
          if (lum > 0.78) col = [174, 219, 104];
          else if (lum > 0.62) col = [132, 194, 78];
          else if (lum > 0.45) col = [88, 156, 56];
          else if (lum > 0.28) col = [54, 114, 42];
          else col = [30, 72, 30];

          if (y >= sy - 3) {
            const bankMix = (y - (sy - 3)) / 3;
            const rockNoise = hash2(x >> 1, y);
            const bankCol = rockNoise > 0.68 ? [102, 114, 98] : [48, 76, 46];
            col = mixRgb(col, bankCol, 0.55 + bankMix * 0.35);
          }

          const idx = (y * W + x) * 4;
          terrainBuf[idx] = ditherQuantize(col[0], x, y, 4);
          terrainBuf[idx + 1] = ditherQuantize(col[1], x, y, 4);
          terrainBuf[idx + 2] = ditherQuantize(col[2], x, y, 4);
          terrainBuf[idx + 3] = 255;
          terrainAlpha[y * W + x] = 1;
        }
      }

      grassBlades = [];
      for (let x = 2; x < W - 2; x += 2) {
        if (hash2(x, 19) > 0.32) {
          grassBlades.push({
            x,
            y: Math.round(mainHillArr[x]),
            h: 3 + Math.floor(hash2(x, 41) * 4),
            col: hash2(x, 73) > 0.45 ? [146, 206, 86] : [102, 168, 62],
            phase: hash2(x, 91) * 6.28,
          });
        }
        if (hash2(x, 107) > 0.68) {
          const sy = shoreArr[x];
          const my = mainHillArr[x];
          const gy = Math.round(lerp(my + 4, sy - 4, hash2(x, 131)));
          grassBlades.push({
            x,
            y: gy,
            h: 2 + Math.floor(hash2(x, 151) * 3),
            col: gy < (my + sy) * 0.5 ? [116, 182, 68] : [64, 128, 46],
            phase: hash2(x, 163) * 6.28,
          });
        }
      }

      shorelineReeds = [];
      for (let x = 6; x < W - 6; x += 3) {
        const nearLeft = x < W * 0.22;
        const nearRight = x > W * 0.78;
        if ((nearLeft || nearRight || hash2(x, 211) > 0.86) && hash2(x, 223) > 0.42) {
          shorelineReeds.push({
            x,
            y: Math.round(shoreArr[x]),
            h: 6 + Math.floor(hash2(x, 241) * 10),
            phase: hash2(x, 257) * 6.28,
            cattail: hash2(x, 269) > 0.78,
          });
        }
      }

      flowers = [];
      for (let x = 10; x < W - 10; x += 8) {
        if (hash2(x, 307) > 0.62) {
          const fy = Math.round(lerp(mainHillArr[x] + 3, shoreArr[x] - 5, hash2(x, 311)));
          flowers.push({
            x,
            y: fy,
            col: hash2(x, 317) > 0.5 ? [252, 246, 196] : [255, 224, 132],
          });
        }
      }

      // 4. Build Zoomed Lush Tree + Canopy + Falling Leaves
      buildTree();

      fallingLeaves = [];
      for (let i = 0; i < 6; i++) {
        fallingLeaves.push({
          x: treeX + (hash2(i, 701) - 0.5) * 48 * treeScale,
          y: crownCy + (hash2(i, 709) - 0.3) * 28 * treeScale,
          vx: 4 + hash2(i, 719) * 5,
          vy: 6 + hash2(i, 727) * 4,
          phase: hash2(i, 733) * 6.28,
          col: i % 2 === 0 ? [154, 200, 89] : [196, 227, 132],
        });
      }

      // 5. Zoomed Boat & Jumping Fish Actors in the Foreground River/Lake
      const boatX = Math.round(W * 0.445);
      const boatWaterY = Math.round(lerp(shoreArr[boatX], H, 0.22));
      boat = {
        x: boatX,
        y: boatWaterY,
        scale: clamp(W / 380, 1.05, 1.72),
      };

      fishActors = [
        { xFrac: 0.27, yDepth: 0.17, dir:  1, period: 3.6, offset: 0.2,  span: 42, arc: 32, size: 1.35 },
        { xFrac: 0.56, yDepth: 0.24, dir: -1, period: 4.1, offset: 1.4,  span: 48, arc: 38, size: 1.52 },
        { xFrac: 0.74, yDepth: 0.15, dir:  1, period: 4.7, offset: 2.6,  span: 38, arc: 29, size: 1.24 },
        { xFrac: 0.85, yDepth: 0.27, dir: -1, period: 5.3, offset: 3.8,  span: 44, arc: 35, size: 1.42 },
      ];
      ripples = [];
      droplets = [];
      splashes = [];
    }

    function buildTree() {
      trunkBuf = new Uint8ClampedArray(W * H * 4);
      trunkAlpha = new Uint8Array(W * H);
      canopyPixels = [];

      // Zoomed scale so the tree, rich leaves, and sitting person on the swing stay proportional while crown rises above #footer
      treeScale = clamp(baseH / 165, 1.05, 1.95);
      const scale = treeScale;
      const trunkH = Math.round(42 * scale);
      crownCy = treeBaseY - trunkH - Math.round(6 * scale);

      function drawWoodSeg(x0, y0, x1, y1, r0, r1) {
        const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.5));
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const cx = lerp(x0, x1, t);
          const cy = lerp(y0, y1, t);
          const rad = lerp(r0, r1, t);
          const ri = Math.ceil(rad);
          for (let ox = -ri; ox <= ri; ox++) {
            for (let oy = -1; oy <= 1; oy++) {
              if (Math.abs(ox) > rad) continue;
              const px = Math.round(cx + ox);
              const py = Math.round(cy + oy);
              if (px < 0 || py < 0 || px >= W || py >= H) continue;
              const side = rad > 0.2 ? ox / rad : 0;
              const barkNoise = hash2(px, py);
              let col;
              if (side < -0.35) col = barkNoise > 0.3 ? [132, 114, 90] : [108, 92, 72];
              else if (side < 0.2) col = barkNoise > 0.5 ? [90, 74, 58] : [72, 58, 44];
              else col = barkNoise > 0.4 ? [52, 40, 31] : [34, 26, 20];
              const idx = (py * W + px) * 4;
              trunkBuf[idx] = col[0];
              trunkBuf[idx + 1] = col[1];
              trunkBuf[idx + 2] = col[2];
              trunkBuf[idx + 3] = 255;
              trunkAlpha[py * W + px] = 1;
            }
          }
        }
      }

      const forkX = treeX - Math.round(1 * scale);
      const forkY = treeBaseY - Math.round(trunkH * 0.56);
      drawWoodSeg(treeX - 3.6 * scale, treeBaseY + 1, treeX - 0.5 * scale, treeBaseY - 4.5 * scale, 1.5, 1.0);
      drawWoodSeg(treeX + 4.0 * scale, treeBaseY + 1, treeX + 1 * scale, treeBaseY - 4.5 * scale, 1.5, 1.0);
      drawWoodSeg(treeX, treeBaseY + 1, treeX - 1 * scale, treeBaseY - trunkH * 0.30, 3.5 * scale, 2.3 * scale);
      drawWoodSeg(treeX - 1 * scale, treeBaseY - trunkH * 0.30, forkX, forkY, 2.3 * scale, 1.85 * scale);

      // Rich secondary branches
      drawWoodSeg(forkX, forkY, forkX - 14 * scale, forkY - 15 * scale, 1.7 * scale, 0.7 * scale);
      drawWoodSeg(forkX - 7 * scale, forkY - 8 * scale, forkX - 19 * scale, forkY - 10 * scale, 1.1 * scale, 0.5 * scale);
      drawWoodSeg(forkX, forkY, forkX - 3 * scale, forkY - 21 * scale, 1.6 * scale, 0.65 * scale);
      drawWoodSeg(forkX, forkY, forkX + 9 * scale, forkY - 17 * scale, 1.6 * scale, 0.7 * scale);
      drawWoodSeg(forkX + 4 * scale, forkY - 10 * scale, forkX + 16 * scale, forkY - 14 * scale, 1.0 * scale, 0.5 * scale);

      // Sturdy extended right bough holding the swing
      const boughMidX = forkX + 14 * scale;
      const boughMidY = forkY - 5 * scale;
      const boughTipX = forkX + 27 * scale;
      const boughTipY = forkY - 7.5 * scale;
      drawWoodSeg(forkX, forkY - 1, boughMidX, boughMidY, 1.7 * scale, 1.2 * scale);
      drawWoodSeg(boughMidX, boughMidY, boughTipX, boughTipY, 1.2 * scale, 0.65 * scale);

      swingAnchorX = Math.round(forkX + 20.5 * scale);
      swingAnchorY = Math.round(forkY - 6.3 * scale);
      swingRopeLen = Math.round(23 * scale);

      // Denser, lusher, bushy multi-tiered leaf canopy engulfing branch tips and rising above the footer seam
      const blobs = [
        // High crown rising into the upper sky above #footer
        [0, -34, 14, 10], [-10, -31, 13, 10], [10, -30, 13, 10],
        [0, -24, 18, 12], [-13, -22, 14, 10], [13, -21, 14, 10],
        // Upper-mid fullness
        [0, -12, 22, 14], [-15, -11, 17, 12], [15, -10, 17, 12],
        [-24, -6, 12, 9], [24, -6, 12, 9],
        // Core lush canopy
        [0, 0, 23, 14], [-16, 1, 17, 12], [16, 1, 17, 12],
        [-26, 3, 12, 9], [26, 3, 12, 9],
        // Bushy lower skirt covering upper branch tips cleanly (keeping swing anchor clear)
        [-4, 10, 20, 12], [-18, 12, 15, 10], [12, 10, 15, 10],
        [-25, 13, 11, 8], [-11, 17, 13, 8], [3, 16, 12, 8],
        [23, 9, 11, 7.5], [29, 6, 9, 6.5],
      ];

      const minCx = Math.max(0, Math.floor(treeX - 46 * scale));
      const maxCx = Math.min(W - 1, Math.ceil(treeX + 48 * scale));
      const minCy = Math.max(0, Math.floor(crownCy - 48 * scale));
      const maxCy = Math.min(H - 1, Math.ceil(crownCy + 30 * scale));

      for (let y = minCy; y <= maxCy; y++) {
        for (let x = minCx; x <= maxCx; x++) {
          let bestDens = 0;
          let lightAccum = 0;
          let weightSum = 0;
          for (let i = 0; i < blobs.length; i++) {
            const [bx, by, rx, ry] = blobs[i];
            const cx = treeX + bx * scale;
            const cy = crownCy + by * scale;
            const dx = (x - cx) / (rx * scale);
            const dy = (y - cy) / (ry * scale);
            const d2 = dx * dx + dy * dy;
            if (d2 < 1.28) {
              const w = Math.max(0, 1 - d2);
              bestDens = Math.max(bestDens, w);
              const l = clamp(0.55 - dx * 0.42 - dy * 0.54, 0, 1);
              lightAccum += l * w;
              weightSum += w;
            }
          }
          const leafNoise = fbm(x * 0.22 + 3.1, y * 0.24 + 7.4, 3);
          const fineLeaf = fbm(x * 0.52 + 11.7, y * 0.52 + 2.9, 2);
          const dapple = hash2(x, y);
          const edge = bestDens + (leafNoise - 0.5) * 0.44 + (fineLeaf - 0.5) * 0.16;

          if (edge > 0.22 + bayer(x, y) * 0.15) {
            if (bestDens < 0.36 && leafNoise < 0.24 && dapple < 0.48) continue;

            const globalDx = (x - treeX) / (28 * scale);
            const globalDy = (y - crownCy) / (20 * scale);
            const localLight = weightSum > 0 ? lightAccum / weightSum : 0.5;
            const crownLight = clamp(0.56 - globalDx * 0.38 - globalDy * 0.48, 0, 1);
            const lit = clamp(crownLight * 0.54 + localLight * 0.34 + (leafNoise - 0.5) * 0.30 + (fineLeaf - 0.5) * 0.18 + (dapple - 0.5) * 0.12, 0, 1);

            let col;
            if (lit > 0.82) col = [204, 233, 138];
            else if (lit > 0.67) col = [162, 208, 94];
            else if (lit > 0.51) col = [116, 172, 72];
            else if (lit > 0.35) col = [74, 126, 55];
            else if (lit > 0.20) col = [44, 88, 40];
            else col = [24, 54, 28];

            // Outer & sunlit leaves sway more in the breeze than interior trunk-anchored foliage
            const distNorm = clamp(Math.hypot((x - treeX) / (30 * scale), (y - crownCy) / (22 * scale)), 0, 1);
            const swayWeight = smoothstep(0.35, 1.0, distNorm) * (0.55 + 0.45 * fineLeaf);
            canopyPixels.push({
              x,
              y,
              r: col[0],
              g: col[1],
              b: col[2],
              swayWeight,
              phase: leafNoise * 6.28 + x * 0.05,
            });
          }
        }
      }
    }

    function spawnRipple(x, y, maxR, speed, strength = 1) {
      ripples.push({ x, y, r: 2.0, maxR, speed, strength, age: 0 });
    }

    function spawnSplash(x, y, count, speedScale = 1) {
      splashes.push({ x, y, age: 0, dur: 0.32 });
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * (0.18 + Math.random() * 0.64);
        const spd = (24 + Math.random() * 34) * speedScale;
        droplets.push({
          x: x + (Math.random() - 0.5) * 4,
          y: y - 1,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          g: 112,
          waterY: y,
          bright: Math.random() > 0.35,
        });
      }
    }

    function drawSwingWithPerson(t) {
      const sc = treeScale;
      // Gentle rhythmic swing oscillation
      const angle = 0.23 * Math.sin(t * 1.32) + 0.04 * Math.sin(t * 0.58 + 1.1);
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);
      const spreadTop = 2.6 * sc;
      const spreadBot = 3.2 * sc;

      const lx0 = swingAnchorX - spreadTop;
      const ly0 = swingAnchorY;
      const rx0 = swingAnchorX + spreadTop;
      const ry0 = swingAnchorY;

      const seatCx = swingAnchorX + sinA * swingRopeLen;
      const seatCy = swingAnchorY + cosA * swingRopeLen;

      const tx = cosA;
      const ty = -sinA;

      const lx1 = seatCx - tx * spreadBot;
      const ly1 = seatCy - ty * spreadBot;
      const rx1 = seatCx + tx * spreadBot;
      const ry1 = seatCy + ty * spreadBot;

      // Animated ground shadow of swing + person on hillside
      const shX = Math.round(seatCx + 8 * sc);
      const shY = Math.round(mainHillArr[clamp(shX, 0, W - 1)] + 6 * sc);
      const shRx = Math.round(4.5 * sc);
      for (let ox = -shRx; ox <= shRx; ox++) {
        blendPx(frameData, shX + ox, shY, 18, 42, 18, 130);
        blendPx(frameData, shX + ox * 0.8, shY + 1, 18, 42, 18, 90);
      }

      // Two taut hemp ropes
      drawPixelLine(frameData, lx0, ly0, lx1, ly1, 182, 152, 114, 255);
      drawPixelLine(frameData, rx0, ry0, rx1, ry1, 150, 120, 86, 255);

      // Wooden plank seat
      const sx0 = seatCx - tx * (spreadBot + 2.0 * sc);
      const sy0 = seatCy - ty * (spreadBot + 2.0 * sc);
      const sx1 = seatCx + tx * (spreadBot + 2.0 * sc);
      const sy1 = seatCy + ty * (spreadBot + 2.0 * sc);
      drawThickSeg(frameData, sx0, sy0 + 0.9 * sc, sx1, sy1 + 0.9 * sc, 0.7 * sc, 94, 56, 28, 255);
      drawThickSeg(frameData, sx0, sy0, sx1, sy1, 0.7 * sc, 196, 136, 78, 255);

      // === BACK SHOT OF PERSON SITTING ON THE SWING ===
      // Local up vector along rope: (ux, uy) = (-sinA, -cosA); forward/down vector: (-tx, -ty)
      const ux = -sinA;
      const uy = -cosA;
      const pt = (rightOff, upOff) => [
        seatCx + tx * rightOff + ux * upOff,
        seatCy + ty * rightOff + uy * upOff,
      ];

      // 1. Legs dangling slightly below/forward of the wooden seat with subtle sway lag
      const legLag = Math.sin(t * 1.32 - 0.55) * 1.4 * sc;
      const [hipL_x, hipL_y] = pt(-1.2 * sc, -0.4 * sc);
      const [hipR_x, hipR_y] = pt(1.2 * sc, -0.4 * sc);
      const [footL_x, footL_y] = [hipL_x + legLag * 0.8 - tx * 0.3 * sc, hipL_y + 4.4 * sc];
      const [footR_x, footR_y] = [hipR_x + legLag * 0.8 + tx * 0.3 * sc, hipR_y + 4.4 * sc];
      // Dark denim trousers (back view)
      drawThickSeg(frameData, hipL_x, hipL_y, footL_x, footL_y, 0.85 * sc, 34, 46, 62, 255);
      drawThickSeg(frameData, hipR_x, hipR_y, footR_x, footR_y, 0.85 * sc, 26, 36, 50, 255);
      // Sneakers at bottom
      drawFilledEllipse(frameData, footL_x, footL_y + 0.6 * sc, 0.95 * sc, 0.65 * sc, 224, 218, 206, 255);
      drawFilledEllipse(frameData, footR_x, footR_y + 0.6 * sc, 0.95 * sc, 0.65 * sc, 198, 192, 182, 255);

      // 2. Seated hips + cozy hoodie/jacket back (warm terracotta/cream or slate-olive hoodie looking out)
      const [pelvisX, pelvisY] = pt(0, 0.5 * sc);
      const [chestX, chestY] = pt(0, 3.8 * sc);
      const [shL_x, shL_y] = pt(-2.2 * sc, 4.3 * sc);
      const [shR_x, shR_y] = pt(2.2 * sc, 4.3 * sc);
      // Shaded right torso & sunlit left torso (sun from upper-left)
      drawThickSeg(frameData, pelvisX + tx * 0.8 * sc, pelvisY, chestX + tx * 1.1 * sc, chestY, 1.7 * sc, 166, 78, 54, 255);
      drawThickSeg(frameData, pelvisX - tx * 0.5 * sc, pelvisY, chestX - tx * 0.6 * sc, chestY, 1.9 * sc, 212, 108, 74, 255);
      // Left shoulder sunlit rim
      drawThickSeg(frameData, shL_x, shL_y, pelvisX - tx * 1.4 * sc, pelvisY, 0.85 * sc, 236, 138, 98, 255);
      // Subtle hoodie hood fold on upper back
      const [hoodX, hoodY] = pt(0, 4.7 * sc);
      drawFilledEllipse(frameData, hoodX, hoodY, 1.5 * sc, 0.95 * sc, 148, 68, 46, 255);

      // 3. Arms reaching out to hold the left & right swing ropes!
      const [gripL_x, gripL_y] = pt(-2.95 * sc, 5.1 * sc);
      const [gripR_x, gripR_y] = pt(2.95 * sc, 5.1 * sc);
      drawThickSeg(frameData, shL_x, shL_y, gripL_x, gripL_y, 0.65 * sc, 218, 114, 78, 255);
      drawThickSeg(frameData, shR_x, shR_y, gripR_x, gripR_y, 0.65 * sc, 158, 72, 50, 255);
      // Hands gripping the ropes
      drawFilledEllipse(frameData, gripL_x, gripL_y, 0.58 * sc, 0.55 * sc, 224, 166, 126, 255);
      drawFilledEllipse(frameData, gripR_x, gripR_y, 0.58 * sc, 0.55 * sc, 198, 140, 104, 255);

      // 4. Back of neck + head + dark wavy hair (back shot facing the horizon & lake)
      const [neckX, neckY] = pt(0, 5.4 * sc);
      const [headX, headY] = pt(0, 6.9 * sc);
      drawThickSeg(frameData, neckX, neckY, headX, headY, 0.65 * sc, 212, 154, 114, 255);
      // Hair silhouette from behind
      drawFilledEllipse(frameData, headX, headY, 1.65 * sc, 1.65 * sc, 28, 22, 22, 255);
      // Sunlit hair highlight on left crown + windswept strands
      drawFilledEllipse(frameData, headX - tx * 0.55 * sc, headY - uy * 0.45 * sc, 0.95 * sc, 0.95 * sc, 58, 46, 42, 255);
      const hairWave = Math.sin(t * 2.4) * 0.5 * sc;
      setPx(frameData, headX + tx * 1.4 * sc + hairWave, headY + 0.5 * sc, 36, 28, 28, 255);
    }

    function drawBoat(t, dt) {
      const bx = boat.x;
      const bob = Math.sin(t * 1.55) * 1.25;
      const tilt = Math.sin(t * 1.12 + 0.6) * 0.045;
      const by = boat.y + bob;
      const sc = boat.scale;
      const halfL = Math.round(18 * sc);
      const hullH = Math.round(6.2 * sc);

      boatRippleTimer += dt;
      if (boatRippleTimer > 1.25) {
        boatRippleTimer = 0;
        spawnRipple(bx, boat.y + 1.8, 26 * sc, 9.5, 0.48);
      }

      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      // Shimmering boat reflection below waterline
      for (let lx = -halfL; lx <= halfL; lx++) {
        const nx = lx / halfL;
        const hullWidth = Math.sqrt(Math.max(0, 1 - nx * nx * 0.92));
        const maxD = Math.round(hullH * (0.55 + 0.45 * hullWidth));
        for (let dy = 1; dy <= maxD; dy++) {
          const wx = Math.round(bx + lx + Math.sin(dy * 0.8 + t * 2.8) * 1.8);
          const wy = Math.round(by + 1 + dy * 0.88);
          if (wy >= H) continue;
          const a = Math.round((1 - dy / (maxD + 1)) * 130);
          blendPx(frameData, wx, wy, 20, 32, 32, a);
        }
      }

      // Waterline ripple shimmer
      for (let lx = -halfL - 3; lx <= halfL + 3; lx++) {
        const shimmer = Math.sin(lx * 0.45 + t * 3.1);
        if (shimmer > 0.1) {
          const rx = Math.round(bx + lx);
          const ry = Math.round(by + 1 + lx * sinT * 0.5);
          blendPx(frameData, rx, ry, 188, 238, 232, 145);
        }
      }

      // Crisp pixel wooden hull
      for (let lx = -halfL; lx <= halfL; lx++) {
        const nx = lx / halfL;
        const sheer = Math.pow(Math.abs(nx), 2.1) * (2.4 * sc);
        const keel = (1 - Math.pow(Math.abs(nx), 2.8)) * (4.6 * sc);
        const topLocal = -2.3 * sc - sheer;
        const botLocal = keel * 0.45;

        for (let ly = Math.floor(topLocal); ly <= Math.ceil(botLocal); ly++) {
          const rx = Math.round(bx + lx * cosT - ly * sinT);
          const ry = Math.round(by + lx * sinT + ly * cosT);
          if (ry > by + 1.8) continue;

          const vNorm = (ly - topLocal) / Math.max(1, botLocal - topLocal);
          let col;
          if (ly <= topLocal + 0.95) col = nx < 0.2 ? [216, 166, 112] : [188, 138, 88];
          else if (vNorm < 0.45) col = nx < 0 ? [168, 110, 66] : [136, 84, 48];
          else if (vNorm < 0.78) col = [108, 64, 36];
          else col = [68, 38, 22];
          setPx(frameData, rx, ry, col[0], col[1], col[2], 255);
        }

        if (Math.abs(nx) < 0.72) {
          const rimX = Math.round(bx + lx * cosT - (-2.7 * sc) * sinT);
          const rimY = Math.round(by + lx * sinT + (-2.7 * sc) * cosT);
          setPx(frameData, rimX, rimY, 72, 42, 24, 255);
        }
      }

      drawPixelLine(frameData, bx - 5.5 * sc, by - 4.0 * sc, bx + 9.5 * sc, by - 1.2 * sc, 206, 160, 106, 255);
      setPx(frameData, bx - 2.2 * sc, by - 3.6 * sc, 228, 186, 132, 255);
      setPx(frameData, bx + 3.2 * sc, by - 3.6 * sc, 228, 186, 132, 255);
    }

    function drawJumpingFish(fx, fy, angle, waterY, sc, phase) {
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const halfLen = 8.4 * sc;
      const maxThick = 2.9 * sc;

      const airH = Math.max(0, waterY - fy);
      if (airH > 1) {
        const refY = Math.round(waterY + airH * 0.62);
        if (refY < H) {
          const refLen = Math.round(4.6 * sc);
          const refAlpha = clamp(Math.round(102 - airH * 1.9), 20, 102);
          for (let rx = -refLen; rx <= refLen; rx++) {
            blendPx(frameData, fx + rx + Math.sin(phase * 12) * 1.6, refY, 178, 232, 236, refAlpha);
          }
        }
      }

      const bound = Math.ceil(halfLen + 4);
      for (let py = Math.floor(fy - bound); py <= Math.ceil(fy + bound); py++) {
        if (py > waterY + 0.8 || py < 0 || py >= H) continue;
        const submersionFade = py > waterY - 0.3 ? 165 : 255;

        for (let px = Math.floor(fx - bound); px <= Math.ceil(fx + bound); px++) {
          if (px < 0 || px >= W) continue;
          const dx = px - fx;
          const dy = py - fy;
          const lx = dx * cosA + dy * sinA;
          const rawLy = -dx * sinA + dy * cosA;
          const flex = Math.sin(phase * 18) * 0.62 * Math.pow(clamp(-lx / halfLen, 0, 1), 1.6);
          const ly = rawLy - flex;

          const u = lx / halfLen;
          if (u < -1.08 || u > 1.04) continue;

          let bodyRadius;
          let isFin = false;
          if (u < -0.58) {
            const tailT = (-0.58 - u) / 0.50;
            const outerR = (0.35 + tailT * 0.96) * maxThick;
            const innerFork = tailT > 0.45 ? (tailT - 0.45) * 1.15 * maxThick : -1;
            if (Math.abs(ly) <= outerR && Math.abs(ly) >= innerFork) {
              bodyRadius = outerR;
              isFin = true;
            } else {
              continue;
            }
          } else {
            const tBody = (u + 0.58) / 1.62;
            bodyRadius = maxThick * Math.sin(Math.pow(tBody, 0.72) * Math.PI) * (0.95 + 0.15 * Math.sin(tBody * Math.PI));
            if (u > -0.22 && u < 0.18 && ly < -bodyRadius * 0.65 && ly > -bodyRadius - 1.45 * sc) {
              isFin = true;
            } else if (Math.abs(ly) > Math.max(0.45, bodyRadius)) {
              continue;
            }
          }

          let col;
          if (isFin) {
            col = [128, 184, 192];
          } else if (u > 0.54 && u < 0.78 && Math.abs(ly + maxThick * 0.18) < 0.65 * sc) {
            col = [14, 26, 32];
          } else {
            const yRel = ly / Math.max(0.5, bodyRadius);
            if (yRel < -0.35) col = [38, 74, 84];
            else if (yRel < 0.15) col = [156, 212, 222];
            else if (yRel < 0.55) col = [228, 248, 250];
            else col = [255, 246, 214];
          }
          blendPx(frameData, px, py, col[0], col[1], col[2], submersionFade);
        }
      }
    }

    function updateAndDrawFishAndWaterFX(t, dt) {
      for (let i = 0; i < fishActors.length; i++) {
        const f = fishActors[i];
        const x0 = Math.round(W * f.xFrac);
        const yW = Math.round(lerp(shoreArr[x0], H - 18, f.yDepth));
        const jumpDur = 1.24 + (i % 2) * 0.14;
        const cyclePos = (t + f.offset) % f.period;
        const prevCyclePos = ((t - dt) + f.offset + f.period) % f.period;

        if (cyclePos > f.period - 0.42) {
          const pre = 1 - (f.period - cyclePos) / 0.42;
          const sx = Math.round(x0 - f.dir * (1 - pre) * 6);
          const sy = Math.round(yW + (1 - pre) * 5);
          for (let ox = -3; ox <= 3; ox++) {
            blendPx(frameData, sx + ox, sy, 14, 38, 44, Math.round(120 * pre));
          }
          if (pre > 0.7) blendPx(frameData, x0, yW, 206, 246, 242, 150);
        }

        if (prevCyclePos > f.period - 0.15 && cyclePos < 0.15 && dt > 0) {
          spawnRipple(x0, yW, 18 * f.size, 18, 1.0);
          spawnSplash(x0, yW, 13, 0.95);
        }

        if (prevCyclePos < jumpDur && cyclePos >= jumpDur && dt > 0) {
          const landX = x0 + f.dir * f.span;
          spawnRipple(landX, yW, 24 * f.size, 20, 1.15);
          spawnRipple(landX, yW, 14 * f.size, 15, 0.9);
          spawnSplash(landX, yW, 17, 1.12);
        }

        if (cyclePos >= 0 && cyclePos <= jumpDur) {
          const u = cyclePos / jumpDur;
          const fx = x0 + f.dir * f.span * u;
          const fy = yW - 4 * f.arc * u * (1 - u);
          const vx = (f.dir * f.span) / jumpDur;
          const vy = (-4 * f.arc * (1 - 2 * u)) / jumpDur;
          const angle = Math.atan2(vy, vx);
          drawJumpingFish(fx, fy, angle, yW, f.size, cyclePos);
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.age += dt;
        rp.r += rp.speed * dt;
        if (rp.r >= rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        const fade = (1 - rp.r / rp.maxR) * rp.strength;
        const alpha = Math.round(fade * 185);
        const rx = rp.r;
        const ry = rp.r * 0.30;
        const steps = Math.max(22, Math.round(rx * 5.5));
        for (let s = 0; s < steps; s++) {
          const a = (s / steps) * Math.PI * 2;
          const px = Math.round(rp.x + Math.cos(a) * rx);
          const py = Math.round(rp.y + Math.sin(a) * ry);
          if (py >= shoreArr[clamp(px, 0, W - 1)] && py < H) {
            const crest = Math.sin(a) > 0 ? [228, 252, 248] : [144, 210, 206];
            blendPx(frameData, px, py, crest[0], crest[1], crest[2], alpha);
          }
        }
      }

      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.age += dt;
        if (sp.age >= sp.dur) {
          splashes.splice(i, 1);
          continue;
        }
        const p = sp.age / sp.dur;
        const h = Math.sin(p * Math.PI) * 11;
        const a = Math.round((1 - p) * 238);
        for (let k = -3; k <= 3; k++) {
          const colH = h * (1 - Math.abs(k) * 0.22);
          for (let y = 0; y <= colH; y++) {
            blendPx(frameData, sp.x + k, sp.y - y, 242, 255, 252, a);
          }
        }
      }

      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += d.g * dt;
        if (d.y > d.waterY + 1) {
          droplets.splice(i, 1);
          continue;
        }
        if (d.bright) setPx(frameData, d.x, d.y, 248, 255, 252, 235);
        else setPx(frameData, d.x, d.y, 178, 234, 228, 210);
      }
    }

    function renderFrame(t, dt) {
      if (!W || !H || !skyBuf) return;

      frameData.set(skyBuf);

      // Horizon cumulus bank drifting smoothly
      if (horizonCloudTile) {
        const shift = Math.floor(t * 2.8) % horizonTileW;
        const startY = horizonY - horizonTileH + 10;
        for (let cy = 0; cy < horizonTileH; cy++) {
          const wy = startY + cy;
          if (wy < 0 || wy >= H) continue;
          const rowOff = cy * horizonTileW;
          for (let wx = 0; wx < W; wx++) {
            const tx = (wx - shift + horizonTileW) % horizonTileW;
            const sIdx = (rowOff + tx) * 4;
            const a = horizonCloudTile[sIdx + 3];
            if (!a) continue;
            blendPx(frameData, wx, wy, horizonCloudTile[sIdx], horizonCloudTile[sIdx + 1], horizonCloudTile[sIdx + 2], a);
          }
        }
      }

      // High wispy cirrus streaks drifting gently
      const wispWrap = W + 120;
      for (let i = 0; i < wisps.length; i++) {
        const wp = wisps[i];
        const wx0 = ((wp.x + t * wp.speed) % wispWrap) - 60;
        for (let ox = 0; ox < wp.len; ox++) {
          const u = ox / wp.len;
          const fade = Math.sin(u * Math.PI);
          const wy = Math.round(wp.y + Math.sin(u * 4 + t * 0.4 + i) * 1.4);
          blendPx(frameData, wx0 + ox, wy, 232, 252, 246, Math.round(fade * 75));
          blendPx(frameData, wx0 + ox + 3, wy + 1, 206, 240, 234, Math.round(fade * 45));
        }
      }

      // Mid-sky drifting volumetric clouds with gentle vertical float
      const wrapPad = Math.round(W * 0.32);
      for (let i = 0; i < clouds.length; i++) {
        const cl = clouds[i];
        const sp = cl.sprite;
        const cx = Math.round(((cl.x + t * cl.speed) % (W + wrapPad)) - wrapPad * 0.55);
        const cy = Math.round(cl.y + Math.sin(t * 0.42 + i * 1.3) * cl.ampY);
        for (let py = 0; py < sp.h; py++) {
          const wy = cy + py;
          if (wy < 0 || wy >= horizonY + 16) continue;
          const sRow = py * sp.w;
          for (let px = 0; px < sp.w; px++) {
            const a = sp.alpha[sRow + px];
            if (!a) continue;
            const wx = cx + px;
            if (wx < 0 || wx >= W) continue;
            const sIdx = (sRow + px) * 4;
            blendPx(frameData, wx, wy, sp.buf[sIdx], sp.buf[sIdx + 1], sp.buf[sIdx + 2], a);
          }
        }
      }

      // Distant gliding birds
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        const bx = Math.round(((b.x + t * b.speed) % (W + 48)) - 24);
        const by = Math.round(b.y + Math.sin(t * 0.9 + b.phase) * 2.2);
        const flap = Math.sin(t * 6.5 + b.phase) > 0 ? -1 : 1;
        setPx(frameData, bx, by, 24, 68, 68, 225);
        setPx(frameData, bx - 1, by + flap, 34, 86, 84, 200);
        setPx(frameData, bx + 1, by + flap, 34, 86, 84, 200);
        setPx(frameData, bx - 2, by + flap * 2, 46, 102, 98, 150);
        setPx(frameData, bx + 2, by + flap * 2, 46, 102, 98, 150);
      }

      // Rolling green hills
      for (let i = 0; i < terrainAlpha.length; i++) {
        if (!terrainAlpha[i]) continue;
        const p = i * 4;
        frameData[p] = terrainBuf[p];
        frameData[p + 1] = terrainBuf[p + 1];
        frameData[p + 2] = terrainBuf[p + 2];
        frameData[p + 3] = 255;
      }

      for (let i = 0; i < grassBlades.length; i++) {
        const g = grassBlades[i];
        const lean = Math.round(Math.sin(t * 2.2 + g.phase - g.x * 0.03) * 1.4);
        for (let s = 1; s <= g.h; s++) {
          const gx = g.x + Math.round((lean * s) / g.h);
          const gy = g.y - s;
          setPx(frameData, gx, gy, g.col[0], g.col[1], g.col[2], 255);
        }
      }
      for (let i = 0; i < flowers.length; i++) {
        const fl = flowers[i];
        setPx(frameData, fl.x, fl.y, fl.col[0], fl.col[1], fl.col[2], 255);
      }

      // Tree trunk
      for (let i = 0; i < trunkAlpha.length; i++) {
        if (!trunkAlpha[i]) continue;
        const p = i * 4;
        frameData[p] = trunkBuf[p];
        frameData[p + 1] = trunkBuf[p + 1];
        frameData[p + 2] = trunkBuf[p + 2];
        frameData[p + 3] = 255;
      }

      // Swing + back-shot person sitting on the swing
      drawSwingWithPerson(t);

      // Animated swaying lush tree canopy leaves
      const windWave = Math.sin(t * 1.45);
      for (let i = 0; i < canopyPixels.length; i++) {
        const lf = canopyPixels[i];
        if (lf.swayWeight > 0.12) {
          const sx = Math.round((windWave * 0.65 + Math.sin(t * 2.6 + lf.phase + lf.y * 0.08) * 0.75) * lf.swayWeight * 1.5);
          const sy = Math.round(Math.cos(t * 2.1 + lf.phase) * 0.45 * lf.swayWeight);
          setPx(frameData, lf.x + sx, lf.y + sy, lf.r, lf.g, lf.b, 255);
        } else {
          setPx(frameData, lf.x, lf.y, lf.r, lf.g, lf.b, 255);
        }
      }

      // Drifting falling leaves from the tree canopy
      for (let i = 0; i < fallingLeaves.length; i++) {
        const fl = fallingLeaves[i];
        fl.x += (fl.vx + Math.sin(t * 2.0 + fl.phase) * 3.5) * dt;
        fl.y += fl.vy * dt;
        const groundY = mainHillArr[clamp(Math.round(fl.x), 0, W - 1)] + 6;
        if (fl.y > groundY || fl.x > W - 4) {
          fl.x = treeX + (hash2(i, Math.floor(t * 10)) - 0.45) * 44 * treeScale;
          fl.y = crownCy + (hash2(Math.floor(t * 10), i) - 0.3) * 20 * treeScale;
        }
        setPx(frameData, fl.x, fl.y, fl.col[0], fl.col[1], fl.col[2], 240);
        setPx(frameData, fl.x + 1, fl.y, fl.col[0], fl.col[1], fl.col[2], 180);
      }

      // Shimmering foreground lake with true inverted reflections
      for (let x = 0; x < W; x++) {
        const sy = Math.round(shoreArr[x]);
        const waterHeight = Math.max(1, H - sy);
        for (let y = sy + 1; y < H; y++) {
          const dy = y - sy;
          const depth = dy / waterHeight;

          const waveX = Math.round(
            Math.sin(y * 0.48 - t * 2.25 + x * 0.025) * (1.0 + depth * 3.0) +
            Math.sin(y * 1.05 - t * 1.45 - x * 0.05) * 1.0
          );
          const waveY = Math.round(
            Math.sin(x * 0.075 + y * 0.34 - t * 1.85) * (0.6 + depth * 1.8)
          );

          const rx = clamp(x + waveX, 0, W - 1);
          const ry = clamp(Math.round(sy - dy * 0.88 + waveY), 0, sy);
          const rIdx = (ry * W + rx) * 4;

          const rr = frameData[rIdx];
          const rg = frameData[rIdx + 1];
          const rb = frameData[rIdx + 2];

          const tintR = lerp(32, 8, depth);
          const tintG = lerp(118, 52, depth);
          const tintB = lerp(114, 58, depth);

          const refl = 0.56 - depth * 0.22;
          let wr = rr * refl + tintR * (1 - refl);
          let wg = rg * refl + tintG * (1 - refl);
          let wb = rb * refl + tintB * (1 - refl);

          if (dy <= 3) {
            wr *= 0.62;
            wg *= 0.68;
            wb *= 0.68;
          }

          const glint = Math.sin(x * 0.11 + y * 0.72 - t * 2.9) * Math.cos(x * 0.05 - y * 0.4 + t * 1.6);
          if (glint > 0.87 && hash2(x, y) > 0.45) {
            wr = lerp(wr, 226, 0.55);
            wg = lerp(wg, 252, 0.55);
            wb = lerp(wb, 246, 0.55);
          }

          const outIdx = (y * W + x) * 4;
          frameData[outIdx] = clamp(Math.round(wr), 0, 255);
          frameData[outIdx + 1] = clamp(Math.round(wg), 0, 255);
          frameData[outIdx + 2] = clamp(Math.round(wb), 0, 255);
          frameData[outIdx + 3] = 255;
        }
      }

      // Shoreline reeds & cattails
      for (let i = 0; i < shorelineReeds.length; i++) {
        const rd = shorelineReeds[i];
        const sway = Math.sin(t * 1.9 + rd.phase - rd.x * 0.025) * 2.0;
        for (let s = 0; s <= rd.h; s++) {
          const frac = s / rd.h;
          const rx = rd.x + sway * frac * frac;
          const ry = rd.y - s;
          const col = frac > 0.55 ? [88, 148, 56] : [48, 94, 42];
          setPx(frameData, rx, ry, col[0], col[1], col[2], 255);
        }
        if (rd.cattail) {
          const tipX = rd.x + sway * 0.85;
          const tipY = rd.y - rd.h + 1;
          setPx(frameData, tipX, tipY, 104, 66, 38, 255);
          setPx(frameData, tipX, tipY + 1, 86, 52, 30, 255);
        }
      }

      if (boat) drawBoat(t, dt);
      updateAndDrawFishAndWaterFX(t, dt);

      ctx.putImageData(frameImg, 0, 0);
    }

    buildGeometryAndStaticLayers();

    let raf = 0;
    let visible = true;
    let lastNow = performance.now();
    let simTime = 1.35;

    function loop(now) {
      raf = 0;
      if (!visible || document.hidden || motionQuery?.matches) return;
      const elapsed = now - lastNow;
      if (elapsed >= 33) {
        const dt = Math.min(0.06, Math.max(0.001, elapsed / 1000));
        lastNow = now;
        simTime += dt;
        renderFrame(simTime, dt);
      }
      raf = requestAnimationFrame(loop);
    }

    function wake() {
      lastNow = performance.now();
      renderFrame(simTime, 0);
      if (!raf && visible && !document.hidden && !motionQuery?.matches) {
        raf = requestAnimationFrame(loop);
      }
    }

    if (motionQuery?.matches) {
      renderFrame(0.62, 0);
    }

    let resizeTimer = 0;
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          buildGeometryAndStaticLayers();
          renderFrame(simTime, 0);
        }, 120);
      }).observe(footer);
    } else {
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          buildGeometryAndStaticLayers();
          renderFrame(simTime, 0);
        }, 120);
      });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
        else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }, { rootMargin: '120px' }).observe(footer);
    }

    document.addEventListener('visibilitychange', wake);
    motionQuery?.addEventListener('change', wake);
    wake();
  }

  footers.forEach(createFooterScene);
})();
