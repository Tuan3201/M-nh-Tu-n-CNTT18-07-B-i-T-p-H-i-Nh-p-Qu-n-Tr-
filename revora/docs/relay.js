// Sổ dùng chung chỉ ghi khi người có quyền xác nhận. Không tự tạo doanh thu từ hoạt cảnh.
const Relay = (() => {
  let pool = [],
    selected = 0,
    last = '',
    version = 0;
  const right = (id) =>
    ['admin', 'manager'].includes(Access.user.role) ||
    (Access.user.role === 'staff' && Access.user.dept === id);
  const waiting = (id) => pool.filter((t) => !t.done && t.dept === id);
  const who = () =>
    pool.find((t) => t.id === selected && !t.done) || pool.find((t) => !t.done && right(t.dept));
  const lookup = (j) => pool.find((t) => !t.done && t.subject === j.bike + ' · ' + j.plate);
  function update(db) {
    const fingerprint = JSON.stringify(db.tickets.map((t) => [t.id, t.revision, t.done, t.dept]));
    pool = db.tickets;
    Handover.sync(pool);
    if (last !== fingerprint) {
      last = fingerprint;
      mark();
    }
  }
  async function sync() {
    if (Access.user.role === 'customer' || document.hidden || Center.active()) return;
    const n = ++version;
    try {
      const result = await api('work');
      if (n === version && !Center.active()) update(result);
    } catch {
      if (!last) toast('Chưa kết nối được sổ chung. Đang thử lại.');
    }
  }
  function start() {
    sync();
    setInterval(sync, 5500);
    window.addEventListener('focus', sync);
  }
  async function open(id, number, source) {
    if (liveGarage) return toast('Thoát demo để ghi vào sổ công việc.');
    version++;
    await Center.go('/work#' + id);
    if (
      !Center.active() ||
      Center.path !== '/work' ||
      Center.section !== String(id) ||
      dept?.id !== id ||
      !right(id)
    )
      return;
    const t = number
      ? pool.find((x) => x.id === number)
      : source
        ? pool.find((x) => !x.done && x.subject === source.subject)
        : null;
    if ((t && (t.done || t.dept !== id)) || (number && !t)) {
      flash('Phiếu đã chuyển bước. Kiểm tra lại phòng nhận.');
      return;
    }
    record(t, source);
  }
  function sent(out, from) {
    selected = out.id;
    sync();
    closePage(false);
    if (out.to == null) goZone(from);
    if (out.to != null) {
      Handover.shared(out.id, out.revision, from, out.to, true);
      toast('Phiếu #' + out.id + ' · ' + zones[from].short + ' → ' + zones[out.to].short);
    } else toast('Phiếu #' + out.id + ' đã kết thúc.');
    mark();
  }
  function actions(id) {
    if (liveGarage) return '';
    const task = waiting(id)[0];
    return tools(
      ...(right(id)
        ? [
            task
              ? B('resolveTicket', 'Xử lý #' + task.id, 'ArrowRight', task.id, 'primary')
              : B('writeTicket', 'Lập phiếu', 'Plus', id, 'primary'),
          ]
        : []),
      B('teamBook', 'Sổ chung · ' + waiting(id).length, 'NotebookTabs', id),
    );
  }
  function bar() {
    const t = who(),
      pending = pool.filter((x) => !x.done);
    const staffRole = Access.user.role === 'staff';
    const primary = t
      ? B(
          'resolveTicket',
          '#' + t.id + ' · ' + zones[t.dept].short,
          'ArrowRight',
          t.id,
          'relNext',
          t.subject + ' · ' + departments[t.dept].task,
        )
      : right(0)
        ? B('writeTicket', 'Nhận xe', 'Plus', 0, 'relNext')
        : staffRole
          ? B('writeTicket', 'Lập phiếu', 'Plus', Access.user.dept, 'relNext')
          : '';
    const guide = liveGarage
      ? B('showcase', 'Thoát demo', 'X', '', 'relNext')
      : B('teamBook', 'Liên phòng · ' + pending.length, 'Workflow', 'all', 'relBook') + primary;
    const shot = liveGarage && S.shot;
    const picker =
      shot && shot !== 'handover'
        ? '<select id="demoModel" aria-label="Chọn mẫu xe trình diễn">' +
          BK_N.map((name, i) => opt(i, name, i === S.jobs[0].design.model)).join('') +
          '</select>'
        : '';
    const menu =
      shot === 'handover'
        ? B('testHandoff', 'Xem lại', 'CirclePlay', S.example) + B('handoffs', 'Đổi tuyến', 'Workflow')
        : shot === 'depot'
          ? picker +
            '<select id="demoSlot" aria-label="Chọn ô đỗ để xem dắt xe">' +
            Array.from({ length: 12 }, (_, i) =>
              opt(i, 'B1 · Ô ' + pad(i + 1), i === S.jobs[0].flow?.slot),
            ).join('') +
            '</select>' +
            B('depotScene', 'Xem lại', 'CirclePlay') +
            B('repairScene', 'Xem thợ sửa', 'Wrench')
          : shot === 'repair'
            ? picker +
              ['Sổ tay', 'Chỉ vị trí', 'Cờ lê', 'Búa', 'Siết'].map((a, i) => B('chooseBeat', a, '', i)).join('')
            : (Access.can('showcase')
                ? B('repairScene', 'Xem thợ sửa', 'Wrench') + B('depotScene', 'Giao xe B1', 'Warehouse')
                : '') +
              B('basement', 'Kho 3D', 'Building2') +
              (view === 'b1' ? B('b1List', '12 ô đỗ', 'ClipboardList') : '');
    const count = Handover.count();
    replace(
      '#relayBar',
      guide +
        (shot
          ? B('slowScene', S.speed === 0.5 ? 'Tốc độ ×1' : 'Chậm ×0,5', 'Gauge')
          : B(
              'handoffs',
              'Bàn giao 3D' + (count ? ' · ' + count : ''),
              'Workflow',
              '',
              count ? 'highlight' : '',
            )) +
        '<i></i>' +
        menu,
    );
  }
  function act(a, v) {
    const n = +v;
    if (a === 'slowScene') {
      S.speed = S.speed === 0.5 ? 1 : 0.5;
      S.paused = false;
      mark();
      return true;
    }
    if (a === 'testHandoff') {
      Handover.demo(n);
      return true;
    }
    if (a === 'watchHandoff') {
      Handover.watch(n);
      return true;
    }
    if (a === 'writeTicket') {
      open(n);
      return true;
    }
    if (a === 'resolveTicket') {
      const t = pool.find((x) => x.id === n);
      if (t) open(t.dept, t.id);
      else sync();
      return true;
    }
    if (a === 'shareJob') {
      const j = jobOf(n);
      if (j) {
        const t = lookup(j);
        open(t?.dept ?? 0, t?.id, { subject: j.bike + ' · ' + j.plate, note: JT[j.k][0] });
      }
      return true;
    }
    return false;
  }
  function jobTools(j) {
    if (liveGarage || j.done) return '';
    const t = lookup(j);
    if (t || right(0))
      return tools(
        B(
          'shareJob',
          t ? 'Sổ chung #' + t.id + ' · ' + zones[t.dept].short : 'Tạo phiếu liên phòng',
          'Workflow',
          j.id,
          'primary',
        ),
      );
    return '';
  }
  function halo() {
    const el = $('#transfer'),
      r = Handover.current();
    el.hidden = !r;
    if (!r) return;
    el.style.left = (bounds.l + bounds.r) / 2 + 'px';
    el.style.top = bounds.top + 39 + 'px';
    el.textContent = zones[r.from].short + ' → ' + zones[r.to].short + ' · ' + (r.box ? 'Phụ tùng' : 'Hồ sơ');
    el.dataset.a = 'handoffs';
  }
  return { start, update, sent, bar, act, actions, jobTools, waiting, halo };
})();

