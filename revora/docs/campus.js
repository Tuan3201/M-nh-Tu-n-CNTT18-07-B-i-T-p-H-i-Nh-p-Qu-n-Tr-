// Khu sân phía nam, bên kia đại lộ. Tọa độ đường thử dùng chung cho mặt đường và xe.
const yards = [
  { name: 'Đường chạy thử', x: -4, z: 59, c: '#fc5055', id: 'D', zoom: 1.4 },
  { name: 'Bãi xe dịch vụ', x: 46, z: 48, c: '#0db7f4', id: 'E', zoom: 2.35 },
  { name: 'Sân giao nhận', x: 46, z: 68, c: '#ff9a24', id: 'F', zoom: 2.35 },
];
const yardLabels = [],
  runners = [];
const courseRadius = 12,
  straight = 30,
  circuitLength = 2 * straight + Math.PI * 2 * courseRadius;
function routePoint(s) {
  const arc = Math.PI * courseRadius;
  s = ((s % circuitLength) + circuitLength) % circuitLength;
  if (s < straight) return [-19 + s, 47, 0];
  s -= straight;
  if (s < arc) {
    const a = s / courseRadius;
    return [11 + courseRadius * Math.sin(a), 59 - courseRadius * Math.cos(a), a];
  }
  s -= arc;
  if (s < straight) return [11 - s, 71, Math.PI];
  const a = (s - straight) / courseRadius;
  return [-19 - courseRadius * Math.sin(a), 59 + courseRadius * Math.cos(a), Math.PI + a];
}
function courseSurface() {
  // Đường nhựa, phần thoát và gờ sọc ôm theo cung tròn.
  return new T.MeshLambertMaterial({
    map: tex(
      (c, W, H) => {
        c.scale(W / 62, H / 36);
        c.translate(31, 18);
        c.fillStyle = '#31966e';
        c.fillRect(-31, -18, 62, 36);
        for (let i = 0; i < 16; i++) {
          c.fillStyle = '#ffffff0c';
          c.fillRect(-31 + i * 4, -18, 2, 36);
        }
        c.beginPath();
        c.moveTo(-15, -12);
        c.lineTo(15, -12);
        c.arc(15, 0, 12, -Math.PI / 2, Math.PI / 2);
        c.lineTo(-15, 12);
        c.arc(-15, 0, 12, Math.PI / 2, 1.5 * Math.PI);
        function stripe(color, width, gap = []) {
          c.lineWidth = width;
          c.strokeStyle = color;
          c.setLineDash(gap);
          c.stroke();
        }
        stripe('#098796', 10);
        stripe('#f8f4e8', 8);
        stripe('#e33345', 8, [1.45, 1.45]);
        stripe('#233244', 6.63);
        stripe('#48556a', 6.27);
        stripe('#34435a', 5.84);
        stripe('#e0eaf5', 0.09, [1.16, 1.7]);
        c.setLineDash([]);
        for (let x = 0; x < 3; x++)
          for (let y = 0; y < 14; y++) {
            c.fillStyle = (x + y) % 2 ? '#142237' : 'white';
            c.fillRect(-0.69 + x * 0.46, 8.78 + y * 0.46, 0.465, 0.465);
          }
        c.fillStyle = '#f6fff8';
        c.font = 'italic 900 4.8px Arial';
        c.textAlign = 'center';
        c.fillText('REVORA', 0, 1.25);
        c.font = 'bold 1.28px Arial';
        c.fillText('M O T O    /    T E S T    T R A C K', 0, 3.7);
        for (let i = -1; i <= 1; i += 2)
          for (let j = -1; j <= 1; j += 2) {
            c.save();
            c.translate(j * 9, i * 12);
            c.scale(-i, 1);
            c.fillStyle = 'white';
            c.beginPath();
            c.moveTo(1, 0);
            c.lineTo(-0.85, 1.23);
            c.lineTo(-0.31, 0);
            c.lineTo(-0.85, -1.23);
            c.fill();
            c.restore();
          }
      },
      1024,
      640,
    ),
  });
}
function buildCampus() {
  const south = group(batch);
  box(south, 14.5, -0.736, 59, 99, 1.23, 40, 0x879da8);
  const areas = yards.map((a, i) => {
    const l = document.createElement('button');
    l.className = 'maplabel yardLabel';
    l.dataset.a = 'yard';
    l.dataset.v = i;
    l.style.setProperty('--paint', a.c);
    l.style.setProperty('--t', a.c);
    l.style.setProperty('--deep', '#152e4b');
    l.innerHTML = '<b>' + a.id + '</b><span>' + a.name + '</span>';
    $('#labels').append(l);
    yardLabels.push(l);
    return object(south, 0, 0, 0, 'yard', i, a.name);
  });
  const [track, parking, delivery] = areas;
  floor(track, -4, 59, 62, 36, -0.077, courseSurface());
  for (let s of [-1, 1]) {
    box(track, s < 0 ? -1 : -4, 0, 59 + s * 18.3, s < 0 ? 56 : 62, 0.28, 0.58, 0xdae6eb);
    for (let i = s < 0 ? 2 : 0; i < 15; i++)
      box(track, -32 + i * 4, 0.29, 59 + s * 18.3, 1.96, 0.48, 0.51, red);
    for (let i = 0; i < 4; i++)
      box(
        track,
        -4 + (i % 2 ? 17 : -17),
        0.12,
        59 + s * (i < 2 ? 6.5 : 5.9),
        6.7,
        0.31,
        0.493,
        i < 2 ? white : 0x367252,
      );
    const x = -4;
    box(track, x, 1.94, 71 + s * 3.61, 0.4, 4.13, 0.453, ink);
    box(track, x, 0.67, 71 + s * 3.61, 0.65, 1.5, 0.73, red);
    for (let i = 0; i < 5; i++)
      cyl(track, x - 0.25, 3.48, 71 + (i - 2) * 0.59, 0.165, 0.12, light(0x5beac9), 'x');
  }
  box(track, -4, 4.15, 71, 0.56, 0.81, 8.43, red);
  const banner = board(track, -3.69, 4.18, 71, 5.71, 0.789, 'REVORA   /   TEST', '', '#bb1739');
  banner.rotation.y = Math.PI / 2;
  for (const [i, m] of [29, 24].entries()) {
    const root = object(scene, 0, 0, 0, 'yard', 0, 'Xe thử · ' + BK_N[m]),
      lean = group(root);
    const { body, wheels } = bikeBody(lean, m, 0, bodyStyles[m].paint, true);
    merge(body);
    const pilot = group(lean),
      rider = makeRider(pilot, bodyStyles[m].paint, i);
    shadow(root, 0, 0, 3.9, 1.51, 0.022);
    mobileParts.push(root);
    runners.push({ root, lean, rider, wheels, m });
  }
  box(parking, 46, -0.066, 48.77, 33, 0.14, 18.91, 0x2c526d);
  box(delivery, 46, -0.067, 68.61, 33, 0.143, 18.6, 0x546575);
  for (let i = 0; i < 2; i++) {
    const g = areas[i + 1],
      z = i ? 68.5 : 48.7,
      accent = i ? gold : 0x21ceee;
    for (let s of [-1, 1]) {
      box(g, 46, 0.021, z + s * 9.24, 33, 0.031, 0.18, accent);
      box(g, 46 + s * 16.24, 0.021, z, 0.16, 0.031, 18.46, accent);
      for (let k = -6; k <= 6; k++) box(g, 46 + 2.4 * k, 0.026, z, 0.97, 0.028, 0.1, white);
    }
    board(
      g,
      46,
      0.05,
      z,
      11,
      1.65,
      i ? 'F    /    DELIVERY' : 'E    /    PARKING',
      '',
      i ? '#9a5006' : '#00618c',
      true,
    );
  }
  // Hai dãy đỗ, để trống lối đi trung tâm và một số ô.
  for (const side of [-1, 1])
    for (let k = 0; k < 12; k++) {
      let x = 31.45 + k * 2.62,
        z = 48.75 + side * 5.43;
      box(parking, x - 1.28, 0.022, z, 0.068, 0.029, 5.74, white);
      box(parking, x, 0.047, z + side * 2.48, 1.71, 0.123, 0.24, k % 2 ? 0x2dbde8 : gold);
      if ((k + (side < 0 ? 0 : 2)) % 4 === 0) continue;
      const m = (k + (side < 0 ? 0 : 5)) % bodyStyles.length;
      let vehicle = object(parking, x, 0.019, z, 'showBike', m, BK_N[m] || bodyStyles[m].label);
      vehicle.rotation.y = side * 1.26;
      bikeBody(vehicle, m);
      shadow(vehicle, 0, 0, 3.61, 1.69, 0.024);
    }
  for (let k = 0; k < 4; k++) {
    const x = 34.6 + 7.48 * k;
    box(delivery, x, 2.16, 61.79, 7.31, 4.32, 3.63, 0x274561);
    box(delivery, x, 1.72, 63.63, 5.14, 3.41, 0.125, 0x9eb3c2);
    for (let j = 0; j < 8; j++) box(delivery, x, 0.29 + 0.4 * j, 63.718, 5.13, 0.051, 0.095, 0x60768e);
    box(delivery, x, 4.47, 62.04, 7.48, 0.36, 5.01, [0xf07b28, 0xf5b524, 0x16bfb3, 0x2d7fdc][k]);
    board(delivery, x, 3.78, 63.698, 3.47, 0.827, 'DOCK   0' + (k + 1));
    for (let s of [-1, 1]) box(delivery, x + 2.84 * s, 0.067, 70.73, 0.096, 0.048, 13.42, white);
    if (k === 1) continue;
    for (let j = 0; j < 2; j++) {
      for (let h = 0; h < 2; h++) {
        const u = x - 1.11 + j * 2.13;
        box(
          delivery,
          u,
          0.85 + 1.53 * h,
          65.9,
          2,
          1.46,
          2.42,
          [0xd7893c, 0x22a480, 0xd54f40, 0x4482c4][(k + j + h) % 4],
        );
        box(delivery, u, 0.85 + 1.53 * h, 65.9, 0.19, 1.47, 2.44, 0xffdb98);
      }
    }
  }
  for (let n = 0; n < 2; n++) {
    let x = 35 + n * 14.9;
    box(delivery, x, 1.62, 74.56, 3.3, 2.9, 3.74, n ? 0x197abb : 0xe44934);
    box(delivery, x, 1.21, 77.14, 3.08, 2.14, 1.86, white);
    box(delivery, x, 1.93, 78.0, 2.81, 0.81, 0.16, ink);
    for (let s of [-1, 1])
      for (let m of [73.46, 77]) cyl(delivery, x + 1.6 * s, 0.537, m, 0.531, 0.403, black, 'x');
  }
}
function animateCircuit(dt) {
  const state = S.circuit ?? (S.circuit = { distance: 0, play: true, rate: 1 });
  if (!S.paused && state.play) state.distance += dt * 6.4 * S.speed * state.rate;
  runners.forEach(({ root, lean, rider, wheels, m }, i) => {
    const s = state.distance + (i * circuitLength) / 2,
      [x, z, a] = routePoint(s);
    // Hai xe mẫu đi trên làn trong.
    root.visible = !S.roadDemo;
    root.position.set(x - 1.47 * Math.sin(a), -0.068, z + 1.47 * Math.cos(a));
    root.rotation.y = -a;
    const d = s % (circuitLength / 2);
    const curve = smooth(Math.min(d - straight, circuitLength / 2 - d) / 4);
    lean.rotation.x = state.play ? 0.32 * curve : 0;
    for (const wheel of wheels) wheel.rotation.z = -s / bodyStyles[m].radius;
    poseCustomer(rider, { off: 0, stage: 'ride' }, i);
    rider.head.rotation.y -= 0.26 * curve;
  });
  const meter = $('#laps');
  if (meter) {
    const text =
      Math.floor(state.distance / circuitLength) +
      ' vòng · ' +
      Math.floor(state.distance % circuitLength) +
      ' m';
    if (text !== meter.textContent) meter.textContent = text;
  }
}
function labelYards(l, r, top, bottom) {
  for (const [i, el] of yardLabels.entries()) {
    const a = yards[i],
      [x, y] = project(a.x, 0.2, a.z + (i === 0 ? 16 : 8));
    el.hidden =
      !S.labels ||
      x < l + 35 ||
      x > r - 35 ||
      y < top + 5 ||
      y > bottom - 6 ||
      watching >= 0 ||
      !!tracking ||
      view === 'product';
    if (!el.hidden) {
      el.style.left = x + 'px';
      el.style.top = y + 'px';
    }
  }
}
function yardView(i) {
  setCamera('iso');
  view = 'yard';
  focusZone = 20 + i;
  const a = yards[i];
  target.set(a.x, 1, a.z);
  goalYaw = 0.18;
  goalTilt = 0.86;
  zoom = a.zoom;
}

