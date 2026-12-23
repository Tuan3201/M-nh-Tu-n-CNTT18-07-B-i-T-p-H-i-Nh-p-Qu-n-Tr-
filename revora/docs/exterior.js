// Cảnh quan dùng chung camera và ánh sáng của gara. Ngoại cảnh có thể ẩn riêng.
let outside, blueprintGrid;
const streetLights = [],
  shuttles = [];
function makeGrounds() {
  const root = (outside = group(scene));
  const ground = 0x3c6864,
    road = 0x293950,
    paving = 0x8b9da3,
    kerb = 0xc6d2d1,
    pale = 0xf0f2e7;
  let seed = 3207;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const leaf = new T.DodecahedronGeometry(1, 0);
  const glow = new T.MeshBasicMaterial({ color: 0xb9e8f5 });
  const windows = new T.MeshBasicMaterial({ color: 0x45647f });
  const warm = new T.MeshBasicMaterial({ color: 0x698499 });
  streetLights.push([glow, 0xb9e8f5, 0xffe9ad], [windows, 0x45647f, 0x5c9bbc], [warm, 0x698499, 0xf8c775]);
  // Mặt đường và khoảng lùi tại giao lộ.
  box(root, 14, -1.3, 0, 490, 0.22, 490, ground);
  box(root, 14.5, -0.708, 0, 99, 1.12, 53.6, paving);
  function square(x, z, a, b, y, color) {
    box(root, x, y - 0.034, z, a, 0.068, b, color);
  }
  function tree(x, z, size = 1, y = -0.14) {
    let g = group(root, x, y, z);
    g.scale.setScalar(size);
    shadow(g, 0.2, 0.46, 5.5, 4, 0.049);
    box(g, 0, 1.37, 0, 0.31, 2.74, 0.31, 0x4c423b);
    const palette = [
      [0x166a49, 0x29a85b, 0x7ac94b],
      [0x026458, 0x069976, 0x39c592],
      [0x527422, 0x91ab30, 0xc3d740],
      [0xab3b45, 0xf16548, 0xffac55],
      [0xa02f69, 0xe96193, 0xffabc3],
    ][Math.floor(rand() * 5)];
    for (let i = 0; i < 3; i++) {
      const p = mesh(
        g,
        leaf,
        palette[i],
        i === 0 ? 0.35 : i === 1 ? -0.44 : 0.07,
        2.18 + i * 0.64,
        i === 1 ? 0.25 : -0.18,
        1.48 - 0.16 * i,
        1.41 - 0.1 * i,
        1.32 - 0.1 * i,
      );
      p.rotation.y = rand() * 5;
      p.rotation.z = 0.28 * rand();
    }
  }
  function lamp(x, z, rot = 0) {
    const g = group(root, x, -0.14, z);
    g.rotation.y = rot;
    box(g, 0, 0.24, 0, 0.45, 0.48, 0.45, iron);
    box(g, 0, 2, 0, 0.145, 4, 0.145, ink);
    box(g, 0, 4, 0.42, 0.22, 0.18, 1, ink);
    box(g, 0, 3.9, 0.65, 0.39, 0.093, 0.78, glow);
    const halo = mesh(g, plane, haloMat, 0, 0.115, 0.75, 6, 6, 1);
    halo.rotation.x = -Math.PI / 2;
  }
  const haloMat = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: tex(
      (c, w, h) => {
        const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, '#ffe19b80');
        gr.addColorStop(1, '#ffd28d00');
        c.fillStyle = gr;
        c.fillRect(0, 0, w, h);
      },
      128,
      128,
    ),
    opacity: 0.2,
  });
  streetLights.push([haloMat, 0xffffff, 0xffefc6]);
  // Đường bao quanh gara.
  for (const s of [-1, 1]) {
    let z = s * 32.1;
    square(s < 0 ? 14 : -40, z, s < 0 ? 445 : 235, 10.6, -0.22, road);
    for (let k = -38; k <= (s < 0 ? 57 : 19); k++) {
      let x = k * 4;
      if (Math.abs(x + 40) < 6.5 || Math.abs(x - 69) < 6.5) continue;
      for (let j of [-1, 1]) square(x, z + 2.56 * j, 2, 0.092, -0.158, pale);
      square(x, z, 4.01, 0.13, -0.154, 0xffbe41);
    }
    for (let j of [-1, 1]) {
      let x = 14.5 + j * 54.55;
      for (let d of [-1, 1])
        for (let k = -5; k <= 5; k++) square(x + 2.67 * d + k * 0.428, z - s * 4.19, 0.224, 1.32, -0.142, pale);
    }
    for (let k = -8; k <= 8; k++) {
      let x = 14.5 + k * 5.8;
      if (s === 1 && (Math.abs(x - 32) < 5 || Math.abs(x + 22) < 5)) continue;
      square(x, s * 26.6, 5.77, 0.3, -0.064, kerb);
    }
    const x = 14.5 + s * 54.55;
    square(x, 0, 10.13, 440, -0.254, road);
    for (let k = -49; k <= 49; k++) {
      const z = k * 4;
      if (Math.abs(Math.abs(z) - 32.1) < 6) continue;
      for (let j of [-1, 1]) square(x + 2.5 * j, z, 0.105, 2, -0.17, pale);
      square(x, z, 0.126, 4.01, -0.17, 0xffbe41);
    }
    for (let k = -4; k <= 4; k++) {
      let z = k * 5.6;
      if (s === -1 && Math.abs(z - 7) < 4) continue;
      square(x - s * 5.22, z, 0.31, 5.55, -0.055, kerb);
    }
    square(s > 0 ? -43 : 14, s * 39.9, s > 0 ? 236 : 326, 4.85, -0.292, 0x61915d);
    square(x + s * 7.14, 0, 4, 53.38, -0.301, 0x5c8858);
    for (let k = -11; k <= 11; k++) {
      const x = 14 + k * 7.56;
      if (Math.abs(x + 40) < 7 || Math.abs(x - 69) < 7) continue;
      tree(x, s > 0 ? 81.4 : -40.41, 1.1 + rand() * 0.44, -0.29);
    }
    for (let k = -3; k <= 3; k++) tree(x + s * 7.22, k * 7.35, 1.06 + rand() * 0.5, -0.29);
    for (let n = 0; n < 7; n++) tree(x + s * 7.22, 42 + n * 6, 1.2, -0.24);
  }
  // Vành đai phía đông.
  square(173, 27, 10.6, 119, -0.26, road);
  for (let n = -6; n <= 21; n++) {
    square(173, n * 4, 0.15, 4.02, -0.18, gold);
    for (let side of [-1, 1]) square(173 + side * 2.67, n * 4, 0.104, 1.96, -0.18, pale);
  }
  square(79, 86.5, 199, 6, -0.42, road);
  for (let n = -4; n <= 43; n++) square(4 * n, 86.5, 2, 0.11, -0.34, white);
  // Bãi xe trước sảnh, dải cây xanh và khu giao nhận.
  for (let x of [-29, -16, -1, 14, 28, 37, 56]) {
    square(x, 23.15, 2.85, 4.3, 0.017, kerb);
    square(x, 23.15, 2.53, 4, 0.054, 0x3a9854);
    tree(x, 23.11, 0.78 + rand() * 0.23, 0.057);
    lamp(x + 0.91, 24.52);
    for (let side of [-1, 1])
      for (let k = -2; k <= 2; k++) {
        let z = 23.15 + side * 1.49;
        mesh(root, leaf, 0x198957, x + k * 0.45, 0.26, z, 0.35, 0.3, 0.39);
        mesh(root, leaf, [0xffce21, 0xff6072, 0xfff4ec][(k + 2) % 3], x + k * 0.45, 0.52, z, 0.2, 0.16, 0.21);
      }
  }
  for (let k = 0; k < 7; k++) {
    const x = -13.63 + k * 1.81;
    square(x, 22.43, 0.07, 4.09, -0.096, pale);
    if (k < 6) {
      square(x + 0.9, 20.41, 1.81, 0.072, -0.094, pale);
      box(root, x + 0.91, 0.002, 20.88, 0.94, 0.169, 0.19, ink);
      if (k !== 2) {
        const parking = object(root, x + 0.86, -0.128, 22.56, 'sale', 2, 'Bãi xe · Xem các dịch vụ');
        parking.scale.setScalar(0.92);
        moto(parking, 0, 0, 0, [blue, red, teal, white, gold, ink][k], 1.31);
      }
    }
  }
  board(root, -22.46, 0.026, 22.92, 8.55, 1.96, 'WELCOME', 'R E V O R A   M O T O', '#1d4d67', true);
  for (let j of [-1, 1]) {
    square(-22.45 + j * 4.67, 23.3, 0.155, 6.88, -0.101, white);
    square(32.28 + j * 2.1, 23.3, 0.155, 6.88, -0.101, gold);
    for (let a = 0; a < 3; a++) {
      let gate = group(root, -22.45 + j * 4.45, 0, 20.45 + a * 2.23);
      box(gate, 0, 0.33, 0, 0.199, 0.94, 0.2, ink);
      box(gate, 0, 0.65, 0, 0.213, 0.204, 0.213, glow);
    }
  }
  // Biển hiệu và bồn cây sân trước.
  let sign = object(root, 6.45, -0.13, 23.1, 'about', 0, 'REVORA MOTO · Giới thiệu');
  shadow(sign, 0, 0.2, 14, 3.8, 0.011);
  box(sign, 0, 0.25, 0, 11.85, 0.5, 1.92, 0x26394e);
  box(sign, 0, 1.27, 0, 10.91, 2.16, 0.48, ink);
  box(sign, 0, 2.36, 0, 10.96, 0.074, 0.52, light(0x35dbff));
  board(sign, 0, 1.31, 0.255, 10.88, 2.014, 'REVORA MOTO', 'S E R V I C E    C E N T E R', '#102943');
  for (let k = 0; k < 4; k++) square(16.5 + 3.12 * k, 22.91, 0.094, 5.18, -0.09, pale);
  board(root, 21.17, -0.056, 25.9, 7.26, 1.04, 'P   /   SERVICE', '', '#364c63', true);
  for (let i = 0; i < 4; i++) {
    const x = 39.59 + i * 4.8;
    square(x, 22.84, 0.099, 5.44, -0.088, pale);
    for (let j = 0; j < 3; j++) square(x + 1 + j * 0.81, 26, 0.514, 0.2, -0.07, gold);
  }
  for (let k = 0; k < 15; k++) {
    let x = -29.72 + k * 6.14;
    square(x, -23.61, 5.97, 3.48, -0.028, 0x419951);
    tree(x, -23.75, 0.88 + rand() * 0.57, -0.026);
    if (k % 3 === 0) lamp(x + 2.46, -25, Math.PI);
  }
  for (let x of [-32.4, 61.42])
    for (let z of [-16, -9, -2, 6, 15]) {
      if (x < 0 && z === 6) continue;
      square(x, z, 2.28, 5, -0.04, 0x5ca554);
      tree(x, z, 1.17, -0.038);
    }
  // Tòa nhà lân cận dùng tông tối để giữ trung tâm mô hình nổi bật.
  function building(x, z, width, depth, stories, angle) {
    let g = group(root, x, -0.98, z);
    g.rotation.y = angle;
    let height = stories * 3.36,
      facade = [0xb67862, 0x688499, 0x539997, 0x8675a1][Math.floor(rand() * 4)];
    box(g, 0, height / 2, 0, width, height, depth, facade);
    box(g, 0, height + 0.11, 0, width + 0.46, 0.26, depth + 0.42, 0x9badb9);
    box(g, 0, height + 0.21, 0, width - 0.83, 0.16, depth - 0.83, 0x2b4359);
    box(g, 0, height + 0.8, 0, width * 0.4, 1.4, depth * 0.36, 0x3f546a);
    for (let k = -1; k <= 1; k++) box(g, k * 1.09, height + 1.55, 0, 0.79, 0.166, 1.28, ink);
    for (let j = 0; j < stories; j++) {
      for (let s of [0, 1]) {
        let line = group(g, s ? width / 2 + 0.03 : 0, j * 3.36 + 1.83, s ? 0 : depth / 2 + 0.03);
        line.rotation.y = s ? Math.PI / 2 : 0;
        const len = s ? depth : width;
        box(line, 0, 0, 0, len - 0.6, 1.91, 0.1, 0x192e45);
        let count = Math.floor(len / 2.09);
        for (let i = 0; i < count; i++)
          box(
            line,
            (i - (count - 1) / 2) * 2,
            0,
            0.086,
            1.76,
            1.53,
            0.077,
            rand() < 0.07 ? warm : rand() < 0.36 ? windows : 0x25435a,
          );
      }
    }
  }
  for (let k = -6; k <= 8; k++) {
    const x = 14.5 + k * 19.7;
    if (Math.abs(k) === 3) continue;
    building(x, -51 - rand() * 4, 15 + rand() * 4, 15.52, 2 + Math.floor(rand() * 3), 0);
    building(x, 97 + rand() * 7, 16, 15, 2, Math.PI);
    building(x, -80, 17.5, 18, 4 + Math.floor(rand() * 5), 0);
  }
  for (let s of [-1, 1])
    for (let k = -1; k <= 1; k++)
      building(
        s > 0 ? 183 : 14.5 + 87 * s,
        k * 18.3,
        16.4,
        15.81,
        2 + Math.floor(rand() * 3),
        (-s * Math.PI) / 2,
      );
  function van(parent, x, z, paint, rot = 0) {
    const g = group(parent, x, 0, z);
    g.rotation.y = rot;
    shadow(g, 0, 0, 7, 3.61, 0.016);
    box(g, 0, 0.68, 0, 4.84, 0.72, 2.08, paint);
    box(g, -0.75, 1.63, 0, 3.21, 1.52, 2.12, paint);
    box(g, 1.495, 1.43, 0, 1.22, 0.89, 1.987, 0x19364a);
    box(g, 1.48, 1.92, 0, 1.39, 0.14, 2.12, paint);
    for (let s of [-1, 1]) {
      for (let k of [-1, 1]) {
        cyl(g, k * 1.55, 0.411, s * 0.984, 0.423, 0.245, black, 'z');
        cyl(g, k * 1.55, 0.411, s * 1.115, 0.205, 0.061, iron, 'z');
      }
      box(g, 2.43, 0.758, s * 0.72, 0.032, 0.171, 0.49, glow);
      box(g, -2.43, 0.766, s * 0.71, 0.029, 0.28, 0.305, light(0xf24b39));
      box(g, -0.75, 1.34, 1.072 * s, 3.23, 0.3, 0.027, blue);
    }
    board(g, -0.81, 1.59, 1.092, 2.57, 0.736, 'REVORA');
    return g;
  }
  for (let n = 0; n < 12; n++) {
    tree(81 + n * 7.1, 82.6, 1.15, -0.85);
    if (n < 6) tree(106 + n * 10.1, -40, 1.3, -0.28);
  }
  for (let [x, col] of [
    [42, 0xf7bd2c],
    [51.58, 0x6947cd],
  ]) {
    const g = object(root, x, -0.13, 23, 'hall', 2, 'Xe phụ tùng · Kho vận');
    van(g, 0, 0, col, -Math.PI / 2);
  }
  for (let [z, dir, paint, start] of [
    [30.79, -1, 0xff832b, -14],
    [-33.46, 1, 0x31bcc5, 43],
  ]) {
    let o = object(scene, start, -0.2, z, 'hall', 2, 'Vận chuyển phụ tùng · Kho vận');
    van(o, 0, 0, paint, dir === 1 ? 0 : Math.PI / 2);
    merge(o);
    shuttles.push({ o, dir, start });
    mobileParts.push(o);
  }
  merge(root, true);
  root.children.forEach((m) => (m.castShadow = false));
}
function streets() {
  outside.visible = !S.simple;
  blueprintGrid.visible = !!S.simple;
  for (const [material, day, night] of streetLights) {
    material.color.set(S.night ? night : day);
    if (material.transparent) material.opacity = S.night ? 0.84 : 0.085;
  }
  for (let { o, dir, start } of shuttles) {
    o.visible = !S.simple;
    if (dir < 0) o.position.set(71.4, -0.2, 198 - ((S.sim * 4.6 + 148) % 396));
    else o.position.x = ((start + 140 + S.sim * 4.6) % 360) - 140;
  }
}
function placeNames(l, r, top, bottom) {
  const taken = FleetPins.place(l, r, top, bottom);
  for (const [i, a] of team.entries()) {
    const el = a.label,
      u = staff[i],
      p = a.o.position;
    if (
      !S.labels ||
      (Handover.current()
        ? Handover.get(i) !== Handover.current()
        : tracking && jobOf(tracking)?.staff !== i) ||
      (panel && compact) ||
      !a.o.visible ||
      (watching >= 0 ? watching !== i : scale < 15 || (focusZone >= 0 && focusZone !== roomOf(u)))
    ) {
      el.hidden = true;
      continue;
    }
    const rich = scale >= 29 || watching === i || tracking;
    const caption = rich ? u.role + ' · ' + (a.mode || 'Đang trực') : '';
    const key21=u.name+' · '+caption
    if (el.dataset.caption !== key21) {
      el.dataset.caption = key21;
      el.title=u.name+' · '+u.role;
      el.classList.toggle('detail', !!rich);
      el.innerHTML =
        E(watching===i?u.name:u.name.split(' ').slice(-2).join(' ')) + (rich ? '<small>' + E(caption) + '</small>' : '');
    }
    let [x, y] = project(p.x, p.y + 2.56, p.z);
    x = Math.round(x);
    y = Math.round(y);
    if (x < l + 34 || x > r - 33 || y < top + 20 || y > bottom - 8) {
      el.hidden = true;
      continue;
    }
    if (rich) x = Math.min(r - 92, Math.max(l + 92, x));
    const gap = rich ? 48 : 26;
    let bumps = 0;
    while (
      taken.some(([tx, ty]) => Math.abs(tx - x) < (rich ? 182 : 99) && Math.abs(ty - y) < gap) &&
      bumps < 3
    ) {
      y -= gap;
      bumps++;
    }
    if (y < top + gap || bumps === 3) {
      el.hidden = true;
      continue;
    }
    taken.push([x, y]);
    el.hidden = false;
    el.style.setProperty('--rise', bumps * gap + 6 + 'px');
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.classList.toggle('off', S.people[i].off);
    el.classList.toggle('working', a.work > 0.38);
  }
}
