(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  // Rasterize each title once per size, then animate a coarse grid of its colors.
  window.createPixelTransition = (canvas, outgoing, incoming) => {
    const context = canvas?.getContext('2d');
    if (!context) return () => false;
    const sources = [outgoing, incoming].map(() => document.createElement('canvas'));
    const sample = document.createElement('canvas');
    const sampleContext = sample.getContext('2d', { willReadFrequently: true });
    const field = document.createElement('canvas');
    const fieldContext = field.getContext('2d');
    let width;
    let height;
    let fontReady = false;
    document.fonts.ready.then(() => { fontReady = true; width = 0; });

    return (progress, stage) => {
      if (!fontReady || progress <= 0 || progress >= 1) {
        canvas.hidden = true;
        return false;
      }
      if (width !== stage.clientWidth || height !== stage.clientHeight) {
        width = canvas.width = stage.clientWidth;
        height = canvas.height = stage.clientHeight;
        [outgoing, incoming].forEach((element, index) => {
          const source = sources[index];
          source.width = width;
          source.height = height;
          const paint = source.getContext('2d');
          const css = getComputedStyle(element);
          paint.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
          paint.letterSpacing = css.letterSpacing;
          paint.textAlign = 'center';
          paint.textBaseline = 'middle';
          paint.fillStyle = '#fff';
          if (index) {
            const gradient = paint.createLinearGradient(width * .15, 0, width * .85, 0);
            gradient.addColorStop(0, '#ab9cff');
            gradient.addColorStop(.55, '#f6a7d4');
            gradient.addColorStop(1, '#ffc39b');
            paint.fillStyle = gradient;
          }
          paint.fillText(element.textContent.trim(), width / 2, height / 2, width * .96);
        });
      }

      const breakup = Math.sin(progress * Math.PI);
      const cell = Math.round(2 + breakup * 16);
      const columns = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      sample.width = field.width = columns;
      sample.height = field.height = rows;
      const masks = sources.map(source => {
        sampleContext.clearRect(0, 0, columns, rows);
        sampleContext.drawImage(source, 0, 0, columns, rows);
        return sampleContext.getImageData(0, 0, columns, rows).data;
      });
      const pixels = fieldContext.createImageData(columns, rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          const noise = ((Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663)) >>> 0) % 997 / 997;
          const layer = noise < progress ? 1 : 0;
          if (noise > .33 && noise < .55 && breakup > .72) continue;
          const i = (y * columns + x) * 4;
          const alpha = masks[layer][i + 3];
          if (alpha < 45) continue;
          pixels.data.set(masks[layer].subarray(i, i + 3), i);
          pixels.data[i + 3] = 255;
        }
      }
      fieldContext.putImageData(pixels, 0, 0);
      context.clearRect(0, 0, width, height);
      context.imageSmoothingEnabled = false;
      context.drawImage(field, 0, 0, width, height);
      canvas.hidden = false;
      return true;
    };
  };

  const landscape = document.querySelector('.pixel-landscape');
  const paint = landscape?.getContext('2d');
  const stickers = [...document.querySelectorAll('.pixel-sticker')].map(canvas => ({
    canvas,
    context: canvas.getContext('2d'),
    index: Number(canvas.dataset.creature),
  }));
  const creatures = [
    ['..O.....O..','.ORO...ORO.','.OROOOOORO.','.ORRRRRRRO.','ORRFFFFFRRO','ORFOFFFOFRO','ORFFFFFFFRO','.ORRRRRRRO.','..ORORORO..'],
    ['...OOOOO...','..OLLLLLO..','.OLLLLLLLO.','OLLLWLLWLOO','OLLLOOO LLO','OLLFOWOF L O','OLFFFFFFFLO','.OLLLLLLLO.','..OLO.OLO..'].map(row => row.replaceAll(' ', '.')),
    ['...OOO.....','..OMMMO....','.OMMMMMOO..','OMMMMMMO O.','OMWMWMMOO..','OMMMMMO....','.OF FFOOO..','.OFFFFFO...','..OFOFO....'].map(row => row.replaceAll(' ', '.')),
  ];
  const colors = { O: '#37304d', R: '#e68977', L: '#a89ad1', M: '#65ad9c', F: '#ffe5be', W: '#fff8e9' };
  const doodles = [
    // Pixel sparkle
    ['..Y..','..Y..','YYYYY','..Y..','..Y..'],
    // Pixel heart
    ['.PP.PP.','PPPPPPP','PPPPPPP','.PPPPP.','..PPP..','...P...'],
    // Pixel code bracket / diamond
    ['..C..','.C.C.','C...C','.C.C.','..C..'],
    // Pixel lightning bolt
    ['...YY','..YY.','.YYY.','YYYY.','..YY.','.Y...'],
    // Pixel music note
    ['..MMM','..M.M','..M.M','.MM.M','MMM..'],
    // Pixel rocket
    ['..W..','.WWW.','WRWRW','.WWW.','.O.O.'],
    // Pixel ghost buddy
    ['.LLL.','LLLLL','LWLWL','LLLLL','L.L.L'],
    // Pixel coffee cup
    ['.W.W.','OOOOO','OWWWO','OOOOO','.OOO.'],
  ];
  const doodleColors = {
    Y: '#ffd97d', P: '#f4a7c8', C: '#8be9fd', M: '#c9a6ff',
    W: '#ffffff', R: '#e68977', O: '#ff9f68', L: '#a89ad1',
  };

  function mountAmbientPixels() {
    const targets = [
      { sel: '#about', spots: [{ top: '12%', right: '5%', idx: 6 }, { bottom: '18%', left: '3%', idx: 0 }] },
      { sel: '#sakhi', spots: [{ top: '14%', left: '4%', idx: 2 }, { bottom: '16%', right: '4%', idx: 3 }] },
      { sel: '#open-source', spots: [{ top: '18%', left: '3%', idx: 7 }, { bottom: '10%', right: '5%', idx: 0 }] },
      { sel: '#work', spots: [{ top: '14%', left: '5%', idx: 0 }, { top: '16%', right: '5%', idx: 4 }, { bottom: '20%', left: '6%', idx: 5 }, { bottom: '20%', right: '6%', idx: 1 }] },
      { sel: '#skills', spots: [{ top: '12%', right: '6%', idx: 2 }, { bottom: '14%', left: '4%', idx: 3 }] },
      { sel: '#experience', spots: [{ bottom: '14%', right: '5%', idx: 5 }, { top: '20%', left: '3%', idx: 0 }] },
      { sel: '#certificates', spots: [
        { top: '8%', left: '2.5%', idx: 1 },
        { top: '16%', right: '4%', idx: 0 },
        { top: '44%', left: '3%', idx: 5 },
        { top: '46%', right: '3%', idx: 3 },
        { bottom: '18%', left: '4.5%', idx: 2 },
        { bottom: '12%', right: '5%', idx: 6 },
      ] },
      { sel: '.showcase-footer', spots: [{ top: '18%', left: '4%', idx: 7 }, { top: '24%', right: '6%', idx: 0 }] },
    ];
    const items = [];
    targets.forEach(({ sel, spots }) => {
      const host = document.querySelector(sel);
      if (!host) return;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      spots.forEach((spot, sIdx) => {
        const canvas = document.createElement('canvas');
        canvas.className = 'ambient-pixel-doodle';
        canvas.width = 24;
        canvas.height = 24;
        canvas.setAttribute('aria-hidden', 'true');
        if (spot.top) canvas.style.top = spot.top;
        if (spot.bottom) canvas.style.bottom = spot.bottom;
        if (spot.left) canvas.style.left = spot.left;
        if (spot.right) canvas.style.right = spot.right;
        canvas.style.setProperty('--doodle-delay', `${(sIdx * 0.7 + spot.idx * 0.3).toFixed(2)}s`);
        host.appendChild(canvas);
        items.push({ canvas, context: canvas.getContext('2d'), idx: spot.idx });
      });
    });
    return items;
  }

  const ambientDoodles = mountAmbientPixels();
  function drawDoodle({ canvas, context, idx }) {
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const sprite = doodles[idx % doodles.length];
    const ox = Math.floor((canvas.width - sprite[0].length * 3) / 2);
    const oy = Math.floor((canvas.height - sprite.length * 3) / 2);
    sprite.forEach((row, dy) => [...row].forEach((ch, dx) => {
      const c = doodleColors[ch];
      if (!c) return;
      context.fillStyle = c;
      context.fillRect(ox + dx * 3, oy + dy * 3, 3, 3);
    }));
  }
  ambientDoodles.forEach(drawDoodle);

  const visible = new Set();
  let lastFrame = -1;
  let frame = 0;
  function rect(color, x, y, w, h, context = paint) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }
  function drawCreature(context, index, x, y) {
    creatures[index].forEach((row, dy) => [...row].forEach((pixel, dx) => {
      if (colors[pixel]) rect(colors[pixel], x + dx * 2, y + dy * 2, 2, 2, context);
    }));
  }
  function drawSticker({ canvas, context, index }, time) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    const bob = Math.floor(time / 250 + index) % 2;
    drawCreature(context, index, 5, 8 - bob);
    if ((Math.floor(time / 380) + index) % 3 !== 0) {
      rect('#c19bcb', 27, 5, 5, 1, context);
      rect('#c19bcb', 29, 3, 1, 5, context);
    }
  }
  function scene(time) {
    if (!paint) return;
    paint.clearRect(0, 0, landscape.width, landscape.height);
    creatures.forEach((_, index) => {
      const x = 66 + 37 * index + Math.round(Math.sin(time / 850 + index) * 8);
      const y = 17 - (Math.floor(time / 165 + index) % 2);
      drawCreature(paint, index, x, y);
    });
    for (const [x, y] of [[52, 25], [121, 12], [169, 27]]) {
      if (Math.floor(time / 400 + x) % 3 === 0) continue;
      rect('#c19bcb', x - 2, y, 5, 1);
      rect('#c19bcb', x, y - 2, 1, 5);
    }
  }
  function animate(now) {
    if (!visible.size || motion.matches) return;
    if (now - lastFrame > 95) {
      if (visible.has(landscape)) scene(now);
      stickers.filter(({ canvas }) => visible.has(canvas)).forEach(sticker => drawSticker(sticker, now));
      lastFrame = now;
    }
    frame = requestAnimationFrame(animate);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (visible.size && !motion.matches) frame = requestAnimationFrame(animate);
    else {
      scene(0);
      stickers.forEach(sticker => drawSticker(sticker, 0));
    }
  }
  scene(0);
  stickers.forEach(sticker => drawSticker(sticker, 0));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      });
      refresh();
    });
    if (landscape) observer.observe(landscape);
    stickers.forEach(({ canvas }) => observer.observe(canvas));
    motion.addEventListener('change', refresh);
  }
})();
