// Dữ liệu phiên và bộ điều phối theo quy tắc
function fresh() {
  return {
    equipment: {},
    jobs: [],
    autoReturn: false,
    events: [],
    stock: Object.fromEntries(parts.map((p, i) => [p, [30, 25, 20, 40, 10, 12, 5, 20][i]])),
    people: staff.map(() => ({ off: false, done: 0, skill: 0 })),
    units: zones.map(() => ({ paused: false, ot: false, done: 0 })),
    auto: true,
    speed: 1,
    promo: false,
    night: false,
    smart: false,
    paused: false,
    costs: [],
    serial: 0,
    meeting: 0,
    meetCount: 0,
    zalo: '',
    qcManual: false,
    labels: true,
    sim: 0,
    next: 14,
  };
}
let S = fresh(),
  restored = false,
  storageOK = true,
  preserveOldSession = false;
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const saved = JSON.parse(raw);
    if (
      !Array.isArray(saved?.jobs) ||
      !Array.isArray(saved?.people) ||
      !Array.isArray(saved.units) ||
      saved.units.length !== zones.length ||
      !Array.isArray(saved.events) ||
      !saved.stock ||
      !saved.jobs.every(
        (j) =>
          j &&
          JT[j.k] &&
          Array.isArray(j.path) &&
          Array.isArray(j.history) &&
          steps[j.path[j.index]] &&
          typeof j.bike === 'string' &&
          typeof j.plate === 'string',
      )
    ) {
      throw new Error('Dữ liệu không tương thích');
    }
    S = Object.assign(fresh(), saved);
    if (!speedList.includes(S.speed)) S.speed = 1;
    if (!Number.isFinite(S.sim)) S.sim = 0;
    restored = true;
  }
} catch {
  storageOK = false;
  preserveOldSession = true;
}
S.equipment ??= {};
while (S.people.length < staff.length) S.people.push({ off: false, done: 0, skill: 0 });
let dirty = true,
  changed = true,
  selectedAgent = 1;
let liveGarage = null;
function save() {
  if (
    S.net ||
    liveGarage ||
    preserveOldSession ||
    (typeof Access !== 'undefined' && Access?.user.role === 'viewer')
  )
    return;
  try {
    localStorage.setItem(key, JSON.stringify(S));
  } catch {
    storageOK = false;
  }
  dirty = false;
}
function mark() {
  dirty = true;
  changed = true;
}
function event(z, text, id = 0) {
  S.events.unshift({ time: stamp(), z, text, id });
  S.events.length = Math.min(S.events.length, 140);
  mark();
}
// Chỉ duyệt lịch sử khi danh sách phiếu thay đổi. Mỗi bên gọi được sắp xếp bản sao riêng.
let jobListSource,
  openOrders = [],
  indexedCount = -1;
function active() {
  if (jobListSource !== S.jobs || indexedCount !== S.jobs.length) {
    jobListSource = S.jobs;
    indexedCount = S.jobs.length;
    openOrders = S.jobs.filter((j) => !j.done);
  }
  return openOrders.slice();
}
const owner = (i) => active().find((j) => j.staff === i),
  step = (j) => j.path[j.index],
  where = (j) => steps[step(j)][0],
  work = (z) => active().filter((j) => where(j) === z),
  low = () => parts.filter((p) => S.stock[p] <= 5);
