// Luồng vật lý của một phiếu. Lưu cả vị trí, quãng đường, người nhận và trạng thái khách.
const laneZ = 6.75,
  checkInX = -20.7,
  finalX = 27.55,
  dockZ = (id) => (id === 11 ? -0.06 : 13.44);
const bayX = (id) => position[id].x;
const atBay = (id) => liftZones.includes(id);
const bikeDock = (id) => [bayX(id), dockZ(id), id === 11 ? Math.PI / 2 : -Math.PI / 2];
const dockOwner = (id) => active().find((j) => j.flow?.bay === id || j.flow?.to === id);
const serviceLabels = {
  queue: 'Xe vào hàng',
  off: 'Khách xuống xe',
  receive: 'Nhân viên ra tiếp nhận',
  check: 'Nhận xe và ghi phiếu',
  ready: 'Chờ điều phối',
  fetch: 'Nhân viên tới nhận xe',
  grip: 'Tiếp nhận tay lái',
  push: 'Dắt xe',
  secure: 'Cố định bánh trước',
  up: 'Nâng xe',
  work: 'Đang thao tác',
  down: 'Hạ bàn nâng',
  review: 'Chờ duyệt QC',
  return: 'Giao chìa khóa',
  mount: 'Khách lên xe',
  ride: 'Rời gara',
  storeIn: 'Hạ xe vào kho B1',
  storeOut: 'Nâng xe lên giao khách',
  park: 'Dắt xe vào ô B1',
  stowWalk: 'Đã dựng xe · Trở về thang B1',
  collect: 'Nhân viên tới lấy xe',
  retrieve: 'Lùi xe ra thang B1',
  present: 'Dắt xe ra gặp khách',
  waitingGuest: 'Chờ khách tới quầy',
  stored: 'Kho B1 · Sẵn sàng tự lái',
  redo: 'Chờ đưa xe làm lại',
};
const taskNames = {
  oil: 'Thay nhớt và lọc gió',
  brake: 'Kiểm tra cụm phanh',
  plug: 'Kiểm tra bugi, kim phun',
  tire: 'Thao tác ở bánh sau',
  chain: 'Kiểm tra bộ truyền động',
  batt: 'Kiểm tra nguồn điện',
  full: 'Bảo dưỡng động cơ và bánh xe',
};
function serviceText(j) {
  const f = j.flow;
  if (!f || j.done) return '';
  if (f.stage === 'park' || f.stage === 'collect' || f.stage === 'retrieve')
    return serviceLabels[f.stage] + ' · Ô ' + pad(f.slot + 1);
  if (f.stage === 'stored' && j.release) return 'Đợi thang giao xe';
  if (j.roadReport) {
    if (f.stage === 'off') return 'Lái thử viên xuống xe';
    if (f.stage === 'mount') return 'Lái thử viên nhận lại xe';
    if (f.stage === 'check') return 'Bàn giao xe sau chạy thử';
  }
  if (f.stage === 'push')
    return (
      (f.rollingBack ? 'Lùi xe' : 'Dắt xe') +
      ' · ' +
      (atBay(f.to) ? zones[f.to].short : f.redo ? 'Khu chờ' : 'Bàn giao')
    );
  if (f.stage === 'work')
    return {
      7: 'Đọc dữ liệu chẩn đoán',
      8: repairBeat(j).name,
      10: 'Rửa và chăm sóc xe',
      11: 'Kiểm tra trước bàn giao',
    }[where(j)];
  if (f.stage === 'ready') return '';
  return serviceLabels[f.stage] || '';
}
function phase(j, name) {
  const f = j.flow;
  f.stage = name;
  f.time = 0;
  if (
    [
      'off',
      'check',
      'push',
      'up',
      'down',
      'mount',
      'park',
      'collect',
      'retrieve',
      'present',
      'return',
    ].includes(name)
  ) {
    let text = serviceText(j);
    if (j.staff >= 0) text += ' · ' + staff[j.staff].name;
    event(where(j), j.plate + ' · ' + text, j.id);
  }
  mark();
}
function newFlow(j) {
  const t = step(j),
    bay =
      t === 0
        ? -1
        : t === 1
          ? 7
          : t === 2 || t === 3
            ? j.k === 'wash'
              ? 10
              : 7
            : t === 4
              ? 8
              : t === 5
                ? 10
                : 11;
  let slot = 0;
  while (active().some((o) => o.flow?.slot === slot)) slot++;
  const f = (j.flow = {
    stage: bay < 0 ? 'queue' : 'ready',
    bay,
    to: -1,
    time: 0,
    x: Math.min(
      -33,
      ...active()
        .filter((o) => o !== j && o.flow?.bay === -1)
        .map((o) => o.flow.x - 3.75),
    ),
    z: laneZ,
    a: 0,
    slot,
    off: bay < 0 ? 0 : 1,
    guestX: 0,
    guestZ: 0,
    guestAngle: 0,
    stride: 0,
    roll: 0,
  });
  if (bay >= 0) {
    [f.x, f.z, f.a] = bikeDock(bay);
    [f.guestX, f.guestZ] = guestSeat(f);
    f.guestAngle = Math.PI / 2;
    if (j.review) f.stage = 'review';
  }
  return f;
}
function guestSeat(f) {
  return [-26.95 + (f.slot % 6) * 1.55, 10.05 + Math.floor(f.slot / 6) * 0.89];
}
function initFlows() {
  // Khôi phục vị trí khi mở dữ liệu phiên cũ.
  for (let j of active().sort((a, b) => step(b) - step(a) || a.id - b.id)) {
    if (!j.design) assignDesign(j);
    if (j.flow) {
      const q = j.flow;
      if (q.stage === 'stored' && !q.parked) parkPose(q, 1);
      continue;
    }
    let f = newFlow(j);
    if (atBay(f.bay) && active().some((o) => o !== j && o.flow?.bay === f.bay)) {
      f.bay = -1;
      f.stage = 'queue';
      f.z = laneZ;
      f.a = 0;
      f.off = 0;
      j.staff = -1;
      j.review = false;
    }
  }
}
function shiftAngle(a, b, t) {
  return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
}
function moveFoot(p, points, d, speed) {
  let travel = 0,
    budget = d * speed;
  while (points.length && budget > 0) {
    let dx = points[0][0] - p.x,
      dz = points[0][1] - p.z,
      len = Math.hypot(dx, dz);
    if (len < 0.001) {
      points.shift();
      continue;
    }
    const dist = Math.min(len, budget);
    p.x += (dx * dist) / len;
    p.z += (dz * dist) / len;
    p.a = Math.atan2(dx, dz);
    budget -= dist;
    travel += dist;
    if (dist >= len - 0.0001) points.shift();
  }
  return travel;
}
function guestWalk(j, d) {
  const f = j.flow;
  if (!f.guestRoute?.length || j.held) return;
  let p = { x: f.guestX, z: f.guestZ, a: f.guestAngle };
  const ds = moveFoot(p, f.guestRoute, d, f.collecting ? 2.75 : 1.7);
  f.guestX = p.x;
  f.guestZ = p.z;
  f.guestAngle = shiftAngle(f.guestAngle, p.a - Math.PI / 2, Math.min(1, d * 9));
  f.stride += ds * 4;
  if (!f.guestRoute.length) f.guestAngle = f.collecting ? 0 : Math.PI / 2;
}
function callCustomer(f) {
  if (f.collecting) return;
  f.collecting = true;
  f.guestRoute = [
    [-21.55, 9.84],
    [-21.55, 8.36],
    [26.98, 8.36],
    [finalX + 2.8, 7.79],
  ];
}
function queueBikes(d) {
  if (active().some((j) => !j.flow || !j.design)) initFlows();
  let limit = checkInX;
  for (let j of active()
    .filter((j) => j.flow.bay === -1)
    .sort((a, b) => a.id - b.id)) {
    const f = j.flow;
    if (f.stage === 'push') {
      limit = Math.min(limit, f.x - 3.75);
      continue;
    }
    if (f.stage === 'queue') {
      if (!j.held && !S.units[0].paused) {
        const dx = Math.max(0, limit - f.x);
        f.driveSpeed = Math.min((f.driveSpeed ?? 0) + d * 3.8, 4.2, Math.sqrt(7 * dx));
        let ds = Math.min(dx, d * f.driveSpeed);
        f.x += ds;
        f.roll += ds;
        f.moving = ds > 0.001;
        if (Math.abs(f.x - checkInX) < 0.01 && limit === checkInX) {
          f.moving = false;
          f.driveSpeed = 0;
          phase(j, 'off');
        }
      }
    }
    limit = Math.min(f.x - 3.75, limit - 3.75);
  }
  for (const j of active()) guestWalk(j, d);
}
// Đường dắt xe gồm đoạn thẳng và cung tròn tiếp tuyến, có tiến và lùi.
const staging = (id) => id >= 91 && id <= 96;
const reworkSlots = [91, 92, 93, 94, 95, 96];
function serviceRoute(from, to) {
  if (staging(from)) {
    let prior = getRoute(11, from);
    let turn = prior.findIndex((p) => p.x > 28.5);
    let route = prior
      .slice(turn)
      .reverse()
      .map((p) => ({ ...p, s: prior.at(-1).s - p.s, reverse: true }));
    let start = route.at(-1).s,
      rest = getRoute(98, to);
    for (let p of rest)
      route.push({ ...p, s: p.s + start + (prior[turn].x - finalX), reverse: p.s === 0 || p.reverse });
    return route;
  }
  const a = atBay(from) ? bikeDock(from) : [from === 98 ? finalX : checkInX, laneZ, 0];
  const path = [{ x: a[0], z: a[1], a: a[2], s: 0, reverse: false }];
  function add(x, z, ang, reverse) {
    let p = path[path.length - 1];
    const dist = Math.hypot(x - p.x, z - p.z);
    if (dist > 0.00001) path.push({ x, z, a: ang, s: p.s + dist, reverse });
  }
  const R = 2.06;
  function bend(b, reverse) {
    const side = b === 11 ? -1 : 1,
      x = bayX(b);
    for (let k = 0; k <= 36; k++) {
      let phi = ((reverse ? 36 - k : k) * Math.PI) / 72;
      add(x - R + R * Math.sin(phi), laneZ + side * R * (1 - Math.cos(phi)), -side * phi, reverse);
    }
  }
  if (atBay(from)) bend(from, true);
  if (atBay(to)) {
    if (from === 98) add(bayX(to) - R - 2.4, laneZ, 0, true);
    // Hai bệ đối diện dùng chung điểm tiếp tuyến.
    bend(to, false);
    add(bayX(to), dockZ(to), bikeDock(to)[2], false);
  } else if (staging(to)) {
    add(29, laneZ, 0, false);
    for (let k = 1; k <= 32; k++) {
      let phi = (k * Math.PI) / 64;
      add(29 + R * Math.sin(phi), laneZ - R + R * Math.cos(phi), phi, false);
    }
    add(29 + R, -16.9 + (to - 91) * 3.69, Math.PI / 2, false);
  } else add(finalX, laneZ, 0, false);
  return path;
}
const routes3d = new Map();
function getRoute(a, b) {
  const k = a + ':' + b;
  if (!routes3d.has(k)) routes3d.set(k, serviceRoute(a, b));
  return routes3d.get(k);
}
function handlePoint(f, offset = 0.99) {
  // Nhân viên dắt bên trái xe.
  return [
    f.x - 0.06 * Math.cos(f.a) - offset * Math.sin(f.a),
    f.z + 0.06 * Math.sin(f.a) - offset * Math.cos(f.a),
  ];
}
function targetBay(j) {
  const f = j.flow,
    t = step(j);
  if (f.redo) return reworkSlots.find((id) => !dockOwner(id)) ?? -2;
  if (t === 8) return 99;
  if (t === 0 || f.bay === -1)
    return (
      j.path
        .slice(j.index)
        .map((k) => steps[k][0])
        .find(atBay) ?? 11
    );
  return where(j);
}
function bayBlocked(id) {
  return atBay(id) && (offlineBay(id) || S.units[id].paused || liftState(id).mode !== 'auto');
}
function laneBusy(j) {
  return active().some((q) => q !== j && q.flow?.stage === 'push');
}
function canReserve(j, to) {
  if (to === -2) return false;
  const occupant = dockOwner(to);
  if (occupant && occupant !== j) return false;
  if (
    (to === 99 || to === 98) &&
    active().some((q) => q !== j && [98, 99].some((b) => q.flow?.bay === b || q.flow?.to === b))
  )
    return false;
  return !atBay(to) || (!bayBlocked(to) && liftState(to).height <= 0.001);
}
function planWalk(j, point, stage) {
  const f = j.flow,
    id = j.staff,
    actor = team[id]?.o;
  let [x, z] = f.worker
    ? [f.worker.x, f.worker.z]
    : actor
      ? [actor.position.x, actor.position.z]
      : station(id, 0);
  let path = pathTo([x, z], point);
  if (!path.length) path = [point];
  f.worker = { x, z, a: f.worker?.a ?? actor?.rotation.y ?? 0, path };
  phase(j, stage);
}
function nearBike(j, phaseName) {
  const f = j.flow;
  if (f.bay === -1) {
    planWalk(j, [checkInX - 1.98, 5.58], phaseName);
    f.worker.path.push(handlePoint(f, 1.19));
  } else if (staging(f.bay)) {
    planWalk(j, [28.86, laneZ], phaseName);
    f.worker.path.push([29.53, laneZ], [29.53, f.z], handlePoint(f, 1.19));
  } else planWalk(j, handlePoint(f, 1.19), phaseName);
}
function walkToBike(f, d) {
  let a = f.worker;
  const dest = a.path.at(-1);
  const remaining = dest ? Math.hypot(a.x - dest[0], a.z - dest[1]) : 0;
  const speed = Math.min(2.42, 0.2 + Math.sqrt(6.2 * remaining));
  a.speed = (a.speed || 0) + (speed - (a.speed || 0)) * (1 - Math.exp(-d * 7));
  moveFoot(a, a.path, d, Math.max(0.12, a.speed));
  return !a.path.length;
}
function moveBike(j, d) {
  const f = j.flow,
    path = getRoute(f.bay, f.to),
    end = path[path.length - 1].s;
  let remaining = end - f.dist;
  // Hãm trước đoạn đổi chiều, giảm tốc khi quay đầu và lùi khỏi bàn nâng.
  const here = path.findIndex((q) => q.s > f.dist + 1e-6);
  const k = Math.max(1, here),
    rev = path[k]?.reverse;
  let corner = 0,
    brake = remaining;
  for (let n = k; n < path.length && path[n - 1].s < f.dist + 1.55; n++) {
    if (path[n].reverse !== rev) {
      brake = Math.min(brake, path[n - 1].s - f.dist);
      break;
    }
    corner = Math.max(corner, Math.abs(path[n].a - path[n - 1].a) / (path[n].s - path[n - 1].s || 1));
  }
  const limit = corner > 0.25 ? 1.04 : rev ? 1.2 : 1.76;
  const desired = 0.24 + (limit - 0.24) * smooth(Math.min(f.dist / 1.25 + 0.16, brake / 1.52));
  let speed = (f.pushSpeed =
    (f.pushSpeed ?? 0.08) + (desired - (f.pushSpeed ?? 0.08)) * (1 - Math.exp(-d * 6)));
  let ds = Math.min(remaining, d * Math.min(speed, Math.sqrt(4.8 * Math.max(remaining, 0))));
  f.dist += ds;
  let ix = path.findIndex((p) => p.s >= f.dist - 0.000001 && p.s > 0);
  if (ix < 1) ix = path.length - 1;
  let p = path[ix - 1],
    q = path[ix],
    t = Math.min(1, (f.dist - p.s) / (q.s - p.s));
  f.x = p.x + (q.x - p.x) * t;
  f.z = p.z + (q.z - p.z) * t;
  f.a = shiftAngle(p.a, q.a, t);
  f.roll += q.reverse ? -ds : ds;
  if (f.rollingBack !== q.reverse) {
    f.rollingBack = q.reverse;
    mark();
  }
  let [x, z] = handlePoint(f, 1.04);
  f.worker = { x, z, a: f.a + 1.23, path: [] };
  if (remaining - ds < 0.0001) {
    f.bay = f.to;
    f.to = -1;
    f.rollingBack = false;
    if (staging(f.bay)) {
      f.redo = false;
      j.staff = -1;
      j.left = 0;
      f.worker = null;
      const sender = j.history.at(-1)?.id;
      j.index = j.path.indexOf(j.k === 'wash' ? 5 : j.k === 'check' ? 1 : 4);
      if (typeof Handover !== 'undefined') Handover.request(j, 11, where(j), sender);
      phase(j, 'ready');
    } else if (f.bay === 99) {
      phase(j, 'storeIn');
    } else if (step(j) === 0) {
      complete(j);
      f.worker = null;
      phase(j, 'ready');
    } else if (!atBay(where(j))) {
      f.worker = null;
      phase(j, 'ready');
    } else {
      planWalk(j, toolPoint(j, true), 'secure');
    }
  }
}
function toolPoint(j, secure = false) {
  const f = j.flow;
  const offset = secure
    ? 0.99
    : where(j) !== 8
      ? 0
      : j.k === 'tire' || j.k === 'chain'
        ? -0.84
        : j.k === 'brake'
          ? 0.9
          : 0;
  return [f.x - 1.32 * Math.sin(f.a), f.z - offset * Math.sin(f.a)];
}
function startPush(j) {
  let f = j.flow;
  if (laneBusy(j) || !canReserve(j, f.to)) return;
  f.dist = 0;
  f.pushSpeed = 0.08;
  f.rollingBack = atBay(f.bay) || f.bay === 98;
  phase(j, 'push');
}
function endQC(j, pass) {
  if (pass) {
    complete(j);
    j.flow.worker = null;
    phase(j, 'ready');
  } else {
    j.tries++;
    j.history.push({ t: 6, id: j.staff, time: stamp(), detail: 'Yêu cầu làm lại' });
    event(11, j.plate + ' cần làm lại lần ' + j.tries, j.id);
    j.flow.redo = true;
    phase(j, 'redo');
  }
}
function gateJob(j, d) {
  const f = j.flow,
    t = step(j),
    z = where(j);
  if (f.stage === 'queue') return false;
  if (f.stage === 'stored') {
    f.time += d;
    if (!j.release && (S.autoReturn || liveGarage) && f.time >= 90) {
      j.release = true;
      mark();
    }
    if (!j.release || !canReserve(j, 99)) return false;
    f.bay = 99;
    phase(j, 'collect');
    callCustomer(f);
  }
  if (f.stage === 'off') {
    f.time += d;
    f.off = smooth((f.time - 0.38) / 2.08);
    if (f.off >= 1) {
      f.guestX = f.x;
      f.guestZ = f.z + 1.04;
      f.guestAngle = 0;
      f.guestRoute = [[-21.55, 8.51], [-21.55, 9.78], guestSeat(f)];
      phase(j, 'ready');
    }
    return false;
  }
  if (bayBlocked(f.bay) || bayBlocked(f.to)) return false;
  if (f.stage === 'ready' && atBay(z) && f.bay !== z && !canReserve(j, z)) return false;
  if (f.stage === 'ready' && t === 8 && !canReserve(j, 99)) return false;
  return true;
}
function doPhysical(j, d) {
  const f = j.flow,
    t = step(j),
    z = where(j);
  f.time += d;
  if (f.stage === 'ready' || f.stage === 'redo') {
    if (t === 0) nearBike(j, 'receive');
    else if (f.redo || t === 8 || atBay(z) || f.bay === -1) {
      const to = targetBay(j);
      if (f.bay !== to) {
        if (!canReserve(j, to)) return;
        f.to = to;
        nearBike(j, 'fetch');
      } else planWalk(j, toolPoint(j, true), 'secure');
    }
    return;
  }
  switch (f.stage) {
    case 'receive':
      if (walkToBike(f, d)) phase(j, 'check');
      break;
    case 'check': {
      if (f.time < 2.0) return;
      const to = targetBay(j);
      if (!canReserve(j, to) || active().filter((o) => staging(o.flow?.bay)).length >= 2) return;
      f.to = to;
      phase(j, 'grip');
      break;
    }
    case 'fetch':
      if (walkToBike(f, d)) phase(j, 'grip');
      break;
    case 'grip':
      {
        const [x, z] = handlePoint(f, 1.19 - 0.15 * smooth(f.time / 0.58));
        f.worker.x = x;
        f.worker.z = z;
        if (f.time > 0.62) startPush(j);
      }
      break;
    case 'push':
      moveBike(j, d);
      break;
    case 'secure':
      if (!walkToBike(f, d)) {
        f.time = 0;
        return;
      }
      if (f.time >= 1.08) planWalk(j, toolPoint(j), 'up');
      break;
    case 'up':
      if (walkToBike(f, d) && liftState(z).height > 0.999) phase(j, 'work');
      break;
    case 'work':
      if (liftState(z).height < 0.999) return;
      j.left = Math.max(0, j.left - d * (j.priority ? 1.6 : 1) * (S.units[z].ot ? 1.4 : 1));
      if (!j.left) phase(j, 'down');
      break;
    case 'down':
      if (liftState(z).height < 0.001) {
        if (t === 6 && S.qcManual) {
          j.review = true;
          phase(j, 'review');
          event(11, j.plate + ' đang chờ duyệt kết quả kiểm định', j.id);
        } else {
          complete(j);
          f.worker = null;
          phase(j, 'ready');
        }
      }
      break;
    case 'storeIn':
      if (f.time >= 2.2) {
        phase(j, 'park');
        parkPose(f, 0);
      }
      break;
    case 'park':
      parkPose(f, Math.min(1, f.time / parkSeconds(f)));
      if (f.parked) {
        phase(j, 'stowWalk');
        f.worker.path = [
          [f.worker.x, laneZ - 1],
          [finalX, laneZ - 1],
        ];
      }
      break;
    case 'stowWalk':
      if (f.time > 0.47 && walkToBike(f, d)) {
        f.bay = 200 + f.slot;
        f.worker = null;
        j.staff = -1;
        j.left = 0;
        j.release = false;
        j.storedAt = stamp();
        phase(j, 'stored');
        event(z, j.plate + ' · Đã vào kho B1 · Phím K để tự lái hoặc giao xe', j.id);
        if (typeof toast === 'function') toast(j.bike + ' đã vào kho B1 · Nhấn K để lái');
      }
      break;
    case 'collect': {
      if (!f.worker) {
        const [x, z] = handlePoint(f, 1.04);
        f.worker = {
          x: finalX,
          z: laneZ - 1,
          a: 1.57,
          path: [
            [x, laneZ - 1],
            [x, z],
          ],
        };
      }
      if (walkToBike(f, d)) {
        phase(j, 'retrieve');
        f.rollingBack = true;
      }
      break;
    }
    case 'retrieve':
      parkPose(f, Math.max(0, 1 - f.time / parkSeconds(f)));
      if (f.time >= parkSeconds(f)) {
        f.rollingBack = false;
        phase(j, 'storeOut');
      }
      break;
    case 'storeOut':
      if (f.time >= 2.2) phase(j, 'present');
      break;
    case 'present': {
      const x = finalX + 2.8 * smooth(f.time / 2.5);
      f.roll += x - f.x;
      f.x = x;
      const [wx, wz] = handlePoint(f, 1.04);
      f.worker = { x: wx, z: wz, a: 1.23, path: [] };
      if (f.time >= 2.5) {
        f.worker.path = [
          [f.x - 1.95, laneZ - 1.04],
          [f.x - 1.95, laneZ + 1.04],
          [f.x - 1.35, laneZ + 1.04],
        ];
        phase(j, 'waitingGuest');
      }
      break;
    }
    case 'waitingGuest':
      if (walkToBike(f, d) && !f.guestRoute?.length) {
        f.guestAngle = Math.PI;
        phase(j, 'return');
      }
      break;
    case 'return':
      if (!f.guestRoute?.length && f.time > 1.65) {
        f.guestAngle = 0;
        phase(j, 'mount');
      }
      break;
    case 'mount':
      f.off = 1 - smooth(f.time / 2.08);
      if (!f.off) {
        f.worker = null;
        phase(j, 'ride');
      }
      break;
    case 'ride':
      f.driveSpeed = Math.min(3.9, (f.driveSpeed || 0) + d * 2.6);
      f.x += d * f.driveSpeed;
      f.roll += d * f.driveSpeed;
      if (f.x > 33.6) {
        complete(j);
        delete j.flow;
      }
      break;
  }
}
function operation(j) {
  return j?.flow && j.staff >= 0 && j.flow.worker ? j.flow : null;
}
function liftMax(id) {
  return id === 10 ? 0.41 : id === 11 ? 0.62 : id === 7 ? 0.77 : 0.64;
}
function contactHeight(x, z) {
  for (let id of liftZones) {
    if (Math.abs(x - bayX(id)) > 1.02) continue;
    const s = (z - dockZ(id)) * (id === 11 ? -1 : 1);
    if (s > 2.24 || s < -4.3) continue;
    return 0.048 + Math.min(1, (s + 4.3) / 2.08) * (0.401 + liftState(id).height * liftMax(id));
  }
  return 0.048;
}

