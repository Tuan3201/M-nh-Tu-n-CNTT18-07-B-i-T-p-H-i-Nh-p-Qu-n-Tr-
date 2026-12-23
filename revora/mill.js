// Nhà máy Đông. Trục di chuyển xuyên xưởng luôn chừa trống ở giữa.
const millLabels = [],
  millRoofs = [],
  millMotion = [],
  millCargo = new Map(),
  turbines = [];
function carrierPosition(i, p) {
  const q = eastHalls[i];
  if (i === 4) {
    const x = 100 - 39.4 * smooth((p - 0.22) / 0.43);
    const y = 7.6 * smooth(p / 0.22) * smooth((0.86 - p) / 0.21);
    return { x, z: 65 + 5.25 * smooth((p - 0.86) / 0.14), y };
  }
  const next = eastHalls[i + 1],
    t = smooth((p - 0.62) / 0.38);
  return { x: q.x + (next.x - q.x) * t, z: q.z + (next.z - q.z) * t, y: 0 };
}
function millShelf(g, x, z, col, mode) {
  const o = group(g, x, 0, z);
  shadow(o, 0, 0.4, 8, 3);
  for (const k of [-1, 0, 1]) box(o, k * 3, 2.33, 0, 0.15, 4.66, 1.7, ink);
  for (let k = 0; k < 4; k++) {
    box(o, 0, 0.15 + 1.36 * k, 0, 6.4, 0.18, 1.8, k % 2 ? iron : col);
    if (k === 3) break;
    for (let a = 0; a < 4; a++) {
      const u = (a - 1.5) * 1.49,
        h = 0.8 + 1.36 * k;
      if (mode === 2) {
        cyl(o, u, h, 0, 0.58, 1.4, black, 'z');
        cyl(o, u, h, 0.716, 0.34, 0.045, iron, 'z');
      } else if (mode === 1) {
        cyl(o, u, h, 0, 0.53, 1.03, enamels[(k * 4 + a + 4) % 8][1]);
        cyl(o, u, h + 0.5, 0, 0.55, 0.09, white);
      } else {
        box(o, u, h, 0, 1.26, 1.06, 1.46, (a + k) % 3 ? 0xcf8753 : col);
        box(o, u, h, 0.74, 0.55, 0.3, 0.02, white);
      }
    }
  }
}
function millHall(i) {
  const q = eastHalls[i],
    f = finishes[i + 15],
    col = q.color;
  const g = object(batch, q.x, 0, q.z, 'hall', i + 3, q.name);
  box(g, 0, -0.2, 0, 39, 0.38, 30, 0x253f57);
  floor(g, 0, 0, 38.9, 29.96, 0.006, tiling(f.tile, f.edge, 20, 15, f));
  for (const s of [-1, 1]) {
    box(g, s * 19.36, 0.09, 0, 0.28, 0.2, 30, col);
    box(g, 0, 0.06, s * 14.89, 38.9, 0.17, 0.22, col);
    for (const z of [-10, -5, 5, 10]) {
      box(g, s * 19.18, 2.9, z, 0.47, 5.8, 0.51, iron);
      box(g, s * 19.18, 1, z, 0.54, 1.88, 0.58, col);
    }
    for (const j of [-1, 1]) {
      box(g, s * 19.15, 1.2, j * 9.12, 0.27, 2.4, 11.5, white);
      box(g, s * 19.15, 2.48, j * 9.12, 0.36, 0.18, 11.5, col);
      box(g, s * 11.05, 0.49, j * 14.69, 16.5, 0.95, 0.23, white);
      box(g, s * 11.05, 0.99, j * 14.69, 16.6, 0.11, 0.32, col);
    }
    for (let j = -1; j <= 1; j++) {
      const x = s * 15 + j * 2;
      box(g, x, 1.25, 10.8, 1.88, 2.5, 1.25, j === 1 ? col : iron);
      for (let k = 0; k < 4; k++) box(g, x, 0.4 + 0.54 * k, 11.44, 1.68, 0.425, 0.06, j === 1 ? iron : col);
    }
    millShelf(g, s * 13.7, -10, col, i);
    // Bàn điều khiển.
    box(g, s * 7, 0.6, 3.65, 3.1, 1.2, 1.11, ink);
    box(g, s * 7, 1.25, 3.65, 3.2, 0.15, 1.21, col);
    pc(group(g, 0, 0.22, 0), s * 7, 3.65);
    shadow(g, s * 7, 3.65, 4, 2.5);
    for (let j = 0; j < 11; j++) {
      box(g, s * 16.8, 0.024, -5 + j * 1.13, 1, 0.025, 0.49, white);
    }
  }
  // Vách kính và khung thép.
  for (const s of [-1, 1]) {
    box(g, s * 11.11, 2.91, -14.62, 16.51, 5.82, 0.4, 0x3d586c);
    box(g, s * 11.11, 3.39, -14.38, 16.5, 3, 0.06, 0x79bbd0);
    box(g, s * 11.11, 1.26, -14.33, 16.5, 0.68, 0.15, col);
    for (let j = 0; j < 8; j++) box(g, s * (3.1 + j * 2.28), 3.4, -14.28, 0.14, 3.2, 0.14, ink);
    for (let j = 0; j < 5; j++) {
      const x = s * (3.7 + j * 3.3);
      box(g, x, 6.6, -14.62, 0.16, 1.9, 0.19, ink);
      box(g, x, 6.65, -14.62, 0.17, 3.62, 0.17, ink).rotation.z = s * (j % 2 ? -1.11 : 1.11);
    }
  }
  for (const y of [5.72, 7.49]) box(g, 0, y, -14.6, 39.3, 0.33, 0.58, col);
  board(g, 0, 6.72, -14.22, 13.45, 2.91, 'REVORA   /   ' + q.letter, q.code, f.deep);
  board(g, -9, 0.052, 11.12, 9.7, 2.69, q.letter + '   /   ' + q.code, '', f.deep, true);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      let x = s * (4.7 + j * 0.77);
      box(g, x, 0.061, -6, 0.32, 0.04, 1.07, col).rotation.y = -0.54;
    }
  }
  // Thiết bị riêng cho mỗi xưởng.
  for (const s of [-1, 1]) {
    const x = s * 13;
    if (i === 1) {
      for (let j = 0; j < 3; j++) {
        let z = -5.49 + j * 2.67;
        cyl(g, x, 1.95, z, 1.16, 3.9, iron);
        cyl(g, x, 2.3, z, 1.18, 1.85, enamels[j + (s > 0 ? 3 : 0)][1]);
        cyl(g, x, 4, z, 1.08, 0.19, white);
        cyl(g, x, 4.43, z, 0.16, 0.7, ink);
      }
      box(g, x, 4.79, -2.82, 0.34, 0.34, 5.7, ink);
    } else if (i === 0 || i === 2) {
      for (let j = 0; j < 2; j++) {
        let z = -5.6 + j * 9.5;
        box(g, x, 1.2, z, 4.22, 2.4, 3.41, iron);
        box(g, x, 2.46, z, 4.36, 0.21, 3.6, col);
        for (let n = 0; n < 3; n++) {
          if (i === 0) cyl(g, x + 1.2 * (n - 1), 3, z, 0.5, 2.9, 0x9caebe, 'z');
          else {
            cyl(g, x + 1.2 * (n - 1), 3, z, 0.55, 2.85, black, 'z');
            cyl(g, x + 1.2 * (n - 1), 3, z + 1.45, 0.31, 0.06, iron, 'z');
          }
        }
      }
    } else if (i === 3) {
      box(g, x, 1, -5.3, 7.6, 2, 3.8, ink);
      box(g, x, 2.1, -5.3, 7.7, 0.23, 3.91, col);
      moto(g, x, 2.25, -5.3, s === 1 ? blue : red);
      box(g, x, 2.38, 3, 5.7, 4.76, 0.73, ink);
      board(g, x, 3.41, 3.4, 5.31, 1.51, s > 0 ? 'BRAKE' : 'DYNO', 'TEST BENCH', f.deep);
      for (let k = 0; k < 12; k++)
        box(g, x - 2.3 + k * 0.41, 1.3, 3.4, 0.25, 0.4 + Math.sin(k * 0.63) ** 2 * 1.67, 0.03, light(col));
    } else millShelf(g, x, -3, col, 0);
  }
  const roof = movable(scene, q.x, 7.91, q.z, 'hall', i + 3, q.name);
  if (i === 4) {
    // Chừa khe hở tại đầu ra của thang nâng.
    for (const s of [-1, 1]) box(roof, 0, 0, s * 9.17, 39.45, 0.57, 12.26, 0x30455d);
    box(roof, 11.24, 0, 0, 16.91, 0.57, 6.12, 0x30455d);
  } else box(roof, 0, 0, 0, 39.45, 0.57, 30.6, 0x30455d);
  for (let s of [-1, 1]) {
    box(roof, 0, -0.29, s * 15.2, 39.6, 0.39, 0.56, col);
    for (let j = 0; j < 8; j++) {
      if (i === 4 && s < 0) {
        for (const end of [-1, 1]) box(roof, s * (3 + j * 2.1), 0.37, end * 8.2, 1.39, 0.16, 10, 0x6c8aa5);
      } else box(roof, s * (3 + j * 2.1), 0.37, 0, 1.39, 0.16, 27, 0x6c8aa5);
    }
  }
  board(roof, 0, 0.6, i === 4 ? -8 : 0, 24, 6.3, 'REVORA   /   ' + q.letter, q.code, f.deep, true);
  merge(roof);
  millRoofs.push(roof);
  let label = document.createElement('button');
  label.className = 'maplabel shop millTag';
  label.dataset.a = 'hall';
  label.dataset.v = i + 3;
  label.innerHTML = '<b>' + q.letter + '</b><span>' + q.name + '</span>';
  label.title = q.name;
  label.style.setProperty('--deep', f.deep);
  label.style.setProperty('--t', f.glow);
  $('#labels').append(label);
  millLabels.push(label);
  return g;
}
function millMachines(g, i) {
  const q = eastHalls[i],
    col = q.color;
  const m = movable(scene, q.x, 0, q.z, 'hall', 3 + i, q.tool);
  if (i === 0 || i === 1) {
    // Tính góc của hai khớp theo vị trí đầu công tác.
    for (const s of [-1, 1]) {
      const x = s * 4.3,
        z = s * 2.1;
      cyl(g, x, 0.46, z, 1.36, 0.92, ink);
      cyl(g, x, 1.05, z, 1.14, 0.3, col);
      const base = group(m, x, 1.2, z),
        arm = group(base),
        fore = group(arm, 0, 3.14, 0);
      for (const [a, L] of [
        [arm, 3.14],
        [fore, 3.65],
      ]) {
        box(a, 0, L * 0.49, 0, 0.72, L, 0.76, col);
        box(a, 0, L * 0.5, 0.39, 0.29, L * 0.55, 0.046, ink);
        cyl(a, 0, 0, 0, 0.59, 1, iron, 'z');
        cyl(a, 0, 0, 0, 0.36, 1.08, white, 'z');
      }
      cyl(fore, 0, 3.58, 0, 0.32, 0.96, ink);
      const tip = group(fore, 0, 4.13, 0),
        dots = [];
      for (let k = 0; k < 12; k++) {
        const d = box(tip, 0, 0, 0, 0.064, 0.27, 0.064, light(k % 2 ? 0xfffcaa : 0xff8320));
        dots.push(d);
      }
      millMotion.push({
        i,
        move: (p, b, t) => {
          const f = b ? smooth(p / 0.12) * smooth((0.62 - p) / 0.13) : 0;
          const dx = f * (1.17 * Math.sin(p * 17) - x) + (1 - f) * (-s * 1.95);
          const dz = -z * f + (1 - f) * 0.5;
          const dy = (1 - f) * 2.9 + f * (0.84 + 0.37 * Math.sin(p * 21 + s));
          const r = Math.hypot(dx, dz),
            l = 3.14,
            k = 4.13;
          const a = Math.acos(Math.max(-1, Math.min(1, (r * r + dy * dy - l * l - k * k) / (2 * l * k))));
          base.rotation.y = -Math.atan2(dz, dx);
          arm.rotation.z = -Math.atan2(r, dy) + Math.atan2(k * Math.sin(a), l + k * Math.cos(a));
          fore.rotation.z = -a;
          tip.visible = f > 0.88;
          if (tip.visible)
            dots.forEach((d, j) => {
              const u = (t * 3 + j * 0.381) % 1;
              d.position.set(Math.cos(j * 2.4) * u * 0.72, u * 0.68, Math.sin(j * 2.4) * u * 0.72);
              d.rotation.z = j * 1.35;
              d.scale.y = 0.22 * (1 - u) + 0.035;
              if (i === 1) d.material = light(enamels[b.color][1]);
            });
        },
      });
    }
  } else if (i === 2 || i === 3) {
    const gantry = group(m);
    for (const s of [-1, 1]) {
      box(gantry, 0, 2.63, s * 2.7, 0.63, 5.26, 0.58, col);
      box(gantry, 0, 2.7, s * 2.39, 0.29, 4.8, 0.065, light(0x32edff));
      box(g, 0, 0.16, s * 2.7, 9, 0.24, 0.35, iron);
    }
    box(gantry, 0, 5.51, 0, 0.79, 0.62, 6.37, ink);
    box(gantry, 0, 5.2, 0, 0.85, 0.12, 5.95, col);
    const slider = group(gantry, 0, 5, 0);
    if (i === 2) {
      box(slider, 0, -0.48, 0, 3.48, 0.38, 1.36, gold);
      for (let s of [-1, 1]) box(slider, s * 1.51, -1.05, 0, 0.18, 1.26, 0.5, ink);
    } else {
      const glow = new T.MeshBasicMaterial({
        color: 0x1bffd2,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      });
      box(slider, 0, -2.41, 0, 0.04, 4.7, 4.52, glow);
    }
    millMotion.push({
      i,
      move: (p, b, t) => {
        const f = b ? smooth(p / 0.14) * smooth((0.62 - p) / 0.14) : 0;
        gantry.position.x = (1 - f) * 3.9 + (i === 3 ? Math.cos(p * 22) * 1.93 * f : 0);
        slider.position.y = i === 2 ? 5 - 1.48 * f : 5;
      },
    });
  } else {
    // Ray trên cao và hai đầu nâng hạ.
    const u = object(batch, 0, 0, 0, 'hall', 7, 'Tuyến chuyển xe K → F');
    for (const c of [70.25, 73.21, 76.17]) {
      box(u, 60.6, 0.044, c, 5.06, 0.05, 2.91, 0x263448);
      box(u, 60.6, 0.079, c - 1.42, 5.04, 0.05, 0.08, gold);
    }
    for (const x of [60.6, 100]) {
      for (const s of [-1, 1]) {
        // Chừa khoảng trống phía trước để xe rời thang mà không xuyên cột.
        const post = x === 60.6 && s === 1 ? x + 3.14 : x;
        if (post !== x) box(u, x + 1.57, 10.71, 67.1, 3.86, 0.49, 0.86, gold);
        box(u, post, 5.35, 65 + s * 2.1, 0.62, 10.7, 0.62, ink);
        box(u, post, 5.41, 65 + s * 1.74, 0.19, 10.3, 0.13, gold);
      }
      box(u, x, 10.71, 65, 0.94, 0.49, 5.07, gold);
    }
    for (const s of [-1, 1]) {
      const z = 65 + s * 1.65;
      box(u, 80.3, 7.57, z, 39.4, 0.47, 0.28, iron);
      box(u, 80.3, 9.09, z, 39.4, 0.26, 0.23, col);
      for (let k = 0; k < 20; k++)
        box(u, 61.58 + k * 1.97, 8.32, z, 0.18, 2.39, 0.18, col).rotation.z = (k % 2 ? 1 : -1) * 0.93;
    }
    board(u, 80, 8.39, 66.91, 11, 1.92, 'K   •   REVORA   •   F', '', '#173348');
  }
}
function millGrounds() {
  const g = object(batch, 122.5, 0, 27, 'mill', 0, 'Nhà máy phía Đông');
  box(g, 0, -0.76, 0, 90, 1.36, 109, 0x364a60);
  for (const s of [-1, 1]) {
    box(g, 44.5 * s, 0.14, 0, 0.58, 0.49, 109, 0xb2c7cc);
    box(g, 0, 0.14, 54.1 * s, 89.5, 0.49, 0.49, 0xb2c7cc);
    for (const z of [-18, 19]) {
      for (let k = -10; k <= 10; k++) box(g, k * 4, 0.005, z, 1.8, 0.065, 0.11, white);
      box(g, 0, 0, z + 2.56 * s, 88, 0.04, 0.14, gold);
    }
  }
  for (let k = -12; k <= 12; k++) box(g, 0, 0.065, k * 4.2, 0.14, 0.045, 2, white);
  // Lối đi của xe tự hành.
  for (let i = 0; i < 4; i++) {
    const a = eastHalls[i],
      b = eastHalls[i + 1],
      n = object(batch, (a.x + b.x) / 2, 0, (a.z + b.z) / 2, 'hall', 3 + i, a.tool);
    const len = Math.hypot(a.x - b.x, a.z - b.z);
    if (a.x === b.x) n.rotation.y = Math.PI / 2;
    box(n, 0, 0.063, 0, len, 0.064, 3.47, 0x263448);
    for (let s of [-1, 1]) box(n, 0, 0.11, s * 1.63, len, 0.04, 0.099, light(a.color));
    for (let k = -15; k <= 15; k += 2.5) box(n, k, 0.11, 0, 0.89, 0.035, 0.09, 0xa0cadb);
  }
  // Khu năng lượng.
  const p = object(batch, 145, 0, 65, 'energy', 0, 'Centrale solaire et éolienne');
  box(p, 0, -0.01, 0, 39, 0.16, 30, 0x3e8269);
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 8.43,
        z = j * 4.42 - 5;
      const plane = group(p, x, 1.56, z);
      plane.rotation.x = 0.37;
      box(plane, 0, 0, 0, 8.2, 0.16, 4.14, 0xa7c8de);
      for (let a = -2; a <= 2; a++)
        for (let b of [-1, 1]) box(plane, a * 1.61, 0.115, b * 1.01, 1.52, 0.12, 1.94, 0x164b86);
      box(p, x, 0.75, z, 0.32, 1.5, 0.36, iron);
    }
  for (let k = -1; k <= 1; k++) {
    const x = k * 12;
    cyl(p, x, 6.52, -11, 0.36, 13, white);
    cyl(p, x, 0.29, -11, 1.3, 0.58, iron);
    const rotor = movable(scene, 145 + x, 13, 55, 'energy', 0, 'Tua-bin gió');
    for (let j = 0; j < 3; j++) {
      const blade = group(rotor);
      blade.rotation.z = (j * 2 * Math.PI) / 3;
      box(blade, 0, 2.51, 0, 0.52, 5.12, 0.24, white);
      box(blade, 0, 5.02, 0, 0.53, 0.55, 0.27, red);
    }
    cyl(rotor, 0, 0, 0, 0.68, 1.21, ink, 'z');
    merge(rotor);
    turbines.push(rotor);
  }
  board(p, 0, 0.12, 12, 24, 3, 'REVORA  /  ENERGY', '', '#0b564a', true);
  const el = document.createElement('button');
  el.className = 'maplabel shop millTag';
  el.dataset.a = 'energy';
  el.innerHTML = '<b>⚡</b><span>Năng lượng</span>';
  el.style.setProperty('--t', '#7bf1b0');
  el.style.setProperty('--deep', '#127251');
  $('#labels').append(el);
  millLabels.push(el);
}
function buildMill() {
  eastHalls.forEach((q, i) => millMachines(millHall(i), i));
  millGrounds();
}
function makeCarrier(b) {
  const color = enamels[b.color][1],
    root = movable(scene, 0, 0, 0, 'watchBuild', b.id, serialOf(b) + ' · ' + productName(b));
  const g = group(root),
    frame = group(root, 0, 0.8, 0),
    cargo = group(root, 0, 0.8, 0);
  shadow(g, 0, 0, 6, 3.6, 0.15);
  box(g, 0, 0.42, 0, 4.51, 0.5, 2.4, ink);
  box(g, 0, 0.69, 0, 4.7, 0.21, 2.54, gold);
  box(g, 0, 0.78, 0, 4.33, 0.06, 2.32, 0x566b83);
  for (const s of [-1, 1]) {
    box(g, 0, 0.44, s * 1.211, 2, 0.11, 0.03, light(0x66f6ff));
    for (const a of [-1, 1]) {
      cyl(g, s * 1.54, 0.38, a * 1.14, 0.25, 0.18, black, 'z');
      cyl(g, s * 1.54, 0.38, a * 1.241, 0.11, 0.041, iron, 'z');
    }
    const z = s * 0.19;
    for (const [x, y, u, v] of [
      [-1, 0.45, 0, 0.46],
      [-1, 0.45, -0.58, 1.2],
      [-0.58, 1.2, 0.6, 1.4],
      [0, 0.46, 0.6, 1.4],
      [-0.58, 1.2, 0, 0.46],
      [0.59, 1.41, 1, 0.47],
    ]) {
      line(frame, [x, y, z], [u, v, z], 0.069, 0xb4c2c9);
    }
    box(g, s, 1, 0, 0.41, 0.51, 0.17, iron);
  }
  merge(g);
  merge(frame);
  const { body, wheels } = bikeBody(cargo, b.model, 0, color, true);
  merge(body);
  // Dùng màu đỉnh để sơn riêng các tấm vỏ.
  const panels = [],
    base = new T.Color(color);
  body.traverse((m) => {
    if (!m.isMesh) return;
    const c = m.geometry.attributes.color;
    if (!c) return;
    const ids = [];
    for (let i = 0; i < c.count; i++)
      if (Math.abs(c.getX(i) - base.r) + Math.abs(c.getY(i) - base.g) + Math.abs(c.getZ(i) - base.b) < 0.0001)
        ids.push(i);
    panels.push({ ids, c });
  });
  const rollers = group(root);
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      cyl(rollers, s * bodyStyles[b.model].axle + j * 0.265, 0.699, 0, 0.175, 1.1, iron, 'z');
    }
  merge(rollers);
  const rod = group(root);
  for (const s of [-1, 1]) box(rod, 0, 0.5, s * 1.27, 0.22, 1, 0.19, gold);
  merge(rod);
  let last = -1;
  function move(i, p) {
    const pos = carrierPosition(i, p);
    rollers.visible = i === 3;
    root.position.set(pos.x, pos.y, pos.z);
    rod.visible = i === 4 && pos.y > 0;
    rod.scale.y = pos.y + 0.01;
    rod.position.y = -pos.y;
    if (i === 4 && pos.x < 99.95 && pos.x > 60.65) rod.visible = false;
    const mix = i === 0 ? 0 : i === 1 ? smooth((p - 0.13) / 0.36) : 1;
    if (last !== mix) {
      const rgb = new T.Color(0x9ba6ae).lerp(base, mix);
      for (const { ids, c } of panels) {
        for (let k of ids) c.setXYZ(k, rgb.r, rgb.g, rgb.b);
        c.needsUpdate = true;
      }
      last = mix;
    }
    frame.visible = i === 0 && p < 0.55;
    cargo.visible = !frame.visible;
    wheels.forEach((wheel, k) => {
      wheel.visible = i >= 2;
      wheel.position.z = i === 2 ? (k ? 1 : -1) * 1.89 * (1 - smooth((p - 0.14) / 0.33)) : 0;
      wheel.rotation.z = i === 3 ? -Math.PI * 24 * smooth((p - 0.07) / 0.48) : 0;
    });
  }
  return { root, move, b };
}
function animateMill() {
  const a = production(),
    p = a.p;
  const docked = a.finished.filter((b) => !b.ticket && !b.road).slice(0, 2);
  for (const [id, c] of millCargo)
    if (!a.slots.includes(c.b) && !docked.includes(c.b)) {
      scene.remove(c.root);
      mobileParts.splice(mobileParts.indexOf(c.root), 1);
      c.root.traverse((m) => {
        if (m.isMesh) m.geometry.dispose();
      });
      millCargo.delete(id);
    }
  for (const [k, b] of a.slots.entries()) {
    if (!b) continue;
    if (!millCargo.has(b.id)) millCargo.set(b.id, makeCarrier(b));
    millCargo.get(b.id).move(k, p);
  }
  docked.forEach((b, k) => {
    if (!millCargo.has(b.id)) millCargo.set(b.id, makeCarrier(b));
    const c = millCargo.get(b.id);
    c.move(4, 1);
    c.root.position.z = 73.21 + k * 2.96;
    c.root.userData.meta.type = 'showDelivery';
  });
  millRoofs.forEach((m) => (m.visible = factoryState().roof));
  millMotion.forEach(({ i, move }) => move(p, a.slots[i], (a.delivery + Math.floor(a.next / 100) + p) * 14));
  turbines.forEach((m, i) => (m.rotation.z = (i + 1) * 1.6 + (a.angle || 0)));
  const txt = $('#prodState'),
    bar = $('#prodFill');
  if (txt) {
    const k =
      panel === 'watchBuild'
        ? a.slots.findIndex((b) => b?.id === +value)
        : panel === 'hall'
          ? Number(value) - 3
          : -1;
    const label = k >= 0 ? productionStatus(k) : lineBlock() || 'Đang sản xuất';
    if (txt.textContent !== label) txt.textContent = label;
  }
  if (bar) bar.style.width = p * 100 + '%';
}
function labelMill(l, r, t, d) {
  for (let [i, el] of millLabels.entries()) {
    const a = eastHalls[i] || { x: 145, z: 65 };
    const [x, y] = project(a.x, 0.53, a.z + 13);
    el.hidden =
      !S.labels ||
      watching >= 0 ||
      !!tracking ||
      view === 'product' ||
      (focusZone >= 0 && zoom > 1.2) ||
      x < l + 20 ||
      x > r - 20 ||
      y < t + 6 ||
      y > d - 5;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  }
}
