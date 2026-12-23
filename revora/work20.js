// Không gian quản trị trong dialog chung của gara. Không sao chép dữ liệu phiếu RV.
const Work20 = (() => {
  const pages = {
    overview: ['Tổng quan', 'Home', 'Tiến độ dự án và hoạt động của 12 phòng ban'],
    planner: ['Điều phối dự án', 'CalendarDays', 'Lập kế hoạch AI, theo dõi bàn giao và tải công việc'],
    ai: ['Trung tâm công việc AI', 'Sparkles', 'Sắp xếp ưu tiên và phân công theo tình hình trong ca'],
    shift22: ['Bàn giao ca', 'Workflow', 'Phối hợp giữa các phòng ban · Theo dõi ngoại lệ và kết quả'],
    feed: ['Bảng tin', 'NotepadText', 'Thông báo từ ban quản lý và nhật ký cập nhật'],
    projects: ['Dự án', 'Folder', 'Hồ sơ dịch vụ RV và các dự án nội bộ'],
    tasks: ['Công việc', 'ListChecks', 'Theo dõi người thực hiện, ưu tiên, khối lượng và hạn chót'],
    kanban: ['Kanban công việc', 'Columns', 'Kéo thẻ sang bước tiếp theo hoặc mở thẻ để cập nhật'],
    mine: ['Việc của tôi', 'Square', 'Các đầu việc được giao cho tài khoản của bạn'],
    review: ['Chờ tôi duyệt', 'Pencil', 'Kiểm tra kết quả, phê duyệt hoặc trả lại kèm lý do'],
    chat: ['Chat nội bộ', 'MessageCircle', 'Trao đổi trong kênh chung hoặc kênh dự án'],
    calendar: ['Lịch hạn chót', 'Clock', 'Chọn một ngày để xem dự án và việc đến hạn · Giờ Việt Nam'],
    load: ['Khối lượng việc', 'UsersRound', 'Số giờ dự kiến của các việc chưa được duyệt'],
    products: ['Thành phẩm', 'Box', 'Kết quả đã phê duyệt và xe hoàn thành tại gara'],
    flow: ['Quy trình', 'Workflow', 'Theo dõi luồng xử lý công việc và phiếu dịch vụ'],
    org: ['Sơ đồ tổ chức', 'Org', 'Tài khoản nội bộ và đội ngũ mô phỏng tại 12 phòng ban'],
    reports: [
      'Báo cáo hiệu suất',
      'ChartColumn',
      'Theo hạn công việc · Giờ dự kiến và tỷ lệ hoàn đúng hạn',
    ],
    map: ['Văn phòng 3D', 'Building', 'Chọn phòng ban để chuyển tới vị trí tương ứng trong gara'],
  };
  const paths = {
    Home: 'M3 10 12 3 21 10V22H15V14H9V22H3Z',
    Folder: 'M2 6Q2 4 4 4H9L12 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z',
    Columns: 'M2 4H7V22H2ZM10 4H15V15H10ZM18 4H22V18H18Z',
    Square: 'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3M8 12L11 15L16 9',
    Box: 'M3 7 12 2 21 7V17L12 22 3 17ZM3 7 12 12 21 7M12 12V22',
    Org: 'M9 2H15V7H9ZM12 7V12M5 16V12H19V16M2 16H8V22H2ZM16 16H22V22H16Z',
  };
  const icon = (k) =>
    Object.hasOwn(paths, k)
      ? `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${paths[k]}"/></svg>`
      : glyph(k);
  const labels = { todo: 'Chưa làm', doing: 'Đang làm', review: 'Chờ duyệt', done: 'Hoàn tất' },
    prior = { low: 'Thấp', normal: 'Thường', high: 'Cao' };
  const hues = ['#95a4ba', '#476ad4', '#f7a731', '#13a085'],
    keys = Object.keys(labels);
  let d,
    page,
    q = '',
    status = '',
    who = '',
    pid = '',
    dept = '',
    channel = '',
    month,
    chosen,
    since = '',
    until = '',
    busy = false,
    drag = '',
    scope22 = 'all',
    limit = '';
  const today = () => Team20.day(),
    short = (x) => (x ? x.split('-').reverse().join('/') : 'Chưa hẹn'),
    cash = (x) => Number(x).toLocaleString('vi-VN') + ' ₫';
  const space = (...items) => `<div class="wflex">${items.join('')}</div>`;
  const go = (a, txt, i = '', id = '', cl = '') =>
    `<button type="button" data-w="${a}" data-val="${esc(id)}" class="${cl}">${i ? icon(i) : ''}${txt}</button>`;
  const jump = (key, label) => go('page', label || pages[key][0], '', key, 'wlink');
  const compact = (a, k, name, id = '') =>
    `<button type="button" aria-label="${name}" title="${name}" data-w="${a}" data-val="${id}" class="wicon">${icon(k)}</button>`;
  const tag = (name, cl = '') => `<span class="wtag ${cl}">${esc(name)}</span>`;
  const text = (s) => `<p>${esc(s)}</p>`;
  const panel = (title, body, extra = '') =>
    `<section class="wpanel"><div class="wrow"><h2>${title}</h2>${extra}</div>${body}</section>`;
  const blank = (msg = 'Chưa có dữ liệu phù hợp.') =>
    `<div class="wblank">${icon('ClipboardCheck')}${esc(msg)}</div>`;
  const project = (id) => d.projects.find((p) => p.id === id),
    task = (id) => d.tasks.find((t) => t.id === id),
    user = (id) => d.staff.find((a) => a.id === id);
  const name = (id) => user(id)?.name || 'Chưa phân công',
    unit = (n) => departments[n]?.name || 'Điều hành';
  const tasks = (p) => d.tasks.filter((t) => t.pid === p.id),
    done = (list) => list.filter((t) => t.state === 'done'),
    late = (t) =>
      !['done', 'cancel'].includes(t.state) &&
      t.due &&
      t.due < today() &&
      (t.pid || t.rv || t.milestone || !tasks(t).length || done(tasks(t)).length !== tasks(t).length);
  const hours = (l) => l.reduce((a, t) => a + t.hours, 0);
  const due = (t) =>
    `<span class="${late(t) ? 'wred' : ''}">${late(t) ? 'Quá hạn · ' : ''}${short(t.due)}</span>`;
  const ratio = (l) => (l.length ? Math.round((100 * done(l).length) / l.length) : 0);
  const bar = (pct, i = 1) =>
    `<div class="wmeter"><i style="width:${pct}%;background:${hues[i]}"></i></div>`;
  const pLink = (p) => go('p', esc(p.id + ' · ' + p.name), '', p.id, 'wlink');
  const tLink = (t) => go('t', esc(t.name), '', t.id, 'wlink');
  const person = (id) => (user(id) ? go('user', esc(name(id)), '', id, 'wlink') : 'Cần phân công lại');
  const badge = (t) => tag(labels[t.state], t.state);
  const picker = (label, field, items, val, all) =>
    `<select aria-label="${label}" data-filter="${field}">${all ? option('', all, val) : ''}${items.map(([k, v]) => option(k, v, val)).join('')}</select>`;
  const projects = () => d.projects.map((p) => [p.id, p.id + ' · ' + p.name]);
  const members = () => d.staff.map((a) => [a.id, a.name + ' (@' + a.username + ')']);
  const deps = departments.map((a) => [a.id, a.name]);
  function nav() {
    return (
      Object.entries(pages)
        .map(([k, [title, ic]]) => {
          const count =
            k === 'projects'
              ? d.projects.length
              : k === 'review' && d.lead
                ? d.tasks.filter((t) => t.state === 'review').length
                : null;
          return (
            (k === 'flow' ? '<div class="wgroup">Công ty</div>' : '') +
            `<button type="button" data-w="page" data-val="${k}" ${page === k ? 'aria-current="page"' : ''}>${icon(ic)}<span>${k === 'ai' ? 'Công việc AI' : title}</span>${count != null ? `<b class="${k === 'review' ? 'whot' : ''}">${count}</b>` : ''}</button>`
          );
        })
        .join('') +
      '<div class="wgroup">Gara</div>' +
      [
        ...(d.lead
          ? [
              ['/business#overview', 'Kinh doanh', 'Wallet'],
              ['/business#stock', 'Tồn kho', 'Warehouse'],
              ['/business#wallet', 'Tổng quỹ & thuế', 'Wallet'],
            ]
          : []),
        ['/work', 'Phiếu liên phòng', 'ClipboardList'],
        ...(me.user.role === 'admin'
          ? [
              ...(!demo ? [['/admin#gmail', 'Kết nối Gmail', 'Send']] : []),
              ['/admin#users', 'Tài khoản & quyền', 'ShieldCheck'],
              ['/admin#audit', 'Nhật ký hệ thống', 'History'],
            ]
          : []),
      ]
        .map(([url, label, i]) => link(url, label, i))
        .join('')
    );
  }
  const norm = (v) =>
    String(v)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replaceAll('đ', 'd');
  const match = (...v) => norm(v.join(' ')).includes(norm(q.trim()));
  function list() {
    return d.tasks
      .filter((t) => {
        const p = project(t.pid);
        return (
          (scope22 === 'all' ||
            (scope22 === 'real'
              ? t.link22?.real
              : scope22 === 'sim'
                ? t.link22 && !t.link22.real
                : !t.link22)) &&
          (page !== 'mine' || t.owner === me.user.id) &&
          (page !== 'review' || (t.state === 'review' && (d.lead || t.owner === me.user.id))) &&
          (!status || t.state === status) &&
          (!who || t.owner === who) &&
          (!pid || pid === t.pid) &&
          (dept === '' || t.dept === +dept) &&
          (!limit || late(t)) &&
          (!since || t.due >= since) &&
          (!until || t.due <= until) &&
          match(t.id, t.name, t.desc, t.result, name(t.owner), unit(t.dept), t.pid, p.name, p.customer)
        );
      })
      .sort((a, b) => a.due.localeCompare(b.due));
  }
  function filters() {
    const search = `<label class="wsearch">${icon('Search')}<input aria-label="Tìm kiếm" type="search" placeholder="Tìm tên, mã, biển số…" value="${esc(q)}" data-filter="q"></label>`;
    return `<div class="wfilters">${search}${
      page === 'reports'
        ? picker(
            'Nguồn dữ liệu',
            'scope22',
            [
              ['real', 'Chỉ quy trình vận hành'],
              ['sim', 'Chỉ chuỗi mô phỏng'],
              ['single', 'Việc độc lập'],
              ['all', 'Tất cả dữ liệu'],
            ],
            scope22,
          )
        : ''
    }${page === 'projects' || page === 'products' ? '' : picker('Dự án', 'pid', projects(), pid, 'Tất cả dự án')}${['review', 'projects', 'products', 'kanban', 'reports'].includes(page) ? '' : picker('Trạng thái', 'status', Object.entries(labels), status, 'Mọi trạng thái')}${page === 'mine' || page === 'products' ? '' : picker('Nhân viên', 'who', members(), who, 'Mọi nhân viên')}${page === 'products' ? '' : picker('Phòng ban', 'dept', deps, dept, 'Tất cả phòng')}${page === 'reports' ? `<label>Từ <input type="date" data-filter="since" value="${since}"></label><label>Đến <input type="date" data-filter="until" value="${until}"></label>` : ''}${limit ? tag('Quá hạn', 'high') : ''}${compact('clear', 'RotateCcw', 'Xóa bộ lọc')}</div>`;
  }
  function tile(a, id, title, n, ic, i, caption) {
    return go(
      a,
      `<span class="wstathead"><i style="color:${hues[i]}">${icon(ic)}</i>${title}${icon('ArrowUpRight')}</span><strong>${n}</strong><small>${caption}</small>`,
      '',
      id,
      'wstat',
    );
  }
  function ring(l) {
    const counts = keys.map((k) => l.filter((t) => t.state === k).length);
    let angle = 0;
    const stops = counts
      .map((n, i) => {
        const start = angle;
        angle += (360 * n) / (l.length || 1);
        return hues[i] + ' ' + start + 'deg ' + angle + 'deg';
      })
      .join(',');
    return `<div class="wringwrap"><div class="wring" style="background:${l.length ? 'conic-gradient(' + stops + ')' : '#e4e8f2'}"><div><strong>${ratio(l)}%</strong><small>Hoàn tất</small></div></div><div class="wlegend">${keys.map((k, i) => go('state', `<i style="background:${hues[i]}"></i>${labels[k]} <b>${counts[i]}</b>`, '', k)).join('')}</div></div>`;
  }
  function pRows(ps) {
    return (
      ps
        .map((p, i) => {
          const l = tasks(p);
          return go(
            'p',
            `<i class="wfolder c${i % 4}">${icon(p.rv ? 'Bike' : 'Folder')}</i><div class="wfill"><b>${esc(p.name)}</b><small>${esc(p.stage || unit(p.dept))} · ${esc(p.id)}</small></div><div class="wpercent"><small>${done(l).length}/${l.length} việc</small>${bar(ratio(l), i % 2 ? 3 : 1)}</div>${icon('ChevronRight')}`,
            '',
            p.id,
            'wline',
          );
        })
        .join('') || blank('Tạo dự án hoặc tiếp nhận xe trong gara.')
    );
  }
  function rows(l, detail = false) {
    return (
      l
        .map((t) =>
          go(
            't',
            `<i class="wdot ${t.state}"></i><div class="wfill"><b>${esc(t.name)}</b><small>${esc(t.id + ' · ' + project(t.pid).name)}${detail ? ' · ' + esc(unit(t.dept)) : ''}</small>${liveBar(t)}</div>${detail ? `<div>${esc(name(t.owner))}<small>${t.hours} giờ · ${prior[t.priority]}</small></div>` : ''}${due(t)}${badge(t)}`,
            '',
            t.id,
            'wline',
          ),
        )
        .join('') || blank()
    );
  }
  function timeline(l) {
    return (
      l
        .map(
          (e) =>
            `<div class="wlog"><b>${esc(e.actor)} · ${esc(e.label)}</b><small>${date(e.at)}${e.pid ? ' · ' + esc(e.pid) : ''}</small>${e.note ? text(e.note) : ''}${e.tid ? tLink(task(e.tid)) : e.pid ? pLink(project(e.pid)) : ''}</div>`,
        )
        .join('') || blank()
    );
  }

  function banner22() {
    const pending = d.tasks.filter(Flow22.active),
      issues = pending.filter((t) => t.run?.issue || t.run?.reason);
    return `<section class="dispatch22"><div class="mark22">${icon('Workflow')}</div><div class="wfill"><b>Điều phối liên phòng</b><small>${new Set(pending.map((t) => t.link22.id)).size} quy trình đang mở  ·  ${issues.length} bước cần chú ý</small></div>${go('page', 'Công việc AI', 'Sparkles', 'ai', 'open22')}${d.lead ? go('quick22', 'Chạy thử R3', 'Play', '', 'try22') : ''}${page === 'shift22' ? go('page', 'Dự án', 'Folder', 'projects', 'open22') : go('page', 'Bàn giao ca', 'ClipboardCheck', 'shift22', 'open22')}</section>`;
  }
  function shift22() {
    const list = d.tasks.filter(Flow22.active),
      runs = list.filter((t) => t.run),
      alerts = runs.filter((t) => t.run.issue || t.run.reason || late(t));
    const ready = runs.filter(
      (t) =>
        t.run.ready &&
        t.state === 'doing' &&
        !t.run.issue &&
        !t.run.reason &&
        (d.lead || t.owner === me.user.id),
    );
    const records = d.events.filter((e) =>
      /Bàn giao|vướng|Nghiệm thu|Chuyển việc|Hoàn thành toàn bộ/.test(e.label),
    );
    return (
      banner22() +
      space(
        d.lead ? go('newp', 'Tạo dự án', 'Plus', '', 'wprimary') : '',
        jump('projects', 'Chọn dự án để xếp việc'),
        jump('mine'),
        jump('review'),
      ) +
      `<div class="wsplit">${panel('Cần xử lý · ' + alerts.length, alerts.map((t) => go('t', `<span><b>${esc(t.id + ' · ' + t.name)}</b><small>${esc(t.run.issue || t.run.reason || 'Quá hạn')} · ${esc(name(t.owner))}</small></span>`, 'TriangleAlert', t.id, 'wline')).join('') || blank('Không có bước bị chặn hoặc trễ hạn.'))}${panel('Chờ ghi kết quả · ' + ready.length, rows(ready))}</div>` +
      panel(
        'Quy trình đang mở',
        runs.map((t) => journey22(t, true)).join('') || blank('Chọn Chạy thử R3 để theo dõi một ca mẫu.'),
      ) +
      panel('Nhật ký bàn giao', timeline(records.slice(0, 25)))
    );
  }
  function journey22(t, header = false) {
    const c = t.link22,
      items = d.tasks.filter((v) => v.link22?.id === c.id).sort((a, b) => a.link22.n - b.link22.n);
    const start = items.find((v) => v.run && v.state !== 'done');
    return `<div class="path22">${header ? pLink(project(t.pid)) : ''}<div class="wrow"><b>${c.real ? 'Vận hành' : 'Mô phỏng'} · ${c.id}</b><small>${done(items).length} / ${c.total} bước xong</small></div><div class="steps22">${items.map((v) => go('t', `<b>${v.state === 'done' ? '✓' : v.link22.n}</b> ${esc(departments[v.dept].short)}`, '', v.id, v.state === 'done' ? 'ok22' : v === start ? 'current22' : '')).join('')}</div>${header && start ? space(go('t', esc(start.name), '', start.id, 'wlink'), esc(name(start.owner)), Dispatch21.active(start) ? go('watch21', 'Theo dõi 3D', 'Eye', start.id) : '') + liveBar(start) : ''}</div>`;
  }
  function project22(p) {
    const l = tasks(p),
      current = l.find((t) => Flow22.active(t) && t.run);
    if (current) return journey22(current, true);
    const available = l.filter((t) => t.state !== 'done');
    if (!d.lead || p.state === 'cancel') return '';
    if (available.some((t) => t.state !== 'todo' || t.run))
      return text(
        'Để xếp chuỗi, hãy xử lý các việc đang làm hoặc chờ duyệt trước. Các việc còn lại cần ở trạng thái Chưa làm và chưa chạy 3D.',
      );
    return space(
      go(
        'plan22',
        available.length ? 'Xếp thứ tự bàn giao' : 'Giao việc liên phòng',
        'Workflow',
        p.id,
        'wprimary',
      ),
    );
  }
  function owners22(kind) {
    const people = members().filter(([id]) => !user(id).locked);
    return Flow22.routes[+kind][1]
      .map((n, i) =>
        select(
          'owner' + i,
          i + 1 + '. ' + departments[n].short + ' · ' + Flow22.jobs[n][0],
          people,
          people.find(([id]) => user(id).dept === n)?.[0] || me.user.id,
        ),
      )
      .join('');
  }
  function plan22(p) {
    const todo = tasks(p)
      .filter((t) => t.state !== 'done')
      .sort((a, b) => +a.id.slice(2) - +b.id.slice(2));
    const old = todo.length;
    modal(
      'Giao việc liên phòng · ' + p.id,
      text(p.name) +
        form(
          'flow22',
          select(
            'policy',
            'Chế độ',
            [
              ['real', 'Vận hành · Xác nhận từng kết quả'],
              ...(p.rv ? [] : [['sim', 'Mô phỏng · Tự hoàn thành các bước']]),
            ],
            'real',
          ) +
            text(
              'Vận hành cần tài khoản phụ trách ghi kết quả và quản lý nghiệm thu cuối. Mô phỏng tự đóng các việc trong chuỗi. Không tự giao xe, trừ kho hoặc thu tiền.',
            ) +
            (old
              ? '<input type="hidden" name="kind" value="existing">' +
                todo
                  .map((t) => text(t.id + ' · ' + unit(t.dept) + ' · ' + t.name + ' · ' + name(t.owner)))
                  .join('') +
                memo(
                  'order',
                  'Thứ tự các mã việc, cách nhau bằng dấu phẩy',
                  todo.map((t) => t.id).join(', '),
                )
              : select(
                  'kind',
                  'Mẫu quy trình',
                  Flow22.routes.map(([name, l], i) => [i, name + ' · ' + l.length + ' bước']),
                  0,
                ) +
                '<div class="cfg21" id="owners22">' +
                owners22(0) +
                '</div>' +
                text(
                  'Mỗi bước tạo một thẻ, mặc định 1 giờ kế hoạch và cùng hạn dự án hoặc hôm nay. Nếu chưa có nhân viên của phòng, quản lý được chọn mặc định.',
                )),
          'Bắt đầu điều phối',
          p.id,
        ),
    );
  }
  function controls22(t, can) {
    const c = t.link22,
      r = t.run;
    const link = journey22(t);
    if (t.state === 'done')
      return link + (c.next ? go('t', 'Mở bước kế tiếp', 'ChevronRight', c.next) : '');
    if (t.state === 'review')
      return (
        link +
        (d.lead
          ? space(
              go('approve22', 'Nghiệm thu dự án', 'ClipboardCheck', t.id, 'wprimary'),
              go('redo22', 'Yêu cầu làm lại', 'Pencil', t.id),
            )
          : text('Chờ quản lý nghiệm thu.'))
      );
    return (
      link +
      (!r
        ? text('Đang chờ bước trước hoàn thành.')
        : space(
            go('watch21', 'Theo dõi 3D', 'Eye', t.id),
            d.lead ? go(r.paused ? 'resume' : 'pause', r.paused ? 'Tiếp tục' : 'Tạm dừng', '', t.id) : '',
          )) +
      (r?.issue ? text('Vướng mắc · ' + r.issue) : '') +
      (r?.ready && can && !r.paused && !r.hold
        ? space(
            go('update22', r.issue ? 'Gỡ vướng' : 'Tiến độ / Báo vướng', 'Pencil', t.id),
            r.issue
              ? ''
              : go(
                  'sign22',
                  c.next ? 'Ghi kết quả & chuyển việc' : 'Gửi nghiệm thu',
                  'ClipboardCheck',
                  t.id,
                  'wprimary',
                ),
          )
        : '') +
      (c.real && r && !r.ready
        ? text('Hoạt họa minh họa thao tác. Chờ đến nơi và hết lượt minh họa để cập nhật tiến độ thật.')
        : '') +
      (d.lead
        ? space(
            go('assign22', 'Đổi người phụ trách', 'UsersRound', t.id),
            go('detach22', 'Dừng chuỗi', '', t.id),
          )
        : '')
    );
  }
  function action22(action, t, suggested) {
    const titles = {
      sign22: t.link22.next ? 'Xác nhận và bàn giao' : 'Gửi nghiệm thu',
      assign22: 'Đổi người và chạy lại bước',
      detach22: 'Dừng chuỗi, trả việc chưa xong về thủ công',
      update22: 'Cập nhật tiến độ',
      approve22: 'Nghiệm thu dự án',
      redo22: 'Yêu cầu làm lại bước cuối',
    };
    let fields = text(t.name + ' · ' + name(t.owner));
    if (action === 'sign22' && t.run?.inbox)
      fields += panel('Kết quả từ bước trước', text(task(t.run.inbox.from)?.result || t.run.inbox.title));
    if (action === 'sign22')
      fields += Flow22.jobs[t.dept]
        .slice(1)
        .map(
          (q, i) =>
            `<label class="check22"><input type="checkbox" name="check${i}" required>${esc(q)}</label>`,
        )
        .join('');
    if (action === 'update22')
      fields += select(
        'level',
        'Trạng thái',
        t.run.issue
          ? [['resume', 'Đã gỡ vướng']]
          : [...[0, 25, 50, 75, 90].map((n) => [n, n + '%']), ['blocked', 'Báo vướng mắc']],
        t.run.actual || 0,
      );
    if (action === 'assign22')
      fields += select(
        'owner',
        'Người phụ trách',
        members().filter(([id]) => !user(id).locked),
        suggested || t.owner,
      );
    if (t.result) fields += text(t.result);
    modal(
      titles[action],
      form(
        action,
        fields +
          memo(
            'note',
            action === 'sign22' ? 'Kết quả thực hiện, thông số hoặc mã chứng từ' : 'Ghi chú / lý do',
          ),
        titles[action],
        t.id,
      ),
    );
  }
  function dossier22(p) {
    const l = tasks(p).sort((a, b) =>
      a.link22?.id && a.link22.id === b.link22?.id ? a.link22.n - b.link22.n : a.at - b.at,
    );
    const rows = l
      .map(
        (t) =>
          `<tr><td>${esc(t.id + ' · ' + t.name)}<br>${esc(unit(t.dept))}</td><td>${esc(name(t.owner))}<br>${esc(short(t.due))}</td><td>${t.link22 ? (t.link22.real ? 'Vận hành' : 'Mô phỏng') : 'Độc lập'}<br>${esc(labels[t.state])}</td><td>${esc(t.result || t.run?.issue || '—')}${t.run?.signed ? '<br>' + esc(t.run.signed.name + ' · ' + date(t.run.signed.at)) + '<br>' + esc(t.run.signed.checks.join(' / ')) : ''}</td></tr>`,
      )
      .join('');
    const notes = d.events
      .filter((v) => v.pid === p.id)
      .reverse()
      .map(
        (v) => `<li>${esc([date(v.at), v.tid, v.actor, v.label, v.note].filter(Boolean).join(' · '))}</li>`,
      )
      .join('');
    const body = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>REVORA · ${p.id}</title><style>body{font:14px/1.6 Arial;color:#192c49;max-width:960px;margin:5% auto;padding:12px;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}th,td{padding:8px;text-align:left;vertical-align:top;border:1px solid #cad3e0}th{background:#eef3fa}li,tr{break-inside:avoid}h2{color:#087966}@page{size:A4;margin:16mm}</style><body><b>REVORA MOTO　 /　 BÀN GIAO CA　 ·　 ${date(Date.now())}</b><h1>${esc(p.id + ' · ' + p.name)}</h1>${esc(p.desc)}<p>Chủ trì · ${esc(name(p.owner))}　 Hạn · ${short(p.due)}　 Đã đóng · ${done(l).length}/${l.length}</p><table><tr><th>Hạng mục</th><th>Phụ trách / hạn</th><th>Trạng thái</th><th>Kết quả / xác nhận</th></tr>${rows}</table>${pmReport(p)}<h2>Nhật ký dự án</h2><ol>${notes}</ol><p>Tài liệu nội bộ · Hoạt họa và bước mô phỏng không thay thế biên bản kiểm định, hóa đơn hoặc xác nhận giao xe.</p></body></html>`;
    const a = document.createElement('a');
    a.download = 'REVORA-' + p.id + '-' + today() + '.html';
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/html;charset=utf-8' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  function overview() {
    const l = d.tasks,
      wait = l.filter((t) => t.state === 'review' && (d.lead || t.owner === me.user.id)),
      over = l.filter(late);
    return (
      banner22() +
      `<div class="wstats">${tile('page', 'projects', 'Dự án', d.projects.length, 'Folder', 1, d.projects.filter((p) => p.rv).length + ' phiếu dịch vụ RV')}${tile('page', 'tasks', 'Công việc', l.length, 'ListChecks', 3, done(l).length + ' việc đã hoàn tất')}${tile('page', 'review', 'Chờ duyệt', wait.length, 'Clock', 2, d.lead ? 'Cần bạn kiểm tra' : 'Đã gửi quản lý')}${tile('late', '', 'Quá hạn', over.length, 'TriangleAlert', 0, hours(over) + ' giờ dự kiến')}</div>
 <div class="wsplit">${panel('Tiến độ dự án', pRows(d.projects.slice(0, 4)), jump('projects', 'Xem tất cả →'))}${panel('Trạng thái công việc', ring(l), jump('kanban', 'Kanban →'))}</div>
 <div class="wsplit">${panel(
   'Hạn gần nhất',
   rows(
     l
       .filter((t) => t.state !== 'done')
       .sort((a, b) => a.due.localeCompare(b.due))
       .slice(0, 5),
   ),
   jump('calendar', 'Mở lịch →'),
 )}${panel('Hoạt động gần đây', timeline(d.events.slice(0, 3)), jump('feed', 'Bảng tin →'))}</div>`
    );
  }
  let pmFilter = 'all',
    pmMode = 'cards';
  const pmStats = (p) => Portfolio23.stats(d, p, today(), Team20.day);
  const pmFlag = (x) => x.status !== 'cancel' && x.flags.length > 0;
  const pmLabel = (x) =>
    x.status === 'done'
      ? 'Hoàn tất'
      : x.status === 'cancel'
        ? 'Đã hủy'
        : x.p.stage || (!x.list.length ? 'Lập kế hoạch' : 'Đang thực hiện');
  function projectCards() {
    const items = d.projects
      .map((p) => ({ p, ...pmStats(p) }))
      .filter(
        ({ p, plan, list }) =>
          (!who || who === p.owner) &&
          (dept === '' || +dept === p.dept) &&
          match(
            p.name,
            p.id,
            p.desc,
            p.customer,
            p.stage,
            name(p.owner),
            plan.target,
            ...[...list, ...plan.risks, ...plan.milestones, ...plan.costs].map(
              (x) => x.name + ' ' + x.id + ' ' + (x.ref || ''),
            ),
          ),
      );
    const filters = [
      ['all', 'Tất cả', () => true],
      ['active', 'Đang mở', (x) => x.status === 'active'],
      ['alert', 'Cần chú ý', pmFlag],
      ['done', 'Hoàn tất', (x) => x.status === 'done'],
      ['cancel', 'Đã hủy', (x) => x.status === 'cancel'],
    ];
    const selected = items
      .filter(filters.find((f) => f[0] === pmFilter)[2])
      .sort(
        (a, b) =>
          Number(pmFlag(b)) - Number(pmFlag(a)) ||
          Number(b.plan.priority === 'high') - Number(a.plan.priority === 'high') ||
          (a.p.due || 'z').localeCompare(b.p.due || 'z'),
      );
    const tabs = filters
      .map(([k, s, fn]) =>
        go(
          'pmFilter',
          s + ' <b>' + items.filter(fn).length + '</b>',
          '',
          k,
          k === pmFilter ? 'wprimary' : '',
        ),
      )
      .join('');
    const controls = `<div class="pmTabs">${space(tabs)}${space(go('pmMode', 'Thẻ', 'Folder', 'cards', pmMode === 'cards' ? 'wprimary' : ''), go('pmMode', 'Gantt', 'CalendarDays', 'gantt', pmMode === 'gantt' ? 'wprimary' : ''))}</div>`;
    const rollup = `<section class="pmBanner"><div><small>ĐIỀU HÀNH DỰ ÁN</small><strong>${selected.length} hồ sơ</strong></div>${[
      ['Việc đang mở', (x) => x.open.length],
      ['Mốc chưa đạt', (x) => x.gates.length],
      ['Chi phí ghi nhận', (x) => x.spent],
      ['Ngân sách', (x) => x.budget],
    ]
      .map(([title, fn], i) => {
        const n = selected.reduce((s, x) => s + fn(x), 0);
        return `<div><small>${title}</small><strong>${i > 1 ? cash(n) : n}</strong></div>`;
      })
      .join('')}</section>`;
    return (
      controls +
      rollup +
      (!selected.length
        ? blank('Không có dự án phù hợp.')
        : pmMode === 'gantt'
          ? pmGantt(selected)
          : `<div class="wcards pmGrid">${selected
              .map((x) => {
                const { p, plan, list, pct, gates, spent, budget, open } = x;
                const current = open.find((t) => t.run && t.state === 'doing');
                const border =
                  x.status === 'cancel'
                    ? '#94a3b8'
                    : pmFlag(x)
                      ? '#ed8d32'
                      : x.status === 'done'
                        ? '#05967d'
                        : '#486ee0';
                return `<section class="wpanel" style="--accent:${border}"><div class="wrow"><b>${esc(p.id)}${plan.priority === 'high' ? ' · Ưu tiên cao' : ''}</b>${tag(pmLabel(x), x.status === 'done' ? 'done' : 'doing')}</div>
      <h3>${go('p', esc(p.name), '', p.id, 'wlink')}</h3><small>${esc(unit(p.dept) + ' · ' + name(p.owner))}</small>
      <div class="wrow"><span>${done(list).length}/${list.length} việc</span><b>${pct}%</b></div>${bar(pct, pct === 100 ? 3 : 1)}
      <div class="pmInset"><div class="wrow"><span>Hạn dự án</span>${x.status === 'active' && p.due && p.due < today() ? tag('Quá hạn · ' + short(p.due), 'high') : short(p.due)}</div><div class="wrow"><span>Chi phí</span><b>${cash(spent)}${budget ? ' / ' + cash(budget) : ''}</b></div>
      ${gates.length ? 'Mốc tới · ' + esc(gates[0].name) + ' · ' + short(gates[0].due) : ''}</div>
      ${pmFlag(x) ? space(...x.flags.map((t) => tag(t, 'review'))) : text(plan.target || p.desc)}
      ${space(pLinkButton(p), go('route24', 'Bản đồ', 'Map', p.id), current ? go('watch21', 'Theo dõi 3D', 'Eye', current.id) : open.length && x.status === 'active' ? go('pmAI', 'Phân tích AI', 'Sparkles', p.id) : go('channel', 'Trao đổi', 'MessageCircle', p.id))}</section>`;
              })
              .join('')}</div>`)
    );
  }
  function pmGantt(items) {
    const dates = [
      today(),
      ...items.flatMap((x) => [x.start, x.p.due, ...x.plan.milestones.map((m) => m.due)]),
    ]
      .filter(Boolean)
      .sort();
    const first = Date.parse(dates[0]),
      last = Date.parse(dates.at(-1)),
      span = last - first + 86400000;
    const pos = (s) => (100 * (Date.parse(s) - first)) / span;
    const axis = Array.from({ length: 5 }, (_, i) =>
      short(new Date(first + ((last - first) * i) / 4).toISOString().slice(0, 10)),
    );
    return panel(
      'Lịch dự án',
      `<small>Thanh màu thể hiện kế hoạch. Phần đậm là tỷ lệ việc đã xong. ◆ Mốc bàn giao · Vạch đỏ là hôm nay. Chọn dòng để mở hồ sơ.</small><div class="pmScroll"><div class="pmChart" style="--now:${pos(today())}%"><div class="pmRow"><b>Dự án / tiến độ</b><div class="pmAxis">${(last - first < 5 * 86400000 ? [axis[0], axis[4]] : axis).map((v) => '<small>' + v + '</small>').join('')}</div></div>
    ${items
      .map((x) => {
        const { p, plan, start, pct } = x;
        return go(
          'p',
          `<span>${esc(p.id + ' · ' + p.name)}<small>${short(start)} — ${short(p.due)}　·　${pct}%</small></span><span class="pmTrack">${p.due && start <= p.due ? `<i style="left:${pos(start)}%;width:${pos(p.due) - pos(start) + 8640000000 / span}%;--ink:${pmFlag(x) ? '#e88a28' : x.status === 'done' ? '#0a9d84' : '#426ad4'}"><b style="width:${pct}%"></b></i>` : 'Chưa có khoảng ngày hợp lệ'}${plan.milestones.map((m) => `<em style="left:${pos(m.due)}%" title="${esc(m.name + ' · ' + short(m.due))}">${x.pending(m) ? '◆' : '✓'}</em>`).join('')}</span>`,
          '',
          p.id,
          'pmRow',
        );
      })
      .join('')}</div></div>`,
    );
  }
  // Bảng điều phối dự án V26
  const canMove24 = (p) =>
    d.lead && p.state !== 'cancel' && (!p.rv || p.owner) && Planner24.sequence(d, p.id).length;
  function dashboard24() {
    const now = today(),
      model = Intelligence23.analyze(d, me.user.id, now);
    const all = d.projects.map((p) => ({ p, ...pmStats(p) })).filter((x) => x.status !== 'cancel');
    const active = all.filter((x) => x.status === 'active');
    const warnings = all.filter(pmFlag).sort((a, b) => b.flags.length - a.flags.length);
    const running = active.filter((x) => x.open.some((t) => t.link22));
    const header = `<section class="hero24"><div><small>REVORA　/　ĐIỀU PHỐI LIÊN PHÒNG</small><h2>Kế hoạch ngày ${short(now)}</h2><p>${active.length} dự án đang mở · ${model.rows.filter((x) => x.late).length} việc quá hạn · ${model.rows.filter((x) => x.review).length} kết quả chờ duyệt</p>${space(d.lead ? go('brief24', 'Lập kế hoạch AI', 'Sparkles', '', 'wprimary') : '', go('page', 'Xem dự án', 'Folder', 'projects'))}</div>
    <div class="dial24" style="--p:${ratio(active.flatMap((x) => x.list))}%"><div><strong>${ratio(active.flatMap((x) => x.list))}%</strong><small>việc đã xong</small></div></div></section>`;
    const tracks = running
      .map(({ p, list, open }) => {
        const t = open.find((t) => t.run) || open[0],
          l = list
            .filter((v) => v.link22?.id === t.link22?.id && v.link22)
            .sort((a, b) => a.link22.n - b.link22.n);
        if (!l.length) return '';
        return `<article class="track24"><div class="wrow">${pLink(p)}${tag(t.link22.real ? 'Vận hành' : 'Mô phỏng', t.link22.real ? 'done' : 'doing')}</div>
       <div class="dots24">${l.map((v) => go('t', '<b>' + (v.state === 'done' ? '✓' : v.link22.n) + '</b>' + esc(departments[v.dept].short), '', v.id, v.state === 'done' ? 'passed24' : v === t ? 'now24' : '')).join('')}</div>
       ${space(tLink(t), esc(name(t.owner)), badge(t))}${liveBar(t)}
       ${space(Dispatch21.active(t) ? go('watch21', 'Theo dõi 3D', 'Eye', t.id, 'wprimary') : '', canMove24(p) ? go('reschedule24', 'Xếp lại lịch', 'CalendarDays', p.id) : '', go('channel', 'Trao đổi', 'MessageCircle', p.id))}</article>`;
      })
      .join('');
    const warns = warnings
      .map(
        (x) =>
          `<div class="warn24">${pLink(x.p)}${space(...x.flags.map((s) => tag(s, 'review')))}${x.open.length ? go('pmAI', 'Xem việc ưu tiên →', '', x.p.id, 'wlink') : ''}</div>`,
      )
      .join('');
    const load = Planner24.load(d, now),
      roster = Planner24.people(d);
    const table = `<div class="scroll24"><table class="heat24"><thead><tr><th>Nhân viên</th>${Array.from({ length: 7 }, (_, i) => '<th>' + (!i ? 'Hôm nay' : short(Planner24.dayAfter(now, i)).slice(0, 5)) + '</th>').join('')}</tr></thead><tbody>${roster
      .map(
        (a) =>
          '<tr><th>' +
          person(a.id) +
          '</th>' +
          Array.from({ length: 7 }, (_, i) => {
            const h = load.get(a.id, i);
            return `<td class="${h >= 8 ? 'full24' : h > 4 ? 'medium24' : h ? 'light24' : ''}">${h ? go('workload24', h + 'h', '', a.id + '|' + i) : '—'}</td>`;
          }).join('') +
          '</tr>',
      )
      .join('')}</tbody></table></div>`;
    return (
      header +
      `<div class="duo24">${panel('Chuỗi bàn giao · ' + running.length, tracks || text('Chưa có chuỗi đang chạy. Chọn Lập kế hoạch AI để tạo dự án và giao việc.') + go('page', 'Mở bàn giao ca', 'Workflow', 'shift22'))}${panel('Cần chú ý · ' + warnings.length, warns || text('Chưa có cảnh báo.'))}</div>` +
      panel(
        'Tải dự kiến trong 7 ngày',
        text(
          'Ước tính theo hạn của việc đang làm và chưa làm. Việc trễ được tính từ hôm nay, phần vượt 8 giờ chuyển sang ngày sau. Chọn số giờ để mở công việc hoặc chọn tên để xem hồ sơ.',
        ) + table,
        go('page', 'Khối lượng việc', 'UsersRound', 'load'),
      )
    );
  }
  function brief24() {
    if (!d.lead) return;
    modal(
      'Lập kế hoạch AI',
      text(
        'Nhập yêu cầu của khách hoặc tên dự án. Hệ thống sẽ đề xuất quy trình, người phụ trách và hạn từng bước để bạn duyệt.',
      ) +
        form(
          'suggest24',
          field(
            'name',
            'Tên dự án hoặc yêu cầu',
            '',
            'text',
            'required placeholder="Ví dụ: Nâng cấp phụ kiện Yamaha R3 · ca 02"',
          ) +
            select(
              'kind',
              'Quy trình',
              [
                ['auto', 'Đề xuất từ tên dự án'],
                ...Flow22.routes.map(([n, list], i) => [i, n + ' · ' + list.length + ' bước']),
              ],
              'auto',
            ) +
            field(
              'budget',
              'Ngân sách (₫) · 0 nếu chưa đặt',
              0,
              'number',
              'required min="0" max="1000000000000"',
            ) +
            select('priority', 'Ưu tiên', Object.entries(prior), 'normal') +
            select(
              'policy',
              'Cách thực hiện',
              [
                ['real', 'Vận hành · Ký xác nhận từng bước'],
                ['sim', 'Mô phỏng · Tự chạy và chuyển việc trên bản đồ 3D'],
              ],
              'real',
            ) +
            memo(
              'target',
              'Tiêu chí nghiệm thu',
              'Hoàn thành các hạng mục, đối chiếu kết quả và bàn giao hồ sơ.',
            ),
          'Xem đề xuất',
        ),
    );
  }
  let draft24;
  const hidden24 = (k, v) => `<input type="hidden" name="${k}" value="${esc(v)}">`;
  function suggest24(f) {
    const b = Object.fromEntries(new FormData(f));
    b.name = b.name.trim();
    if (!b.name || !b.target.trim()) {
      f.querySelector('.error').textContent = 'Hãy điền tên và tiêu chí.';
      return;
    }
    if (b.kind === 'auto') b.kind = String(Planner24.classify(b.name));
    draft24 = b;
    const route = Flow22.routes[+b.kind],
      people = Planner24.people(d);
    let steps;
    try {
      steps = Planner24.schedule(d, today(), +b.kind);
    } catch (e) {
      f.querySelector('.error').textContent = e.message;
      return;
    }
    const grid = steps
      .map(
        (x, i) =>
          `<article class="step24"><div><small>${i + 1} · ${esc(unit(x.dept))}</small><strong>${esc(x.name)}</strong></div>${select(
            'owner' + i,
            'Phụ trách',
            people
              .filter((a) => Planner24.allowed(a, x.dept))
              .map((a) => [a.id, a.name + (a.dept !== x.dept ? ' · Quản lý' : '')]),
            x.owner,
          )}${field('hours' + i, 'Giờ', x.hours, 'number', 'required min="1" max="8"')}<div id="slot24_${i}"></div></article>`,
      )
      .join('');
    const hidden = Object.entries(b)
      .map(([k, v]) => hidden24(k, v))
      .join('');
    modal(
      'Duyệt kế hoạch · ' + route[0],
      text(b.name + ' · ' + cash(b.budget) + ' · Ưu tiên ' + prior[b.priority]) +
        text(b.target) +
        form(
          'launch24',
          hidden +
            hidden24('signature', '') +
            go('optimize24', 'Tính lại phân công theo số giờ', 'Sparkles') +
            '<div class="grid24">' +
            grid +
            '</div><div id="estimate24"></div>' +
            field('due', 'Hạn cam kết với khách', steps.at(-1).due, 'date') +
            text(
              '8 giờ kế hoạch mỗi ngày, tính cả cuối tuần. Giờ dự kiến không trì hoãn hoạt họa. Màu cam đánh dấu quản lý phụ trách thay phòng. Hai mốc giữa và cuối sẽ theo kết quả của bước tương ứng.',
            ) +
            text(
              b.policy === 'real'
                ? 'Vận hành cần người thực hiện ghi kết quả và quản lý duyệt cuối.'
                : 'Mô phỏng tự hoàn tất, không tạo hóa đơn hay trừ tồn kho.',
            ),
          b.policy === 'real' ? 'Giao việc vận hành' : 'Bắt đầu mô phỏng 3D',
        ) +
        go('back24', 'Sửa yêu cầu', 'Pencil'),
    );
    update24(dlg.querySelector('[data-wform="launch24"]'));
  }
  function update24(f) {
    const b = Object.fromEntries(new FormData(f)),
      info = f.querySelector('#estimate24'),
      submit = f.querySelector('[type="submit"]');
    try {
      const steps = Planner24.schedule(d, today(), +b.kind, b);
      steps.forEach((x, i) => {
        f.querySelector('#slot24_' + i).innerHTML =
          tag(short(x.due), x.sub ? 'review' : 'done') +
          '<small>' +
          x.used +
          'h đã xếp · ' +
          (8 - x.end) +
          'h sau bước</small>';
      });
      const latest = steps.at(-1).due;
      f.elements.namedItem('signature').value = Planner24.signature(steps);
      submit.disabled = b.due < latest;
      info.innerHTML =
        space(
          tag(hours(steps) + ' giờ dự kiến', 'doing'),
          tag('Xong sớm nhất ' + short(latest), 'done'),
          submit.disabled ? go('due24', 'Dùng hạn đề xuất', 'CalendarDays', latest) : '',
        ) + (submit.disabled ? text('Hạn đang chọn quá sớm. Hãy điều chỉnh trước khi giao.') : '');
    } catch (e) {
      info.innerHTML = text(e.message);
      submit.disabled = true;
    }
  }
  function reschedule24(p) {
    const old = Planner24.sequence(d, p.id);
    let steps;
    try {
      steps = Planner24.schedule(d, today(), 0, {}, old);
    } catch (e) {
      return modal('Chưa thể xếp lại', text(e.message) + go('p', 'Về hồ sơ', '', p.id));
    }
    if (!steps.length) return;
    const due = [steps.at(-1).due, p.due || ''].sort().at(-1);
    modal(
      'Xếp lại lịch · ' + p.id,
      text(p.name + ' · Hạn hiện tại ' + short(p.due)) +
        text(
          'Giữ người và thứ tự công việc. Hệ thống tính lại các bước chưa hoàn tất từ hôm nay theo số giờ kế hoạch, kể cả bước đang làm. Mốc tự động đi theo hạn của bước. Mốc thủ công giữ nguyên.',
        ) +
        steps
          .map(
            (x, i) =>
              `<div class="warn24">${tLink(old[i])}${esc(name(x.owner))} · ${x.hours}h${space(tag(short(old[i].due)), '→', tag(short(x.due), 'done'))}</div>`,
          )
          .join('') +
        form(
          'replan24',
          hidden24('signature', Planner24.signature(steps)) +
            field('due', 'Hạn cam kết mới', due, 'date', 'required min="' + steps.at(-1).due + '"') +
            memo('note', 'Lý do điều chỉnh gửi vào chat dự án'),
          'Xác nhận đổi lịch',
          p.id,
        ),
    );
  }
  function calendar24(p) {
    const x = pmStats(p),
      lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//REVORA MOTO//V26//VI', 'CALSCALE:GREGORIAN'];
    const safe = (s) =>
      String(s)
        .replaceAll('\\', '\\\\')
        .replaceAll(',', '\\,')
        .replaceAll(';', '\\;')
        .replace(/\r\n|\r|\n/g, '\\n');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    for (const r of [p, ...x.open, ...x.gates, ...x.risks].filter((r) => r.due)) {
      lines.push(
        'BEGIN:VEVENT',
        'UID:' + p.id + '-' + r.id + '@revora.local',
        'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + r.due.replaceAll('-', ''),
        'DTEND;VALUE=DATE:' + Planner24.dayAfter(r.due, 1).replaceAll('-', ''),
        'SUMMARY:' +
          safe(p.id + ' · ' + (r.solution ? 'Rủi ro · ' : r.tid !== undefined ? 'Mốc · ' : '') + r.name),
        'DESCRIPTION:' + safe(name(r.owner) + ' · ' + p.name),
        'TRANSP:TRANSPARENT',
        'END:VEVENT',
      );
    }
    lines.push('END:VCALENDAR');
    const wrap = (line) => {
      let out = '',
        n = 0;
      for (const c of line) {
        const bytes = new TextEncoder().encode(c).length;
        if (n + bytes > 74) {
          out += '\r\n ';
          n = 1;
        }
        out += c;
        n += bytes;
      }
      return out;
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([lines.map(wrap).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }),
    );
    a.download = 'REVORA-' + p.id + '.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }

  function pmDetail(p) {
    const x = pmStats(p),
      { plan, budget, spent, open } = x;
    const can = d.lead && p.state !== 'cancel';
    const add = (op, title) =>
      can ? go('pmManage', title, op === 'setup' ? 'Pencil' : 'Plus', p.id + '|' + op) : '';
    const close = (op, title, r) => go('pmManage', title, 'Check', p.id + '|' + op + '|' + r.id);
    const outcome = (r) => (r.closed ? text(r.by + ' · ' + date(r.closed) + ' · ' + r.note) : '');
    const budgetPanel = panel(
      'Kế hoạch & ngân sách',
      space(
        tag('Ưu tiên ' + prior[plan.priority], plan.priority),
        tag('Từ ' + short(x.start)),
        plan.baseline24 ? tag('Hạn gốc ' + short(plan.baseline24)) : '',
        ...x.flags.map((v) => tag(v, 'review')),
      ) +
        (plan.target ? text(plan.target) : '') +
        `<div class="pmInset"><div class="wrow"><b>Đã chi ${cash(spent)}</b>${budget ? cash(budget) : 'Chưa đặt ngân sách'}</div>${budget ? bar(Math.min(100, (100 * spent) / budget), spent > budget ? 2 : 3) + text((budget < spent ? 'Vượt mức ' : 'Còn lại ') + cash(Math.abs(budget - spent))) : ''}</div>` +
        (open.length && p.state !== 'cancel'
          ? go('pmAI', 'Phân tích ' + open.length + ' việc đang mở', 'Sparkles', p.id)
          : ''),
      add('setup', 'Kế hoạch'),
    );
    const box = (title, items, op, btn, fn) =>
      panel(
        title,
        items
          .map(
            (r) => `<article class="pmItem"><strong>${esc(r.name)}</strong>${fn(r)}${outcome(r)}</article>`,
          )
          .join('') || `<small>Chưa có dữ liệu.</small>`,
        add(op, btn),
      );
    const responsible = (r) => text(name(r.owner) + ' · ' + short(r.due));
    return (
      `<div class="pmDetail">` +
      budgetPanel +
      box(
        'Mốc bàn giao',
        plan.milestones.slice().sort((a, b) => a.due.localeCompare(b.due)),
        'milestone',
        'Thêm mốc',
        (r) =>
          responsible(r) +
          space(
            r.tid && task(r.tid) ? tLink(task(r.tid)) : '',
            !x.pending(r)
              ? tag('Đã đạt', 'done')
              : r.closed
                ? tag('Việc đã mở lại', 'high')
                : r.tid && task(r.tid)?.state !== 'done'
                  ? tag('Đợi duyệt việc', 'review')
                  : can
                    ? close('sign', 'Xác nhận', r)
                    : tag('Chờ xác nhận'),
          ),
      ) +
      box(
        'Rủi ro · ' + x.risks.length + ' mở',
        plan.risks,
        'risk',
        'Thêm rủi ro',
        (r) =>
          responsible(r) +
          text(r.solution) +
          space(
            tag(prior[r.severity], r.severity),
            r.closed
              ? tag('Đã xử lý', 'done')
              : p.state !== 'cancel' && (can || me.user.id === r.owner)
                ? close('resolve', 'Xử lý', r)
                : tag('Đang mở', 'review'),
          ),
      ) +
      box(
        'Sổ chi phí',
        plan.costs,
        'cost',
        'Ghi chi phí',
        (r) =>
          text(
            r.category +
              ' · ' +
              cash(r.amount) +
              ' · ' +
              r.actor +
              ' · ' +
              date(r.at) +
              (r.ref ? ' · ' + r.ref : ''),
          ) + (r.closed ? tag('Đã hủy', 'high') : can ? close('void', 'Hủy khoản chi', r) : ''),
      ) +
      '</div>'
    );
  }

  function pmManage(key) {
    const [id, op, item = ''] = key.split('|'),
      p = project(id),
      { plan, start, budget, list } = pmStats(p);
    const titles = {
      setup: 'Kế hoạch dự án',
      milestone: 'Thêm mốc bàn giao',
      risk: 'Ghi nhận rủi ro',
      cost: 'Ghi chi phí',
      void: 'Hủy khoản chi',
      sign: 'Xác nhận mốc',
      resolve: 'Đóng rủi ro',
    };
    const amount = 'required min="0" max="1000000000000" step="1"';
    const people = members().filter(([id]) => !user(id).locked);
    const assign = () =>
      select('owner', 'Người phụ trách', people, p.owner || me.user.id) +
      field('due', 'Thời hạn', p.due || today(), 'date');
    let fields = `<input type="hidden" name="op" value="${op}"><input type="hidden" name="item" value="${item}">`;
    if (op === 'setup')
      fields +=
        field('start', 'Bắt đầu', start, 'date') +
        select('priority', 'Ưu tiên', Object.entries(prior), plan.priority) +
        field('budget', 'Ngân sách (₫) · 0 nếu chưa đặt', budget, 'number', amount) +
        memo('target', 'Mục tiêu và tiêu chí nghiệm thu', plan.target || '', '');
    else if (op === 'cost')
      fields +=
        field('name', 'Nội dung chi') +
        select(
          'category',
          'Nhóm chi',
          Portfolio23.types.map((s) => [s, s]),
          'Vật tư',
        ) +
        field('amount', 'Số tiền (₫)', '', 'number', amount.replace('min="0"', 'min="1"')) +
        field('ref', 'Mã chứng từ (nếu có)', '', 'text', '') +
        text('Khoản chi theo dõi nội bộ, không tự ghi hóa đơn hoặc trừ tồn kho.');
    else if (op === 'risk')
      fields +=
        field('name', 'Rủi ro') +
        assign() +
        select('severity', 'Mức ảnh hưởng', Object.entries(prior), 'normal') +
        memo('solution', 'Biện pháp xử lý');
    else if (op === 'milestone')
      fields +=
        field('name', 'Tên mốc') +
        assign() +
        select(
          'tid',
          'Công việc cần hoàn tất',
          [['none', 'Không ràng buộc'], ...list.map((t) => [t.id, t.id + ' · ' + t.name])],
          'none',
        );
    else
      fields +=
        text([...plan.milestones, ...plan.risks, ...plan.costs].find((r) => r.id === item).name) +
        memo('note', op === 'void' ? 'Lý do hủy · lưu lại lịch sử' : 'Kết quả và bằng chứng');
    modal(
      titles[op] + ' · ' + id,
      form('pm23', fields, item ? titles[op] : 'Lưu vào dự án', id) + go('p', 'Quay lại hồ sơ', '', id),
    );
  }
  function pmReport(p) {
    const x = pmStats(p),
      { plan, budget, spent } = x;
    const block = (title, list) =>
      '<h3>' +
      title +
      '</h3><ol>' +
      list
        .map(
          (r) =>
            '<li>' +
            esc(
              [
                r.name,
                r.amount
                  ? cash(r.amount) + ' · ' + r.category + ' · ' + r.ref
                  : name(r.owner) + ' · ' + short(r.due),
                r.tid,
                r.severity && prior[r.severity],
                r.solution,
                r.actor,
                date(r.at),
                r.closed
                  ? (r.amount ? 'Đã hủy' : r.tid && x.pending(r) ? 'Việc mở lại' : 'Đã xác nhận') +
                    ' · ' +
                    r.by +
                    ' · ' +
                    date(r.closed) +
                    ' · ' +
                    r.note
                  : r.amount
                    ? 'Đã ghi'
                    : 'Đang mở',
              ]
                .filter(Boolean)
                .join(' · '),
            ) +
            '</li>',
        )
        .join('') +
      '</ol>';
    return (
      '<h2>Kế hoạch và chi phí</h2>' +
      text(short(x.start) + ' · Ưu tiên ' + prior[plan.priority] + ' · ' + (plan.target || '')) +
      text('Ngân sách ' + cash(budget) + ' · Thực chi ' + cash(spent)) +
      text(x.flags.join(' • ')) +
      block('Mốc bàn giao', plan.milestones) +
      block('Rủi ro', plan.risks) +
      block('Chi phí nội bộ', plan.costs)
    );
  }

  const pLinkButton = (p) => go('p', 'Chi tiết', 'ArrowUpRight', p.id, 'wprimary');
  function kanban(l) {
    return `<div class="wboard">${keys
      .map((k, i) => {
        const subset = l.filter((t) => t.state === k);
        return `<div data-drop="${k}" class="wcol"><div class="wrow"><i class="wdot ${k}"></i><b class="wfill">${labels[k]}</b>${subset.length}</div>${subset.map((t) => `<button type="button" class="wcard" data-w="t" data-val="${t.id}" draggable="${!t.link22 && !Dispatch21.active(t) && (d.lead || t.owner === me.user.id)}"><span class="wrow">${t.id}${tag(prior[t.priority], t.priority)}</span><b>${esc(t.name)}</b><small>${esc(project(t.pid).name)}</small><small>${esc(name(t.owner))} · ${t.hours} giờ</small>${due(t)}${liveBar(t)}</button>`).join('') || blank('Chưa có việc')}</div>`;
      })
      .join('')}</div>`;
  }

  const form = (action, fields, buttonText, id = '', extra = '') =>
    `<form data-wform="${action}" data-val="${esc(id)}" ${extra}>${fields}<div class="error" role="alert"></div><button class="wprimary" type="submit">${icon('Send')}${buttonText}</button></form>`;
  const field = (k, title, val = '', type = 'text', opts = 'required') =>
    `<label>${title}<input name="${k}" type="${type}" value="${esc(val)}" maxlength="120" ${opts}></label>`;
  const select = (k, title, items, v) =>
    `<label>${title}<select name="${k}" ${k === 'pid' ? '' : 'required'}>${items.map(([id, t]) => option(id, t, v)).join('')}</select></label>`;
  const memo = (k, title, val = '', req = 'required') =>
    `<label>${title}<textarea name="${k}" rows="3" maxlength="1200" ${req}>${esc(val)}</textarea></label>`;
  const channels = () => [['', 'Kênh chung'], ...projects()];
  function board() {
    if (page === 'feed')
      return `<div class="wsplit"><div>${d.lead ? panel('Thông báo mới', form('post', select('pid', 'Gắn với dự án', channels(), '') + memo('text', 'Nội dung'), 'Đăng tin')) : ''}${panel('Thông báo', d.feed.map((e) => `<div class="wlog"><b>${esc(e.actor)}</b><small>${date(e.at)}</small>${text(e.text)}${e.pid ? pLink(project(e.pid)) : ''}</div>`).join('') || blank())}</div>${panel('Nhật ký công việc', timeline(d.events.filter((e) => e.label !== 'Gửi tin nhắn').slice(0, 40)))}</div>`;
    const p = project(channel);
    return panel(
      'Kênh trao đổi',
      space(picker('Kênh dự án', 'channel', channels(), channel), p ? pLink(p) : '') +
        form(
          'chat',
          memo('text', 'Tin nhắn') + `<input name="pid" type="hidden" value="${esc(channel)}">`,
          'Gửi tin',
        ) +
        `<div class="wmessages">${messages()}</div>`,
      tag(demo ? 'Trình duyệt này' : 'Cập nhật mỗi 5 giây', 'done'),
    );
  }
  function messages() {
    return (
      d.chat
        .filter((e) => e.pid === channel)
        .map(
          (e) =>
            `<div class="wmsg ${e.uid === me.user.id ? 'wself' : ''}"><b>${esc(e.actor)}</b> · ${date(e.at)}${text(e.text)}</div>`,
        )
        .join('') || blank('Kênh chưa có tin nhắn.')
    );
  }
  function calendar() {
    let [y, m] = month.split('-').map(Number);
    const count = new Date(y, m, 0).getDate(),
      offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const items = [
      ...d.tasks,
      ...d.projects,
      ...d.projects
        .filter((p) => p.state !== 'cancel')
        .flatMap((p) => {
          const x = pmStats(p);
          return [...x.gates, ...x.risks].map((r) => ({
            ...r,
            id: p.id,
            dept: p.dept,
            stage: r.severity ? 'Rủi ro' : 'Mốc bàn giao',
            milestone: true,
          }));
        }),
    ];
    const grid =
      ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((s) => '<b>' + s + '</b>').join('') +
      '<span></span>'.repeat(offset) +
      Array.from({ length: count }, (_, i) => {
        const id = month + '-' + String(i + 1).padStart(2, '0'),
          l = items.filter((t) => t.due === id);
        return go(
          'day',
          `<b>${i + 1}</b>${l.length ? tag(l.length, l.some(late) ? 'high' : 'doing') : ''}`,
          '',
          id,
          chosen === id ? 'wprimary' : today() === id ? 'wtoday' : '',
        );
      }).join('');
    const l = items.filter((t) => t.due === chosen);
    return `<div class="wsplit">${panel('Tháng ' + m + ' / ' + y, `<div class="wcal">${grid}</div>`, space(compact('month', 'ChevronLeft', 'Tháng trước', -1), go('day', 'Hôm nay', '', today()), compact('month', 'ChevronRight', 'Tháng sau', 1)))}${panel(short(chosen), l.map((t) => `<div class="wlog">${t.pid ? tLink(t) : pLink(t)}<small>${esc(name(t.owner))} · ${esc(unit(t.dept))}</small>${t.pid ? badge(t) : tag(t.stage || 'Dự án')}</div>`).join('') || blank('Không có hạn trong ngày này.'))}</div>`;
  }
  function performance(l, report) {
    const timely = (l) => done(l).filter((t) => Team20.day(t.closed) <= t.due).length;
    const group = report ? departments : d.staff;
    const table = group
      .map((a) => {
        const items = l.filter((t) => (report ? t.dept === a.id : t.owner === a.id)),
          open = items.filter((t) => t.state !== 'done');
        const pct = ratio(items);
        return `<tr><td>${report ? go('dept', esc(a.name), '', a.id, 'wlink') : person(a.id)}<small>${report ? a.code : esc(unit(a.dept)) + (a.locked ? ' · Đã khóa' : '')}</small></td><td>${items.length}</td><td>${done(items).length}</td><td>${timely(items)}</td><td>${items.filter(late).length}</td><td>${hours(open)} / ${hours(items)}</td><td>${pct}% ${bar(pct, 3)}</td></tr>`;
      })
      .join('');
    return (
      (report
        ? `<div class="wsplit">${panel('Phân bố theo trạng thái', ring(l))}${panel('Kết quả trong bộ lọc', text(timely(l) + ' / ' + done(l).length + ' việc hoàn thành đúng hạn') + text(l.filter(late).length + ' việc còn quá hạn') + text(hours(l) + ' giờ kế hoạch · ' + hours(done(l)) + ' giờ thuộc các việc đã duyệt') + go('csv', 'Xuất chi tiết CSV', 'Download', '', 'wprimary'))}</div>`
        : '') +
      panel(
        report ? 'Hiệu suất theo phòng ban' : 'Phân bổ theo nhân viên',
        `<div class="wscroll"><table><thead><tr>${[report ? 'Phòng ban' : 'Tài khoản', 'Số việc', 'Đã duyệt', 'Đúng hạn', 'Quá hạn', 'Giờ còn / tổng', 'Tiến độ'].map((t) => '<th>' + t + '</th>').join('')}</tr></thead><tbody>${table}</tbody></table></div>`,
      )
    );
  }
  function products() {
    const vehicles = d.projects.filter(
      (p) =>
        ['ready', 'pickup', 'home', 'delivery', 'done'].includes(p.state) &&
        match(p.name, p.id, p.customer),
    );
    return (
      panel(
        'Xe đã hoàn thành · ' + vehicles.length,
        vehicles.length ? pRows(vehicles) : blank('Xe xuất hiện sau khi kiểm định và thanh toán.'),
      ) +
      panel(
        'Kết quả đã duyệt',
        done(list())
          .sort((a, b) => b.closed - a.closed)
          .map(
            (t) =>
              `<div class="wlog">${tLink(t)}${text(t.result)}<small>${esc(name(t.owner))} · ${date(t.closed)} · ${esc(t.reviewer || 'Dữ liệu mẫu')}</small>${pLink(project(t.pid))}</div>`,
          )
          .join('') || blank(),
      )
    );
  }
  const room = (n) => go('room', 'Mở phòng 3D', 'MapPin', n);
  function org(map) {
    return (
      (map
        ? space(go('map', 'Toàn cảnh gara', 'Map', '', 'wprimary'), jump('projects', 'Chọn xe theo dự án'))
        : panel(
            'Ban điều hành',
            space(...d.staff.filter((a) => a.role !== 'staff').map((a) => person(a.id))),
            me.user.role === 'admin' ? link('/admin#users', 'Quản lý tài khoản', 'Settings') : '',
          )) +
      `<div class="wcards">${departments
        .map((a) => {
          const people = d.staff.filter((u) => u.dept === a.id);
          return panel(
            esc(a.name),
            `<div class="wstrip" style="background:${a.color}"></div>${text(a.desc)}<small>${esc(a.uniform)} · ${d.tasks.filter((t) => t.dept === a.id && t.state !== 'done').length} việc mở</small>${people.length ? space(...people.map((u) => person(u.id))) : '<small>Chưa gán tài khoản</small>'}${space(go('dept', 'Chi tiết', '', a.id), room(a.id))}`,
            tag(a.code),
          );
        })
        .join('')}</div>`
    );
  }
  function flow() {
    return (
      panel(
        'Duyệt công việc',
        keys
          .map((k, i) =>
            go(
              'state',
              `<i class="wdot ${k}"></i><b>${labels[k]}</b><div class="wfill">${['Quản lý giao việc, đặt người thực hiện và hạn.', 'Người thực hiện cập nhật và nộp kết quả.', 'Quản lý duyệt hoặc trả về kèm lý do.', 'Lưu kết quả vào Thành phẩm.'][i]}</div>${d.tasks.filter((t) => t.state === k).length}${icon('ChevronRight')}`,
              '',
              k,
              'wline',
            ),
          )
          .join(''),
        jump('kanban', 'Kanban →'),
      ) +
      panel(
        'Phiếu dịch vụ trên mô hình 3D',
        text(
          'Chọn một công đoạn để mở phòng phụ trách. Trạng thái xe được cập nhật từ hồ sơ RV, độc lập với duyệt việc nội bộ.',
        ) +
          space(
            ...[
              'booked',
              'diag',
              'pricing',
              'consent',
              'parts',
              'repair',
              'wash',
              'qc',
              'bill',
              'ready',
              'done',
            ].map((k) => go('room', esc(Hub16.states[k][0]), 'ChevronRight', Hub16.dep(k))),
          ) +
          pRows(d.projects.filter((p) => p.rv)),
        link('/work', 'Phiếu liên phòng', 'Workflow'),
      )
    );
  }
  function content() {
    if (page === 'planner') return dashboard24();
    if (page === 'ai') return ai23.content();
    const l = list();
    switch (page) {
      case 'shift22':
        return shift22();
      case 'overview':
        return overview();
      case 'projects':
        return projectCards();
      case 'kanban':
        return banner22() + kanban(l);
      case 'calendar':
        return calendar();
      case 'load':
      case 'reports':
        return performance(l, page === 'reports');
      case 'products':
        return products();
      case 'flow':
        return banner22() + flow();
      case 'org':
      case 'map':
        return org(page === 'map');
      case 'feed':
      case 'chat':
        return board();
      default:
        return panel(l.length + ' công việc', rows(l, true), jump('kanban', 'Xem Kanban →'));
    }
  }
  function render() {
    const [title, , sub] = pages[page],
      canEdit =
        d.lead && ['projects', 'overview', 'kanban', 'tasks', 'mine', 'calendar', 'load'].includes(page);
    const scroll = el('.wmenu')?.scrollTop || 0;
    document.title = title + ' · REVORA Work';
    root.innerHTML = `<div class="w20"><div class="wrail"><div class="wbrand"><i>R</i><div>REVORA Work<small>Quản lý dự án · MOTO</small></div>${compact('menu', 'X', 'Đóng danh mục')}</div><div class="wmenu">${nav()}</div>${go('account', avatar(me.user) + `<span>${esc(me.user.name)}<small>${esc(me.roles[me.user.role])}</small></span>`, '', '', 'waccount')}</div>
 <div class="wmain"><div class="whead">${compact('menu', 'Menu', 'Mở danh mục')}<div class="wfill"><h1>${title}</h1><p>${page === 'review' && !d.lead ? 'Các kết quả bạn đã gửi quản lý' : sub}</p></div>${space(compact('refresh', 'RefreshCw', 'Làm mới'), ['projects', 'ai', 'overview'].includes(page) ? go('page', 'Điều phối dự án', 'CalendarDays', 'planner') : '', page === 'projects' && d.lead ? go('brief24', 'Lập kế hoạch AI', 'Sparkles') : '', page === 'ai' ? go('brief23', 'Tóm tắt ca', 'FileText') + (d.lead ? go('draft23', 'Soạn việc', 'Sparkles', '', 'wprimary') : '') : '', d.lead && page === 'overview' ? go('erp', 'Kinh doanh', 'Wallet') : '', canEdit && page === 'projects' ? go('newp', 'Tạo dự án', 'Plus', '', 'wprimary') : '', canEdit && page !== 'projects' ? go(d.projects.length ? 'newt' : 'newp', d.projects.length ? 'Tạo công việc' : 'Tạo dự án', 'Plus', pid, 'wprimary') : '')}</div>
 ${['projects', 'tasks', 'kanban', 'mine', 'review', 'reports', 'products'].includes(page) ? filters() : ''}
 ${stream21()}<div class="wcontent">${content()}</div><small class="wfoot">REVORA MOTO · V26 &nbsp; / &nbsp; ${demo ? 'Bản demo · Lưu trong trình duyệt' : 'Máy chủ gara'}${d.projects.some((p) => p.sample) ? ' · Có dữ liệu minh họa' : ''}</small></div></div>`;
    el('.wmenu').scrollTop = scroll;
  }
  function reset() {
    pmFilter = 'all';
    q = status = who = pid = dept = since = until = limit = '';
    scope22 = page === 'reports' && !demo ? 'real' : 'all';
    chosen = today();
    month = chosen.slice(0, 7);
  }
  async function open(seq) {
    const result = await api('team');
    if (seq !== Center.ticket) return;
    d = result;
    page = Object.hasOwn(pages, Center.section) ? Center.section : 'overview';
    reset();
    ai23.reset();
    channel = '';
    render();
    el('.wmenu [aria-current]')?.scrollIntoView({ block: 'nearest' });
  }

  function modal(title, body) {
    editor(title, `<div class="wdetail">${body}</div>`);
    dlg.scrollTop = 0;
  }
  function facts(items) {
    return (
      '<div class="wfacts">' +
      items.map(([k, v]) => `<div><small>${k}</small>${v}</div>`).join('') +
      '</div>'
    );
  }
  function detail(p) {
    const l = tasks(p);
    const planStats = pmStats(p);
    const factsList = [
      ['Phòng phụ trách', go('dept', esc(unit(p.dept)), '', p.dept, 'wlink')],
      ['Chủ trì', p.owner ? person(p.owner) : 'Chưa giao'],
      [
        'Hạn dự án',
        planStats.status === 'active' && p.due && p.due < today()
          ? tag('Quá hạn · ' + short(p.due), 'high')
          : short(p.due),
      ],
      ['Tiến độ việc', done(l).length + ' / ' + l.length + ' · ' + hours(l) + ' giờ dự kiến'],
    ];
    if (p.rv)
      factsList.push(
        ['Khách hàng', esc(p.customer)],
        ['Lịch tiếp nhận', date(p.when)],
        ['Trạng thái', esc(p.stage)],
        ['Giá trị dịch vụ', p.total != null ? cash(p.total) : 'Chưa chốt'],
        ['Kỹ thuật viên', esc(p.tech != null ? d.crew[p.tech]?.name || staff[p.tech]?.name : 'Chưa giao')],
      );
    else factsList.push(['Ngân sách', cash(p.budget)], ['Khởi tạo', date(p.at)]);
    if (p.rv) {
      if (p.note) factsList.push(['Chẩn đoán', esc(p.note)]);
      if (p.lines26?.length)
        factsList.push([
          'Vật tư',
          p.lines26
            .map((x) => esc(x.name) + ' × ' + x.count + ' · ' + cash(x.price * x.count))
            .join('<br>'),
        ]);
      else if (p.part) factsList.push(['Vật tư', esc(p.part) + ' × ' + esc(p.count || 1)]);
      if (p.labor != null) factsList.push(['Tiền công', cash(p.labor)]);
      if (p.state === 'done' && !p.invoice)
        factsList.push([
          'Thanh toán',
          d.lead ? link('/business#wallet', 'Mở công nợ', 'Wallet') : 'Cần thu tiền',
        ]);
      if (p.discount) factsList.push(['Giảm giá', cash(p.discount)]);
      if (p.odo != null) factsList.push(['ODO tiếp nhận', p.odo + ' km']);
      if (p.nextDate || p.nextKm)
        factsList.push([
          'Hẹn bảo dưỡng',
          esc([p.nextDate, p.nextKm ? p.nextKm + ' km' : ''].filter(Boolean).join(' · ')),
        ]);
      if (p.serviceNote) factsList.push(['Ghi chú xưởng', esc(p.serviceNote)]);
      if (p.method)
        factsList.push(['Cách thu', { bank: 'Chuyển khoản', card: 'Thẻ', cash: 'Tiền mặt' }[p.method]]);
      if (p.invoice) factsList.push(['Phiếu thu', '#' + esc(p.invoice) + ' · ' + date(p.paidAt)]);
      if (p.bay) factsList.push(['Vị trí kho', esc(p.bay)]);
      if (p.trial) factsList.push(['Chạy thử', p.trial.meters + ' m · ' + p.trial.peak + ' km/h']);
      if (p.retry) factsList.push(['Số lần làm lại', esc(p.retry)]);
    }
    modal(
      p.id + ' · ' + p.name,
      '<span data-project22="' +
        esc(p.id) +
        '"></span>' +
        text(p.desc) +
        facts(factsList) +
        project22(p) +
        space(
          p.rv && p.invoice && d.lead ? link('/business#sales', 'Sổ bán hàng', 'ReceiptText') : '',
          p.rv ? go('vehicle', 'Xem xe 3D', 'Bike', p.rv, 'wprimary') : room(p.dept),
          d.lead ? go('editp', p.rv ? 'Giao chủ trì & hẹn hạn' : 'Sửa dự án', 'Pencil', p.id) : '',
          go('route24', 'Lộ trình trên bản đồ', 'Map', p.id, 'wprimary'),
          d.lead ? go('contacts24', 'Thêm thông tin người nhận', 'UsersRound', p.id) : '',
          go('dossier22', 'Xuất hồ sơ ca', 'Download', p.id),
          canMove24(p) ? go('reschedule24', 'Xếp lại lịch', 'CalendarDays', p.id) : '',
          p.state !== 'cancel' &&
            (p.due ||
              l.some((t) => t.state !== 'done') ||
              pmStats(p).gates.length ||
              pmStats(p).risks.length)
            ? go('ics24', 'Xuất lịch .ics', 'CalendarDays', p.id)
            : '',
          go('channel', 'Chat dự án', 'MessageCircle', p.id),
          d.lead && p.state !== 'cancel' && !l.some(Flow22.active)
            ? go('newt', 'Giao việc', 'Plus', p.id)
            : '',
        ) +
        pmDetail(p) +
        panel('Công việc', rows(l), go('board', 'Kanban →', '', p.id, 'wlink')) +
        (p.rv ? panel('Lịch sử dịch vụ', timeline(p.log)) : '') +
        panel('Nhật ký dự án', timeline(d.events.filter((e) => e.pid === p.id))),
    );
  }
  function taskDetail(t) {
    const can = d.lead || t.owner === me.user.id;
    const move = (state, title, cl = '') => go('move', title, '', t.id + '/' + state, cl);
    const controls = t.link22
      ? controls22(t, can)
      : Dispatch21.active(t)
        ? space(
            go('watch21', 'Theo dõi 3D', 'Eye', t.id, 'wprimary'),
            d.lead
              ? go(
                  t.run.paused ? 'resume' : 'pause',
                  t.run.paused ? 'Tiếp tục' : 'Tạm dừng',
                  t.run.paused ? 'Play' : 'Pause',
                  t.id,
                ) +
                  go('edit', 'Phân công lại', 'Pencil', t.id) +
                  go('manual', 'Xử lý thủ công', 'Hand', t.id)
              : '',
          )
        : t.state === 'review'
          ? d.lead
            ? move('done', 'Duyệt hoàn tất', 'wprimary') + move('doing', 'Trả lại')
            : ''
          : t.state === 'done'
            ? d.lead
              ? move('doing', 'Mở lại')
              : ''
            : can
              ? (d.lead ? go('edit', 'Sửa / phân công', 'Pencil', t.id) : '') +
                (t.state === 'todo'
                  ? move('doing', 'Bắt đầu', 'wprimary')
                  : move('review', 'Gửi duyệt', 'wprimary') + move('todo', 'Trả về hàng đợi'))
              : '';
    modal(
      t.id + ' · ' + t.name,
      '<span data-detail21="' +
        t.id +
        '"></span>' +
        space(
          badge(t),
          go('route24', 'Lộ trình 3D', 'Map', t.pid),
          tag('Ưu tiên ' + prior[t.priority], t.priority),
          pLink(project(t.pid)),
        ) +
        text(t.desc) +
        facts([
          ['Người thực hiện', person(t.owner)],
          ['Đơn vị', go('dept', esc(unit(t.dept)), '', t.dept, 'wlink')],
          ['Hạn chót', due(t)],
          ['Kế hoạch', t.hours + ' giờ'],
          ['Khởi tạo', date(t.at)],
          ['Hoàn tất', t.closed ? date(t.closed) : 'Chưa duyệt'],
        ]) +
        (t.run?.inbox
          ? panel(
              'Nhận từ ' + esc(unit(t.run.inbox.dept)),
              text(t.run.inbox.name + ' · ' + t.run.inbox.title) +
                text(task(t.run.inbox.from)?.result || '') +
                go('t', 'Xem bước trước', '', t.run.inbox.from, 'wlink'),
            )
          : '') +
        (t.run?.signed ? text('Ghi nhận bởi ' + t.run.signed.name + ' · ' + date(t.run.signed.at)) : '') +
        (t.result ? panel('Kết quả đã nộp', text(t.result)) : '') +
        liveBar(t, true) +
        (d.lead && !t.link22 && !t.run && ['todo', 'doing'].includes(t.state)
          ? space(go('launch', 'Bắt đầu 3D', 'Play', t.id, 'wprimary'))
          : '') +
        space(controls) +
        form('comment', memo('text', 'Trao đổi về việc này'), 'Thêm nhận xét', t.id) +
        panel('Lịch sử', timeline(d.events.filter((e) => e.tid === t.id))),
    );
  }
  function edit(kind, item = {}, projectId = '') {
    const taskForm = kind === 'task',
      p = project(item.pid || projectId) || d.projects.find((x) => x.state !== 'cancel');
    if (taskForm && !p) return modal('Chưa có dự án', go('newp', 'Tạo dự án', 'Plus'));
    const target = item.rv ? 'plan' : kind;
    const people = members().filter(([id]) => !user(id).locked);
    const related = taskForm
      ? item.id
        ? pLink(p) + `<input type="hidden" name="pid" value="${esc(item.pid)}">`
        : select(
            'pid',
            'Dự án hoặc phiếu xe',
            projects().filter(([id]) => project(id).state !== 'cancel'),
            p.id,
          )
      : '';
    const shared =
      select(
        'owner',
        taskForm ? 'Người thực hiện' : 'Chủ trì',
        people,
        item.owner || (taskForm ? p?.owner : null) || me.user.id,
      ) + field('due', 'Hạn chót', item.due || (page === 'calendar' ? chosen : today()), 'date');
    const base =
      field('name', taskForm ? 'Tên công việc' : 'Tên dự án', item.name) +
      memo('desc', 'Mô tả và yêu cầu', item.desc, '') +
      select('dept', 'Phòng phụ trách', deps, item.dept ?? (taskForm ? p.dept : 1));
    const extra = taskForm
      ? select('priority', 'Độ ưu tiên', Object.entries(prior), item.priority || 'normal') +
        field('hours', 'Giờ dự kiến', item.hours || 2, 'number', 'required min="1" max="1000"')
      : field(
          'budget',
          'Ngân sách (₫)',
          item.budget || 0,
          'number',
          'required min="0" max="1000000000000"',
        );
    modal(
      item.rv
        ? item.id + ' · ' + item.name
        : (item.id ? 'Cập nhật ' : 'Tạo ') + (taskForm ? 'công việc' : 'dự án'),
      form(
        target,
        item.rv
          ? shared
          : (taskForm && !item.id
              ? space(go('pick22', 'Giao nhiều bước liên phòng', 'Workflow', p.id))
              : '') +
              related +
              base +
              shared +
              extra +
              (taskForm ? config21(item) : ''),
        'Lưu',
        item.id,
      ),
    );
  }
  function employee(a) {
    const l = d.tasks.filter((t) => t.owner === a.id);
    modal(
      a.name,
      text('@' + a.username + ' · ' + me.roles[a.role] + ' · ' + (a.locked ? 'Đã khóa' : 'Hoạt động')) +
        facts([
          ['Đơn vị', esc(unit(a.dept))],
          ['Kế hoạch còn lại', hours(l.filter((t) => t.state !== 'done')) + ' giờ'],
          ['Quá hạn', l.filter(late).length],
          ['Đã xong', done(l).length],
        ]) +
        panel(
          'Dự án chủ trì',
          d.projects
            .filter((p) => p.owner === a.id)
            .map(pLink)
            .join('') || blank(),
        ) +
        panel('Công việc', rows(l), go('assignments', 'Xem danh sách →', '', a.id, 'wlink')),
    );
  }
  function department(a) {
    const crew = staff
      .filter((s) => s.z === a.id)
      .map(
        (s) =>
          `<div class="wlog"><b>${esc(d.crew[s.id]?.name || s.name)}</b> · ${esc(s.role)}<small>${d.crew[s.id]?.off ? 'Nghỉ ca' : 'Trực ca'} · ${d.crew[s.id]?.name ? 'Tài khoản nhân sự' : 'Nhân vật mô phỏng'}</small></div>`,
      )
      .join('');
    modal(
      a.name,
      text(a.desc) +
        space(room(a.id), link('/work', 'Phiếu liên phòng', 'Workflow')) +
        panel(
          a.task,
          text(a.field) +
            text('Chuyển tiếp theo kết quả') +
            space(
              ...a.options.map(([label, n]) =>
                n != null ? go('dept', esc(label + ' → ' + unit(n)), '', n) : tag(label),
              ),
            ),
        ) +
        panel('Đội ngũ 3D', crew) +
        panel(
          'Tài khoản',
          d.staff
            .filter((u) => u.dept === a.id)
            .map((u) => person(u.id))
            .join('') || blank(),
        ) +
        panel(
          'Dự án',
          d.projects
            .filter((p) => p.dept === a.id)
            .map(pLink)
            .join('') || blank(),
        ) +
        panel('Công việc', rows(d.tasks.filter((t) => t.dept === a.id))),
    );
  }
  async function saveChange(b, formEl) {
    if (busy) return;
    busy = true;
    const ticket = Center.ticket;
    try {
      const scope = ['flow22', 'pm23', 'replan24'].includes(b.action) ? b.id : task(b.id)?.pid;
      const res = await api('team', { ...b, rev: d.rev, projectRev: d.versions22?.[scope] || 0 });
      const result = await api('team');
      if (ticket !== Center.ticket) return;
      d = result;
      dlg.close();
      render();
      if (['pm23', 'replan24'].includes(b.action)) return detail(project(res.ref));
      if (b.action === 'launch24') {
        const t = task(res.ref);
        if (t?.run?.start && t.state === 'doing') return await Live21.watch(t.id);
        return detail(project(res.pid || t.pid));
      }
      if (b.action === 'approve22') return detail(project(task(res.ref).pid));
      if (
        ['flow22', 'sign22', 'redo22', 'assign22'].includes(b.action) &&
        task(res.ref)?.run?.start &&
        task(res.ref).state === 'doing'
      )
        return await Live21.watch(res.ref);
      if (b.action.endsWith('22') && task(res.ref)) return taskDetail(task(res.ref));
      if (((b.action === 'task' && !b.id) || b.action === 'launch') && Dispatch21.active(task(res.ref))) {
        if (!task(res.ref).run.reason) return await Live21.watch(res.ref);
      }
      if (['task', 'comment', 'project', 'plan', 'launch', 'pause', 'resume', 'manual'].includes(b.action))
        task(res.ref) ? taskDetail(task(res.ref)) : detail(project(res.ref));
      else flash(res.label);
    } catch (e) {
      if (ticket !== Center.ticket) return;
      const err = formEl?.querySelector('.error');
      if (err) {
        err.textContent = warn(e);
        if (/vừa thay đổi/.test(err.textContent))
          err.insertAdjacentHTML('beforeend', go('refresh22', 'Đọc lại dữ liệu', 'RefreshCw', b.id));
      } else if (dlg.open)
        modal('Chưa thể cập nhật', text(warn(e)) + go('refresh', 'Làm mới', 'RefreshCw'));
      else flash(warn(e));
    } finally {
      busy = false;
    }
  }
  function move(id, state) {
    const t = task(id);
    if (t && Dispatch21.active(t)) return taskDetail(t);
    if (
      !t ||
      !(
        (d.lead || t.owner === me.user.id) &&
        {
          todo: ['doing'],
          doing: ['review', 'todo'],
          review: d.lead ? ['done', 'doing'] : [],
          done: d.lead ? ['doing'] : [],
        }[t.state].includes(state)
      )
    )
      return flash('Hãy mở thẻ để xem bước chuyển được phép.');
    if (state === 'review' || state === 'done' || (state === 'doing' && t.state !== 'todo')) {
      const review = state === 'review',
        ok = state === 'done';
      return modal(
        t.name,
        (t.result ? text(t.result) : '') +
          form(
            'move',
            `<input type="hidden" name="state" value="${state}">` +
              memo(
                'note',
                review ? 'Kết quả thực hiện' : ok ? 'Ghi chú duyệt (tùy chọn)' : 'Lý do cần làm lại',
                review ? t.result : '',
                ok ? '' : 'required',
              ),
            review ? 'Gửi duyệt' : ok ? 'Xác nhận duyệt' : 'Chuyển về đang làm',
            id,
          ),
      );
    }
    return saveChange({ action: 'move', id, state });
  }
  function csv() {
    const data = [
      [
        'Mã',
        'Công việc',
        'Dự án',
        'Phòng',
        'Thực hiện',
        'Ưu tiên',
        'Hạn',
        'Giờ kế hoạch',
        'Trạng thái',
        'Ngày duyệt',
        'Người duyệt',
        'Kết quả',
        'Chuỗi',
        'Bước',
        'Chế độ',
        'Vướng mắc',
        'Người ghi kết quả',
        'Tiến độ thực tế (%)',
      ],
      ...list().map((t) => [
        t.id,
        t.name,
        t.pid + ' ' + project(t.pid).name,
        unit(t.dept),
        name(t.owner),
        prior[t.priority],
        t.due,
        t.hours,
        labels[t.state],
        t.closed ? Team20.day(t.closed) : '',
        t.closed ? t.reviewer : '',
        t.result,
        t.link22?.id,
        t.link22?.n,
        t.link22 ? (t.link22.real ? 'Vận hành' : 'Mô phỏng') : 'Độc lập',
        t.run?.issue,
        t.run?.signed?.name,
        t.link22?.real ? (t.state === 'done' || t.state === 'review' ? 100 : t.run?.actual || 0) : '',
      ]),
    ];
    const body = data
      .map((r) =>
        r
          .map(
            (v) =>
              '"' +
              String(v ?? '')
                .replace(/^\s*[=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(','),
      )
      .join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + body], { type: 'text/csv;charset=utf-8' }));
    a.download = 'REVORA-hieu-suat-' + today() + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function navigate(k, after) {
    const before = el('.wmenu')?.scrollTop || 0;
    await Center.go('/team#' + k);
    if (!active() || page !== k || !el('.w20')) return;
    if (after) {
      after();
      render();
    }
    el('.wmenu').scrollTop = before;
    el('.wmenu [aria-current]')?.scrollIntoView({ block: 'nearest' });
  }
  function active() {
    return Center.active() && Center.path === '/team';
  }
  portalScope.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-w]');
    if (!b || !active()) return;
    const { w: a, val: v } = b.dataset;
    if (a.endsWith('23')) return ai23.click(a, v);
    switch (a) {
      case 'gmail26':
        return GmailPanel26.dialog(() => contacts24(v));
      case 'history25':
        return dlg.querySelector('#history25')?.scrollIntoView({ block: 'start' });
      case 'settings25':
      case 'test25':
        return editGmail25(v, a === 'test25');
      case 'contacts24':
        return contacts24(v);
      case 'preview24':
        return preview24(v);
      case 'remove24':
      case 'retry24': {
        const retry = a === 'retry24';
        const recipient = notice24.people.find((x) => x.id === v)?.name || notice24.pid;
        modal(
          retry ? 'Gửi lại thông báo?' : 'Gỡ người nhận?',
          text(
            retry
              ? 'Kiểm tra hộp thư hoặc nhà cung cấp trước khi gửi lại để tránh trùng tin.'
              : 'Gỡ ' + recipient + ' khỏi hồ sơ này và hủy các tin đang chờ.',
          ) +
            space(
              go(retry ? 'confirmRetry24' : 'confirmRemove24', 'Xác nhận', '', '' + v, 'wprimary'),
              go('contacts24', 'Hủy', '', notice24.pid),
            ),
        );
        return;
      }
      case 'confirmRetry24':
      case 'confirmRemove24':
        return contacts24(notice24.pid, { action: a === 'confirmRetry24' ? 'retry' : 'remove', item: v });
      case 'gmail24': {
        const person = notice24.people.find((p) => p.id === v);
        const query = new URLSearchParams({
          view: 'cm',
          fs: '1',
          to: person.to,
          su: dlg.querySelector('#compose24').dataset.subject,
          body: dlg.querySelector('[name=body24]').value,
        });
        window.open('https://mail.google.com/mail/?' + query, '_blank', 'noopener,noreferrer');
        return;
      }
      case 'zalo24':
        window.open('https://chat.zalo.me/', '_blank', 'noopener,noreferrer');
        return;
      case 'copy24': {
        const input = dlg.querySelector('[name=body24]'),
          msg = dlg.querySelector('#copyResult24');
        try {
          await navigator.clipboard.writeText(input.value);
          msg.textContent = 'Đã sao chép nội dung.';
        } catch {
          input.focus();
          input.select();
          msg.textContent = 'Nhấn Ctrl+C để sao chép.';
        }
        return;
      }
      case 'route24':
        return Bridge24.show(v, d).catch((e) => Desk16.message(e.message));
      case 'workload24': {
        const [uid, i] = v.split('|'),
          l = Planner24.load(d, today()).items(uid, +i);
        return modal(
          name(uid) + ' · ' + short(Planner24.dayAfter(today(), +i)),
          l
            .map(
              ({ t, take }) =>
                '<div class="warn24">' +
                pLink(project(t.pid)) +
                tLink(t) +
                space(
                  tag(take + ' giờ', 'doing'),
                  badge(t),
                  due(t),
                  go('room', 'Đến phòng', 'MapPin', t.dept),
                ) +
                '</div>',
            )
            .join(''),
        );
      }
      case 'optimize24': {
        const f = b.closest('form'),
          data = Object.fromEntries(new FormData(f));
        for (const k of Object.keys(data)) if (k.startsWith('owner')) delete data[k];
        try {
          Planner24.schedule(d, today(), +data.kind, data).forEach(
            (x, i) => (f.elements.namedItem('owner' + i).value = x.owner),
          );
          update24(f);
        } catch (e) {
          f.querySelector('.error').textContent = e.message;
        }
        return;
      }
      case 'brief24':
        return brief24();
      case 'back24': {
        brief24();
        const f = dlg.querySelector('[data-wform="suggest24"]');
        if (f) for (const [k, v] of Object.entries(draft24)) f.elements.namedItem(k).value = v;
        return;
      }
      case 'reschedule24':
        return reschedule24(project(v));
      case 'ics24':
        return calendar24(project(v));
      case 'due24': {
        const f = b.closest('form');
        f.elements.namedItem('due').value = v;
        return update24(f);
      }
      case 'pmFilter':
        pmFilter = v;
        break;
      case 'pmMode':
        pmMode = v;
        break;
      case 'pmManage':
        return pmManage(v);
      case 'pmAI':
        dlg.close();
        await navigate('ai');
        if (page === 'ai') return ai23.ask(v);
        return;
      case 'pick22': {
        const p = project(dlg.querySelector('[name=pid]')?.value || v);
        return tasks(p).some(
          (t) => (t.run && t.state !== 'done') || t.state === 'review' || t.state === 'doing',
        )
          ? detail(p)
          : plan22(p);
      }
      case 'refresh22':
        await navigate(page);
        if (task(v)) taskDetail(task(v));
        else if (project(v)) detail(project(v));
        return;
      case 'quick22':
        return saveChange({ action: 'flow22', kind: 'quick' });
      case 'plan22':
        return plan22(project(v));
      case 'dossier22':
        return dossier22(project(v));
      case 'sign22':
      case 'update22':
      case 'assign22':
      case 'detach22':
      case 'approve22':
      case 'redo22':
        return action22(a, task(v));
      case 'watch21':
        return Live21.watch(v);
      case 'launch':
      case 'pause':
      case 'resume':
      case 'manual':
        return saveChange({ id: v, action: a });
      case 'menu':
        return el('.w20').classList.toggle('wopen');
      case 'page':
        return navigate(v);
      case 'account':
        return Center.go('/account');
      case 'erp':
        return Center.go('/business#overview');
      case 'refresh':
        return navigate(page);
      case 'clear':
        reset();
        break;
      case 'newp':
        return edit('project');
      case 'newt':
        return edit('task', {}, v);
      case 'editp':
        return edit('project', project(v));
      case 'edit':
        return edit('task', task(v));
      case 't':
        return taskDetail(task(v));
      case 'p':
        return detail(project(v));
      case 'dept':
        return department(departments[+v]);
      case 'user':
        return employee(user(v));
      case 'move':
        return move(...v.split('/'));
      case 'day':
        chosen = v;
        month = v.slice(0, 7);
        break;
      case 'month': {
        let dt = new Date(month + '-01T00:00:00Z');
        dt.setUTCMonth(dt.getUTCMonth() + Number(v));
        chosen = dt.toISOString().slice(0, 10);
        month = chosen.slice(0, 7);
        break;
      }
      case 'late':
        return navigate('tasks', () => (limit = 'late'));
      case 'state':
        return navigate('tasks', () => (status = v));
      case 'channel':
        return navigate('chat', () => (channel = v));
      case 'board':
        return navigate('kanban', () => (pid = v));
      case 'assignments':
        return navigate('tasks', () => (who = v));
      case 'csv':
        return csv();
      case 'room':
      case 'map':
      case 'vehicle':
        Center.close();
        await Desk16.open();
        await Desk16.refresh20();
        return Desk16.pageTo(a === 'vehicle' ? 'case' : a === 'room' ? 'room' : 'list', +v);
      default:
        return;
    }
    render();
  });
  portalScope.addEventListener('submit', (e) => {
    const f = e.target;
    if (!active() || !f.dataset.wform) return;
    e.preventDefault();
    if (['settings25', 'test25'].includes(f.dataset.wform)) {
      const change = {
        ...Object.fromEntries(new FormData(f)),
        item: f.dataset.val,
        action: f.dataset.wform === 'test25' ? 'test' : 'settings',
      };
      return contacts24(notice24.pid, change, f);
    }
    if (f.dataset.wform === 'contact24')
      return contacts24(f.dataset.val, { ...Object.fromEntries(new FormData(f)), action: 'add' }, f);
    if (f.dataset.wform === 'suggest24') return suggest24(f);
    if (f.dataset.wform === 'launch24' && f.querySelector('[type="submit"]').disabled) return;
    if (f.dataset.wform === 'prepare23') return ai23.prepare(f.elements.namedItem('title').value.trim());
    saveChange({ ...Object.fromEntries(new FormData(f)), id: f.dataset.val, action: f.dataset.wform }, f);
  });
  portalScope.addEventListener('change', (e) => {
    if (!active()) return;
    const f = e.target.closest('[data-wform="contact24"]');
    if (f && e.target.name === 'channel') channel24(f);
    if (f && e.target.name === 'reuse') {
      const p = notice24.book[e.target.value];
      f.elements.namedItem('recipient').value = p?.name || '';
      f.elements.namedItem('channel').value = p?.channel || 'gmail';
      channel24(f, p?.to || '');
    }
    if (e.target.name === 'event24')
      compose24(dlg.querySelector('#compose24').dataset.contact, +e.target.value);
    if (active() && e.target.name === 'kind' && e.target.closest('[data-wform="flow22"]'))
      dlg.querySelector('#owners22').innerHTML = owners22(e.target.value);
  });
  portalScope.addEventListener('input', (e) => {
    if (active() && e.target.closest('[data-wform="launch24"]')) return update24(e.target.closest('form'));
    const { filter: k } = e.target.dataset,
      v = e.target.value;
    if (!active() || !k) return;
    switch (k) {
      case 'q':
        q = v;
        break;
      case 'status':
        status = v;
        break;
      case 'who':
        who = v;
        break;
      case 'dept':
        dept = v;
        break;
      case 'pid':
        pid = v;
        break;
      case 'channel':
        channel = v;
        break;
      case 'scope22':
        scope22 = v;
        break;
      case 'since':
        since = v;
        break;
      case 'until':
        until = v;
        break;
    }
    el('.wcontent').innerHTML = content();
  });
  root.addEventListener('dragstart', (e) => {
    drag = e.target.closest('.wcard')?.dataset.val || '';
    if (drag) e.dataTransfer.setData('text/plain', drag);
  });
  root.addEventListener('dragover', (e) => {
    if (drag && e.target.closest('[data-drop]')) e.preventDefault();
  });
  root.addEventListener('dragend', () => (drag = ''));
  root.addEventListener('drop', (e) => {
    const state = e.target.closest('[data-drop]')?.dataset.drop;
    if (active() && drag && state) {
      e.preventDefault();
      if (task(drag)?.state !== state) move(drag, state);
    }
    drag = '';
  });
  setInterval(async () => {
    if (!active() || page !== 'chat' || busy || document.hidden || !el('.wmessages')) return;
    const seq = Center.ticket,
      expected = d;
    try {
      const result = await api('team');
      if (
        seq !== Center.ticket ||
        busy ||
        expected !== d ||
        (result.rev <= d.rev && (result.msgRev || 0) <= (d.msgRev || 0))
      )
        return;
      d = result;
      el('.wmessages').innerHTML = messages();
    } catch {
      flash('Không đồng bộ được tin nhắn.');
    }
  }, 5000);
  let notice24,
    noticeTicket = 0;
  const deliveryStatus24 = {
    pending: 'Chờ gửi',
    sending: 'Đang gửi',
    accepted: 'Dịch vụ đã tiếp nhận',
    failed: 'Gửi thất bại',
    unknown: 'Cần kiểm tra trước khi gửi lại',
    cancelled: 'Đã hủy',
  };
  const scopes25 = {
    complete: 'Hoàn thành công việc hoặc sửa xong xe',
    job: 'Chỉ khi hoàn thành công việc',
    repair: 'Chỉ khi sửa xong xe',
    receipt: 'Chỉ gửi xác nhận và số tiền đã thu (Gmail)',
    service26: 'Sửa xong, sẵn sàng, đã giao và số tiền đã thu (Gmail)',
    final: 'Kết thúc quy trình, sẵn sàng nhận hoặc đã giao',
    vehicle: 'Sửa xong, kiểm định đạt, sẵn sàng và đã giao',
    all: 'Từng công việc và mọi mốc xe',
  };
  function scope25(pid, value) {
    const rv = !!project(pid).rv;
    const items = Object.entries(scopes25)
      .filter(([k]) => rv || !['vehicle', 'repair', 'job', 'service26', 'receipt'].includes(k))
      .map(([k, label]) => [k, !rv && k === 'complete' ? 'Mỗi khi hoàn thành công việc' : label]);
    return select('scope', 'Thời điểm nhận', items, value);
  }
  function editGmail25(id, test) {
    const p = notice24.people.find((x) => x.id === id);
    if (!p) return;
    const back = go('contacts24', 'Quay lại', '', p.pid);
    const consent =
      '<label class="check22"><input type="checkbox" name="consent"> Tôi đã kiểm tra địa chỉ và có quyền gửi thư cho người này.</label>';
    const info = text(p.name + ' · ' + p.to) + text('Hồ sơ ' + p.pid + ' · ' + project(p.pid).name);
    if (test)
      return modal(
        'Gửi thử qua Gmail',
        info +
          text(
            'Gửi một email thật để kiểm tra kết nối. Thư này không thay đổi tiến độ hoặc bật gửi tự động.',
          ) +
          form('test25', consent, 'Xác nhận gửi 1 thư thử', id) +
          back,
      );
    modal(
      'Cài đặt gửi Gmail',
      info +
        form(
          'settings25',
          scope25(p.pid, p.scope) +
            (notice24.available.gmail
              ? '<label class="check22"><input type="checkbox" name="auto" ' +
                (p.auto ? 'checked' : '') +
                '> Bật gửi tự động</label>' +
                consent
              : text('Chưa kết nối Gmail. Lưu lúc này sẽ tắt gửi tự động.')) +
            text('Chỉ gửi các mốc mới đã chọn. Bỏ chọn tự động và lưu để hủy thư đang chờ của người này.'),
          'Lưu cài đặt',
          id,
        ) +
        back,
    );
  }
  async function contacts24(pid, change = { action: 'read' }, f = null) {
    if (!d.lead || !project(pid)) return;
    const seq = ++noticeTicket;
    try {
      const result = await api('notices24', { ...change, pid, rev: notice24?.rev });
      if (seq !== noticeTicket || !active()) return;
      notice24 = result;
      const { available, book, people, events, queue, preview } = result;
      const channels = Object.entries(Notice24.channels).filter(
        ([k]) => k !== 'hook' || me.user.role === 'admin',
      );
      const chips = space(
        ...channels.map(([k, title]) =>
          tag(title + ' · ' + (available[k] ? 'Đã cấu hình' : 'Chưa bật'), available[k] ? 'done' : ''),
        ),
      );
      const choices = people
        .map(
          (p) =>
            `<article class="warn24"><b>${esc(p.name)}</b>${esc(p.to)}${space(tag(Notice24.channels[p.channel]), tag(p.auto ? 'Tự động' : 'Thủ công', p.auto ? 'done' : 'doing'), tag(scopes25[p.scope]))}${space(p.channel === 'gmail' && !preview ? go('settings25', 'Cài đặt gửi', 'Settings', p.id) : '', p.channel === 'gmail' && available.gmail && me.user.role === 'admin' ? go('test25', 'Gửi thử', 'Send', p.id) : '', p.channel !== 'hook' ? go('preview24', 'Soạn tin', 'FileText', p.id) : '', p.channel !== 'hook' || me.user.role === 'admin' ? go('remove24', 'Gỡ', '', p.id) : '')}</article>`,
        )
        .join('');
      const autobox = `<div id="auto24"></div>`;
      const add = form(
        'contact24',
        (book.length
          ? select(
              'reuse',
              'Danh bạ',
              [['new', 'Nhập người mới'], ...book.map((x, i) => [i, x.name + ' · ' + x.to])],
              'new',
            )
          : '') +
          field('recipient', 'Tên người nhận') +
          select('channel', 'Kênh thông báo', channels, 'gmail') +
          '<div id="address24">' +
          field('to', 'Địa chỉ Gmail hoặc email', '', 'email') +
          '</div>' +
          scope25(pid, 'complete') +
          autobox,
        'Thêm người nhận',
        pid,
      );
      const log = queue
        .map(
          (x) =>
            `<div class="warn24">${esc(people.find((p) => p.id === x.who)?.name || 'Đã gỡ')} · ${esc(Notice24.channels[x.channel])} · ${date(x.at)}${text(Notice24.kinds[x.event.code] + (x.event.tid ? ' · ' + x.event.tid : ''))}${x.error25 ? text(x.error25) : ''}${x.gmailId ? text('Mã Gmail · ' + x.gmailId) : ''}${space(tag(deliveryStatus24[x.status], x.status === 'accepted' ? 'done' : 'review'), x.event.code !== 'test' && ['failed', 'unknown'].includes(x.status) && people.some((p) => Notice24.allowed(p, x)) ? go('retry24', 'Kiểm tra gửi lại', 'RefreshCw', x.id) : '')}</div>`,
        )
        .join('');
      modal(
        'Thông báo · ' + pid,
        space(go('p', 'Về hồ sơ', 'Folder', pid), go('contacts24', 'Làm mới', 'RefreshCw', pid)) +
          text(project(pid).name) +
          chips +
          (queue.length
            ? space(
                tag(
                  'Gần nhất · ' + deliveryStatus24[queue[0].status],
                  queue[0].status === 'accepted' ? 'done' : 'review',
                ),
                go('history25', 'Lịch sử gửi', 'FileText', pid),
              )
            : '') +
          (!preview && me.user.role === 'admin'
            ? space(
                go(
                  'gmail26',
                  available.gmail ? 'Quản lý Gmail' : 'Kết nối Gmail',
                  'Send',
                  pid,
                  available.gmail ? '' : 'wprimary',
                ),
              )
            : '') +
          (change.action === 'test'
            ? text('Đã xếp thư thử vào hàng chờ. Chọn Làm mới sau vài giây để kiểm tra lịch sử.')
            : change.action === 'settings'
              ? text('Đã cập nhật cài đặt Gmail cho người nhận.')
              : '') +
          (project(pid).sample
            ? text('Dự án mẫu chỉ để thực hành. Hãy tạo dự án thật để nhận thư tự động.')
            : '') +
          text(
            preview
              ? 'Demo chỉ lưu trên trình duyệt. Dùng địa chỉ mẫu để thử, tự kiểm tra và gửi qua Gmail hoặc Zalo.'
              : 'Chỉ sự kiện mới sau khi đăng ký mới được gửi tự động. Mô phỏng luôn ở chế độ thủ công. Mỗi người nhận một thư riêng.',
          ) +
          '<div class="pmDetail">' +
          panel('Thêm thông tin người nhận', add) +
          panel('Người nhận · ' + people.length, choices || text('Chưa có người nhận cho hồ sơ này.')) +
          '</div>' +
          '<div id="history25">' +
          panel('Lịch sử gửi', log || text('Chưa có thư trong hàng chờ.')) +
          '</div>' +
          panel(
            'Sự kiện gần đây',
            events
              .slice(0, 8)
              .map((e) => text(date(e.at) + ' · ' + (e.sim ? 'Mô phỏng · ' : '') + Notice24.kinds[e.code]))
              .join('') || text('Chưa có công đoạn hoàn tất.'),
          ),
      );
      channel24(dlg.querySelector('[data-wform="contact24"]'));
    } catch (e) {
      if (f) f.querySelector('.error').textContent = warn(e);
      else modal('Chưa thể cập nhật', text(warn(e)) + go('contacts24', 'Tải lại', 'RefreshCw', pid));
    }
  }
  function channel24(f, to = '') {
    const key = f.elements.namedItem('channel').value;
    const when = f.elements.namedItem('scope');
    for (const o of when.options)
      if (['service26', 'receipt'].includes(o.value)) {
        o.disabled = o.hidden = key !== 'gmail';
        if (o.selected && o.disabled) when.value = 'complete';
      }
    f.querySelector('#address24').innerHTML =
      key === 'hook'
        ? text('Dùng URL HTTPS được quản trị viên cấu hình trên máy chủ.')
        : field(
            'to',
            key === 'gmail' ? 'Địa chỉ Gmail hoặc email' : 'Số điện thoại Zalo',
            to,
            key === 'gmail' ? 'email' : 'tel',
          );
    f.querySelector('#auto24').innerHTML = notice24.available[key]
      ? '<label class="check22"><input type="checkbox" name="auto" ' +
        (key === 'gmail' && !project(notice24.pid).sample ? 'checked' : '') +
        '> Bật gửi tự động</label><label class="check22"><input type="checkbox" name="consent"> Tôi có quyền gửi tới địa chỉ này và đã kiểm tra người nhận.</label>'
      : text(
          key === 'hook'
            ? 'Cần bật webhook trước khi dùng.'
            : 'Có thể soạn và gửi thủ công. Cấu hình máy chủ để gửi tự động.',
        );
    f.querySelector('[type="submit"]').disabled = key === 'hook' && !notice24.available.hook;
  }
  function preview24(id) {
    const p = notice24.people.find((v) => v.id === id),
      events = notice24.events.filter((e) => Notice24.accepts(p, e));
    modal(
      'Xem trước · ' + p.name,
      text(p.to) +
        (events.length
          ? select(
              'event24',
              'Chọn sự kiện',
              events.map((e, i) => [i, date(e.at) + ' · ' + Notice24.kinds[e.code]]),
              0,
            )
          : text('Chưa có mốc phù hợp. Đây là tin cập nhật chung.')) +
        '<div id="compose24" data-contact="' +
        esc(id) +
        '"></div>' +
        go('contacts24', 'Quay lại', '', p.pid),
    );
    compose24(id, 0);
  }
  function compose24(id, i) {
    const p = notice24.people.find((v) => v.id === id);
    const { subject, body } = Notice24.message(
      p,
      notice24.events.filter((e) => Notice24.accepts(p, e))[i] || {},
    );
    dlg.querySelector('#compose24').innerHTML =
      memo('body24', 'Nội dung có thể chỉnh sửa', body) +
      '<div class="wflex">' +
      go('copy24', 'Sao chép', 'FileText') +
      (p.channel === 'gmail'
        ? go('gmail24', 'Mở Gmail', 'Send', id, 'wprimary')
        : go('zalo24', 'Mở Zalo Web', 'MessageCircle', id, 'wprimary')) +
      '</div><small id="copyResult24">Kiểm tra người nhận và nhấn gửi trong ứng dụng. Với Zalo, sao chép trước rồi chọn người và dán nội dung.</small>';
    dlg.querySelector('#compose24').dataset.subject = subject;
  }

  async function fromMap24(action, id) {
    if (action === 'chat24') return navigate('chat', () => (channel = id));
    await navigate('projects');
    if (!active() || page !== 'projects') return;
    if (action === 'assign24' && d.lead) {
      const p =
        d.projects.find((p) => p.state !== 'cancel' && !tasks(p).some(Flow22.active) && p.dept === +id) ||
        d.projects.find((p) => p.state !== 'cancel' && !tasks(p).some(Flow22.active));
      if (!p)
        return modal(
          'Cần dự án nhận việc',
          text('Hãy tạo dự án hoặc chờ chuỗi đang chạy kết thúc.') + go('newp', 'Tạo dự án', 'Plus'),
        );
      const a = Planner24.people(d).find((a) => a.dept === +id);
      return edit(
        'task',
        { dept: +id, owner: a?.id || me.user.id, due: p.due >= today() ? p.due : today() },
        p.id,
      );
    }
    if (!project(id)) return flash('Hồ sơ không còn tồn tại.');
    if (action === 'notify24' && d.lead) return contacts24(id);
    return detail(project(id));
  }
  async function fromCase(id) {
    await navigate('projects');
    if (active() && el('.w20') && page === 'projects' && project('RV' + id)) detail(project('RV' + id));
  }

  function stream21() {
    if (!['overview', 'kanban', 'map'].includes(page)) return '';
    const l = d.tasks
      .filter(Dispatch21.active)
      .sort((a, b) => Number(!!a.run.reason) - Number(!!b.run.reason));
    if (!l.length) return '';
    return `<div class="wstream21">${l.map((t) => go(t.run.reason ? 't' : 'watch21', `<b>${esc(t.id + ' · ' + t.name)}</b><small>${esc(t.run.name || name(t.owner))} → ${esc(departments[t.dept].short)} · ${t.run.reason ? 'Chi tiết' : 'Theo dõi 3D ↗'}</small>${liveBar(t)}`, '', t.id)).join('')}</div>`;
  }
  function config21(item) {
    const actors = [
      [-1, 'Theo tài khoản người thực hiện'],
      ...d.crew
        .filter((a) => !a.uid)
        .map((a) => [a.index, a.name + ' · ' + a.role + (a.off ? ' (nghỉ)' : '')]),
    ];
    return `<div class="cfg21">${select(
      'mode',
      'Điều phối',
      [
        ['auto', 'Tự chạy trên mô hình 3D'],
        ['manual', 'Cập nhật thủ công'],
      ],
      item.id && !item.run ? 'manual' : 'auto',
    )}${select('actor', 'Nhân vật 3D', actors, item.run?.choice ?? -1)}${select(
      'seconds',
      'Thời gian thao tác mô phỏng',
      [
        [15, '15 giây'],
        [30, '30 giây'],
        [60, '1 phút'],
        [120, '2 phút'],
      ],
      item.run?.work / 1000 || 30,
    )}<small>Nhân vật đi tới phòng phụ trách rồi thực hiện thao tác của phòng. Giờ dự kiến dùng cho kế hoạch. Đổi người, phòng hoặc thời lượng sẽ khởi động lại lượt mô phỏng.</small></div>`;
  }
  function liveBar(t, full = false) {
    if (!t.run) return t.link22 ? tag('Bước ' + t.link22.n + ' · Chờ bàn giao') : '';
    const s = Dispatch21.status(t, Live21.now());
    return `<div class="meter21 ${full ? 'full21' : ''}" data-live21="${t.id}">${full ? `<small>Nhân vật · ${esc(t.run.name || 'Đang chờ')} → ${esc(unit(t.dept))} · ${t.run.work / 1000} giây</small>` : ''}<span><em>${esc(s.label)}</em><b>${s.pct}%</b></span><div><i style="width:${s.pct}%"></i></div></div>`;
  }
  function paint21(lost) {
    if (!active() || !d || !el('.w20')) return;
    for (const e of portalScope.querySelectorAll('[data-live21]')) {
      const t = task(e.dataset.live21);
      if (!t?.run) continue;
      const s = Dispatch21.status(t, Live21.now());
      const msg = lost ? 'Chờ kết nối' : s.label;
      if (e.querySelector('em').textContent !== msg) e.querySelector('em').textContent = msg;
      e.querySelector('b').textContent = s.pct + '%';
      e.querySelector('i').style.width = s.pct + '%';
    }
  }
  async function sync21(packet) {
    if (!active() || !d || busy || drag || !el('.w20')) return;
    const expected = d,
      seq = Center.ticket;
    const changed =
      packet.rev !== d.rev || (['ai', 'projects', 'planner'].includes(page) && packet.hubRev !== d.hubRev);
    if (!changed) return;
    if (dlg.open && !dlg.querySelector('[data-detail21],[data-project22]')) return;
    const result = await api('team');
    if (!active() || busy || expected !== d || seq !== Center.ticket || drag) return;
    if (dlg.open && !dlg.querySelector('[data-detail21],[data-project22]')) return;
    const detailId = dlg.querySelector('[data-project22]')?.dataset.project22;
    const id = dlg.querySelector('[data-detail21]')?.dataset.detail21;
    const draft = dlg.querySelector('textarea')?.value;
    d = result;
    if (page === 'chat' && el('.wmessages')) el('.wmessages').innerHTML = messages();
    if (!['chat', 'feed'].includes(page)) {
      const focus = portalScope.activeElement;
      const aiInput = focus?.closest('[data-ai-question]') && focus.tagName === 'INPUT';
      const aiCursor = aiInput ? [focus.selectionStart, focus.selectionEnd] : [];
      const filter = focus?.dataset?.filter,
        caret = filter === 'q' ? focus.selectionStart : 0;
      render();
      if (aiInput) {
        const input = el('[data-ai-question] input');
        input?.focus({ preventScroll: true });
        input?.setSelectionRange(...aiCursor);
      }
      if (filter) {
        const input = el('[data-filter="' + filter + '"]');
        input?.focus({ preventScroll: true });
        if (filter === 'q') input?.setSelectionRange(caret, caret);
      }
    }
    if (dlg.open && detailId && project(detailId)) {
      const top = dlg.scrollTop;
      detail(project(detailId));
      dlg.scrollTop = top;
    }
    if (
      dlg.open &&
      id &&
      task(id) &&
      JSON.stringify(task(id)) !== JSON.stringify(expected.tasks.find((t) => t.id === id))
    ) {
      taskDetail(task(id));
      if (draft) dlg.querySelector('textarea').value = draft;
    }
  }
  async function show21(id) {
    await navigate('kanban');
    if (active() && task(id)) taskDetail(task(id));
  }
  function board21() {
    return navigate('kanban');
  }
  const ai23 = createCenter23({
    data: () => d,
    me23: () => me.user,
    go,
    icon,
    esc,
    name,
    unit,
    short,
    today,
    form,
    field,
    select,
    memo,
    modal,
    text,
    edit,
    taskDetail,
    action22,
    liveBar,
    el,
    dlg,
    portalScope,
    active,
    avatar,
    blank,
    space,
  });
  return { open, fromMap24, fromCase, board21, show21, sync21, paint21 };
})();
