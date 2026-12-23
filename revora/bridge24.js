// Một nguồn dữ liệu cho bản đồ, danh sách phòng và hành trình dự án.
const projectPoint24 = (...p) => project(...p);
const Bridge24 = (() => {
  let data,
    selected = '',
    pending = false,
    stamp = '',
    retryAt = 0,
    lastPaint = '';
  const enabled = ['admin', 'manager', 'staff'].includes(Access.user.role);
  const roomTasks = (n) =>
    (data?.tasks || []).filter(
      (t) =>
        t.dept === n &&
        t.state !== 'done' &&
        data.projects.some((p) => p.id === t.pid && p.state !== 'cancel'),
    );
  const count = Array(12).fill(0);
  const owner = (t) => data.staff.find((a) => a.id === t.owner)?.name || 'Cần phân công';
  const state = (t) =>
    t.state === 'done'
      ? 'Đã xong'
      : t.state === 'review'
        ? 'Chờ duyệt'
        : t.run?.issue
          ? 'Bị chặn'
          : t.run?.reason ||
            (t.run?.ready
              ? 'Ghi kết quả'
              : t.state === 'doing'
                ? 'Đang làm'
                : t.link22 && !t.run
                  ? 'Đợi bàn giao'
                  : 'Chưa làm');
  const button = (key, name, id = '', cl = '') =>
    `<button class="${cl}" data-r="${key}" data-i="${E(id)}">${E(name)}</button>`;
  function order(p) {
    return data.tasks
      .filter((t) => t.pid === p.id)
      .sort((a, b) =>
        a.link22?.id && a.link22.id === b.link22?.id
          ? a.link22.n - b.link22.n
          : a.at - b.at || +a.id.slice(2) - +b.id.slice(2),
      );
  }
  const project = () => data?.projects.find((p) => p.id === selected);
  const current = (p) => {
    const tasks = order(p);
    return tasks.find((t) => t.state !== 'done' && t.run) || tasks.find((t) => t.state !== 'done');
  };
  function refresh(d) {
    data = d;
    stamp = [d.rev, d.hubRev].join('/');
    for (let n = 0; n < 12; n++) count[n] = roomTasks(n).length;
    lastPaint = '';
    Desk16.redraw24();
  }
  async function sync(packet) {
    if (
      !enabled ||
      pending ||
      !Twin16.exists() ||
      Center.active() ||
      Date.now() < retryAt ||
      stamp === [packet.rev, packet.hubRev].join('/')
    )
      return;
    pending = true;
    try {
      const v = await api('team');
      if (!Center.active() && Twin16.exists()) refresh(v);
    } catch {
      retryAt = Date.now() + 5000;
    } finally {
      pending = false;
    }
  }
  function tile(t, mode = false) {
    const next = data.tasks.find((v) => v.id === t.link22?.next),
      watch = Dispatch21.active(t);
    return `<div class="bt24 ${watch ? 'working24' : ''}"><b>${E((mode ? (t.link22?.n || '•') + ' · ' + zones[t.dept].short : t.pid) + ' · ' + t.name)}</b><small>${E(owner(t) + ' · ' + state(t))}</small>${next ? '<small>→ ' + E(zones[next.dept].short) + ' · ' + E(owner(next)) + '</small>' : ''}<div>${button('task24', t.state === 'review' ? 'Xem kết quả' : t.run?.ready ? 'Ghi kết quả' : 'Mở việc', t.id)}${button(mode ? 'zone24' : 'path24', mode ? 'Đến phòng' : 'Lộ trình', mode ? t.dept : t.pid)}${watch ? button('follow24', 'Theo dõi 3D', t.id, 'go24') : ''}</div></div>`;
  }
  function room(n) {
    if (!enabled) return '';
    const list = roomTasks(n).sort((a, b) => Number(!!b.run) - Number(!!a.run));
    return `<div class="link24"><strong>Công việc dự án · ${list.length}</strong><div>${data?.lead ? button('assign24', 'Giao việc tại đây', n, 'go24') : ''}${selected ? button('path24', 'Về lộ trình', selected) : ''}${button('planner24', 'Điều phối')}</div>${list.map((t) => tile(t)).join('') || '<small>' + (!data ? 'Đang đồng bộ…' : 'Phòng chưa có việc mở.') + '</small>'}</div>`;
  }
  function textBlock24(t) {
    const candidates = data.tasks.filter(
      (x) =>
        x.id !== t.id && x.state === 'doing' && x.run?.start && (x.owner === t.owner || x.dept === t.dept),
    );
    return `<div class="bt24"><b>${E(t.run.reason)}</b><small>Kiểm tra công việc chung phòng hoặc chung người. Hàng đợi tự tiếp tục khi đủ điều kiện.</small>${candidates.map((v) => button('task24', v.id + ' · ' + v.name, v.id)).join('')}${button('zone24', 'Xem phòng đang chờ', t.dept)}</div>`;
  }
  function service24(p) {
    if (!p.rv) return '';
    const steps = {
      booked: 'Tiếp nhận xe → Chẩn đoán',
      diag: 'Ghi chẩn đoán → Kinh doanh',
      pricing: 'Lập báo giá → Chủ xe',
      consent: 'Chờ chủ xe duyệt báo giá',
      parts: 'Cấp phụ tùng → Xưởng',
      repair: 'Hoàn tất sửa chữa → Vệ sinh',
      wash: 'Vệ sinh → Kiểm định',
      qc: 'Kiểm định → Thanh toán hoặc làm lại',
      bill: 'Chọn cách thu → Kho B1',
      ready: 'Sẵn sàng nhận xe hoặc chạy thử',
      pickup: 'Đối chiếu mã nhận và bàn giao',
      home: 'Chuẩn bị giao tận nơi',
      delivery: 'Xác nhận giao xe',
      done: 'Đã giao · Theo dõi bảo hành',
      cancel: 'Phiếu đã hủy',
    };
    return `<div class="bt24 working24"><b>Phiếu xe · ${E(p.stage)}</b>${E(steps[p.state] || 'Theo dõi hành trình cứu hộ')}<div>${button('job', 'Mở phiếu xe', p.rv, 'go24')}${button('zone24', 'Tới ' + zones[p.dept].short, p.dept)}</div><small>Chuyển trạng thái xe trên phiếu sau khi xác nhận nghiệp vụ.</small></div>`;
  }
  function path() {
    const p = project();
    if (!p) return button('planner24', 'Chọn dự án');
    const all = order(p),
      t = current(p),
      next = all.find((a) => a.id === t?.link22?.next),
      isClosed = p.state === 'cancel';
    const message = isClosed
      ? 'Phiếu đã hủy'
      : t
        ? t.run?.issue
          ? 'Gỡ vướng trước khi bàn giao'
          : t.state === 'review'
            ? 'Quản lý cần duyệt kết quả'
            : t.run?.ready
              ? 'Xác nhận công việc để chuyển bước'
              : t.link22
                ? 'Đang ở ' + zones[t.dept].short + (next ? ' → ' + zones[next.dept].short : ' · Bước cuối')
                : 'Việc tiếp theo · ' + t.name
        : all.length
          ? 'Các việc đã xong. Kiểm tra mốc và rủi ro trong hồ sơ.'
          : 'Chọn hồ sơ để thêm công việc.';
    return `<div class="link24"><strong>${E(p.id + ' · ' + p.name)}</strong><small>${all.filter((t) => t.state === 'done').length}/${all.length} việc · ${E(p.stage || 'Nội bộ')}</small><p>${E(message)}</p>
  <div>${button('profile24', 'Hồ sơ', p.id)}${button('chat24', 'Chat', p.id)}${data.lead ? button('notify24', 'Người nhận', p.id) : ''}${button('planner24', 'Điều phối')}</div>
  ${service24(p)}
  ${t?.run?.reason ? textBlock24(t) : ''}
  ${t && !isClosed ? '<strong>Đang cần xử lý</strong>' + tile(t, true) : ''}
  <strong>Phòng liên quan</strong>${all.some((t) => !t.link22) ? '<small>Việc độc lập không tự chuyển bước.</small>' : ''}
  ${
    all
      .filter((v) => v !== t || isClosed)
      .map((v) => tile(v, true))
      .join('') || button('zone24', zones[p.dept].short, p.dept)
  }</div>`;
  }
  async function show(pid, initial) {
    selected = pid;
    Center.close();
    await Desk16.open();
    await Desk16.refresh20();
    refresh(initial || (await api('team')));
    S.labels = true;
    Desk16.pageTo('path24', pid);
  }
  function draw(l, r, top, bottom) {
    const svg = document.getElementById('arrows24'),
      p = project();
    if (!svg) return;
    if (
      !enabled ||
      !p ||
      !Desk16.route24() ||
      !Twin16.exists() ||
      Twin16.playing ||
      Center.active() ||
      !S.labels
    ) {
      if (!svg.hidden) svg.hidden = true;
      return;
    }
    const list = order(p),
      live = current(p);
    if (p.rv && !list.some((t) => t.link22)) {
      const route = [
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
      ];
      const states = route.map((x) => Hub16.dep(x)).filter((x, i, a) => !i || x !== a[i - 1]);
      const here = states.indexOf(p.dept);
      list.splice(
        0,
        list.length,
        ...states.map((dept, i) => ({
          id: 'stage' + i,
          dept,
          state: i < here || p.state === 'done' ? 'done' : 'todo',
          link22: { n: i + 1, next: 'stage' + (i + 1) },
        })),
      );
      return drawPath(l, r, top, bottom, p, list, list[here], svg);
    }
    return drawPath(l, r, top, bottom, p, list, live, svg);
  }
  function drawPath(l, r, top, bottom, p, list, live, svg) {
    const points = Array.from(new Set(list.map((t) => t.dept))).map((n) => {
      const a = position[n],
        [x, y] = projectPoint24(a.x, 0.34, a.z + 4.14);
      return [n, Math.round(x), Math.round(y)];
    });
    svg.hidden = false;
    const key = JSON.stringify(points) + p.id + live?.id;
    if (lastPaint === key) return;
    lastPaint = key;
    const map = new Map(points.map(([n, x, y]) => [n, [x, y]]));
    let html = '';
    for (const t of list) {
      const next = list.find((v) => v.id === t.link22?.next);
      if (!next || next.dept === t.dept) continue;
      const [x, y] = map.get(t.dept),
        [u, v] = map.get(next.dept);
      const dist = Math.hypot(u - x, v - y);
      if (dist < 50) continue;
      const color = t.state === 'done' ? '#44efc0' : live === t ? '#ffad21' : '#b5c7fc';
      const a = (Math.atan2(v - y, u - x) * 180) / Math.PI;
      html += `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M20 0 H${dist - 26}" stroke="#0a1e3c" stroke-width="6" opacity=".65"/><path d="M20 0 H${dist - 26}" stroke="${color}" stroke-width="3" ${live === t ? 'class="dash24"' : ''}/><path transform="translate(${dist * 0.58} 0)" d="M-7 -7 L5 0 L-7 7" stroke="#10223d" stroke-width="1.4" fill="${color}"/></g>`;
    }
    for (const [n, x, y] of points) {
      if (x < l || x > r || y < top || y > bottom) continue;
      const tasks = list.filter((t) => t.dept === n),
        active = n === live?.dept;
      const label = E(
        (
          tasks
            .map((t) => t.link22?.n)
            .filter(Boolean)
            .join(',') +
          ' ' +
          zones[n].short
        ).trim(),
      );
      html += `<g transform="translate(${x} ${y - 31})"><rect x="-47" y="-11" width="94" height="22" rx="8" fill="${active ? '#ffcf65' : '#122b50'}"/><text y="4" font-size="11" font-weight="700" font-family="Arial" text-anchor="middle" fill="${active ? '#102546' : 'white'}">${label}</text></g>`;
    }
    svg.querySelector('svg').innerHTML = html;
  }
  return {
    room,
    path,
    show,
    refresh,
    draw,
    sync,
    count,
    clear() {
      selected = '';
      lastPaint = '';
    },
  };
})();
