(() => {
  const scene = document.querySelector('.footer-mascot-scene');
  const canvas = scene?.querySelector('canvas');
  const paint = canvas?.getContext('2d');
  if (!paint) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 6300;
  const impact = 2580;
  const reveal = 3060;
  const colors = {
    shell: '#30223c', cream: '#fff1d3', pupil: '#21172a',
    ember: ['#ff834e', '#f84c48'], violet: ['#e6a7ff', '#8f6dff'],
  };
  const sprite = [
    '..##........##..',
    '.#ab#......#ba#.',
    '.#abb######bba#.',
    '#abaaaaaaaaaabb#',
    '#abaaffffffaabb#',
    '#abaafpffpfaabb#',
    '#abaaffffffaabb#',
    '.#ababaaaaabb#..',
    '..##bbbbbbbb##..',
    '...##.#..#.##...',
  ];

  const sparks = Array.from({ length: 34 }, (_, index) => ({
    angle: index * 2.39996,
    speed: 27 + (index * 31 % 76),
    size: 2 + index % 4,
    color: ['#fff0be', '#ff9961', '#ed5149', '#c794ff'][index % 4],
  }));

  let visible = false;
  let frame = 0;
  let elapsed = 0;
  let previous = null;

  function rect(color, x, y, width, height = width) {
    paint.fillStyle = color;
    paint.fillRect(Math.round(x), Math.round(y), width, height);
  }

  function mascot(x, y, direction, shades) {
    sprite.forEach((row, dy) => [...row].forEach((pixel, dx) => {
      const color = { '#': colors.shell, a: shades[0], b: shades[1], f: colors.cream, p: colors.pupil }[pixel];
      if (color) rect(color, x + (direction === 1 ? dx : 15 - dx) * 3, y + dy * 3, 3);
    }));
  }

  function bolt(x, y, direction, color, size = 1) {
    rect(color, x - direction * 12 * size, y + 2, 8 * size, 2);
    rect(color, x - direction * 6 * size, y, 8 * size, 6);
    rect(colors.cream, x - 3 * size, y + 1, 7 * size, 4);
  }

  function draw(time) {
    paint.clearRect(0, 0, canvas.width, canvas.height);
    const charging = time >= 760 && time < 1390;
    const recoil = time >= 1390 && time < 1600;
    const still = reduceMotion.matches;
    const bob = !still && Math.floor(time / 240) % 2 === 0 ? 2 : 0;
    rect('#452c47', 14, 111, 54, 2);
    rect('#452c47', 172, 111, 54, 2);
    mascot(17 - (recoil ? 4 : 0), 81 - bob, 1, colors.ember);
    mascot(175 + (recoil ? 4 : 0), 81 - (still ? 0 : 2 - bob), -1, colors.violet);

    if (charging) {
      const size = 2 + Math.floor((time - 760) / 100);
      bolt(69, 91, 1, colors.ember[0], size / 4);
      bolt(171, 91, -1, colors.violet[0], size / 4);
    }

    if (time >= 1390 && time < impact) {
      const progress = (time - 1390) / (impact - 1390);
      const y = 91 - Math.sin(progress * Math.PI / 2) * 30;
      bolt(69 + progress * 51, y, 1, colors.ember[0]);
      bolt(171 - progress * 51, y, -1, colors.violet[0]);
    }

    if (time >= impact) {
      const progress = Math.min(1, (time - impact) / 1250);
      if (progress < 1) {
        paint.globalAlpha = 1 - progress;
        if (progress < .34) {
          const radius = 6 + progress * 70;
          rect('#ff6c50', 120 - radius, 64 - radius / 3, radius * 2, radius * .67);
          rect('#ffae72', 120 - radius / 3, 64 - radius, radius * .67, radius * 2);
          rect(colors.cream, 114, 58, 12);
        }
        for (const spark of sparks) {
          const distance = spark.speed * progress;
          rect(spark.color, 120 + Math.cos(spark.angle) * distance,
            64 + Math.sin(spark.angle) * distance * .67, spark.size);
        }
        paint.globalAlpha = 1;
      }
      if (time >= reveal) {
        for (const [x, y] of [[53, 45], [187, 40], [80, 16], [160, 18], [116, 104]]) {
          rect('#ff9a70', x - 3, y, 7, 1);
          rect('#ff9a70', x, y - 3, 1, 7);
        }
      }
    }

    const phase = time >= reveal ? 'result' : time >= impact ? 'blast' : 'duel';
    if (scene.dataset.phase !== phase) scene.dataset.phase = phase;
  }

  function tick(now) {
    if (previous !== null) elapsed = (elapsed + Math.min(now - previous, 100)) % duration;
    previous = now;
    draw(elapsed);
    frame = requestAnimationFrame(tick);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    previous = null;
    if (reduceMotion.matches) draw(reveal + 1300);
    else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  draw(reveal + 1300);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }, { threshold: .15 }).observe(scene);
  } else {
    visible = true;
    refresh();
  }
  reduceMotion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
