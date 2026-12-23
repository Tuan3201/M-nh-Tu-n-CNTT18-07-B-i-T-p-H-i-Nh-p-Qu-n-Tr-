// Bảng điều hành gắn với một hồ sơ từ lúc đặt lịch tới bảo hành.
const Desk16 = (() => {
  const app = $('#rv16'),
    H = Hub16,
    Twin = Twin16,
    D = District16,
    u = Access.user,
    boss = ['admin', 'manager'].includes(u.role),
    customer = u.role === 'customer',
    viewer = u.role === 'viewer',
    can = (...ids) => boss || (u.role === 'staff' && ids.includes(u.dept)),
    demo = !!window.REVORA_PREVIEW;
  let db,
    page = 'list',
    current = 0,
    tab = 'stock',
    who = 24,
    zone = 0,
    product = 1,
    spot = 0,
    sending = false,
    reading = false,
    msgTimer,
    playTimer,
    seq = 0,
    focusId = 0,
    replayAt = -1,
    movePending = null,
    online = '',
    draft = {},
    selectedKind = '',
    failed = false,
    query = '';
  const find = (s) => app.querySelector(s),
    money = (n) => Number(n || 0).toLocaleString('vi-VN') + ' ₫',
    date = (t) => new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }),
    ico = (k) => icon(ICONS[k] ? k : 'ChevronRight'),
    btn = (act, t, v = '', cls = '', k = '') =>
      '<button type="button" class="' +
      cls +
      '" data-r="' +
      act +
      '" data-i="' +
      E(v) +
      '">' +
      (k ? ico(k) : '') +
      E(t) +
      '</button>',
    text = (t, cl = '') => '<p class="' + cl + '">' + E(t) + '</p>',
    head = (a, b = '') => '<div class="rh"><h3>' + E(a) + '</h3>' + b + '</div>',
    box16 = (s) => '<div class="rc">' + s + '</div>',
    input = (n, l, v = '', type = 'text', attr = 'required') =>
      '<label>' +
      E(l) +
      '<input type="' +
      type +
      '" name="' +
      n +
      '" value="' +
      E(v) +
      '" ' +
      attr +
      '></label>',
    select = (n, l, arr, v) =>
      '<label>' +
      E(l) +
      '<select name="' +
      n +
      '">' +
      arr.map(([i, t]) => opt(i, t, String(i) === String(v))).join('') +
      '</select></label>',
    form = (act, body, t, cl = '') =>
      '<form data-f="' +
      act +
      '" class="' +
      cl +
      '">' +
      body +
      '<button type="submit" class="go">' +
      E(t) +
      '</button></form>',
    optNames = (arr) => arr.map((t, i) => [i, t]),
    pointList = H.points.map(([n], i) => [i, i ? n : 'Không · Tại gara']),
    techLabel = (i) => db.people[i]?.name || staff[i].name,
    techOptions = () =>
      [24, 25, 26].map((i) => [
        i,
        techLabel(i) +
          (db.people[i].off
            ? ' · Nghỉ'
            : db.cases.some((c) => c.state === 'repair' && c.tech === i)
              ? ' · Bận'
              : ' · ' + staff[i].role),
      ]),
    caseOf = () => db?.cases.find((c) => c.id === current),
    openList = () => db.cases.filter(H.open),
    placeName = (i) => H.points[i]?.[0] || 'Gara',
    timeLocal = (d) =>
      new Date(d - Date.prototype.getTimezoneOffset.call(new Date()) * 60000).toISOString().slice(0, 16),
    pinInput = () =>
      input(
        'pin',
        'Mã nhận xe của khách',
        '',
        'text',
        'required maxlength="18" placeholder="Quét mã hoặc nhập 10 ký tự"',
      ),
    roleLabel = Access.roles[u.role] || u.name,
    row = (act, id, a, b, tag = '') =>
      '<button type="button" class="rr" data-r="' +
      act +
      '" data-i="' +
      E(id) +
      '"><span><b>' +
      E(a) +
      '</b><small>' +
      E(b) +
      '</small></span>' +
      (tag ? '<em>' + E(tag) + '</em>' : '') +
      ico('ChevronRight') +
      '</button>',
    tag = (t) => '<span class="rt">' + E(t) + '</span>',
    mainCase = (c) =>
      row(
        'case',
        c.id,
        c.bike + ' · ' + c.plate,
        'RV' + c.id + '  /  ' + (c.customer || 'Quan sát') + ' · ' + date(c.when || c.since),
        c.state === 'done' && c.total && !c.invoice ? 'Chờ thu ' + money(c.total) : H.states[c.state][0],
      ),
    canBook = () => customer || can(0, 3);
  function message(s) {
    const m = find('#rvMsg');
    if (!m) return;
    m.hidden = false;
    m.textContent = s;
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => (m.hidden = true), 4900);
  }
  function shell() {
    app.innerHTML =
      '<div class="rTop"><div class="rBrand"><b>R</b><span>REVORA <i>MOTO</i><small>' +
      (customer ? 'CUSTOMER' : 'DIGITAL TWIN') +
      '  /  V26</small></span></div><div class="rOnline" id="rvOnline"></div><div class="rActions">' +
      (!customer ? btn('legacy', 'Gara tự do', '', 'muted', 'Map') : '') +
      (!customer && !viewer ? btn('planner24', 'Dự án', '', 'projects24', 'CalendarDays') : '') +
      (!customer && !viewer ? btn('ai23', 'Công việc AI', '', 'ai23', 'Sparkles') : '') +
      (!customer && !viewer
        ? btn('team20', boss ? 'Quản trị' : 'Công việc', '', 'gold', 'ShieldCheck')
        : '') +
      (demo
        ? btn('switch', 'Đổi vai', '', '', 'UsersRound')
        : btn('account', u.name, '', '', 'UserRound')) +
      (!demo ? btn('logout', 'Thoát', '', '', 'Power') : '') +
      '</div></div>' +
      '<div id="rvPanel"><div id="modules17"></div>' +
      '<div class="duelEntry19">' +
      btn('duel19', 'Đua 402 m · So xe và chuyển kho', '', '', 'Gauge') +
      '</div>' +
      '<div class="quick183">' +
      btn('litres', 'Chạy thử 1000cc · 8 xe', '', 'litre181', 'Gauge') +
      btn('vault', 'Kho xe độ', '', 'vaultBtn183', 'Bike') +
      '</div>' +
      '<div class="rTabs"></div><div id="rvBody"></div></div>' +
      '<div id="arrows24" hidden><svg width="100%" height="100%"></svg></div><div id="livePanel21" hidden></div>' +
      '<div class="rLens">' +
      (!customer && !viewer ? btn('jobs21', 'Việc 3D', '', 'jobs21') : '') +
      btn('collapse', 'Bảng điều hành', '', '', 'PanelsTopLeft') +
      btn('all', 'Toàn cảnh', '', '', 'Map') +
      btn('zoom', '−', 0.8) +
      btn('zoom', '+', 1.25) +
      btn('rotate', 'Xoay', '', '', 'RotateCw') +
      btn('label', 'Nhãn', '', '', 'Eye') +
      '</div>' +
      '<div class="rStatus" id="rvStatus"></div><div id="rvDrive" hidden></div><div id="rvMsg" role="status" hidden></div>';
  }
  async function pull(force = false) {
    if (!Twin.exists() || (!force && (reading || sending || document.hidden || Center.active()))) return;
    const id = ++seq;
    reading = true;
    try {
      const v = await api('hub');
      if (id !== seq || !Twin.exists()) return;
      const key = JSON.stringify(v.people.map((p) => [p.name, p.online]));
      const changed = !db || db.rev !== v.rev || db.ledgerRev !== v.ledgerRev || online !== key;
      const stageChanged =
        page === 'case' && caseOf()?.state !== v.cases.find((q) => q.id === current)?.state;
      online = key;
      db = v;
      Twin.sync(db);
      if (typeof Control17 !== 'undefined') Control17.sync(db);
      find('#rvOnline').textContent = (demo ? 'Demo cục bộ' : 'Đã kết nối') + '   ·   ' + roleLabel;
      failed = false;
      if (
        force ||
        stageChanged ||
        (changed &&
          !document.activeElement?.matches('input,select,textarea') &&
          !find('form.changed') &&
          !Twin.playing)
      )
        render();
      if (changed) indicators();
    } catch (err) {
      failed = true;
      find('#rvOnline').textContent = 'Mất kết nối · Đang thử lại';
      message(err.message);
    } finally {
      if (id === seq) reading = false;
    }
  }
  async function commit(b) {
    if (!db || Twin.playing) return;
    if (sending) return message('Đang đồng bộ. Vui lòng thử lại sau ít giây.');
    sending = true;
    seq++;
    reading = false;
    try {
      const out = await api('hub', { rev: db.rev, ledgerRev: db.ledgerRev, ...b });
      if (b.action === 'move') {
        db.rev = out.rev;
        const c = caseOf();
        if (c) c.pos = { x: b.x, z: b.z, a: b.a };
        return;
      }
      if (out.id) {
        current = out.id;
        page = 'case';
        draft = {};
        selectedKind = '';
      }
      if (b.action === 'vehicle' || b.action === 'removeVehicle') page = 'garage';
      await pull(true);
      if (out.id) Twin.focus(out.id);
      else if (b.action === 'weather') {
        if (!Twin.town && page === 'city') Twin.city(null, true);
      } else if (['buy', 'stock', 'supplier'].includes(b.action)) Twin.shelf(+b.pid || product);
      else if (b.action === 'shift' || b.action === 'leave' || b.action === 'payroll')
        Twin.person(+b.person);
      else Twin.zone(out.zone);
      message(out.title);
      render();
      return out;
    } catch (err) {
      if (b.action === 'move') {
        D.reset();
        movePending = null;
      }

      message(err.message);
      if (typeof Control17 !== 'undefined') Control17.error(err.message);
      if (err.message.includes('thay đổi') || err.message.includes('vừa cập nhật') || b.action === 'move')
        await pull(true);
    } finally {
      sending = false;
      if (movePending) {
        const next = movePending;
        movePending = null;
        if (page === 'case' && current === next.id) commit(next);
      }
    }
  }
  function move(p) {
    if (!can(3) || Twin.playing || page !== 'case') return;
    const b = { action: 'move', id: current, x: p.x, z: p.z, a: p.a };
    if (sending) movePending = b;
    else commit(b);
  }
  const vehicleOptions = () => db.vehicles.map((v) => [v.id, v.bike + ' · ' + v.plate]);
  const vehicleFields = () =>
    select(
      'bike',
      'Mẫu xe',
      BK_N.map((n) => [n, n]),
      draft.bike || 'Yamaha R3',
    ) +
    input(
      'plate',
      'Biển số',
      draft.plate || '',
      'text',
      'required placeholder="29A1-123.45" maxlength="20"',
    );
  function home() {
    const list = openList();
    return (
      '<div class="rHero"><small>REVORA   /   ' +
      (customer ? 'XE CỦA TÔI' : 'ĐIỀU HÀNH TRỰC TIẾP') +
      '</small><h2>' +
      (customer ? 'Dịch vụ của bạn' : 'Tổng quan gara') +
      '</h2><div class="rNums">' +
      [
        [list.length, 'Đang mở'],
        [list.filter((x) => H.traffic.includes(x.state) || x.state === 'rescue').length, 'Cứu hộ & giao'],
        [list.filter((x) => x.state === 'ready').length, 'Kho B1'],
      ]
        .map(([n, t]) => '<span><b>' + pad(n) + '</b>' + t + '</span>')
        .join('') +
      '</div></div>' +
      (canBook()
        ? '<div class="rPair">' +
          btn('book', 'Đặt lịch', 0, 'go', 'Plus') +
          btn('book', 'Gọi cứu hộ', 1, 'orange', 'Map') +
          '</div>'
        : '') +
      (boss ? btn('wallet', 'Tổng quỹ · ' + money(db.fund26), '', 'muted', 'Wallet') : '') +
      (canBook() && !db.cases.length ? btn('r3', 'Điền thử hồ sơ Yamaha R3', '', '', 'Bike') : '') +
      head('Hồ sơ dịch vụ', btn('refresh', 'Làm mới')) +
      input('search', '', query, 'search', 'placeholder="Tìm biển số, mẫu hoặc mã phiếu…"') +
      '<div id="rvRows">' +
      rows() +
      '</div>' +
      (customer
        ? ''
        : head('Phòng ban 3D') +
          '<div class="rRooms">' +
          zones.map((z) => btn('zone', z.short, z.id, '', z.icon)).join('') +
          '</div>') +
      text(
        'Chọn trực tiếp xe, nhân viên hoặc tên phòng trên bản đồ. Kéo để xoay, cuộn để thu phóng.',
        'soft',
      )
    );
  }
  function rows() {
    const list = db.cases.filter((c) =>
      ('RV' + c.id + ' ' + c.bike + ' ' + c.plate).toLowerCase().includes(query.toLowerCase()),
    );
    return (
      list.map(mainCase).join('') ||
      box16(
        text(
          db.cases.length
            ? 'Không tìm thấy hồ sơ.'
            : canBook()
              ? 'Chưa có xe. Hãy đặt lịch hoặc gọi cứu hộ để bắt đầu.'
              : 'Chưa có hồ sơ. Chọn một phòng để xem nhân sự.',
        ),
      )
    );
  }
  function garage() {
    return (
      head('Xe đã lưu') +
      db.vehicles
        .map((v) =>
          box16(
            head(v.bike, tag(v.plate)) +
              '<div class="rPair">' +
              btn('vbook', 'Đặt dịch vụ', v.id, 'go') +
              (customer || (boss && v.client === u.id) ? btn('remove', 'Gỡ xe', v.id) : '') +
              '</div>' +
              db.cases
                .filter((c) => c.vid === v.id)
                .map(mainCase)
                .join(''),
          ),
        )
        .join('') +
      (customer || can(0) ? head('Thêm xe') + box16(form('vehicle', vehicleFields(), 'Lưu xe')) : '')
    );
  }
  function booking() {
    const v = draft.vid;
    return (
      head(spot ? 'Yêu cầu cứu hộ' : 'Lịch dịch vụ', btn('list', 'Quay lại')) +
      box16(
        form(
          'book',
          (db.vehicles.length
            ? select('vid', 'Chọn xe', [[0, '+ Nhập xe mới'], ...vehicleOptions()], v || 0)
            : '') +
            '<div id="newBike">' +
            (!+v ? vehicleFields() : '') +
            '</div>' +
            (!customer && !+v ? input('customer', 'Tên khách hàng', draft.customer || u.name) : '') +
            input('odo', 'Số km hiện tại (ODO)', draft.odo || '', 'number', 'min="0" max="9999999"') +
            select('place', 'Điểm cứu hộ · bấm vị trí trên bản đồ', pointList, spot) +
            input(
              'when',
              'Giờ hẹn tại gara',
              draft.when || timeLocal(Date.now() + 3600000),
              'datetime-local',
              spot ? 'disabled' : '',
            ) +
            '<label>Triệu chứng<textarea name="problem" required maxlength="280" placeholder="Ví dụ: R3 hụt ga, khó khởi động…">' +
            E(draft.problem || '') +
            '</textarea></label><div id="aiHint">' +
            tips(draft.problem) +
            '</div>',
          spot ? 'Gửi yêu cầu cứu hộ' : 'Đặt lịch & tạo hồ sơ',
        ),
      ) +
      text('Bản mô phỏng phục vụ đồ án. Không gọi dịch vụ bên ngoài.', 'soft')
    );
  }
  function tips(problem) {
    if (!problem?.trim()) return text('Nhập triệu chứng để xem gợi ý từ mô hình phân loại cục bộ.', 'soft');
    return (
      '<div class="rAI"><b>REVORA AI · Gợi ý kiểm tra</b>' +
      H.advise(problem, db.products, db.cases, db.people)
        .map((o) => {
          const p = db.products.find((p) => p.id === o.part);
          return (
            '<div><strong>' +
            E(o.name) +
            '</strong>' +
            text(o.check) +
            text(
              (p ? p.name + ' · ' : '') +
                money(o.estimate) +
                (p?.qty.length ? ' · Còn ' + p.qty.reduce((a, b) => a + b, 0) : '') +
                ' · ' +
                (o.tech == null ? 'Chờ thợ' : techLabel(o.tech)),
              'soft',
            ) +
            '</div>'
          );
        })
        .join('') +
      text('Ước tính từ ví dụ huấn luyện, cần kỹ thuật viên xác nhận.', 'soft') +
      '</div>'
    );
  }
  function products() {
    return db.products.map((p) => [p.id, p.name + ' · ' + money(p.price)]);
  }
  const payment26 = (c, delivery = false) =>
    c.invoice
      ? text('Đã thanh toán · Không thu lại.')
      : select(
          'method',
          'Xác nhận thực thu · ' + money(c.total),
          [
            ...(delivery ? [['due', 'Giao trước · Chưa thu']] : [['', 'Chọn phương thức đã nhận']]),
            ['cash', 'Đã nhận tiền mặt'],
            ['bank', 'Đã nhận chuyển khoản'],
            ['card', 'Đã nhận qua thẻ'],
          ],
          delivery ? 'due' : '',
        );
  function task(c) {
    const s = c.state,
      isOwner = customer || (boss && (c.walkin || c.client === u.id)),
      approve = can(H.dep(s)),
      act = (a, t) => btn('do', t, a, 'go');
    if (viewer) return '';
    if (s === 'done')
      return (
        (!c.invoice && can(5) ? form('collect26', payment26(c), 'Xác nhận thu ' + money(c.total)) : '') +
        (c.warranty ? text('Bảo hành mô phỏng đến ' + date(c.warranty)) : '') +
        (c.stars
          ? text(c.stars + ' / 5  ·  ' + c.comment)
          : isOwner
            ? form(
                'review',
                select(
                  'stars',
                  'Đánh giá',
                  [5, 4, 3, 2, 1].map((n) => [n, n + ' sao']),
                  5,
                ) + input('comment', 'Nhận xét', '', 'text', 'maxlength="200"'),
                'Gửi đánh giá',
              )
            : '')
      );
    if (s === 'cancel') return '';
    if (s === 'consent')
      return isOwner
        ? '<div class="rPair">' + act('approve', 'Đồng ý giá') + btn('do', 'Từ chối', 'decline') + '</div>'
        : text('Đang chờ chủ xe xác nhận.');
    if (s === 'ready')
      return (
        (customer || can(3, 11)
          ? '<div class="rPair">' +
            btn('drive', 'Lái thử từ B1', 'free', '', 'Bike') +
            btn('drive', 'Đường thử 2,3 km', 'sprint') +
            btn('drive', 'Thử thách 7 cổng', 'race') +
            '</div>'
          : '') +
        (isOwner
          ? form(
              'pickup',
              select(
                'place',
                'Nhận xe tại',
                [[0, 'Quầy gara · Mang QR đến nhận'], ...pointList.slice(1)],
                0,
              ),
              'Yêu cầu nhận xe',
            )
          : text('Chờ khách chọn cách nhận xe.'))
      );
    if (!approve) return text('Đang chờ ' + zones[H.dep(s)].name + ' xử lý.');
    switch (s) {
      case 'booked':
        return act('receive', 'Tiếp nhận tại gara');
      case 'rescue':
        return act('dispatch', 'Điều xe cứu hộ');
      case 'home':
        return act('deliver', 'Xuất xe giao tận nơi');
      case 'loading':
        return act('load', 'Đã buộc xe · Về gara');
      case 'out':
      case 'back':
      case 'delivery':
        return (
          text('W/S tiến và lùi · A/D rẽ · Space phanh. Có thể chọn tự lái đến đích.', 'soft') +
          btn('autopilot', 'Tự lái / Dừng', '', 'orange', 'Map') +
          (s === 'delivery'
            ? form('arrive', pinInput() + payment26(c, true), 'Xác nhận giao tận nơi')
            : act('arrive', s === 'out' ? 'Đã đến · Lên xe cứu hộ' : 'Hạ xe tại gara'))
        );
      case 'diag': {
        const a = H.advise(c.problem, db.products, db.cases, db.people)[0],
          k = selectedKind || c.scan?.part || a.k;
        return form(
          'diagnose',
          select(
            'kind',
            'Nhóm cần kiểm tra',
            Object.entries(H.classes).map(([k, v]) => [k, v[0]]),
            k,
          ) +
            input(
              'note',
              'Kết luận của kỹ thuật viên',
              H.classes[k][4],
              'text',
              'required maxlength="200"',
            ) +
            select('tech', 'Kỹ thuật viên đề xuất', techOptions(), a.tech ?? 24),
          'Xác nhận & chuyển báo giá',
        );
      }
      case 'pricing': {
        const cls = H.classes[c.kind],
          part = db.products.find(
            (p) => p.id === cls[1] && H.advise(cls[5].split('|')[0], db.products)[0].part === p.id,
          );
        return form(
          'quote',
          select('pid', 'Vật tư', [[0, 'Chỉ tính công'], ...products()], c.pid ?? part?.id ?? 0) +
            select('loc', 'Kho xuất', optNames(db.locations), c.loc ?? 0) +
            input('count', 'Số lượng', c.count || 1, 'number', 'required min="1" max="99"') +
            '<details ' +
            (c.lines26?.length > 1 ? 'open' : '') +
            '><summary>Thêm phụ tùng · tối đa 5 loại</summary>' +
            [2, 3, 4, 5]
              .map(
                (i) =>
                  select(
                    'pid' + i,
                    'Vật tư ' + i,
                    [[0, 'Không thêm'], ...products()],
                    c.lines26?.[i - 1]?.pid || 0,
                  ) +
                  input(
                    'count' + i,
                    'Số lượng',
                    c.lines26?.[i - 1]?.count || 1,
                    'number',
                    'min="1" max="99"',
                  ),
              )
              .join('') +
            '</details>' +
            input('labor', 'Tiền công (₫)', c.labor || cls[2], 'number', 'min="1" required') +
            input('discount', 'Giảm giá (₫)', c.discount || 0, 'number', 'min="0" step="1"') +
            (c.extra ? text('Phụ kiện độ · ' + money(c.extra)) : '') +
            '<strong id="quoteSum"></strong>',
          'Gửi báo giá cho khách',
        );
      }
      case 'parts': {
        return (
          (c.lines26 || (c.pid ? [{ pid: c.pid, count: c.count }] : []))
            .map((x) => {
              const p = db.products.find((q) => q.id === x.pid);
              return p
                ? text(
                    p.name + ' · ' + db.locations[c.loc] + ' · Tồn ' + p.qty[c.loc] + ' / Cần ' + x.count,
                  ) + (p.qty[c.loc] < x.count ? btn('stock', 'Mua thêm vật tư', p.id) : '')
                : '';
            })
            .join('') +
          form('issue', select('tech', 'Phân công thợ', techOptions(), c.tech), 'Xác nhận cấp & đưa lên bệ')
        );
      }
      case 'repair':
        return form(
          'fixed',
          '<details><summary>Nhật ký bảo dưỡng mô tô</summary>' +
            input('serviceNote', 'Hạng mục đã làm', c.serviceNote || '', 'text', 'maxlength="200"') +
            input('nextKm', 'ODO hẹn lần sau', c.nextKm || '', 'number', 'min="1"') +
            input('nextDate', 'Ngày hẹn tiếp theo', c.nextDate || '', 'date', '') +
            '</details>',
          'Sửa xong · Chuyển vệ sinh',
        );
      case 'wash':
        return act('clean', 'Chuyển kiểm định');
      case 'qc':
        return (
          form(
            'pass',
            head('Kiểm định mô tô') +
              H.inspection26
                .map(
                  (x, i) =>
                    '<label style="display:flex;align-items:center;gap:8px"><input type="checkbox" style="width:17px;height:17px;flex:none" required name="qcItem' +
                    i +
                    '">' +
                    E(x) +
                    '</label>',
                )
                .join(''),
            'Đạt yêu cầu',
          ) + btn('do', 'Trả xưởng làm lại', 'redo')
        );
      case 'bill':
        return (
          act('later26', 'Đưa vào B1 · Thu khi giao xe') +
          '<details><summary>Khách trả trước</summary>' +
          form('paid', payment26(c), 'Xác nhận đã thu ' + money(c.total)) +
          '</details>'
        );
      case 'pickup':
        return form('handoff', pinInput() + payment26(c, true), 'Đã kiểm tra · Giao xe');
    }
    return '';
  }
  function qr(code) {
    const q = new QR16(2, 0);
    q.addData('RV18-' + code);
    q.make();
    const n = q.getModuleCount();
    let p = '';
    for (let r = 0; r < n; r++)
      for (let x = 0; x < n; x++) if (q.isDark(r, x)) p += 'M' + x + ' ' + r + 'h1v1h-1z';
    return (
      '<div class="rQR"><svg viewBox="-4 -4 ' +
      (n + 8) +
      ' ' +
      (n + 8) +
      '" shape-rendering="crispEdges"><path d="' +
      p +
      '"/></svg><span>Mã giao xe một lần<b>' +
      E(code) +
      '</b>Xuất trình cho nhân viên</span></div>'
    );
  }
  function breakdown26(c) {
    const parts = c.lines26
      ? c.lines26.map((q) => text(q.name + ' × ' + q.count + ' · ' + money(q.count * q.price))).join('')
      : text('Vật tư · ' + money(c.total - c.labor - (c.extra || 0)));
    return (
      parts +
      text('Tiền công · ' + money(c.labor)) +
      (c.extra ? text('Phụ kiện · ' + money(c.extra)) : '') +
      (c.discount ? text('Giảm giá · −' + money(c.discount)) : '')
    );
  }
  function print26(c) {
    if (!c?.total || viewer) return;
    const a = window.open('about:blank', '_blank');
    if (!a) return message('Cho phép cửa sổ bật lên để in phiếu.');
    a.opener = null;
    const doc = a.document;
    doc.title = 'REVORA-RV' + c.id;
    doc.documentElement.lang = 'vi';
    doc.body.style.cssText =
      'max-width:640px;margin:48px auto;padding:0 24px;color:#14263e;font:16px/1.55 Arial,sans-serif';
    doc.body.innerHTML =
      '<b>REVORA MOTO · RV' +
      c.id +
      '</b><h1>' +
      (c.invoice
        ? 'Phiếu thu ' + Ledger.code(c.invoice)
        : c.state === 'done'
          ? 'Phiếu còn nợ'
          : 'Báo giá dịch vụ') +
      '</h1>' +
      text(c.customer + ' · ' + c.bike + ' · ' + c.plate) +
      text('Thời gian in · ' + date(Date.now())) +
      '<hr>' +
      breakdown26(c) +
      '<hr><h2>Tổng tiền · ' +
      money(c.total) +
      '</h2>' +
      text(
        c.invoice
          ? 'Đã nhận đủ · ' +
              date(c.paidAt) +
              ' · ' +
              ({ bank: 'Chuyển khoản', card: 'Thẻ', cash: 'Tiền mặt' }[c.method] || 'Đã ghi sổ')
          : 'Chưa thu tiền',
      ) +
      (c.serviceNote ? text('Hạng mục · ' + c.serviceNote) : '') +
      (c.nextDate ? text('Lịch hẹn · ' + c.nextDate) : '') +
      (c.nextKm ? text('Hẹn bảo dưỡng · ' + c.nextKm + ' km') : '') +
      '<small>Chứng từ nội bộ · Không thay thế hóa đơn điện tử.</small>';
    a.focus();
    a.print();
  }
  function detail() {
    const c = caseOf();
    if (!c) return home();
    const actions = task(c);
    return (
      head('RV' + c.id + ' · ' + H.states[c.state][0], btn('list', 'Danh sách')) +
      '<div class="rHero"><small>' +
      E(c.plate) +
      '   /   ' +
      E(c.customer || 'REVORA') +
      '</small><h2>' +
      E(c.bike) +
      '</h2>' +
      text(
        (H.traffic.includes(c.state) || c.state === 'rescue' || c.state === 'home'
          ? placeName(c.place)
          : zones[H.dep(c.state)].name) +
          ' · ' +
          date(c.when || c.since),
      ) +
      (c.total ? '<strong>' + money(c.total) + '</strong>' : '') +
      '</div>' +
      '<div class="rPair">' +
      btn('focus', 'Tìm xe 3D', c.id, '', 'Eye') +
      btn('history', 'Hành trình', c.id, '', 'Workflow') +
      '</div>' +
      (boss ? btn('notify24', 'Thêm thông tin người nhận', 'RV' + c.id, '', 'Mail') : '') +
      (!customer && !viewer
        ? btn('project20', 'Dự án & công việc · RV' + c.id, c.id, '', 'ListChecks')
        : '') +
      (typeof Control17 !== 'undefined' ? Control17.tools(c) : '') +
      (c.problem
        ? box16(
            text(c.problem) +
              (c.odo != null ? text('ODO · ' + Number(c.odo).toLocaleString('vi-VN') + ' km') : '') +
              (c.serviceNote ? text('Đã làm · ' + c.serviceNote) : '') +
              (c.nextDate || c.nextKm
                ? text(
                    'Hẹn bảo dưỡng · ' +
                      [
                        c.nextDate?.split('-').reverse().join('/'),
                        c.nextKm ? Number(c.nextKm).toLocaleString('vi-VN') + ' km' : '',
                      ]
                        .filter(Boolean)
                        .join(' · '),
                  )
                : '') +
              (c.total && c.state !== 'cancel'
                ? text(
                    'Tổng tiền · ' +
                      money(c.total) +
                      ' · ' +
                      (c.invoice ? 'Đã thu' : c.state === 'done' ? 'Chờ thu' : 'Chưa thu'),
                  )
                : '') +
              (c.note ? text('Kỹ thuật · ' + c.note) : '') +
              (c.tech != null ? text('Thợ · ' + techLabel(c.tech), 'soft') : '') +
              (c.qc26 ? text('Đã kiểm định ' + c.qc26.items.length + ' mục · ' + c.qc26.by) : '') +
              (c.total ? breakdown26(c) : '') +
              (c.invoice ? text('Phiếu thu ' + Ledger.code(c.invoice) + ' · ' + date(c.paidAt)) : '') +
              (c.total && c.state !== 'cancel'
                ? btn(
                    'print26',
                    c.invoice
                      ? 'In phiếu thu / PDF'
                      : c.state === 'done'
                        ? 'In phiếu còn nợ'
                        : 'In báo giá',
                    c.id,
                    '',
                    'FileText',
                  )
                : '') +
              (c.trial
                ? text('Chạy thử gần nhất · ' + c.trial.meters + ' m · ' + c.trial.peak + ' km/h')
                : '') +
              (c.pin ? qr(c.pin) : ''),
          )
        : '') +
      (actions ? box16(actions) : '') +
      (c.problem
        ? '<details ' +
          (c.state === 'diag' ? 'open' : '') +
          '><summary>Gợi ý chẩn đoán AI</summary>' +
          tips(c.problem) +
          '</details>'
        : '') +
      ((customer || (boss && (c.walkin || c.client === u.id))) &&
      ['booked', 'rescue', 'pricing', 'consent'].includes(c.state)
        ? btn('do', 'Hủy hồ sơ', 'cancel', 'warn')
        : '')
    );
  }
  function erp() {
    const tabs = [
      ['stock', 'Tồn kho'],
      ...(can(9, 5) ? [['orders', 'Đơn mua']] : []),
      ['people', 'Nhân sự'],
      ['tools', 'Bảo trì'],
      ...(can(5) ? [['cash', 'Tài chính']] : []),
    ];
    const nav =
      '<div class="rRooms">' +
      tabs.map(([k, t]) => btn('erpTab', t, k, k === tab ? 'go' : '')).join('') +
      '</div>';
    let s = '';
    if (tab === 'stock') {
      const p = db.products.find((q) => q.id === product) || db.products[0];
      s =
        head('Kho phụ tùng', boss ? btn('admin', 'Sổ bán hàng') : '') +
        (p
          ? box16(
              select('stockId', 'Chọn mã để xem trên kệ', products(), p.id) +
                text(db.locations.map((n, i) => n + ' · ' + p.qty[i]).join('    /    ')) +
                text('Kệ 3D hiển thị tối đa 24 thùng của mã này, tổng cả hai kho.', 'soft') +
                (can(9) ? btn('erpTab', 'Đặt hàng', 'orders', 'go') : ''),
            ) +
            head('Cần bổ sung') +
            (db.products
              .filter((x) => x.qty[0] + x.qty[1] <= x.min)
              .map((q) =>
                row('stock', q.id, q.name, 'Mức tối thiểu ' + q.min, 'Còn ' + (q.qty[0] + q.qty[1])),
              )
              .join('') || text('Đủ định mức.'))
          : text('Thêm sản phẩm từ Quản trị → Sản phẩm.'));
    } else if (tab === 'orders') {
      s =
        head('Mua hàng và công nợ') +
        db.purchases
          .map((q) => {
            const a = {
              pending: ['Chờ duyệt', 'authorize', 'Duyệt đơn', boss],
              approved: ['Đã duyệt', 'stock', 'Nhập kho', can(9)],
              due: ['Còn nợ', 'settle', 'Trả từ ví', can(5)],
              paid: ['Đã trả'],
            }[q.status];
            return box16(
              head('MH' + q.id, tag(a[0])) +
                text(q.name + ' × ' + q.count + ' · ' + money(q.total)) +
                text(q.supplier + '  /  ' + db.locations[q.loc] + '  /  ' + date(q.when), 'soft') +
                (a[3] ? btn('po', a[2], a[1] + ':' + q.id, 'go') : ''),
            );
          })
          .join('') +
        (can(9)
          ? (db.suppliers.length && db.products.length
              ? box16(
                  form(
                    'buy',
                    select(
                      'supplier',
                      'Hợp đồng',
                      db.suppliers.map((q) => [q.id, q.name + ' · ' + q.contract]),
                    ) +
                      select('pid', 'Mã hàng', products(), product) +
                      select('loc', 'Giao đến', optNames(db.locations), 0) +
                      input('count', 'Số lượng', 5, 'number', 'min="1" max="999" required') +
                      input('when', 'Hẹn giao', timeLocal(Date.now() + 86400000), 'datetime-local'),
                    'Gửi đề nghị mua',
                  ),
                )
              : '') +
            head('Nhà cung cấp') +
            box16(
              form(
                'supplier',
                input('name', 'Tên nhà cung cấp') + input('contract', 'Số hợp đồng / điều khoản'),
                'Lưu hợp đồng',
              ),
            )
          : '');
    } else if (tab === 'people') {
      const p = db.people[who];
      if (p) {
        const minutes = p.minutes + (p.start ? Math.floor((Date.now() - p.start) / 60000) : 0);
        s =
          head('Hồ sơ nhân viên') +
          '<button data-lv="soul" data-who="' +
          who +
          '">SOUL · Nói chuyện trong xưởng</button>' +
          box16(
            select(
              'personId',
              'Nhân sự',
              db.people.map((q, i) => [i, techLabel(i) + ' · ' + zones[staff[i].z].short]),
              who,
            ) +
              text(
                staff[who].role +
                  '  /  ' +
                  (p.off
                    ? 'Nghỉ phép'
                    : p.online === false
                      ? 'Đã đăng xuất'
                      : p.online
                        ? 'Trực tuyến'
                        : 'Nhân sự mô phỏng'),
              ) +
              (can(6) || p.mine
                ? text(
                    minutes +
                      ' phút · ' +
                      p.kpi +
                      ' xe đạt QC · Lương dự tính ' +
                      money(Math.max(0, Math.round((minutes * p.rate) / 60 + p.bonus - p.penalty))),
                  ) +
                  '<div class="rPair">' +
                  btn('hr', p.start ? 'Kết ca' : 'Vào ca', 'shift', 'go') +
                  (can(6) ? btn('hr', p.off ? 'Hết nghỉ' : 'Nghỉ phép', 'leave') : '') +
                  '</div>'
                : '') +
              (can(6)
                ? form(
                    'payroll',
                    input('rate', 'Đơn giá giờ', p.rate, 'number') +
                      input('bonus', 'Thưởng', p.bonus, 'number') +
                      input('penalty', 'Khấu trừ', p.penalty, 'number'),
                    'Cập nhật mức lương',
                  )
                : ''),
          );
        s +=
          head('Nhân viên đang trực tuyến') +
          (db.people
            .map((q, i) => (q.online ? row('person', i, techLabel(i), zones[staff[i].z].short) : ''))
            .join('') || text('Chưa có tài khoản nhân viên đăng nhập.'));
      }
    } else if (tab === 'tools') {
      s =
        head('Bàn nâng và bảo trì') +
        [7, 8, 10, 11]
          .map((z) => {
            const m = db.equipment[z];
            return box16(
              head(zones[z].short, btn('zone', 'Xem 3D', z)) +
                text(m ? 'Bảo trì · ' + techLabel(m.person) : 'Sẵn sàng') +
                (can(7, 8)
                  ? btn('machine', m ? 'Xác nhận sửa xong' : 'Báo hỏng và cử thợ', z, m ? 'go' : 'warn')
                  : ''),
            );
          })
          .join('');
    } else {
      const total = (list, f) => list.reduce((s, q) => s + (f(q) || 0), 0),
        paid = db.cases.filter((c) => c.invoice),
        revenue = total(paid, (q) => q.total),
        due = total(
          db.purchases.filter((q) => q.status === 'due'),
          (q) => q.total,
        );
      const start = Date.now() - 30 * 86400000;
      s =
        head('Tài chính dịch vụ') +
        [
          ...(db.fund26 != null ? [['Tổng quỹ các kho', db.fund26]] : []),
          ['Doanh thu đã thu', revenue],
          ['Giá vốn vật tư', total(paid, (c) => c.cost)],
          ['Lãi gộp trước lương', revenue - total(paid, (c) => c.cost)],
          [
            'Chưa thu của khách',
            total(
              db.cases.filter(
                (c) =>
                  !c.invoice && ['bill', 'ready', 'pickup', 'home', 'delivery', 'done'].includes(c.state),
              ),
              (q) => q.total,
            ),
          ],
          ['Nợ nhà cung cấp', due],
          [
            'Dự báo 7 ngày',
            Math.round(
              (total(
                paid.filter((c) => Date.parse(c.paidAt) > start),
                (c) => c.total,
              ) *
                7) /
                30,
            ),
          ],
        ]
          .map(([a, b]) => box16(head(a, tag(money(b)))))
          .join('') +
        text(
          'Dự báo tuyến tính theo doanh thu dịch vụ 30 ngày gần nhất, gồm cả ngày không có doanh thu.',
          'soft',
        ) +
        (boss
          ? btn('wallet', 'Tổng quỹ, công nợ & thuế', '', '', 'Wallet') +
            btn('admin', 'Xem tổng quan kinh doanh', '', 'go')
          : '') +
        db.cases
          .filter((c) => c.state === 'done' && !c.invoice)
          .map(mainCase)
          .join('') +
        paid.map(mainCase).join('');
    }
    return nav + s;
  }
  function cityPage() {
    return (
      head('REVORA CITY', btn('map', 'Bản đồ')) +
      (boss
        ? '<div class="rPair">' +
          btn('weather', db.climate.night ? 'Bật ban ngày' : 'Bật ban đêm', 'night') +
          btn('weather', db.climate.rain ? 'Tạnh mưa' : 'Trời mưa', 'rain') +
          '</div>'
        : '') +
      text('Nhấn một điểm trên bản đồ để gọi cứu hộ. Xe đi theo đường nối các khu phố.', 'soft') +
      (canBook()
        ? '<div class="rRooms">' +
          pointList
            .slice(1)
            .map(([i, n]) => btn('book', n, i))
            .join('') +
          '</div>'
        : '') +
      head('Nhiệm vụ điều xe') +
      (db.cases
        .filter((c) => ['rescue', 'home', ...H.traffic].includes(c.state))
        .map(mainCase)
        .join('') || text('Chưa có chuyến.'))
    );
  }
  function history() {
    const c = caseOf(),
      log = c ? [...c.log].reverse() : [...db.events].reverse();
    return (
      head(c ? 'Hành trình RV' + c.id : 'Nhật ký hoạt động', btn('live', 'Trực tiếp', '', 'go')) +
      (c
        ? btn('play', playTimer ? 'Tạm dừng' : 'Phát lại từng bước', '', '', 'CirclePlay')
        : text('Chọn từng sự kiện để xem lại xe hoặc đến phòng thực hiện.', 'soft')) +
      (log
        .map((e, i) =>
          row(
            'event',
            i,
            e.title,
            date(e.at) + ' · ' + (e.actor || zones[e.zone].short),
            i === replayAt ? 'Đang xem' : e.id ? 'RV' + e.id : '',
          ),
        )
        .reverse()
        .join('') || text('Chưa có sự kiện.'))
    );
  }
  function room() {
    const z = zones[zone];
    return (
      head(z.name, btn('list', 'Quay lại')) +
      text(z.desc) +
      (!customer
        ? '<div class="rRooms">' +
          btn('work', 'Sổ công việc', zone) +
          (zone === 6 ? btn('erpTab', 'Quản lý ca', 'people') : '') +
          (zone === 1 && boss ? btn('erpTab', 'Duyệt đơn mua', 'orders') : '') +
          (zone === 9 ? btn('erpTab', 'Kho phụ tùng', 'stock') : '') +
          ([7, 8, 10, 11].includes(zone) ? btn('erpTab', 'Bảo trì', 'tools') : '') +
          (zone === 5 && can(5) ? btn('erpTab', 'Tài chính', 'cash') : '') +
          (zone === 0 && canBook() ? btn('book', 'Tiếp nhận', 0) : '') +
          (zone === 3 ? btn('city', 'Cứu hộ') : '') +
          '</div>'
        : '') +
      Bridge24.room(zone) +
      head('Xe thuộc phòng') +
      (openList()
        .filter((c) => H.dep(c.state) === zone)
        .map(mainCase)
        .join('') || text('Chưa có xe chờ.')) +
      (customer
        ? ''
        : head('Nhân sự') +
          roomTeam(zone)
            .map((a) =>
              row('person', a.id, techLabel(a.id), a.role, db.people[a.id].off ? 'Nghỉ' : 'Xem 3D'),
            )
            .join(''))
    );
  }
  function render(reset = false) {
    if (!Twin.exists() || !db) return;
    find('.rTabs').innerHTML = [
      ['list', 'Hồ sơ', 'ClipboardList'],
      ...(viewer ? [] : [['garage', 'Xe', 'Bike']]),
      ...(!customer ? [['erp', 'ERP', 'Building2']] : []),
      ['city', 'City', 'Map'],
      ['history', 'Lịch sử', 'Workflow'],
    ]
      .map(([k, t, i]) =>
        btn(
          k,
          t,
          '',
          page === k || (k === 'list' && ['case', 'room', 'book'].includes(page)) ? 'active' : '',
          i,
        ),
      )
      .join('');
    const panel = find('#rvBody'),
      top = panel.scrollTop;
    panel.innerHTML = (
      {
        list: home,
        garage,
        book: booking,
        erp,
        case: detail,
        city: cityPage,
        history,
        room,
        path24: Bridge24.path,
      }[page] || home
    )();
    panel.scrollTop = reset ? 0 : top;
    calc();
    indicators();
    layout();
  }
  function calc() {
    const f = find('form[data-f="quote"]');
    if (!f) return;
    const v = Object.fromEntries(new FormData(f));
    const items = ['', '2', '3', '4', '5']
      .filter((k) => +v['pid' + k])
      .map((k) => ({ p: db.products.find((x) => x.id === +v['pid' + k]), count: +v['count' + k] }));
    const sum = items.reduce((n, x) => n + (x.p?.price || 0) * x.count, 0);
    find('#quoteSum').textContent =
      'Tổng ' +
      money((caseOf()?.extra || 0) + +v.labor + sum - (+v.discount || 0)) +
      ' · Vật tư ' +
      money(sum) +
      (items.some((x) => x.p?.qty[+v.loc] < x.count) ? ' · Cần bổ sung kho' : '');
  }
  function stop() {
    clearInterval(playTimer);
    playTimer = null;
    replayAt = -1;
    if (Twin.playing) Twin.replay(null);
  }
  function replay(i) {
    const c = caseOf(),
      log = [...(c?.log || db.events)].reverse(),
      e = log[i];
    if (!e) {
      clearInterval(playTimer);
      playTimer = null;
      render();
      return;
    }
    replayAt = i;
    const q = db.cases.find((x) => x.id === e.id);
    if (q && e.state) {
      const pos = e.pos || q.pos;
      const end = log.slice(i + 1).find((a) => a.id === e.id)?.at ?? Infinity;
      const trail = (q.trail || []).filter((p) => p.time >= e.at && p.time < end);
      Twin.replay({
        ...q,
        state: e.state,
        pos,
        trail,
        place: e.place ?? q.place,
        since: Date.now(),
        log: [],
      });
    } else {
      Twin.replay(null);
      Twin.zone(e.zone);
    }
    render();
  }
  function pageTo(name, id) {
    if (typeof Live21 !== 'undefined') Live21.stop();
    stop();
    page = name;
    app.classList.remove('collapsed');
    spot = 0;
    if (name === 'path24') {
      current = 0;
      Twin.overview();
      S.labels = true;
    }
    if (!['room', 'path24'].includes(name)) Bridge24.clear();
    if (name === 'list') {
      current = 0;
      Twin.overview();
    }
    if (name === 'case') {
      current = +id;
      selectedKind = '';
      Twin.focus(current);
    }
    if (name === 'history') current = +id || 0;
    if (name === 'book') {
      spot = +id || 0;
      if (spot) Twin.city(null, true);
      else Twin.zone(0);
    }
    if (name === 'garage') Twin.zone(0);
    if (name === 'city') {
      current = 0;
      Twin.city(null, true);
    }
    if (name === 'room') {
      zone = +id;
      Twin.zone(zone);
    }
    if (name === 'erp') {
      if (tab === 'stock' || tab === 'orders') Twin.shelf(product);
      else if (tab === 'people') Twin.person(who);
      else Twin.zone(tab === 'tools' ? 8 : 5);
    }
    render(true);
  }
  function mapAction(a, n) {
    if (!Twin.exists()) return false;
    n = parseInt(n);
    if (!db) return true;
    if (a === 'roadDemo' || a === 'depot') {
      if (!Drive.opened && !document.querySelector('dialog[open]')) {
        stop();
        Drive.showcase();
      }
      return true;
    }
    if (a === 'job' || a === 'track') pageTo('case', n);
    else if (a === 'rvStop' && canBook()) {
      if (page === 'book') draft = Object.fromEntries(new FormData(find('form')));
      else draft = {};
      pageTo('book', n);
    } else if (a === 'person' && n >= 36 && staff[n]) {
      Twin.person(n);
      message(staff[n].name + ' · ' + staff[n].role);
    } else if (a === 'person' && !customer && n < 36) {
      who = n;
      tab = 'people';
      pageTo('erp');
    } else if (a === 'rvStock' && !customer) {
      product = n;
      tab = 'stock';
      pageTo('erp');
    } else if (a === 'rvMachine' && !customer) {
      tab = 'tools';
      pageTo('erp');
      Twin.zone(n);
    } else if (['zone', 'agent', 'object'].includes(a) && zones[n]) pageTo('room', n);
    else if (a === 'fit') Twin.overview();
    else if (a === 'teamBook' || a === 'handoffs') pageTo('history', current);
    else if (a === 'escape') pageTo('list');
    else if (a === 'pause') message('Ca dùng chung cập nhật theo giao dịch.');
    else if (a === 'logout') Access.logout();
    else if (a === 'switchUser') window.REVORA_PREVIEW.switcher();
    else if (a === 'plus' || a === 'minus') zoomBy(a === 'plus' ? 1.25 : 0.8);
    else if (a === 'rvStop') Twin.city(null, true);
    else message('Mở Gara tự do để dùng công cụ mô phỏng này.');
    return true;
  }
  function indicators() {
    if (!db || !Twin.exists()) return;
    const c = caseOf(),
      d = D.info(),
      show = page === 'case' && d && can(3) && !Twin.playing && Twin.town && c?.state !== 'loading';
    const drive = find('#rvDrive');
    drive.hidden = !show;
    if (show && !drive.innerHTML)
      drive.innerHTML =
        ['a', 'w', 's', 'd', ' ']
          .map((k, i) => '<button data-hold="' + k + '">' + ['←', '↑', '↓', '→', 'Phanh'][i] + '</button>')
          .join('') + btn('autopilot', 'Tự lái');
    const hand = Handover.current(),
      j = jobOf(tracking);
    const label = failed
      ? 'Mất kết nối'
      : Twin.playing
        ? 'PHÁT LẠI'
        : Twin.town
          ? 'REVORA CITY'
          : hand
            ? 'BÀN GIAO 3D'
            : j
              ? 'RV' + j.id
              : 'GARA 3D';
    const title =
      Twin.town && d
        ? d.dest +
          ' · ' +
          Math.round(d.d) +
          ' m · ' +
          Math.round(Math.abs(d.p.speed) * 3.6) +
          ' km/h' +
          (d.auto ? ' · Tự lái' : '')
        : hand
          ? zones[hand.from].short + ' → ' + zones[hand.to].short
          : j
            ? j.bike + ' · ' + (serviceText(j) || H.states[j.status][0])
            : watching >= 0
              ? techLabel(watching)
              : focusZone >= 0 && zones[focusZone]
                ? zones[focusZone].name
                : 'Kéo để xoay · Chọn xe hoặc nhân viên';
    const html =
      '<i></i><span><b>' +
      E(label) +
      '</b>' +
      E(title) +
      '</span>' +
      (Handover.count() ? btn('follow', 'Bàn giao ' + Handover.count()) : '');
    if (find('#rvStatus')._last !== html) {
      find('#rvStatus').innerHTML = html;
      find('#rvStatus')._last = html;
    }
  }
  app.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-r]');
    if (!el) return;
    const a = el.dataset.r,
      v = el.dataset.i,
      n = +v;
    if (typeof Live21 !== 'undefined' && Live21.onAction(a)) return;
    if (a === 'print26') return print26(caseOf());
    if (a === 'logout') return Access.logout();
    if (a === 'switch') return Center.go('/account').then(() => window.REVORA_PREVIEW.switcher());
    if (!customer && !viewer) {
      if (a === 'planner24') return Center.go('/team#planner');
      if (a === 'follow24') return Live21.watch(v);
      if (a === 'task24') return Work20.show21(v);
      if (a === 'zone24') return pageTo('room', n);
      if (a === 'path24') return Bridge24.show(v).catch((e) => message(e.message));
      if (['profile24', 'assign24', 'chat24', 'notify24'].includes(a)) return Work20.fromMap24(a, v);
    }
    if (a === 'project20') return Work20.fromCase(n);
    if (a === 'ai23' && !customer && !viewer) return Center.go('/team#ai');
    if (a === 'team20') return Center.go('/team#overview');
    if (a === 'admin' || a === 'account')
      return Center.go(a === 'admin' ? '/business#overview' : '/account');
    if (a === 'legacy') {
      Life17.leave();
      stop();
      return Twin.exit();
    }
    if (a === 'collapse') {
      app.classList.toggle('collapsed');
      layout();
      return;
    }
    if (a === 'zoom') return zoomBy(n);
    if (a === 'rotate') {
      goalYaw += Math.PI / 4;
      return;
    }
    if (a === 'label') {
      S.labels = !S.labels;
      return;
    }
    if (!db) return pull(true);
    if (a === 'all') {
      stop();
      Twin.overview();
      render();
      return;
    }
    if (a === 'duel19') {
      stop();
      return Drive.duel();
    }
    if (a === 'vault') {
      stop();
      if (!Drive.custom()) {
        Control17.open('custom');
        message('Kho trống. Hãy lưu cấu hình đầu tiên trong CUSTOMS.');
      }
      return;
    }
    if (a === 'litres') {
      stop();
      return Drive.showcase();
    }
    if (a === 'drive') {
      if (Twin.playing || caseOf()?.state !== 'ready') return;
      Twin.focus(current);
      if (!Drive.testRide(jobOf(current), v === 'race', v === 'sprint'))
        message('Nhân viên đang dắt xe vào kho B1. Chờ xe vào đúng ô rồi bấm lái thử.');
      return;
    }
    if (a === 'wallet') return Center.go('/business#wallet');
    if (a === 'work') return Center.go('/work#' + zone);
    if (a === 'autopilot') {
      if (!D.info()) Twin.focus(current);
      D.autopilot();
      return;
    }
    if (a === 'follow') {
      const r = Handover.first();
      if (r) {
        Twin.zone(r.from);
        Handover.watch(r.id);
      }
      return;
    }
    if (a === 'refresh') return pull(true);
    if (a === 'focus') {
      Twin.focus(n);
      return;
    }
    if (a === 'map') {
      Twin.city(caseOf(), true);
      return;
    }
    if (a === 'event') {
      clearInterval(playTimer);
      playTimer = null;
      replay(n);
      return;
    }
    if (a === 'play') {
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
        render();
        return;
      }
      if (replayAt >= caseOf().log.length - 1) replayAt = -1;
      playTimer = setInterval(() => replay(replayAt + 1), 3500);
      replay(replayAt + 1);
      return;
    }
    if (a === 'live') {
      stop();
      pageTo(current ? 'case' : 'list', current);
      return;
    }
    if (a === 'do') {
      if (v === 'cancel' && !confirm('Hủy hồ sơ này?')) return;
      return commit({ action: v, id: current });
    }
    if (a === 'remove') {
      if (confirm('Gỡ xe khỏi danh sách? Lịch sử được giữ lại.'))
        commit({ action: 'removeVehicle', vid: n });
      return;
    }
    if (a === 'weather') return commit({ action: 'weather', ...db.climate, [v]: !db.climate[v] });
    if (a === 'machine') return commit({ action: 'machine', zone: n });
    if (a === 'hr') return commit({ action: v, person: who });
    if (a === 'po') {
      const [action, po] = v.split(':');
      return commit({ action, po });
    }
    if (a === 'erpTab') {
      tab = v;
      return pageTo('erp');
    }
    if (a === 'person' || a === 'stock' || a === 'zone') return mapAction(a === 'stock' ? 'rvStock' : a, n);
    if (a === 'vbook') {
      draft = { vid: n };
      return pageTo('book', 0);
    }
    if (a === 'r3') {
      draft = {
        bike: 'Yamaha R3',
        plate: '29A1-018.07',
        problem: 'Hụt ga, máy rung khi tăng ga',
        customer: 'Khách trải nghiệm',
      };
      return pageTo('book', 0);
    }
    if (a === 'book') draft = {};
    pageTo(a, v);
  });
  app.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target,
      b = Object.fromEntries(new FormData(f));
    if (b.vid === '0') delete b.vid;
    if (b.when) b.when = new Date(b.when).toISOString();
    if (b.pin) b.pin = b.pin.replace(/^RV1[678]-/i, '');
    const action = f.dataset.f;
    if (action === 'pass') b.qc26 = H.inspection26.filter((_, i) => b['qcItem' + i] === 'on');
    if (action === 'payroll') b.person = who;
    if (['arrive', 'load'].includes(action) && movePending) return message('Chờ đồng bộ vị trí.');
    commit({ action, id: current, ...b });
  });
  app.addEventListener('input', (e) => {
    const n = e.target.name,
      v = e.target.value;
    e.target.form?.classList.add('changed');
    if (n === 'search') {
      query = v;
      find('#rvRows').innerHTML = rows();
    }
    if (n === 'problem') find('#aiHint').innerHTML = tips(v);
    if (n === 'kind') {
      selectedKind = v;
      const f = e.target.form;
      f.elements.note.value = H.classes[v][4];
      f.elements.tech.value = H.classes[v][3];
    }
    if (n === 'stockId') {
      product = +v;
      Twin.shelf(product);
      render();
    }
    if (n === 'personId') {
      who = +v;
      Twin.person(who);
      render();
    }
    if (n === 'vid' || (n === 'place' && page === 'book')) {
      draft = Object.fromEntries(new FormData(e.target.form));
      if (n === 'place') {
        spot = +v;
        if (spot) Twin.city(null, true);
        else Twin.zone(0);
      }
      render();
    }
    calc();
  });
  for (const type of ['keydown', 'keyup'])
    window.addEventListener(
      type,
      (e) => {
        if (
          !Twin.exists() ||
          Center.active() ||
          Drive.opened ||
          Life17.active ||
          $('#lab17').open ||
          $('#living18')?.open ||
          e.target.matches('input,select,textarea')
        )
          return;
        if (
          Twin.town &&
          can(3) &&
          page === 'case' &&
          ['w', 'a', 's', 'd', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(
            e.key.toLowerCase(),
          )
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();
          D.key(e.key.toLowerCase(), type === 'keydown');
        }
      },
      true,
    );
  window.addEventListener('blur', D.clear);
  app.addEventListener('pointerdown', (e) => {
    const k = e.target.dataset.hold;
    if (k) {
      e.target.setPointerCapture(e.pointerId);
      D.key(k, true);
    }
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    app.addEventListener(type, (e) => {
      if (e.target.dataset.hold) D.key(e.target.dataset.hold, false);
    });
  async function openDesk() {
    if (Twin.exists()) return;
    page = 'list';
    current = 0;
    db = null;
    query = '';
    tab = 'stock';
    shell();
    Twin.enter();
    find('#rvBody').innerHTML = text('Đang đồng bộ hồ sơ…');
    await pull(true);
    if (db) {
      who = Math.max(
        0,
        db.people.findIndex((p) => p.mine),
      );
      if (!db.people[who]?.mine) who = 24;
      const c = db.cases.find(H.open);
      if (c) Twin.focus(c.id);
      else Twin.zone(0);
    }
  }
  setInterval(() => pull(), 2000);
  setInterval(() => {
    if (Twin.exists()) indicators();
  }, 180);
  return {
    route24: () => page === 'path24' && !app.classList.contains('collapsed'),
    redraw24: () => {
      if (db && ['room', 'path24'].includes(page)) render();
    },
    open: openDesk,
    refresh20: () => pull(true),
    commit,
    caseOf,
    pageTo,
    message,
    erp17: (t, id) => {
      tab = t;
      if (id) product = id;
      pageTo('erp');
    },
    mapAction,
    move,
    saveTrial: (id, r) =>
      commit({ action: 'trial', id, meters: Math.round(r.distance), peak: Math.round(r.peak) }),
    allowDrive: () => can(3) && !Twin.playing && page === 'case' && !failed,
  };
})();
