const E = escapeHTML,
  icon = (k) =>
    '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    ICONS[k] +
    '</svg>';
const B = (a, t, i = '', v = '', cl = '', title = t) =>
  `<button type="button" ${Access.attr(a, v)} data-a="${a}" data-v="${E(v)}" class="${cl}" title="${E(title)}" aria-label="${E(title)}">${i ? icon(i) : ''}${t ? '<span>' + E(t) + '</span>' : ''}</button>`;
const I = (a, i, title, v = '', cl = '') => B(a, '', i, v, cl, title);
const badge = (z) => `<span class="badge" style="--c:${z.color}">${icon(z.icon)}</span>`;
const pill = (t) =>
  `<span class="pill ${['Sẵn sàng', 'Đã giao', 'Đạt', 'Trực'].includes(t) ? '' : ['Nghỉ', 'Tạm dừng'].includes(t) ? 'off' : 'wait'}">${E(t)}</span>`;
const info = (a, b) => '<span class="info"><b>' + E(a) + '</b><small>' + E(b) + '</small></span>';
const item = (a, v, t, d, i = 'ChevronRight', start = '') =>
  `<button class="item" ${Access.attr(a, v)} data-a="${a}" data-v="${E(v)}">${start}${info(t, d)}${i ? icon(i) : ''}</button>`;
const h = (t) => '<h4>' + E(t) + '</h4>',
  p = (t) => '<p>' + E(t) + '</p>',
  note = (t) => '<div class="note">' + E(t) + '</div>',
  tools = (...b) => '<div class="tools">' + b.join('') + '</div>',
  pair = (a, b, c, d) =>
    '<div class="pair"><div class="tile"><small>' +
    E(a) +
    '</small><b>' +
    E(b) +
    '</b></div><div class="tile"><small>' +
    E(c) +
    '</small><b>' +
    E(d) +
    '</b></div></div>';
const opt = (v, n, sel = false) =>
    '<option value="' + E(v) + '" ' + (sel ? 'selected' : '') + '>' + E(n) + '</option>',
  field = (id, label, val = '', ph = '') =>
    `<label>${label}<input id="${id}" maxlength="65" value="${E(val)}" placeholder="${E(ph)}"></label>`;
const opts = (k) => services.map((s) => opt(s, JT[s][0], k === s)).join(''),
  agents = () => zones.map((z) => opt(z.id, z.agent, z.id === selectedAgent)).join('');
const jobOf = (id) => (S.jobs[+id - 1]?.id === +id ? S.jobs[+id - 1] : S.jobs.find((j) => j.id === +id));
function toast(t) {
  let n = document.createElement('div');
  n.textContent = t;
  $('#toasts').append(n);
  setTimeout(() => n.remove(), 3000);
}
function confirmDo(q, m, f) {
  $('#question').textContent = q;
  $('#warning').textContent = m;
  let d = $('#confirm');
  d.returnValue = '';
  d.onclose = () => {
    if (d.returnValue === 'yes') {
      f();
      mark();
      render(true);
    }
  };
  d.showModal();
}
let panel = '',
  value = '',
  previous = [],
  reportMonth = month(),
  compact = innerWidth <= 940;
let plantList = false,
  crewList = false;
