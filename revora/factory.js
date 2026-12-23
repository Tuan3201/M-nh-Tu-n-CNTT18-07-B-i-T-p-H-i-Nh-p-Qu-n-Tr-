// Ba nhà xưởng phía đông. Chuyển động chỉ dùng cho sa bàn trình diễn.
const halls = [
  {
    name: 'Đại tu động cơ',
    ic: 'Cog',
    letter: 'A',
    code: 'POWERTRAIN',
    tool: 'Cầu trục dầm đôi',
    load: 'Cụm động cơ',
    src: 'Bàn tháo máy',
    dest: 'Bàn kiểm tra',
    zone: 8,
    color: 0xff9e24,
    hue: '#ffc247',
    duration: 14,
  },
  {
    name: 'Lắp ráp mô tô',
    ic: 'Bike',
    letter: 'B',
    code: 'ASSEMBLY',
    tool: 'Bàn nâng trên ray',
    load: 'Mô tô lắp ráp',
    src: 'Trạm lắp ráp',
    dest: 'Trạm hoàn thiện',
    zone: 11,
    color: 0x168bea,
    hue: '#67dafa',
    duration: 16,
  },
  {
    name: 'Kho vận phụ tùng',
    ic: 'Boxes',
    letter: 'C',
    code: 'LOGISTICS',
    tool: 'Xe nâng tự hành',
    load: 'Pallet phụ tùng',
    src: 'Bến nhận hàng',
    dest: 'Bến xuất kho',
    zone: 9,
    color: 0x00a791,
    hue: '#37ebc0',
    duration: 15,
  },
];

const eastHalls = [
  ['G', 'Chế tạo khung', 'Robot hàn khung', 'Cog', 100, -9, 'FRAME LAB'],
  ['H', 'Sơn tự động', 'Buồng phun sơn', 'Layers', 145, -9, 'PAINT LAB'],
  ['I', 'Tổng lắp', 'Cổng nâng lắp bánh', 'Wrench', 145, 28, 'ASSEMBLY'],
  ['J', 'Thử nghiệm', 'Băng thử & máy quét', 'Activity', 100, 28, 'DYNO LAB'],
  ['K', 'Xuất xưởng', 'Thang nâng & ray K – F', 'Boxes', 100, 65, 'DISPATCH'],
].map(([letter, name, tool, ic, x, z, code], i) => ({
  letter,
  name,
  tool,
  ic,
  x,
  z,
  code,
  zone: industrialTeams[i + 3][0],
}));
halls.push(...eastHalls);
const rigs = [],
  shopLabels = [],
  platforms = {},
  mobileParts = [],
  roofs = [];
const smooth = (t) => {
  t = Math.min(1, Math.max(t, 0));
  return t * t * (3 - 2 * t);
};
halls.forEach((a, i) => {
  a.color = finishes[12 + i].base;
  a.hue = finishes[12 + i].glow;
});
const factoryState = () =>
  (S.plant ??= {
    roof: false,
    lines: halls.slice(0, 3).map((a, i) => ({
      p: [0.22, 0.73, 0.44][i],
      auto: true,
      play: true,
      count: 0,
      reverse: false,
    })),
  });
const liftState = (i) => ((S.lifts ??= {})[i] ??= { height: 0, mode: 'auto' });
const liftZones = [7, 8, 10, 11];
// Khi mở lại phiên cũ, giữ một xe trên mỗi bệ. Các xe còn lại đợi đến lượt.
if (restored)
  for (let z of liftZones) {
    const pending = work(z)
      .filter((j) => j.staff >= 0)
      .sort((a, b) => Number(b.review) - Number(a.review) || a.id - b.id);
    for (let j of pending.slice(1)) {
      j.staff = -1;
      j.review = false;
      j.left = 0;
    }
  }
