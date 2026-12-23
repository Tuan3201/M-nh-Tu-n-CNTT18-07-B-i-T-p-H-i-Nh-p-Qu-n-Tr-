// Đồng hồ mô phỏng dùng chung cho máy chủ và bản chạy trong trình duyệt.
// Chỉ ghi dữ liệu ở mốc chuyển bước, không ghi đĩa trong từng khung hình.
const Dispatch21 = (() => {
  const node = typeof module !== 'undefined' && module.exports;
  const flow = node ? require('./flow22.js') : Flow22;
  const source = node ? require('./data.js') : { staff, arrangement21, departments, BK_N };
  const nav = node ? require('./people.js') : { station, pathTo };
  const points = [];
  source.arrangement21.forEach(
    (id, i) => (points[id] = { x: ((i % 4) - 1.5) * 15, z: (Math.floor(i / 4) - 1) * 13.5 }),
  );
  if (node) nav.prepareWalkways(points);
  const active = (t) => t.run && ['doing', 'todo'].includes(t.state);
  const labels = [
    ['Đối chiếu lịch hẹn', 'Ghi phiếu tiếp nhận', 'Bàn giao hồ sơ'],
    ['Đọc đề xuất', 'Rà soát kế hoạch', 'Ghi nhận ý kiến'],
    ['Tra cứu dịch vụ', 'Soạn bảng giá', 'Đối chiếu báo giá'],
    ['Tra hồ sơ khách', 'Xử lý yêu cầu', 'Ghi chú phản hồi'],
    ['Đọc yêu cầu', 'Chuẩn bị nội dung', 'Rà soát ấn phẩm'],
    ['Kiểm tra chứng từ', 'Đối chiếu số liệu', 'Tổng hợp sổ'],
    ['Tra lịch trực', 'Bố trí nhân sự', 'Rà soát lịch'],
    ['Đọc thông số', 'Dò lỗi tại bệ', 'Ghi kết quả đo'],
    ['Kiểm tra linh kiện', 'Thao tác với dụng cụ', 'Kiểm tra lần cuối'],
    ['Đọc phiếu kho', 'Kiểm đếm trên kệ', 'Đối chiếu vật tư'],
    ['Chuẩn bị dụng cụ', 'Vệ sinh bề mặt', 'Kiểm tra bề mặt'],
    ['Kiểm tra đầu vào', 'Đo kiểm tại bệ', 'Ghi biên bản'],
  ];
  function roster(db, hub) {
    const slots = hub.roster(db, []);
    const crew = source.staff.slice(0, 36).map((p, i) => ({
      index: i,
      name: slots[i]?.name || p.name,
      uid: slots[i]?.id,
      dept: p.z,
      role: p.role,
      off: !!db.hub?.people[i]?.off,
    }));
    // Vai trò điều hành không có mã phòng trong sổ tài khoản.
    const order = [3, 4, 5, ...crew.map((a) => a.index)];
    for (const u of db.users.filter((u) => !u.locked && ['admin', 'manager', 'staff'].includes(u.role))) {
      if (crew.some((a) => a.uid === u.id)) continue;
      const i = order.find((i) => !crew[i].uid);
      if (i !== undefined) Object.assign(crew[i], { uid: u.id, name: u.name });
    }
    return crew;
  }
  function route(i, dept, slot, origin) {
    const start = origin || nav.station(i, 0, points, source.staff);
    const dest = nav.station(dept * 3 + slot, 2, points, source.staff);
    if ([7, 8, 10, 11].includes(dept)) dest[1] = points[dept].z + (slot - 1) * 1.19;
    if (dept === 3) dest[1] = points[3].z + 0.86;
    if (dept === 0 && slot !== 1) dest[0] = points[0].x + (slot - 1) * 3.12;
    // Ghé điểm nhận lệnh khi làm việc ngay tại phòng thường trực.
    const mid = nav.station(Math.floor(i / 3) * 3 + 1, 5, points, source.staff);
    let via = origin ? [] : nav.pathTo(start, mid);
    const tail = nav.pathTo(via.at(-1) || start, dest);
    if (!tail.length) return null;
    const path = [start, ...via, ...tail];
    const len = path.slice(1).reduce((l, a, j) => l + Math.hypot(a[0] - path[j][0], a[1] - path[j][1]), 0);
    return { path, len, travel: Math.max(2200, Math.ceil((len / 2.75) * 1000)) };
  }
  function meeting(inbox, receiver, dept, seat, origin) {
    const x = points[dept].x + (seat - 1) * 3.25,
      z = points[dept].z + 3.65;
    function leg(from, goal) {
      const tail = nav.pathTo(from, goal);
      if (!tail.length) return null;
      const path = [from, ...tail];
      const len = tail.reduce((n, p, j) => n + Math.hypot(p[0] - path[j][0], p[1] - path[j][1]), 0);
      return { path, len, travel: Math.max(1200, Math.ceil(len * 355)) };
    }
    const give = leg(inbox.point, [x - 0.74, z]),
      take = leg(origin || nav.station(receiver, 0, points, source.staff), [x + 0.74, z]);
    if (!give || !take) return null;
    const meet = Math.max(give.travel, take.travel);
    return { give, take, meet, end: meet + 6200, x, z, box: inbox.dept === 9 };
  }
  function status(t, now = Date.now()) {
    const r = t.run;
    if (!r) return null;
    if (t.state === 'done' || t.state === 'review')
      return {
        pct: 100,
        label: t.state === 'done' ? (t.link22 ? 'Đã hoàn tất' : 'Đã duyệt') : 'Chờ duyệt',
        step: 3,
      };
    if (!r.start) return { pct: 0, label: r.reason || 'Đang xếp hàng', step: -2 };
    const ms = Math.max(0, (r.hold || now) - r.start);
    const p = r.pass,
      real = t.link22?.real;
    if (p && ms < p.end) {
      const dt = ms - p.meet;
      const label =
        r.reason ||
        (dt < 0
          ? 'Đi tới điểm bàn giao'
          : dt < 3400
            ? p.box
              ? 'Trao vật tư'
              : 'Trao hồ sơ'
            : 'Đối chiếu bàn giao');
      return {
        pct: real ? r.actual || 0 : Math.floor((15 * ms) / p.end),
        step: -3,
        hand: true,
        label,
        elapsed: ms,
        dt,
        remain: Math.ceil((p.end - ms + r.travel + r.work) / 1000),
      };
    }
    const elapsed = ms - (p?.end || 0);
    if (real && r.ready)
      return {
        pct: r.actual || 0,
        label: r.reason || (r.issue ? 'Có vướng mắc' : 'Chờ ghi kết quả'),
        step: 3,
        elapsed,
        f: 1,
      };
    const f = Math.min(1, Math.max(0, (elapsed - r.travel) / r.work));
    const walking = elapsed < r.travel;
    const step = walking ? -1 : Math.min(2, Math.floor(f * 3));
    const pct = walking ? Math.floor((elapsed / r.travel) * 20) : Math.min(99, 20 + Math.floor(f * 80));
    const label = r.reason || (walking ? 'Đang di chuyển' : labels[t.dept][step]);
    return {
      pct: real ? r.actual || 0 : p && walking ? 15 + Math.floor((elapsed / r.travel) * 5) : pct,
      label,
      step,
      elapsed,
      f,
      remain: Math.max(0, Math.ceil((r.travel + r.work - elapsed) / 1000)),
    };
  }
  function pose(r, elapsed) {
    const { path, len, travel } = r;
    const u = Math.max(0, Math.min(1, elapsed / travel));
    // Tăng, giảm tốc ở 10% đầu và cuối lộ trình.
    let distance = (len * (u < 0.1 ? 5 * u * u : u > 0.9 ? 0.9 - 5 * (1 - u) ** 2 : u - 0.05)) / 0.9;
    for (let n = 1; n < path.length; n++) {
      const [x, z] = path[n - 1],
        dx = path[n][0] - x,
        dz = path[n][1] - z,
        l = Math.hypot(dx, dz);
      if (l > 0.001 && distance <= l)
        return [x + (distance * dx) / l, z + (distance * dz) / l, Math.atan2(dx, dz)];
      distance -= l;
    }
    return [...path.at(-1), 0];
  }
  function queue(t, now, seconds = 30, actor = -1) {
    t.state = 'todo';
    t.run = { queued: now, work: seconds * 1000, choice: actor };
    t.result = '';
    t.closed = 0;
    delete t.reviewer;
  }
  function advance(db, hub, now = Date.now()) {
    const d = db.team20;
    if (!d || !d.tasks.some(active)) return false;
    const h = hub.init(db),
      crew = roster(db, hub),
      before = d.rev;
    const priority = { high: 0, normal: 1, low: 2 };
    const entries = d.tasks
      .filter(active)
      .sort(
        (a, b) =>
          priority[a.priority] - priority[b.priority] ||
          a.run.queued - b.run.queued ||
          a.at - b.at ||
          +a.id.slice(2) - +b.id.slice(2),
      );
    const event = (t, label, at, note = '') => {
      d.rev++;
      (d.versions22 ??= {})[t.pid] = d.rev;
      d.events.unshift({ at, actor: 'Điều phối 3D', label, tid: t.id, pid: t.pid, note });
    };
    const origin = new Map();
    const occupied = (i) =>
      Object.values(h.equipment).some((x) => x.person === i) ||
      h.cases.some((c) => c.state === 'repair' && (c.tech === i || c.helper === i));
    const passing = (r) => r.pass && !r.received;
    const freeAfter = new Map(),
      seatAfter = new Map();
    const advanceOrigin = (i, point, end) => {
      origin.set(i, { point, end });
      freeAfter.set(i, end);
    };
    // Đặt nhân viên và vị trí làm việc cho từng lượt. Khi trình duyệt ngủ, bù các mốc đã qua.
    for (let loop = 0; loop <= entries.length; loop++) {
      const busy = new Set(),
        seats = new Set(),
        owners = new Set();
      const fit = (t) => {
        const r = t.run,
          u = db.users.find((x) => x.id === t.owner);
        let a = r.choice >= 0 ? crew[r.choice] : crew.find((a) => a.uid === t.owner);
        if (t.link22) {
          // Tài khoản chịu trách nhiệm ngay cả khi được đại diện bởi nhân vật của phòng.
          if (r.start) a = crew[r.index];
          else {
            const options = crew.filter(
              (v) =>
                v.index !== r.inbox?.index &&
                (!v.uid || v.uid === t.owner) &&
                (v.dept === t.dept || v.uid === t.owner),
            );
            options.sort(
              (a, b) =>
                Number(b.dept === t.dept) - Number(a.dept === t.dept) ||
                Number(b.uid === t.owner) - Number(a.uid === t.owner),
            );
            const assigned = options.find((v) => v.uid === t.owner && u?.role === 'staff');
            a =
              assigned ||
              options.find((v) => !v.off && !occupied(v.index) && !busy.has(v.index)) ||
              options[0];
          }
        }
        let reason = '';
        if (!u || u.locked || !['admin', 'staff', 'manager'].includes(u.role))
          reason = 'Tài khoản không hoạt động';
        else if (!a || (a.uid && a.uid !== u.id)) reason = 'Cần phân công lại nhân vật';
        else if (t.link22 && r.start && r.name !== a.name) reason = 'Nhân sự thay đổi · Cần phân công lại';
        else if (
          t.link22 &&
          r.inbox &&
          !r.received &&
          (crew[r.inbox.index].off || occupied(r.inbox.index) || crew[r.inbox.index].name !== r.inbox.name)
        )
          reason = 'Chờ người bàn giao';
        else if (a.off) reason = 'Nhân viên nghỉ ca';
        else if (Object.values(h.equipment).some((x) => x.person === a.index))
          reason = 'Đang bảo trì thiết bị';
        else if (h.cases.some((c) => c.state === 'repair' && (c.tech === a.index || c.helper === a.index)))
          reason = 'Đang xử lý phiếu sửa xe';
        else if (h.cases.some((c) => 'RV' + c.id === t.pid && c.state === 'cancel'))
          reason = 'Phiếu xe đã hủy';
        else if (
          [7, 8, 10, 11].includes(t.dept) &&
          h.cases.some(
            (c) =>
              ['diag', 'repair', 'wash', 'qc'].includes(c.state) &&
              'RV' + c.id !== t.pid &&
              (c.backup && c.state === 'repair' ? 7 : hub.dep(c.state)) === t.dept,
          )
        )
          reason = 'Bệ đang có xe khác';
        else if (h.equipment[t.dept] || (h.lab?.power === 'off' && [7, 8, 10, 11].includes(t.dept)))
          reason = 'Bệ làm việc tạm ngừng';
        return { a, reason };
      };
      const reserve = (t) => {
        const r = t.run;
        busy.add(r.index);
        if (passing(r)) busy.add(r.inbox.index);
        seats.add(t.dept * 3 + r.seat);
        if (r.choice === -1) owners.add(t.owner);
      };
      let again = false;
      for (const t of entries.filter((t) => active(t) && t.run.start)) {
        const r = t.run,
          { a, reason } = fit(t);
        let blocked = reason || (r.paused ? 'Đã tạm dừng' : '');
        if (!blocked && a.index !== r.index) blocked = 'Cần gán lại nhân vật';
        if (blocked) {
          if (!r.hold || blocked !== r.reason) {
            r.hold ??= now;
            r.reason = blocked;
            event(t, blocked, now);
          }
        } else if (r.hold) {
          r.start += now - r.hold;
          delete r.hold;
          delete r.reason;
          event(t, 'Tiếp tục mô phỏng', now);
        }
        if (!r.hold && passing(r) && now >= r.start + r.pass.end) {
          const at = r.start + r.pass.end;
          r.received = at;
          const note =
            r.inbox.name +
            ' → ' +
            r.name +
            ' · ' +
            (r.pass.box ? 'Vật tư' : 'Hồ sơ') +
            ' · ' +
            r.inbox.from +
            ' → ' +
            t.id;
          event(t, 'Bàn giao trên mô hình 3D', at, note);
          flow.notify(d, t, at, note);
          advanceOrigin(r.inbox.index, r.pass.give.path.at(-1), at);
        }
        const end = r.start + (r.pass?.end || 0) + r.travel + r.work;
        if (t.link22?.real && !r.hold && now >= end) {
          if (!r.ready) {
            r.ready = end;
            event(t, 'Chờ người phụ trách ghi kết quả', end, t.name);
          }
          reserve(t);
          continue;
        }
        if (!r.hold && now >= end) {
          if (t.link22) {
            const next = flow.finish(d, t, end, queue, event, 'Mô phỏng 3D');
            if (next) entries.push(next);
          } else {
            t.state = 'review';
            r.finished = end;
            t.result = `Mô phỏng 3D · ${r.name} · ${source.departments[t.dept].name} · ${t.name}. ${labels[t.dept].join(' → ')}. Cần quản lý kiểm tra.`;
            event(t, 'Hoàn thành mô phỏng · Chờ duyệt', end, t.name);
          }
          advanceOrigin(r.index, r.path.at(-1), end);
          seatAfter.set(t.dept * 3 + r.seat, end);
          again = true;
        } else reserve(t);
      }
      for (const t of entries.filter((t) => active(t) && !t.run.start)) {
        const r = t.run,
          { a, reason } = fit(t);
        const seat = ([7, 8, 10, 11].includes(t.dept) ? [1] : [1, 0, 2]).find(
          (j) => !seats.has(t.dept * 3 + j),
        );
        let wait = r.paused ? 'Đã tạm dừng' : reason;
        if (!wait && (busy.has(a.index) || (r.choice === -1 && owners.has(t.owner))))
          wait = 'Chờ nhân viên rảnh';
        if (!wait && r.inbox && busy.has(r.inbox.index)) wait = 'Chờ người bàn giao';
        if (!wait && seat === undefined) wait = 'Chờ chỗ làm việc';
        const prev = a && origin.get(a.index);
        const pass = !wait && r.inbox && meeting(r.inbox, a.index, t.dept, seat, prev?.point);
        const track =
          !wait &&
          (!r.inbox || pass) &&
          route(a.index, t.dept, seat, pass?.take?.path.at(-1) || prev?.point);
        if (!wait && !track) wait = 'Chờ lối đi';
        if (wait) {
          if (wait !== r.reason || r.index !== a?.index) {
            r.reason = wait;
            r.index = a?.index;
            r.name = a?.name;
            d.rev++;
            (d.versions22 ??= {})[t.pid] = d.rev;
          }
          continue;
        }
        const start = t.link22
          ? Math.max(
              r.queued,
              r.reason ? now : 0,
              prev?.end || 0,
              freeAfter.get(r.inbox?.index) || 0,
              seatAfter.get(t.dept * 3 + seat) || 0,
            )
          : Math.max(r.queued, prev?.end || now);
        if (t.link22) r.choice = a.uid ? -1 : a.index;
        if (pass) r.pass = pass;
        const vehicle = h.cases.find((c) => 'RV' + c.id === t.pid);
        const project = d.projects.find((p) => p.id === t.pid);
        const bike =
          vehicle?.bike ||
          source.BK_N.find((k) => (project?.name + ' ' + t.name).toLowerCase().includes(k.toLowerCase()));
        Object.assign(r, track, { start, index: a.index, name: a.name, seat, bike });
        delete r.reason;
        t.state = 'doing';
        reserve(t);
        event(t, 'Nhận việc tại ' + source.departments[t.dept].short, start, a.name + ' · ' + t.name);
        if (start + (r.pass?.end || 0) + r.travel + r.work <= now) again = true;
      }
      if (!again) break;
    }
    if (before !== d.rev) d.events.sort((a, b) => b.at - a.at);
    return before !== d.rev;
  }
  function snapshot(db, now = Date.now()) {
    const d = db.team20;
    return {
      now,
      rev: d?.rev || 0,
      msgRev: d?.msgRev || 0,
      hubRev: db.hub?.rev || 0,
      runs: (d?.tasks || [])
        .filter((t) => active(t) || t.run?.finished > now - 12000)
        .map(({ id, pid, name, dept, run, state, link22 }) => ({
          id,
          pid,
          name,
          dept,
          run,
          state,
          link22,
        })),
    };
  }
  return { flow, meeting, roster, advance, queue, status, pose, snapshot, route, labels, active };
})();
if (typeof module !== 'undefined') module.exports = Dispatch21;
