// Kế hoạch dùng chung cho trình duyệt và máy chủ. Giờ kế hoạch tách biệt với đồng hồ 3D.
const Planner24 = (() => {
  const flow = typeof module !== 'undefined' && module.exports ? require('./flow22.js') : Flow22;
  const weights = [1, 1, 1, 1, 2, 1, 1, 2, 3, 1, 1, 2];
  const patterns = [
    /bao duong|thay dau|kiem tra nhanh/,
    /dai tu|toan dien|sua chua|phuc hoi|chan doan/,
    /phu kien|nang cap|do xe|lap po|r77|tem xe/,
    /bao hanh|khieu nai/,
    /chien dich|marketing|su kien|ngay hoi/,
    /phan ca|bo tri ca|kiem ke|nhap kho|vat tu/,
  ];
  const dayAfter = (s, n) => new Date(Date.parse(s) + 86400000 * n).toISOString().slice(0, 10);
  const fold = (s) =>
    String(s)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replaceAll('đ', 'd')
      .replace(/\s+/g, ' ')
      .trim();
  function classify(s) {
    const words = fold(s);
    return [3, 4, 5, 2, 1, 0].find((i) => patterns[i].test(words)) ?? 0;
  }
  const allowed = (a, dept) => a.dept === dept || ['admin', 'manager'].includes(a.role);
  const people = (d) => d.staff.filter((a) => !a.locked && !d.crew.some((c) => c.uid === a.id && c.off));
  function sequence(d, id) {
    const all = d.tasks.filter((t) => t.pid === id && t.state !== 'done');
    if (!all.length || !all.every((t) => t.link22 && t.link22.id === all[0].link22?.id && t.hours <= 8))
      return [];
    return all.sort((a, b) => a.link22.n - b.link22.n);
  }
  // Dồn việc cũ về ngày hẹn (quá hạn tính hôm nay), chuyển phần vượt 8 giờ sang ngày sau.
  function load(d, today, skip = '') {
    const slots = new Map(),
      table = new Map(),
      live = new Set(d.projects.filter((p) => p.state !== 'cancel').map((p) => p.id));
    const get = (uid, i) => table.get(uid + '|' + i) || 0;
    const set = (uid, i, n) => table.set(uid + '|' + i, n);
    const jobs = d.tasks
      .filter((t) => live.has(t.pid) && t.pid !== skip && ['doing', 'todo'].includes(t.state))
      .sort((a, b) => a.due.localeCompare(b.due));
    for (const t of jobs) {
      let h = t.hours;
      for (let i = Math.max(0, (Date.parse(t.due) - Date.parse(today)) / 86400000); i < 366 && h > 0; i++) {
        const prev = get(t.owner, i),
          take = Math.min(8 - prev, h);
        if (take) {
          const key = t.owner + '|' + i;
          if (!slots.has(key)) slots.set(key, []);
          slots.get(key).push({ t, take });
        }
        set(t.owner, i, prev + take);
        h -= take;
      }
    }
    return { get, set, items: (uid, i) => slots.get(uid + '|' + i) || [] };
  }
  function schedule(d, today, kind, options = {}, old = []) {
    const roster = people(d),
      pool = load(d, today, old[0]?.pid);
    const route = old.length ? old.map((t) => t.dept) : flow.routes[kind][1];
    let day = 0,
      end = 0;
    return route.map((dept, i) => {
      const task = old[i],
        hours = Number(options['hours' + i] ?? task?.hours ?? weights[dept]);
      if (!Number.isInteger(hours) || hours < 1 || hours > 8) throw Error('Mỗi bước cần từ 1 đến 8 giờ.');
      const fixed = options['owner' + i] || task?.owner;
      const possible = roster.filter((a) => (task || allowed(a, dept)) && (!fixed || a.id === fixed));
      const choices = possible
        .map((a) => {
          let k = day;
          while (k < 366 && Math.max(pool.get(a.id, k), k === day ? end : 0) + hours > 8) k++;
          const used = pool.get(a.id, k),
            start = Math.max(used, k === day ? end : 0);
          return { a, k, used, start };
        })
        .filter((x) => x.k < 366)
        .sort(
          (x, y) =>
            x.k - y.k ||
            Number(y.a.dept === dept) - Number(x.a.dept === dept) ||
            x.start - y.start ||
            x.used - y.used ||
            x.a.id.localeCompare(y.a.id),
        );
      if (!choices.length)
        throw Error(
          'Bước ' +
            (i + 1) +
            ' chưa có người khả dụng trong 365 ngày tới. Hãy kiểm tra phân công và lịch nghỉ.',
        );
      const { a, k, used, start } = choices[0];
      day = k;
      end = start + hours;
      pool.set(a.id, day, end);
      return {
        dept,
        hours,
        owner: a.id,
        name: task?.name || flow.jobs[dept][0],
        due: dayAfter(today, k),
        start,
        end,
        used,
        tid: task?.id || '',
        sub: a.dept !== dept,
      };
    });
  }
  const signature = (list) => JSON.stringify(list.map((x) => [x.owner, x.hours, x.due, x.start, x.tid]));
  function apply({ b, d, u, now, state, lead, input, guard, number, clean, date, log, dispatch, day }) {
    guard(lead);
    const today = day(now),
      change = b.action === 'replan24',
      old = change ? sequence(state, b.id) : [];
    let p = change ? state.projects.find((x) => x.id === b.id) : null;
    if (change) input(p && p.state !== 'cancel' && old.length, 'Chuỗi đã kết thúc hoặc vừa thay đổi.');
    const kind = change ? 0 : number(b.kind, flow.routes.length - 1);
    if (!change)
      input(['real', 'sim'].includes(b.policy) && ['normal', 'high', 'low'].includes(b.priority));
    const opts = {};
    if (!change)
      flow.routes[kind][1].forEach((n, i) => {
        opts['hours' + i] = number(b['hours' + i], 8, 1);
        opts['owner' + i] = clean(b['owner' + i]);
      });
    let steps;
    try {
      steps = schedule(state, today, kind, opts, old);
    } catch (e) {
      input(false, e.message);
    }
    guard(
      signature(steps) === b.signature,
      'Lịch hoặc nhân sự vừa thay đổi. Hãy đọc lại và xem đề xuất mới.',
      409,
    );
    const due = date(b.due);
    input(
      due >= steps.at(-1).due,
      'Hạn dự án sớm hơn ngày dự kiến xong. Hãy đổi người, giảm giờ nếu phù hợp hoặc chọn hạn muộn hơn.',
    );
    if (change) {
      const note = clean(b.note, 1200),
        plan = d.office23?.[p.id];
      input(!plan?.start || due >= plan.start, 'Hạn mới sớm hơn ngày bắt đầu.');
      const rec = p.rv ? d.plans.find((x) => x.id === p.id) : d.projects.find((x) => x.id === p.id);
      input(rec, 'Hãy giao chủ trì và hẹn hạn cho phiếu xe trước.');
      const before = rec.due;
      rec.due = due;
      for (const [i, x] of steps.entries()) {
        const t = old[i];
        t.baseline24 ??= t.due;
        t.due = x.due;
        for (const m of plan?.milestones || []) if (m.auto24 && !m.closed && m.tid === t.id) m.due = t.due;
      }
      const msg = 'Điều chỉnh từ ' + before + ' đến ' + due + ' · ' + note;
      flow.notify(d, old[0], now, msg);
      return log('Xếp lại lịch ' + old[0].link22.id, p.id, '', msg);
    }
    const name = clean(b.name),
      budget = number(b.budget, 1e12),
      desc = clean(b.target, 1200);
    input(
      !state.projects.some(
        (x) =>
          x.state !== 'cancel' &&
          fold(x.name) === fold(name) &&
          d.tasks.some((t) => t.pid === x.id && t.state !== 'done'),
      ),
      'Đang có dự án trùng tên. Hãy thêm mã xe hoặc mã ca để phân biệt.',
    );
    const real = b.policy === 'real';
    p = {
      id: 'DA' + ++d.seq,
      at: now,
      owner: u.id,
      dept: steps[0].dept,
      name,
      desc,
      due,
      budget,
      sample: !real,
    };
    d.projects.unshift(p);
    const result = flow.apply({
      d,
      b: { ...opts, action: 'flow22', id: p.id, policy: b.policy, kind: String(kind) },
      u,
      state: { ...state, projects: [p, ...state.projects] },
      lead,
      now,
      log,
      guard,
      input,
      clean,
      dispatch,
      day,
    });
    const tasks = d.tasks.filter((t) => t.pid === p.id).sort((a, b) => a.link22.n - b.link22.n);
    const plan = {
      start: today,
      priority: b.priority,
      target: desc,
      baseline24: due,
      route24: kind,
      costs: [],
      risks: [],
      milestones: [],
    };
    (d.office23 ??= {})[p.id] = plan;
    tasks.forEach((t, i) => {
      const x = steps[i];
      t.hours = x.hours;
      t.due = t.baseline24 = x.due;
      t.priority = b.priority;
      if (i === steps.length - 1 || i === Math.floor((steps.length - 1) / 2)) {
        plan.milestones.push({
          id: 'M' + (plan.milestones.length + 1),
          auto24: true,
          name: (i === steps.length - 1 ? 'Kết thúc · ' : 'Giữa kỳ · ') + t.name,
          owner: t.owner,
          due: t.due,
          tid: t.id,
          at: now,
          actor: u.name,
        });
      }
    });
    flow.notify(d, tasks[0], now, 'Đã giao ' + tasks.length + ' bước · Hạn ' + due + ' · ' + desc);
    log('Lập kế hoạch liên phòng', p.id, '', name + ' · ' + flow.routes[kind][0] + ' · ' + due);
    return { ...result, pid: p.id };
  }
  return { classify, allowed, people, sequence, load, schedule, signature, apply, dayAfter };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Planner24;