// Mặt cắt kho tách khỏi tầng trệt. Lưu vị trí theo tọa độ tương đối của thang.
const basementShift = -375;
function insideB1(f) {
  return !!f && ['park', 'stowWalk', 'stored', 'collect', 'retrieve'].includes(f.stage);
}
function parkSeconds(f) {
  return (8.3 + (f.slot % 6) * 3.14) / 1.34;
}
function parkPose(f, t) {
  const side = f.slot < 6 ? 1 : -1;
  const lane = 2.25 + (f.slot % 6) * 3.14,
    R = 1.94,
    bend = (R * Math.PI) / 2;
  const length = lane + bend + 3.0;
  const edge = 0.17;
  const r = Math.min(t, 1 - t);
  const s = r < edge ? (r * r) / (2 * edge) : r - edge / 2;
  const d = length * (t > 0.5 ? 1 - s / (1 - edge) : s / (1 - edge));
  const angle = Math.min(Math.PI / 2, Math.max(0, (d - lane) / R));
  const x = finalX + Math.min(d, lane) + R * Math.sin(angle);
  const z = laneZ + side * (R * (1 - Math.cos(angle)) + Math.max(0, d - lane - bend));
  f.roll += d - (f.parkTravel ?? 0);
  f.parkTravel = d;
  f.x = x;
  f.z = z;
  f.a = -side * angle;
  f.parked = t >= 1;
  if (f.stage !== 'stored') {
    const [wx, wz] = handlePoint(f, 1.04);
    f.worker = { x: wx, z: wz, a: f.a + 1.23, path: [] };
  }
}
// Nhịp động tác theo phần công việc đã thực hiện, kể cả khi tăng ca hoặc tạm dừng.
function repairBeat(j) {
  const progress = Math.min(0.9999, Math.max(0, 1 - j.left / (j.duration || 1)));
  const tap = ['full', 'chain', 'tire'].includes(j.k);
  const cuts = [0, 0.19, 0.33, 0.59, 0.81, 1];
  const i = cuts.findIndex((v) => v > progress) - 1;
  const names = [
    'Tra sổ kỹ thuật',
    'Chỉ vị trí trên xe',
    'Vặn cờ lê',
    tap ? 'Gõ búa cao su lên đệm gá' : 'Đối chiếu thông số',
    'Siết kiểm tra',
  ];
  return { i, t: (progress - cuts[i]) / (cuts[i + 1] - cuts[i]), tap, name: names[i] };
}