// Hai cảnh xem nhanh sử dụng chính máy trạng thái, nhân viên và xe của mô phỏng.
function stageScene(
  kind,
  model = S.shot ? (S.jobs[0]?.design.model ?? 0) : 0,
  slot = S.shot ? (S.jobs[0]?.flow?.slot ?? 0) : 0,
) {
  if (liveGarage) toggleDemo();
  toggleDemo();
  const j = S.jobs[0],
    f = j.flow;
  S.shot = kind;
  f.slot = slot;
  j.bike = BK_N[model] || BK_N[0];
  assignDesign(j);
  j.plate = 'RV-' + pad(j.design.model + 1);
  $('#dock').classList.remove('expanded', 'tiny');
  j.index = j.path.indexOf(kind === 'repair' ? 4 : 8);
  j.issued = true;
  f.off = 1;
  [f.guestX, f.guestZ] = guestSeat(f);
  if (kind === 'repair') {
    f.bay = 8;
    [f.x, f.z, f.a] = bikeDock(8);
    j.staff = 24;
    j.duration = j.left = 18;
    const [x, z] = toolPoint(j);
    f.worker = { x, z, a: -1.57, path: [] };
    phase(j, 'up');
    goalYaw = 0.73;
    goalTilt = 0.38;
    zoom = 12;
    team[j.staff].o.rotation.y = -Math.PI / 2;
  } else {
    f.bay = 99;
    f.x = finalX;
    f.z = laneZ;
    f.a = 0;
    j.paid = j.checked = true;
    j.staff = 9;
    const [x, z] = handlePoint(f, 1.04);
    f.worker = { x, z, a: 1.13, path: [] };
    phase(j, 'storeIn');
    zoom = 7.4;
    goalYaw = 0.4;
    goalTilt = 0.54;
  }
  toast(j.bike + ' · ' + (kind === 'repair' ? 'Chọn động tác để xem gần' : 'Kho B1 · Ô ' + pad(slot + 1)));
  mark();
}
$('#relayBar').addEventListener('change', (e) => {
  if (!liveGarage || !S.shot) return;
  if (e.target.id === 'demoModel') {
    stageScene(S.shot, +e.target.value);
    render(true);
  } else if (e.target.id === 'demoSlot') {
    stageScene('depot', S.jobs[0].design.model, +e.target.value);
    render(true);
  }
});
function cameraB1() {
  closePage(false);
  setCamera('iso');
  view = 'b1';
  target.set(finalX + basementShift + 10, 0.7, laneZ);
  goalYaw = 0.16;
  goalTilt = 0.94;
  zoom = 1;
  mark();
}
const FleetPins = (() => {
  const layer = document.createElement('div');
  layer.id = 'fleetNames';
  $('#labels').append(layer);
  const cache = new Map();
  function place(l, r, top, bottom) {
    const taken = [];
    for (const [id, el] of cache)
      if (!vehicles.has(id)) {
        el.remove();
        cache.delete(id);
      }
    for (const [id, o] of vehicles) {
      const j = jobOf(id);
      let el = cache.get(id);
      if (!el) {
        el = document.createElement('button');
        el.dataset.a = 'job';
        el.dataset.v = id;
        layer.append(el);
        cache.set(id, el);
      }
      el.hidden = true;
      if (!S.labels || !j?.flow || !o.visible || tracking || watching >= 0 || scale < 15 || (panel && compact))
        continue;
      const p = o.position,
        [x, y] = project(p.x, p.y + (j.flow.off === 1 ? 2.04 : 2.97), p.z);
      if (
        x < l + 54 ||
        x > r - 54 ||
        y < top + 30 ||
        y > bottom - 25 ||
        taken.some(([tx, ty]) => Math.abs(tx - x) < 126 && Math.abs(ty - y) < 35)
      )
        continue;
      const s = j.flow.stage === 'stored' ? 'B1 · ' + pad(j.flow.slot + 1) : j.bike;
      if (el.title !== j.plate + ' · ' + s) {
        el.title = j.plate + ' · ' + s;
        el.innerHTML = icon('Bike') + E(s);
      }
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.hidden = false;
      taken.push([x, y]);
    }
    if (liveGarage && S.shot === 'repair') {
      const j = S.jobs[0],
        index = j?.flow?.stage === 'work' ? repairBeat(j).i : -1;
      for (const el of $$('#relayBar [data-a="chooseBeat"]'))
        el.classList.toggle('playing', +el.dataset.v === index);
    }
    return taken;
  }
  return { place };
})();

