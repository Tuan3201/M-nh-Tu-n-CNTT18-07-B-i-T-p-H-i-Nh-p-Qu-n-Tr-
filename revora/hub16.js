// Cùng quy tắc chuyển trạng thái cho bản Node và bản trưng bày. Node kiểm tra lại mọi lệnh.
const Hub16 = (() => {
  const X =
    typeof Core17 !== 'undefined' ? Core17 : typeof require === 'function' ? require('./core17.js') : null;
  const inspection26 = [
    'Phanh, lốp và vành',
    'Tay lái, giảm xóc và chân chống',
    'Đèn, còi và nguồn điện',
    'Truyền động, xích hoặc dây đai',
    'Dầu, nước làm mát và rò rỉ',
    'Đối chiếu hạng mục sửa chữa',
  ];
  const states = {
    booked: ['Chờ tiếp nhận', 0],
    rescue: ['Yêu cầu cứu hộ', 3],
    out: ['Đến hiện trường', 3],
    loading: ['Đưa xe lên sàn', 3],
    back: ['Chở về gara', 3],
    diag: ['Chẩn đoán', 7],
    pricing: ['Lập báo giá', 2],
    consent: ['Khách duyệt giá', 2],
    parts: ['Chờ cấp vật tư', 9],
    repair: ['Đang sửa chữa', 8],
    wash: ['Vệ sinh xe', 10],
    qc: ['Kiểm định', 11],
    bill: ['Chọn thời điểm thu tiền', 5],
    ready: ['Kho B1', 3],
    pickup: ['Khách đến lấy', 3],
    home: ['Chờ giao tận nơi', 3],
    delivery: ['Đang giao tận nơi', 3],
    done: ['Đã giao', 3],
    cancel: ['Đã hủy', 0],
  };
  const dep = (s) => states[s][1],
    open = (c) => !['done', 'cancel'].includes(c.state),
    traffic = ['out', 'loading', 'back', 'delivery'];
  const points = [
    ['Gara', 0, 0],
    ['Cầu Ánh Dương', 48, -48],
    ['Hồ Trung tâm', 0, -48],
    ['Bến Nam', -48, 48],
    ['Phố Cổ', -48, 0],
    ['Công viên', 48, 48],
  ];
  const goal = (c) => points[c.state === 'back' ? 0 : c.place];
  const fits = (x, z) =>
    Math.max(Math.abs(x), Math.abs(z)) <= 52.5 &&
    Math.min(Math.abs(x - Math.round(x / 48) * 48), Math.abs(z - Math.round(z / 48) * 48)) <= 4.6;
  // Phân loại k láng giềng gần nhất theo độ tương đồng cosine của cụm ký tự.
  // Các ví dụ là dữ liệu minh họa, không dùng để kết luận tình trạng an toàn của xe.
  const classes = {
    batt: [
      'Điện khởi động',
      14,
      80000,
      25,
      'Đèn yếu khi đề, tình trạng nguồn và đầu nối',
      'đề yếu không nổ|hết bình không đề được|ắc quy yếu|còi kêu nhỏ|đèn mờ mất điện|không khởi động được|bình điện',
    ],
    brake: [
      'Hệ thống phanh',
      4,
      125000,
      26,
      'Độ mòn má phanh, tình trạng đĩa và đường dầu',
      'phanh kêu|bóp phanh không ăn|bó phanh|thắng không ăn|mất phanh|rung khi phanh|má phanh mòn',
    ],
    tire: [
      'Lốp và bánh xe',
      7,
      100000,
      26,
      'Áp suất, vết thủng và bề mặt lốp',
      'lốp thủng|thủng săm|nổ lốp|xịt lốp|bánh sau xẹp|lốp mòn|lốp cán đinh|mất hơi',
    ],
    chain: [
      'Bộ truyền động',
      12,
      140000,
      26,
      'Độ chùng sên, nhông và đĩa truyền động',
      'sên kêu|xích chùng|nhông xích|sên nhông dĩa|đứt xích|giật khi sang số',
    ],
    plug: [
      'Đánh lửa',
      3,
      130000,
      24,
      'Đọc lỗi và đối chiếu đánh lửa, cấp nhiên liệu',
      'khó khởi động|máy rung|bỏ máy|hụt ga|không lên ga|bugi|giật khi tăng ga|chết máy',
    ],
    oil: [
      'Bôi trơn',
      1,
      85000,
      24,
      'Tình trạng dầu và dấu hiệu rò rỉ',
      'thay dầu|thay nhớt|nhớt đen|rò dầu|chảy nhớt|thiếu dầu máy',
    ],
    full: [
      'Bảo dưỡng tổng quát',
      5,
      185000,
      24,
      'Kiểm tra tổng quát, đường nạp và lịch sử bảo dưỡng',
      'bảo dưỡng tổng quát|tốn xăng|hao xăng|lọc gió|bảo dưỡng định kỳ|kiểm tra xe',
    ],
  };
  const norm = (v) =>
    v
      .toLowerCase()
      .replace(/đ/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const grams = (x) => {
    const t = ' ' + norm(x) + ' ';
    return new Set(Array.from({ length: Math.max(0, t.length - 2) }, (_, i) => t.slice(i, i + 3)));
  };
  const train = Object.entries(classes).flatMap(([k, a]) => a[5].split('|').map((t) => [k, t, grams(t)]));
  function advise(text, stock = [], cases = [], people = []) {
    const sample = grams(text),
      scores = {};
    const matches = train
      .map(([k, example, v]) => ({
        k,
        example,
        score: [...v].filter((t) => sample.has(t)).length / Math.sqrt(v.size * Math.max(sample.size, 1)),
      }))
      .sort((a, b) => b.score - a.score);
    for (const { k, score } of matches.slice(0, 5)) scores[k] = (scores[k] || 0) + score ** 2;
    let keys = Object.keys(scores).sort((a, b) => scores[b] - scores[a]);
    const weak = matches[0].score < 0.26;
    if (weak) keys = ['full'];
    return keys
      .filter((k, i) => !i || scores[k] > 0.08)
      .slice(0, 3)
      .map((k) => {
        const [name, pid, labor, preferred, check] = classes[k],
          best = matches.find((m) => m.k === k);
        const p = stock.find(
          (p) =>
            p.id === pid &&
            norm(p.name).includes(
              norm(
                {
                  batt: 'ắc quy',
                  brake: 'má phanh',
                  plug: 'bugi',
                  oil: 'nhớt',
                  tire: 'lốp',
                  chain: 'sên',
                  full: 'lọc gió',
                }[k],
              ),
            ),
        );
        const possible = [preferred, 24, 25, 26].filter(
          (n) => !people[n]?.off && !cases.some((c) => c.tech === n && c.state === 'repair'),
        );
        return {
          k,
          name,
          check,
          labor,
          part: p?.id || 0,
          tech: possible[0] ?? null,
          example: weak ? 'Cần thêm mô tả' : best.example,
          estimate: labor + (p?.price || 0),
          weak,
        };
      });
  }
  function init(db) {
    return (db.hub ??= {
      rev: 0,
      cases: [],
      vehicles: [],
      people: Array.from({ length: 36 }, () => ({
        minutes: 0,
        rate: 45000,
        bonus: 0,
        penalty: 0,
        kpi: 0,
        off: false,
      })),
      purchases: [],
      suppliers: [],
      equipment: {},
      events: [],
      climate: { night: false, rain: false },
      seq: 0,
    });
  }
  function fail(message, status = 400) {
    throw Object.assign(Error(message), { status });
  }
  const val = (s, n = 80) => {
    if (typeof s !== 'string' || !s.trim() || s.trim().length > n || /[\x00-\x1f]/.test(s))
      fail('Vui lòng kiểm tra nội dung nhập.');
    return s.trim();
  };
  const int = (s, a, b) => {
    if (
      !['number', 'string'].includes(typeof s) ||
      String(s).trim() === '' ||
      !Number.isSafeInteger(+s) ||
      +s < a ||
      +s > b
    )
      fail('Giá trị nằm ngoài phạm vi.');
    return +s;
  };
  const boss = (u) => ['admin', 'manager'].includes(u.role);
  function roster(db, online) {
    const slots = {};
    for (const u of db.users)
      if (u.role === 'staff' && !u.locked) {
        const n = [0, 1, 2].map((k) => u.dept * 3 + k).find((i) => !slots[i]);
        if (n !== undefined) slots[n] = { name: u.name, id: u.id, online: online.includes(u.id) };
      }
    return slots;
  }
  function view(db, u, online = []) {
    const h = init(db),
      own = u.role === 'customer',
      v = u.role === 'viewer',
      all = boss(u),
      hr = all || u.dept === 6;
    const slots = roster(db, online);
    const visible = (c) => !own || c.client === u.id;
    const cases = h.cases.filter(visible).map((c) => {
      if (v)
        return {
          id: c.id,
          plate: 'RV-' + c.id,
          bike: c.bike,
          state: c.state,
          slot: c.slot,
          tech: c.tech,
          kind: c.kind,
          since: c.since,
          place: c.place,
          pos: c.pos,
          log: [],
        };
      const { pin, cost, ...other } = c;
      return {
        ...other,
        ...((own || (all && (c.walkin || c.client === u.id))) &&
        ['ready', 'pickup', 'home', 'delivery'].includes(c.state)
          ? { pin }
          : {}),
        ...(all || u.dept === 5 ? { cost } : {}),
      };
    });
    const people = h.people.map((p, i) => ({
      off: p.off,
      online: slots[i]?.online,
      name: own ? undefined : slots[i]?.name,
      mine: slots[i]?.id === u.id,
      ...(hr || slots[i]?.id === u.id ? p : {}),
    }));
    const products = db.ledger.products.map(({ id, name, qty, price, cost, min }) => ({
      id,
      name,
      price,
      qty: own ? [] : qty,
      min,
      ...(all || u.dept === 9 || u.dept === 5 ? { cost } : {}),
    }));
    const finance = all || [9, 5].includes(u.dept);
    return {
      lab: X.view(h, u, db.ledger, all),
      rev: h.rev,
      now: Date.now(),
      ledgerRev: db.ledger.revision,
      ...(all || u.dept === 5 ? { fund26: db.ledger.cash.reduce((n, x) => n + x.amount, 0) } : {}),
      locations: db.ledger.locations,
      products,
      cases,
      people,
      vehicles: h.vehicles.filter((q) => (own ? q.client === u.id : !v)),
      equipment: h.equipment,
      climate: h.climate,
      purchases: finance ? h.purchases : [],
      suppliers: finance ? h.suppliers : [],
      events: own
        ? h.events.filter((e) => e.id && cases.some((c) => c.id === e.id))
        : h.events.map((e) =>
            v
              ? {
                  at: e.at,
                  zone: e.zone,
                  title: states[e.state]?.[0] || 'Hoạt động',
                  state: e.state,
                  id: e.id,
                }
              : e,
          ),
    };
  }
  function apply(db, u, b, lib, models, token) {
    const h = init(db),
      l = db.ledger,
      now = Date.now(),
      at = new Date(now).toISOString();
    const management = boss(u),
      allow = (...z) => {
        if (!management && !(u.role === 'staff' && z.includes(u.dept)))
          fail('Tài khoản không được thực hiện bước này.', 403);
      };
    const client = u.role === 'customer',
      onlyOwner = (c) => {
        if (!(management && (c.walkin || c.client === u.id || !c.state)) && (!client || c.client !== u.id))
          fail('Chỉ chủ xe hoặc người quản lý mới được xác nhận.', 403);
      };
    if (b.rev !== h.rev) fail('Hồ sơ đã thay đổi. Đã yêu cầu tải lại dữ liệu.', 409);
    if (u.role === 'viewer') fail('Chế độ xem.', 403);
    const getProd = (id) => l.products.find((p) => p.id === +id) || fail('Chọn mã phụ tùng hợp lệ.');
    const day = (s) => {
      if (typeof s !== 'string' || !Number.isFinite(Date.parse(s))) fail('Ngày hẹn không hợp lệ.');
      return new Date(s).toISOString();
    };
    let c = h.cases.find((q) => q.id === +b.id),
      zone = 0,
      title = '',
      from = null;
    const requireStage = (...s) => {
      if (!c || !s.includes(c.state)) fail('Bước này đã được xử lý hoặc không phù hợp.', 409);
    };
    function stage(s, text) {
      from = c.state ? dep(c.state) : null;
      c.state = s;
      c.since = now;
      zone = dep(s);
      title = text || states[s][0];
    }
    const idleTruck = () => {
      if (h.cases.some((q) => traffic.includes(q.state))) fail('Xe cứu hộ đang thực hiện chuyến khác.');
    };
    const bay = (id) => {
      if (h.equipment[id]) fail('Thiết bị đang bảo trì.');
      if (
        h.cases.some(
          (q) =>
            q.id !== c.id &&
            (q.state === 'repair' && q.backup ? 7 : dep(q.state)) === id &&
            ['diag', 'repair', 'wash', 'qc'].includes(q.state),
        )
      )
        fail('Bệ đang có xe. Hãy hoàn thành xe trước.');
    };
    const onDuty = (i) =>
      !Object.values(h.equipment).some((q) => q.person === i) &&
      !h.people[i].off &&
      !h.cases.some((q) => (q.tech === i || q.helper === i) && q.state === 'repair' && c !== q);
    const vehicle = () => {
      const plate = val(b.plate, 20).toUpperCase(),
        bike = val(b.bike, 48);
      if (!models.includes(bike)) fail('Chọn một mẫu xe trong danh sách.');
      const key = norm(plate).replaceAll(' ', '');
      if (!key) fail('Biển số không hợp lệ.');
      const prev = h.vehicles.find((v) => v.key === key);
      if (prev && (prev.client !== u.id || prev.bike !== bike)) fail('Biển số đã gắn với hồ sơ khác.');
      if (prev) return prev;
      const v = { id: ++h.seq, key, plate, bike, client: u.id };
      h.vehicles.unshift(v);
      return v;
    };
    X.guard(h, c, b, fail);
    if (typeof b.action === 'string' && /1[78]$/.test(b.action)) {
      ({ title, zone, from, c } = X.apply({
        b,
        c,
        h,
        u,
        at,
        l,
        allow,
        onlyOwner,
        requireStage,
        fail,
        int,
        val,
        dep,
        onDuty,
        lib,
      }));
    } else
      switch (b.action) {
        case 'vehicle': {
          if (!client) allow(0);
          const v = vehicle();
          title = 'Lưu xe ' + v.plate;
          c = null;
          break;
        }
        case 'removeVehicle': {
          const v = h.vehicles.find((x) => x.id === +b.vid);
          if (!v) fail('Chưa chọn xe.');
          if (v.client !== u.id) fail('Chỉ tài khoản đã lưu xe mới được gỡ xe.', 403);
          if (h.cases.some((x) => open(x) && x.vid === v.id)) fail('Xe còn phiếu mở.');
          h.vehicles = h.vehicles.filter((x) => x !== v);
          title = 'Gỡ xe khỏi danh sách';
          c = null;
          break;
        }
        case 'book': {
          if (!client) allow(0, 3);
          const v = b.vid ? h.vehicles.find((x) => x.id === +b.vid) : vehicle();
          if (!v || (client && v.client !== u.id)) fail('Xe không thuộc tài khoản.', 403);
          const active = h.cases.filter(open);
          if (active.length >= 12 || active.some((x) => x.vid === v.id))
            fail('Đã đủ 12 xe hoặc xe có phiếu đang mở.');
          const slot = Array.from({ length: 12 }, (_, n) => n).find(
            (n) => !active.some((q) => q.slot === n),
          );
          const problem = val(b.problem, 280),
            place = int(b.place, 0, points.length - 1);
          const when = b.when && !place ? day(b.when) : at;
          if (Date.parse(when) < now - 60000) fail('Chọn thời gian từ hiện tại.');
          const ai = advise(problem, l.products, h.cases, h.people);
          c = {
            id: ++h.seq,
            vid: v.id,
            bike: v.bike,
            plate: v.plate,
            client: v.client,
            walkin: !client && !db.users.some((a) => a.id === v.client && a.role === 'customer'),
            customer: client
              ? u.name
              : val(b.customer || db.users.find((a) => a.id === v.client)?.name || u.name, 60),
            problem,
            odo: b.odo == null || b.odo === '' ? null : int(b.odo, 0, 9999999),
            when,
            slot,
            place,
            kind: ai[0].k,
            tech: ai[0].tech,
            suggestions: ai.map((o) => o.k),
            log: [],
          };
          h.cases.unshift(c);
          stage(place ? 'rescue' : 'booked');
          break;
        }
        case 'dispatch':
        case 'deliver': {
          allow(3);
          const home = b.action === 'deliver';
          requireStage(home ? 'home' : 'rescue');
          idleTruck();
          c.pos = { x: 0, z: 0, a: 0, time: now };
          c.trail = [...(c.trail || []), c.pos];
          stage(home ? 'delivery' : 'out');
          break;
        }
        case 'move': {
          allow(3);
          requireStage('out', 'back', 'delivery');
          const { x, z, a } = b;
          if (![x, z, a].every(Number.isFinite) || !fits(x, z)) fail('Xe ngoài đường chạy.');
          if (Math.hypot(x - c.pos.x, z - c.pos.z) > Math.min(22, 4 + (now - c.pos.time) * 0.038))
            fail('Chuyến xe đã thay đổi vị trí.', 409);
          c.pos = { x, z, a, time: now };
          if (c.trail.length >= 1200) c.trail = c.trail.filter((_, i) => i % 2 === 0);
          c.trail.push(c.pos);
          h.rev++;
          return { id: c.id, title: 'Đang di chuyển', rev: h.rev };
        }
        case 'arrive': {
          allow(3);
          requireStage('out', 'back', 'delivery');
          const [, x, z] = goal(c);
          if (Math.hypot(c.pos.x - x, c.pos.z - z) > 5.5) fail('Hãy đưa xe vào vòng đích.');
          if (c.state === 'delivery') {
            checkPin();
            finish();
          } else if (c.state === 'out') stage('loading');
          else {
            c.place = 0;
            stage('booked', 'Đã đưa xe về gara');
          }
          break;
        }
        case 'load':
          allow(3);
          requireStage('loading');
          if (now - c.since < 4000) fail('Đợi sàn nâng thu vào đủ 4 giây.');
          stage('back');
          break;
        case 'receive':
          allow(0);
          requireStage('booked');
          bay(7);
          stage('diag');
          break;
        case 'diagnose': {
          allow(7);
          requireStage('diag');
          if (!Object.hasOwn(classes, b.kind)) fail('Chọn nhóm kiểm tra.');
          c.kind = b.kind;
          c.note = val(b.note, 200);
          c.tech = int(b.tech, 24, 26);
          if (!onDuty(c.tech)) fail('Kỹ thuật viên không rảnh.');
          stage('pricing', 'Đã kiểm tra · ' + classes[c.kind][0]);
          break;
        }
        case 'quote': {
          allow(2);
          requireStage('pricing');
          if (b.ledgerRev !== l.revision) fail('Kho vừa cập nhật. Xem lại giá.', 409);
          const lines = [];
          for (const suffix of ['', '2', '3', '4', '5']) {
            const key = b['pid' + suffix];
            if (key == null || key === '0' || key === 0) continue;
            const part = getProd(int(key, 1, 99999999));
            if (lines.some((x) => x.pid === part.id))
              fail('Vật tư trùng. Hãy gộp số lượng thành một dòng.');
            lines.push({
              pid: part.id,
              name: part.name,
              price: part.price,
              count: int(b['count' + suffix], 1, 99),
            });
          }
          c.lines26 = lines;
          c.pid = lines[0]?.pid || 0;
          c.part = lines[0]?.name || 'Chỉ tính công';
          c.loc = int(b.loc, 0, 1);
          c.count = lines[0]?.count || 0;
          c.labor = int(b.labor, 1, 99999999);
          c.discount = int(b.discount || 0, 0, 999999999);
          c.total =
            (c.extra || 0) + lines.reduce((n, x) => n + x.price * x.count, 0) + c.labor - c.discount;
          if (c.total < 1) fail('Tổng tiền sau giảm giá phải lớn hơn 0.');
          if (c.total > 999999999) fail('Giá trị quá lớn.');
          stage('consent', 'Gửi báo giá');
          break;
        }
        case 'approve':
        case 'decline': {
          requireStage('consent');
          onlyOwner(c);
          stage(
            b.action === 'approve' ? 'parts' : 'pricing',
            b.action === 'approve' ? 'Đồng ý báo giá' : 'Khách yêu cầu báo giá lại',
          );
          break;
        }
        case 'cancel':
          requireStage('booked', 'rescue', 'pricing', 'consent');
          onlyOwner(c);
          stage('cancel');
          break;
        case 'issue': {
          allow(9);
          requireStage('parts');
          bay(8);
          c.tech = int(b.tech ?? c.tech, 24, 26);
          if (!onDuty(c.tech)) fail('Kỹ thuật viên không sẵn sàng.');
          const items = c.lines26 || (c.pid ? [{ pid: c.pid, count: c.count }] : []);
          const parts = items.map((x) => ({ part: getProd(x.pid), qty: x.count }));
          for (const { part, qty } of parts)
            if (part.qty[c.loc] < qty) fail('Thiếu ' + part.name + ' tại kho. Hãy lập đơn mua hàng.');
          c.cost = parts.reduce((n, x) => n + x.part.cost * x.qty, 0);
          X.charge(h, c, fail);
          for (const { part, qty } of parts) part.qty[c.loc] -= qty;
          if (parts.length) l.revision++;
          stage(
            'repair',
            parts.length ? 'Đã cấp ' + parts.length + ' loại vật tư' : 'Chuyển sang sửa chữa',
          );
          break;
        }
        case 'fixed':
          allow(8);
          requireStage('repair');
          bay(10);
          c.repaired ??= { part: c.kind, by: u.name, at };
          c.lastBay = c.backup ? 7 : 8;
          delete c.backup;
          if (b.serviceNote) c.serviceNote = val(b.serviceNote, 200);
          if (b.nextKm) c.nextKm = int(b.nextKm, (c.odo || 0) + 1, 9999999);
          if (b.nextDate) {
            if (
              !/^\d{4}-\d{2}-\d{2}$/.test(b.nextDate) ||
              day(b.nextDate).slice(0, 10) !== b.nextDate ||
              b.nextDate <= new Date(now + 25200000).toISOString().slice(0, 10)
            )
              fail('Chọn ngày bảo dưỡng trong tương lai.');
            c.nextDate = b.nextDate;
          }
          stage('wash');
          break;
        case 'clean':
          allow(10);
          requireStage('wash');
          bay(11);
          stage('qc');
          break;
        case 'redo':
          allow(11);
          requireStage('qc');
          bay(8);
          if (!onDuty(c.tech)) fail('Thợ đang bận.');
          delete c.backup;
          delete c.repaired;
          delete c.hands;
          delete c.helper;
          c.retry = (c.retry || 0) + 1;
          stage('repair', 'Kiểm định yêu cầu làm lại');
          break;
        case 'pass':
          allow(11);
          requireStage('qc');
          if (b.qc26 != null) {
            if (
              !Array.isArray(b.qc26) ||
              b.qc26.length !== inspection26.length ||
              b.qc26.some((x, i) => x !== inspection26[i])
            )
              fail('Cần kiểm tra đủ hạng mục trước khi duyệt.');
            c.qc26 = { items: [...inspection26], by: u.name, at };
          }
          h.people[c.tech].kpi++;
          stage('bill', 'Kiểm định đạt');
          break;
        case 'later26':
        case 'paid': {
          allow(5);
          requireStage('bill');
          if (b.action === 'paid') receive26(b.method ?? 'cash');
          c.pin = token();
          stage('ready', (c.invoice ? 'Đã thu tiền' : 'Thu khi giao xe') + ' · B1-' + (c.slot + 1));
          break;
        }
        case 'collect26': {
          allow(5);
          requireStage('done');
          receive26(b.method);
          zone = 5;
          title = 'Đã thu sau bàn giao · ' + c.total.toLocaleString('vi-VN') + ' ₫';
          break;
        }
        case 'trial': {
          if (client) onlyOwner(c);
          else allow(3, 11);
          requireStage('ready');
          c.trial = { meters: int(b.meters, 1, 99999999), peak: int(b.peak, 0, 1200), at };
          zone = 3;
          title = 'Đã trả xe chạy thử · ' + c.trial.meters + ' m · ' + c.trial.peak + ' km/h';
          break;
        }
        case 'pickup':
          requireStage('ready');
          onlyOwner(c);
          c.place = int(b.place, 0, points.length - 1);
          stage(c.place ? 'home' : 'pickup');
          break;
        case 'handoff':
          allow(3);
          requireStage('pickup');
          checkPin();
          finish();
          break;
        case 'review':
          requireStage('done');
          onlyOwner(c);
          if (c.stars) fail('Đã đánh giá.');
          c.stars = int(b.stars, 1, 5);
          c.comment = val(b.comment || 'Đã nhận xe', 200);
          title = 'Đánh giá ' + c.stars + '/5';
          zone = 3;
          break;
        default: {
          c = null;
          const act = b.action;
          if (['shift', 'leave', 'payroll'].includes(act)) {
            const i = int(b.person, 0, 35),
              p = h.people[i];
            zone = Math.floor(i / 3);
            if (act === 'shift' && roster(db, [])[i]?.id === u.id) {
            } else allow(6);
            if (act === 'shift') {
              if (p.off) fail('Đang nghỉ phép.');
              if (p.start) {
                p.minutes += Math.max(1, Math.round((now - p.start) / 60000));
                delete p.start;
                title = 'Kết ca';
              } else {
                p.start = now;
                title = 'Chấm công vào ca';
              }
            } else if (act === 'leave') {
              if (
                p.start ||
                h.cases.some(
                  (q) => (q.tech === i || (q.helper === i && q.state === 'repair')) && open(q),
                ) ||
                Object.values(h.equipment).some((e) => e.person === i)
              )
                fail('Hãy kết ca hoặc hoàn tất công việc.');
              if (!p.off && h.people.slice(zone * 3, zone * 3 + 3).filter((k) => !k.off).length === 1)
                fail('Cần người trực.');
              p.off = !p.off;
              title = p.off ? 'Nghỉ phép' : 'Quay lại ca';
            } else {
              for (const k of ['rate', 'bonus', 'penalty']) p[k] = int(b[k], 0, 99999999);
              title = 'Cập nhật lương và thưởng phạt';
            }
            title += ' · NV' + (i + 1);
          } else if (act === 'supplier') {
            allow(9);
            zone = 9;
            h.suppliers.unshift({ id: ++h.seq, name: val(b.name), contract: val(b.contract) });
            title = 'Lưu hợp đồng cung ứng';
          } else if (act === 'buy') {
            allow(9);
            zone = 9;
            const p = getProd(b.pid),
              sup = h.suppliers.find((x) => x.id === +b.supplier);
            if (!sup) fail('Chọn nhà cung cấp.');
            const count = int(b.count, 1, 999);
            h.purchases.unshift({
              id: ++h.seq,
              pid: p.id,
              name: p.name,
              supplier: sup.name,
              loc: int(b.loc, 0, 1),
              count,
              total: p.cost * count,
              when: day(b.when),
              status: 'pending',
            });
            title = 'Đề nghị mua ' + p.name;
          } else if (['authorize', 'stock', 'settle'].includes(act)) {
            const q = h.purchases.find((x) => x.id === +b.po);
            if (!q) fail('Đơn mua không tồn tại.');
            if (act === 'authorize' && q.status === 'pending') {
              allow();
              zone = 1;
              q.status = 'approved';
              title = 'Duyệt đơn mua';
            } else if (act === 'stock' && q.status === 'approved') {
              allow(9);
              zone = 9;
              lib.apply(l, {
                revision: l.revision,
                action: 'receive',
                ...{ pid: q.pid, loc: q.loc, supplier: q.supplier, count: q.count },
              });
              q.status = 'due';
              title = 'Nhập kho ' + q.name + ' × ' + q.count;
            } else if (act === 'settle' && q.status === 'due') {
              allow(5);
              zone = 5;
              lib.apply(l, {
                revision: l.revision,
                action: 'wallet',
                kind: 'out',
                loc: q.loc,
                amount: q.total,
                note: 'Thanh toán mua hàng ' + q.id,
              });
              q.status = 'paid';
              title = 'Đã trả nhà cung cấp';
            } else fail('Đơn đã đổi trạng thái.');
          } else if (act === 'machine') {
            allow(8, 7);
            zone = int(b.zone, 7, 11);
            if (zone === 9) fail('Không có bệ này.');
            if (h.equipment[zone]) {
              delete h.equipment[zone];
              title = 'Hoàn tất bảo trì';
            } else {
              if (
                h.cases.some(
                  (x) =>
                    ['diag', 'repair', 'wash', 'qc'].includes(x.state) &&
                    (x.state === 'repair' && x.backup ? 7 : dep(x.state)) === zone,
                )
              )
                fail('Hãy giải phóng bệ trước.');
              const person = [26, 25, 24].find(
                (i) => onDuty(i) && !Object.values(h.equipment).some((q) => q.person === i),
              );
              if (person === undefined) fail('Không còn thợ bảo trì rảnh.');
              h.equipment[zone] = { person, at };
              title = 'Báo hỏng · Cử NV' + (person + 1) + ' bảo trì';
            }
          } else if (act === 'weather') {
            allow();
            h.climate = { night: !!b.night, rain: !!b.rain };
            title = 'Đổi thời tiết thành phố';
          } else fail('Lệnh không hợp lệ.');
        }
      }
    function checkPin() {
      if (
        !c.pin ||
        String(b.pin || '')
          .replace(/^RV1[678]-/i, '')
          .toUpperCase()
          .trim() !== c.pin
      )
        fail('Mã nhận xe không đúng.');
    }
    function receive26(method) {
      if (c.invoice || l.orders.some((o) => o.source === 'garage' && o.rv === c.id))
        fail('Hồ sơ đã thu tiền.', 409);
      if (!['cash', 'bank', 'card'].includes(method) || !Number.isSafeInteger(c.total) || c.total <= 0)
        fail('Kiểm tra số tiền và phương thức thu.');
      const id = (l.orders[0]?.id || 0) + 1;
      Object.assign(c, { invoice: id, paidAt: at, method });
      l.orders.unshift({
        id,
        rv: c.id,
        pid: c.pid,
        name:
          'RV' +
          c.id +
          ' · ' +
          c.bike +
          ' · ' +
          c.part +
          (c.lines26?.length > 1 ? ' và ' + (c.lines26.length - 1) + ' phụ tùng khác' : ''),
        count: 1,
        price: c.total,
        cost: c.cost,
        loc: c.loc,
        client: 0,
        customer: c.customer,
        at,
        settled: at,
        source: 'garage',
        status: 'done',
        method,
      });
      l.cash.unshift({
        at,
        amount: c.total,
        loc: c.loc,
        note: 'Thu dịch vụ RV' + c.id,
        method,
        invoice: id,
        rv: c.id,
        category: 'service',
        by: u.name,
      });
      l.revision++;
    }
    function finish() {
      if (!c.invoice && b.method && b.method !== 'due') receive26(b.method);
      c.deliveredAt = at;
      delete c.pin;
      c.warranty = new Date(now + 90 * 86400000).toISOString();
      stage(
        'done',
        'Đã giao · ' + (c.invoice ? 'Đã thanh toán' : 'Chờ thu tiền') + ' · Bảo hành mô phỏng 90 ngày',
      );
    }
    X.logXP(h, u, b.action);
    h.rev++;
    const e = {
      at: now,
      id: c?.id || 0,
      zone,
      from,
      title,
      state: c?.state,
      actor: u.name,
      action: b.action,
      rev: h.rev,
      person: b.person == null ? undefined : +b.person,
    };
    if (c) {
      if (c.paidAt === at && ['paid', 'collect26', 'arrive', 'handoff'].includes(b.action))
        e.receipt26 = { invoice: c.invoice, amount: c.total };
      e.tech = c.tech;
      e.helper = c.helper;
      e.part = c.kind;
      e.step = c.hands?.step || 0;
      if (c.mods) e.mods = { ...c.mods };
      e.fitted = !!c.fitted;
      c.log.unshift(e);
      if (c.pos) e.pos = c.pos;
      e.place = c.place;
    }
    h.events.unshift(e);
    h.events.length = Math.min(400, h.events.length);
    return { id: c?.id || 0, title, rev: h.rev, zone };
  }
  return {
    init,
    roster,
    view,
    apply,
    inspection26,
    states,
    dep,
    open,
    traffic,
    points,
    goal,
    fits,
    classes,
    advise,
  };
})();
if (typeof module !== 'undefined') module.exports = Hub16;
