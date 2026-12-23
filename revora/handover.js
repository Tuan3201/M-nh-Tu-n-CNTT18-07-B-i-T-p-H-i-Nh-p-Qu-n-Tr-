// Một lượt bàn giao giữ đúng hai nhân viên. Phiếu xe chờ ký nhận trước khi vào bước kế tiếp.
// Sổ chung đã được máy chủ xác nhận trước khi phát cảnh, nên không ghi dữ liệu từ hoạt họa.
const Handover = (() => {
  const sessions = new WeakMap();
  let serial = 0;
  const examples = [
    [9, 8],
    [0, 7],
    [7, 2],
    [2, 9],
    [8, 10],
    [10, 11],
    [11, 8],
    [11, 5],
    [5, 3],
    [4, 1],
    [6, 1],
    [1, 6],
  ];
  const jobs = [
    'Mở hồ sơ xe',
    'Duyệt đề xuất',
    'Lập báo giá',
    'Hẹn khách nhận xe',
    'Lên lịch chiến dịch',
    'Đối chiếu hóa đơn',
    'Cập nhật lịch trực',
    'Đọc phiếu chẩn đoán',
    'Kiểm tra vật tư',
    'Soạn phụ tùng',
    'Đọc yêu cầu vệ sinh',
    'Đối chiếu phiếu kiểm định',
  ];
  const state = (s = S) => {
    if (!sessions.has(s)) sessions.set(s, { queue: [], people: new Map(), seen: new Map(), selected: 0 });
    return sessions.get(s);
  };
  const get = (i) => state().people.get(i);
  const actorPoint = (i) => [team[i].o.position.x, team[i].o.position.z];
  const available = (i) =>
    !get(i) &&
    !(S.net && typeof Live21!=="undefined" && Live21.entry(i)) &&
    (!S.net || !Twin16.maintenance(i)) &&
    !owner(i) &&
    !S.people[i].off &&
    !(S.meeting && [3, 6, 12, 18].includes(i)) &&
    team[i].o.position.x > -30 &&
    team[i].o.position.x < 29.7;
  const free = (unit, prefer) =>
    roomTeam(unit)
      .map((u) => u.id)
      .filter(available)
      .sort((a, b) => (a === prefer ? -1 : b === prefer ? 1 : 0))[0];
  function add(s, from, to, label, job = null, ref = '') {
    if (!zones[from] || !zones[to] || from === to) return;
    const r = { id: ++serial, from, to, label, job, ref, box: from === 9 && to === 8, phase: 'wait', clock: 0 };
    state(s).queue.push(r);
    mark();
    return r;
  }
  function shared(id, revision, from, to, focus = false) {
    const s = liveGarage || S,
      st = state(s);
    const prev = st.seen.get(id) || 0;
    if (revision <= prev) return;
    st.seen.set(id, revision);
    const r = add(s, from, to, 'Phiếu chung #' + id, null, 'p' + id);
    if (r && focus && s === S) watch(r.id);
  }
  // Chỉ phát phần mới của tuyến đã được phép xem, kể cả khi có nhiều bước giữa hai lần đồng bộ.
  function sync(tickets) {
    const st = state(liveGarage || S);
    for (const t of tickets) {
      const path = t.route;
      if (!path) continue;
      const first =
        typeof Access !== 'undefined' && Access?.user.role === 'staff' ? Math.max(0, path.length - 1) : 0;
      const old = st.seen.get(t.id) ?? (st.ready ? first : path.length);
      if (!st.ready && !st.seen.has(t.id)) st.seen.set(t.id, path.length);
      for (let i = old; i < path.length; i++)
        shared(t.id, i + 1, path[i], path[i + 1] ?? (t.done ? null : t.dept));
    }
    st.ready = true;
  }
  function request(j, from, to, sender) {
    if (S.shot || from === to) return;
    j.packet = { from, to, sender };
  }
  const busy = (r) => r.job?.held || S.units[r.from].paused || S.units[r.to].paused;
  function send(i, r, target) {
    const a = team[i];
    a.task = r;
    a.route = pathTo(actorPoint(i), target);
    if (!a.route.length) a.route = [target];
    a.speed = 0;
    state().people.set(i, r);
  }
  function set(r, phase) {
    r.phase = phase;
    r.clock = 0;
    mark();
  }
  function begin(r) {
    if (
      busy(r) ||
      state().queue.some(
        (q) => q !== r && ((q.phase !== 'wait' && q.to === r.to) || (q.id < r.id && r.ref && r.ref === q.ref)),
      )
    )
      return;
    const a = free(r.from, r.job?.packet?.sender),
      b = free(r.to, r.job?.preferred);
    if (a == null || b == null) return;
    const p = position[r.to];
    r.a = a;
    r.b = b;
    // Dành lối giữa cho xe. Trao hồ sơ ở khoảng trống ngay bên trong cửa phòng.
    r.x = p.x;
    r.z = p.z + 3.43;
    send(a, r, [r.x - 0.71, r.z]);
    send(b, r, [r.x + 0.71, r.z]);
    set(r, 'carry');
  }
  function finish(r) {
    const st = state();
    for (const i of [r.a, r.b]) {
      st.people.delete(i);
      // Người gửi tiếp tục đi về dù người nhận đã có thể làm việc.
      team[i].task = null;
      if (i === r.b) team[i].route = [];
      if (team[i].special) team[i].special.root.visible = false;
    }
    st.queue.splice(st.queue.indexOf(r), 1);
    if (r.job) {
      delete r.job.packet;
      r.job.receivedBy = r.b;
    }
    if (S.shot === 'handover') S.lastTransfer = r.to;
    if (st.selected === r.id) {
      st.selected = 0;
      if (typeof view !== 'undefined' && view === 'handoff') goZone(r.to);
    }
    event(r.to, r.label + ' · ' + staff[r.a].name + ' → ' + staff[r.b].name + ' · ' + jobs[r.to], r.job?.id);
    mark();
  }
  function advance(d) {
    const st = state();
    for (const j of active())
      if (j.packet && !st.queue.some((r) => r.job === j)) {
        add(S, j.packet.from, j.packet.to, j.plate, j);
      }
    for (const r of [...st.queue]) {
      if (r.phase === 'wait') {
        begin(r);
        continue;
      }
      if(S.net && typeof Live21!=='undefined' && (Live21.entry(r.a)||Live21.entry(r.b))){
        // Giữ lượt bàn giao trong hàng đợi, tìm người thay ở nhịp tiếp theo.
        for(const i of [r.a,r.b]){st.people.delete(i);team[i].route=[];team[i].task=null}
        set(r,'wait')
        continue
      }
      if (busy(r)) continue;
      r.clock += d;
      const arrived = !team[r.a].route.length && !team[r.b].route.length;
      if (r.phase === 'carry' && arrived) set(r, 'give');
      else if (r.phase === 'give' && r.clock >= 2.1) {
        send(r.a, r, station(r.a, 0));
        send(r.b, r, station(r.b, 6));
        set(r, 'back');
      } else if (r.phase === 'back' && !team[r.b].route.length) set(r, 'check');
      else if (r.phase === 'check' && r.clock > 3.1) finish(r);
    }
  }
  function mode(r, i) {
    if (busy(r)) return 'Tạm dừng bàn giao';
    const send = r.a === i,
      obj = r.box ? 'hộp phụ tùng' : 'hồ sơ';
    if (r.phase === 'carry') return send ? 'Mang ' + obj : 'Ra nhận ' + obj;
    if (r.phase === 'give') return (send ? 'Trao ' : 'Nhận ') + obj;
    return send ? 'Trở về phòng' : r.phase === 'check' ? jobs[r.to] : 'Đưa ' + obj + ' về vị trí';
  }
  function prop(root, boxed) {
    const g = group(root);
    if (boxed) {
      box(g, 0, 0, 0, 0.62, 0.34, 0.415, 0xd39344);
      box(g, 0, 0.154, 0, 0.64, 0.05, 0.432, 0xf2bf78);
      box(g, 0, 0, 0, 0.099, 0.369, 0.442, 0xffdf99);
      for (const side of [-1, 1]) {
        box(g, 0, 0, 0.226 * side, 0.343, 0.166, 0.01, white);
        for (let i = 0; i < 9; i++)
          box(g, i * 0.03 - 0.12, 0, 0.235 * side, i % 3 ? 0.014 : 0.022, 0.116, 0.01, ink);
      }
    } else {
      box(g, 0, 0, 0, 0.535, 0.05, 0.39, 0xffb420);
      box(g, -0.121, 0, -0.204, 0.18, 0.05, 0.054, 0xffb420);
      box(g, 0, 0.029, 0, 0.462, 0.021, 0.34, white);
      box(g, 0, 0.046, -0.112, 0.386, 0.009, 0.048, blue);
      for (let i = 0; i < 4; i++)
        box(g, -0.014, 0.046, -0.04 + i * 0.044, 0.32 - i * 0.026, 0.009, 0.012, iron);
      box(g, 0.178, 0.05, 0.097, 0.068, 0.013, 0.062, teal);
    }
    merge(g);
    return g;
  }
  // Vật bàn giao đổi tay đúng giữa động tác.
  function pose(r, a, i, kit) {
    const source = i === r.a,
      giving = r.phase === 'give',
      taking = r.phase === 'check' && !source;
    const t = giving ? smooth((r.clock - 0.25) / 1.48) : r.phase === 'carry' ? 0 : 1;
    // Cập nhật cả khung xương và vật cầm trước khi giải tư thế tay ở khung hình này.
    a.body.updateWorldMatrix(true,false);
    const seat = a.body.localToWorld(new V(0, 0.295, 0.5));
    if (taking) seat.y += 0.057 * Math.sin(r.clock * 1.6);
    const center = new V(r.x, 1.435, r.z);
    const obj = r.box ? kit.carton : kit.file;
    const reach = giving ? (source ? smooth(t * 2) : smooth((1 - t) * 2)) : 0;
    const holding = source ? t <= 0.5 : t > 0.5;
    const extend = giving
      ? source
        ? 1 - smooth((t - 0.54) / 0.42)
        : smooth((t - 0.04) / 0.42)
      : Number(holding);
    obj.visible = holding;
    obj.position.copy(seat).lerp(center, reach);
    obj.rotation.set(
      taking && !r.box ? -0.29 : 0,
      shiftAngle(a.o.rotation.y, source ? Math.PI / 2 : -Math.PI / 2, reach),
      0,
      'YXZ',
    );
    obj.updateWorldMatrix(true,false);
    const approve = [1, 5, 11].includes(r.to);
    if (taking) {
      a.head.rotation.x += 0.46 + 0.066 * Math.sin(r.clock * 6);
      a.head.rotation.y += 0.18 * Math.sin(r.clock * 3);
      if (!kit.pen) {
        kit.pen = group(kit.book.parent);
        cyl(kit.pen, 0, 0.11, 0, 0.028, 0.26, blue);
        cyl(kit.pen, 0, -0.015, 0, 0.016, 0.057, ink);
        kit.stamp = group(kit.book.parent);
        box(kit.stamp, 0, 0.028, 0, 0.192, 0.065, 0.119, ink);
        cyl(kit.stamp, 0, 0.111, 0, 0.049, 0.158, red);
        orb(kit.stamp, 0, 0.203, 0, 0.071, 0.052, 0.07, red);
        kit.part = group(kit.book.parent);
        cyl(kit.part, 0, 0, 0, 0.107, 0.23, ink);
        for (const y of [-0.11, -0.068, 0.068, 0.11]) cyl(kit.part, 0, y, 0, 0.118, 0.02, gold);
        for (const g of [kit.pen, kit.stamp, kit.part]) merge(g);
      }
      for (const g of [kit.pen, kit.stamp, kit.part]) g.visible = false;
      const tool = r.box ? kit.part : approve ? kit.stamp : kit.pen;
      tool.visible = true;
      const u = Math.min(1, r.clock / 3);
      const beat = 0.5 + 0.5 * Math.cos(Math.PI * 4 * u);
      const spot = r.box
        ? new V(0.12, 0.29 + 0.21 * Math.sin(u * Math.PI), 0.08)
        : approve
          ? new V(0.1, 0.055 + 0.148 * beat, 0.04)
          : new V(-0.08 + 0.21 * u, 0.084 + 0.01 * beat, 0.05 + 0.03 * Math.sin(29 * u));
      tool.position.copy(obj.localToWorld(spot));
      tool.rotation.set(r.box ? u * 4 : approve ? -0.26 : -0.52, a.o.rotation.y, r.box ? 0.4 : 0.07, 'YXZ');
      tool.updateWorldMatrix(true,false);
    }
    if (giving) a.head.rotation.x += 0.16 + 0.15 * Math.sin(t * Math.PI * 3);
    return [-1, 1].map((side) => {
      const palm = obj.localToWorld(new V(side * (r.box ? 0.313 : 0.262), source ? -0.055 : 0.038, -0.06));
      if (taking && side === 1)
        palm.copy(
          (r.box ? kit.part : approve ? kit.stamp : kit.pen).localToWorld(new V(0, r.box ? 0.02 : 0.134, 0)),
        );
      return a.body.localToWorld(new V(side * 0.36, -0.009, 0.15)).lerp(palm, extend);
    });
  }
  function current() {
    return state().queue.find(
      (r) => (view === 'handoff' && state().selected === r.id) || (tracking && r.job?.id === tracking),
    );
  }
  function camera() {
    const r = current();
    if (!r) return false;
    const partner = r.phase === 'back' || r.phase === 'check';
    const p =
      r.phase === 'wait' ? position[r.from] : r.phase === 'give' ? r : team[partner ? r.b : r.a].o.position;
    target.set(p.x, 1.24, p.z);
    return true;
  }
  function watch(id) {
    const r = state().queue.find((q) => q.id === +id);
    if (!r) return;
    closePage(false);
    setCamera('iso');
    state().selected = r.id;
    view = 'handoff';
    zoom = 9.4;
    goalTilt = 0.43;
    goalYaw = 0.18;
    mark();
  }
  function desc(r) {
    if (busy(r)) return 'Tạm dừng · Kiểm tra phòng hoặc phiếu xe';
    return r.phase === 'wait'
      ? 'Chờ nhân viên'
      : r.phase === 'carry'
        ? mode(r, r.a)
        : r.phase === 'give'
          ? 'Bàn giao trực tiếp'
          : mode(r, r.b);
  }
  function hud() {
    const r = current();
    if (!r) return false;
    const a = r.a != null ? staff[r.a].name : zones[r.from].short,
      b = r.b != null ? staff[r.b].name : zones[r.to].short;
    $('#followbar').hidden = false;
    $('#feed').hidden = true;
    replace(
      '#followbar',
      '<button class="followJob" data-a="handoffs">' +
        icon(r.box ? 'Warehouse' : 'Workflow') +
        '<b>' +
        E(r.label) +
        ' · ' +
        E(desc(r)) +
        '</b><span>' +
        E(a) +
        ' → ' +
        E(b) +
        '</span><small>' +
        E(zones[r.from].short) +
        ' → ' +
        E(zones[r.to].short) +
        '</small></button>' +
        I('fit', 'X', 'Dừng theo dõi'),
    );
    return true;
  }
  function panelHTML() {
    const list = state().queue;
    return (
      h('Đang bàn giao · ' + list.length) +
      (list
        .map((r) =>
          item(
            'watchHandoff',
            r.id,
            r.label + ' · ' + zones[r.from].short + ' → ' + zones[r.to].short,
            desc(r),
            'Eye',
          ),
        )
        .join('') || p('Chưa có việc chờ chuyển.')) +
      h('Xem thử theo tuyến') +
      p('Mở một cảnh riêng. Chọn Thoát demo để quay lại ca của bạn.') +
      examples
        .map(([a, b], i) =>
          item(
            'testHandoff',
            i,
            zones[a].short + ' → ' + zones[b].short,
            jobs[b],
            a === 9 ? 'Warehouse' : 'Workflow',
          ),
        )
        .join('')
    );
  }
  function demo(i) {
    if (liveGarage) toggleDemo();
    toggleDemo();
    $('#dock').classList.remove('tiny', 'expanded');
    S.jobs = [];
    S.shot = 'handover';
    S.example = i;
    const [a, b] = examples[i];
    const r = add(S, a, b, 'Bàn giao mẫu');
    watch(r.id);
    toast(zones[a].short + ' → ' + zones[b].short);
  }
  function suspend() {
    state().snapshot = team.map((a) => ({
      pos: a.o.position.clone(),
      yaw: a.yaw,
      turn: a.o.rotation.y,
      phase: a.phase,
      route: a.route,
      task: a.task,
      walk: a.walk,
      work: a.work,
      speed: a.speed,
      guide: a.guide,
    }));
  }
  function resume() {
    state().snapshot?.forEach(({ pos, turn, ...saved }, i) => {
      const a = team[i];
      Object.assign(a, saved);
      a.o.position.copy(pos);
      a.o.rotation.y = turn;
    });
    delete state().snapshot;
  }
  return {
    suspend,
    resume,
    advance,
    shared,
    sync,
    request,
    get,
    busy,
    mode,
    prop,
    pose,
    watch,
    hud,
    camera,
    current,
    panelHTML,
    demo,
    first: () => state().queue[0],
    count: () => state().queue.length,
  };
})();
