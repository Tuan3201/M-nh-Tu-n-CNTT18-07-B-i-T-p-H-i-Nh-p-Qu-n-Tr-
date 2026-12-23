// Tổng quan và điều hướng kinh doanh REVORA
const Business = (() => {
  const pages = {
    overview: ['Tổng quan kinh doanh', 'PanelsTopLeft'],
    wallet: ['Tổng quỹ & thuế', 'Wallet'],
    online: ['Đơn trực tuyến', 'ShoppingBag'],
    sales: ['Bán hàng', 'ReceiptText'],
    receive: ['Nhập hàng', 'PackagePlus'],
    stock: ['Tồn kho', 'Warehouse'],
    customers: ['Tài khoản khách', 'UserRound'],
    display: ['Trưng bày gian hàng', 'Building2'],
    products: ['Sản phẩm', 'Boxes'],
    locations: ['Cửa hàng & kho', 'Landmark'],
  };
  let days = 90,
    scope = 'all',
    ledger,
    stats,
    period = 'auto',
    selectedStock = 'all';
  const money = (x) => Number(x).toLocaleString('vi-VN') + ' ₫',
    fmt = (n) => n.toLocaleString('vi-VN');
  const stamp = (t) =>
    new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const short = (t) => stamp(t).slice(0, 5);
  const go = (key, t = '', i = '', cl = '') =>
    link('/business#' + key, t || pages[key][0], i || pages[key][1], cl);
  const act = (k, t, i, cl = '', id = '') => button('shop-' + k, t, i, cl, id);
  const card = (title, icon, value, foot) =>
    `<article class="stat"><div><i>${glyph(icon)}</i>${title}</div><strong>${value}</strong><small>${foot}</small></article>`;
  const compare = (v, prev) =>
    `<em class="${v < prev ? 'decrease' : ''}">${prev ? (v >= prev ? '+' : '') + ((v / prev - 1) * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%' : v ? 'Phát sinh mới' : 'Chưa phát sinh'}</em> so với kỳ trước`;
  const customer = (id) => ledger.customers.find((c) => c.id === id)?.name || 'Khách lẻ';
  const locName = (l) => esc(ledger.locations[l]);
  const state = (p) =>
    portalMark(['Đủ hàng', 'Sắp hết', 'Hết hàng'][p.level], ['green', 'orange', 'red'][p.level]);
  const status = (o) =>
    o.status === 'done'
      ? portalMark('Hoàn tất')
      : o.status === 'pending'
        ? portalMark('Chờ xác nhận', 'orange')
        : portalMark('Đã hủy', 'red');
  const table = (titles, rows) =>
    `<div class="scroll"><table><thead><tr>${titles.map((t) => '<th>' + t + '</th>').join('')}</tr></thead><tbody>${rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') || '<tr><td colspan="' + titles.length + '">Chưa có dữ liệu phù hợp.</td></tr>'}</tbody></table></div>`;
  const tools = (...x) => '<div class="actions">' + x.join('') + '</div>';
  function nav() {
    const can = ['admin', 'manager'].includes(me.user.role),
      adm = me.user.role === 'admin';
    const entry = (k, t) => go(k, t || pages[k][0], pages[k][1], tab === k ? 'selected' : '');
    const system = (k, t, i) => link('/admin#' + k, t, i, k === tab ? 'selected' : '');
    return `${can ? '<label class="scope">' + glyph('Warehouse') + '<span>Phạm vi dữ liệu<select aria-label="Chọn kho" id="warehouse">' + option('all', 'Tất cả kho', scope) + ledger.locations.map((s, i) => option(i, s, scope)).join('') + '</select></span></label>' : ''}
  <nav>${can || me.user.role === 'staff' ? (Center ? link('/team#overview', 'REVORA Work', 'PanelsTopLeft') : '<a href="/garage#hub/team/overview">REVORA Work</a>') : ''}${can ? '<small>ĐIỀU HÀNH</small>' + entry('overview', 'Tổng quan') + ['wallet', 'online', 'sales', 'receive', 'stock'].map((k) => entry(k)).join('') : ''}
  <small>HỆ THỐNG</small>
  ${can ? entry('customers') + entry('display') : ''}
  ${adm ? system('audit', 'Nhật ký hoạt động', 'History') + system('users', 'Tài khoản nhân sự', 'SlidersHorizontal') + system('rights', 'Phân quyền', 'ShieldCheck') + (!window.REVORA_PREVIEW ? system('gmail', 'Kết nối Gmail', 'Send') : '') + system('settings', 'Cài đặt', 'Settings') : ''}
  ${can ? '<small>DANH MỤC</small>' + entry('products') + entry('locations') : ''}
  <small>GARA</small>${(me.user.role === 'customer' ? '' : link('/work', 'Phòng ban', 'Building2', tab === 'work' ? 'selected' : '')) + link('/garage', 'Gara 3D', 'Bike') + link('/account', 'Hồ sơ', 'UserRound', tab === 'account' ? 'selected' : '')}</nav>`;
  }
  function lineChart() {
    const n = period === 'week' ? Math.ceil(days / 7) : period === 'day' ? days : Math.min(15, days);
    const buckets = Array.from({ length: n }, (_, i) => ({
      sales: 0,
      profit: 0,
      day: stats.start + Math.ceil(i * (period === 'week' ? 7 : days / n)) * 86400000,
    }));
    for (const o of stats.recent) {
      const step = period === 'week' ? 7 : days / n;
      const k = Math.max(
        0,
        Math.min(n - 1, Math.floor(Math.floor((Date.parse(o.settled) - stats.start) / 86400000) / step)),
      );
      buckets[k].sales += o.price * o.count;
      buckets[k].profit += (o.price - o.cost) * o.count;
    }
    const max = Math.max(100000, ...buckets.map((b) => b.sales)),
      min = Math.min(0, ...buckets.map((b) => b.profit));
    const unit = max > 4000000 ? 1000000 : max > 400000 ? 100000 : 25000;
    const top = Math.ceil(max / (unit * 4)) * unit * 4,
      low = Math.floor(min / unit) * unit;
    const x = (i) => (n > 1 ? 60 + (i * 706) / (n - 1) : 406),
      y = (v) => 175 - ((v - low) / (top - low)) * 158;
    const abbr = (v) =>
      Math.abs(v) >= 1e6
        ? (v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tr'
        : v
          ? Math.round(v / 1e3) + ' k'
          : '0';
    const curve = (k) =>
      buckets
        .map((b, i) => {
          const mid = (x(i) + x(i - 1)) / 2;
          return i
            ? 'C' +
                mid +
                ' ' +
                y(buckets[i - 1][k]) +
                ' ' +
                mid +
                ' ' +
                y(b[k]) +
                ' ' +
                x(i) +
                ' ' +
                y(b[k])
            : 'M' + x(i) + ' ' + y(b[k]);
        })
        .join(' ');
    const ticks = Array.from({ length: 5 }, (_, i) => {
      const v = low + ((top - low) * i) / 4;
      return `<path d="M60 ${y(v)}H766" stroke="#e6e5df" stroke-dasharray="4 5"/><text x="49" y="${y(v) + 4}" text-anchor="end">${abbr(v)}</text>`;
    }).join('');
    const axis = [
      ...new Set(
        Array.from({ length: Math.min(7, n) }, (_, i) =>
          Math.round(((n - 1) * i) / (Math.min(7, n) - 1 || 1)),
        ),
      ),
    ]
      .map((i) => `<text x="${x(i)}" y="199" text-anchor="middle">${short(buckets[i].day)}</text>`)
      .join('');
    return `<article class="chart"><div class="bar"><div><h2>Hiệu quả bán hàng</h2><small>${stamp(stats.start)} – ${stamp(stats.end - 1)}</small></div><select id="period" aria-label="Nhóm số liệu">${[
      ['auto', 'Theo kỳ'],
      ['week', 'Theo tuần'],
      ['day', 'Theo ngày'],
    ]
      .map(([k, t]) => option(k, t, period))
      .join('')}</select></div>
  <div class="legend"><span>Doanh thu</span><span>Lợi nhuận gộp</span></div>
  <svg class="lineChart" role="img" aria-label="Doanh thu và lợi nhuận gộp theo thời gian" viewBox="0 0 800 215" preserveAspectRatio="none">
  <defs><linearGradient id="shade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#369067" stop-opacity=".24"/><stop offset="1" stop-color="#369067" stop-opacity=".01"/></linearGradient></defs>
  ${ticks}${axis}
  <path d="${curve('sales')} L${x(n - 1)} ${y(0)} H${x(0)}Z" fill="url(#shade)"/>
  <path d="${curve('sales')}" stroke="#28694e" stroke-width="2.8" fill="none"/>
  <path d="${curve('profit')}" stroke="#af8844" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
  ${buckets.map((b, i) => `<g><circle r="${n === 1 ? 5 : 2}" cx="${x(i)}" cy="${y(b.sales)}" fill="#28694e"/><rect data-point="${i}" x="${x(i) - 330 / n}" y="0" width="${660 / n}" height="183" fill="transparent"><title>${stamp(b.day)} · ${money(b.sales)} / ${money(b.profit)}</title></rect></g>`).join('')}</svg>
  <output id="trend" hidden></output></article>`;
  }
  function donut() {
    const counts = [0, 1, 2].map((k) => stats.stock.filter((p) => p.level === k).length);
    const n = stats.stock.length,
      a = (counts[0] * 100) / (n || 1),
      b = ((counts[0] + counts[1]) * 100) / (n || 1);
    return `<article class="supply"><div class="bar"><div><small>● KHO HÀNG</small><h2>Tình trạng tồn kho</h2></div>${glyph('Layers')}</div><div class="pieWrap"><div class="pie" style="background:${n ? 'conic-gradient(#d8eda0 0 ' + a + '%,#f6cc82 ' + a + '% ' + b + '%,#fa9683 ' + b + '% 100%)' : '#886570'}"><div><b>${n}</b>Mã hàng</div></div><div class="pieInfo">${counts.map((v, i) => `<button type="button" data-level="${i}"><i></i>${['Đủ hàng', 'Sắp hết', 'Hết hàng'][i]}<b>${v}</b></button>`).join('')}</div></div>${go('stock', 'Xem tồn kho', 'Warehouse')}</article>`;
  }
  function rows(list, mini = false) {
    return table(
      [
        'Mã đơn',
        'Khách hàng',
        ...(mini ? [] : ['Mặt hàng', 'Kho']),
        'Giá trị',
        'Trạng thái',
        ...(mini ? [] : ['Thao tác']),
      ],
      list.map((o) => [
        act('detail', Ledger.code(o.id), '', 'text', o.id) + '<small>' + stamp(o.at) + '</small>',
        esc(o.customer || customer(o.client)),
        ...(mini ? [] : [esc(o.name) + ' × ' + o.count, locName(o.loc)]),
        money(o.price * o.count),
        status(o),
        ...(mini
          ? []
          : [
              o.status === 'pending'
                ? tools(
                    act('confirm', 'Xác nhận', '', 'main', o.id),
                    act('cancel', 'Hủy', '', 'danger', o.id),
                  )
                : act('detail', 'Xem', 'Eye', '', o.id),
            ]),
      ]),
    );
  }
  function overview() {
    const a = stats;
    const features = [
      ['online', 'Đơn trực tuyến', a.pending.length + ' đơn chờ xác nhận'],
      ['products', 'Danh mục sản phẩm', a.stock.filter((p) => p.visible).length + ' mã đang bán'],
      ['stock', 'Kiểm tra tồn kho', a.alerts.length + ' mã cần bổ sung'],
    ];
    return `<div class="shortcuts">${features.map(([k, name, t]) => `<a href="${routeURL('/business#' + k)}">${glyph(pages[k][1])}<div><b>${name}</b><small>${t}</small></div></a>`).join('')}</div>
   <div class="kpis">${card('Doanh thu thuần', 'Wallet', money(a.current.sales), compare(a.current.sales, a.prior.sales)) + card('Đơn bán', 'ClipboardList', a.recent.length, compare(a.recent.length, a.past.length)) + card('Lợi nhuận gộp', 'ChartNoAxesCombined', money(a.current.profit), compare(a.current.profit, a.prior.profit)) + card('Giá trị tồn kho', 'Layers', money(a.value), fmt(a.qty) + ' đơn vị trong kho')}</div>
   <div class="analytics">${lineChart()}${donut()}
    <article><div class="bar"><h2>Đơn bán gần đây</h2>${go('sales', 'Xem tất cả', 'ListChecks', 'text')}</div>${rows([...a.recent].sort((a, b) => Date.parse(b.settled) - Date.parse(a.settled)).slice(0, 6), true)}</article>
    <article><div class="bar"><h2>Cảnh báo tồn kho</h2>${portalMark(a.alerts.length, 'orange')}</div>
    ${
      a.alerts
        .slice(0, 6)
        .map(
          (p) =>
            `<button class="alertRow" data-act="shop-receive" data-id="${p.id}">${glyph('Boxes')}<div>${esc(p.name)}<small>${Ledger.sku(p.id)} · Còn ${p.count}</small></div>${state(p)}</button>`,
        )
        .join('') || empty('Kho chưa có cảnh báo.')
    }</article>
    </div>`;
  }
  const method26 = { cash: 'Tiền mặt', bank: 'Chuyển khoản', card: 'Thẻ' };
  const category26 = {
    service: 'Dịch vụ',
    sale: 'Bán hàng',
    tax: 'Thuế',
    rent: 'Mặt bằng',
    salary: 'Lương',
    equipment: 'Thiết bị',
    utility: 'Điện nước',
    capital: 'Vốn',
    other: 'Khác',
  };
  let month26 = '';
  const local26 = (at) => new Date(Date.parse(at) + 25200000).toISOString().slice(0, 10);
  function fundPage26() {
    const a = Ledger.fund26(ledger, scope);
    const today = local26(new Date().toISOString());
    const rows = a.cash.filter((q) => !month26 || local26(q.at).startsWith(month26));
    const incoming = rows.reduce((v, x) => v + Math.max(x.amount, 0), 0);
    const outgoing = rows.reduce((v, x) => v + Math.max(-x.amount, 0), 0);
    const dates = [...new Set(a.cash.map((q) => local26(q.at).slice(0, 7)))].sort().reverse();
    const transactions = table(
      ['Thời gian', 'Kho', 'Loại', 'Nội dung', 'Thanh toán', 'Biến động'],
      rows.map((x) => [
        date(x.at),
        locName(x.loc),
        esc(category26[x.category] || 'Khác'),
        esc(x.note) +
          (x.invoice ? '<br>' + act('detail', Ledger.code(x.invoice), '', 'text', x.invoice) : ''),
        esc(method26[x.method] || '—'),
        '<b class="' +
          (x.amount < 0 ? 'neg26' : 'pos26') +
          '">' +
          (x.amount > 0 ? '+' : '') +
          money(x.amount) +
          '</b>',
      ]),
    );
    const debts = table(
      ['Xe đã giao', 'Chủ xe', 'Kho', 'Ngày giao', 'Phải thu', ''],
      a.unpaid.map((c) => [
        'RV' + c.id + ' · ' + esc(c.bike) + '<small>' + esc(c.plate) + '</small>',
        esc(c.customer),
        locName(c.loc),
        date(c.deliveredAt),
        money(c.total),
        act('collect26', 'Thu tiền', 'Wallet', 'main', c.id),
      ]),
    );
    const taxes = table(
      ['Loại & kỳ', 'Kho', 'Hạn nộp', 'Nghĩa vụ', 'Đã nộp', 'Còn lại', 'Trạng thái'],
      a.taxes.map((x) => [
        x.kind + ' · ' + esc(x.period),
        locName(x.loc),
        esc(x.due.split('-').reverse().join('/')),
        money(x.amount),
        money(x.paid),
        money(x.amount - x.paid),
        x.amount === x.paid
          ? portalMark('Đã nộp')
          : (x.due < today ? portalMark('Quá hạn', 'red') : '') +
            act('taxPaid26', 'Ghi đã nộp', '', '', x.id),
      ]),
    );
    const list = a.services
      .filter((x) => x.state === 'done' && (x.nextKm || x.nextDate))
      .sort((x, y) => (x.nextDate || '9999').localeCompare(y.nextDate || '9999'));
    const visits = table(
      ['Phiếu', 'Mô tô', 'Chủ xe', 'Mốc ODO', 'Ngày hẹn'],
      list.map((x) => [
        'RV' + x.id,
        esc(x.plate + ' · ' + x.bike),
        esc(x.customer),
        x.nextKm ? fmt(x.nextKm) + ' km' : '—',
        x.nextDate
          ? portalMark(x.nextDate.split('-').reverse().join('/'), x.nextDate <= today ? 'orange' : 'green')
          : '—',
      ]),
    );
    return `<div class="fund26">
      <section class="fund-head"><div><small>QUỸ GARA · ${scope === 'all' ? 'TẤT CẢ KHO' : locName(+scope)}</small><strong>${money(a.balance)}</strong>
      <div>Thực thu ${money(a.income)} &nbsp; · &nbsp; Thực chi ${money(a.spent)}</div></div>
      <div><small>Sau khi trừ thuế và nợ nhà cung cấp còn phải trả</small><b>${money(a.remaining)}</b><div>Nợ nhà cung cấp ${money(a.supplierDue)}</div></div></section>
      <div class="kpis">${card('Tổng tiền xe đã giao', 'Bike', money(a.delivered), a.count + ' xe · gồm cả công nợ') + card('Đã thu xe đã giao', 'Wallet', money(a.collected), 'Gồm các xe trả trước đã giao') + card('Khách còn nợ', 'ClipboardList', money(a.owed), a.unpaid.length + ' xe đã bàn giao') + card('Thuế chưa nộp', 'Landmark', money(a.taxDue), 'Đã nộp ' + money(a.taxPaid))}</div>
      <section><div class="bar"><h2>Thu tiền sau bàn giao</h2>${act('update26', 'Làm mới', 'RefreshCw')}</div>${a.unpaid.length ? debts : '<p>Không có xe đã giao chờ thu tiền.</p>'}</section>
      <section><div class="bar"><h2>Nghĩa vụ thuế</h2>${tools('<a href="https://thuedientu.gdt.gov.vn/" target="_blank" rel="noopener noreferrer">Cổng thuế điện tử ↗</a>', act('tax26', 'Thêm khoản thuế', 'Plus'))}</div>
      <p>Nhập số phải nộp theo hồ sơ thuế. Chỉ ghi chi sau khi đã nộp bên ngoài và có chứng từ. REVORA không tự kê khai hay chuyển tiền.</p>${taxes}</section>
      <section><div class="bar"><h2>Sổ quỹ</h2><div class="actions"><select id="month26" aria-label="Tháng giao dịch">${option('', 'Tất cả thời gian', month26) + dates.map((m) => option(m, m.split('-').reverse().join('/'), month26)).join('')}</select>${act('export26', 'Xuất CSV', 'FileText')}</div></div>
      <p>Trong kỳ đã chọn · Thu <b class="pos26">${money(incoming)}</b> · Chi <b class="neg26">${money(outgoing)}</b> · Chênh lệch <b>${money(incoming - outgoing)}</b></p>
      ${transactions}<p>Số dư tính từ các khoản đã ghi sổ. Đơn mẫu và doanh thu cũ chưa ghi quỹ không tự cộng. Bộ lọc tháng chỉ áp dụng cho sổ quỹ và tệp CSV.</p></section>
      ${list.length ? '<section><div class="bar"><h2>Lịch bảo dưỡng sau giao xe</h2></div>' + visits + '</section>' : ''}
    </div>`;
  }
  function export26() {
    const a = Ledger.fund26(ledger, scope);
    const entries = a.cash.filter((q) => !month26 || local26(q.at).startsWith(month26));
    const grid = [
      ['Thời gian', 'Kho', 'Loại', 'Nội dung', 'Cách thu', 'Số tiền (VND)'],
      ...entries.map((q) => [
        date(q.at),
        ledger.locations[q.loc],
        category26[q.category] || 'Khác',
        q.note,
        method26[q.method] || '',
        q.amount,
      ]),
      ['', '', '', 'Chênh lệch kỳ', '', entries.reduce((s, q) => s + q.amount, 0)],
    ];
    const cell = (x) =>
      typeof x === 'number'
        ? x
        : '"' + (/^[\s]*[+@=-]/.test(x) ? "'" : '') + String(x).replaceAll('"', '""') + '"';
    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + grid.map((x) => x.map(cell).join(',')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    );
    const aEl = document.createElement('a');
    aEl.href = url;
    aEl.download = 'REVORA-So-quy-' + (month26 || 'tat-ca') + '.csv';
    aEl.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function directory() {
    const a = stats,
      items = a.stock;
    if (tab === 'online' || tab === 'sales')
      return rows(a.orders.filter((o) => tab === 'sales' || o.source === 'online'));
    if (tab === 'receive')
      return table(
        ['Thời gian', 'Kho', 'Nhà cung cấp', 'Phụ tùng', 'Số lượng', 'Giá nhập'],
        ledger.imports
          .filter(a.matches)
          .map((q) => [
            date(q.at),
            locName(q.loc),
            esc(q.supplier),
            esc(q.name),
            q.count,
            money(q.cost * q.count),
          ]),
      );
    if (tab === 'customers')
      return table(
        ['Mã', 'Tên khách', 'Điện thoại', 'Đơn hoàn tất', 'Trạng thái', 'Thao tác'],
        ledger.customers.map((c) => [
          'KH-' + c.id,
          esc(c.name),
          esc(c.phone),
          a.orders.filter((o) => o.client === c.id && o.status === 'done').length,
          c.enabled ? portalMark('Hoạt động') : portalMark('Khóa', 'red'),
          act('clientLock', c.enabled ? 'Khóa' : 'Mở khóa', 'ShieldCheck', '', c.id),
        ]),
      );
    if (tab === 'locations')
      return table(
        ['Tên', 'Tồn kho', 'Giá trị', 'Thao tác'],
        ledger.locations.map((s, i) => [
          esc(s),
          fmt(items.reduce((v, p) => v + p.qty[i], 0)),
          money(items.reduce((v, p) => v + p.qty[i] * p.cost, 0)),
          act('location', 'Đổi tên', 'Pencil', '', i),
        ]),
      );
    if (tab === 'display')
      return `<div class="shopGrid">${items.map((p) => `<article><div class="bar">${glyph('PackageCheck')}${portalMark(p.visible ? 'Đang trưng bày' : 'Đã ẩn', p.visible ? 'green' : 'orange')}</div><strong>${esc(p.name)}</strong><p>${money(p.price)} · Còn ${p.count}</p>${tools(act('display', p.visible ? 'Ẩn' : 'Hiện', 'Eye', '', p.id), p.visible && p.count ? act('online', 'Đặt hàng', 'ShoppingBag', 'main', p.id) : '')}</article>`).join('')}</div>`;
    return table(
      ['Mã', 'Sản phẩm', 'Giá vốn', 'Giá bán', 'Số lượng', 'Trạng thái', 'Thao tác'],
      items
        .filter((p) => tab !== 'stock' || selectedStock === 'all' || String(p.level) === selectedStock)
        .map((p) => [
          Ledger.sku(p.id),
          esc(p.name),
          money(p.cost),
          money(p.price),
          p.count,
          state(p),
          tab === 'stock'
            ? act('receive', 'Nhập', 'PackagePlus', '', p.id)
            : act('product', 'Sửa', 'Pencil', '', p.id),
        ]),
    );
  }
  const ctls = {
    overview: ['sale', 'Tạo đơn bán'],
    sales: ['sale', 'Tạo đơn bán'],
    online: ['online', 'Tạo đơn trực tuyến'],
    receive: ['receive', 'Nhập hàng'],
    stock: ['receive', 'Nhập hàng'],
    products: ['product', 'Thêm sản phẩm'],
    customers: ['customer', 'Thêm khách'],
    display: ['online', 'Đặt hàng thử'],
    wallet: ['wallet', 'Nạp hoặc chi'],
  };
  function render() {
    stats = Ledger.stats(ledger, scope, days);
    const d = new Date().toLocaleDateString('vi-VN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const intro =
      tab === 'overview'
        ? d.charAt(0).toUpperCase() + d.slice(1)
        : tab === 'display'
          ? 'Chọn mặt hàng hiển thị và tạo đơn chờ xác nhận.'
          : tab === 'online'
            ? 'Khi xác nhận, hệ thống trừ hàng và ghi doanh thu.'
            : 'Quản lý dữ liệu tại ' + (scope === 'all' ? 'tất cả kho' : ledger.locations[scope]) + '.';
    const pick =
      tab === 'overview'
        ? `<label class="datePick">${glyph('CalendarDays')}<select id="days" aria-label="Khoảng thời gian">${[7, 30, 90].map((n) => option(n, n + ' ngày qua', days)).join('')}</select></label>`
        : '';
    const filter =
      tab === 'stock'
        ? `<select id="level" aria-label="Tình trạng tồn kho">${option('all', 'Tất cả trạng thái', selectedStock) + ['Đủ hàng', 'Sắp hết', 'Hết hàng'].map((s, i) => option(i, s, selectedStock)).join('')}</select>`
        : '';
    const c = ctls[tab];
    portalShell(
      pages[tab][0],
      intro,
      tab === 'overview'
        ? overview()
        : tab === 'wallet'
          ? fundPage26()
          : `<div class="directory"><div class="bar"><div class="find">${glyph('Search')}<input id="shopQuery" placeholder="Tìm trong danh sách…" aria-label="Tìm kiếm"></div>${filter}</div><div id="results">${directory()}</div></div>`,
      pick + (c ? act(c[0], c[1], 'Plus', 'main') : ''),
    );
    if (el('#month26'))
      el('#month26').onchange = (e) => {
        month26 = e.target.value;
        render();
      };
    if (el('#days'))
      el('#days').onchange = (e) => {
        days = +e.target.value;
        render();
      };
    if (el('#period'))
      el('#period').onchange = (e) => {
        period = e.target.value;
        render();
      };
    if (el('#level'))
      el('#level').onchange = (e) => {
        selectedStock = e.target.value;
        render();
      };
    if (el('#shopQuery'))
      el('#shopQuery').oninput = (e) => {
        const matches = Array.from(
          portalScope.querySelectorAll('#results tbody tr, #results .shopGrid article'),
        );
        matches.forEach(
          (r) => (r.hidden = !r.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())),
        );
        el('#shopEmpty')?.remove();
        if (matches.length && !matches.some((r) => !r.hidden))
          el('#results').insertAdjacentHTML(
            'beforeend',
            '<p id="shopEmpty" class="pad">Không tìm thấy kết quả.</p>',
          );
      };
    for (const btn of portalScope.querySelectorAll('[data-level]'))
      btn.onclick = () => {
        selectedStock = btn.dataset.level;
        if (Center) Center.go('/business#stock');
        else location.hash = 'stock';
      };
    if (el('.lineChart')) {
      el('.lineChart').onpointermove = (e) => {
        const t = e.target.closest('[data-point]'),
          out = el('#trend');
        out.hidden = !t;
        if (t) out.textContent = t.textContent;
      };
      el('.lineChart').onpointerleave = () => (el('#trend').hidden = true);
    }
  }
  function connect() {
    const select = el('#warehouse');
    if (select)
      select.onchange = (e) => {
        scope = e.target.value;
        month26 = '';
        try {
          sessionStorage.setItem('rev-scope', scope);
        } catch {}
        if (pages[tab]) render();
        else loadPage();
      };
    const m = el('#menu');
    if (m) m.onclick = () => el('.shell').classList.toggle('menuOpen');
    const current = el('nav .selected');
    if (current) current.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  async function load() {
    if (!['admin', 'manager'].includes(me.user.role) || me.user.mustChange) return;
    try {
      const key = sessionStorage.getItem('rev-scope');
      scope = ['0', '1'].includes(key) ? key : 'all';
    } catch {}
    ledger = await api('business');
  }
  function open(action, id) {
    const p = ledger.products.find((x) => x.id === +id),
      o = ledger.orders.find((x) => x.id === +id);
    const store = `<label>Kho<select name="loc">${ledger.locations.map((n, i) => option(i, n, scope)).join('')}</select></label>`;
    const numField = (name, title, v, min = 1) =>
      portalField(name, title, v, 'number', 12, 'min="' + min + '" step="1"');
    const selectProduct = () =>
      `<label>Phụ tùng<select name="pid" required>${ledger.products
        .filter((x) => action !== 'online' || x.visible)
        .map((x) => option(x.id, x.name + ' · ' + money(action === 'receive' ? x.cost : x.price), id))
        .join('')}</select></label>`;
    const selectCustomer = `<label>Khách hàng<select name="client">${
      option(0, 'Khách lẻ') +
      ledger.customers
        .filter((c) => c.enabled)
        .map((c) => option(c.id, c.name + ' · ' + c.phone))
        .join('')
    }</select></label>`;
    const detail = o
      ? `<div class="handoff">${Ledger.code(o.id)} · ${status(o)}<p>${esc(o.customer || customer(o.client))} · ${locName(o.loc)}<br>${esc(o.name)} × ${o.count}<br>${date(o.at)} · ${o.source === 'online' ? 'Trực tuyến' : o.source === 'garage' ? 'Dịch vụ mô tô' : 'Tại quầy'}</p><b>${money(o.price * o.count)}</b></div>`
      : '';
    let title = '',
      html = '',
      submit = 'Lưu';
    switch (action) {
      case 'detail':
        editor('Chi tiết đơn bán', detail);
        return;
      case 'confirm':
      case 'cancel':
        title = action === 'confirm' ? 'Xác nhận đơn hàng' : 'Hủy đơn hàng';
        html =
          detail +
          (action === 'confirm'
            ? '<p>Xác nhận đã thu đủ tiền. Giao dịch sẽ cộng vào quỹ của kho.</p>'
            : '');
        submit = title;
        break;
      case 'receive':
      case 'sale':
      case 'online':
        if (!ledger.products.some((p) => action !== 'online' || p.visible))
          return editor('Chưa có mặt hàng', link('/business#products', 'Mở danh mục', 'Boxes'));
        title =
          action === 'receive' ? 'Nhập hàng' : action === 'sale' ? 'Tạo đơn bán' : 'Tạo đơn trực tuyến';
        submit =
          action === 'receive'
            ? 'Ghi nhận nhập kho'
            : action === 'sale'
              ? 'Đã thu đủ · Hoàn tất bán hàng'
              : 'Đặt hàng';
        html =
          store +
          selectProduct() +
          numField('count', 'Số lượng', 1) +
          (action === 'receive' ? portalField('supplier', 'Nhà cung cấp') : selectCustomer) +
          '<div class="handoff" id="bill"></div>';
        break;
      case 'product':
        title = p ? 'Sửa sản phẩm' : 'Thêm sản phẩm';
        html =
          portalField('name', 'Tên phụ tùng', p?.name) +
          numField('cost', 'Giá vốn (₫)', p?.cost || '') +
          numField('price', 'Giá bán (₫)', p?.price || '') +
          numField('min', 'Ngưỡng sắp hết', p?.min ?? 5, 0);
        break;
      case 'location':
        title = 'Đổi tên kho';
        html = portalField('name', 'Tên kho', ledger.locations[id], 'text', 35);
        break;
      case 'update26':
        return loadPage().catch((e) => flash(warn(e)));
      case 'export26':
        return export26();
      case 'collect26': {
        const c = ledger.service26.find((x) => x.id === +id);
        if (!c) return;
        title = 'Thu tiền · RV' + c.id;
        html =
          '<div class="handoff">' +
          esc(c.customer) +
          ' · ' +
          esc(c.bike) +
          ' · ' +
          esc(c.plate) +
          '<br>' +
          locName(c.loc) +
          '<br><b>' +
          money(c.total) +
          '</b></div><label>Hình thức thực nhận<select name="method" required><option value="">Chọn phương thức</option>' +
          Object.entries(method26)
            .map(([k, v]) => option(k, v))
            .join('') +
          '</select></label><p>Chỉ xác nhận khi đã nhận đủ tiền. Giao dịch ghi vào sổ quỹ và doanh thu dịch vụ.</p>';
        submit = 'Xác nhận đã nhận ' + money(c.total);
        break;
      }
      case 'tax26':
        title = 'Thêm nghĩa vụ thuế';
        html =
          store +
          '<label>Khoản thuế<select name="kind">' +
          ['GTGT', 'TNDN', 'TNCN', 'Khác'].map((x) => option(x, x)).join('') +
          '</select></label>' +
          portalField('period', 'Kỳ thuế', local26(new Date().toISOString()).slice(0, 7), 'text', 30) +
          portalField('due', 'Hạn nộp', '', 'date') +
          numField('amount', 'Nghĩa vụ theo hồ sơ (₫)', '') +
          '<p>Khoản này được theo dõi riêng, chưa trừ khỏi quỹ.</p>';
        break;
      case 'taxPaid26': {
        const t = ledger.taxes26.find((x) => x.id === +id);
        if (!t) return;
        title = 'Ghi nhận đã nộp thuế';
        html =
          '<p>' +
          esc(t.kind + ' · ' + t.period) +
          ' · ' +
          locName(t.loc) +
          ' · Còn ' +
          money(t.amount - t.paid) +
          '</p>' +
          numField('amount', 'Thực nộp (₫)', t.amount - t.paid) +
          portalField('ref', 'Mã chứng từ nộp thuế', '', 'text', 60) +
          '<p>Chỉ ghi sổ khi đã nộp thực tế. Có thể ghi từng đợt theo chứng từ.</p>';
        submit = 'Xác nhận trừ quỹ';
        break;
      }
      case 'wallet':
        title = 'Thu chi nội bộ';
        html =
          store +
          '<label>Giao dịch<select name="kind"><option value="in">Nạp tiền</option><option value="out">Chi tiền</option></select></label>' +
          '<label>Nhóm giao dịch<select name="category">' +
          ['other', 'capital', 'rent', 'utility', 'equipment', 'salary']
            .map((k) => option(k, category26[k]))
            .join('') +
          '</select></label>' +
          numField('amount', 'Số tiền (₫)', '') +
          portalField('note', 'Nội dung');
        break;
      case 'customer':
        title = 'Thêm khách hàng';
        html =
          portalField('name', 'Họ tên') + portalField('phone', 'Số điện thoại minh họa', '', 'tel', 11);
        break;
      case 'clientLock':
        title = 'Thay đổi trạng thái khách';
        html = '<p>' + esc(ledger.customers.find((c) => c.id === +id)?.name) + '</p>';
        break;
      case 'display':
        title = p.visible ? 'Ẩn khỏi gian hàng' : 'Trưng bày mặt hàng';
        html = '<p>' + esc(p.name) + '</p>';
        break;
      default:
        return;
    }
    editor(
      title,
      `<form data-form="business" data-action="${action}" data-id="${esc(id)}">${html + send(submit)}</form>`,
    );
    const form = el('#editor form');
    if (el('#bill')) {
      form.oninput = () => {
        const b = Object.fromEntries(new FormData(form)),
          item = ledger.products.find((x) => x.id === +b.pid);
        el('#bill').textContent =
          'Còn ' +
          item.qty[b.loc] +
          ' tại kho · Tổng ' +
          money((action === 'receive' ? item.cost : item.price) * (Number(b.count) || 0));
      };
      form.oninput();
    }
  }
  async function commit(form, b) {
    const { action, id } = form.dataset;
    if (action === 'collect26') {
      const result = await api('hub', { action: 'collect26', id, rev: ledger.hubRev, method: b.method });
      return result.title;
    }
    const payload = { ...b, revision: ledger.revision, action, id };
    if (action === 'product' || action === 'display') payload.pid = id;
    if (action === 'location') payload.loc = id;
    const result = await api('business', payload);
    return result.action;
  }
  return { pages, load, render, nav, connect, open, commit, sample: () => ledger?.sample };
})();
