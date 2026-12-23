// Một xe mang cùng mã RV từ bệ K, qua sân F, đường D, đến cửa tiếp nhận.
// Kíp thử xe luân phiên. Người đang làm nhiệm vụ không nhận xe khác.
const testCrew = [
  'Đỗ Minh Tùng',
  'Trần Anh Thư',
  'Lê Quốc Bảo',
  'Hồ Thanh An',
  'Phan Hải Nam',
  'Ngô Minh Khoa',
  'Bùi Hoài Anh',
  'Đặng Khánh Sơn',
];
const raceColors = [0xff5029, 0x00c8be, 0x1984fe, 0xfdb11d, 0xbe62e9, 0x98e128, 0xf43869, 0x05aadd];
const roadPhases = {
  collect: 'Ra nhận xe',
  inspect: 'Kiểm tra trước khi chạy',
  mount: 'Lên xe',
  out: 'Ra đường thử',
  lap: 'Chạy thử',
  back: 'Về gara',
  gate: 'Chờ tiếp nhận',
  garage: 'Đã vào gara',
};
const testFleet = () => production().finished.filter((b) => b.road && !b.ticket);
function freePilot() {
  const used = new Set([...testFleet().map((b) => b.road.pilot), ...active().map((j) => j.testPilot)]);
  const start = production().delivery % testCrew.length;
  for (let i = 0; i < testCrew.length; i++) {
    const k = (i + start) % testCrew.length;
    if (!used.has(k)) return k;
  }
  return -1;
}
function dockBusy() {
  const list = testFleet();
  return list.length >= 3 || list.some((b) => b.road.s < 6) || freePilot() < 0;
}
function trialBlock() {
  const a = production();
  return a.slots[4] && a.p >= 0.82 && dockBusy() ? 'Chờ tổ lái thử tại sân F' : '';
}
function receiveProduct(b) {
  if (b.ticket || b.road || dockBusy()) return false;
  b.road = {
    pilot: freePilot(),
    state: 'collect',
    clock: 0,
    s: 0,
    v: 0,
    elapsed: 0,
    lapTime: 0,
    top: 0,
    laps: 0,
  };
  event(11, serialOf(b) + ' · ' + testCrew[b.road.pilot] + ' ra nhận xe tại F');
  return true;
}
// Lấy mẫu theo chiều dài cung, không gắn tốc độ vào tần số vẽ.
function buildRoad() {
  const nodes = [];
  const add = (x, z) => {
    const last = nodes.at(-1);
    const s = last ? last.s + Math.hypot(x - last.x, z - last.z) : 0;
    if (!last || s > last.s + 1e-7) nodes.push({ x, z, s });
  };
  const length = () => nodes.at(-1).s;
  const R = 12.95;
  for (let k = 0; k <= 500; k++) {
    const x = 60.6 - (49.6 * k) / 500;
    add(x, 70.25 + 1.7 * smooth((33 - x) / 19));
  }
  const enter = length();
  // Hoàn thành một vòng, rời sân qua đường nhánh phía tây.
  function turn(x, z, r, from, to) {
    const n = Math.ceil(Math.abs(to - from) * r * 10);
    for (let k = 1; k <= n; k++) {
      const a = from + ((to - from) * k) / n;
      add(x + r * Math.cos(a), z + r * Math.sin(a));
    }
  }
  function segment(x, z) {
    const a = nodes.at(-1),
      n = Math.ceil(10 * Math.hypot(x - a.x, z - a.z));
    for (let i = 1; i <= n; i++) add(a.x + ((x - a.x) * i) / n, a.z + ((z - a.z) * i) / n);
  }
  const pi = Math.PI;
  segment(-19, 59 + R);
  turn(-19, 59, R, pi / 2, 1.5 * pi);
  segment(11, 59 - R);
  turn(11, 59, R, 1.5 * pi, 2.5 * pi);
  const finish = length();
  segment(-19, 59 + R);
  turn(-19, 59, R, pi / 2, pi);
  const exit = length();
  for (let i = 1; i <= 240; i++) add(-31.95 - 6.05 * smooth(i / 240), 59 - (24 * i) / 240);
  segment(-38, 11.75);
  const corner = length();
  turn(-33, 11.75, 5, pi, 1.5 * pi);
  const total = length();
  function at(s) {
    if (s <= 0) return nodes[0];
    if (s >= total) return nodes.at(-1);
    let l = 0,
      h = nodes.length - 1;
    while (h - l > 1) {
      const mid = (l + h) >> 1;
      if (nodes[mid].s > s) h = mid;
      else l = mid;
    }
    const a = nodes[l],
      b = nodes[h],
      u = (s - a.s) / (b.s - a.s);
    return { x: a.x + u * (b.x - a.x), z: a.z + u * (b.z - a.z) };
  }
  function heading(s) {
    if (s <= 0) return Math.PI;
    if (s >= total) return 0;
    const a = at(s - 0.66),
      b = at(s + 0.66);
    return Math.atan2(a.z - b.z, b.x - a.x);
  }
  function pose(s) {
    const p = at(s),
      a = heading(s),
      delta = heading(s + 1.58) - heading(s - 1.58);
    const curve = -Math.atan2(Math.sin(delta), Math.cos(delta)) / 3.16;
    const y =
      0.095 - 0.03 * smooth((s - 1) / 5) - 0.12 * smooth((s - 43) / 2) + 0.103 * smooth((s - corner) / 7.85);
    return { x: p.x, z: p.z, y, a, curve };
  }
  return { enter, finish, exit, corner, total, pose, lap: finish - enter };
}
const roadPath = buildRoad();
function trialPhase(b, key) {
  const f = b.road;
  if (key === f.state) return;
  f.state = key;
  f.clock = 0;
  if (['lap', 'back', 'gate'].includes(key))
    event(
      11,
      serialOf(b) +
        ' · ' +
        roadPhases[key] +
        (key === 'back' ? ' · 1 vòng đạt ' + f.lapTime.toFixed(1) + ' giây' : ''),
    );
  mark();
}
function gateOpen(b) {
  return (
    !S.units[0].paused &&
    active().length < 12 &&
    !active().some((j) => j.plate === serialOf(b) || (j.flow?.bay === -1 && j.flow.x < -29.24))
  );
}
function transferTrial(b) {
  if (b.ticket || !b.road.laps || !gateOpen(b)) return false;
  const r = b.road,
    j = order('check', BK_N[b.model], serialOf(b), testCrew[r.pilot], -1, true);
  if (!j) return false;
  b.ticket = j.id;
  j.factoryPaint = enamels[b.color][1];
  j.testPilot = r.pilot;
  j.design = { model: b.model, trim: 0 };
  j.roadReport = { lap: r.lapTime, top: r.top, distance: roadPath.lap };
  j.flow.x = -33;
  j.flow.z = laneZ;
  j.flow.roll = r.s;
  j.flow.driveSpeed = r.v;
  trialPhase(b, 'garage');
  event(0, serialOf(b) + ' · Kết thúc chạy thử, chuyển kiểm tra nội bộ', j.id);
  return true;
}
function advanceTrials(dt) {
  if (S.paused || !dt) return;
  const d = dt * S.speed,
    a = production(),
    route = roadPath;
  let ahead = null;
  for (const b of testFleet().reverse()) {
    const r = b.road;
    r.clock += d;
    r.elapsed += d;
    dirty = true;
    if (r.state === 'collect' && r.clock >= 3.3) trialPhase(b, 'inspect');
    if (r.state === 'inspect' && r.clock >= 1.45) trialPhase(b, 'mount');
    if (r.state === 'mount' && r.clock >= 2.35) trialPhase(b, 'out');
    if (['collect', 'inspect', 'mount'].includes(r.state)) {
      ahead = r;
      continue;
    }
    const onTrack = r.s >= route.enter && r.s < route.finish;
    if (onTrack) r.lapTime += d;
    let limit = route.total;
    if (ahead) {
      limit = Math.min(limit, ahead.s - 5.6);
      if (r.s < route.enter && ahead.s < route.finish + 8) limit = Math.min(limit, route.enter - 12);
    }
    if (!gateOpen(b)) limit = Math.min(limit, route.corner - 3.5);
    const dot = route.pose(r.s + 1.1);
    let v =
      r.s < 32 ? 5.9 : r.s < route.enter ? 8.2 : r.s < route.exit ? 10.6 : r.s < route.corner - 7 ? 6.8 : 3.8;
    if (onTrack && Math.abs(dot.curve) > 0.02) v = 8.6;
    v = Math.min(v, Math.sqrt(3.8 ** 2 + 6 * Math.max(0, route.corner - 5 - r.s)));
    const needStop = limit < route.total;
    if (needStop) v = Math.min(v, Math.sqrt(5.2 * Math.max(0, limit - r.s)));
    const old = r.v;
    r.braking = v < r.v - 0.15;
    r.v += Math.max(-3.5 * d, Math.min(v - r.v, 2.9 * d));
    const ds = Math.max(0, Math.min(limit - r.s, d * (old + r.v) * 0.5));
    r.s += ds;
    if (needStop && limit - r.s < 0.001) r.v = 0;
    if (r.s >= route.enter && r.s < route.finish) {
      trialPhase(b, 'lap');
      r.top = Math.max(r.top, r.v);
    }
    if (r.s >= route.finish && !r.laps) {
      r.laps = 1;
      trialPhase(b, 'back');
    }
    if (r.s >= route.corner - 15 && r.v < 0.02) trialPhase(b, 'gate');
    if (r.state === 'gate' && r.v > 0.1) trialPhase(b, 'back');
    if (r.s >= route.total - 0.0001 && transferTrial(b)) continue;
    ahead = r;
  }
}
function roadText(b) {
  const r = b.road;
  if (!r) return 'Chờ nhận xe';
  if (r.state === 'lap')
    return 'Chạy thử · ' + Math.floor(r.s - roadPath.enter) + ' / ' + Math.round(roadPath.lap) + ' m';
  if (r.state === 'out' && r.v < 0.05 && r.clock > 2) return 'Chờ đường thử';
  if (r.state === 'garage') return 'Đã chạy thử · Phiếu #' + b.ticket;
  return roadPhases[r.state];
}
function roadButton(b) {
  const j = b.ticket && jobOf(b.ticket);
  return item(
    j ? (j.done ? 'job' : 'track') : b.road ? 'followTrial' : 'takeProduct',
    b.ticket || b.id,
    serialOf(b) + ' · ' + BK_N[b.model],
    (b.road ? testCrew[b.road.pilot] + ' · ' : '') + (j ? block(j) : roadText(b)),
    'Locate',
  );
}
function trialPanel() {
  const list = testFleet();
  return (
    tools(
      B('roadDemo', liveGarage ? 'Thoát demo' : 'Chạy thử 1000cc', 'CirclePlay', '', 'primary'),
      B('yard', 'Đường thử D', 'Map', 0),
      B('dispatchLog', 'Sổ xuất xưởng', 'Boxes'),
    ) +
    h('Sân F → Đường D → Gara') +
    (list.map(roadButton).join('') ||
      note('Đợi xe tiếp theo ở sân F. Mỗi xe mới được tự động phân người lái.')) +
    h('Kiểm tra sau chạy thử') +
    (production()
      .finished.filter((b) => b.road && b.ticket && !jobOf(b.ticket)?.done)
      .map(roadButton)
      .join('') || p('Chưa có xe đang kiểm tra.')) +
    h('Tổ lái thử · ' + testCrew.length + ' người') +
    testCrew
      .map((name, i) => {
        const b = list.find((b) => b.road.pilot === i),
          j = active().find((j) => j.testPilot === i);
        return b || j
          ? item(
              b ? 'followTrial' : 'track',
              b?.id || j.id,
              name,
              b ? serialOf(b) + ' · ' + roadText(b) : j.plate + ' · ' + block(j),
              'Locate',
            )
          : p(name + ' · Sẵn sàng');
      })
      .join('')
  );
}
