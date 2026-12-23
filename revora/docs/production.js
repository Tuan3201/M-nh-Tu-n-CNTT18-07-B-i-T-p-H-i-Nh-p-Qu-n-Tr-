// Nhịp đồng bộ của dây chuyền G → H → I → J → K. Mỗi mã chỉ ở một vị trí.
const enamels = [
  ['Đỏ đua', 0xf02232],
  ['Xanh điện', 0x1673fc],
  ['Vàng nắng', 0xffb51d],
  ['Xanh lá', 0x79df1b],
  ['Tím', 0x9d42ee],
  ['Trắng', 0xf6f7fe],
  ['Đen', 0x27303b],
  ['Cam', 0xf96912],
];
const serialOf = (b) => 'RV-' + String(b.id).padStart(4, '0');
const productName = (b) => BK_N[b.model] + ' · ' + enamels[b.color][0];
function production() {
  return (S.line8 ??= {
    p: 0.23,
    run: true,
    automatic: true,
    manual: false,
    closed: [false, false, false, false, false],
    next: 6,
    delivery: 0,
    selected: 0,
    color: 0,
    slots: [0, 2, 13, 7, 12].map((model, i) => ({ model, color: [0, 3, 6, 1, 7][i], id: 5 - i })),
    queue: [],
    finished: [],
  });
}
function blockedQC() {
  const a = production();
  return a.manual && a.slots[3] && !a.slots[3].passed && a.p >= 0.6;
}
function lineBlock() {
  const a = production();
  if (S.paused) return 'Tạm dừng mô phỏng';
  if (!a.run) return 'Dây chuyền đã dừng';
  for (let i = 0; i < 5; i++) {
    const q = eastHalls[i];
    if (a.closed[i]) return 'Bảo trì tại ' + q.letter;
    if (S.units[q.zone].paused || offlineBay(q.zone)) return 'Kiểm tra phòng ' + zones[q.zone].short;
  }
  if (typeof trialBlock === 'function' && trialBlock()) return trialBlock();
  if (blockedQC()) return 'Chờ duyệt tại J';
  if (!a.automatic && !a.queue.length && !a.slots.some(Boolean)) return 'Chờ lệnh sản xuất';
  return '';
}
function productionStatus(i) {
  const a = production();
  if (lineBlock()) return lineBlock();
  if (!a.slots[i]) return 'Đợi xe tới';
  if (i === 4)
    return a.p < 0.22
      ? 'Nâng xe'
      : a.p < 0.65
        ? 'Vận chuyển trên cao'
        : a.p < 0.86
          ? 'Hạ tại sân F'
          : 'Vào ô bàn giao';
  if (a.p >= 0.62) return 'Chuyển đến ' + eastHalls[i + 1].letter;
  return ['Hàn khung', 'Phủ màu', 'Lắp cụm bánh', 'Thử con lăn'][i];
}
function queueProduction(n) {
  const a = production();
  if (a.queue.length + n > 12) return null;
  const first = a.next;
  for (let i = 0; i < n; i++) a.queue.push({ id: a.next++, model: a.selected, color: a.color, custom: true });
  a.run = true;
  if (!a.slots.some(Boolean)) {
    a.slots[0] = a.queue.shift();
    a.p = 0;
  }
  event(8, 'Lệnh sản xuất · ' + n + ' × ' + productName({ model: a.selected, color: a.color }));
  return first;
}
function advanceLine(dt) {
  if (dt && !S.paused && !production().noWind)
    production().angle = ((production().angle || 0) + 1.21 * dt * S.speed) % (2 * Math.PI);
  if (!dt || lineBlock()) return;
  const a = production();
  const onDuty = staff.filter((u) => u.hall >= 3 && !S.people[u.id].off);
  const boost = 1 + (0.1 * onDuty.reduce((v, u) => v + S.people[u.id].skill, 0)) / Math.max(1, onDuty.length);
  a.p += (dt * S.speed * boost) / 14;
  if (typeof trialBlock === 'function' && trialBlock()) {
    a.p = 0.82;
    mark();
    return;
  }
  if (blockedQC()) {
    a.p = 0.6;
    mark();
    return;
  }
  dirty = true;
  if (a.p < 1) return;
  a.p -= 1;
  for (const u of onDuty) if (a.slots[u.hall - 3]) S.people[u.id].done++;
  const delivered = a.slots.pop();
  if (delivered) {
    if (typeof receiveProduct === 'function') receiveProduct(delivered);
    a.delivery++;
    delivered.time = stamp();
    a.finished.unshift(delivered);
    if (a.finished.length > 40) a.finished.pop();
    if (delivered.custom) event(9, serialOf(delivered) + ' · ' + productName(delivered) + ' đã tới sân F');
  }
  const b =
    a.queue.shift() ||
    (a.automatic
      ? { id: a.next++, model: (a.next * 3) % BK_N.length, color: (a.next + 1) % enamels.length }
      : null);
  a.slots.unshift(b);
  mark();
}
// Bàn điều hành và camera
let focusProduct = 0;
function millCamera(idx = -1, closeup = false) {
  setCamera('iso');
  view = idx < 0 ? 'mill' : 'workcell';
  const a = eastHalls[idx];
  target.set(a ? a.x : 122, a ? 2 : 3, a ? a.z : 27);
  goalYaw = a?.letter === 'K' ? -0.22 : 0.24;
  goalTilt = closeup ? 0.48 : a ? 0.78 : 0.85;
  zoom = closeup ? 6.7 : a ? 2.25 : 1;
  if (a) {
    focusZone = 15 + idx;
    factoryState().roof = false;
  }
}
function watchBuild(id) {
  focusProduct = id;
  roadManual = false;
  millCamera(0, true);
  view = 'product';
  goalYaw = 0.27;
  goalTilt = 0.55;
  zoom = 7.3;
}
function followProduct() {
  if (view !== 'product') return;
  const a = production(),
    k = a.slots.findIndex((x) => x?.id === focusProduct);
  if (k < 0) {
    if (a.queue.some((x) => x.id === focusProduct)) {
      target.set(100, 2, -9);
      return;
    }
    const b = a.finished.find((x) => x.id === focusProduct);
    if (b?.ticket && jobOf(b.ticket) && !jobOf(b.ticket).done) {
      if (panel === 'watchBuild') {
        closePage(false);
      }
      tracking = b.ticket;
      view = 'track';
      focusZone = -1;
      goalYaw = 0.52;
      goalTilt = 0.69;
      zoom = 6.38;
      panX = panY = 0;
      const f = jobOf(b.ticket).flow;
      target.set(f.x, 1.24, f.z);
      toast(serialOf(b) + ' · Về gara kiểm tra · Phiếu #' + b.ticket);
      mark();
      return;
    }
    if (b?.road && !b.ticket) {
      focusZone = 22;
      roadCamera(b);
      return;
    }
    millCamera(4);
    target.set(60.6, 1.14, 71.7);
    zoom = 5.7;
    goalYaw = 0.25;
    view = 'delivered';
    toast('Xem xe trong sổ xuất xưởng.');
    return;
  }
  focusZone = 15 + k;
  const b = carrierPosition(k, a.p);
  target.set(b.x, b.y + 1.1, b.z);
}
function millControls() {
  const a = production();
  return (
    tools(
      B('lineToggle', a.run ? 'Dừng chuyền' : 'Chạy tiếp', a.run ? 'Pause' : 'Play', '', 'primary'),
      B('speed', 'Tốc độ ×' + S.speed, 'Activity'),
      B('millZoom', 'Xem rộng', 'Focus'),
    ) +
    (S.paused ? tools(B('pause', 'Tiếp tục mô phỏng', 'Play')) : '') +
    (blockedQC() ? tools(B('approveLine', 'Duyệt ' + serialOf(a.slots[3]), 'Check', '', 'primary')) : '') +
    a.closed
      .map((c, i) => (c ? tools(B('maintain', 'Mở lại ' + eastHalls[i].letter, 'Wrench', i)) : ''))
      .join('')
  );
}
function lineHeader() {
  const a = production(),
    stop = lineBlock();
  return (
    '<div class="prodHead"><small>REVORA &nbsp; / &nbsp; EAST WORKS</small><strong id="prodState">' +
    E(stop || 'Đang sản xuất') +
    '</strong><div class="prodNumbers"><span><b>' +
    a.slots.filter(Boolean).length +
    '</b> Trên chuyền</span><span><b>' +
    a.queue.length +
    '</b> Chờ</span><span><b>' +
    a.delivery +
    '</b> Đã giao</span></div><div class="prodBar"><i id="prodFill" style="width:' +
    100 * a.p +
    '%"></i></div></div>'
  );
}
function lineItem(b, i) {
  const q = eastHalls[i],
    d = finishes[15 + i];
  return (
    '<div class="flowRow">' +
    item(
      'hall',
      i + 3,
      q.name,
      b ? serialOf(b) + ' · ' + BK_N[b.model] : 'Đợi xe',
      '',
      '<b style="background:' + d.deep + '">' + q.letter + '</b>',
    ) +
    (b ? I('watchBuild', 'Locate', 'Bám theo ' + serialOf(b), b.id) : '') +
    '</div>'
  );
}
function linePanel() {
  const a = production();
  return (
    lineHeader() +
    millControls() +
    tools(B('plan', 'Đặt lô xe', 'Plus', '', 'primary'), B('dispatchLog', 'Sổ xuất xưởng', 'Boxes')) +
    tools(
      B('trialList', 'Tổ lái thử', 'Gauge'),
      B('roadDemo', liveGarage ? 'Thoát demo' : 'Chạy thử 1000cc', 'CirclePlay'),
    ) +
    h('Dây chuyền phía Đông') +
    a.slots.map(lineItem).join('') +
    tools(
      B('feedLine', a.automatic ? 'Cấp xe tự động · Bật' : 'Cấp xe tự động · Tắt', 'RotateCcw'),
      B('manualLine', a.manual ? 'Duyệt tay · Bật' : 'Duyệt tay · Tắt', 'Check'),
      roofControl(),
    ) +
    p(
      'Chọn một xưởng để xem máy. Bấm biểu tượng định vị để bám theo xe. Duyệt tay sẽ giữ cả chuyền tại trạm J cho tới khi duyệt.',
    ) +
    item('energy', '', 'Trung tâm năng lượng', 'Điện mặt trời và điện gió', 'Activity') +
    h('Xưởng dịch vụ phía Tây') +
    halls
      .slice(0, 3)
      .map((a, i) => item('hall', i, a.letter + ' · ' + a.name, a.tool))
      .join('') +
    tools(B('industry', 'Tất cả thiết bị', 'Cog'), B('fit', 'Toàn khu', 'Map'))
  );
}
function buildCell(n) {
  const i = n - 3,
    a = production(),
    q = eastHalls[i],
    b = a.slots[i];
  return (
    lineHeader() +
    h(q.tool) +
    note(b ? serialOf(b) + ' · ' + productName(b) : 'Chờ xe vào trạm') +
    tools(
      b ? B('watchBuild', 'Bám theo xe', 'Locate', b.id, 'primary') : '',
      B('cellZoom', 'Cận cảnh', 'Focus', i),
      B('maintain', a.closed[i] ? 'Mở lại trạm' : 'Bảo trì trạm', 'Wrench', i),
    ) +
    millControls() +
    tools(
      B('mill', 'Nhà máy', 'Building2'),
      B('plan', 'Đặt lô xe', 'Plus'),
      B('dispatchLog', 'Sổ xuất xưởng', 'Boxes'),
    ) +
    p(
      [
        'Hai tay máy phối hợp trên khung. Xe tự hành chuyển khung tới buồng sơn.',
        'Đầu phun quét dọc thân xe và phủ màu theo lệnh sản xuất.',
        'Cổng nâng ghép hai bánh vào thân xe đã sơn.',
        'Con lăn quay bánh xe, cổng quét kiểm tra tổng thể. Bật duyệt tay trong bảng Nhà máy để kiểm soát từng lượt.',
        'Thang nâng đưa xe lên ray, chuyển qua đại lộ rồi hạ xuống sân F.',
      ][i],
    ) +
    h('Kíp vận hành') +
    hallTeam(n).map(personRow).join('') +
    item('zone', q.zone, zones[q.zone].name, 'Phòng phụ trách')
  );
}
function orderPanel() {
  const a = production();
  return (
    h('Chọn mẫu xe') +
    '<select id="pickModel" aria-label="Mẫu sản xuất">' +
    BK_N.map((b, i) => opt(i, b, i === a.selected)).join('') +
    '</select>' +
    h('Màu sơn · ' + enamels[a.color][0]) +
    '<div class="swatches">' +
    enamels
      .map(
        ([name, col], i) =>
          '<button data-a="paintLine" title="' +
          name +
          '" aria-label="' +
          name +
          '" data-v="' +
          i +
          '" style="background:#' +
          col.toString(16).padStart(6, '0') +
          '">' +
          (a.color === i ? icon('Check') : '') +
          '</button>',
      )
      .join('') +
    '</div>' +
    tools(B('spinBike', spinBike ? 'Dừng xoay' : 'Xoay xe', 'RotateCcw')) +
    tools(B('makeLine', 'Sản xuất 1 xe', 'Plus', 1, 'primary'), B('makeLine', 'Đặt lô 3 xe', 'Boxes', 3)) +
    p(
      'Xe đặt được ưu tiên ở nhịp kế tiếp. Xe đang trên chuyền vẫn hoàn tất. Mỗi nhịp kéo dài khoảng 14 giây ở ×1.',
    ) +
    tools(B('mill', 'Bảng điều hành', 'Building2'), B('dispatchLog', 'Sổ xuất xưởng', 'Boxes')) +
    h('Hàng chờ · ' + a.queue.length + '/12') +
    a.queue.map((b) => item('watchBuild', b.id, serialOf(b), productName(b), 'Locate')).join('')
  );
}
function shippingPanel() {
  const a = production();
  return (
    pair('Đã giao đến F', a.delivery, 'Đang lưu', a.finished.length) +
    tools(
      B('mill', 'Nhà máy', 'Building2'),
      B('plan', 'Đặt lô xe', 'Plus'),
      B('yard', 'Sân F', 'Map', 2),
      B('lineCSV', 'Xuất CSV', 'ClipboardList'),
    ) +
    tools(
      B('trialList', 'Tổ lái thử', 'Gauge'),
      B('roadDemo', liveGarage ? 'Thoát demo' : 'Chạy thử 1000cc', 'CirclePlay'),
    ) +
    p(
      '40 xe gần nhất. Xe mới tự động chạy một vòng ở D rồi về gara kiểm tra nội bộ miễn phí. Bấm một dòng để theo dõi xe hoặc xem phiếu.',
    ) +
    (a.finished.map(roadButton).join('') || note('Chưa có xe giao tại sân F.'))
  );
}
function buildPanel(id) {
  const a = production(),
    k = a.slots.findIndex((x) => x?.id === id),
    pos = a.queue.findIndex((x) => x.id === id),
    b = a.slots[k] || a.queue[pos] || a.finished.find((x) => x.id === id);
  if (!b) return shippingPanel();
  if (b.road)
    return (
      h(serialOf(b) + ' · ' + BK_N[b.model]) +
      note(productName(b)) +
      roadButton(b) +
      p('Lái thử viên · ' + testCrew[b.road.pilot]) +
      (b.road.laps
        ? pair(
            'Thời gian một vòng',
            b.road.lapTime.toFixed(1) + ' s',
            'Tốc độ cao nhất',
            Math.round(b.road.top * 3.6) + ' km/h',
          )
        : '') +
      tools(
        B('trialList', 'Tổ lái thử', 'Gauge'),
        B('speed', 'Tốc độ ×' + S.speed, 'Activity'),
        B('dispatchLog', 'Sổ xuất xưởng', 'Boxes'),
      )
    );
  return (
    h(serialOf(b)) +
    note(productName(b)) +
    (pos >= 0
      ? p('Đang chờ · Vị trí ' + (pos + 1))
      : k >= 0
        ? '<div class="prodBar"><i id="prodFill" style="width:' +
          100 * a.p +
          '%"></i></div><strong id="prodState">' +
          E(productionStatus(k)) +
          '</strong>'
        : tools(
            B(
              b.ticket ? 'job' : 'takeProduct',
              b.ticket ? 'Phiếu #' + b.ticket : 'Giao tổ lái thử',
              'Bike',
              b.ticket || id,
              'primary',
            ),
          )) +
    '<div class="checklist">' +
    eastHalls
      .map(
        (q, i) =>
          '<div class="' +
          (k === i ? 'current' : pos >= 0 || (k >= 0 && i > k) ? 'waiting' : 'done') +
          '">' +
          q.letter +
          ' · ' +
          q.name +
          '</div>',
      )
      .join('') +
    '</div>' +
    millControls() +
    tools(B('mill', 'Nhà máy', 'Building2'), B('dispatchLog', 'Sổ xuất xưởng', 'Boxes'))
  );
}
function energyView() {
  millCamera();
  target.set(145, 4, 65);
  zoom = 2.08;
  view = 'energy';
}
function energyLevels() {
  const a = production(),
    solar = S.night || a.noSolar ? 0 : 64,
    wind = a.noWind ? 0 : 36,
    need = lineBlock() ? 12 : 78;
  return { solar, wind, need, grid: Math.max(0, need - solar - wind) };
}
function energyPanel() {
  const a = production(),
    e = energyLevels();
  return (
    note('16 giàn pin mặt trời · 3 tua-bin gió') +
    pair('Mặt trời', e.solar + ' kW', 'Gió', e.wind + ' kW') +
    pair('Nhu cầu khu Đông', e.need + ' kW', 'Điện lưới bổ sung', e.grid + ' kW') +
    tools(
      B('solar', a.noSolar ? 'Bật pin' : 'Ngắt pin', 'Layers'),
      B('wind', a.noWind ? 'Bật tua-bin' : 'Ngắt tua-bin', 'RotateCcw'),
      B('night', S.night ? 'Chuyển ban ngày' : 'Chuyển ban đêm', 'Activity'),
    ) +
    tools(B('mill', 'Nhà máy', 'Building2'), B('millZoom', 'Xem rộng', 'Focus')) +
    p(
      'Các mức công suất giả định để minh họa. Ban đêm pin ngừng phát. Điện lưới tự bù phần thiếu, công suất dư không tích trữ.',
    )
  );
}
