// Sổ theo dõi riêng cho từng DA/RV. Mọi thay đổi đều qua Team20.apply.
const Portfolio23 = (() => {
  const types = ['Vật tư', 'Nhân công', 'Thuê ngoài', 'Vận chuyển', 'Khác'];
  const empty = () => ({ milestones: [], risks: [], costs: [], priority: 'normal' });
  function stats(d, p, today, day) {
    const plan = d.office23?.[p.id] || empty(),
      list = d.tasks.filter((t) => t.pid === p.id),
      open = list.filter((t) => t.state !== 'done');
    const pending = (m) => !m.closed || (m.tid && !list.some((t) => t.id === m.tid && t.state === 'done'));
    const gates = plan.milestones.filter(pending).sort((a, b) => a.due.localeCompare(b.due)),
      risks = plan.risks.filter((r) => !r.closed);
    const budget = p.rv ? plan.cap || 0 : p.budget || 0,
      spent = plan.costs.reduce((s, c) => s + (c.closed ? 0 : c.amount), 0);
    const start = plan.start || day(p.at || Date.now());
    const complete =
      !open.length &&
      !risks.length &&
      !gates.length &&
      (p.rv ? p.state === 'done' : !!(list.length || plan.milestones.length));
    const late = [...open, ...gates].filter((x) => x.due < today).length,
      blocked = open.filter((t) => t.run?.issue || t.run?.paused).length;
    const flags = [];
    if (!complete && p.due && p.due < today) flags.push('Trễ hạn dự án');
    if (late) flags.push(late + ' việc / mốc trễ');
    if (blocked) flags.push(blocked + ' việc bị chặn');
    const expired = risks.filter((x) => x.due < today).length;
    if (expired) flags.push(expired + ' rủi ro quá hạn');
    if (risks.length) flags.push(risks.length + ' rủi ro mở');
    if (budget && spent > budget) flags.push('Vượt ' + (spent - budget).toLocaleString('vi-VN') + ' ₫');
    if (p.due && [...gates, ...open].some((x) => x.due > p.due)) flags.push('Lịch vượt hạn dự án');
    if (p.due && start > p.due) flags.push('Cần chỉnh ngày bắt đầu');
    const status = p.state === 'cancel' ? 'cancel' : complete ? 'done' : 'active';
    const pct = list.length
      ? Math.round((100 * (list.length - open.length)) / list.length)
      : complete
        ? 100
        : 0;
    return { plan, list, open, gates, risks, spent, budget, flags, status, pct, start, pending };
  }
  function apply({ d, b, u, lead, now, get, person, guard, input, clean, number, date, log }) {
    const p = get(b.id);
    input(p && p.state !== 'cancel', 'Dự án không tồn tại hoặc đã hủy.');
    const plan = d.office23?.[p.id] || empty(),
      op = b.op;
    const commit = (title, note) => {
      (d.office23 ??= {})[p.id] = plan;
      return log(title, p.id, '', note);
    };
    const meta = { at: now, actor: u.name };
    if (op === 'resolve' || op === 'sign' || op === 'void') {
      const key = op === 'resolve' ? 'risks' : op === 'sign' ? 'milestones' : 'costs';
      const item = plan[key].find((x) => x.id === b.item);
      input(item, 'Không có mục này trong hồ sơ.');
      guard(lead || (op === 'resolve' && item.owner === u.id));
      input(!item.closed, 'Mục này đã được xử lý.');
      if (op === 'sign' && item.tid)
        input(
          d.tasks.some((t) => t.pid === p.id && t.id === item.tid && t.state === 'done'),
          'Hãy duyệt xong công việc liên kết trước khi xác nhận mốc.',
        );
      const note = clean(b.note, 1200);
      Object.assign(item, { closed: now, by: u.name, note });
      return commit(
        { resolve: 'Đóng rủi ro', void: 'Hủy khoản chi', sign: 'Xác nhận mốc' }[op],
        item.name + ' · ' + note,
      );
    }
    guard(lead);
    if (op === 'setup') {
      const start = date(b.start);
      input(!p.due || start <= p.due, 'Ngày bắt đầu phải trước hoặc bằng hạn dự án.');
      input(['high', 'normal', 'low'].includes(b.priority));
      const budget = number(b.budget, 1e12);
      if (p.rv) plan.cap = budget;
      else d.projects.find((x) => x.id === p.id).budget = budget;
      Object.assign(plan, { start, priority: b.priority, target: clean(b.target, 1200, 0) });
      return commit(
        'Cập nhật kế hoạch',
        start + ' · ' + budget.toLocaleString('vi-VN') + ' ₫ · ' + plan.target,
      );
    }
    const name = clean(b.name);
    if (op === 'cost') {
      const amount = number(b.amount, 1e12, 1);
      input(types.includes(b.category));
      input(plan.costs.reduce((n, x) => n + (x.closed ? 0 : x.amount), amount) <= Number.MAX_SAFE_INTEGER);
      plan.costs.unshift({
        ...meta,
        id: 'C' + (plan.costs.length + 1),
        name,
        category: b.category,
        amount,
        ref: clean(b.ref || '', 120, 0),
      });
      return commit('Ghi chi phí', name + ' · ' + amount.toLocaleString('vi-VN') + ' ₫');
    }
    const owner = person(b.owner);
    input(owner, 'Chọn người phụ trách còn hoạt động.');
    const record = { ...meta, owner: owner.id, name, due: date(b.due) };
    if (op === 'risk') {
      input(['high', 'normal', 'low'].includes(b.severity));
      plan.risks.unshift({
        ...record,
        id: 'R' + (plan.risks.length + 1),
        severity: b.severity,
        solution: clean(b.solution, 1200),
      });
      return commit('Ghi nhận rủi ro', name + ' · ' + owner.name + ' · ' + record.due);
    }
    input(op === 'milestone');
    const tid = b.tid === 'none' ? '' : b.tid || '';
    input(!tid || d.tasks.some((t) => t.pid === p.id && t.id === tid), 'Công việc phải thuộc dự án này.');
    plan.milestones.push({ ...record, id: 'M' + (plan.milestones.length + 1), tid });
    return commit('Thêm mốc bàn giao', name + ' · ' + owner.name + ' · ' + record.due);
  }
  return { types, stats, apply };
})();
if (typeof module !== 'undefined') module.exports = Portfolio23;