// Bệ xem mẫu chỉ hiện khi đang chọn một dáng xe, không sinh phiếu ngoài ý muốn.
let previewStand,
  previewMotor,
  previewModel = -1,
  spinBike = true,
  bikeAngle = 0;
function previewOrder() {
  const a = production();
  previewBike(a.selected, enamels[a.color][1]);
}
function previewBike(n, paint = bodyStyles[n].paint) {
  if (!previewStand) {
    previewStand = group(scene, 46, 0.064, 48.75);
    cyl(previewStand, 0, 0.081, 0, 2.05, 0.156, ink);
    cyl(previewStand, 0, 0.163, 0, 2.02, 0.033, light(0x29d5fe));
    cyl(previewStand, 0, 0.197, 0, 1.96, 0.053, 0xe0ebf1);
    merge(previewStand);
  }
  if (previewModel !== n + '-' + paint) {
    if (previewMotor) {
      previewStand.remove(previewMotor);
      previewMotor.traverse((m) => {
        if (m.isMesh && m.geometry !== plane) m.geometry.dispose();
      });
    }
    previewModel = n + '-' + paint;
    previewMotor = group(previewStand, 0, 0.225, 0);
    bikeBody(previewMotor, n, 0, paint);
    shadow(previewMotor, 0, 0, 3.7, 1.36, 0.01);
    merge(previewMotor);
    bikeAngle = -0.24;
  }
  setCamera('iso');
  focusZone = 21;
  view = 'display';
  zoom = 12;
  goalYaw = 0.08;
  goalTilt = 0.41;
  target.set(46, 1, 48.75);
}
function rotateStand(dt) {
  if (!previewStand) return;
  previewStand.visible = panel === 'showBike' || panel === 'plan';
  if (!previewStand.visible) return;
  if (spinBike && !S.paused) bikeAngle += dt * 0.55;
  previewMotor.rotation.y = bikeAngle;
}
