// Phân tích tại máy. Không gọi dịch vụ bên ngoài hay tự ghi vào hồ sơ.
const Intelligence23 = (() => {
  const fold = (s = '') =>
    String(s ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const bank = [
    'tiep nhan khach dat lich hen nhan xe tiep don le tan phieu tiep nhan',
    'dieu hanh giam doc ke hoach phe duyet chien luoc ngan sach hop dieu phoi',
    'tu van bao gia kinh doanh ban hang showroom don hang lap bao gia phu kien',
    'bao hanh cham soc khach hang phan hoi khieu nai cskh goi khach giao xe',
    'marketing chien dich truyen thong quang cao noi dung video su kien dang bai',
    'ke toan hoa don doi soat thu tien chi phi chung tu cong no thanh toan doanh thu',
    'nhan su ca truc phan ca xep lich truc lich lam viec tuyen dung dao tao nhan vien luong',
    'chan doan doc ma loi ecu may do kiem tra loi tim nguyen nhan tin hieu',
    'sua chua lap po do po thay dau dong co bao duong thay lop lap rap phanh sen nhong dia can chinh',
    'kho phu tung kiem ke xuat kho nhap kho vat tu kiem dem linh kien ton kho cap phat',
    'cham soc xe rua xe ve sinh danh bong lam sach son phu phu ceramic',
    'kiem dinh chat luong nghiem thu kiem tra cuoi chay thu lai thu bien ban qc',
  ];
  const aliases = [
    ['le tan', 'tiep nhan'],
    ['dieu hanh', 'giam doc'],
    ['kinh doanh', 'showroom'],
    ['cskh', 'bao hanh'],
    ['marketing'],
    ['ke toan'],
    ['nhan su'],
    ['chan doan'],
    ['xuong', 'sua chua'],
    ['kho'],
    ['cham soc xe', 'rua xe'],
    ['kiem dinh', 'qc'],
  ];
  const has = (s, k) => (' ' + s + ' ').includes(' ' + k + ' ');
  const days = (s, t) => Math.round((Date.parse(s) - Date.parse(t)) / 86400000);
  function analyze(data, uid, today) {
    const crew = new Map(data.crew.filter((v) => v.uid).map((v) => [v.uid, v]));
    const projects = new Map(data.projects.map((p) => [p.id, p]));
    const load = new Map(
      data.staff.map((a) => [
        a.id,
        { ...a, off: !!crew.get(a.id)?.off, hours: 0, count: 0, active: 0, urgent: 0 },
      ]),
    );
    const open = data.tasks.filter(
      (t) => t.state !== 'done' && projects.has(t.pid) && projects.get(t.pid).state !== 'cancel',
    );
    for (const t of open) {
      const a = load.get(t.owner);
      if (!a || t.state === 'review') continue;
      a.hours += t.hours;
      a.count++;
      if (t.state === 'doing') a.active++;
      if (t.due && t.due <= today) a.urgent += t.hours;
    }
    const workers = Array.from(load.values()).filter((a) => !a.locked && !a.off);
    function suggest(dept, except = '', hours = 1) {
      return workers
        .filter((a) => a.id !== except && a.dept === dept && a.role === 'staff')
        .map((a) => ({ ...a, after: a.hours + hours }))
        .sort(
          (a, b) =>
            a.active - b.active ||
            a.urgent - b.urgent ||
            a.hours - b.hours ||
            a.name.localeCompare(b.name, 'vi'),
        );
    }
    const rows = open
      .map((t) => {
        const p = projects.get(t.pid),
          a = load.get(t.owner),
          r = t.run;
        const delta = t.due ? days(t.due, today) : null;
        const late = delta !== null && delta < 0,
          review = t.state === 'review',
          waiting = !!t.link22 && !r,
          ready = !!r?.ready && t.state === 'doing';
        const inactive = !a || a.locked || a.off;
        const reason =
          r?.issue ||
          r?.reason ||
          (!review && inactive
            ? !a || a.locked
              ? 'Tài khoản không hoạt động'
              : 'Người phụ trách nghỉ ca'
            : '');
        const blocked = !!reason && !waiting;
        const rest = t.link22 ? t.link22.total - t.link22.n : 0;
        const plan = data.office23?.[t.pid];
        const linked = plan?.milestones
          .filter((x) => x.tid === t.id)
          .sort((a, b) => a.due.localeCompare(b.due))[0];
        const imminent = linked && days(linked.due, today) <= 1;
        const risks = plan?.risks.filter((x) => !x.closed && x.severity === 'high') || [];
        const issues = [];
        if (reason) issues.push(reason);
        if (late) issues.push('Quá hạn ' + -delta + ' ngày');
        if (delta === 0) issues.push('Đến hạn hôm nay');
        if (t.priority === 'high') issues.push('Ưu tiên cao');
        if (linked) issues.push('Mốc “' + linked.name + '” · ' + linked.due.split('-').reverse().join('/'));
        if (plan?.priority === 'high') issues.push('Dự án ưu tiên cao');
        if (risks.length) issues.push(risks.length + ' rủi ro lớn của dự án');
        if (rest && !waiting) issues.push(rest + ' bước phía sau');
        const why =
          issues.join(' · ') ||
          (waiting
            ? 'Chưa đến lượt'
            : review
              ? 'Đã nộp kết quả'
              : ready
                ? 'Chờ ghi kết quả'
                : 'Trong kế hoạch');
        const score =
          (plan?.priority === 'high' ? 7 : 0) +
          (imminent ? 20 : linked ? 5 : 0) +
          (risks.length ? 6 : 0) +
          (blocked ? 120 : 0) +
          (late ? 65 + Math.min(18, -delta) : delta === 0 ? 35 : delta === 1 ? 12 : 0) +
          (review ? 24 : ready ? 19 : 0) +
          (t.priority === 'high' ? 14 : t.priority === 'low' ? -3 : 0) +
          Math.min(10, rest * 2) -
          (waiting ? 300 : 0);
        const recommended = waiting
          ? 'Theo dõi bước đang chạy của dự án trước khi giao tiếp.'
          : r?.issue
            ? 'Kiểm tra nguyên nhân với người phụ trách. Gỡ vướng sau khi xử lý xong.'
            : r?.paused
              ? 'Kiểm tra điều kiện và tiếp tục lượt đã tạm dừng.'
              : review
                ? data.lead
                  ? 'Đối chiếu kết quả đã nộp trước khi duyệt hoặc yêu cầu làm lại.'
                  : 'Kết quả đang chờ quản lý duyệt.'
                : inactive || /phân công lại|gán lại/.test(reason)
                  ? 'Kiểm tra lịch trực và chọn người thay thế cùng chuyên môn.'
                  : blocked
                    ? 'Kiểm tra tình trạng người giao, thiết bị hoặc chỗ làm việc trước khi tiếp tục.'
                    : ready
                      ? 'Ghi kết quả và hoàn tất danh sách kiểm tra để chuyển bước.'
                      : r
                        ? 'Theo dõi nhân viên và vị trí thực hiện trên bản đồ 3D.'
                        : t.state === 'doing'
                          ? 'Kiểm tra tiến độ thực tế. Nếu đã xong, gửi kết quả để quản lý duyệt.'
                          : late || delta === 0
                            ? 'Xác nhận người phụ trách có thể bắt đầu ngay trong ca này.'
                            : 'Kiểm tra yêu cầu và thời hạn trước khi bắt đầu.';
        return {
          t,
          p,
          a,
          score,
          why,
          reason,
          recommended,
          rest,
          delta,
          late,
          blocked,
          waiting,
          ready,
          review,
          mine: t.owner === uid,
          urgent: !!imminent || blocked || late || delta === 0 || review || ready,
          terms: fold(
            [
              t.id,
              t.pid,
              p.name,
              linked?.name,
              plan?.target,
              ...risks.map((x) => x.name),
              t.name,
              t.desc,
              t.priority === 'high' ? 'uu tien cao' : '',
              a?.name,
              a?.username,
              reason,
            ].join(' '),
          ),
        };
      })
      .sort(
        (a, b) =>
          b.score - a.score ||
          a.t.due.localeCompare(b.t.due) ||
          a.t.id.localeCompare(b.t.id, 'vi', { numeric: true }),
      );
    return { load, workers, rows, suggest, uid, today };
  }
  function query(model, raw) {
    const words = fold(raw).replace(/\b(cv|da|rv) (\d+)\b/g, '$1$2');
    let items = model.rows,
      dep = -1,
      rest = ' ' + words + ' ',
      matched = [];
    const consume = (label, phrases, fn) => {
      let found = false;
      for (const key of phrases)
        if (rest.includes(' ' + key + ' ')) {
          found = true;
          rest = rest.replaceAll(' ' + key + ' ', ' ');
        }
      if (found) {
        items = items.filter(fn);
        matched.push(label);
      }
    };
    const ids = words.match(/\b(?:rv|cv|da)\d+\b/g) || [];
    for (const id of ids)
      consume(id.toUpperCase(), [id], (x) => [x.t.id, x.p.id].some((k) => k.toLowerCase() === id));
    consume('của tôi', ['cua toi', 'giao cho toi', 'toi dang lam', 'toi phu trach'], (x) => x.mine);
    consume('quá hạn', ['qua han', 'tre han', 'cham tien do', 'tre hen'], (x) => x.late);
    consume(
      'chờ duyệt',
      ['cho duyet', 'can duyet', 'doi duyet', 'cho toi duyet', 'can nghiem thu'],
      (x) => x.review,
    );
    consume(
      'đang vướng',
      [
        'vuong mac',
        'bi vuong',
        'bi chan',
        'dang ket',
        'bi ket',
        'dang vuong',
        'gap su co',
        'bi tac',
        'vuong',
      ],
      (x) => x.blocked,
    );
    consume('tạm dừng', ['tam dung'], (x) => x.t.run?.paused || x.t.run?.hold);
    consume('hôm nay', ['hom nay'], (x) => x.delta === 0);
    consume('ngày mai', ['ngay mai'], (x) => x.delta === 1);
    consume('ưu tiên cao', ['uu tien cao', 'gap', 'khan cap', 'khan'], (x) => x.t.priority === 'high');
    consume('đang làm', ['dang lam', 'dang thuc hien'], (x) => x.t.state === 'doing');
    consume('chờ ghi kết quả', ['cho ghi ket qua', 'can ghi ket qua'], (x) => x.ready && !x.blocked);
    consume('chưa làm', ['chua lam'], (x) => x.t.state === 'todo');
    consume('3D', ['3d', 'dang chay'], (x) => !!x.t.run && x.t.state === 'doing');
    const free =
      /\b(ranh|ai con trong|it viec|ai co the nhan|ai san sang|tai viec|phan bo|khoi luong|chua co viec)\b/.test(
        words,
      );
    for (const [i, list] of aliases.entries()) {
      const phrase = list.find((w) => has(words, w));
      if (phrase) {
        dep = i;
        consume('phòng', list, (x) => x.t.dept === i);
        break;
      }
    }
    const specific = model.rows.find((x) => x.a?.name && has(words, fold(x.a.name)));
    if (
      specific &&
      !free &&
      fold(specific.a.name).split(' ').length > 1 &&
      !['le tan', 'nhan vien kho'].includes(fold(specific.a.name))
    )
      consume('nhân viên', [fold(specific.a.name)], (x) => x.t.owner === specific.t.owner);
    const filler = new Set(
      'con o nhan vien du an dang chay xem nao minh la phong ban bo phan tinh trang do sao tai chua xong lich het tong so danh sach den canh bao phieu mot giup cong viec nao gi ai cho minh toi xem liet ke dang can xu ly co bao nhieu hay tat ca nhung cua trong tai phong ban bo phan la tim uu tien truoc nhat dau ngay hom han den phu trach ma va hien'.split(
        ' ',
      ),
    );
    const remain = rest
      .trim()
      .split(/\s+/)
      .filter((k) => k && !filler.has(k));
    if (!free && remain.length) items = items.filter((x) => remain.every((k) => has(x.terms, k)));
    if (
      !free &&
      /\b(chua xong|viec gi|xu ly truoc|uu tien|cong viec|viec nao|tat ca|con viec)\b/.test(words) ===
        false &&
      !matched.length &&
      !remain.length &&
      words
    )
      items = [];
    if (free) {
      const people = model.workers
        .filter((a) => a.role === 'staff' && (dep < 0 || a.dept === dep))
        .sort((a, b) => a.active - b.active || a.urgent - b.urgent || a.hours - b.hours);
      return { free, dep, people, items: [], matched };
    }
    return { items, matched, dep };
  }
  // TF-IDF trên từ và cụm hai từ. Kết quả đã đóng bổ sung ví dụ cho mỗi chuyên môn.
  function classify(title, data) {
    const tokens = (s) => {
      const w = fold(s)
        .split(' ')
        .filter(
          (k) =>
            k.length > 1 &&
            !['cong', 'viec', 'hom', 'nay', 'ngay', 'mai', 'cho', 'cua', 'can', 'gap'].includes(k),
        );
      return new Set([...w, ...w.slice(1).map((v, i) => w[i] + ' ' + v)]);
    };
    const term = tokens(title),
      examples = bank.map((text, dept) => ({ text, dept }));
    for (const text of [
      'sua xe thay nhot loc dau doi dau',
      'lap bo po R77 po do',
      'thay dau thay lop bao duong',
      'thay ma phanh nhong sen dia',
      'sua chua dong co hop so',
    ])
      examples.push({ dept: 8, text });
    for (const t of data.tasks
      .filter((t) => t.state === 'done' && !t.sample && (!t.link22 || t.link22.real))
      .slice(0, 250))
      examples.push({ text: t.name, dept: t.dept });
    const docs = examples.map((e) => ({ ...e, set: tokens(e.text) })),
      freq = new Map();
    docs.forEach((d) => d.set.forEach((w) => freq.set(w, (freq.get(w) || 0) + 1)));
    const weight = (w) =>
      (1 + Math.log((docs.length + 1) / (1 + (freq.get(w) || 0)))) ** 2 * (w.includes(' ') ? 3 : 1);
    const mass = (set) => Array.from(set).reduce((s, w) => s + weight(w), 0);
    const ranks = docs
      .map((doc) => {
        const keys = [...term].filter((k) => doc.set.has(k));
        return {
          dept: doc.dept,
          keys,
          score: mass(keys) / Math.sqrt(Math.max(1, mass(term) * mass(doc.set))),
        };
      })
      .sort((a, b) => b.score - a.score);
    const first = ranks[0];
    return first?.score >= 0.09 ? first : null;
  }
  function draft(model, data, raw) {
    const words = fold(raw),
      match = classify(raw.replace(/\b(?:da|rv)\d+\b/gi, ''), data);
    const id = words.match(/\b(?:rv|da)\d+\b/i)?.[0];
    const available = data.projects.filter(
      (p) =>
        p.state !== 'cancel' && !data.tasks.some((t) => t.pid === p.id && t.link22 && t.state !== 'done'),
    );
    const similar = available.filter((p) =>
      fold(p.name)
        .split(' ')
        .some((w) => w.length > 1 && /\d/.test(w) && has(words, w)),
    );
    const project = id
      ? available.find((p) => fold(p.id) === id)
      : similar.length === 1
        ? similar[0]
        : undefined;
    const dept = match?.dept ?? project?.dept,
      owner = model.suggest(dept)[0];
    const hours = +(words.match(/\b(\d{1,3}) (?:gio|tieng|h)\b/)?.[1] || 2);
    const due = has(words, 'ngay mai')
      ? new Date(Date.parse(model.today) + 86400000).toISOString().slice(0, 10)
      : model.today;
    return {
      match,
      project,
      available,
      missing: !!id && !project,
      owner,
      dept,
      hours: hours || 2,
      due,
      priority: /\b(gap|khan cap|uu tien cao)\b/.test(words) ? 'high' : 'normal',
    };
  }
  return { analyze, query, classify, draft, fold };
})();
if (typeof module !== 'undefined') module.exports = Intelligence23;