function state(z) {
  if (S.units[z].paused || offlineBay(z)) return 'Tạm dừng';
  if (S.meeting > 0 && [1, 2, 4, 6].includes(z)) return 'Họp';
  if (work(z).length) return 'Đang xử lý';
  if (S.people.slice(z * 3, z * 3 + 3).every((p) => p.off)) return 'Nghỉ';
  return S.units[z].ot ? 'Tăng ca' : 'Sẵn sàng';
}
function addCost(name, value, type = 'expense') {
  S.costs.push({ name, value, type, date: dateKey() });
  mark();
}
function order(
  k = choose(services),
  bike = choose(BK_N),
  plate = '',
  customer = '',
  preferred = -1,
  free = false,
) {
  if (S.units[0].paused) {
    toast('Hãy mở lại quầy tiếp nhận');
    return;
  }
  if (active().length >= 12) {
    toast('Đã đủ 12 xe. Hãy chờ giao xe.');
    return;
  }
  if (!JT[k]) return;
  plate = plate.trim().toUpperCase() || '29A1-' + (10000 + S.serial + 1);
  if (active().some((j) => j.plate === plate)) {
    toast('Biển số này đang có phiếu mở.');
    return;
  }
  const j = {
    id: ++S.serial,
    bike: bike.trim() || choose(BK_N),
    plate,
    customer: customer.trim() || 'Khách lẻ',
    k,
    path: [...(routes[k] || steps.map((_, i) => i))],
    index: 0,
    staff: -1,
    left: 0,
    held: false,
    priority: false,
    done: false,
    paid: false,
    total: free ? 0 : Math.round(cost(k) * (S.promo ? 0.9 : 1)),
    discount: S.promo && !free,
    free,
    preferred,
    started: dateKey(),
    when: stamp(),
    history: [],
    tries: 0,
    issued: false,
  };
  assignDesign(j);
  S.jobs.push(j);
  newFlow(j);
  event(0, 'Nhận ' + j.bike + ' · ' + plate + ' · ' + JT[k][0], j.id);
  return j;
}
function restock(p, n) {
  n = Number(n);
  if (!Number.isInteger(n) || n < 1 || n > 500 || !parts.includes(p))
    return toast('Chọn số lượng từ 1 đến 500.');
  S.stock[p] += n;
  addCost('Nhập ' + n + ' × ' + p, n * P[p], 'stock');
  event(9, 'Đã nhập ' + n + ' × ' + p + ' · Còn ' + S.stock[p]);
}
function shortage(j) {
  return step(j) === 3 && !j.issued && JT[j.k][1].some(([p, n]) => S.stock[p] < n);
}
function block(j) {
  if (j.done) return 'Đã giao';
  if (j.held) return 'Tạm giữ';
  if (S.units[where(j)].paused) return 'Dừng phòng';
  if (offlineBay(where(j))) return 'Dừng thiết bị';
  if (j.packet) return 'Bàn giao · ' + zones[j.packet.from].short + ' → ' + zones[j.packet.to].short;
  if (j.review) return 'Chờ duyệt QC';
  if (j.flow) {
    if (bayBlocked(j.flow.bay) || bayBlocked(j.flow.to)) return 'Bệ đang dừng';
    if (j.flow.stage === 'check' && j.flow.time > 2 && !canReserve(j, targetBay(j))) return 'Chờ trống bệ';
    if (j.flow.stage === 'grip' && laneBusy(j)) return 'Chờ lối dắt xe';
    if (j.flow.stage === 'ready' && atBay(where(j)) && j.flow.bay !== where(j) && !canReserve(j, where(j)))
      return 'Chờ trống bệ';
    if (serviceText(j)) return serviceText(j);
  }
  if (liftZones.includes(where(j))) {
    if (liftState(where(j)).mode !== 'auto') return 'Bệ điều khiển tay';
    if (j.staff < 0 && work(where(j)).some((k) => k.staff >= 0)) return 'Chờ trống bệ';
  }
  if (shortage(j)) return 'Chờ phụ tùng';
  if (j.staff === -1) return 'Chờ phân công';
  return 'Đang xử lý';
}
function complete(j) {
  const t = step(j),
    z = where(j),
    id = j.staff;
  let detail = steps[t][1];
  if (t === 2) detail += ' · ' + cash(j.total);
  if (t === 6) {
    j.checked = true;
    detail += ' đạt';
  }
  if (t === 7) {
    j.paid = true;
    j.payDate = dateKey();
    detail += ' · ' + cash(j.total);
  }
  if (t === 8) {
    j.done = true;
    indexedCount = -1;
    j.date = dateKey();
    j.finish = stamp();
    j.rating = j.tries ? 4 : choose([4, 5, 5]);
    detail += ' · ' + j.rating + '/5';
  }
  S.people[id].done++;
  S.units[z].done++;
  j.history.push({ t, id, time: stamp(), detail });
  event(z, j.bike + ' · ' + detail + ' · ' + staff[id].name, j.id);
  j.staff = -1;
  j.left = 0;
  if (!j.done) {
    j.index++;
    if (typeof Handover !== 'undefined') Handover.request(j, z, where(j), id);
  }
}
function offlineBay(z) {
  return Object.keys(S.equipment).some(
    (k) => S.equipment[k] && k.startsWith(z + '|') && /Bàn nâng|Bệ |Máy quét/.test(k),
  );
}
function tick(dt) {
  if (S.paused) return;
  const d = dt * S.speed;
  S.sim += d;
  if (S.meeting) {
    S.meeting = Math.max(0, S.meeting - d);
    if (!S.meeting) event(1, 'Họp xong, các trưởng phòng trở về vị trí');
  }
  if (S.smart && !S.units[9].paused && low().length) low().forEach((p) => restock(p, 15));
  if (S.auto && !S.units[0].paused && S.sim >= S.next && active().length < 4) {
    order();
    S.next = S.sim + 15;
  }
  queueBikes(d);
  for (const j of active().sort((a, b) => Number(b.priority) - Number(a.priority) || a.id - b.id)) {
    const z = where(j),
      t = step(j),
      unit = S.units[z];
    if (unit.paused || offlineBay(z) || j.held || (shortage(j) && j.flow.stage === 'ready')) continue;
    if (j.review) {
      if (!S.qcManual && !bayBlocked(z) && liftState(z).height < 0.001) qc(j, true);
      continue;
    }
    if (j.packet && typeof Handover !== 'undefined') continue;
    if (!gateJob(j, d)) continue;
    if (j.staff < 0) {
      const free = staff.filter(
        (s) =>
          roomOf(s) === z &&
          !S.people[s.id].off &&
          !owner(s.id) &&
          (typeof Handover === 'undefined' || !Handover.get(s.id)),
      );
      if (!free.length) continue;
      const specialist =
        z === 8
          ? 24 + (['batt', 'plug'].includes(j.k) ? 1 : ['brake', 'tire', 'chain'].includes(j.k) ? 2 : 0)
          : -1;
      const chosen =
        free.find((s) => s.id === j.preferred) ||
        free.find((s) => s.id === j.receivedBy) ||
        free.find((s) => s.id === specialist) ||
        free.sort((a, b) => S.people[a.id].done - S.people[b.id].done)[0];
      j.staff = chosen.id;
      delete j.receivedBy;
      j.duration = j.left = [4, 5, 3, 4, 15, 5, 4, 3, 4][t] / (1 + S.people[j.staff].skill * 0.1);
      if (t === 3 && !j.issued) {
        JT[j.k][1].forEach(([p, n]) => (S.stock[p] -= n));
        j.issued = true;
      }
      mark();
    }
    if (t === 0 || t === 8 || atBay(z) || j.flow.stage !== 'ready' || j.flow.bay === -1) {
      doPhysical(j, d);
      continue;
    }
    j.left -= d * (j.priority ? 1.6 : 1) * (unit.ot ? 1.4 : 1);
    if (j.left <= 0) complete(j);
  }
}
function qc(j, pass) {
  if (!j || j.done || step(j) !== 6 || !j.review) return;
  if (offlineBay(11) || liftState(11).mode !== 'auto' || liftState(11).height > 0.001) {
    toast('Đưa bệ kiểm định về tự động và chờ hạ hết trước khi duyệt.');
    return;
  }
  j.review = false;
  endQC(j, pass);
}
function summary(m = month()) {
  const issued = S.jobs.filter((j) => j.started.startsWith(m)),
    done = S.jobs.filter((j) => j.done && j.date.startsWith(m)),
    paid = S.jobs.filter((j) => j.paid && j.payDate.startsWith(m)),
    costs = S.costs.filter((c) => c.date.startsWith(m)),
    total = paid.reduce((s, j) => s + j.total, 0),
    out = costs.filter((c) => c.type !== 'tax').reduce((s, c) => s + c.value, 0),
    tax = Math.round(total * 0.08),
    sent = costs.filter((c) => c.type === 'tax').reduce((s, c) => s + c.value, 0),
    due = Math.max(0, tax - sent),
    rate = done.length ? (done.reduce((s, j) => s + j.rating, 0) / done.length).toFixed(1) : '—';
  return { issued, done, paid, total, out, tax, sent, due, rate, costs };
}
function advice() {
  const bad = Object.keys(S.equipment).find((k) => S.equipment[k] && /Bàn nâng|Bệ |Máy quét/.test(k));
  if (bad)
    return ['Thiết bị đang bảo trì', bad.split('|')[1] + ' · ' + zones[+bad.split('|')[0]].name, 'object', bad];
  const heldLift = liftZones.find((i) => liftState(i).mode !== 'auto' && work(i).length);
  if (heldLift !== undefined)
    return [
      'Đang giữ bệ thủ công',
      zones[heldLift].name + ' · Bấm Tự động để tiếp tục.',
      'object',
      heldLift + '|' + equipmentNames[heldLift][0],
    ];
  const waiting = active().find((j) => j.review || shortage(j) || j.held || S.units[where(j)].paused);
  if (waiting)
    return [
      'Phiếu #' + waiting.id + ' · ' + block(waiting),
      waiting.plate + ' cần bạn xử lý tại ' + zones[where(waiting)].name + '.',
      'job',
      waiting.id,
    ];
  if (low().length)
    return [
      'Sắp hết phụ tùng',
      low().join(', ') + ' còn từ 5 đơn vị trở xuống. Xem kho để nhập thêm.',
      'stock',
    ];
  const heavy = zones.find((z) => work(z.id).length >= 3);
  if (heavy)
    return [
      'Cần hỗ trợ',
      heavy.name + ' có ' + work(heavy.id).length + ' xe. Có thể bật tăng ca.',
      'zone',
      heavy.id,
    ];
  if (summary().due > 500000)
    return ['Nhắc thuế mô phỏng', 'Còn ' + cash(summary().due) + ' chưa nộp trong tháng.', 'finance'];
  return [
    'Vận hành ổn định',
    active().length
      ? 'Đang theo dõi ' + active().length + ' xe. Xem tiến độ và người phụ trách.'
      : 'Sẵn sàng tiếp nhận. Tạo phiếu cho xe tiếp theo.',
    active().length ? 'queue' : 'new',
  ];
}
