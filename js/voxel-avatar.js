(() => {
  const avatar = document.querySelector('.pixel-portrait');
  const canvas = avatar?.querySelector('.portrait-voxel');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const voxels = new Map();
  const key = (x, y, z) => `${x},${y},${z}`;
  const photo = avatar.querySelector('img');

  function buildPortrait() {
    if (!photo.naturalWidth) return;
    const sample = document.createElement('canvas');
    const columns = sample.width = 68;
    const rows = sample.height = 50;
    const input = sample.getContext('2d');
    input.drawImage(photo, photo.naturalWidth * .16, photo.naturalHeight * .015,
      photo.naturalWidth * .71, photo.naturalHeight * .94, 0, 0, columns, rows);
    const { data } = input.getImageData(0, 0, columns, rows);

    // Keep the photo as the front surface. Give the face and shoulders shallow
    // depth so the same portrait gains visible block sides when it turns.
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const offset = (row * columns + col) * 4;
        if (data[offset + 3] < 95) continue;
        const x = col - Math.floor(columns / 2);
        const y = rows - row - 1;
        const across = (x - 1.5) / 21;
        const head = Math.max(0, 1 - ((row - 19) / 23) ** 2);
        const nose = 3 * Math.exp(-((x - 1.5) ** 2 / 14 + (row - 23) ** 2 / 17));
        const front = Math.round(2 + Math.sqrt(Math.max(0, 1 - across ** 2)) * head * 5 + nose);
        const color = [0, 1, 2].map(channel => Math.round(data[offset + channel] / 7) * 7);

        for (let z = front - 3; z <= front; z++) {
          voxels.set(key(x, y, z), { x, y, z, color });
        }
      }
    }
    const normals = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const faces = [];
    for (const { x, y, z, color } of voxels.values()) {
      normals.forEach((normal, axis) => {
        const [nx, ny, nz] = normal;
        if (voxels.has(key(x + nx, y + ny, z + nz))) return;
        const center = [x + nx / 2, y + ny / 2, z + nz / 2];
        const plane = [0, 1, 2].filter(i => i !== Math.floor(axis / 2));
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
          const point = [...center];
          point[plane[0]] += a * .5;
          point[plane[1]] += b * .5;
          return point;
        });
        const light = nz === 1 ? 1 : ny === 1 ? 1.08 : nx === -1 ? .87 : .76;
        const shade = color.map(value => Math.min(255, Math.round(value * light)));
        faces.push({ axis, center, corners, color: `rgb(${shade.join(',')})` });
      });
    }

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pitch = .05;
    const pitchCos = Math.cos(pitch);
    const pitchSin = Math.sin(pitch);
    let visible = false;
    let frame = 0;
    let lastFrame = 0;

    function render(time) {
      const yaw = motion.matches ? 0 : Math.sin(time / 2350) * .27;
      const sine = Math.sin(yaw);
      const cosine = Math.cos(yaw);
      const scale = 4.05;
      const facing = normals.map(([x, y, z]) => (z * cosine - x * sine) * pitchCos + y * pitchSin > .001);
      const depth = ([x, y, z]) => (z * cosine - x * sine) * pitchCos + y * pitchSin;

      function project([x, y, z]) {
        const horizontal = x * cosine + z * sine;
        const vertical = y * pitchCos - (z * cosine - x * sine) * pitchSin;
        return [canvas.width / 2 + horizontal * scale, canvas.height - 19 - vertical * scale];
      }

      context.clearRect(0, 0, canvas.width, canvas.height);
      const shadow = context.createRadialGradient(0, 0, 2, 0, 0, 110);
      shadow.addColorStop(0, '#34294446');
      shadow.addColorStop(1, '#34294400');
      context.save();
      context.translate(canvas.width / 2, canvas.height - 20);
      context.scale(1, .075);
      context.fillStyle = shadow;
      context.fillRect(-110, -110, 220, 220);
      context.restore();

      const ordered = faces.filter(face => facing[face.axis])
        .map(face => ({ face, depth: depth(face.center) }))
        .sort((a, b) => a.depth - b.depth);

      for (const { face } of ordered) {
        const points = face.corners.map(project);
        context.beginPath();
        context.moveTo(...points[0]);
        points.slice(1).forEach(point => context.lineTo(...point));
        context.closePath();
        context.fillStyle = context.strokeStyle = face.color;
        context.lineWidth = .55;
        context.stroke();
        context.fill();
      }
    }

    function tick(time) {
      if (time - lastFrame > 40) {
        render(time);
        lastFrame = time;
      }
      frame = requestAnimationFrame(tick);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      if (visible && !motion.matches) frame = requestAnimationFrame(tick);
      else render(0);
    }

    render(0);
    avatar.classList.add('is-pixelated');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        refresh();
      }).observe(avatar);
      motion.addEventListener('change', refresh);
    }
  }

  if (photo.complete) buildPortrait();
  else photo.addEventListener('load', buildPortrait, { once: true });
})();
