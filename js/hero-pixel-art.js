(() => {
  const titleEl = document.getElementById('hero-title');
  const heroCover = document.querySelector('.hero-cover');
  if (!titleEl || !heroCover) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const text = titleEl.textContent.trim();
  if (!text) return;

  const wrap = document.createElement('span');
  wrap.className = 'hero-title-wrap';
  wrap.textContent = text;
  titleEl.replaceChildren(wrap);

  // Palette matching the portfolio's pixel creatures & gradient accents
  const PAL = {
    K: '#16151f', // crisp dark outline
    W: '#ffffff', // pure highlight
    C: '#e8edf5', // cool white
    L: '#ab9cff', // lavender
    P: '#f7acd8', // pink
    O: '#ffc799', // warm peach
    Y: '#ffd97d', // gold star
    M: '#94d1cb', // mint teal
    G: '#88d474', // leaf green
    D: '#4e9c4a', // deep green
    B: '#8be9fd', // cyan
    R: '#ef7d73', // coral flame
    T: '#c9885c', // terracotta / wood
  };

  // Multi-frame crisp pixel sprites positioned on the visible letters of PORTFOLIO
  const SPRITES = [
    {
      id: 'cat-p',
      // Perched directly on top bar of "P"
      style: { left: '4.5%', bottom: '81.5%', width: 'clamp(34px, 4.6vw, 66px)' },
      frames: [
        [
          '..KK....KK..',
          '.KLPK..KPLK.',
          '.KLLKKKKLLK.',
          '.KLLLLLLLLK.',
          '.KLWKLLKWLK.',
          '.KLLLPPLLLK.',
          '..KKKKKKKK..',
          '.KLLLLLLLLK.',
          '.KLLLLLLLLK.KK.',
          '.KLLKLLKLLKKLLK',
          '..KK....KK..KK.',
        ],
        [
          '..KK....KK..',
          '.KLPK..KPLK.',
          '.KLLKKKKLLK.',
          '.KLLLLLLLLK.',
          '.KLKKLLKKLK.',
          '.KLLLPPLLLK.',
          '..KKKKKKKK..',
          '.KLLLLLLLLK.',
          '.KLLLLLLLLK..KK',
          '.KLLKLLKLLKKLLK',
          '..KK....KK.KK..',
        ],
      ],
    },
    {
      id: 'cloud-o-left',
      // Resting above the first "O" with twinkling star
      style: { left: '17.2%', bottom: '83.5%', width: 'clamp(38px, 5vw, 72px)' },
      frames: [
        [
          '.........Y.....',
          '........YYY....',
          '...KKKK..Y.....',
          '..KWWWWKK......',
          '.KWWWWWWWK.....',
          'KWWWWWWWWWWKK..',
          'KWWCCCCCCWWWWK.',
          '.KKKKKKKKKKKK..',
        ],
        [
          '...............',
          '.........Y.....',
          '...KKKK........',
          '..KWWWWKK......',
          '.KWWWWWWWK.....',
          'KWWWWWWWWWWKK..',
          'KWWCCCCCCWWWWK.',
          '.KKKKKKKKKKKK..',
        ],
      ],
    },
    {
      id: 'rocket-r',
      // Peeking on top-right of "R" with flickering flame
      style: { left: '29.8%', bottom: '80.5%', width: 'clamp(30px, 3.9vw, 56px)' },
      frames: [
        [
          '....KK....',
          '...KWWK...',
          '..KWWWWK..',
          '..KWBBWK..',
          '.KKWWWWKK.',
          'KLPWWWWPLK',
          'KLPWWWWPLK',
          'KK.KKKK.KK',
          '...RYYR...',
          '....RR....',
        ],
        [
          '....KK....',
          '...KWWK...',
          '..KWWWWK..',
          '..KWBBWK..',
          '.KKWWWWKK.',
          'KLPWWWWPLK',
          'KLPWWWWPLK',
          'KK.KKKK.KK',
          '...OYRO...',
          '...R..R...',
        ],
      ],
    },
    {
      id: 'mug-l',
      // Cozy steaming coffee cup sitting right on the lower shelf of "L"
      style: { left: '70.4%', bottom: '30.5%', width: 'clamp(28px, 3.6vw, 52px)' },
      frames: [
        [
          '..C...C..',
          '...C...C.',
          '..C...C..',
          '.KKKKKK..',
          'KTTTTTTKK',
          'KTWWWWKTK',
          'KTTTTTTKK',
          'KTTTTTTK.',
          '.KKKKKK..',
        ],
        [
          '...C...C.',
          '..C...C..',
          '...C...C.',
          '.KKKKKK..',
          'KTTTTTTKK',
          'KTWWWWKTK',
          'KTTTTTTKK',
          'KTTTTTTK.',
          '.KKKKKK..',
        ],
      ],
    },
    {
      id: 'bird-i',
      // Tiny fluttering pixel bird perched right on top of "I"
      style: { left: '78.8%', bottom: '81.5%', width: 'clamp(28px, 3.7vw, 54px)' },
      frames: [
        [
          '...KK......',
          '..KBBKK....',
          '.KBBBBWK...',
          'KBBBBBBKKO.',
          '.KBBBBBBK..',
          '..KBBBBK...',
          '...KKKK....',
          '...K..K....',
        ],
        [
          '.....KK....',
          '...KKWWK...',
          '..KBBBBKK..',
          'KBBBBBBKKO.',
          '.KBBBBBBK..',
          '..KBBBBK...',
          '...KKKK....',
          '...K..K....',
        ],
      ],
    },
    {
      id: 'sakhi-o-right',
      // Cute Sakhi-inspired pixel buddy & floating heart perched on the final "O"
      style: { left: '89.6%', bottom: '81.5%', width: 'clamp(36px, 4.7vw, 68px)' },
      frames: [
        [
          '..........PP.PP.',
          '..KKKKK...PPPPP.',
          '.KWWWWWK...PPP..',
          'KWWKWWKWK...P...',
          'KWWWWWWWK.......',
          'KWWWPWWWK.......',
          'KWWWWWWWK.......',
          '.KW.K.WK........',
        ],
        [
          '..........PP.PP.',
          '..KKKKK...PPPPP.',
          '.KWWWWWK...PPP..',
          'KWWLWWLWK...P...',
          'KWWWWWWWK.......',
          'KWWWPWWWK.......',
          'KWWWWWWWK.......',
          '.KW.K.WK........',
        ],
      ],
    },
    {
      id: 'sprout-o-bottom',
      // Tiny pixel leaf sprout growing on the bottom-right curve of the final "O"
      style: { left: '93.2%', top: '79%', width: 'clamp(24px, 3.1vw, 44px)' },
      frames: [
        [
          '.KK....KK.',
          'KGGK..KGGK',
          'KGDKKKKDGK',
          '.KK.GG.KK.',
          '....GG....',
          '..KTTTTK..',
          '..KTTTTK..',
          '...KKKK...',
        ],
        [
          '..KK..KK..',
          '.KGGKKGGK.',
          '.KGDKKDGK.',
          '..KKGGKK..',
          '....GG....',
          '..KTTTTK..',
          '..KTTTTK..',
          '...KKKK...',
        ],
      ],
    },
  ];

  const mounted = SPRITES.map((sprite, idx) => {
    const rows = sprite.frames[0];
    const h = rows.length;
    const w = Math.max(...rows.map((r) => r.length));
    const scale = 3;

    const canvas = document.createElement('canvas');
    canvas.className = `hero-letter-sprite hero-letter-sprite--${sprite.id}`;
    canvas.width = w * scale;
    canvas.height = h * scale;
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, sprite.style);
    canvas.style.setProperty('--sprite-delay', `${(idx * 0.35).toFixed(2)}s`);
    wrap.appendChild(canvas);

    return { canvas, ctx: canvas.getContext('2d'), frames: sprite.frames, w, h, scale };
  });

  function drawFrame(item, frameIdx) {
    const { ctx, frames, scale, canvas } = item;
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const grid = frames[frameIdx % frames.length];
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = PAL[row[x]];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    });
  }

  mounted.forEach((item) => drawFrame(item, 0));

  let visible = true;
  let timer = 0;
  let tick = 0;

  function startLoop() {
    clearInterval(timer);
    if (motion.matches || !visible || document.hidden) return;
    timer = setInterval(() => {
      tick = (tick + 1) % 2;
      mounted.forEach((item) => drawFrame(item, tick));
    }, 520);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) startLoop();
      else clearInterval(timer);
    }, { threshold: 0.05 }).observe(heroCover);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(timer);
    else startLoop();
  });
  motion.addEventListener?.('change', () => {
    if (motion.matches) {
      clearInterval(timer);
      mounted.forEach((item) => drawFrame(item, 0));
    } else {
      startLoop();
    }
  });

  startLoop();
})();