const lineZ = (i) => 13.5 * (i - 1);
function movable(g, x, y, z, type, id, title) {
  const o = object(g, x, y, z, type, id, title);
  mobileParts.push(o);
  return o;
}
function scissor(g, accent) {
  const base = group(g),
    top = group(g),
    bars = [];
  box(base, 0, 0.075, 0, 4.38, 0.13, 1.93, ink);
  for (let side of [-1, 1]) {
    box(base, 0, 0.148, side * 0.82, 4.28, 0.049, 0.105, iron);
    for (let s of [-1, 1]) {
      const beam = group(g, 0, 0, side * (s > 0 ? 0.715 : 0.584));
      box(beam, 0, 0, 0, 3.27, 0.133, 0.115, s > 0 ? accent : 0xa3b4c5);
      for (let end of [-1, 1]) cyl(beam, end * 1.61, 0, 0, 0.09, 0.155, black, 'z');
      cyl(beam, 0, 0, 0, 0.125, 0.156, iron, 'z');
      merge(beam);
      bars.push({ beam, s });
    }
  }
  box(top, 0, -0.091, 0, 4.46, 0.182, 1.96, accent);
  box(top, 0, -0.014, 0, 4.21, 0.037, 1.62, 0x364b60);
  for (let s of [-1, 1]) {
    box(top, 0, 0.009, s * 0.855, 4.32, 0.022, 0.056, white);
    box(top, 1.14, 0.117, s * 0.22, 0.86, 0.225, 0.075, iron);
    line(top, [1.03, 0.009, s * 0.223], [1.57, 0.46, s * 0.223], 0.054, gold);
  }
  cyl(top, 1.57, 0.46, 0, 0.067, 0.57, gold, 'z');
  for (let i = 0; i < 8; i++) box(top, -1.95 + 0.18 * i, 0.009, 0, 0.065, 0.018, 0.89, 0x647686);
  merge(base);
  merge(top);
  return {
    top,
    set(h) {
      top.position.y = 0.389 + h;
      for (let { beam, s } of bars) {
        const rise = 0.084 + h;
        beam.rotation.z = s * Math.asin(rise / 3.22);
        beam.position.y = 0.139 + rise * 0.5;
      }
    },
  };
}
function servicePlatform(id, col) {
  const p = position[id],
    name = equipmentNames[id][0],
    o = movable(scene, p.x, 0.045, p.z - 0.06, 'object', id, name);
  const lift = scissor(o, col),
    sample = group(lift.top);
  moto(sample, 0, 0.015, 0, [0x1471ec, red, 0x18b0ac, 0xf4ab23][liftZones.indexOf(id)]);
  merge(sample);
  o.rotation.y = id === 11 ? Math.PI / 2 : -Math.PI / 2;
  const ramp = group(o, -2.22, 0.379, 0);
  box(ramp, -1.027, 0, 0, 2.085, 0.057, 1.87, 0x566e83);
  for (let s of [-1, 1]) box(ramp, -1.026, 0.031, 0.855 * s, 2.075, 0.011, 0.062, gold);
  for (let k = 0; k < 9; k++) box(ramp, -0.142 - k * 0.223, 0.035, 0, 0.072, 0.016, 1.55, 0xacc0cd);
  merge(ramp);
  ramp.rotation.z = 0.184;
  const lock = group(lift.top);
  for (let sign of [-1, 1]) box(lock, 1.025, 0.13, sign * 0.219, 0.65, 0.212, 0.054, gold);
  merge(lock);
  platforms[id] = { o, lift, sample, ramp, lock };
}
function runPlatforms(dt) {
  for (let id of liftZones) {
    const { o, lift, sample, ramp, lock } = platforms[id],
      s = liftState(id),
      j = dockOwner(id),
      f = j?.flow;
    const demo21 = typeof Live21!=='undefined' && Live21.platform(id,platforms[id],j)
    const target = demo21 ? demo21.height :
      s.mode === 'auto' ? (f?.bay === id && ['up', 'work'].includes(f.stage) ? 1 : 0) : s.mode === 'up' ? 1 : 0;
    if (!S.paused && !offlineBay(id) && !S.units[id].paused && (!j?.held || s.mode !== 'auto')) {
      s.height += Math.sign(target - s.height) * Math.min(Math.abs(target - s.height), dt * S.speed * 0.66);
    }
    lift.set(s.height * liftMax(id));
    sample.visible = !demo21 && !j && s.mode !== 'auto';
    ramp.visible = s.height < 0.015;
    lock.visible = !!(j && f.bay === id && !['push', 'fetch', 'grip'].includes(f.stage));
    if (panel === 'object' && +String(value).split('|')[0] === id) {
      const meter = $('#liftReading');
      if (meter)
        meter.textContent =
          Math.round(100 * s.height) +
          ' % · ' +
          (offlineBay(id) || S.units[id].paused || S.paused
            ? 'Tạm dừng'
            : j
              ? j.plate
              : s.mode === 'auto'
                ? 'Bệ trống'
                : 'Xe mẫu');
    }
  }
}
function workshopBuilding(g, i) {
  const a = halls[i],
    accent = a.color;
  box(g, 0, -0.015, 0, 20, 0.13, 11.7, iron);
  floor(
    g,
    0,
    0,
    19.85,
    11.6,
    0.055,
    tiling(finishes[i + 12].tile, finishes[i + 12].edge, 16, 10, finishes[i + 12]),
  );
  box(g, 0, 2.41, -5.64, 19.98, 4.81, 0.22, 0x637f98);
  box(g, 0, 1.04, -5.475, 19.86, 2, 0.13, 0x32495f);
  box(g, 0, 2.28, -5.47, 19.86, 0.17, 0.12, accent);
  for (let k = -4; k <= 4; k++) {
    box(g, k * 2.18, 3.43, -5.46, 2.07, 1.72, 0.18, ink);
    box(g, k * 2.18, 3.43, -5.345, 1.91, 1.52, 0.081, 0x72a2c2);
    box(g, k * 2.18, 3.43, -5.29, 0.073, 1.53, 0.05, white);
    box(g, k * 2.18, 3.43, -5.29, 1.88, 0.067, 0.05, white);
  }
  for (let s of [-1, 1]) {
    box(g, 0, 0.071, s * 5.56, 19.88, 0.035, 0.2, accent);
    box(g, 9.82 * s, 1.08, 0, 0.15, 2.09, 10.97, 0x415872);
    box(g, 9.82 * s, 2.14, 0, 0.19, 0.166, 11, accent);
    for (let z of [-5.43, -1.78, 1.77, 5.42]) {
      box(g, 9.76 * s, 2.48, z, 0.34, 4.93, 0.32, ink);
      box(g, 9.76 * s, 0.64, z, 0.4, 1.21, 0.38, gold);
      box(g, 9.76 * s, 0.69, z, 0.41, 0.24, 0.39, black);
    }
    box(g, 9.75 * s, 5.01, 0, 0.37, 0.21, 11.45, ink);
    box(g, 9.75 * s, 4.83, 0, 0.2, 0.115, 10.96, light(0xe9faff));
    for (let k = 0; k < 8; k++)
      box(g, -7.83 + 0.45 * k, 0.072, s * 2.27, 0.235, 0.022, 0.67, gold).rotation.y = 0.56;
    box(g, 0, 0.069, 2.96 * s, 17.23, 0.019, 0.113, white);
  }
  box(g, 0, 5, -5.56, 20, 0.31, 0.45, ink);
  box(g, 0, 4.79, -5.26, 19.6, 0.08, 0.09, light(0xaccfff));
  box(g, 0, 3.48, -5.16, 6.52, 1.86, 0.21, 0x11273b);
  board(
    g,
    0,
    3.48,
    -5.035,
    6.32,
    1.65,
    a.letter + '   /   ' + a.code,
    'R E V O R A    M O T O',
    finishes[i + 12].deep,
  );
  // Dải mái cố định và phần mái tháo lớp để quan sát bên trong.
  box(g, 0, 5.21, -4.87, 20.36, 0.24, 1.73, accent);
  box(g, 0, 5.17, -4.01, 20.39, 0.27, 0.16, accent);
  for (let x of [-7.83, 7.83]) {
    box(g, x, 5.5, -4.85, 2.42, 0.46, 1.19, 0x435972);
    for (let s of [-1, 1]) {
      cyl(g, x + s * 0.59, 5.77, -4.85, 0.468, 0.115, ink);
      cyl(g, x + s * 0.59, 5.85, -4.85, 0.17, 0.07, iron);
      for (let b = 0; b < 3; b++)
        box(g, x + s * 0.59, 5.84, -4.85, 0.78, 0.044, 0.059, iron).rotation.y = (b * Math.PI) / 3;
    }
  }
  let roof = movable(scene, 45.8, 0, lineZ(i), 'hall', i, a.name);
  for (let s of [-1, 1]) {
    let section = group(roof, 0, 5.8, 0.8 + s * 2.48);
    section.rotation.x = s * 0.2;
    box(section, 0, 0, 0, 20.45, 0.18, 5.12, accent);
    for (let k = -9; k <= 9; k++) box(section, k, 0.128, 0, 0.076, 0.072, 5.1, 0x9eb1c6);
    for (let k of [-1, 1]) {
      box(section, 4.85 * k, 0.17, 0, 6.78, 0.11, 3.52, 0x134469);
      for (let t = -3; t < 4; t++) box(section, 4.85 * k + t, 0.23, 0, 0.032, 0.039, 3.52, 0x6b9abd);
      box(section, 4.85 * k, 0.23, 0, 6.8, 0.038, 0.048, 0x6b9abd);
    }
  }
  box(roof, 0, 6.33, 0.8, 20.56, 0.19, 0.28, accent);
  box(roof, 0, 5.22, 5.78, 20.54, 0.38, 0.21, accent);
  board(roof, 0, 5.14, 5.92, 5.6, 1.23, a.letter + '  /  ' + a.code);
  merge(roof);
  roof.visible = false;
  roofs.push(roof);
  // Tủ kỹ thuật, bàn điều khiển và lan can phân luồng.
  for (let side of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      let x = side * (5.7 + k * 0.84);
      box(g, x, 1.11, -4.65, 0.8, 2.1, 1.13, 0x32485d);
      box(g, x, 1.15, -4.048, 0.73, 1.93, 0.085, k % 2 ? accent : 0xe1e9f3);
      for (let j = 0; j < 3; j++) box(g, x, 1.78 + j * 0.095, -3.996, 0.51, 0.039, 0.03, ink);
      box(g, x + 0.21, 1.11, -3.98, 0.049, 0.33, 0.048, black);
    }
    for (let k = 0; k < 3; k++) box(g, side * (8.7 - k * 1.28), 0.55, 4.52, 0.105, 1, 0.108, gold);
    for (let y of [0.49, 1.04]) box(g, side * 7.43, y, 4.52, 2.62, 0.092, 0.094, gold);
  }
  let consoleBox = group(g, 7.79, 0, 3.27);
  box(consoleBox, 0, 0.71, 0, 1.32, 1.36, 1, accent);
  box(consoleBox, 0, 1.53, 0, 1.24, 0.9, 0.16, iron);
  box(consoleBox, 0, 1.56, 0.1, 1.05, 0.67, 0.05, light(0x19aaca));
  for (let s = -1; s < 2; s++) cyl(consoleBox, s * 0.31, 1.442, 0.329, 0.083, 0.085, [red, gold, teal][s + 1]);
  board(g, 0, 0.08, 4.29, 6.42, 1.28, 'REVORA   /   ' + a.letter, '', finishes[i + 12].deep, true);
}
function rigMotor(g, o) {
  for (let s of [-1, 1]) {
    for (let z of [-2.1, 2.1]) {
      box(g, s * 7, 0.185, z, 0.96, 0.27, 0.98, iron);
      box(g, s * 7, 2.37, z, 0.33, 4.61, 0.36, gold);
      box(g, s * 7, 1, z, 0.37, 1.3, 0.39, black);
      box(g, s * 7, 0.99, z, 0.39, 0.29, 0.42, gold);
    }
    box(g, s * 7, 4.76, 0, 0.48, 0.39, 4.99, gold);
    for (let z of [-0.73, 0.73]) {
      box(g, 0, 4.79, z, 14.68, 0.49, 0.21, gold);
      box(g, 0, 5.06, z, 14.71, 0.084, 0.37, iron);
      box(g, 0, 4.53, z, 14.71, 0.084, 0.37, 0xffb22c);
    }
    let x = s * 4.48;
    shadow(g, x, 0, 4.22, 2.74, 0.077);
    box(g, x, 0.49, 0, 2.88, 0.84, 1.72, ink);
    box(g, x, 0.923, 0, 3.2, 0.15, 1.98, iron);
    for (let k = 0; k < 3; k++) box(g, x, 0.28 + 0.234 * k, 0.88, 2.5, 0.15, 0.095, blue);
  }
  let trolley = group(o, 0, 4.52, 0);
  box(trolley, 0, 0.49, 0, 1.57, 0.49, 2.23, 0xe16a11);
  cyl(trolley, 0, 0.01, 0, 0.32, 1.48, ink, 'z');
  merge(trolley);
  const sling = group(o),
    ropes = [];
  for (let s of [-1, 1]) {
    const rope = cyl(o, 0, 0, s * 0.32, 0.033, 1, ink);
    ropes.push(rope);
    line(sling, [0, 1.97, 0], [s * 0.77, 0.67, 0], 0.046, gold);
    box(sling, s * 0.53, 0.758, 0, 0.65, 0.91, 1.18, iron).rotation.z = -s * 0.36;
    for (let j = 0; j < 4; j++)
      box(sling, s * (0.48 + j * 0.059), 0.69 + j * 0.149, 0, 0.88, 0.057, 1.27, 0xb5c7d4).rotation.z =
        -s * 0.36;
  }
  box(sling, 0, 0.37, 0, 1.79, 0.74, 1.12, black);
  cyl(sling, 0, 0.48, 0, 0.458, 1.34, iron, 'z');
  cyl(sling, 0, 0.48, 0, 0.322, 1.44, ink, 'z');
  cyl(sling, 0, 0.48, 0, 0.162, 1.53, gold, 'z');
  box(sling, 0, 1.92, 0, 0.46, 0.389, 0.83, gold);
  merge(sling);
  return (x, h) => {
    o.position.x = 4.48 * x;
    sling.position.y = 1 + h * 1.15;
    for (let r of ropes) {
      let y = sling.position.y + 1.93;
      r.scale.y = 4.47 - y;
      r.position.y = (4.47 + y) / 2;
    }
  };
}
function rigBike(g, o) {
  for (let s of [-1, 1]) {
    box(g, 0, 0.109, s * 0.72, 15.23, 0.124, 0.24, iron);
    box(g, 0, 0.18, s * 0.72, 15.23, 0.036, 0.105, 0xc7d9e8);
    for (let k = 0; k < 10; k++) box(g, -6.88 + k * 1.54, 0.088, 1.55 * s, 0.81, 0.039, 0.08, 0x52677a);
    box(g, 7.71 * s, 0.288, 0, 0.27, 0.46, 2.14, blue);
    box(g, s * 4.77, 1.74, -2.21, 0.15, 3.45, 0.21, ink);
    box(g, s * 4.77, 3.49, -1.11, 0.162, 0.173, 2.46, ink);
    box(g, s * 4.77, 3.375, -1.11, 0.18, 0.058, 2.31, light(0xc3f6ff));
    box(g, s * 4.77, 0.62, -2.29, 2.43, 1.15, 0.97, 0x1169b9);
    box(g, s * 4.77, 1.228, -2.29, 2.56, 0.093, 1.04, white);
    for (let b = 0; b < 3; b++) box(g, s * 4.77, 0.35 + b * 0.291, -1.78, 2.07, 0.05, 0.033, iron);
  }
  const lift = scissor(o, blue);
  let bike = group(lift.top);
  moto(bike, 0, 0.023, 0, red);
  merge(bike);
  for (let s of [-1, 1]) for (let k of [-1, 1]) cyl(o, k * 1.63, -0.017, s * 0.72, 0.147, 0.26, black, 'z');
  o.position.y = 0.32;
  return (x, h) => {
    o.position.x = x * 4.7;
    lift.set(h * 1.28);
  };
}
function rigParts(g, o) {
  for (let s of [-1, 1]) {
    let xx = s * 5;
    for (let k of [-1, 1]) box(g, xx + k * 0.94, 0.513, -1.22, 0.29, 0.912, 2.03, iron);
    box(g, xx, 1, -1.22, 2.3, 0.178, 2.12, ink);
    for (let k = -2; k <= 2; k++) box(g, xx + k * 0.42, 1.07, -1.22, 0.18, 0.063, 2.1, gold);
  }
  for (let s of [-1, 1]) rack(g, s * 2.34, -4.35, 9);
  const cart = group(o);
  box(cart, -1.58, 0.64, 0, 2.14, 0.96, 1.72, gold);
  box(cart, -2.14, 1.28, 0, 0.97, 0.44, 1.49, ink);
  box(cart, -2.04, 1.56, 0, 0.72, 0.14, 1.12, teal);
  cyl(cart, -2.15, 1.89, 0, 0.112, 0.55, iron);
  cyl(cart, -2.15, 2.22, 0, 0.17, 0.19, light(0xff8218));
  for (let s of [-1, 1]) {
    box(cart, -1.4, 0.68, s * 0.88, 1.71, 0.15, 0.03, ink);
    for (let k of [-2.31, -0.85]) {
      cyl(cart, k, 0.41, 0.82 * s, 0.396, 0.308, black, 'z');
      cyl(cart, k, 0.41, 0.979 * s, 0.197, 0.066, iron, 'z');
    }
    box(cart, -0.374, 1.84, s * 0.707, 0.19, 3.53, 0.14, ink);
    box(cart, -0.324, 1.84, s * 0.707, 0.11, 3.33, 0.16, 0x809fb3);
  }
  box(cart, -0.37, 3.64, 0, 0.27, 0.21, 1.67, ink);
  merge(cart);
  const load = group(o);
  box(load, -0.19, 0.28, 0, 0.27, 0.79, 1.78, iron);
  for (let s of [-1, 1]) box(load, 0.91, 0.125, s * 0.61, 2.11, 0.12, 0.17, 0x354a62);
  for (let k = -3; k < 4; k++) box(load, 1.21 + k * 0.278, 0.244, 0, 0.233, 0.138, 1.86, wood);
  for (let k = -1; k <= 1; k++) box(load, 1.21, 0.092, k * 0.83, 1.87, 0.179, 0.092, wood);
  for (let j = 0; j < 2; j++)
    for (let k of [-1, 1])
      for (let s of [-1, 1]) {
        box(load, 1.21 + k * 0.451, 0.637 + 0.67 * j, s * 0.423, 0.874, 0.64, 0.808, 0xbc8047);
        box(load, 1.21 + k * 0.451, 0.637 + 0.67 * j, s * 0.423, 0.139, 0.659, 0.823, j ? 0xffdb51 : 0x14e1c8);
      }
  board(load, 1.21, 1.05, 0.851, 1.22, 0.37, 'REVORA');
  merge(load);
  o.rotation.y = Math.PI / 2;
  return (x, h) => {
    o.position.x = 5 * x;
    o.position.z = -0.01 + 0.42 * smooth((1 - Math.abs(x)) * 4);
    load.position.y = 1.105 + h * 1.14;
  };
}
function industrialPark() {
  let area = object(batch, 0, 0, 0, 'industry', 0, 'Khu nhà xưởng');
  box(area, 44.5, -0.64, 0, 29, 1, 39.6, 0x0d1e32);
  box(area, 44.5, -0.29, 0, 29, 0.095, 39.63, light(0x00b6dc));
  box(area, 44.5, -0.15, 0, 29, 0.24, 39.6, iron);
  floor(area, 44.5, 0, 29, 39.58, -0.018, tiling('#526478', '#46556a', 15, 20));
  box(area, 32.28, -0.006, 0, 4.57, 0.025, 39.54, 0x25374a);
  for (let s of [-1, 1]) {
    box(area, 32.28 + 2.07 * s, 0.017, 0, 0.086, 0.026, 39.14, gold);
    for (let x = 37; x <= 56; x += 2) box(area, x, 0.017, 6.75 * s, 0.98, 0.026, 0.084, white);
  }
  for (let k = -9; k <= 9; k++) box(area, 32.28, 0.022, k * 2, 0.085, 0.027, 0.99, white);
  for (let z of [-13.5, 0, 13.5]) {
    for (let k = -3; k <= 3; k++) box(area, 32.28 + k * 0.56, 0.04, z, 0.22, 0.03, 1.49, 0x9fb2c9);
    for (let s of [-1, 1]) {
      box(area, 32.28 + s, 0.02, z + s * 3, 0.11, 0.02, 1, white);
      for (let t of [-1, 1])
        box(area, 32.28 + s + 0.2 * t, 0.02, z + s * 3 + 0.34 * s, 0.125, 0.021, 0.65, white).rotation.y =
          -s * t * 0.77;
    }
  }
  for (let z of [-17.2, -9.48, -3.3, 3.3, 9.48, 17.2]) {
    plant(area, 57.38, z);
    box(area, 34.91, 1.67, z, 0.117, 3.38, 0.12, ink);
    box(area, 34.49, 3.4, z, 1, 0.15, 0.25, iron);
    box(area, 34.28, 3.3, z, 0.71, 0.092, 0.235, light(0xc7ffff));
  }
  for (let s of [-1, 1]) {
    box(area, 32.28 + 2.1 * s, 1.85, 19, 0.25, 3.85, 0.29, ink);
    box(area, 32.28 + 2.1 * s, 1, 19, 0.29, 0.82, 0.32, gold);
  }
  box(area, 32.28, 3.71, 19, 4.55, 1.16, 0.35, ink);
  board(area, 32.28, 3.72, 19.19, 4.47, 1.12, 'REVORA', 'L O G I S T I C S');
  halls.slice(0, 3).forEach((a, i) => {
    const g = object(batch, 45.8, 0, lineZ(i), 'hall', i, a.name),
      o = movable(scene, 45.8, 0, lineZ(i), 'hall', i, a.tool),
      carrier = group(o);
    workshopBuilding(g, i);
    const set = [rigMotor, rigBike, rigParts][i](g, carrier);
    rigs.push(set);
    const l = document.createElement('button');
    l.className = 'maplabel shop';
    l.dataset.a = 'hall';
    l.dataset.v = i;
    l.innerHTML = '<b>' + a.letter + '</b><span>' + ['Động cơ', 'Lắp ráp', 'Kho vận'][i] + '</span>';
    l.style.setProperty('--t', a.hue);
    l.style.setProperty('--paint', finishes[i + 12].paint);
    l.style.setProperty('--deep', finishes[i + 12].deep);
    l.title = a.name;
    $('#labels').append(l);
    shopLabels.push(l);
  });
}
function machineStop(i) {
  if (i >= 3) return !!lineBlock();
  return S.paused || S.units[halls[i].zone].paused || offlineBay(halls[i].zone);
}
function lineStatus(i) {
  if (i >= 3) return productionStatus(i - 3);
  const a = factoryState().lines[i];
  if (S.paused) return 'Dừng mô phỏng';
  if (machineStop(i)) return 'Chờ mở phòng hoặc thiết bị';
  if (!a.play) return 'Đã dừng';
  if (i === 1) {
    if (a.p < 0.12) return 'Nâng tại trạm';
    if (a.p < 0.21) return 'Lắp ráp';
    if (a.p < 0.32) return 'Hạ về ray';
    if (a.p < 0.68) return 'Chuyển trạm';
    if (a.p < 0.79) return 'Nâng tại trạm';
    if (a.p < 0.88) return 'Kiểm tra';
    return 'Hạ bàn';
  }
  if (a.p < 0.08) return 'Nhận tải';
  if (a.p < 0.3) return 'Nâng tải';
  if (a.p < 0.7) return 'Di chuyển';
  if (a.p < 0.92) return 'Hạ tải';
  return 'Bàn giao';
}
function runMachinery(dt) {
  let state = factoryState();
  for (let [i, r] of state.lines.entries()) {
    if (!machineStop(i) && r.play) {
      const assigned = hallTeam(i).filter((u) => !S.people[u.id].off);
      const skill = assigned.reduce((sum, u) => sum + S.people[u.id].skill, 0) / Math.max(assigned.length, 1);
      r.p += (dt * S.speed * (1 + 0.1 * skill)) / halls[i].duration;
      if (r.p >= 1) {
        r.count++;
        for (const u of assigned) S.people[u.id].done++;
        r.reverse = !r.reverse;
        r.p = r.auto ? r.p - 1 : 0;
        r.play = r.auto;
        if (!r.play)
          event(
            halls[i].zone,
            'Xưởng ' + halls[i].letter + ' · Hoàn tất một lượt ' + halls[i].tool.toLowerCase(),
          );
        mark();
      }
    }
    const t = r.p;
    const h = smooth((t - 0.08) / 0.22) * smooth((0.92 - t) / 0.22);
    const x = (2 * smooth((t - 0.3) / 0.4) - 1) * (r.reverse ? -1 : 1);
    // Bàn trên ray chỉ di chuyển sau khi hạ hết hành trình tại mỗi trạm.
    if (i === 1) {
      const atStation = Math.min(t, 1 - t);
      rigs[i](
        (2 * smooth((t - 0.32) / 0.36) - 1) * (r.reverse ? -1 : 1),
        smooth(atStation / 0.12) * smooth((0.32 - atStation) / 0.11),
      );
    } else rigs[i](x, h);
    roofs[i].visible = state.roof;
    const read = $('#motion' + i);
    if (read) {
      let status = lineStatus(i) + ' · ' + Math.round(t * 100) + ' %';
      if (read.textContent !== status) read.textContent = status;
      $('#track' + i).style.transform = 'scaleX(' + t + ')';
    }
  }
}
function factoryCam(i) {
  setCamera('iso');
  view = 'factory';
  focusZone = 12 + i;
  goalYaw = 0.195;
  goalTilt = 0.807;
  zoom = 3.81;
  target.set(45.8, 2.27, lineZ(i));
}
function factoryLabels(l, r, top, bottom) {
  shopLabels.forEach((el, i) => {
    const [x, y] = project(45.8, 0.34, lineZ(i) + 5.23);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.hidden =
      !S.labels || x < l + 10 || x > r - 10 || y < top || y > bottom || scale < 2.62 || focusZone >= 12;
  });
}
function plantControl(i) {
  const a = halls[i],
    s = factoryState().lines[i],
    paused = machineStop(i);
  return (
    note(a.tool + ' · ' + a.load) +
    pair('Điểm đi', s.reverse ? a.dest : a.src, 'Điểm đến', s.reverse ? a.src : a.dest) +
    '<div class="readout"><strong id="motion' +
    i +
    '">' +
    E(lineStatus(i)) +
    '</strong><span>' +
    s.count +
    ' lượt</span></div><div class="rail"><i id="track' +
    i +
    '"></i></div>' +
    tools(
      B('machinePlay', s.play ? 'Dừng máy' : 'Chạy tiếp', s.play ? 'Pause' : 'Play', i, 'primary'),
      B('machineOnce', 'Chạy 1 lượt', 'RefreshCw', i),
      B(
        'machineAuto',
        s.auto ? 'Lặp tự động · Bật' : 'Lặp tự động · Tắt',
        'RotateCcw',
        i,
        s.auto ? 'soft' : '',
      ),
    ) +
    (paused
      ? S.paused
        ? tools(B('pause', 'Tiếp tục mô phỏng', 'Play'))
        : note('Mở lại phòng phụ trách và các thiết bị đang bảo trì để tiếp tục.')
      : '') +
    h('Góc quan sát') +
    tools(
      B('showHall', 'Xem cận cảnh', 'Focus', i),
      roofControl(),
      B('industry', 'Các nhà xưởng', 'Building2'),
    ) +
    h('Nhân sự tại xưởng') +
    hallTeam(i).map(personRow).join('') +
    h('Đơn vị phụ trách') +
    item('zone', a.zone, zones[a.zone].name, state(a.zone)) +
    (i === 2
      ? item('stock', '', 'Kiểm tra tồn kho', 'Nhập và theo dõi phụ tùng')
      : item(
          i ? 'quality' : 'workshop',
          '',
          i ? 'Kiểm định xe' : 'Phiếu sửa chữa',
          'Xem nghiệp vụ liên quan',
        )) +
    p('Mô phỏng thiết bị độc lập. Chu kỳ trình diễn không tạo phiếu hoặc làm thay đổi tồn kho.')
  );
}
function roofControl() {
  return B('roof', factoryState().roof ? 'Mở mái' : 'Đóng mái', 'Layers');
}
function industryPanel() {
  return (
    note('8 phân khu · 24 nhân viên · 4 bệ dịch vụ') +
    tools(B('mill', 'Điều hành sản xuất', 'Cog', '', 'primary'), B('millZoom', 'Xem nhà máy', 'Focus')) +
    h('Dịch vụ & sản xuất') +
    halls
      .map((a, i) => item('hall', i, a.letter + ' · ' + a.name, a.tool, 'ChevronRight', icon(a.ic)))
      .join('') +
    tools(roofControl(), B('fit', 'Toàn khu', 'Map')) +
    h('Bàn nâng và bệ dịch vụ') +
    liftZones
      .map((id) =>
        item(
          'object',
          id + '|' + equipmentNames[id][0],
          pad(id + 1) + ' · ' + zones[id].short,
          equipmentNames[id][0] +
            ' · ' +
            (offlineBay(id) ? 'Bảo trì' : liftState(id).mode === 'auto' ? 'Tự động' : 'Thủ công'),
          'Wrench',
        ),
      )
      .join('') +
    p('Chọn thiết bị để xem chuyển động, điều khiển hoặc trở lại chế độ tự động.')
  );
}
function liftControls(id) {
  const s = liftState(id);
  return (
    '<div class="readout"><strong id="liftReading">Độ nâng</strong><span>' +
    (s.mode === 'auto' ? 'Tự động' : 'Thủ công') +
    '</span></div>' +
    tools(
      B('liftUp', 'Nâng', 'ChevronUp', id, s.mode === 'up' ? 'primary' : ''),
      B('liftDown', 'Hạ', 'ChevronDown', id, s.mode === 'down' ? 'primary' : ''),
      B('liftAuto', 'Tự động', 'RefreshCw', id, s.mode === 'auto' ? 'primary' : ''),
    ) +
    (s.mode !== 'auto'
      ? note('Điều khiển tay đang giữ phiếu tại bệ. Bấm Tự động để tiếp tục xử lý.')
      : p('Bệ tự nâng và hạ theo tiến độ phiếu. Khi bệ trống, bạn có thể thử trên xe mẫu.')) +
    tools(B('showLift', 'Xem cận cảnh', 'Focus', id), B('industry', 'Nhà xưởng', 'Building2')) +
    jobList(work(id))
  );
}
