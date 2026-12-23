// Dựng lối vào, đường ra và khu bàn giao theo đúng đường tâm của xe.
const roadActors = new Map();
function testFacilities() {
  const g = object(batch, 0, 0, 0, 'trialList', 0, 'Đội lái thử · Hành trình sau xuất xưởng');
  const road = 0x33445a;
  // Dải đường trải trên các đoạn nối, hai mép song song với tiếp tuyến.
  function ribbon(from, to, width, y, marking) {
    const pts = [],
      idx = [];
    const edges = [-width / 2, -width / 2 + 0.19, width / 2 - 0.19, width / 2];
    const n = Math.ceil((to - from) * 3);
    for (let k = 0; k <= n; k++) {
      const q = roadPath.pose(from + ((to - from) * k) / n);
      for (const dist of edges) pts.push(q.x + Math.sin(q.a) * dist, y, q.z + Math.cos(q.a) * dist);
      if (k === 0) continue;
      for (let j = 0; j < 3; j++) {
        const a = 4 * (k - 1) + j;
        idx.push(a, a + 1, a + 4, a + 1, a + 5, a + 4);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    g.add(new T.Mesh(geo, mat(road)));
    for (let k = 0; k < n; k++) {
      const a = roadPath.pose(from + ((to - from) * k) / n),
        b = roadPath.pose(from + ((to - from) * (k + 1)) / n);
      for (let s of [-1, 1]) {
        const off = (width / 2 - 0.08) * s,
          x = a.x + Math.sin(a.a) * off,
          z = a.z + Math.cos(a.a) * off;
        const dx = b.x + Math.sin(b.a) * off - x,
          dz = b.z + Math.cos(b.a) * off - z;
        box(g, x + dx / 2, y + 0.013, z + dz / 2, Math.hypot(dx, dz) + 0.025, 0.02, 0.116, marking).rotation.y =
          Math.atan2(-dz, dx);
      }
    }
  }
  ribbon(3.2, 44, 3.67, 0.057, 0xffb933);
  ribbon(roadPath.exit + 3.9, roadPath.corner + 7.85, 4.21, -0.054, 0x52f1dc);
  // Lối vào gara.
  box(g, -34.7, -0.041, 6.75, 7, 0.096, 3.12, road);
  for (const s of [-1, 1]) {
    box(g, -34.55, 0.028, 6.75 + s * 1.49, 6.9, 0.027, 0.106, 0x65f6d7);
    for (let x of [31.5, 38.5, 45.5, 52.5])
      box(g, x, 0.08, 70.25 + s * 0.29, 1.21, 0.022, 0.16, white).rotation.y = -s * 0.54;
    for (let z of [16, 23, 30, 36])
      box(g, -38 + s * 0.29, -0.031, z, 0.16, 0.036, 1.19, white).rotation.y = s * 0.54;
    box(g, 26, 0.76, 71.68 + s * 2.31, 0.28, 1.5, 0.28, ink);
    box(g, 26, 1.5, 71.68 + s * 2.31, 0.34, 0.31, 0.34, light(0x39efb3));
  }
  board(g, 41.94, 0.097, 70.24, 4.96, 1.14, 'TEST   /   D', '', '#17657b', true);
  // Trạm lái thử sát sân F.
  const h = group(g, 55.45, 0, 76.55);
  box(h, 0, 0.09, 0, 5.16, 0.18, 3.13, 0x425c74);
  box(h, 0, 1.63, 1.16, 4.96, 3.25, 0.22, ink);
  for (const s of [-1, 1]) box(h, s * 2.3, 1.58, 0, 0.21, 3.2, 2.42, 0x318496);
  box(h, 0, 3.41, 0, 5.24, 0.36, 3.16, teal);
  board(h, 0, 2.3, 1.286, 4.71, 1.52, 'PIT   /   F', 'R E V O R A');
  box(h, 0, 1, 0.46, 3, 1.7, 0.42, 0x130f25);
  const x = 60.6,
    z = 70.25;
  cyl(g, x, 0.028, z, 2.05, 0.092, ink);
  cyl(g, x, 0.079, z, 1.89, 0.028, 0x58697c);
  for (let n = 0; n < 24; n++) {
    const a = (n * Math.PI) / 12;
    box(
      g,
      x + 1.96 * Math.cos(a),
      0.087,
      z + 1.96 * Math.sin(a),
      0.32,
      0.05,
      0.112,
      n % 2 ? gold : teal,
    ).rotation.y = -a - Math.PI / 2;
  }
}
function createTestActor(b) {
  const r = b.road;
  const o = movable(scene, 0, 0, 0, 'followTrial', b.id, serialOf(b) + ' · ' + testCrew[r.pilot]);
  const lean = group(o),
    bike = group(lean);
  const { body, wheels } = bikeBody(bike, b.model, 0, enamels[b.color][1], true);
  merge(body);
  const shade = shadow(o, 0, 0, 3.94, 1.58, 0.022);
  const pilot = group(lean),
    pilotShadow = shadow(pilot, 0, 0, 1.41, 1.31, 0.012);
  const rider = makeRider(pilot, raceColors[r.pilot], r.pilot);
  const tray = group(o);
  box(tray, 0, -0.11, 0, 4.68, 0.21, 2.53, gold);
  box(tray, 0, -0.02, 0, 4.33, 0.06, 2.32, 0x566b83);
  box(tray, 0, -0.38, 0, 4.51, 0.5, 2.4, ink);
  for (const side of [-1, 1]) {
    box(tray, 0, -0.36, side * 1.211, 2, 0.11, 0.03, light(0x66f6ff));
    for (const end of [-1, 1]) cyl(tray, end * 1.54, -0.42, side * 1.14, 0.25, 0.18, black, 'z');
  }
  merge(tray);
  const stop = box(bike, -1.105, 1.18, 0, 0.09, 0.11, 0.28, light(0xff2921));
  const headlamp = orb(bike, 1.113, 1.23, 0, 0.056, 0.12, 0.164, light(0xffffdb));
  const cone = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    color: 0xfffbd5,
  });
  const glow = orb(lean, 2.88, 0.028, 0, 2.1, 0.009, 0.84, cone);
  return { b, o, lean, pilot, pilotShadow, rider, wheels, shade, tray, stop, headlamp, glow, cone };
}
function drawTestActor(c) {
  const { b, o, lean, pilot, pilotShadow, rider, wheels, shade, tray, stop, headlamp, glow } = c,
    r = b.road,
    s = r.s;
  const pt = roadPath.pose(s);
  const pickup = r.state === 'collect',
    inspect = r.state === 'inspect',
    mounting = r.state === 'mount';
  const turn = smooth((r.elapsed - 0.03) / 2.35);
  const low = smooth((r.elapsed - 1.67) / 1.36);
  const rise = 0.705 * (1 - low);
  const yaw = s === 0 ? Math.PI * turn : pt.a;
  o.position.set(pt.x, pt.y + rise, pt.z);
  o.rotation.y = yaw;
  tray.visible = low < 1;
  shade.visible = low === 1;
  const driving = !pickup && !inspect && !mounting;
  const bank = Math.atan((pt.curve * r.v * r.v) / 13) * 0.74;
  lean.rotation.x = bank;
  for (const w of wheels) w.rotation.z = -s / bodyStyles[b.model].radius;
  wheels[1].rotation.y = -Math.atan(2 * bodyStyles[b.model].axle * pt.curve);
  const off = driving ? 0 : mounting ? 1 - smooth(r.clock / 2.35) : 1;
  let wave = 0;
  if (pickup) {
    const u = r.clock / 3.3,
      t = smooth(u);
    const dx = -4.97 * (1 - t),
      dz = 1.09 + 3.08 * (1 - t);
    pilot.position.set(
      dx * Math.cos(yaw) - dz * Math.sin(yaw),
      -0.013 - rise,
      dx * Math.sin(yaw) + dz * Math.cos(yaw),
    );
    pilot.rotation.y = 0.55 + smooth((u - 0.59) / 0.41) * (Math.PI - 0.55) - yaw;
    wave = 8 * Math.PI * t;
  } else {
    pilot.position.set(0, -0.011, -1.09 * smooth((off - 0.19) / 0.81));
    pilot.rotation.y = 0;
  }

  pilotShadow.visible = off > 0.72;
  poseCustomer(
    rider,
    {
      off,
      time: r.elapsed,
      mountSide: -1,
      stage: 'ride',
      driveSpeed: r.v,
      stride: wave,
      guestRoute: pickup ? [1] : [],
      collecting: true,
    },
    r.pilot,
  );
  if (inspect) {
    const u = Math.sin((Math.PI * r.clock) / 1.45);
    rider.head.rotation.z -= u * 0.44;
    rider.head.rotation.y -= 0.66 * u;
    rider.torso.rotation.z -= 0.37 * u;
    rider.head.position.x += 0.23 * u;
    rider.head.position.y -= 0.17 * u;
    rider.arms[1].arm.rotation.z += u * 0.88;
    rider.arms[1].lower.rotation.z += u * 0.51;
  }
  if (driving) {
    const tuck = smooth(r.v / 11);
    rider.head.position.y -= 0.17 * tuck;
    rider.head.position.x += 0.18 * tuck;
    rider.torso.rotation.z -= 0.22 * tuck;
    rider.head.rotation.y += bank * 0.72;
    rider.head.rotation.x = -bank * 0.35;
    rider.head.position.z = -bank * 0.28;
    rider.torso.position.z = -bank * 0.11;
    rider.arms.forEach(({ arm, side }) => {
      arm.rotation.z -= 0.14 * tuck + bank * side * 0.09;
    });
  }
  stop.visible = driving && (r.v < 1 || r.braking);
  headlamp.visible = glow.visible = driving && S.night;
}
function showTrials() {
  const list = testFleet();
  for (const [id, c] of roadActors)
    if (!list.includes(c.b)) {
      scene.remove(c.o);
      const n = mobileParts.indexOf(c.o);
      if (n !== -1) mobileParts.splice(n, 1);
      c.o.traverse((m) => {
        if (
          m.isMesh &&
          m.geometry !== cube &&
          m.geometry !== ball &&
          m.geometry !== plane &&
          m.geometry !== cylinder
        )
          m.geometry.dispose();
      });
      c.cone.dispose();
      roadActors.delete(id);
    }
  for (const b of list) {
    if (!roadActors.has(b.id)) roadActors.set(b.id, createTestActor(b));
    drawTestActor(roadActors.get(b.id));
  }
}
function roadCamera(b) {
  const r = b.road;
  const q = roadPath.pose(r.s);
  const walk = r.state === 'collect' ? 1 - smooth(r.clock / 3.3) : 0;
  const ahead = roadPath.pose(r.s + r.v * 0.2);
  target.set(q.x * 0.7 + ahead.x * 0.3 - 2.2 * walk, 1.24 + q.y, q.z * 0.7 + ahead.z * 0.3 + 1.65 * walk);
  if (!roadManual) {
    const v = smooth(r.v / 8.5);
    goalTilt = 0.66 + 0.17 * v + 0.13 * smooth((r.s - 1) / 6) * (1 - smooth((r.s - 25) / 10));
    goalYaw = 0.2 + 0.11 * v;
    zoom = 7.6 - 2.45 * v - 1.58 * walk;
  }
  const meter = $('#roadMeter');
  if (meter) meter.textContent = Math.round(r.v * 3.6) + ' km/h  ·  ' + roadText(b);
  const bar = $('#roadProgress');
  if (bar) bar.style.width = (r.s / roadPath.total) * 100 + '%';
}
let roadManual = false;
function trialHUD() {
  if (view !== 'product') return false;
  const b = testFleet().find((b) => b.id === focusProduct);
  if (!b) return false;
  const el = $('#followbar');
  el.hidden = false;
  $('#feed').hidden = true;
  replace(
    '#followbar',
    '<button class="followJob" data-a="trialList"><b>' +
      E(serialOf(b)) +
      '</b><span id="roadMeter">' +
      E(roadText(b)) +
      '</span><small>' +
      E(testCrew[b.road.pilot]) +
      '</small></button>' +
      I('fit', 'X', 'Dừng theo dõi') +
      '<div id="roadProgress"></div>',
  );
  return true;
}
