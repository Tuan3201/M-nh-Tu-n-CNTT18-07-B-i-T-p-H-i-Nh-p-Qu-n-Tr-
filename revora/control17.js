// Các lệnh quay về cùng API phân quyền của Desk16. BRAIN giải thích bằng dữ liệu trong phiên.
const Control17 = (() => {
  const X = Core17,
    u = Access.user,
    boss = ['admin', 'manager'].includes(u.role),
    can = (...z) => boss || (u.role === 'staff' && z.includes(u.dept)),
    lab = $('#lab17'),
    q = (s) => lab.querySelector(s),
    amt = (n) => Math.round(n).toLocaleString('vi-VN') + ' ₫';
  let data,
    mode,
    last = '',
    question = '',
    chosen,
    activeTab = 'plan';
  const btn = (k, t, v = '', cl = '') =>
      '<button data-x="' + k + '" data-id="' + E(v) + '" class="' + cl + '">' + E(t) + '</button>',
    tag = (t) => '<small>' + E(t) + '</small>',
    card = (title, body) => '<div class="slab17"><h3>' + E(title) + '</h3>' + body + '</div>';
  const name = (i) => data.people[i].name || staff[i].name;
  function tools(c) {
    return (
      '<div class="tools17">' +
      Living18.links(c.id) +
      btn('xray', 'X-RAY', c.id) +
      btn('custom', 'CUSTOMS', c.id) +
      (c.scan ? '<p>Đã quét · ' + E(X.parts[c.scan.part]) + '</p>' : '') +
      (c.repaired ? '<p>✓ Đã kiểm tra · ' + E(c.repaired.by) + '</p>' : '') +
      (c.extra
        ? '<p>' +
          (c.fitted ? 'Đã lắp' : 'Đề xuất') +
          ' · ' +
          Object.keys(c.mods)
            .map((k) => (k === 'pipe' ? 'Pô ' + X.exhaust(c.mods.pipe).name : X.catalog[k][0]))
            .join(', ') +
          ' · ' +
          amt(c.extra) +
          '</p>'
        : '') +
      (u.role === 'customer' ? btn('complaint', 'Gửi phản hồi CSKH', c.id) : '') +
      '</div>'
    );
  }
  function sync(d) {
    data = d;
    Life17.sync(d);
    if (typeof Living18 !== 'undefined') Living18.sync(d);
    const holder = $('#modules17');
    const alerts = d.lab.alerts.filter((v) => !v.closed).length;
    const s =
      btn('xray', 'X-RAY') +
      btn('custom', 'CUSTOMS') +
      btn('life', 'LIFE') +
      btn('brain', 'BRAIN' + (alerts ? ' · ' + alerts : '')) +
      btn('settings', 'Cảnh') +
      (typeof Living18 === 'undefined' ? '' : Living18.links());
    if (holder && holder.innerHTML !== s) holder.innerHTML = s;
    if (
      mode === 'brain' &&
      lab.open &&
      last !== d.rev &&
      q('#brain17') &&
      !lab.querySelector('input:focus,select:focus')
    )
      brain();
  }
  function error(e) {
    const m = q('#err17');
    if (m) m.textContent = e;
    if (typeof Living18 !== 'undefined') Living18.warn(e);
  }
  const openCases = () => data.cases.filter(Hub16.open);
  function analyse() {
    const active = openCases(),
      waiting = active.filter((c) => c.state === 'parts' || c.state === 'pricing');
    const date = Date.now(),
      completed = data.cases.filter((c) => c.invoice),
      revenue = completed.reduce((a, b) => a + b.total, 0);
    const minutes = {
      booked: 8,
      diag: 12,
      pricing: 4,
      consent: 5,
      parts: 5,
      repair: 28,
      wash: 12,
      qc: 9,
      bill: 5,
    };
    const counts = new Array(12).fill(0);
    active.forEach((c) => counts[Hub16.dep(c.state)]++);
    const worst = counts.indexOf(Math.max(...counts));
    const shortages = data.products.filter((p) => p.qty.length && p.qty[0] + p.qty[1] <= p.min);
    const eta = (c) => {
      const i = Object.keys(minutes).indexOf(c.state);
      return i < 0
        ? 'Theo lịch nhận / giao'
        : Object.values(minutes)
            .slice(i)
            .reduce((a, v) => a + v, 0) +
            Math.max(0, counts[Hub16.dep(c.state)] - 1) * minutes[c.state] +
            ' phút';
    };
    const ready = [24, 25, 26]
      .filter(
        (i) =>
          !data.people[i].off &&
          data.people[i].online !== false &&
          !Object.values(data.equipment).some((a) => a.person === i) &&
          !active.some((c) => c.tech === i && c.state === 'repair'),
      )
      .sort(
        (a, b) => active.filter((q) => q.tech === a).length - active.filter((q) => q.tech === b).length,
      );
    return { active, waiting, counts, worst, shortages, eta, ready, revenue, completed };
  }
  function answer(t) {
    const a = analyse(),
      s = t
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase(),
      id = Number(s.match(/rv\s*(\d+)/)?.[1]),
      c = data.cases.find((x) => x.id === id);
    if (id)
      return c
        ? 'RV' +
            c.id +
            ' · ' +
            Hub16.states[c.state][0] +
            ' · ' +
            (Hub16.open(c) ? a.eta(c) : 'Đã khép hồ sơ')
        : 'Không tìm thấy mã trong phạm vi tài khoản.';
    if (/loi|doanh|tien|lai|thu /.test(s))
      return can(5)
        ? 'Đã thu ' +
            amt(a.revenue) +
            ' · Lãi gộp trước lương ' +
            amt(a.revenue - a.completed.reduce((a, v) => a + (v.cost || 0), 0)) +
            ' trên ' +
            a.completed.length +
            ' hóa đơn dịch vụ.'
        : 'Cần tài khoản tài chính hoặc quản lý.';
    if (/kho|thieu|tung/.test(s))
      return (
        a.shortages.length +
        ' mã chạm định mức. ' +
        a.shortages
          .slice(0, 4)
          .map((p) => p.name)
          .join(', ')
      );
    if (/tho|nhan vien|ranh/.test(s))
      return 'Thợ rảnh theo ca và thiết bị · ' + (a.ready.map(name).join(', ') || 'Chưa có');
    if (/phong|tai|xe/.test(s))
      return a.active.length
        ? 'Đang xử lý ' +
            a.active.length +
            ' xe. ' +
            zones[a.worst].short +
            ' có nhiều hồ sơ nhất (' +
            a.counts[a.worst] +
            ').'
        : 'Chưa có xe đang chờ.';
    return 'Hỏi về tải phòng, thợ rảnh, thiếu phụ tùng, doanh thu hoặc nhập mã RV của xe.';
  }
  function plan() {
    const a = analyse(),
      d = data;
    let s =
      '<p>Phân tích theo quy tắc và dữ liệu trong ca. Dự báo dựa vào thời lượng mẫu từng bước cộng số xe đang xếp hàng.</p>';
    s +=
      '<form id="ask17"><input maxlength="140" required placeholder="Thợ nào rảnh? Doanh thu? RV2?" value="' +
      E(question) +
      '"><button class="go17">Hỏi</button></form><p id="reply17">' +
      E(answer(question)) +
      '</p>';
    if (a.active.length) {
      const candidates = a.active.filter(
        (c) =>
          (c.state === 'booked' && can(0)) ||
          (c.state === 'repair' && !c.backup && data.equipment[8] && can(7, 8)),
      );
      if (candidates.length)
        s += card(
          'Gợi ý giảm tải',
          candidates
            .map((c) =>
              c.state === 'repair'
                ? btn('backup', 'RV' + c.id + ' · Dùng bệ dự phòng 08', c.id)
                : btn('delay', 'RV' + c.id + ' · Dời hẹn 30 phút', c.id),
            )
            .join(''),
        );
    }
    if (d.lab.errors.length)
      s += card('Lệch hóa đơn', d.lab.errors.map((i) => btn('case', 'Đối chiếu RV' + i, i)).join(''));
    s += card(
      'Phân bổ thợ',
      tag('Ưu tiên thợ rảnh và ít hồ sơ · ' + (a.ready.map(name).join(', ') || 'Đang bận')) +
        a.active
          .filter((c) => ['pricing', 'consent', 'parts', 'repair'].includes(c.state))
          .map((c) => {
            const i = a.ready.find((n) => n !== c.tech);
            return (
              '<p>RV' +
              c.id +
              ' · ' +
              (c.tech != null ? E(name(c.tech)) : 'Chưa có thợ') +
              (d.people[c.tech]?.off ? ' · Nghỉ' : '') +
              '</p>' +
              (can(8, 1) && i != null ? btn('assign', 'Chuyển sang ' + name(i), c.id + '-' + i) : '')
            );
          })
          .join(''),
    );
    s += card(
      'Theo dõi hồ sơ · ' + a.active.length,
      a.active.map((c) => btn('case', 'RV' + c.id + ' • ' + c.bike + ' · ' + a.eta(c), c.id)).join('') ||
        'Tạo phiếu để bắt đầu.',
    );
    if (can(5)) {
      const margin = a.revenue - a.completed.reduce((v, c) => v + c.cost, 0);
      s += card(
        'Lãi gộp · ' + amt(margin),
        tag(
          a.completed.length
            ? 'Biên lãi ' +
                Math.round((100 * margin) / (a.revenue || 1)) +
                '% · ' +
                (margin < 0.25 * a.revenue
                  ? 'Kiểm tra giá vốn và đơn giá công.'
                  : 'Theo dõi tồn lâu trước khi nhập thêm.')
            : 'Chưa có hóa đơn dịch vụ.',
        ),
      );
    }
    return s;
  }
  function incidents() {
    const a = data.lab;
    return (
      (boss
        ? card(
            'Tạo tình huống mô phỏng',
            '<p>Sự cố sẽ tác động ngay vào ca chung cho đến khi xử lý.</p>' +
              Object.entries(X.types)
                .map(([k, v]) => btn('incident', v, k))
                .join('') +
              (a.power === 'backup' ? btn('grid', 'Trở về điện lưới') : ''),
          )
        : '') +
        a.alerts
          .slice(0, 20)
          .map((t) =>
            card(
              '#' + t.no + ' · ' + X.types[t.type],
              '<p>' +
                E(t.note) +
                (t.id ? ' · RV' + t.id : '') +
                '</p>' +
                tag(zones[t.zone].name) +
                '<p>' +
                E(
                  {
                    power: 'Khóa quy trình kỹ thuật cho tới khi chuyển nguồn.',
                    broken: 'Dừng bệ 09 và cử thợ bảo trì.',
                    absence: 'Đổi thợ đang nghỉ trong mục Điều phối.',
                    low:
                      'Tạm cách ly tồn kho Hà Đông của mã ' + t.pid + '. Xử lý để trả lại số đã cách ly.',
                    complaint: 'Liên hệ chủ xe và ghi nhận phương án.',
                    rush: 'Giãn các lượt hẹn và kiểm tra hàng chờ.',
                    audit: 'Đối chiếu sổ thu với hóa đơn. Tình huống giả lập giữ nguyên số tiền.',
                  }[t.type],
                ) +
                '</p>' +
                (t.closed
                  ? tag('Đã xử lý · ' + t.result)
                  : btn('zone', 'Xem 3D', t.zone) +
                    (can(t.zone)
                      ? btn('resolve', t.type === 'power' ? 'Bật máy phát' : 'Xác nhận xử lý', t.no, 'go17')
                      : '')),
            ),
          )
          .join('') || '<p>Chưa phát sinh sự cố.</p>'
    );
  }
  function supplies() {
    const a = analyse();
    return (
      card(
        'Kho phụ tùng · ' + a.shortages.length + ' mã cần bổ sung',
        a.shortages
          .map((p) => {
            const demand = a.active
              .filter((c) => ['parts', 'consent'].includes(c.state))
              .reduce((s, c) => s + ((c.lines26 || [c]).find((q) => q.pid === p.id)?.count || 0), 0);
            const need = Math.max(1, 2 * p.min + demand - p.qty[0] - p.qty[1]);
            return (
              '<p>' +
              E(p.name) +
              ' · Còn ' +
              (p.qty[0] + p.qty[1]) +
              ' · Đề nghị +' +
              need +
              '</p>' +
              btn('stock', 'Đến kệ', p.id) +
              (can(9) ? btn('buy', 'Lập đơn mua', p.id + '-' + need) : '')
            );
          })
          .join('') || 'Đủ hàng.',
      ) +
      card(
        'Phụ kiện CUSTOMS',
        '<p>Kho phụ kiện dùng chung. Chi trực tiếp từ ví kho thứ nhất với giá vốn bằng 65% giá gói.</p>' +
          Object.entries(data.lab.stock)
            .map(
              ([k, v]) =>
                '<p>' +
                X.catalog[k][0] +
                ' · Còn ' +
                v +
                '</p>' +
                (boss ? btn('restock', 'Nhập 3 · ' + amt(3 * X.catalog[k][1] * 0.65), k) : ''),
            )
            .join(''),
      )
    );
  }
  function brain() {
    const slot = q('#brain17');
    if (!slot) return;
    last = data.rev;
    const scroll = slot.scrollTop,
      a = analyse();
    slot.innerHTML =
      '<div class="stats17">' +
      [
        ['Xe đang mở', a.active.length],
        ['Thợ rảnh', a.ready.length],
        ['Cảnh báo', data.lab.alerts.filter((t) => !t.closed).length],
        ['Kinh nghiệm', data.lab.xp + ' XP'],
      ]
        .map(([k, v]) => '<div>' + k + '<b>' + v + '</b></div>')
        .join('') +
      '</div>' +
      '<div class="bnav17">' +
      [
        ['plan', 'Điều phối'],
        ['alerts', 'Sự cố'],
        ['stock', 'Kho & chi phí'],
      ]
        .map(([k, n]) => btn('tab', n, k, activeTab === k ? 'go17' : ''))
        .join('') +
      '</div>' +
      (activeTab === 'plan' ? plan() : activeTab === 'alerts' ? incidents() : supplies());
    slot.scrollTop = scroll;
  }
  function settings() {
    return (
      card(
        'Góc quan sát',
        btn('camera', 'Toàn khu', 'wide') +
          btn('camera', 'Drone', 'drone') +
          btn('camera', 'Cận cảnh xe', 'film') +
          btn('camera', 'Camera an ninh', 'cctv') +
          btn('camera', 'Tự do', 'free'),
      ) +
      card(
        'Ánh sáng & thời tiết',
        (boss
          ? btn('sky', 'Bình minh', 'dawn') +
            btn('sky', 'Ban ngày', 'day') +
            btn('sky', 'Hoàng hôn', 'dusk') +
            btn('sky', 'Ban đêm', 'night') +
            btn('rain', data.climate.rain ? 'Tạnh mưa' : 'Trời mưa')
          : '') +
          btn('fog', Life17.fog ? 'Tắt sương' : 'Sương mù') +
          btn('sound', Life17.audible ? 'Tắt âm thanh' : 'Bật âm thanh'),
      ) +
      card(
        'Chất lượng đồ họa',
        Object.entries({
          lite: 'Thấp',
          medium: 'Vừa',
          high: 'Cao',
          ultra: 'Ultra',
          cinema: 'Cinematic',
          auto: 'Tự động',
        })
          .map(([k, v]) => btn('quality', v, k, k === qualityMode ? 'go17' : ''))
          .join('') +
          '<p>' +
          E(graphicsInfo()) +
          '</p>',
      )
    );
  }
  function open(k, id) {
    if (!data || Twin16.playing) return Desk16.message('Trở về chế độ trực tiếp để thao tác.');
    if (k === 'life') return Life17.start();
    mode = k;
    const c = id ? data.cases.find((v) => v.id === +id) : Desk16.caseOf() || data.cases.find(Hub16.open);
    if (k === 'xray' || k === 'custom') {
      if (c) Twin16.focus(c.id);
      lab.className = 'studio17';
      lab.showModal();
      Studio17.open(k, c);
      return;
    }
    if (k === 'brain' && u.role === 'customer') {
      lab.className = 'side17';
      lab.innerHTML =
        '<div class="top17"><b>REVORA / Trợ lý chủ xe</b>' +
        btn('close', 'Đóng ×') +
        '</div><div id="clientBrain17">' +
        card(
          'Thời gian dự kiến',
          analyse()
            .active.map((c) => btn('case', 'RV' + c.id + ' · ' + analyse().eta(c), c.id))
            .join('') || 'Chưa có lượt hẹn.',
        ) +
        '<form id="ask17"><input placeholder="Nhập RV và số hồ sơ"><button>Hỏi</button></form><p id="reply17"></p></div>';
      lab.showModal();
      return;
    }
    lab.className = 'side17';
    lab.innerHTML =
      '<div class="top17"><b>REVORA　/　' +
      (k === 'brain' ? 'BRAIN' : 'ĐỒ HỌA') +
      '</b>' +
      btn('close', 'Đóng ×') +
      '</div><div id="brain17">' +
      (k === 'settings' ? settings() : '') +
      '</div><div id="err17" role="status"></div>';
    lab.showModal();
    if (k === 'brain') brain();
  }
  function syncBar() {
    const n = $('#modules17');
    if (n && data) sync(data);
  }
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-x]');
    if (!el) return;
    const { x: k, id: v } = el.dataset;
    if (['brain', 'settings', 'xray', 'custom', 'life'].includes(k)) return open(k, v);
    if (k === 'complaint') {
      const note = prompt('Nội dung cần CSKH hỗ trợ');
      if (note) Desk16.commit({ action: 'incident17', type: 'complaint', id: +v, note });
      return;
    }
    if (k === 'close') return lab.close();
    if (k === 'tab') {
      activeTab = v;
      return brain();
    }
    if (k === 'quality') {
      changeQuality(v);
      q('#brain17').innerHTML = settings();
      return;
    }
    if (k === 'camera') {
      Life17.mode(v);
      return lab.close();
    }
    if (k === 'fog') {
      Life17.fog = !Life17.fog;
      return lab.close();
    }
    if (k === 'sound') {
      Life17.sound();
      q('#brain17').innerHTML = settings();
      return;
    }
    if (k === 'case' || k === 'zone' || k === 'stock') {
      lab.close();
      return k === 'case'
        ? Desk16.pageTo('case', +v)
        : Desk16.mapAction(k === 'stock' ? 'rvStock' : 'zone', v);
    }
    let b;
    if (k === 'rain' || k === 'sky') {
      if (k === 'sky') Life17.setSky(v);
      b = {
        action: 'weather',
        ...data.climate,
        night: k === 'sky' ? v === 'night' : data.climate.night,
        rain: k === 'rain' ? !data.climate.rain : data.climate.rain,
      };
    }
    if (k === 'delay' || k === 'backup') {
      if (!confirm('Xác nhận thay đổi trên hồ sơ RV' + v + '?')) return;
      b = { action: k + '17', id: +v };
    }
    if (k === 'assign') {
      const [id, tech] = v.split('-').map(Number);
      b = { action: 'assign17', id, tech };
    }
    if (k === 'incident') {
      b = { action: 'incident17', type: v, pid: data.products[0]?.id };
      if (!confirm('Áp dụng tình huống “' + X.types[v] + '” cho ca chung?')) return;
    }
    if (k === 'resolve') {
      const result = prompt(
        'Ghi cách xử lý',
        data.lab.power === 'off' ? 'Chuyển nguồn dự phòng' : 'Đã kiểm tra và xử lý',
      );
      if (!result) return;
      b = { action: 'resolve17', no: +v, result, mode: 'backup' };
    }
    if (k === 'grid') b = { action: 'grid17' };
    if (k === 'restock') {
      if (!confirm('Duyệt chi từ ví kho thứ nhất?')) return;
      b = { action: 'replenish17', key: v, count: 3 };
    }
    if (k === 'buy') {
      const [pid, count] = v.split('-').map(Number);
      if (!data.suppliers.length) {
        lab.close();
        Desk16.erp17('orders', pid);
        return Desk16.message('Thêm nhà cung cấp trước khi lập đơn.');
      }
      const sup = data.suppliers[0];
      if (!confirm('Đề nghị mua ' + count + ' đơn vị từ ' + sup.name + ' cho kho thứ nhất?')) return;
      b = {
        action: 'buy',
        pid,
        count,
        loc: 0,
        supplier: sup.id,
        when: new Date(Date.now() + 86400000).toISOString(),
      };
    }
    if (b && (await Desk16.commit(b))) {
      if (k === 'incident' || k === 'resolve' || k === 'grid' || k === 'restock') {
        brain();
        error('Đã ghi nhận. Bấm Đóng để xem mô hình.');
      } else {
        lab.close();
        if (k === 'buy') Desk16.erp17('orders');
      }
    }
  });
  lab.addEventListener('submit', (e) => {
    if (e.target.id !== 'ask17') return;
    e.preventDefault();
    question = e.target.querySelector('input').value;
    q('#reply17').textContent = answer(question);
  });
  return { open, sync, tools, error };
})();