// Mỗi ô trong sơ đồ liên kết tới đúng phiếu và camera trên tầng B1.
function b1Panel() {
  const list = active().filter(
    (j) => step(j) === 8 && j.flow && (['storeIn', 'storeOut'].includes(j.flow.stage) || insideB1(j.flow)),
  );
  const occupied = list.filter((j) => j.flow.stage === 'stored');
  const tiles = Array.from({ length: 12 }, (_, slot) => {
    const j = list.find((v) => v.flow.slot === slot);
    const title = 'B1 · ' + pad(slot + 1);
    if (!j) return '<div><b>' + title + '</b><small>Trống</small></div>';
    const ready = j.flow.stage === 'stored' && !j.release && !j.held;
    return (
      '<button data-a="job" data-v="' +
      j.id +
      '" class="' +
      (ready ? 'ready' : 'inTransit') +
      '"><b>' +
      title +
      '</b><strong>' +
      E(j.bike) +
      '</strong><small>' +
      E(j.plate) +
      '</small></button>'
    );
  }).join('');
  return (
    pair('Xe đã đỗ', occupied.length + ' / 12', 'Đang chuyển', list.length - occupied.length) +
    tools(B('basement', 'Xem sàn B1', 'Map'), B('depot', 'Lái hoặc giao xe', 'Bike', '', 'primary')) +
    '<p>Chọn ô có xe để xem phiếu. Màu xanh là xe sẵn sàng, màu vàng là xe đang chuyển hoặc tạm giữ.</p><div class="b1Grid">' +
    tiles +
    '</div>' +
    h('Theo dõi trực tiếp') +
    (list.map((j) => item('track', j.id, j.plate + ' · ' + j.bike, serviceText(j), 'Eye')).join('') ||
      p('Chưa có xe trong kho. Dùng “Giao xe B1” để xem thử.')) +
    tools(B('depotScene', 'Xem thử giao xe', 'CirclePlay'), B('fit', 'Toàn khu', 'Map'))
  );
}
