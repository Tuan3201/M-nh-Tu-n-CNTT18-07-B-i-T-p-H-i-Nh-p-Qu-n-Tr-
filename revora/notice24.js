// Thông tin người nhận tách khỏi dữ liệu phòng ban. Chỉ quản lý được truy cập.
const Notice24 = (() => {
  const kinds = {
    test: 'Đây là thư kiểm tra kết nối Gmail. Trạng thái hồ sơ không thay đổi.',
    receipt: 'Gara đã ghi nhận thanh toán dịch vụ.',
    diag: 'Đã tiếp nhận xe và chuyển sang chẩn đoán.',
    pricing: 'Đang chuẩn bị báo giá.',
    consent: 'Vui lòng kiểm tra báo giá trong hồ sơ.',
    parts: 'Đang chuẩn bị vật tư.',
    repair: 'Xe đã chuyển tới xưởng sửa chữa.',
    qc: 'Xe đã chuyển tới phòng kiểm định.',
    wash: 'Đã sửa xong, xe đang chuyển sang vệ sinh.',
    bill: 'Xe đã qua kiểm định. Vui lòng liên hệ gara để thanh toán.',
    ready: 'Xe đã sẵn sàng nhận tại gara.',
    done: 'Xe đã được bàn giao. Cảm ơn bạn đã sử dụng dịch vụ.',
    flow: 'Quy trình liên phòng đã hoàn tất.',
    step: 'Đã hoàn tất một công đoạn.',
    tasks: 'Các công việc trong hồ sơ đã được duyệt xong.',
  };
  const channels = { gmail: 'Gmail', zalo: 'Zalo ZBS', hook: 'Webhook' };
  const box = (db) => (db.notices24 ??= { seq: 0, rev: 0, people: [], queue: [] });
  function events(db, pid) {
    const list = [],
      p = db.team20?.projects.find((x) => x.id === pid),
      rv = db.hub?.cases.find((x) => 'RV' + x.id === pid);
    if (rv) {
      let prev;
      for (const e of [...rv.log].reverse()) {
        if (e.state !== 'test' && e.state !== prev && Object.hasOwn(kinds, e.state))
          list.push({ code: e.state, at: e.at, id: pid + '-rv-' + e.rev });
        if (e.receipt26)
          list.push({
            code: 'receipt',
            at: e.at,
            id: pid + '-payment-' + e.receipt26.invoice,
            ...e.receipt26,
          });
        prev = e.state;
      }
    }
    const tasks = (db.team20?.tasks || []).filter((t) => t.pid === pid);
    for (const t of tasks) {
      if (!t.closed || t.state !== 'done') continue;
      const code = t.link22
        ? t.link22.next
          ? 'step'
          : 'flow'
        : tasks.every((v) => v.state === 'done' && v.closed <= t.closed)
          ? 'tasks'
          : 'step';
      list.push({
        id: pid + '-' + t.id + '-' + t.closed,
        code,
        at: t.closed,
        tid: t.id,
        dept: t.dept,
        next: tasks.find((x) => x.id === t.link22?.next)?.dept,
        sim: !!(t.sample || p?.sample || (t.link22 && !t.link22.real)),
      });
    }
    return list.sort((a, b) => b.at - a.at);
  }
  const scopes = {
    complete: ['step', 'tasks', 'flow', 'wash'],
    job: ['step', 'tasks', 'flow'],
    repair: ['wash'],
    receipt: ['receipt'],
    service26: ['wash', 'ready', 'done', 'receipt'],
    vehicle: ['wash', 'bill', 'ready', 'done'],
    final: ['flow', 'tasks', 'ready', 'done'],
    all: Object.keys(kinds).filter((k) => k !== 'test' && k !== 'receipt'),
  };
  const accepts = (p, e) => Object.hasOwn(scopes, p.scope) && scopes[p.scope].includes(e.code);
  const validEmail = (to) =>
    typeof to === 'string' &&
    to.length < 200 &&
    /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(to) &&
    !/[\r\n]|\.\.|^\.|\.@/.test(to);
  const allowed = (p, q) =>
    p &&
    p.id === q.who &&
    p.pid === q.pid &&
    p.channel === q.channel &&
    !q.event.sim &&
    (q.event.code === 'test' ? p.channel === 'gmail' : p.auto && accepts(p, q.event));
  function message(p, e) {
    const units = [
      'Lễ tân',
      'Điều hành',
      'Kinh doanh',
      'Chăm sóc khách hàng',
      'Marketing',
      'Kế toán',
      'Nhân sự',
      'Chẩn đoán',
      'Xưởng sửa chữa',
      'Kho phụ tùng',
      'Vệ sinh',
      'Kiểm định',
    ];
    const status =
      (kinds[e.code] || 'Gara đang theo dõi hồ sơ của bạn.') +
      (e.next !== undefined ? ' Chuyển từ ' + units[e.dept] + ' sang ' + units[e.next] + '.' : '');
    const topic = {
      receipt: 'Đã nhận thanh toán',
      test: 'Thư thử Gmail',
      wash: 'Đã sửa xong xe',
      ready: 'Mời nhận xe',
      step: 'Xong công việc',
      tasks: 'Đã xong công việc',
      flow: 'Xong quy trình',
    }[e.code];
    const subject = 'REVORA MOTO · ' + p.pid + (e.tid ? ' · ' + e.tid : '') + (topic ? ' · ' + topic : '');
    const when = Number.isFinite(e.at)
      ? new Date(e.at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
      : '';
    return {
      subject,
      status,
      body:
        (e.sim ? '[MÔ PHỎNG] ' : '') +
        'Xin chào ' +
        p.name +
        ',\n\n' +
        subject +
        '\n' +
        status +
        (e.code === 'receipt'
          ? '\nPhiếu thu BH-' +
            String(e.invoice).padStart(5, '0') +
            ' · ' +
            Number(e.amount).toLocaleString('vi-VN') +
            ' ₫. Đây là xác nhận thu tiền nội bộ.'
          : '') +
        (e.code === 'wash'
          ? ' Xe còn cần được kiểm tra. Vui lòng chờ gara xác nhận trước khi đến nhận.'
          : '') +
        (when ? '\nThời điểm cập nhật: ' + when + ' (giờ Việt Nam)' : '') +
        '\n\nREVORA MOTO',
    };
  }
  function check(ok, msg, status = 400) {
    if (!ok) throw Object.assign(Error(msg), { status });
  }
  function capture(db) {
    const b = db.notices24;
    if (!b?.people.length) return;
    const groups = new Map();
    for (const person of b.people) {
      if (!person.auto) continue;
      if (!groups.has(person.pid)) groups.set(person.pid, events(db, person.pid));
      for (const e of groups.get(person.pid)) {
        if (e.at < person.since || e.sim || !accepts(person, e) || person.seen.includes(e.id)) continue;
        person.seen.push(e.id);
        b.queue.unshift({
          id: 'N' + ++b.seq,
          pid: person.pid,
          who: person.id,
          channel: person.channel,
          event: e,
          status: 'pending',
          at: Date.now(),
        });
        b.rev++;
      }
    }
  }
  function request(db, u, body, available, preview = false) {
    check(['admin', 'manager'].includes(u?.role) && !u.locked, 'Cần quyền quản lý.', 403);
    const b = box(db),
      { pid, action } = body;
    check(
      db.team20?.projects.some((p) => p.id === pid) || db.hub?.cases.some((x) => 'RV' + x.id === pid),
      'Không tìm thấy hồ sơ.',
    );
    const records = () => b.people.filter((p) => p.pid === pid);
    const validScope = (scope) =>
      Object.hasOwn(scopes, scope) &&
      (!['vehicle', 'repair', 'receipt', 'service26'].includes(scope) || pid.startsWith('RV'));
    const now = Date.now();
    const gmail = () => records().find((p) => p.id === body.item && p.channel === 'gmail');
    if (action !== 'read') {
      check(b.rev === body.rev, 'Danh sách vừa thay đổi. Hãy mở lại.', 409);
      if (action === 'add') {
        const channel = body.channel;
        check(Object.hasOwn(channels, channel), 'Chọn kênh hợp lệ.');
        const name = String(body.recipient || '').trim();
        check(name && name.length <= 90 && !/[\r\n]/.test(name), 'Tên người nhận không hợp lệ.');
        const to =
          channel === 'hook'
            ? 'Webhook'
            : String(body.to || '')
                .trim()
                .toLowerCase();
        check(
          channel === 'hook'
            ? u.role === 'admin'
            : channel === 'gmail'
              ? validEmail(to)
              : /^(0|84)[35789]\d{8}$/.test(to),
          'Kiểm tra email, số Zalo hoặc quyền quản trị.',
        );
        const address = channel === 'zalo' ? to.replace(/^0/, '84') : to;
        check(
          !records().some((p) => p.channel === channel && p.to === address),
          'Người nhận này đã được thêm cho kênh đã chọn.',
        );
        check(
          validScope(body.scope) && (channel === 'gmail' || !['receipt', 'service26'].includes(body.scope)),
          'Phạm vi không đúng.',
        );
        const auto = body.auto === 'on';
        check(
          !auto || (!preview && available[channel] && body.consent === 'on'),
          'Cần cấu hình kênh và xác nhận quyền gửi tự động.',
        );
        b.people.unshift({
          id: 'P' + ++b.seq,
          name,
          to: address,
          pid,
          channel,
          auto,
          scope: body.scope,
          since: now,
          seen: events(db, pid).map((e) => e.id),
          by: u.id,
        });
      } else if (action === 'settings') {
        const p = gmail();
        check(p && !preview && validScope(body.scope), 'Kiểm tra lại người nhận và phạm vi.');
        check(
          !b.queue.some((q) => q.who === p.id && q.status === 'sending'),
          'Đang gửi thư. Hãy thử lại sau.',
        );
        const auto = body.auto === 'on';
        check(
          !auto || (available.gmail && body.consent === 'on' && validEmail(p.to)),
          'Hãy cấu hình Gmail và xác nhận quyền gửi.',
        );
        if (!p.auto || p.scope !== body.scope || !auto) {
          p.since = now;
          p.seen = events(db, pid).map((e) => e.id);
        }
        Object.assign(p, { auto, scope: body.scope, by: u.id });
        for (const q of b.queue)
          if (q.who === p.id && q.status === 'pending' && (!auto || !allowed(p, q))) q.status = 'cancelled';
      } else if (action === 'test') {
        const p = gmail();
        check(u.role === 'admin' && !preview, 'Chỉ quản trị viên được gửi thử.', 403);
        check(
          available.gmail && p && validEmail(p.to) && body.consent === 'on',
          'Kiểm tra kết nối và xác nhận người nhận thư thử.',
        );
        const recent = b.queue.filter((q) => q.event.code === 'test' && now - q.at < 3600000);
        check(
          recent.length < 10 && !recent.some((q) => q.who === p.id && now - q.at < 60000),
          'Hãy đợi trước khi thử lại. Tối đa 1 lần/phút/người và 10 lần/giờ toàn hệ thống.',
          429,
        );
        const id = 'N' + ++b.seq;
        b.queue.unshift({
          id,
          pid,
          who: p.id,
          channel: 'gmail',
          event: { id: 'test-' + id, code: 'test', at: now },
          status: 'pending',
          at: now,
        });
      } else if (action === 'remove') {
        const p = records().find((p) => p.id === body.item);
        check(p && (p.channel !== 'hook' || u.role === 'admin'), 'Không thể gỡ người nhận.');
        check(
          !b.queue.some((q) => q.who === p.id && q.status === 'sending'),
          'Có tin đang gửi. Hãy thử lại sau.',
        );
        b.people = b.people.filter((x) => x !== p);
        for (const q of b.queue) if (q.who === p.id && q.status === 'pending') q.status = 'cancelled';
      } else if (action === 'retry') {
        const item = b.queue.find((x) => x.pid === pid && x.id === body.item);
        check(
          !preview &&
            item &&
            ['failed', 'unknown'].includes(item.status) &&
            records().some(
              (p) =>
                item.event.code !== 'test' &&
                allowed(p, item) &&
                (p.channel !== 'hook' || u.role === 'admin'),
            ) &&
            available[item.channel],
          'Không thể gửi lại.',
        );
        item.status = 'pending';
        delete item.error25;
        delete item.retries;
        delete item.nextTry;
      } else check(false, 'Thao tác không hợp lệ.');
      b.rev++;
    }
    const pub = ({ seen, ...r }) => r,
      people = records().map(pub);
    const unique = new Map(
      b.people
        .filter((p) => p.channel !== 'hook')
        .map((p) => [p.channel + '|' + p.to, { name: p.name, to: p.to, channel: p.channel }]),
    );
    return {
      pid,
      rev: b.rev,
      people,
      book: [...unique.values()],
      available,
      events: events(db, pid).slice(0, 50),
      queue: b.queue.filter((q) => q.pid === pid).slice(0, 60),
      preview,
    };
  }
  return { channels, kinds, validEmail, allowed, events, accepts, capture, request, message };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Notice24;
