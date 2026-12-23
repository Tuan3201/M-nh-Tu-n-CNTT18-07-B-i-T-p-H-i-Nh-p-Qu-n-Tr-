// Quy tắc sổ hàng dùng cho máy chủ và bản trình diễn tĩnh.
const Ledger = (() => {
  const locations = ['Kho Hà Đông', 'Kho Thanh Xuân'];
  const names = [
    'Nhớt tổng hợp 10W-40',
    'Lọc dầu R3',
    'Bugi iridium',
    'Má phanh trước',
    'Lọc gió thể thao',
    'Dung dịch làm mát',
    'Lốp sau 140/70',
    'Dây côn',
    'Găng tay touring',
    'Ốp bình xăng',
    'Nhông trước',
    'Bộ sên 428',
    'Dầu phanh DOT 4',
    'Ắc quy 12V',
    'Van lốp',
    'Bi tay lái',
    'Gương trái',
    'Gương phải',
    'Bộ lục giác',
    'Đèn hậu LED',
    'Khăn microfiber',
    'Nước rửa xe',
    'Chai dưỡng sên',
    'Đệm tay lái',
    'Chân chống',
    'Mũ bảo hiểm',
    'Còi 12V',
    'Túi treo bình xăng',
    'Bọc yên',
    'Tay phanh',
    'Lốp trước 110/70',
    'Phớt giảm xóc',
  ];
  const prices = [
    180, 95, 215, 340, 165, 120, 1450, 145, 470, 90, 160, 650, 165, 740, 35, 120, 180, 180, 210, 495, 35,
    140, 175, 85, 360, 880, 150, 450, 210, 325, 980, 185,
  ];
  const fail = (m) => {
    throw Object.assign(Error(m), { status: 400 });
  };
  function num(v, min = 0, max = 999999999) {
    const n = Number(v);
    if (
      !Number.isSafeInteger(n) ||
      n < min ||
      n > max ||
      !['string', 'number'].includes(typeof v) ||
      !String(v).trim()
    )
      fail('Kiểm tra lại số nguyên đã nhập.');
    return n;
  }
  function text(v, max = 70) {
    if (typeof v !== 'string' || !v.trim() || v.trim().length > max) fail('Hãy điền đủ thông tin.');
    return v.trim();
  }
  const sku = (id) => 'PT-' + String(id).padStart(3, '0');
  const code = (id) => 'BH-' + String(id).padStart(5, '0');
  function initial(sample = true) {
    const s = {
      sample,
      revision: 0,
      locations: [...locations],
      products: [],
      orders: [],
      imports: [],
      cash: [],
      customers: [],
    };
    if (!sample) return s;
    s.products = names.map((name, i) => ({
      id: i + 1,
      name,
      price: prices[i] * 1000,
      cost: Math.round(prices[i] * 0.68) * 1000,
      qty: i % 6 === 1 ? [0, 0] : i % 5 === 0 ? [3, 1] : [9 + (i % 18), 6 + (i % 11)],
      min: 5,
      visible: true,
    }));
    s.customers = ['Bảo An', 'Minh Đức', 'Hoài Linh', 'Thanh Hà', 'Đức Thành', 'Ngọc Lan'].map(
      (name, i) => ({
        id: i + 1,
        name,
        phone: '09****' + (1621 + i),
        enabled: true,
      }),
    );
    const now = Date.now();
    for (let i = 0; i < 97; i++) {
      const p = s.products[(i * 13 + 2) % 32],
        price = p.price,
        cost = p.cost;
      // 94 đơn đã bán nằm trong 89 ngày, ba đơn chờ nhận trong ngày.
      const age =
        i >= 94 ? (96 - i) * 600000 : Math.round(88 * (1 - (i / 93) ** 0.84)) * 86400000 + 1800000;
      const at = new Date(now - age).toISOString();
      s.orders.unshift({
        id: i + 1,
        pid: p.id,
        name: p.name,
        count: i % 7 === 3 ? 2 : 1,
        price,
        cost,
        loc: i % 2,
        client: i % 7,
        at,
        settled: i >= 94 ? null : at,
        source: i % 4 === 1 || i >= 94 ? 'online' : 'counter',
        status: i >= 94 ? 'pending' : 'done',
      });
    }
    return s;
  }
  function apply(s, b) {
    if (b.revision !== s.revision)
      throw Object.assign(Error('Dữ liệu đã thay đổi. Tải lại trang trước khi ghi.'), { status: 409 });
    const now = new Date().toISOString(),
      p = s.products.find((p) => p.id === Number(b.pid));
    const loc = () => num(b.loc, 0, 1);
    const need = () => {
      if (!p) fail('Chưa chọn phụ tùng.');
      return p;
    };
    const finish = (o) => {
      const part = s.products.find((q) => q.id === o.pid);
      if (!part || part.qty[o.loc] < o.count)
        fail('Không đủ hàng tại kho đã chọn. Vui lòng nhập hàng trước.');
      part.qty[o.loc] -= o.count;
      o.status = 'done';
      o.settled = now;
      s.cash.unshift({
        at: now,
        amount: o.price * o.count,
        loc: o.loc,
        invoice: o.id,
        category: 'sale',
        note: 'Thu bán hàng ' + code(o.id),
      });
    };
    let event;
    switch (b.action) {
      case 'product': {
        const item = {
          name: text(b.name),
          cost: num(b.cost, 1),
          price: num(b.price, 1),
          min: num(b.min, 0, 99999),
        };
        if (b.pid) Object.assign(need(), item);
        else s.products.push({ ...item, id: s.products.length + 1, qty: [0, 0], visible: true });
        event = 'Cập nhật mặt hàng · ' + item.name;
        break;
      }
      case 'display':
        need().visible = !p.visible;
        event = 'Trưng bày · ' + p.name;
        break;
      case 'receive': {
        const store = loc(),
          count = num(b.count, 1, 9999),
          supplier = text(b.supplier);
        need();
        if (p.qty[store] + count > 999999) fail('Vượt dung lượng mô phỏng.');
        p.qty[store] += count;
        s.imports.unshift({ at: now, loc: store, pid: p.id, name: p.name, cost: p.cost, count, supplier });
        event = 'Nhập kho · ' + sku(p.id) + ' × ' + count;
        break;
      }
      case 'sale':
      case 'online': {
        const store = loc(),
          count = num(b.count, 1, 9999),
          client = num(b.client),
          online = b.action === 'online';
        if (client && !s.customers.some((c) => c.id === client && c.enabled))
          fail('Tài khoản khách không hoạt động.');
        if (!need().visible && online) fail('Mặt hàng đã ẩn.');
        if (p.qty[store] < count) fail('Không đủ số lượng trong kho.');
        const order = {
          id: s.orders.length + 1,
          at: now,
          pid: p.id,
          client,
          name: p.name,
          cost: p.cost,
          price: p.price,
          loc: store,
          count,
          source: online ? 'online' : 'counter',
          status: 'pending',
          settled: null,
        };
        if (!online) finish(order);
        s.orders.unshift(order);
        event = (online ? 'Đặt trực tuyến · ' : 'Bán hàng · ') + code(order.id);
        break;
      }
      case 'confirm':
      case 'cancel': {
        const o = s.orders.find((o) => o.id === Number(b.id));
        if (o?.status !== 'pending') fail('Đơn không còn chờ xử lý.');
        if (b.action === 'cancel') o.status = 'cancelled';
        else finish(o);
        event = (o.status === 'done' ? 'Xác nhận ' : 'Hủy ') + code(o.id);
        break;
      }
      case 'customer': {
        const name = text(b.name),
          phone = text(b.phone, 15);
        if (!/^0\d{9,10}$/.test(phone) || s.customers.some((c) => c.phone === phone))
          fail('Số điện thoại đã tồn tại hoặc sai định dạng.');
        s.customers.push({ id: s.customers.length + 1, name, phone, enabled: true });
        event = 'Tạo tài khoản khách';
        break;
      }
      case 'clientLock': {
        const client = s.customers.find((c) => c.id === Number(b.id));
        if (!client) fail('Chưa chọn khách.');
        client.enabled = !client.enabled;
        event = client.enabled ? 'Kích hoạt khách' : 'Khóa tài khoản khách';
        break;
      }
      case 'tax26': {
        const kind = text(b.kind, 12),
          period = text(b.period, 30),
          due = text(b.due, 10),
          amount = num(b.amount, 1, 999999999999),
          store = loc();
        if (!['GTGT', 'TNDN', 'TNCN', 'Khác'].includes(kind)) fail('Chọn loại thuế.');
        if (
          !/^\d{4}-\d\d-\d\d$/.test(due) ||
          !Number.isFinite(Date.parse(due)) ||
          new Date(due).toISOString().slice(0, 10) !== due
        )
          fail('Kiểm tra hạn nộp.');
        const list = (s.taxes26 ??= []);
        if (
          list.some(
            (t) => t.kind === kind && t.loc === store && t.period.toLowerCase() === period.toLowerCase(),
          )
        )
          fail('Kho đã có khoản thuế này trong kỳ.');
        list.unshift({ id: list.length + 1, loc: store, kind, period, due, amount, paid: 0, at: now });
        event = 'Ghi nghĩa vụ thuế ' + kind + ' · ' + period;
        break;
      }
      case 'taxPaid26': {
        const t = s.taxes26?.find((x) => x.id === +b.id);
        if (!t) fail('Khoản thuế không tồn tại.');
        const ref = text(b.ref, 60),
          amount = num(b.amount, 1, 999999999999);
        if (amount > t.amount - t.paid) fail('Số tiền vượt phần thuế chưa nộp.');
        if (s.cash.some((x) => x.taxId && x.ref.toLowerCase() === ref.toLowerCase()))
          fail('Chứng từ đã ghi nhận.');
        if (s.cash.filter((x) => x.loc === t.loc).reduce((n, x) => n + x.amount, 0) < amount)
          fail('Quỹ kho không đủ để ghi nhận chi.');
        t.paid += amount;
        s.cash.unshift({
          at: now,
          loc: t.loc,
          category: 'tax',
          amount: -amount,
          taxId: t.id,
          ref,
          note: 'Thuế ' + t.kind + ' · ' + t.period + ' · CT ' + ref,
        });
        event = 'Ghi nhận nộp thuế ' + t.kind + ' · ' + ref;
        break;
      }
      case 'wallet': {
        const amount = num(b.amount, 1),
          note = text(b.note),
          store = loc();
        if (
          b.kind === 'out' &&
          s.cash.filter((q) => q.loc === store).reduce((v, q) => v + q.amount, 0) < amount
        )
          fail('Số dư của kho không đủ.');
        if (b.kind != null && !['in', 'out'].includes(b.kind)) fail('Loại thu chi không hợp lệ.');
        const category = ['rent', 'salary', 'equipment', 'utility', 'other', 'capital'].includes(b.category)
          ? b.category
          : 'other';
        s.cash.unshift({
          at: now,
          amount: b.kind === 'out' ? -amount : amount,
          loc: store,
          note,
          category,
        });
        event = b.kind === 'out' ? 'Chi ví mô phỏng' : 'Nạp ví mô phỏng';
        break;
      }
      case 'location':
        s.locations[loc()] = text(b.name, 35);
        event = 'Đổi tên kho';
        break;
      default:
        fail('Thao tác không hợp lệ.');
    }
    s.revision++;
    return event;
  }
  const totals = (lines) =>
    lines.reduce(
      (r, o) => ({ sales: r.sales + o.price * o.count, profit: r.profit + (o.price - o.cost) * o.count }),
      { sales: 0, profit: 0 },
    );
  function stats(s, scope, days) {
    const matches = (o) => scope === 'all' || o.loc === Number(scope);
    const end = new Date();
    end.setHours(24, 0, 0, 0);
    const start = +end - days * 86400000;
    const orders = s.orders.filter(matches);
    const done = orders.filter((o) => o.status === 'done');
    const recent = done.filter((o) => Date.parse(o.settled) >= start);
    const past = done.filter(
      (o) => Date.parse(o.settled) < start && Date.parse(o.settled) >= start - days * 86400000,
    );
    const stock = s.products.map((p) => {
      const count = scope === 'all' ? p.qty[0] + p.qty[1] : p.qty[Number(scope)];
      return { ...p, count, level: !count ? 2 : count <= p.min ? 1 : 0 };
    });
    const alerts = stock.filter((p) => p.level).sort((a, b) => a.count - b.count);
    const qty = stock.reduce((n, p) => n + p.count, 0);
    const value = stock.reduce((n, p) => n + p.count * p.cost, 0);
    const pending = orders.filter((o) => o.status === 'pending');
    return {
      matches,
      start,
      end: +end,
      orders,
      recent,
      past,
      stock,
      alerts,
      qty,
      value,
      pending,
      current: totals(recent),
      prior: totals(past),
    };
  }
  // Một quyết định chỉ được ghi vào phiếu và sổ tồn khi mọi điều kiện đều hợp lệ.
  function workView(db, user, departments) {
    const boss = ['manager', 'admin'].includes(user.role);
    const tickets = [];
    for (const t of db.tickets) {
      if (user.role === 'viewer') {
        tickets.push({ id: t.id, dept: t.dept, done: t.done, steps: [], subject: 'Phiếu quan sát' });
        continue;
      }
      const own = t.steps.filter((s) => s.dept === user.dept),
        receiving = !t.done && user.dept === t.dept;
      if (!boss && !receiving && !own.length) continue;
      const prev = t.steps[0];
      // Chỉ gửi các kết quả cần dùng để thực hiện nhiệm vụ hiện tại.
      const needs = {
        7: [0, 3, 11],
        2: [0, 7],
        9: [7, 8],
        8: [7, 9, 11],
        10: [0, 8],
        11: [7, 8, 10],
        5: [2, 11],
        3: [5, 11],
        1: [4, 6],
      };
      const brief =
        boss || receiving
          ? (needs[t.dept] || [])
              .map((id) => t.steps.find((s) => s.dept === id))
              .filter(Boolean)
              .map(({ dept, result, note }) => ({ dept, result, note }))
          : [];
      tickets.push({
        ...t,
        steps: boss ? t.steps : own,
        brief,
        route: t.steps.map((s) => s.dept).reverse(),
        incoming:
          prev?.to === t.dept && (boss || receiving)
            ? { dept: prev.dept, result: prev.result, note: prev.note }
            : null,
      });
    }
    const supplies = [];
    if (boss || user.dept === 9) {
      const ledger = db.ledger;
      ledger?.products.forEach((p) =>
        p.qty.forEach((n, l) => {
          if (n > 0)
            supplies.push({
              key: p.id + '-' + l,
              desc: ledger.locations[l] + ' · ' + p.name + ' (' + n + ')',
            });
        }),
      );
    }
    return { departments, tickets, supplies };
  }
  function progress(db, user, b, departments) {
    const bad = (m, status = 400) => {
      throw Object.assign(Error(m), { status });
    };
    const clean = (v, max) => {
      if (typeof v !== 'string' || !v.trim() || v.trim().length > max || /[\x00-\x1f]/.test(v))
        bad('Kiểm tra thông tin nhập.');
      return v.trim();
    };
    const d = departments[b.dept];
    if (!Number.isInteger(b.dept) || !d || !Number.isInteger(b.choice) || !d.options[b.choice])
      bad('Kết quả không hợp lệ.');
    if (!['manager', 'admin'].includes(user.role) && !(user.role === 'staff' && user.dept === d.id))
      bad('Bạn không có quyền xử lý phiếu này.', 403);
    let t;
    if (b.id != null) {
      t = db.tickets.find((x) => x.id === b.id);
      if (!t || t.done || t.dept !== d.id || b.revision !== t.revision)
        bad('Phiếu đã thay đổi. Hãy tải lại sổ công việc.', 409);
    } else {
      const subject = clean(b.subject, 100);
      if (
        d.id === 0 &&
        db.tickets.some((q) => !q.done && q.subject.toUpperCase() === subject.toUpperCase())
      )
        bad('Xe này đã có phiếu mở. Hãy chọn phiếu đang xử lý.', 409);
      t = { id: (db.tickets[0]?.id || 0) + 1, subject, dept: d.id, steps: [], revision: 0 };
    }
    let note = clean(b.note, 180);
    if ([2, 5].includes(d.id) && !/^[1-9]\d{0,11}$/.test(note))
      bad('Nhập số tiền nguyên dương, tối đa 12 chữ số.');
    const [result, to] = d.options[b.choice];
    const step = { at: new Date().toISOString(), username: user.username, dept: d.id, note, result, to };
    if (b.supply) {
      if (d.id !== 9 || to !== 8) bad('Chỉ kho phụ tùng được cấp vật tư cho xưởng.');
      const l = db.ledger,
        n = Number(b.units);
      if (!l || !Number.isInteger(n) || n < 1 || n > 999 || !/^\d+-[01]$/.test(b.supply))
        bad('Kiểm tra kho và số lượng.');
      const [pid, loc] = b.supply.split('-').map(Number),
        p = l.products.find((p) => p.id === pid);
      if (!p || p.qty[loc] < n) bad('Không đủ phụ tùng. Hãy tải lại tồn kho.', 409);
      step.issue = { pid, loc, n };
      step.note = note + ' · ' + p.name + ' × ' + n + ' · ' + l.locations[loc];
      p.qty[loc] -= n;
      l.revision++;
    }
    t.steps.unshift(step);
    t.done = to === null;
    t.dept = to ?? d.id;
    t.revision++;
    if (b.id == null) db.tickets.unshift(t);
    return { id: t.id, revision: t.revision, to, result, issue: step.issue };
  }
  function businessView(db) {
    const service26 = (db.hub?.cases || [])
      .filter((c) => c.total && c.state !== 'cancel')
      .map((c) => ({
        id: c.id,
        loc: c.loc,
        plate: c.plate,
        bike: c.bike,
        customer: c.customer,
        state: c.state,
        total: c.total,
        invoice: c.invoice,
        paidAt: c.paidAt,
        deliveredAt: c.deliveredAt,
        nextDate: c.nextDate,
        nextKm: c.nextKm,
        odo: c.odo,
      }));
    const vendors26 = (db.hub?.purchases || [])
      .filter((x) => x.status === 'due')
      .map((x) => ({ id: x.id, loc: x.loc, total: x.total }));
    return { ...db.ledger, service26, vendors26, hubRev: db.hub?.rev };
  }
  function fund26(s, scope = 'all') {
    const matches = (x) => scope === 'all' || x.loc === +scope;
    const cash = s.cash.filter(matches),
      taxes = (s.taxes26 || []).filter(matches),
      services = (s.service26 || []).filter(matches);
    const sum = (xs, fn) => xs.reduce((n, x) => n + fn(x), 0);
    const income = sum(cash, (x) => Math.max(x.amount, 0)),
      spent = sum(cash, (x) => Math.max(-x.amount, 0)),
      balance = income - spent;
    const unpaid = services.filter((c) => c.state === 'done' && !c.invoice);
    const delivered = services.filter((c) => c.state === 'done');
    const taxPaid = sum(taxes, (t) => t.paid),
      taxDue = sum(taxes, (t) => t.amount - t.paid);
    const supplierDue = sum((s.vendors26 || []).filter(matches), (q) => q.total);
    return {
      cash,
      taxes,
      services,
      income,
      spent,
      balance,
      unpaid,
      taxDue,
      taxPaid,
      supplierDue,
      remaining: balance - taxDue - supplierDue,
      owed: sum(unpaid, (c) => c.total),
      collected: sum(
        delivered.filter((c) => c.invoice),
        (c) => c.total,
      ),
      delivered: sum(delivered, (c) => c.total),
      count: delivered.length,
      serviceIncome: sum(
        services.filter((c) => c.invoice),
        (c) => c.total,
      ),
    };
  }
  return { workView, progress, initial, apply, stats, totals, code, sku, businessView, fund26 };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Ledger;
