// Chung cho máy chủ và trình diễn tĩnh. Mức giá và hệ số chỉ dùng trong mô phỏng.
const Core17 = (() => {
  const catalog = {
    paint: ['Sơn thân xe', 420000],
    stripe: ['Tem đồ họa', 180000],
    rim: ['Mâm hợp kim', 950000],
    tire: ['Lốp thể thao', 720000],
    pipe: ['Ống xả', 870000],
    fork: ['Phuộc trước', 1150000],
    wing: ['Cánh gió', 330000],
    lamp: ['Đèn LED', 290000],
    seat: ['Yên thể thao', 370000],
    kit: ['Ốp thân xe', 670000],
  };
  // Giá (đồng), hình học, âm sắc và hiệu năng chỉ dùng trong trò chơi.
  const pipes = {
    sport:   ['Sport 420',    'Tròn, trầm vừa',       870000, 5, .025, .84, 1.19, 6.5, .93, .137, .24, 0x343949, 0xffbc59],
    carbon:  ['Carbon 470',   'Lon dài, trầm ấm',    1280000, 4, .033, .69, .74, 8.6, 1.04, .151, .30, 0x202932, 0xdce4e7],
    gp:      ['GP Short',     'Lon ngắn, cao và giòn', 990000, 7, .018, 1.23, 1.63, 3.7, .52, .118, .19, 0xb5bcca, 0xf24a32],
    titanium:['Titan Blue',   'Titan xanh, sáng tiếng',1690000, 8, .032, 1.09, 1.39, 4.6, .79, .128, .38, 0x577bae, 0x5dd6ff],
    twin:    ['Twin Flow',    'Hai bên, bass dày',    2080000, 6, .042, .74, 1.09, 9.1, .87, .115, .32, 0x45444e, 0xe2a15c],
    stealth: ['Stealth 570',  'Lon dài, êm và sâu',   1160000, 2, .014, .62, .53, 7.6, 1.16, .116, .16, 0x242b31, 0x728582],
    under:   ['Belly Box',    'Gầm thấp, âm gọn',     1320000, 3, .038, .94, .96, 5.5, .57, .113, .04, 0x8c9193, 0xf8bc4d],
    stack:   ['Stack RS',     'Hai tầng, gằn rõ',     1950000, 9, .026, .88, 1.57, 7.9, .70, .088, .29, 0x32464f, 0xe2e8ef],
  };
  for (const [id, values] of Object.entries(pipes)) {
    const [name, note, price, top, acc, tone, edge, bass, length, radius, rise, color, band] = values;
    pipes[id] = { id, name, note, price, top, acc, tone, edge, bass, length, radius, rise, color, band };
  }
  function exhaust(value) {
    if (value === true) return pipes.sport; // tương thích phiếu V18.2
    return typeof value === 'string' && Object.hasOwn(pipes, value) ? pipes[value] : null;
  }
  function validMod(k, v) {
    if (!Object.hasOwn(catalog, k)) return false;
    if (k === 'pipe') return !!exhaust(v);
    if (['paint','stripe','rim'].includes(k)) return typeof v === 'string' && /^#[a-f0-9]{6}$/i.test(v);
    return v === true;
  }
  const parts = {
    plug: 'Bugi',
    batt: 'Ắc quy',
    brake: 'Cụm phanh',
    tire: 'Bánh sau',
    chain: 'Bộ truyền',
    oil: 'Lọc dầu',
    full: 'Lọc gió',
  };
  const prices = (s) =>
    Object.keys(catalog)
      .filter((k) => s?.[k])
      .reduce((a, k) => a + (k === 'pipe' ? exhaust(s.pipe)?.price || 0 : catalog[k][1]), 0);
  function tune(spec, m = {}) {
    return {
      ...spec,
      top: spec.top + (exhaust(m.pipe)?.top || 0) + (m.kit ? 3 : 0) - (m.wing ? 1 : 0),
      acc: spec.acc * (1 + (m.rim ? 0.044 : 0) + (m.tire ? 0.036 : 0) + (exhaust(m.pipe)?.acc || 0)),
      turn: spec.turn * (1 + (m.fork ? 0.08 : 0) + (m.tire ? 0.04 : 0)),
    };
  }
  const tasks = [
    ['Mở tủ dụng cụ', 'Tay'],
    ['Bật bàn nâng', 'Tay'],
    ['Soi vị trí hỏng', 'Đèn pin'],
    ['Tháo ốc trái', 'Cờ lê'],
    ['Tháo ốc phải', 'Cờ lê'],
    ['Tháo ốp bảo vệ', 'Tay'],
    ['Tách linh kiện', 'Tua vít'],
    ['Lấy linh kiện từ khay kho', 'Tay'],
    ['Lắp chi tiết mới', 'Tay'],
    ['Gắn lại ốp', 'Tay'],
    ['Siết ốc phải', 'Súng siết'],
    ['Siết ốc trái', 'Súng siết'],
    ['Kiểm tra lần cuối', 'Đèn pin'],
    ['Hạ bàn nâng', 'Tay'],
  ];
  function init(h) {
    return (h.lab ??= {
      stock: Object.fromEntries(Object.keys(catalog).map((k) => [k, 6])),
      power: 'on',
      cases: [],
      xp: {},
    });
  }
  function view(h, u, l, manager) {
    const a = init(h);
    return {
      power: a.power,
      team18: manager || u.role === 'staff' ? a.team18 || {} : {},
      xp: a.xp[u.id] || 0,
      stock: ['customer', 'viewer'].includes(u.role) ? {} : a.stock,
      alerts: manager || u.role === 'staff' ? a.cases : [],
      errors:
        manager || u.dept === 5
          ? h.cases
              .filter(
                (c) =>
                  c.invoice &&
                  !l.orders.some((o) => o.id === c.invoice && o.price === c.total && o.status === 'done'),
              )
              .map((c) => c.id)
          : [],
    };
  }
  function logXP(h, u, act) {
    const a = init(h);
    if (
      [
        'book',
        'diagnose',
        'issue',
        'pass',
        'paid',
        'arrive',
        'handoff',
        'stock',
        'settle',
        'resolve17',
        'repair17',
      ].includes(act)
    )
      a.xp[u.id] = (a.xp[u.id] || 0) + 10;
  }
  function charge(h, c, fail) {
    if (!c.mods) return;
    const a = init(h);
    for (const k of Object.keys(c.mods))
      if (!a.stock[k]) fail('Hết ' + catalog[k][0] + '. Quản lý cần bổ sung trong BRAIN.');
    for (const k of Object.keys(c.mods)) a.stock[k]--;
    c.cost += Math.round(prices(c.mods) * 0.65);
    c.fitted = true;
  }
  const types = {
    power: 'Mất điện',
    broken: 'Hỏng bệ sửa',
    absence: 'Thợ nghỉ đột xuất',
    low: 'Thiếu vật tư',
    complaint: 'Khách khiếu nại',
    rush: 'Gara quá tải',
    audit: 'Chênh lệch thu chi',
  };
  function apply({ b, c, h, u, at, l, allow, onlyOwner, requireStage, fail, int, val, dep, onDuty, lib }) {
    const a = init(h);
    let title = '',
      zone = 0,
      from = null;
    switch (b.action) {
      case 'soul18': {
        const i = int(b.person, 0, 35),
          d = Math.floor(i / 3);
        allow(d, 6, ...(b.order === 'help' ? [8] : []));
        if (h.people[i].off) fail('Nhân viên đang nghỉ.');
        const m = ((a.team18 ??= {})[i] ??= { energy: 90, merit: 0, skill: 0, history: [] });
        zone = d;
        if (b.order === 'help') {
          requireStage('repair');
          if (
            c.repaired ||
            c.helper != null ||
            c.tech === i ||
            ![7, 8, 9].includes(d) ||
            !onDuty(i) ||
            h.cases.some((x) => x.state === 'repair' && x.helper === i)
          )
            fail('Chọn một đồng nghiệp khác đang rảnh ở kỹ thuật, xưởng hoặc kho.');
          c.helper = i;
          from = d;
          zone = 8;
          m.energy = Math.max(5, m.energy - 8);
          title = 'Hỗ trợ giữ xe · NV' + (i + 1);
        } else {
          c = null;
          if (b.order === 'rest') {
            m.energy = 100;
            title = 'Nghỉ tại cà phê';
          } else if (b.order === 'train') {
            m.skill = Math.min(12, m.skill + 1);
            m.energy = Math.max(5, m.energy - 6);
            title = 'Đào tạo thao tác';
          } else if (b.order === 'praise') {
            allow(6);
            m.merit++;
            title = 'Tuyên dương';
          } else fail('Chọn nhiệm vụ.');
          if (
            b.order !== 'praise' &&
            h.cases.some((x) => x.state === 'repair' && (x.tech === i || x.helper === i))
          )
            fail('Đang có nhiệm vụ sửa xe.');
          title += ' · NV' + (i + 1);
        }
        m.history.unshift({ title, at, by: u.name, id: c?.id });
        m.history.length = Math.min(8, m.history.length);
        break;
      }
      case 'hands18': {
        allow(8);
        requireStage('repair');
        const r = (c.hands ??= { step: 0, start: Date.now() });
        if (
          c.repaired ||
          b.step !== r.step ||
          b.part !== c.kind ||
          b.tool !== tasks[r.step]?.[1] ||
          !tasks[r.step]
        )
          fail('Sai dụng cụ, thứ tự hoặc hạng mục. Kiểm tra lại phiếu.');
        title = 'HANDS · ' + tasks[r.step][0];
        zone = c.backup ? 7 : 8;
        if (r.step === 7) from = 9;
        if (++r.step === tasks.length) {
          r.elapsed = Math.round((Date.now() - r.start) / 1000);
          c.repaired = { part: c.kind, by: u.name, at };
          for (const i of [c.tech, c.helper].filter((v) => v != null)) {
            const m = ((a.team18 ??= {})[i] ??= { energy: 90, merit: 0, skill: 0, history: [] });
            m.skill = Math.min(12, m.skill + 1);
            m.energy = Math.max(5, m.energy - 12);
            m.history.unshift({ title: 'Sửa ' + parts[c.kind], id: c.id, at, by: u.name });
            m.history.length = Math.min(8, m.history.length);
          }
          a.xp[u.id] = (a.xp[u.id] || 0) + 30;
          title += ' · Đạt · +30 XP';
        }
        break;
      }
      case 'custom17': {
        requireStage('booked', 'diag', 'pricing', 'rescue');
        if (u.role === 'customer') onlyOwner(c);
        else allow(0, 2, 8);
        if (!b.mods || typeof b.mods !== 'object' || Array.isArray(b.mods)) fail('Cấu hình không hợp lệ.');
        const clean = {};
        for (const [k, v] of Object.entries(b.mods)) {
          if (!validMod(k,v)) fail('Sai tùy chọn xe.');
          if (k === 'pipe' && /^revora volt s$/i.test(c.bike.trim())) fail('Xe điện không sử dụng pô.');
          clean[k] = v;
        }
        c.mods = clean;
        c.extra = prices(clean);
        c.total = null;
        zone = 2;
        from = dep(c.state);
        title = 'Cập nhật thiết kế · ' + c.extra.toLocaleString('vi-VN') + ' đ';
        break;
      }
      case 'scan17': {
        requireStage('booked', 'diag');
        allow(7, 0, 8);
        if (!Object.hasOwn(parts, b.part)) fail('Chọn bộ phận.');
        c.scan = { part: b.part, at };
        c.kind = b.part;
        title = 'X-Ray · Đề nghị kiểm tra ' + parts[b.part];
        zone = 7;
        from = 0;
        break;
      }
      case 'repair17': {
        allow(8);
        requireStage('repair');
        if (c.repaired || b.part !== c.kind || b.procedure !== 'remove:replace:install:verify')
          fail('Kiểm tra thứ tự thao tác và hạng mục.');
        c.repaired = { part: b.part, at, by: u.name };
        title = 'X-Ray · Lắp và kiểm tra ' + parts[b.part];
        zone = 8;
        from = 9;
        break;
      }
      case 'backup17': {
        allow(7, 8);
        requireStage('repair');
        if (
          !h.equipment[8] ||
          c.backup ||
          h.equipment[7] ||
          h.cases.some((q) => q.state === 'diag' || (q.state === 'repair' && q.backup))
        )
          fail('Bệ dự phòng đang bận hoặc không cần chuyển.');
        c.backup = true;
        c.since = Date.now();
        zone = 7;
        from = 8;
        title = 'Điều xe sang bệ dự phòng tại phòng chẩn đoán';
        break;
      }
      case 'delay17': {
        allow(0);
        requireStage('booked');
        c.when = new Date(Math.max(Date.now(), Date.parse(c.when)) + 30 * 60000).toISOString();
        zone = 0;
        from = 1;
        title = 'Lùi giờ tiếp nhận 30 phút';
        break;
      }
      case 'assign17': {
        allow(8, 1);
        requireStage('pricing', 'parts', 'repair', 'consent');
        const tech = int(b.tech, 24, 26);
        if (!onDuty(tech) || tech === c.tech) fail('Chọn thợ khác đang rảnh.');
        c.tech = tech;
        zone = 8;
        from = 6;
        title = 'Đổi thợ · NV' + (tech + 1);
        break;
      }
      case 'replenish17': {
        allow();
        c = null;
        const k = b.key;
        if (!Object.hasOwn(catalog, k)) fail('Sai vật tư.');
        const count = int(b.count, 1, 20);
        lib.apply(l, {
          action: 'wallet',
          revision: l.revision,
          kind: 'out',
          amount: Math.round(catalog[k][1] * 0.65) * count,
          loc: 0,
          note: 'Nhập phụ kiện ' + catalog[k][0],
        });
        a.stock[k] += count;
        zone = 9;
        from = 5;
        title = 'Nhập ' + catalog[k][0] + ' × ' + count;
        break;
      }
      case 'incident17': {
        const t = b.type;
        if (t === 'complaint' && u.role === 'customer') {
          if (!c) fail('Chọn hồ sơ.');
          onlyOwner(c);
        } else allow();
        if (
          !Object.hasOwn(types, t) ||
          a.cases.some((i) => !i.closed && i.type === t && i.id === (t === 'complaint' ? c?.id || 0 : 0))
        )
          fail('Sự cố đã có người xử lý hoặc không hợp lệ.');
        const item = {
          no: ++h.seq,
          type: t,
          id: t === 'complaint' ? c?.id || 0 : 0,
          note: val(b.note || types[t], 120),
          at,
          zone: { power: 8, broken: 8, absence: 6, low: 9, complaint: 3, rush: 0, audit: 5 }[t],
        };
        if (t === 'power') a.power = 'off';
        if (t === 'broken') {
          if (h.equipment[8]) fail('Bệ đang bảo trì.');
          const person = [26, 25, 24].find(
            (i) =>
              onDuty(i) && !h.cases.some((q) => q.state === 'repair' && (q.tech === i || q.helper === i)),
          );
          if (person === undefined) fail('Hết thợ rảnh.');
          h.equipment[8] = { person, at, incident: item.no };
        }
        if (t === 'absence') {
          const i = h.cases.find((q) => q.state === 'repair')?.tech ?? [24, 25, 26].find(onDuty);
          if (i == null || h.people[i].off || Object.values(h.equipment).some((m) => m.person === i))
            fail('Không có thợ phù hợp.');
          item.person = i;
          h.people[i].off = true;
        }
        if (t === 'low') {
          const p = l.products.find((p) => p.id === +b.pid);
          if (!p) fail('Kho chưa có sản phẩm.');
          item.pid = p.id;
          item.qty = p.qty[0];
          p.qty[0] = 0;
          l.revision++;
        }
        if (t !== 'complaint') c = null;
        a.cases.unshift(item);
        zone = item.zone;
        from = 1;
        title = 'Cảnh báo · ' + types[t];
        break;
      }
      case 'resolve17': {
        const item = a.cases.find((i) => i.no === +b.no && !i.closed);
        if (!item) fail('Sự cố đã đóng.');
        allow(item.zone);
        if (item.type === 'power') a.power = b.mode === 'backup' ? 'backup' : 'on';
        if (item.type === 'broken' && h.equipment[8]?.incident === item.no) delete h.equipment[8];
        if (item.type === 'absence') h.people[item.person].off = false;
        if (item.type === 'low') {
          const p = l.products.find((p) => p.id === item.pid);
          if (p) {
            p.qty[0] += item.qty;
            l.revision++;
          }
        }
        item.closed = at;
        item.result = val(b.result || 'Đã xử lý', 120);
        item.by = u.name;
        c = h.cases.find((q) => q.id === item.id);
        zone = item.zone;
        from = 1;
        title = types[item.type] + ' · ' + item.result;
        break;
      }
      case 'grid17':
        allow();
        c = null;
        if (a.power !== 'backup') fail('Máy phát chưa chạy.');
        a.power = 'on';
        title = 'Phục hồi điện lưới';
        zone = 8;
        break;
      default:
        fail('Lệnh không hợp lệ.');
    }
    return { title, zone, from, c };
  }
  function guard(h, c, b, fail) {
    const s = init(h);
    if (['repair17', 'fixed'].includes(b.action) && c?.hands?.step && !c.repaired)
      fail('Hoàn tất các bước HANDS trước khi chuyển việc.');
    if (b.action === 'assign17' && c?.helper === +b.tech) fail('Nhân viên đang hỗ trợ xe này.');
    if (
      ['receive', 'diagnose', 'issue', 'fixed', 'clean', 'pass', 'redo', 'repair17', 'hands18'].includes(
        b.action,
      ) &&
      s.power === 'off'
    )
      fail('Đang mất điện. Mở BRAIN để chuyển sang nguồn dự phòng.');
    if (
      ['repair17', 'hands18', 'fixed'].includes(b.action) &&
      (h.equipment[c?.backup ? 7 : 8] || h.people[c?.tech]?.off)
    )
      fail('Xưởng tạm dừng. Kiểm tra thiết bị hoặc đổi thợ trong BRAIN.');
    if (b.action === 'machine' && h.equipment[b.zone]?.incident) fail('Xác nhận sửa bệ trong BRAIN.');
    if (['shift', 'leave'].includes(b.action) && s.cases.some((q) => !q.closed && q.person === +b.person))
      fail('Cần xử lý nghỉ đột xuất trong BRAIN.');
    if (b.action === 'book' && s.cases.some((q) => q.type === 'rush' && !q.closed) && !+b.place && !b.when)
      fail('Quá tải. Chọn giờ hẹn cụ thể.');
  }
  return { pipes, exhaust, validMod, tasks, catalog, parts, prices, tune, apply, init, view, charge, logXP, guard, types };
})();
if (typeof module !== 'undefined') module.exports = Core17;
