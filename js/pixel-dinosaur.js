(() => {
  const canvas = document.querySelector('.pixel-dinosaur');
  const paint = canvas?.getContext('2d');
  if (!paint) return;

  const voxels = new Map();
  const key = (x, y, z) => `${x},${y},${z}`;
  const place = (x, y, z, color) => voxels.set(key(x, y, z), { x, y, z, color });
  const bone = [228, 216, 190];
  const warm = [248, 224, 177];
  const aged = [164, 165, 172];

  function volume([cx, cy, cz], [rx, ry, rz], color, hollow = 0) {
    for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
        for (let z = Math.ceil(cz - rz); z <= cz + rz; z++) {
          const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
          if (d <= 1 && d >= hollow) place(x, y, z, color);
        }
      }
    }
  }

  function segment([x0, y0, z0], [x1, y1, z1], r, color) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      volume([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t], [r, r, r], color);
    }
  }

  // Full dinosaur skeleton facing right (+X = head, -X = tail, +Y = up)
  // 1. Tail vertebrae (-26 to -7)
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const x = -25 + i * 1.15;
    const y = 3.5 + Math.sin(t * Math.PI * 0.9) * 3.2 - (1 - t) * 2.5;
    const r = 0.75 + t * 0.95;
    volume([x, y, 0], [1.05, r, r], i % 3 === 0 ? aged : bone);
    if (i > 3 && i % 2 === 0) place(Math.round(x), Math.round(y + r + 0.8), 0, aged);
  }

  // 2. Torso spine & full curved ribcage (-7 to +5)
  for (let i = 0; i < 11; i++) {
    const x = -7 + i * 1.15;
    const y = 2.5 + Math.sin((i / 10) * Math.PI) * 1.4;
    volume([x, y, 0], [1.2, 1.35, 1.45], i % 2 === 0 ? bone : aged);
    if (i >= 1 && i <= 8 && i % 2 === 1) {
      const ribDepth = 4.6 - Math.abs(i - 4.5) * 0.48;
      volume([Math.round(x), y - 2.6, 0], [0.85, 3.8, ribDepth], bone, 0.58);
    }
  }

  // 3. Pelvis & shoulder girdle
  volume([-6.5, 0.5, 0], [2.4, 2.2, 3.2], aged);
  volume([4.2, 0.4, 0], [1.6, 2.0, 3.0], aged);

  // 4. Hind legs (left & right) with thighs, knees, shins, and 3-toed feet
  for (const side of [-1, 1]) {
    const z = 2.9 * side;
    segment([-6.5, 0.5, z], [-3.8, -5.2, z], 1.15, bone);
    segment([-3.8, -5.2, z], [-6.8, -11.2, z], 0.95, aged);
    segment([-6.8, -11.2, z], [-5.2, -15.6, z], 0.85, bone);
    // Foot & claws
    segment([-5.2, -15.6, z], [-2.2, -16.2, z], 0.75, warm);
    place(-2, -16, z - 1 * side, warm);
    place(-2, -16, z + 1 * side, warm);
  }

  // 5. Forelimbs (arms)
  for (const side of [-1, 1]) {
    const z = 2.8 * side;
    segment([4.5, 0.0, z], [7.2, -3.5, z], 0.75, bone);
    segment([7.2, -3.5, z], [9.0, -5.6, z], 0.65, warm);
  }

  // 6. S-curved neck (+5 to +11)
  for (let i = 0; i < 6; i++) {
    const x = 5.2 + i * 1.05;
    const y = 3.2 + i * 1.25;
    volume([x, y, 0], [1.15, 1.15, 1.4], i % 2 === 0 ? bone : aged);
  }

  // 7. Skull, snout, open lower jaw, teeth & glowing amber eye socket
  volume([12.8, 12.2, 0], [4.2, 3.4, 3.2], bone);
  volume([17.5, 12.6, 0], [4.6, 2.3, 2.5], bone);
  volume([15.2, 8.2, 0], [5.4, 1.25, 2.3], aged); // lower jaw
  volume([10.5, 10.2, 0], [1.8, 2.2, 2.6], bone); // jaw hinge
  for (const side of [-1, 1]) {
    for (let tx = 13; tx <= 21; tx += 2) {
      place(tx, 10, 2 * side, warm);
      if (tx < 20) place(tx + 1, 9, 2 * side, warm);
    }
    // Eye socket + amber spark
    for (let x = 11; x <= 14; x++) {
      for (let y = 12; y <= 14; y++) {
        for (let z = 2; z <= 4; z++) voxels.delete(key(x, y, z * side));
        place(x, y, 1 * side, [44, 38, 52]);
      }
    }
    place(12, 13, 2 * side, [249, 168, 98]);
  }

  const sides = [
    { normal: [-1, 0, 0], u: 1, v: 2, light: .56 },
    { normal: [1, 0, 0], u: 1, v: 2, light: .85 },
    { normal: [0, -1, 0], u: 0, v: 2, light: .45 },
    { normal: [0, 1, 0], u: 0, v: 2, light: 1.12 },
    { normal: [0, 0, -1], u: 0, v: 1, light: .65 },
    { normal: [0, 0, 1], u: 0, v: 1, light: .98 },
  ];
  const faces = [];
  for (const { x, y, z, color } of voxels.values()) {
    for (const { normal, u, v, light } of sides) {
      if (voxels.has(key(x + normal[0], y + normal[1], z + normal[2]))) continue;
      const center = [x + normal[0] / 2, y + normal[1] / 2, z + normal[2] / 2];
      const points = [[-.51, -.51], [.51, -.51], [.51, .51], [-.51, .51]].map(([a, b]) => {
        const point = [...center];
        point[u] += a;
        point[v] += b;
        return point;
      });
      const shade = light * (.935 + .026 * ((x * x + y * y + z * z) % 4));
      const rgb = color.map(channel => Math.min(255, Math.round(channel * shade)));
      faces.push({ normal, center, points, fill: `rgb(${rgb.join(',')})` });
    }
  }

  function render(yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const transform = ([x, y, z]) => {
      const depth = z * cy - x * sy;
      return [x * cy + z * sy, y * cp - depth * sp, y * sp + depth * cp];
    };
    const visible = faces.filter(face => transform(face.normal)[2] > .001)
      .map(face => ({ face, depth: transform(face.center)[2] }))
      .sort((a, b) => a.depth - b.depth);
    paint.clearRect(0, 0, canvas.width, canvas.height);
    for (const { face } of visible) {
      paint.fillStyle = face.fill;
      paint.beginPath();
      face.points.forEach((point, index) => {
        const [x, y] = transform(point);
        const screenX = 188 + x * 5.8;
        const screenY = 132 - y * 5.8;
        if (index === 0) paint.moveTo(screenX, screenY);
        else paint.lineTo(screenX, screenY);
      });
      paint.closePath();
      paint.fill();
    }
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  render(-.36, .16);
  motion.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    render(-.36, .16);
  });
  addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
    const x = (event.clientX - bounds.left - bounds.width / 2) / Math.max(bounds.width, 1);
    const y = (event.clientY - bounds.top - bounds.height / 2) / Math.max(bounds.height, 1);
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => render(-.36 + Math.atan(x) * .72, .16 - Math.atan(y) * .48));
  }, { passive: true });
})();