function sidebarTabs() {
  const tabs = (a, b, mode, act) =>
    '<div class="switchTab">' +
    B(act, a, '', '0', mode ? '' : 'selected') +
    B(act, b, '', '1', mode ? 'selected' : '') +
    '</div>';
  replace(
    '#lh',
    tabs('Khu vực', 'Nhà xưởng', plantList, 'roomTab') + I('left', 'PanelLeftClose', 'Thu gọn khu vực'),
  );
  replace(
    '#rh',
    tabs('Trợ lý AI', 'Nhân viên', crewList, 'staffTab') + I('right', 'PanelRightClose', 'Thu gọn trợ lý'),
  );
}
function roster() {
  return [...zones.map((z) => z.name), ...industrialTeams.map((a) => a[1])]
    .map(
      (name, i) =>
        '<h4 class="unitTitle">' +
        E(name) +
        '</h4>' +
        roomTeam(i)
          .map((u) => {
            let j = owner(u.id),
              off = S.people[u.id].off;
            return (
              '<div class="rosterLine">' +
              item(
                'person',
                u.id,
                u.name,
                u.role + (off ? ' · Nghỉ' : j ? ' · #' + j.id : ''),
                '',
                '<i class="dot ' + (off ? 'off' : j ? 'wait' : '') + '"></i>',
              ) +
              I('watch', 'Locate', 'Theo dõi ' + u.name, u.id) +
              '</div>'
            );
          })
          .join(''),
    )
    .join('');
}
function shopList() {
  return (
    tools(B('mill', 'Nhà máy Đông', 'Building2', '', 'primary')) +
    halls
      .map((a, i) =>
        item(
          'hall',
          i,
          'Xưởng ' + a.letter + ' · ' + a.name,
          hallTeam(i).filter((u) => !S.people[u.id].off).length + ' người trong ca',
          'ChevronRight',
          '<span class="badge" style="--c:' + finishes[12 + i].paint + '">' + icon(a.ic) + '</span>',
        ),
      )
      .join('') +
    h('Bệ dịch vụ') +
    liftZones
      .map((i) =>
        item('object', i + '|' + equipmentNames[i][0], zones[i].short, equipmentNames[i][0], 'Wrench'),
      )
      .join('') +
    tools(roofControl(), B('industry', 'Thiết bị', 'Cog'))
  );
}
function setup() {
  sidebarTabs();
  $('#nav').innerHTML =
    B('hub16', 'V26', 'Workflow', '', 'primary', 'Khu điều hành V26') +
    B('business', 'Nghiệp vụ', 'Workflow', '', 'primary').replace('<span>', '<span class="txt">') +
    B('staff', 'Nhân sự', 'UsersRound').replace('<span>', '<span class="txt">') +
    I('queue', 'ClipboardList', 'Hàng đợi') +
    I('help', 'CircleHelp', 'Hướng dẫn') +
    I('teamBook', 'NotebookTabs', 'Sổ công việc phòng ban', 'all') +
    I('account', 'UserRound', Access.user.name + ' · ' + Access.roles[Access.user.role] + ' · Hồ sơ') +
    (window.REVORA_PREVIEW ? I('switchUser', 'Users', 'Đổi vai trò demo') : I('logout', 'Power', 'Đăng xuất')) +
    (Access.admin
      ? B('admin', 'Quản trị', 'ShieldCheck', '', 'adminLink')
      : Access.user.role === 'manager'
        ? B('manage', 'Điều hành', 'PanelsTopLeft', '', 'adminLink')
        : B(
            'teamBook',
            Access.user.role === 'staff' ? 'Phòng tôi' : 'Phòng ban',
            'Building2',
            Access.user.dept ?? 'all',
            'adminLink',
          ));
  $('#roleHint').textContent =
    Access.roles[Access.user.role] + ' · ' + Access.user.name + (window.REVORA_PREVIEW ? ' · Demo' : '');
  $('#command').innerHTML =
    '<select id="service" aria-label="Dịch vụ">' +
    opt('', 'Xe ngẫu nhiên') +
    opts('') +
    '</select>' +
    B('run', 'Chạy', 'Play', '', 'primary')
      .replace('<button', '<button id="run"')
      .replace('<span>', '<span class="txt">') +
    '<select id="agent" aria-label="Chọn trợ lý">' +
    agents() +
    '</select><input id="cmd" maxlength="110" aria-label="Lệnh điều phối" placeholder="Nhập lệnh hoặc tên xe…">' +
    B('send', 'Gửi', 'Send', '', 'primary').replace('<span>', '<span class="txt">');
  $('#cmd').onkeydown = (e) => {
    if (e.key === 'Enter') dispatch('send');
  };
  $('#agent').onchange = (e) => (selectedAgent = +e.target.value);
  if (compact) document.body.classList.add('leanL', 'leanR');
  $('#content').oninput = (e) => {
    if (e.target.id === 'search') filterStaff();
    if (e.target.id === 'serviceNew')
      $('#price').textContent = cash(Math.round(cost(e.target.value) * (S.promo ? 0.9 : 1)));
  };
  $('#content').onchange = (e) => {
    if (e.target.id === 'bikeSuggestion') $('#bike').value = BK_N[+e.target.value];
    if (e.target.id === 'pickModel' && Access.can('plan')) {
      production().selected = +e.target.value;
      previewOrder();
      mark();
    }
    if (e.target.id === 'month') {
      reportMonth = e.target.value || month();
      drawPanel();
    }
    if (e.target.id === 'deptSelect') filterStaff();
  };
  document.addEventListener('click', (e) => {
    let el = e.target.closest('[data-a]');
    if (el) dispatch(el.dataset.a, el.dataset.v || '');
  });
  document.addEventListener('keydown', (e) => {
    if ($('#lab17').open || Life17.active || Center.active() || Drive.opened || $('#uniforms').open) return;
    if (
      $('#confirm').open ||
      (e.target.matches('input,select,textarea') && e.key !== 'Escape') ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    let a = {
      Escape: 'escape',
      f: 'focus',
      n: 'night',
      x: 'speed',
      r: 'report',
      j: 'queue',
      s: 'staff',
      b: 'business',
      p: 'promo',
      h: 'rush',
      m: 'mill',
      l: 'plan',
      v: 'surroundings',
      d: 'showcase',
      y: 'roadDemo',
      k: 'depot',
      g: 'garageView',
      u: 'handoffs',
      t: 'testArea',
      c: 'palette',
      '+': 'plus',
      '=': 'plus',
      '-': 'minus',
      0: 'fit',
      ' ': 'pause',
    }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (a && !(e.key === ' ' && e.target.matches('button'))) {
      e.preventDefault();
      dispatch(a);
    }
  });
}
function replace(id, html) {
  let x = $(id);
  if (x._markup !== html) {
    x.innerHTML = html;
    x._markup = html;
  }
}
function render(force = false) {
  if (!changed && !force) return;
  changed = false;
  document.body.classList.toggle('night', S.night);
  sidebarTabs();
  Relay.bar();
  let a = active(),
    done = S.jobs.filter((j) => j.done).length;
  replace(
    '#stats',
    [
      ['staff', 'UsersRound', 'Nhân sự', staff.length + testCrew.length],
      ['departments', 'Building2', 'Phòng ban', zones.length],
      ['assistants', 'Bot', 'Trợ lý', zones.filter((z) => state(z.id) === 'Đang xử lý').length + '/12'],
      ['queue', 'Zap', 'Đang xử lý', a.length],
      ['history', 'CircleCheck', 'Đã giao', done + '/' + S.jobs.length],
    ]
      .map(
        ([act, ic, t, n]) =>
          `<button data-a="${act}" title="${t}">${icon(ic)}<span>${t}</span><b>${n}</b></button>`,
      )
      .join(''),
  );
  replace(
    '#rooms',
    plantList
      ? shopList()
      : zones
          .map((z) => {
            let t = state(z.id);
            return `<button class="entry ${focusZone === z.id ? 'sel' : ''}" data-a="zone" data-v="${z.id}">${badge(z)}${info(pad(z.id + 1) + ' · ' + z.name, Relay.waiting(z.id).length ? Relay.waiting(z.id).length + ' phiếu chung chờ xử lý' : staff.filter((u) => roomOf(u) === z.id && !S.people[u.id].off).length + ' nhân sự  ·  ' + t)}${icon('ChevronRight').replace('ic', 'ic chev')}</button>`;
          })
          .join(''),
  );
  replace(
    '#agents',
    crewList
      ? roster()
      : zones
          .map(
            (z) =>
              `<button class="entry" data-a="agent" data-v="${z.id}"><span class="badge" style="--c:${z.color}">${icon(z.icon)}</span>${info(z.agent, 'KV ' + pad(z.id + 1) + ' · ' + z.short)}${pill(state(z.id))}</button>`,
          )
          .join(''),
  );
  const [title, desc] = advice();
  replace('#advice', icon('Activity') + ' ' + E(title) + '<small>' + E(desc) + '</small>');
  replace(
    '#views',
    [
      ['campus', 'Toàn khu', 'Layers'],
      ['iso', 'Gara', 'Building'],
      ['top', 'Trên xuống', 'Map'],
      ['front', 'Chính diện', 'Monitor'],
    ]
      .map(([v, t, i]) =>
        B('view', t, i, v, view === v && focusZone < 0 ? 'on' : '').replace('<span>', '<span class="txt">'),
      )
      .join('') +
      B(
        'mill',
        'Nhà máy',
        'Building2',
        '',
        ['industry', 'mill', 'plan', 'watchBuild', 'dispatchLog'].includes(panel) ||
          ['factory', 'mill', 'workcell', 'product'].includes(view)
          ? 'on'
          : 'factoryBtn',
        'Nhà máy (M)',
      ).replace('<span>', '<span class="txt">') +
      B(
        'depot',
        'Kho & lái · ' + active().filter((o) => o.flow.stage === 'stored').length,
        'Warehouse',
        '',
        'driveStart',
        'Kho xe và tự lái (K)',
      ) +
      (liveGarage ? '' : B('roadDemo', 'Lái thử 1000cc', 'Gauge', '', 'roadStart', 'Chọn xe chạy thử 1000cc (Y)')) +
      B(
        'showcase',
        liveGarage ? 'Thoát demo' : 'Demo R3',
        liveGarage ? 'X' : 'CirclePlay',
        '',
        liveGarage ? 'demoEnd' : 'demoStart',
        liveGarage ? 'Thoát demo (D)' : 'Demo R3 (D)',
      ) +
      I('focus', isFocus() ? 'Minimize' : 'Maximize', 'Ẩn / hiện hai thanh bên (F)'),
  );
  replace(
    '#lens',
    I('plus', 'Plus', 'Phóng to (+)') +
      I('minus', 'Minus', 'Thu nhỏ (-)') +
      I('fit', 'Scan', 'Toàn khu (0)') +
      '<i></i>' +
      I('labels', 'MapPin', 'Bật / tắt tên khu vực', '', S.labels ? 'on' : '') +
      I(
        'surroundings',
        'Building',
        S.simple ? 'Hiện cảnh quan (V)' : 'Ẩn cảnh quan (V)',
        '',
        S.simple ? '' : 'on',
      ) +
      '<button class="colorsBtn" data-a="palette" title="Bảng màu khu vực (C)" aria-label="Bảng màu khu vực (C)"><i></i></button>' +
      I('night', S.night ? 'Sun' : 'Moon', 'Chế độ ngày / đêm (N)') +
      I('full', 'Fullscreen', 'Toàn màn hình'),
  );
  replace(
    '#peek',
    (document.body.classList.contains('leanL') ? I('left', 'PanelLeftOpen', 'Mở danh sách khu vực') : '') +
      (document.body.classList.contains('leanR') ? I('right', 'PanelRightOpen', 'Mở danh sách trợ lý') : ''),
  );
  const mini = (a, i, t, label = 'txt', cl = '') =>
    B(a, t, i, '', cl).replace('<span>', '<span class="' + label + '">');
  replace(
    '#mini',
    '<strong>' +
      icon('Radio') +
      '<span>Điều phối</span></strong>' +
      mini('auto', 'Zap', 'Tự động ' + (S.auto ? 'bật' : 'tắt'), 'txt', S.auto ? 'on' : '') +
      B('speed', '×' + S.speed, 'Gauge') +
      I(
        'pause',
        S.paused ? 'Play' : 'Pause',
        S.paused ? 'Tiếp tục' : 'Tạm dừng mô phỏng',
        '',
        S.paused ? 'on' : '',
      ) +
      mini('report', 'ChartColumn', 'Báo cáo tháng') +
      mini('export', 'FileDown', 'Xuất BC', 'txt2') +
      mini('zalo', 'MessageCircle', 'Gửi Zalo', 'txt2') +
      I('config', 'Settings', 'Cấu hình Zalo') +
      I('reset', 'RotateCcw', 'Đặt lại') +
      I('options', 'SlidersHorizontal', 'Công cụ') +
      I('expand', $('#dock').classList.contains('expanded') ? 'ChevronDown' : 'ChevronUp', 'Mở rộng nhật ký') +
      I('tiny', $('#dock').classList.contains('tiny') ? 'Expand' : 'Shrink', 'Thu gọn / mở thanh điều phối'),
  );
  let log = S.events.slice(0, $('#dock').classList.contains('expanded') ? 80 : 1);
  renderTracking();
  replace(
    '#feed',
    log
      .map(
        (f) =>
          `<button data-a="${f.id ? 'job' : 'zone'}" data-v="${f.id || f.z}"><b>${zones[f.z].short}</b><span>${E(f.text)}</span><time>${f.time}</time></button>`,
      )
      .join(''),
  );
  if (
    panel === 'stock' &&
    S.smart &&
    $('#content').querySelector('[id^=qty]') &&
    document.activeElement?.type !== 'number'
  )
    drawPanel(true);
  if (
    panel &&
    [
      'job',
      'hall',
      'mill',
      'dispatchLog',
      'handoffs',
      'b1List',
      'trialList',
      'watchBuild',
      'energy',
      'industry',
      'object',
      'zone',
      'agent',
      'queue',
      'workshop',
      'quality',
      'person',
      'insight',
      'finance',
      'history',
      'departments',
      'assistants',
      'crm',
      'meeting',
      'options',
    ].includes(panel)
  )
    drawPanel(true);
}
function openPage(a, v = '', back = true) {
  if (panel && back && (a !== panel || value !== v)) previous.push([panel, value]);
  if (previous.length > 16) previous.shift();
  if (compact) document.body.classList.add('leanL', 'leanR');
  panel = a;
  value = v;
  document.body.classList.add('inspecting');
  $('#sheet').hidden = false;
  drawPanel();
  mark();
}
function closePage(reset = true) {
  panel = '';
  previous = [];
  document.body.classList.remove('inspecting');
  $('#sheet').hidden = true;
  if (reset && watching >= 0) setCamera('iso');
  else if (reset && focusZone >= 15 && focusZone < 20) millCamera();
  else if (reset && focusZone >= 0) setCamera('iso');
  mark();
}
function show(t, s, keep = false) {
  const unitSkin = ['agent', 'zone'].includes(panel) ? departments[+value] : null;
  $('#sheet').classList.toggle('skinned', !!unitSkin);
  if (unitSkin) $('#sheet').style.setProperty('--tone', unitSkin.color);
  const c = $('#content'),
    scroll = keep ? c.scrollTop : 0;
  replace(
    '#sheetTop',
    (previous.length ? I('back', 'ArrowLeft', 'Quay lại') : '') +
      '<b>' +
      E(t) +
      '</b>' +
      I('close', 'X', 'Đóng'),
  );
  replace('#content', s);
  c.scrollTop = scroll;
}
function personRow(u) {
  let r = S.people[u.id],
    j = owner(u.id);
  return item(
    'person',
    u.id,
    u.name,
    u.role +
      ' · ' +
      (r.off
        ? 'Nghỉ'
        : u.hall !== undefined
          ? 'Xưởng ' + halls[u.hall].letter
          : j
            ? 'Phiếu #' + j.id
            : 'Sẵn sàng'),
    'ChevronRight',
    '<span class="av" style="--c:' +
      zones[u.z].color +
      '">' +
      u.name
        .split(' ')
        .slice(-2)
        .map((k) => k[0])
        .join('') +
      '</span>',
  );
}
function jobRow(j) {
  return item(
    'job',
    j.id,
    (j.priority ? '★ ' : '') + '#' + j.id + ' · ' + j.bike + ' · ' + j.plate,
    (j.done ? cash(j.total) : steps[step(j)][1]) + ' · ' + block(j),
    'ChevronRight',
    badge(zones[where(j)]),
  );
}
function jobList(list) {
  return list.map(jobRow).join('') || p('Chưa có phiếu phù hợp.');
}
function filterStaff() {
  let q = norm($('#search').value),
    z = $('#deptSelect').value;
  $('#staffList').innerHTML =
    staff
      .filter(
        (u) =>
          (z === '' || roomOf(u) === +z) &&
          norm(u.name + ' ' + u.role + ' ' + (u.unit || zones[u.z].name)).includes(q),
      )
      .map(personRow)
      .join('') || p('Không có kết quả.');
}
function drawPanel(keep = false) {
  const n = +value,
    z = zones[n],
    u = staff[n],
    j = jobOf(n),
    r = S.people[n],
    unit = S.units[n],
    a = active(),
    m = summary(),
    f = (t, s) => show(t, s, keep);
  switch (panel) {
    case 'handoffs':
      return f('Bàn giao giữa các phòng', Handover.panelHTML());
    case 'b1List':
      return f('Kho B1 · Sơ đồ 12 ô', b1Panel());
    case 'palette':
      return f(
        'Bảng màu khu vực',
        p('Chọn một màu để tới khu vực tương ứng.') +
          finishes
            .map((s, i) =>
              item(
                i < 12 ? 'zone' : 'hall',
                i < 12 ? i : i - 12,
                (i < 12 ? pad(i + 1) : halls[i - 12].letter) +
                  ' · ' +
                  (i < 12 ? zones[i].name : halls[i - 12].name),
                s.name,
                'ChevronRight',
                '<i class="chipTone" style="--paint:' + s.paint + '"></i>',
              ),
            )
            .join('') +
          h('Khu phía nam') +
          yards
            .map((q, i) =>
              item(
                'yard',
                i,
                q.id + ' · ' + q.name,
                ['Chạy thử hai xe', 'Chọn xe để tiếp nhận', 'Điều phối kho vận'][i],
                'ChevronRight',
                '<i class="chipTone" style="--paint:' + q.c + '"></i>',
              ),
            )
            .join(''),
      );
    case 'yard': {
      const q = yards[n],
        state = S.circuit ?? { play: true, rate: 1 };
      const cards = [
        tools(
          B('trialList', 'Tổ lái thử', 'Gauge', '', 'primary'),
          B('roadDemo', liveGarage ? 'Thoát demo' : 'Chọn xe chạy thử 1000cc (Y)', 'CirclePlay'),
        ) +
          p(
            'Xe xuất xưởng chạy một vòng ở làn ngoài rồi về gara kiểm tra. Các nút dưới đây chỉ điều khiển hai xe mẫu ở làn trong.',
          ) +
          note('1000cc · ' + BK_N[29] + ' · ' + BK_N[24]) +
          '<h4 id="laps">Đang cập nhật</h4>' +
          tools(
            B('runTrack', state.play ? 'Dừng xe mẫu' : 'Chạy tiếp', state.play ? 'Pause' : 'Play'),
            B('rateTrack', 'Tốc độ ×' + state.rate, 'Gauge'),
            B('resetTrack', 'Về vạch xuất phát', 'RotateCcw'),
          ),
        p('Chọn mẫu xe trưng bày để xem kiểu dáng hoặc tạo một phiếu mới ở cổng gara.') +
          bodyStyles
            .map((s, k) =>
              item(
                'showBike',
                k,
                BK_N[k] || s.label,
                s.label,
                'ChevronRight',
                '<i class="chipTone" style="--paint:#' + s.paint.toString(16).padStart(6, '0') + '"></i>',
              ),
            )
            .join(''),
        p(
          'Lái thử viên nhận xe ở bệ xoay F, chạy một vòng ở D rồi về gara. Có thể theo dõi từng xe trong danh sách tổ lái thử.',
        ) +
          tools(
            B('trialList', 'Tổ lái thử', 'Gauge'),
            B('stock', 'Quản lý tồn kho', 'Boxes'),
            B('hall', 'Đến xưởng C', 'Warehouse', 2),
            B('dispatchLog', 'Sổ xuất xưởng', 'Boxes'),
          ),
      ];
      return f(
        q.id + ' · ' + q.name,
        tools(B('seeYard', 'Xem cận cảnh', 'Locate', n, 'primary'), B('fit', 'Toàn khu', 'Layers')) + cards[n],
      );
    }
    case 'showBike': {
      const b = bodyStyles[n];
      return f(
        BK_N[n] || b.label,
        note('Mẫu ' + (n + 1) + ' / ' + bodyStyles.length + ' · ' + b.label) +
          tools(
            B('switchBike', 'Mẫu trước', 'ArrowLeft', -1),
            B('switchBike', 'Mẫu sau', 'ChevronRight', 1),
            B('spinBike', spinBike ? 'Dừng xoay' : 'Xoay xe', spinBike ? 'Pause' : 'Play'),
          ) +
          p('Tạo phiếu kiểm tra tổng thể cho một xe cùng mẫu. Xe sẽ vào từ cổng tiếp nhận.') +
          tools(B('enterBike', 'Tiếp nhận và theo dõi', 'Bike', n, 'primary'), B('yard', 'Bãi xe', 'Map', 1)),
      );
    }

    case 'mill':
      return f('Điều hành nhà máy', linePanel());
    case 'energy':
      return f('Trung tâm năng lượng', energyPanel());
    case 'plan':
      return f('Lệnh sản xuất', orderPanel());
    case 'trialList':
      return f('Tổ lái thử · F → D → Gara', trialPanel());
    case 'dispatchLog':
      return f('Sổ xuất xưởng', shippingPanel());
    case 'watchBuild':
      return f('Theo dõi sản xuất', buildPanel(n));
    case 'industry':
      return f('Nhà xưởng và thiết bị', industryPanel());
    case 'hall':
      return f('Xưởng ' + halls[n].letter + ' · ' + halls[n].name, n >= 3 ? buildCell(n) : plantControl(n));
    case 'zone':
    case 'agent': {
      let agent = panel === 'agent';
      return f(
        agent ? 'Trợ lý ' + z.agent : 'KV ' + pad(n + 1) + ' · ' + z.name,
        '<div class="dutyBanner"><div><small>KV ' +
          pad(n + 1) +
          ' / ' +
          departments[n].code +
          '</small><strong>' +
          departments[n].task +
          '</strong><span>' +
          departments[n].uniform +
          '</span></div>' +
          icon(z.icon) +
          '</div>' +
          tools(Relay.actions(n), B('uniform', 'Xem đồng phục', 'Eye', n)) +
          h('Mô phỏng cá nhân') +
          '<div class="row">' +
          badge(z) +
          pill(state(n)) +
          B('locate', 'Định vị', 'Locate', n, 'soft') +
          '</div>' +
          note(z.desc) +
          (agent
            ? p('Trợ lý mô phỏng theo quy tắc. Chọn nghiệp vụ bên dưới hoặc nhập lệnh ở thanh điều phối.') +
              tools(B('target', 'Giao lệnh', 'Send', n, 'primary'), B('zone', 'Mở phòng', 'Building2', n))
            : tools(B('agent', 'Trợ lý ' + z.agent, 'Bot', n))) +
          pair('Xe tại phòng', work(n).length, 'Bước đã xong', unit.done) +
          tools(
            B(z.act, z.action, z.icon, n, 'primary'),
            B('stopUnit', unit.paused ? 'Mở phòng' : 'Tạm dừng', unit.paused ? 'Play' : 'Pause', n),
            B('ot', unit.ot ? 'Kết thúc tăng ca' : 'Tăng ca', 'Clock', n),
          ) +
          ([8, 11, 9].includes(n)
            ? item(
                'hall',
                [8, 11, 9].indexOf(n),
                'Mở nhà xưởng',
                halls[[8, 11, 9].indexOf(n)].tool,
                'Building2',
              )
            : '') +
          (n === 4 ? tools(B('promo', S.promo ? 'Tắt ưu đãi 10%' : 'Giảm giá 10%', 'Tag')) : '') +
          (n === 1 ? tools(B('insight', 'Phân tích', 'Sparkles'), B('report', 'Báo cáo', 'FileText')) : '') +
          (equipmentNames[n]
            ? h('Thiết bị') +
              equipmentNames[n]
                .map((name) =>
                  item(
                    'object',
                    n + '|' + name,
                    name,
                    S.equipment[n + '|' + name]
                      ? 'Đang bảo trì · Bấm để khôi phục'
                      : 'Đang vận hành · Quản lý thiết bị',
                    'Wrench',
                  ),
                )
                .join('')
            : '') +
          h('Nhân sự chuyên trách') +
          staff
            .filter((s) => roomOf(s) === n)
            .map(personRow)
            .join('') +
          h('Phiếu đang xử lý') +
          jobList(work(n)) +
          h('Nhật ký phòng') +
          S.events
            .filter((e) => e.z === n)
            .slice(0, 4)
            .map((e) => p(e.time + ' · ' + e.text))
            .join(''),
      );
    }
    case 'person':
      if (u.hall !== undefined) {
        const a = halls[u.hall],
          line = u.hall >= 3 ? { play: production().run } : factoryState().lines[u.hall];
        return f(
          u.name,
          p(u.role + ' · ' + u.unit) +
            pill(r.off ? 'Nghỉ' : !line.play || machineStop(u.hall) ? 'Tạm dừng' : 'Trực') +
            pair('Lượt tham gia', r.done, 'Đào tạo', r.skill + '/5') +
            note(a.tool + ' · ' + (r.off ? 'Nghỉ giải lao' : lineStatus(u.hall))) +
            tools(
              B('watch', 'Theo dõi nhân viên', 'Locate', n, 'primary'),
              B('hall', 'Vào xưởng', 'Warehouse', u.hall),
              B('break', r.off ? 'Vào ca' : 'Nghỉ giải lao', 'Coffee', n),
              B('train', 'Đào tạo', 'GraduationCap', n),
            ) +
            p('Năng suất của xưởng tăng theo cấp đào tạo trung bình của tổ trong ca.') +
            h('Cùng tổ') +
            hallTeam(u.hall)
              .filter((s) => s.id !== n)
              .map(personRow)
              .join('') +
            item('zone', u.z, zones[u.z].name, 'Phòng phụ trách'),
        );
      }
      return f(
        u.name,
        p(u.role + ' · ' + zones[u.z].name) +
          Relay.actions(u.z) +
          (Handover.get(n)
            ? item(
                'watchHandoff',
                Handover.get(n).id,
                Handover.mode(Handover.get(n), n),
                Handover.get(n).label,
                'Eye',
              )
            : pill(r.off ? 'Nghỉ' : owner(n) ? 'Đang xử lý' : 'Sẵn sàng')) +
          pair('Bước hoàn tất', r.done, 'Đào tạo', r.skill + '/5') +
          note('Năng suất chuyên môn +' + r.skill * 10 + '%') +
          tools(
            B('break', r.off ? 'Vào ca' : 'Nghỉ giải lao', 'Coffee', n),
            B('train', 'Đào tạo', 'GraduationCap', n),
            B('watch', 'Theo dõi nhân viên', 'Locate', n, 'primary'),
            B('zone', 'Vào phòng', 'Building2', u.z),
          ) +
          h('Đang phụ trách') +
          jobList(a.filter((x) => x.staff === n)) +
          h('Chỉ định cho phiếu') +
          p('Ưu tiên nhân viên này ở bước chuyên môn tiếp theo nếu đang rảnh.') +
          a
            .filter((x) => x.path.slice(x.index + (x.staff >= 0 ? 1 : 0)).some((t) => steps[t][0] === u.z))
            .map((x) =>
              item(
                'assign',
                x.id,
                '#' + x.id + ' · ' + x.bike,
                x.preferred === n ? 'Đã chỉ định' : 'Chỉ định ' + u.name,
                'UserRoundCheck',
              ),
            )
            .join(''),
      );
    case 'staff':
      return f(
        staff.length + testCrew.length + ' nhân sự',
        item(
          'trialList',
          '',
          'Tổ lái thử · ' + testCrew.length + ' người',
          'Xem người lái và hành trình từng xe',
          'Gauge',
        ) +
          h(staff.length + ' nhân viên gara và nhà máy') +
          field('search', 'Tìm theo tên hoặc chuyên môn', '', 'Tên, chức danh…') +
          '<label>Phòng ban<select id="deptSelect">' +
          opt('', 'Tất cả phòng ban') +
          zones.map((z) => opt(z.id, z.name)).join('') +
          industrialTeams.map((a, i) => opt(12 + i, a[1])).join('') +
          '</select></label><div id="staffList">' +
          staff.map(personRow).join('') +
          '</div>',
      );
    case 'assistants':
    case 'departments':
      return f(
        panel === 'assistants' ? '12 trợ lý AI mô phỏng' : '12 khu vực',
        zones
          .map((x) =>
            item(
              panel === 'assistants' ? 'agent' : 'zone',
              x.id,
              panel === 'assistants' ? x.agent : x.name,
              state(x.id),
              'ChevronRight',
              badge(x),
            ),
          )
          .join(''),
      );
    case 'new':
    case 'sale':
    case 'wash':
    case 'check': {
      const k = JT[value] ? value : JT[panel] ? panel : $('#service').value || 'full';
      return f(
        'Lập phiếu dịch vụ',
        '<label>Chọn nhanh · 31 mẫu xe<select id="bikeSuggestion">' +
          BK_N.map((name, i) => opt(i, name + ' · ' + bodyStyles[i].label)).join('') +
          '</select></label>' +
          field('bike', 'Dòng xe (có thể sửa)', 'Yamaha R3') +
          field('plate', 'Biển số', '', 'Để trống để tạo tự động') +
          field('customer', 'Tên khách hàng', '', 'Khách lẻ') +
          '<label>Dịch vụ<select id="serviceNew">' +
          opts(k) +
          '</select></label><div class="box row">Báo giá ' +
          (S.promo ? '(giảm 10%)' : '') +
          '<b id="price">' +
          cash(Math.round(cost(k) * (S.promo ? 0.9 : 1))) +
          '</b></div>' +
          B('create', 'Tiếp nhận xe', 'Plus', '', 'primary') +
          h('Bảng giá gốc') +
          services
            .map((k) => '<div class="row"><span>' + JT[k][0] + '</span><b>' + cash(cost(k)) + '</b></div>')
            .join(''),
      );
    }
    case 'job':
      if (!j) return f('Đơn dịch vụ', p('Phiếu không tồn tại.'));
      return f(
        'Phiếu #' + j.id + ' · ' + j.plate,
        '<h3>' +
          E(j.bike) +
          '</h3>' +
          p(
            bodyStyles[j.design?.model ?? modelId(j.bike)].label +
              (j.design?.trim ? ' · Biến thể ' + j.design.trim : ''),
          ) +
          p(j.customer + ' · ' + j.started + ' · ' + j.when) +
          pill(block(j)) +
          Relay.jobTools(j) +
          (j.flow?.stage === 'stored'
            ? tools(B('depot', j.release ? 'Xem kho' : 'Tự lái / Giao xe', 'Gauge', j.id, 'primary'))
            : '') +
          (j.driveStats
            ? pair(
                'Đã lái',
                (j.driveStats.distance / 1000).toFixed(2) + ' km',
                'Cao nhất',
                Math.round(j.driveStats.peak) + ' km/h',
              )
            : '') +
          (j.roadReport
            ? pair(
                'Đã chạy 1 vòng',
                j.roadReport.lap.toFixed(1) + ' s',
                'Vận tốc cao nhất',
                Math.round(j.roadReport.top * 3.6) + ' km/h',
              )
            : '') +
          note(
            JT[j.k][0] +
              ' · ' +
              cash(j.total) +
              (j.roadReport
                ? ' · Kiểm tra nội bộ'
                : j.free
                  ? ' · Bảo hành'
                  : j.discount
                    ? ' · Đã giảm 10%'
                    : '') +
              (j.paid ? ' · Đã thu' : ''),
          ) +
          p('Vật tư: ' + (JT[j.k][1].map(([p, n]) => p + ' × ' + n).join(', ') || 'Không cần phụ tùng')) +
          (j.done
            ? tools(
                B('warranty', j.warranty ? 'Xem phiếu bảo hành' : 'Tiếp nhận bảo hành', 'ShieldCheck', j.id),
                B('copyBill', 'Sao chép hóa đơn', 'Copy', j.id),
              )
            : h(steps[step(j)][1] + ' · ' + (j.index + 1) + '/' + j.path.length) +
              '<div class="bar"><i style="width:' +
              ((j.index + 1) * 100) / j.path.length +
              '%"></i></div>' +
              p(j.staff >= 0 ? staff[j.staff].name : 'Đang phân công') +
              tools(
                B('track', tracking === j.id ? 'Dừng theo dõi' : 'Theo dõi xe', 'Locate', j.id, 'primary'),
                B('priority', j.priority ? 'Bỏ ưu tiên' : 'Ưu tiên', 'Zap', j.id),
                B('hold', j.held ? 'Tiếp tục' : 'Tạm giữ', j.held ? 'Play' : 'Pause', j.id),
                B('zone', 'Mở phòng', 'Building2', where(j)),
                liftZones.includes(where(j))
                  ? B('object', 'Điều khiển bệ', 'Wrench', where(j) + '|' + equipmentNames[where(j)][0])
                  : '',
                shortage(j) ? B('stock', 'Nhập kho', 'Boxes') : '',
              ) +
              (j.review
                ? tools(B('pass', 'Đạt', 'Check', j.id, 'primary'), B('redo', 'Làm lại', 'RotateCcw', j.id))
                : '') +
              h('Lộ trình') +
              p(j.path.map((t) => steps[t][1]).join(' → '))) +
          h('Nhật ký xử lý') +
          j.history
            .slice()
            .reverse()
            .map((x) => item('person', x.id, x.detail, x.time + ' · ' + staff[x.id].name))
            .join(''),
      );
    case 'queue':
    case 'history':
    case 'workshop':
      return f(
        panel === 'history'
          ? 'Lịch sử giao xe'
          : panel === 'workshop'
            ? 'Phân công sửa chữa'
            : 'Hàng đợi · ' + a.length + ' xe',
        tools(
          B('new', 'Nhận xe', 'Plus', '', 'primary'),
          panel === 'queue' ? B('demoRide', 'Theo dõi xe mới', 'Bike') : '',
          a.length && panel === 'queue' ? B('track', 'Theo dõi xe đầu tiên', 'Locate', a[0].id) : '',
          B('rush', 'Giờ cao điểm', 'Flame'),
          B(panel === 'history' ? 'queue' : 'history', panel === 'history' ? 'Hàng đợi' : 'Lịch sử', 'History'),
        ) +
          (panel === 'workshop'
            ? staff
                .filter((s) => roomOf(s) === 8)
                .map(personRow)
                .join('') +
              p('Chọn thợ để chỉ định người sửa. Nếu để trống, hệ thống ưu tiên thợ đúng chuyên môn đang rảnh.')
            : '') +
          jobList(panel === 'history' ? S.jobs.filter((j) => j.done).reverse() : a),
      );
    case 'quality':
      return f(
        'Kiểm định chất lượng',
        note(
          S.qcManual
            ? 'Phiếu dừng ở bước kiểm định cho tới khi bạn chọn Đạt hoặc Làm lại.'
            : 'Hệ thống tự xác nhận sau bước kiểm định. Bật duyệt tay để thử luồng làm lại.',
        ) +
          tools(B('qcMode', S.qcManual ? 'Chuyển sang tự động' : 'Bật duyệt tay', 'ShieldCheck')) +
          h('Đang kiểm định') +
          jobList(work(11)) +
          h('Đã đạt gần đây') +
          jobList(
            S.jobs
              .filter((x) => x.checked)
              .slice(-10)
              .reverse(),
          ),
      );
    case 'crm':
      return f(
        'Khách hàng & bảo hành',
        p('Chọn một xe đã giao để tạo phiếu bảo hành miễn phí cùng dịch vụ.') +
          jobList(S.jobs.filter((x) => x.done).reverse()) +
          h('Đang chờ bàn giao') +
          jobList(work(3)),
      );
    case 'stock':
      return f(
        'Kho phụ tùng',
        note('Cảnh báo khi còn 5 đơn vị trở xuống. Giá nhập mô phỏng bằng đơn giá vật tư.') +
          tools(
            B('smart', S.smart ? 'Tắt tự nhập' : 'Bật tự nhập', 'Bot'),
            B('refill', 'Bổ sung hàng sắp hết', 'PackagePlus'),
          ) +
          parts
            .map(
              (x, i) =>
                '<div class="box"><div class="row"><b>' +
                x +
                '</b>' +
                pill('Còn ' + S.stock[x]).replace('wait', S.stock[x] > 5 ? '' : 'wait') +
                '</div><div class="row"><small>' +
                cash(P[x]) +
                '</small><input aria-label="Số lượng ' +
                x +
                '" id="qty' +
                i +
                '" type="number" min="1" max="500" value="10" style="width:68px">' +
                B('buy', 'Nhập', 'Plus', i, 'soft') +
                '</div></div>',
            )
            .join(''),
      );
    case 'meeting':
      return f(
        'Phòng họp điều hành',
        p(
          'Ban giám đốc cùng trưởng phòng kinh doanh, nhân sự và marketing họp tại KV 02 trong 45 giây mô phỏng.',
        ) +
          pair('Số cuộc họp', S.meetCount, 'Trạng thái', S.meeting ? 'Đang họp' : 'Sẵn sàng') +
          tools(
            B('meet', S.meeting ? 'Kết thúc họp' : 'Triệu tập họp', 'Presentation', '', 'primary'),
            B('locate', 'Xem phòng họp', 'Locate', 1),
          ) +
          h('Thành viên') +
          [3, 6, 12, 18].map((i) => personRow(staff[i])).join('') +
          h('Nội dung cần xử lý') +
          note(advice()[1]),
      );
    case 'training':
      return f(
        'Đào tạo nhân viên',
        note('Mỗi buổi mô phỏng tốn 200.000 ₫, tăng 10% năng suất cá nhân. Tối đa 5 buổi mỗi người.') +
          staff
            .map((u) =>
              item('train', u.id, u.name, u.role + ' · ' + S.people[u.id].skill + '/5', 'GraduationCap'),
            )
            .join(''),
      );
    case 'campaign':
      return f(
        'Chiến dịch marketing',
        p(
          'Chi 300.000 ₫ mô phỏng để tiếp nhận tối đa 3 khách mới. Ưu đãi chỉ áp dụng cho các phiếu tạo trong thời gian bật.',
        ) +
          pair(
            'Ưu đãi',
            S.promo ? '10%' : 'Tắt',
            'Chiến dịch',
            S.costs.filter((c) => c.name === 'Marketing').length,
          ) +
          tools(
            B('launch', 'Chạy chiến dịch', 'Megaphone', '', 'primary'),
            B('promo', S.promo ? 'Tắt ưu đãi' : 'Giảm giá 10%', 'Tag'),
          ),
      );
    case 'finance':
      return f(
        'Tài chính & kế toán',
        pair('Đã thu', cash(m.total), 'Chi vận hành', cash(m.out)) +
          pair('Thuế đã nộp', cash(m.sent), 'Thuế còn lại', cash(m.due)) +
          p('Giả định thuế 8% doanh thu cho bài mô phỏng.') +
          tools(B('tax', 'Nộp thuế mô phỏng', 'Landmark', '', 'primary'), B('report', 'Báo cáo', 'FileText')) +
          h('Giao dịch tháng này') +
          m.costs
            .slice()
            .reverse()
            .map((c) => p(c.date + ' · ' + c.name + ' · −' + cash(c.value)))
            .join('') +
          jobList(m.paid.slice().reverse()),
      );
    case 'report': {
      const s = summary(reportMonth);
      return f(
        'Báo cáo tháng',
        '<label>Tháng thống kê<input id="month" type="month" value="' +
          E(reportMonth) +
          '"></label>' +
          pair('Tiếp nhận', s.issued.length, 'Đã giao', s.done.length) +
          pair('Doanh thu', cash(s.total), 'Chi vận hành', cash(s.out)) +
          pair('Thuế giả định 8%', cash(s.tax), 'Đã nộp', cash(s.sent)) +
          pair('Thu trừ chi và thuế', cash(s.total - s.out - s.tax), 'Hài lòng', s.rate + '/5') +
          p(
            'Chốt số liệu lúc ' +
              stamp() +
              '. Chi vận hành gồm tiền nhập kho và chi phí phát sinh trong mô phỏng.',
          ) +
          tools(
            B('refresh', 'Cập nhật', 'RefreshCw'),
            B('export', 'Xuất CSV', 'FileDown', '', 'primary'),
            B('zalo', 'Gửi Zalo', 'MessageCircle'),
          ) +
          h('Doanh thu theo dịch vụ') +
          services
            .map((k) => {
              let amount = s.paid.filter((j) => j.k === k).reduce((t, j) => t + j.total, 0);
              return (
                '<div class="row"><span>' +
                JT[k][0] +
                '</span><b>' +
                cash(amount) +
                '</b></div><div class="bar"><i style="width:' +
                (amount * 100) / (s.total || 1) +
                '%"></i></div>'
              );
            })
            .join('') +
          h('Phiếu đã thu') +
          jobList(s.paid.slice().reverse()),
      );
    }
    case 'config':
      return f(
        'Cấu hình Zalo',
        field('to', 'Ghi chú người nhận', S.zalo, 'Ví dụ: Nhóm quản lý gara') +
          p(
            'Tên này được thêm vào đầu báo cáo và chỉ lưu trên trình duyệt. Khi mở Zalo Web, bạn chọn đúng cuộc trò chuyện rồi dán và gửi.',
          ) +
          tools(B('saveConfig', 'Lưu cấu hình', 'Save', '', 'primary'), B('zalo', 'Xem nội dung', 'Eye')),
      );
    case 'zalo':
      return f(
        'Chia sẻ qua Zalo',
        '<label>Báo cáo tháng ' +
          E(reportMonth) +
          '<textarea id="message" rows="10">' +
          E(reportText()) +
          '</textarea></label>' +
          tools(
            B('copy', 'Sao chép', 'Copy', '', 'primary'),
            B('openZalo', 'Mở Zalo Web', 'SquareArrowOutUpRight'),
            B('config', 'Cấu hình', 'Settings'),
          ) +
          p('Bạn tự chọn người nhận, dán và nhấn gửi trên Zalo. Cần Internet để mở Zalo.'),
      );
    case 'business':
      return f(
        'Nghiệp vụ gara',
        tools(
          B('new', 'Tạo phiếu', 'Plus', '', 'primary'),
          B('queue', 'Hàng đợi', 'ClipboardList'),
          B('options', 'Công cụ', 'Settings2'),
        ) +
          note(
            'Tiếp nhận → Chẩn đoán → Báo giá → Xuất kho → Sửa chữa → Chăm sóc xe → Kiểm định → Thanh toán → Bàn giao.',
          ) +
          zones.map((x) => item(x.act, x.id, x.action, x.name, 'ChevronRight', badge(x))).join(''),
      );
    case 'insight': {
      const [t, d, k, v] = advice();
      return f(
        'Phân tích điều phối',
        item(k, v, t, d, 'ArrowRight') +
          tools(
            B('smart', S.smart ? 'Tắt tự nhập kho' : 'Tự nhập khi sắp hết', 'Boxes'),
            B('queue', 'Hàng đợi', 'ClipboardList'),
          ) +
          h('Tải hiện tại / số người trong ca') +
          zones
            .map((x) =>
              item(
                'zone',
                x.id,
                x.name,
                work(x.id).length +
                  ' xe / ' +
                  S.people.slice(3 * x.id, 3 * x.id + 3).filter((y) => !y.off).length +
                  ' người · ' +
                  S.units[x.id].done +
                  ' bước xong',
              ),
            )
            .join(''),
      );
    }
    case 'options':
      return f(
        'Công cụ vận hành',
        tools(
          B('auto', 'Tự động ' + (S.auto ? 'bật' : 'tắt'), 'Zap'),
          B('speed', 'Tốc độ ×' + S.speed, 'Gauge'),
          B('pause', S.paused ? 'Tiếp tục' : 'Tạm dừng', 'Pause'),
          B('night', S.night ? 'Ban ngày' : 'Ban đêm', 'Moon'),
          B('rush', 'Giờ cao điểm', 'Flame'),
          B('promo', S.promo ? 'Tắt ưu đãi' : 'Giảm giá 10%', 'Tag'),
          B('smart', S.smart ? 'Tắt tự nhập' : 'Tự nhập kho', 'Boxes'),
          B('qcMode', S.qcManual ? 'QC tự động' : 'QC duyệt tay', 'ShieldCheck'),
          B('labels', S.labels ? 'Ẩn tên khu' : 'Hiện tên khu', 'MapPin'),
          B('fit', 'Vừa bản đồ', 'Scan'),
          B('focus', 'Ẩn / hiện hai bên', 'Maximize'),
          B('full', 'Toàn màn hình', 'Fullscreen'),
        ) +
          h('Hiệu năng 3D') +
          tools(
            ...['auto', 'lite', 'high'].map((v, i) =>
              B(
                'graphics',
                ['Tự cân chỉnh', 'Máy yếu', 'Chi tiết cao'][i],
                '',
                v,
                qualityMode === v ? 'primary' : '',
              ),
            ),
          ) +
          '<p id="graphicsInfo">' +
          graphicsInfo() +
          '</p>' +
          item('insight', '', 'Phân tích điều phối', advice()[0]) +
          item('meeting', '', 'Họp điều hành', 'Mời các trưởng phòng') +
          item('report', '', 'Báo cáo', 'Tháng, CSV và Zalo') +
          item('help', '', 'Hướng dẫn', 'Lệnh, phím tắt và điều khiển') +
          tools(B('reset', 'Đặt lại mô phỏng', 'RotateCcw', '', 'danger')),
      );
    case 'help':
    case 'about':
      return f(
        'REVORA MOTO',
        note('Gara mô tô thông minh 3D · Đại học Đại Nam · Khoa Công nghệ thông tin · CNTT 18-07') +
          p('Nguyễn Đăng Mạnh Tuấn · Hội nhập và quản trị phần mềm doanh nghiệp') +
          p(
            'V26 · 60 nhân viên và 8 lái thử viên · 12 phòng ban · 8 khu sản xuất và dịch vụ. Sổ công việc lưu trên máy chủ. Mô phỏng riêng lưu trong trình duyệt.',
          ) +
          item('depot', '', 'Kho B1 và tự lái (K)', 'Xe chờ giao, 31 xe tập và 7 cổng tính giờ', 'Gauge') +
          p(
            'W tăng ga, S phanh hoặc lùi, A/D rẽ, Space phanh gấp. Shift tăng tốc, C đổi góc, R về làn, N chuyển ngày đêm. K trả về kho. Mở kho, chọn xe chờ giao và xác nhận Giao xe để hoàn thành phiếu.',
          ) +
          item('mill', '', 'Nhà máy Đông (M)', 'Đặt lô xe (L), kiểm định và xuất xưởng') +
          item('industry', '', 'Nhà xưởng và thiết bị', 'Cầu trục, bàn nâng trên ray và xe nâng tự hành') +
          p(
            'Chọn xưởng A, B hoặc C. Bấm Chạy 1 lượt để xem một chu kỳ. Tại bệ dịch vụ, bấm Tự động để giao lại điều khiển cho hệ thống.',
          ) +
          h('Toàn khu · Phím 0') +
          p('G tới gara, T tới đường chạy thử, C mở bảng màu. Bấm vào từng xe trong bãi để tiếp nhận.') +
          item(
            'trialList',
            '',
            'Tổ lái thử · Phím Y để xem demo',
            'Nhận tại F, chạy đường D rồi về gara kiểm tra',
          ) +
          h('Demo R3 · Phím D') +
          p(
            'Bắt đầu hoặc thoát một lượt trình diễn độc lập. Trong lúc xem, phiên thật được tạm giữ và các thao tác thử không ghi vào dữ liệu của bạn.',
          ) +
          h('Từ tiếp nhận đến trả xe') +
          p(
            'Nhấn J, chọn Theo dõi xe mới để tạo phiếu Yamaha R3 và xem toàn bộ quy trình. Nhấn X đổi tốc độ. Khi xe đang chờ bệ, xem trạng thái ở thanh dưới.',
          ) +
          h('Khung cảnh và nhân sự') +
          p(
            'V ẩn hoặc hiện cảnh quan. Nhấn S để tìm 36 nhân viên phòng ban và 24 nhân viên nhà xưởng. Khi xem gần, bấm thẻ tên trên bản đồ để mở hồ sơ.',
          ) +
          h('Nhân viên và người lái') +
          p(
            'Chọn một nhân viên rồi bấm Theo dõi nhân viên để nhìn gần. Các xe đi vào hàng đều có người lái. Bấm H để tiếp nhận một lượt 3 xe. Nhấn 0 để quay lại toàn cảnh.',
          ) +
          h('Theo dõi xe') +
          p(
            'Mở Hàng đợi, chọn phiếu đang xử lý rồi bấm Theo dõi xe. Camera bám theo xe, thanh dưới hiện tiến độ. Nhấn 0 để trở lại toàn cảnh.',
          ) +
          h('Khám phá mô hình') +
          p(
            'Kéo để xoay, kéo chuột phải để dịch, cuộn hoặc chụm hai ngón để zoom. Bấm người, robot, xe, đồ vật hoặc tên phòng. Chọn Toàn khu hoặc nhấn 0 để trở về.',
          ) +
          p(
            'F ẩn hai bên · Space tạm dừng · X đổi tốc độ · N đổi ánh sáng · J hàng đợi · R báo cáo · Esc đóng bảng.',
          ) +
          h('Điều phối') +
          p(
            'Bấm bàn nâng, bệ rửa hoặc máy quét để thử bảo trì. Bấm cửa sổ để thay ánh sáng. Đường đi mở công cụ.',
          ) +
          p(
            'Chọn dịch vụ rồi nhấn Chạy để tạo xe mẫu. Chọn trợ lý rồi nhấn Gửi với ô trống để mở nghiệp vụ của trợ lý. Thử các lệnh sau.',
          ) +
          [
            'Yamaha R3 – thay lốp sau',
            'phân tích',
            'kiểm kho',
            'nhập kho',
            'họp',
            'báo cáo',
            'tăng ca',
            'đào tạo',
            'giờ cao điểm',
            'khuyến mãi',
            'kiểm định',
            'chiến dịch',
            'đóng thuế',
          ]
            .map((t) => B('example', t, 'ArrowUpFromLine', t, 'soft'))
            .join(' ') +
          h('Phạm vi dữ liệu') +
          p(
            'Trợ lý nhận diện từ khóa và thực thi quy tắc nội bộ. Dữ liệu, đơn giá, thuế và hoạt động nhân sự đều dùng cho mô phỏng. Không có máy chủ AI hay giao dịch thật.',
          ) +
          note(
            storageOK
              ? 'Phiên được lưu trên trình duyệt hiện tại. Dùng Đặt lại để xóa dữ liệu mô phỏng.'
              : 'Trình duyệt chặn lưu dữ liệu. Hãy xuất CSV trước khi đóng.',
          ) +
          tools(B('business', 'Nghiệp vụ', 'Workflow'), B('options', 'Công cụ', 'Settings')),
      );
    case 'object': {
      let [id, name] = value.split('|'),
        x = zones[+id];
      let equip = /Bàn nâng|Bệ |Máy quét/.test(name);
      return f(
        name,
        note(x.name + ' · ' + x.desc) +
          (liftZones.includes(+id) && name === equipmentNames[id][0] ? liftControls(+id) : '') +
          (equip
            ? note(
                S.equipment[value]
                  ? 'Tạm ngừng thiết bị. Các phiếu tại khu vực này sẽ chờ đến khi thiết bị hoạt động trở lại.'
                  : 'Đang vận hành. Khi bảo trì thiết bị, phòng sẽ tạm dừng xử lý phiếu.',
              ) +
              tools(
                B(
                  'maintenance',
                  S.equipment[value] ? 'Đưa vào hoạt động' : 'Bảo trì thiết bị',
                  'Wrench',
                  value,
                ),
              )
            : '') +
          tools(B('zone', 'Mở khu vực', 'Building2', id), B(x.act, x.action, x.icon, id, 'primary')) +
          h('Nhân sự tại đây') +
          staff
            .filter((s) => roomOf(s) === +id)
            .map(personRow)
            .join(''),
      );
    }
  }
}
function reportText() {
  let s = summary(reportMonth);
  return [
    S.zalo && 'Gửi ' + S.zalo,
    'REVORA MOTO · Tháng ' + reportMonth,
    'Tiếp nhận ' + s.issued.length + ' xe · Đã giao ' + s.done.length,
    'Doanh thu ' + cash(s.total),
    'Chi vận hành ' + cash(s.out),
    'Thuế giả định ' + cash(s.tax) + ' · Còn lại ' + cash(s.due),
    'Thu trừ chi và thuế ' + cash(s.total - s.out - s.tax),
    'Hài lòng ' + s.rate + '/5',
  ]
    .filter(Boolean)
    .join('\n');
}
function exportCSV() {
  let s = summary(reportMonth),
    rows = [
      ['REVORA MOTO', reportMonth],
      ['Tiếp nhận', s.issued.length],
      ['Đã giao', s.done.length],
      ['Đã thu', s.total],
      ['Chi vận hành', s.out],
      ['Thuế mô phỏng', s.tax],
      ['Đã nộp', s.sent],
      ['Thu trừ chi và thuế', s.total - s.out - s.tax],
      ['Hài lòng', s.rate],
      [],
      [
        'Phiếu',
        'Ngày nhận',
        'Biển số',
        'Xe',
        'Khách',
        'Dịch vụ',
        'Đã thu trong tháng',
        'Ngày giao',
        'Trạng thái',
      ],
      ...S.jobs
        .filter((j) => s.paid.includes(j) || s.issued.includes(j) || s.done.includes(j))
        .map((j) => [
          j.id,
          j.started,
          j.plate,
          j.bike,
          j.customer,
          JT[j.k][0],
          s.paid.includes(j) ? j.total : 0,
          j.date || '',
          block(j),
        ]),
      [],
      ['Ngày', 'Khoản chi', 'Số tiền'],
      ...s.costs.map((c) => [c.date, c.name, c.value]),
    ];
  saveTable(rows, 'Revora-' + reportMonth + '.csv');
}
function saveTable(rows, name) {
  let csv = rows
    .map((row) =>
      row
        .map(
          (c) =>
            '"' +
            (typeof c === 'string' && /^\s*[=+@-]/.test(c) ? "'" : '') +
            String(c).replaceAll('"', '""') +
            '"',
        )
        .join(','),
    )
    .join('\r\n');
  let link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
async function copyText(s) {
  try {
    await navigator.clipboard.writeText(s);
    toast('Đã sao chép');
  } catch {
    let a = document.createElement('textarea');
    a.value = s;
    document.body.append(a);
    a.select();
    let ok = document.execCommand('copy');
    a.remove();
    toast(ok ? 'Đã sao chép' : 'Hãy chọn nội dung rồi nhấn Ctrl+C');
  }
}
const norm = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll('đ', 'd');
function sendCommand() {
  let raw = $('#cmd').value.trim(),
    t = norm(raw),
    z = selectedAgent;
  $('#cmd').value = '';
  if (S.units[z].paused && !t.includes('mo phong')) {
    toast('Trợ lý tạm dừng theo phòng.');
    dispatch('zone', String(z));
    return;
  }
  if (!t) {
    dispatch(zones[z].act, String(z));
    return;
  }
  if (/cau truc|cau dong co|xuong a|lap rap|xuong b|xe nang|kho van|xuong c/.test(t))
    return dispatch('hall', /xe nang|kho van|xuong c/.test(t) ? 2 : /lap rap|xuong b/.test(t) ? 1 : 0);
  if (/dat lo|lenh san xuat/.test(t)) return dispatch('plan');
  if (/nha may|san xuat/.test(t)) return dispatch('mill');
  if (/ban nang|nha xuong/.test(t)) return dispatch('industry');
  const match = [
    ['bao cao', 'report'],
    ['kiem kho|nhap kho|ton kho', 'stock'],
    ['phan tich|canh bao', 'insight'],
    ['dao tao', 'training'],
    ['chien dich|marketing', 'campaign'],
    ['gio cao diem', 'rush'],
    ['khuyen mai', 'promo'],
    ['tang ca', 'ot'],
    ['tam dung phong|mo phong', 'stopUnit'],
    ['kiem dinh', 'quality'],
    ['bao hanh', 'crm'],
    ['thue', 'finance'],
    ['hop', 'meeting'],
    ['hang doi', 'queue'],
    ['nhan su', 'staff'],
    ['toan canh', 'fit'],
    ['ban dem|ban ngay', 'night'],
  ].find(([r]) => new RegExp(r).test(t));
  event(z, 'Trợ lý ' + zones[z].agent + ' nhận lệnh “' + raw + '”');
  if (match) {
    let act = match[1];
    if (act === 'stopUnit' && S.units[z].paused === t.includes('tam dung')) act = 'zone';
    if (act === 'night' && S.night === t.includes('dem')) return;
    dispatch(act, String(z));
    return;
  }
  const k = [
    ['phanh|thang', 'brake'],
    ['bugi|kim phun', 'plug'],
    ['lop|vo xe', 'tire'],
    ['sen|xich|nhong', 'chain'],
    ['ac quy|binh dien', 'batt'],
    ['bao duong|tong quat', 'full'],
    ['rua|detail', 'wash'],
    ['kiem tra|chan doan', 'check'],
    ['nhot|dau may', 'oil'],
  ].find(([r]) => new RegExp(r).test(t));
  if (!k && !$('#service').value && !/yamaha|honda|suzuki|kawasaki|ducati|bmw|nhan xe/.test(t)) {
    toast('Chưa nhận ra lệnh. Chọn một ví dụ trong Hướng dẫn.');
    openPage('help');
    return;
  }
  let bike = raw.split(/[–,]/)[0].replace(/\s+(thay|bảo dưỡng|sửa|rửa|kiểm tra).*/i, '');
  if (/^(thay|rua|bao duong|kiem tra|nhan xe)/.test(norm(bike))) bike = 'Xe khách';
  if (!Access.can('run')) return toast('Chỉ lễ tân hoặc quản lý tiếp nhận xe qua thanh lệnh.');
  let j = order(k?.[1] || $('#service').value || 'full', bike);
  if (j) openPage('job', j.id);
}
const isFocus = () => document.body.classList.contains('leanL') && document.body.classList.contains('leanR');
function dispatch(a, v = '') {
  if (a === 'hub16') return Desk16.open();
  if (S.net) return Desk16.mapAction(a, v);
  if (!Access.can(a, v)) return toast('Thao tác này nằm ngoài quyền của tài khoản.');
  if (Relay.act(a, v)) return;
  if (a === 'uniform') return Uniforms.showUnit(+v);
  if (a === 'logout') return Access.logout();
  if (a === 'admin' || a === 'manage') return Center.go('/team#overview');
  if (a === 'account') return Center.go('/account');
  if (a === 'switchUser' && window.REVORA_PREVIEW)
    return Center.go('/account').then(() => window.REVORA_PREVIEW.switcher());
  if (a === 'teamBook') return Center.go('/work#' + v);
  const n = +v,
    z = zones[n],
    j = jobOf(n),
    r = S.people[n],
    u = S.units[n],
    body = document.body;
  if (a === 'depot') {
    Drive.open(n);
    return;
  }
  const guarded = {
    launch: 4,
    train: 6,
    meet: 1,
    promo: 4,
    warranty: 3,
    buy: 9,
    refill: 9,
    tax: 5,
    create: 0,
    run: 0,
    pass: 11,
    redo: 11,
  };
  if (S.units[guarded[a]]?.paused) {
    toast('Phòng đang tạm dừng. Mở phòng để tiếp tục.');
    dispatch('zone', String(guarded[a]));
    return;
  }
  switch (a) {
    case 'repairScene':
    case 'depotScene':
      if (Access.can('showcase')) stageScene(a === 'repairScene' ? 'repair' : 'depot');
      break;
    case 'chooseBeat': {
      if (!liveGarage || S.shot !== 'repair') break;
      const item = S.jobs[0];
      if (item.flow?.stage !== 'work') stageScene('repair', item.design.model);
      const job = S.jobs[0];
      job.left = job.duration * (1 - [0.02, 0.2, 0.36, 0.61, 0.83][n]);
      if (tracking !== job.id) dispatch('track', job.id);
      S.paused = false;
      break;
    }
    case 'basement':
      cameraB1();
      break;
    case 'b1List':
      cameraB1();
      openPage('b1List');
      break;
    case 'person':
      if (!staff[n]) break;
      if (staff[n].hall !== undefined) factoryState().roof = false;
      tracking = 0;
      watching = n;
      focusZone = -1;
      view = 'person';
      zoom = 10.4;
      panX = panY = 0;
      goalYaw = 0.38;
      goalTilt = 0.36;
      openPage(a, n);
      break;
    case 'garageView':
      closePage(false);
      setCamera('iso');
      break;
    case 'testArea':
      dispatch('yard', '0');
      return;
    case 'yard':
      yardView(n);
      openPage('yard', n);
      break;
    case 'showBike':
      previewBike(n);
      openPage('showBike', n);
      break;
    case 'switchBike': {
      let m = (Number(value) + n + bodyStyles.length) % bodyStyles.length;
      previewBike(m);
      openPage('showBike', m, false);
      break;
    }
    case 'spinBike':
      spinBike = !spinBike;
      drawPanel(true);
      break;
    case 'seeYard':
      closePage(false);
      yardView(n);
      break;
    case 'runTrack':
    case 'rateTrack':
    case 'resetTrack': {
      const circuit = S.circuit ?? (S.circuit = { distance: 0, play: true, rate: 1 });
      if (a === 'runTrack') circuit.play = !circuit.play;
      if (a === 'rateTrack') circuit.rate = circuit.rate === 1 ? 1.5 : circuit.rate === 1.5 ? 0.5 : 1;
      if (a === 'resetTrack') circuit.distance = 0;
      if (S.paused) toast('Mô phỏng đang tạm dừng. Bấm Tiếp tục để chạy.');
      drawPanel(true);
      break;
    }
    case 'enterBike': {
      const added = order('check', BK_N[n] || bodyStyles[n].label);
      if (added) {
        closePage(false);
        dispatch('track', added.id);
      }
      break;
    }
    case 'mill':
      millCamera();
      openPage('mill');
      break;
    case 'millZoom':
      closePage(false);
      millCamera();
      break;
    case 'energy':
      energyView();
      openPage(a);
      break;
    case 'solar':
      production().noSolar = !production().noSolar;
      break;
    case 'wind':
      production().noWind = !production().noWind;
      break;
    case 'plan':
      previewOrder();
      openPage('plan');
      break;
    case 'trialList':
      yardView(2);
      openPage('trialList');
      break;
    case 'followTrial': {
      const b = production().finished.find((b) => b.id === n);
      if (!b) break;
      if (b.ticket) return dispatch(jobOf(b.ticket)?.done ? 'job' : 'track', b.ticket);
      closePage(false);
      watchBuild(n);
      $('#dock').classList.remove('expanded', 'tiny');
      break;
    }
    case 'roadDemo':
      if (liveGarage) toggleDemo();
      else Drive.showcase();
      return;
    case 'dispatchLog':
      yardView(2);
      openPage(a);
      break;
    case 'paintLine':
      production().color = n;
      previewOrder();
      drawPanel(true);
      break;
    case 'lineToggle':
      production().run = !production().run;
      break;
    case 'feedLine':
      production().automatic = !production().automatic;
      break;
    case 'manualLine':
      production().manual = !production().manual;
      break;
    case 'approveLine':
      if (blockedQC()) {
        production().slots[3].passed = true;
        event(11, serialOf(production().slots[3]) + ' đạt kiểm định');
      }
      break;
    case 'maintain':
      production().closed[n] = !production().closed[n];
      break;
    case 'watchBuild':
      watchBuild(n);
      openPage('watchBuild', n);
      break;
    case 'cellZoom':
      closePage(false);
      millCamera(n, true);
      break;
    case 'makeLine': {
      const id = queueProduction(n);
      if (!id) {
        toast('Hàng chờ tối đa 12 xe');
        break;
      }
      watchBuild(id);
      openPage('watchBuild', id);
      toast('Đã xếp ' + n + ' xe · Theo dõi ' + serialOf({ id }));
      break;
    }
    case 'lineCSV': {
      const rows = production().finished.map((b) => [
        serialOf(b),
        BK_N[b.model],
        enamels[b.color][0],
        b.custom ? 'Đặt lô' : 'Tự động',
        b.passed ? 'Duyệt tay' : 'Tự động',
        b.time || '',
        b.road ? testCrew[b.road.pilot] : '',
        b.road ? roadText(b) : '',
        b.road?.laps || 0,
        b.road?.laps ? b.road.lapTime.toFixed(1) : '',
        b.road?.laps ? Math.round(b.road.top * 3.6) : '',
        b.ticket || '',
      ]);
      saveTable(
        [
          [
            'Mã xe',
            'Mẫu xe',
            'Màu sơn',
            'Nguồn',
            'Kiểm định',
            'Giờ giao',
            'Lái thử viên',
            'Trạng thái',
            'Số vòng',
            'Thời gian vòng (s)',
            'Tốc độ đỉnh (km/h)',
            'Phiếu kiểm tra',
          ],
          ...rows,
        ],
        'REVORA-Xuat-xuong.csv',
      );
      break;
    }
    case 'showDelivery':
      yardView(2);
      target.set(60.6, 1.1, 73);
      zoom = 6;
      openPage('watchBuild', n);
      break;
    case 'takeProduct': {
      const b = production().finished.find((b) => b.id === n);
      if (!b || b.ticket) break;
      if (b.road || receiveProduct(b)) return dispatch('followTrial', b.id);
      toast('Bệ đang bận. Hãy chọn lại khi trống.');
      break;
    }
    case 'industry':
      setCamera('iso');
      openPage('industry');
      break;
    case 'hall':
    case 'showHall':
      factoryState().roof = false;
      if (n >= 3) millCamera(n - 3);
      else factoryCam(n);
      if (a === 'showHall') closePage(false);
      else openPage('hall', n);
      break;
    case 'roof':
      if (view === 'product') millCamera();
      if (watching >= 0 && staff[watching].hall !== undefined) setCamera('iso');
      factoryState().roof = !factoryState().roof;
      break;
    case 'machinePlay':
    case 'machineAuto':
    case 'machineOnce': {
      let r = factoryState().lines[n];
      if (a === 'machinePlay') r.play = !r.play;
      if (a === 'machineAuto') {
        r.auto = !r.auto;
        if (r.auto) r.play = true;
      }
      if (a === 'machineOnce') {
        r.p = 0;
        r.auto = false;
        r.play = true;
      }
      factoryState().roof = false;
      if (machineStop(n) && r.play) toast('Mô phỏng hoặc phòng đang dừng.');
      break;
    }
    case 'object': {
      let [unit, name] = v.split('|');
      if (liftZones.includes(+unit) && equipmentNames[unit][0] === name) {
        goZone(+unit);
        zoom = 5.72;
        goalTilt = 0.46;
      }
      openPage(a, v);
      break;
    }
    case 'showLift':
      closePage(false);
      goZone(n);
      zoom = 6.79;
      goalTilt = 0.44;
      break;
    case 'liftAuto':
    case 'liftUp':
    case 'liftDown': {
      const onBay = dockOwner(n);
      if (
        a !== 'liftAuto' &&
        onBay &&
        (onBay.flow.bay !== n || ['push', 'grip', 'fetch'].includes(onBay.flow.stage) || where(onBay) !== n)
      ) {
        toast('Bệ đang dành cho xe vào hoặc ra. Chờ xe cố định trên bệ.');
        break;
      }
      if (a !== 'liftAuto' && (offlineBay(n) || S.units[n].paused || S.paused)) {
        toast('Mở lại mô phỏng, phòng và thiết bị trước khi điều khiển.');
        break;
      }
      let s = liftState(n);
      s.mode = a === 'liftAuto' ? 'auto' : a === 'liftUp' ? 'up' : 'down';
      event(n, equipmentNames[n][0] + ' · ' + { up: 'Nâng', down: 'Hạ', auto: 'Trở về tự động' }[s.mode]);
      break;
    }
    case 'left':
    case 'right': {
      let l = a === 'left';
      if (panel && a === 'right') closePage();
      if (compact) {
        closePage();
        body.classList.add(l ? 'leanR' : 'leanL');
      }
      body.classList.toggle(l ? 'leanL' : 'leanR');
      break;
    }
    case 'focus': {
      let hide = !isFocus();
      closePage();
      body.classList.toggle('leanL', hide);
      body.classList.toggle('leanR', hide || compact);
      break;
    }
    case 'watch': {
      closePage(false);
      setCamera('iso');
      watching = n;
      if (staff[n].hall !== undefined) factoryState().roof = false;
      view = 'person';
      zoom = 11;
      goalTilt = staff[n].hall !== undefined ? 0.915 : 0.51;
      goalYaw = 0.36;
      $('#dock').classList.remove('expanded', 'tiny');
      break;
    }
    case 'track': {
      watching = -1;
      if (tracking === n || !n) {
        setCamera('iso');
        break;
      }
      if (!j || j.done) {
        toast('Xe đã được bàn giao');
        break;
      }
      closePage(false);
      $('#dock').classList.remove('expanded', 'tiny');
      tracking = j.id;
      view = 'track';
      focusZone = -1;
      goalYaw = 0.42;
      goalTilt = 0.77;
      panX = panY = 0;
      zoom = 6.38;
      goalTilt = 0.69;
      goalYaw = 0.57;
      break;
    }
    case 'fit':
    case 'view':
      closePage(false);
      setCamera(a === 'fit' ? 'campus' : v);
      break;
    case 'plus':
    case 'minus':
      zoomBy(a === 'plus' ? 1.23 : 1 / 1.23);
      break;
    case 'full':
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen?.()
      )?.catch(() => toast('Trình duyệt chặn toàn màn hình. Hãy nhấn F11.'));
      break;
    case 'maintenance': {
      let [id, name] = v.split('|');
      S.equipment[v] = !S.equipment[v];
      event(+id, name + (S.equipment[v] ? ' đang bảo trì' : ' đã sẵn sàng'));
      drawPanel();
      break;
    }
    case 'locate':
      closePage(false);
      goZone(n);
      break;
    case 'zone':
    case 'agent':
      goZone(n);
      if (a === 'agent') {
        selectedAgent = n;
        $('#agent').value = n;
      }
      openPage(a, n);
      break;
    case 'target':
      selectedAgent = n;
      $('#agent').value = n;
      $('#dock').classList.remove('tiny');
      closePage(false);
      $('#cmd').focus();
      break;
    case 'close':
      closePage();
      break;
    case 'escape':
      if (panel) closePage();
      else if (liveGarage) {
        toggleDemo();
        return;
      } else {
        if (compact) body.classList.add('leanL', 'leanR');
        setCamera('iso');
      }
      break;
    case 'back': {
      let [k, w] = previous.pop();
      if (['zone', 'agent'].includes(k)) goZone(+w);
      if (k === 'hall') {
        factoryState().roof = false;
        if (+w >= 3) millCamera(+w - 3);
        else factoryCam(+w);
      }
      if (k === 'showBike') previewBike(+w);
      if (k === 'yard') yardView(+w);
      if (k === 'industry') setCamera('iso');
      if (k === 'mill') millCamera();
      if (k === 'plan') previewOrder();
      if (k === 'dispatchLog' || k === 'trialList') yardView(2);
      if (k === 'energy') energyView();
      if (k === 'watchBuild') watchBuild(+w);
      openPage(k, w, false);
      break;
    }
    case 'refresh':
      drawPanel();
      break;
    case 'expand':
      if (tracking || watching >= 0) setCamera('iso');
      $('#dock').classList.remove('tiny');
      $('#dock').classList.toggle('expanded');
      break;
    case 'tiny':
      $('#dock').classList.toggle('tiny');
      break;
    case 'graphics':
      changeQuality(v);
      break;
    case 'labels':
      S.labels = !S.labels;
      break;
    case 'staffTab':
      crewList = !!n;
      $('#agents').scrollTop = 0;
      break;
    case 'roomTab':
      plantList = !!n;
      $('#rooms').scrollTop = 0;
      break;
    case 'surroundings':
      S.simple = !S.simple;
      break;
    case 'night':
      S.night = !S.night;
      event(1, S.night ? 'Chuyển sang ca đêm' : 'Chuyển sang ca ngày');
      break;
    case 'speed':
      S.speed = speedList[(speedList.indexOf(S.speed) + 1) % speedList.length];
      toast('Tốc độ ×' + S.speed);
      break;
    case 'auto':
      S.auto = !S.auto;
      S.next = S.sim + 12;
      event(1, S.auto ? 'Tự động nhận xe' : 'Tắt tự động nhận xe');
      break;
    case 'pause':
      S.paused = !S.paused;
      event(1, S.paused ? 'Đã tạm dừng mô phỏng' : 'Tiếp tục mô phỏng');
      break;
    case 'showcase':
      toggleDemo();
      return;
    case 'demoRide': {
      const x = order('full', 'Yamaha R3');
      if (x) dispatch('track', x.id);
      break;
    }
    case 'run': {
      let x = order($('#service').value || choose(services));
      if (x) {
        toast('Đã tạo phiếu #' + x.id + ' · ' + JT[x.k][0]);
        dispatch('track', x.id);
      }
      break;
    }
    case 'create': {
      let x = order($('#serviceNew').value, $('#bike').value, $('#plate').value, $('#customer').value);
      if (x) openPage('job', x.id);
      break;
    }
    case 'example':
      $('#cmd').value = v;
      $('#dock').classList.remove('tiny');
      closePage();
      $('#cmd').focus();
      break;
    case 'send':
      sendCommand();
      break;
    case 'rush':
    case 'launch': {
      if (S.units[0].paused) {
        toast('Hãy mở lại quầy tiếp nhận');
        break;
      }
      let count = Math.min(3, 12 - active().length);
      if (!count) {
        toast('Hàng đợi đã đầy');
        break;
      }
      if (a === 'launch') addCost('Marketing', 300000);
      for (let b = 0; b < count; b++) order();
      event(4, (a === 'rush' ? 'Giờ cao điểm' : 'Chiến dịch') + ' · ' + count + ' xe mới');
      openPage('queue');
      break;
    }
    case 'promo':
      S.promo = !S.promo;
      event(4, S.promo ? 'Giảm 10% cho phiếu mới' : 'Đã kết thúc ưu đãi');
      if (panel === 'campaign') drawPanel();
      break;
    case 'smart':
      S.smart = !S.smart;
      event(9, S.smart ? 'Tự nhập 15 khi tồn kho ≤ 5' : 'Tắt tự nhập kho');
      if (panel === 'stock') drawPanel();
      break;
    case 'qcMode':
      S.qcManual = !S.qcManual;

      event(11, S.qcManual ? 'QC cần duyệt tay' : 'QC tự động');
      break;
    case 'pass':
    case 'redo':
      qc(j, a === 'pass');
      break;
    case 'priority':
    case 'hold': {
      let prop = a === 'hold' ? 'held' : 'priority';
      if (!j || j.done) break;
      j[prop] = !j[prop];
      event(
        where(j),
        j.plate +
          ' · ' +
          (a === 'hold' ? (j.held ? 'Tạm giữ' : 'Tiếp tục') : j.priority ? 'Ưu tiên' : 'Bỏ ưu tiên'),
        j.id,
      );
      break;
    }
    case 'assign':
      if (!j || j.done) break;
      j.preferred = +value;
      event(staff[+value].z, 'Ưu tiên phân công ' + staff[+value].name, j.id);
      toast('Đã lưu chỉ định');
      break;
    case 'stopUnit':
      u.paused = !u.paused;
      if (n === 1 && u.paused) S.meeting = 0;
      event(n, u.paused ? 'Tạm dừng xử lý phiếu' : 'Tiếp tục xử lý phiếu');
      break;
    case 'ot':
      u.ot = !u.ot;
      event(n, u.ot ? 'Bật tăng ca · Tốc độ xử lý ×1,4' : 'Kết thúc tăng ca');
      toast(z.name + ' · ' + (u.ot ? 'Tăng ca' : 'Ca thường'));
      break;
    case 'break':
      if (S.meeting && [3, 6, 12, 18].includes(n)) toast('Nhân viên đang họp.');
      else if (Handover.get(n)) toast('Nhân viên đang bàn giao công việc.');
      else if (owner(n)) toast('Nhân viên đang phụ trách xe. Hãy chờ xong bước này.');
      else if (!r.off && roomTeam(roomOf(staff[n])).filter((u) => !S.people[u.id].off).length === 1)
        toast('Cần ít nhất một người trực.');
      else {
        r.off = !r.off;
        event(staff[n].z, staff[n].name + (r.off ? ' nghỉ giải lao' : ' trở lại làm việc'));
      }
      break;
    case 'train':
      if (r.skill >= 5) return toast('Đã đạt cấp tối đa');
      confirmDo('Đào tạo nhân sự', staff[n].name + ' · Chi 200.000 ₫ mô phỏng, tăng 10% năng suất.', () => {
        r.skill++;
        addCost('Đào tạo ' + staff[n].name, 200000);
        event(6, 'Đã đào tạo ' + staff[n].name);
        drawPanel(true);
      });
      break;
    case 'meet':
      if (
        !S.meeting &&
        [3, 6, 12, 18].some((i) => Handover.get(i) || owner(i) || S.people[i].off || S.units[staff[i].z].paused)
      ) {
        toast('Mời các trưởng phòng trở lại ca trực trước khi họp.');
        break;
      }
      S.meeting = S.meeting ? 0 : 45;
      if (S.meeting) S.meetCount++;
      event(1, S.meeting ? 'Mời các trưởng phòng họp tại KV 02' : 'Kết thúc cuộc họp');
      break;
    case 'buy':
      restock(parts[n], $('#qty' + n).value);
      drawPanel(true);
      break;
    case 'refill':
      if (!low().length) toast('Tồn kho đang ổn định');
      low().forEach((p) => restock(p, 15));
      drawPanel(true);
      break;
    case 'tax': {
      let due = summary().due;
      if (due)
        confirmDo('Nộp thuế mô phỏng', 'Ghi nhận khoản ' + cash(due) + ' trong sổ mô phỏng?', () => {
          addCost('Nộp thuế', due, 'tax');
          event(5, 'Đã nộp ' + cash(due));
        });
      else toast('Không còn thuế phải nộp');
      break;
    }
    case 'warranty':
      if (j?.warranty) openPage('job', j.warranty);
      else if (j?.done) {
        let x = order(j.k, j.bike, j.plate, j.customer, -1, true);
        if (x) {
          j.warranty = x.id;
          openPage('job', x.id);
        }
      }
      break;
    case 'copyBill':
      copyText(['REVORA MOTO · Phiếu #' + j.id, j.plate, j.bike, JT[j.k][0], cash(j.total), j.date].join('\n'));
      break;
    case 'export':
      exportCSV();
      break;
    case 'saveConfig':
      S.zalo = $('#to').value.trim();
      toast('Đã lưu cấu hình');
      break;
    case 'copy':
      copyText($('#message').value);
      break;
    case 'openZalo':
      window.open('https://chat.zalo.me/', '_blank', 'noopener,noreferrer');
      break;
    case 'reset':
      confirmDo('Đặt lại gara?', 'Xóa phiếu, kho, giao dịch và nhật ký mô phỏng. Giữ ghi chú Zalo.', () => {
        let to = S.zalo;
        S = fresh();
        preserveOldSession = false;
        storageOK = true;
        S.zalo = to;
        reportMonth = month();
        closePage();
        setCamera('iso');
        event(1, 'Đã bắt đầu phiên mới');
        order('full', 'Yamaha R3');
        save();
      });
      break;
    default:
      openPage(a, v);
  }
  mark();
  render(true);
}
// Chạy thử độc lập. Không ghi đè dữ liệu phiên kể cả khi đóng tab giữa lượt.
function toggleDemo(finished = false, trial = false, trialModel = 0) {
  closePage(false);
  setCamera('iso');
  const leaving = !!liveGarage;
  if (leaving) {
    S = liveGarage;
    liveGarage = null;
  } else {
    save();
    Handover.suspend();
    liveGarage = S;
    S = fresh();
    S.auto = false;
    S.night = liveGarage.night;
    S.simple = liveGarage.simple;
    S.speed = 1;
  }
  for (let [, o] of vehicles) removeVehicle(o);
  vehicles.clear();
  team.forEach((a, i) => {
    const [x, z] = station(i, 0);
    a.o.position.set(x, 0.06, z);
    a.yaw = a.o.rotation.y = 0.36;
    a.route = [];
    a.task = '';
    a.walk = 0;
    a.work = 0;
    if (a.special) a.special.root.visible = false;
    a.phase = 0;
    a.guide = 0;
    for (let { arm } of a.limbs) arm.visible = true;
    const worker = owner(i)?.flow?.worker;
    if (worker) a.o.position.set(worker.x, 0.066, worker.z);
  });
  if (leaving) Handover.resume();
  if (!leaving && trial) {
    S.roadDemo = true;
    const a = production();
    a.automatic = false;
    a.p = 0.69;
    a.slots = [null, null, null, null, { id: 1, model: trialModel, color: 0, custom: true }];
    a.next = 2;
    watchBuild(1);
    $('#dock').classList.remove('expanded', 'tiny');
    toast('Lái thử ' + BK_N[trialModel] + ' · X đổi tốc độ · Y trở lại phiên đang làm');
  } else if (!leaving) {
    production().run = false;
    const j = order('full', 'Yamaha R3', 'R3-DEMO', 'Khách xem thử');
    dispatch('track', j.id);
    toast('Demo R3 · X đổi tốc độ · D trở lại gara');
  } else toast((finished ? 'Đã giao xe. ' : '') + 'Đã trở lại phiên gara của bạn.');
  mark();
  render(true);
}
