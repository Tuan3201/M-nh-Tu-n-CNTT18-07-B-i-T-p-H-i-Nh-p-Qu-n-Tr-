// Miền công việc nội bộ. Dùng chung trên máy chủ và bản minh họa ngoại tuyến.
const Team20 = (() => {
  const dispatch = () =>
    typeof module !== 'undefined' && module.exports ? require('./dispatch21.js') : Dispatch21;
  const roles = ['admin', 'manager', 'staff'],
    leads = (u) => ['admin', 'manager'].includes(u.role);
  const guard = (ok, message = 'Bạn không có quyền thực hiện thao tác này.', status = 403) => {
    if (!ok) throw Object.assign(new Error(message), { status });
  };
  const input = (ok, m = 'Kiểm tra lại dữ liệu đã nhập.') => guard(ok, m, 400);
  function clean(v, n = 120, min = 1) {
    input(
      typeof v === 'string' &&
        v.trim().length >= min &&
        v.trim().length <= n &&
        !/[\x00-\x09\x0b\x0c\x0e-\x1f]/.test(v),
      'Nội dung trống hoặc quá dài.',
    );
    return v.trim();
  }
  function date(v) {
    input(
      typeof v === 'string' &&
        /^(19|20|21)\d\d-\d\d-\d\d$/.test(v) &&
        isFinite(Date.parse(v)) &&
        new Date(v).toISOString().slice(0, 10) === v,
      'Hạn chót không hợp lệ.',
    );
    return v;
  }
  const day = (v = Date.now()) => new Date(+v + 7 * 3600000).toISOString().slice(0, 10);
  const number = (n, max, min = 0) => {
    input(
      ['number', 'string'].includes(typeof n) &&
        String(n).trim() &&
        Number.isSafeInteger(+n) &&
        +n >= min &&
        +n <= max,
    );
    return +n;
  };
  function init(db, sample = false) {
    if (db.team20) return db.team20;
    const d = (db.team20 = {
      rev: 0,
      seq: 0,
      projects: [],
      tasks: [],
      feed: [],
      chat: [],
      events: [],
      plans: [],
    });
    if (!sample) return d;
    const users = db.users.filter((u) => roles.includes(u.role) && !u.locked),
      admin = users.find(leads);
    if (!admin) return d;
    const now = Date.now(),
      next = (n) => day(now + 86400000 * n);
    const jobs = [
      [
        'Nâng cấp Yamaha R3',
        'Lắp bộ pô R77, kiểm tra âm thanh và hoàn tất hồ sơ cấu hình.',
        8,
        3,
        4500000,
        ['Đối chiếu bộ phụ kiện', 'Lắp và căn chỉnh pô R77', 'Ghi âm sau lắp đặt', 'Lập phiếu nghiệm thu'],
      ],
      [
        'Bảo dưỡng đội xe 1000cc',
        'Kiểm kê vật tư, lên lịch bảo dưỡng và kiểm định đội xe chạy thử.',
        11,
        5,
        8600000,
        ['Chốt lịch kiểm định', 'Kiểm tra xe chạy thử', 'Tổng hợp kết quả'],
      ],
      [
        'Kiểm kê kho B1',
        'Đối chiếu tồn kho, xác nhận sai lệch và cập nhật sơ đồ kệ.',
        9,
        2,
        900000,
        ['Đối chiếu số lượng dầu máy', 'Dán nhãn kệ linh kiện', 'Xác nhận tồn thực tế'],
      ],
      [
        'Ngày hội lái thử',
        'Chuẩn bị khu vực tiếp khách và điều phối nhân viên tại đường thử.',
        4,
        9,
        12000000,
        ['Xác nhận danh sách khách', 'Phân công ca trực', 'Chuẩn bị khu đón khách'],
      ],
      [
        'Bàn giao hồ sơ xưởng',
        'Nghiệm thu tài liệu vận hành và bàn giao cho trưởng ca.',
        1,
        -1,
        1200000,
        ['Soạn hướng dẫn vận hành', 'Bàn giao sổ ca'],
      ],
    ];
    const statuses = [
      'done',
      'doing',
      'review',
      'todo',
      'done',
      'doing',
      'todo',
      'doing',
      'review',
      'todo',
      'done',
      'todo',
      'todo',
      'done',
      'done',
    ];
    let k = 0;
    for (const [name, desc, dept, due, budget, items] of jobs) {
      const owner = (users.find((u) => u.dept === dept) || admin).id;
      const project = {
        id: 'DA' + ++d.seq,
        name,
        desc,
        owner,
        dept,
        due: next(due),
        budget,
        at: now - 5 * 86400000,
        sample: true,
      };
      d.projects.push(project);
      for (const [i, title] of items.entries()) {
        const state = statuses[k++],
          worker = users[(k - 1) % users.length],
          end = next(Math.min(due, [-3, -1, 0, 3, -2, 1, 4, 0, 1, 2, -1, 4, 8, -3, -1][k - 1]));
        const t = {
          id: 'CV' + ++d.seq,
          pid: project.id,
          name: title,
          desc: 'Ghi nhận kết quả và thông báo cho người phụ trách dự án.',
          dept,
          owner: worker.id,
          priority: k % 3 === 2 ? 'high' : 'normal',
          hours: 2 + (k % 4),
          due: end,
          state,
          at: project.at,
          sample: true,
          result: ['done', 'review'].includes(state)
            ? 'Đã thực hiện và đối chiếu theo danh sách của xưởng.'
            : '',
          closed: state === 'done' ? Date.parse(end + 'T16:00:00+07:00') : 0,
        };
        d.tasks.push(t);
        d.events.unshift({
          at: t.closed || now - k * 3600000,
          actor: state === 'done' ? admin.name : worker.name,
          label: { done: 'Đã duyệt', review: 'Gửi duyệt', doing: 'Bắt đầu', todo: 'Giao việc' }[state],
          pid: t.pid,
          tid: t.id,
          note: t.name,
        });
      }
    }
    // Hồ sơ mẫu chỉ được tạo khi chủ gara chọn khởi tạo dữ liệu mẫu.
    const sampleMeta = { actor: admin.name, at: now - 86400000, owner: admin.id };
    d.office23 = {
      DA1: {
        priority: 'high',
        target: 'Bàn giao bản ghi âm và phiếu nghiệm thu cấu hình cho chủ xe.',
        costs: [
          {
            ...sampleMeta,
            id: 'C1',
            name: 'Bộ phụ kiện lắp đặt',
            amount: 680000,
            category: 'Vật tư',
            ref: 'MẪU-R3',
          },
        ],
        milestones: [
          { ...sampleMeta, id: 'M1', name: 'Hoàn tất lắp đặt', due: next(1), tid: 'CV3' },
          { ...sampleMeta, id: 'M2', name: 'Bàn giao biên bản', due: next(3), tid: 'CV5' },
        ],
        risks: [
          {
            ...sampleMeta,
            id: 'R1',
            name: 'Thiếu lịch sử ghi âm',
            severity: 'normal',
            due: next(1),
            solution: 'Đối chiếu tệp của ca trước với hồ sơ xe trước khi nghiệm thu.',
          },
        ],
      },
    };
    d.events.sort((a, b) => b.at - a.at);
    d.feed.push({
      at: now - 3600000,
      actor: admin.name,
      text: 'Trưởng ca kiểm tra các việc sắp tới hạn trước khi bàn giao. Gửi kèm kết quả để quản lý duyệt ngay trên thẻ công việc.',
      pid: 'DA1',
    });
    d.chat.push({
      at: now - 1800000,
      actor: admin.name,
      uid: admin.id,
      text: 'Chào cả đội! Hãy chọn kênh dự án khi trao đổi về một xe cụ thể.',
      pid: '',
    });
    return d;
  }
  function view(db, u, hub) {
    guard(roles.includes(u.role) && !u.locked);
    const d = init(db),
      staff = db.users
        .filter((x) => roles.includes(x.role))
        .map(({ id, name, username, role, dept, locked }) => ({ id, name, username, role, dept, locked }));
    const hubData = hub.view(db, u);
    const cases = hubData.cases.map((c) => {
      const plan = d.plans.find((q) => q.id === 'RV' + c.id);
      return {
        id: 'RV' + c.id,
        name: c.bike + ' · ' + c.plate,
        desc: c.problem,
        dept: hub.dep(c.state),
        at: Date.parse(c.when),
        due: '',
        owner: '',
        ...plan,
        rv: c.id,
        stage: hub.states[c.state][0],
        state: c.state,
        customer: c.customer,
        when: c.when,
        tech: c.tech,
        total: c.total,
        note: c.note,
        part: c.part,
        count: c.count,
        labor: c.labor,
        lines26: c.lines26,
        discount: c.discount,
        odo: c.odo,
        nextDate: c.nextDate,
        nextKm: c.nextKm,
        serviceNote: c.serviceNote,
        method: c.method,
        deliveredAt: c.deliveredAt,
        invoice: c.invoice,
        paidAt: c.paidAt,
        trial: c.trial,
        retry: c.retry,
        bay: ['ready', 'pickup', 'home'].includes(c.state) ? 'B1-' + (c.slot + 1) : '',
        log: c.log.map(({ actor, title, at }) => ({ actor, label: title, at })),
      };
    });
    return {
      ...d,
      crew: dispatch().roster(db, hub),
      now: Date.now(),
      hubRev: hubData.rev,
      projects: [...cases, ...d.projects],
      staff,
      lead: leads(u),
    };
  }
  function apply(db, u, b, hub) {
    guard(roles.includes(u.role) && !u.locked);
    const d = init(db),
      lead = leads(u),
      now = Date.now(),
      actor = u.name;
    const state = view(db, u, hub);
    const person = (id) => state.staff.find((a) => a.id === id && !a.locked);
    const get = (id) => state.projects.find((p) => p.id === id);
    const task = d.tasks.find((t) => t.id === b.id);
    const log = (label, pid, tid = '', note = '') => {
      d.events.unshift({ at: now, actor, label, pid, tid, note });
      if (['post', 'chat', 'comment'].includes(b.action)) d.msgRev = (d.msgRev || 0) + 1;
      else {
        d.rev++;
        (d.versions22 ??= {})[pid] = d.rev;
      }
      return { label, ref: tid || pid };
    };
    if (['post', 'chat', 'comment'].includes(b.action)) {
      const text = clean(b.text, 1500);
      if (b.action === 'comment') {
        input(task);
        return log('Nhận xét', task.pid, task.id, text);
      }
      input(b.pid === '' || get(b.pid), 'Dự án không tồn tại.');
      const feed = b.action === 'post';
      if (feed) guard(lead);
      const list = feed ? d.feed : d.chat;
      list.unshift({ at: now, actor, uid: u.id, text, pid: b.pid });
      list.length = Math.min(list.length, feed ? 500 : 2000);
      return log(feed ? 'Đăng thông báo' : 'Gửi tin nhắn', b.pid, '', feed ? text.slice(0, 100) : '');
    }
    // Không buộc nhập lại khi chỉ có một dự án khác thay đổi.
    const scope = ['flow22', 'pm23', 'replan24'].includes(b.action) ? b.id : task?.pid;
    const unchanged =
      scope &&
      [
        'pm23',
        'replan24',
        'flow22',
        'detach22',
        'assign22',
        'update22',
        'sign22',
        'approve22',
        'redo22',
      ].includes(b.action) &&
      Number.isSafeInteger(b.rev) &&
      b.rev >= 0 &&
      b.rev <= d.rev &&
      b.projectRev === (d.versions22?.[scope] || 0);
    guard(
      (!b.id && ['task', 'project', 'launch24'].includes(b.action)) || d.rev === b.rev || unchanged,
      'Dữ liệu vừa thay đổi. Hãy làm mới và kiểm tra trước khi lưu.',
      409,
    );
    if (['launch24', 'replan24'].includes(b.action))
      return (
        typeof module !== 'undefined' && module.exports ? require('./planner24.js') : Planner24
      ).apply({
        b,
        d,
        u,
        now,
        state,
        lead,
        input,
        guard,
        number,
        clean,
        date,
        log,
        dispatch: dispatch(),
        day,
      });
    if (b.action === 'pm23')
      return (
        typeof module !== 'undefined' && module.exports ? require('./projects23.js') : Portfolio23
      ).apply({ d, b, u, lead, now, get, person, guard, input, clean, number, date, log });
    const flow = dispatch().flow;
    if (b.action === 'move' && task?.state === 'done')
      input(
        !d.tasks.some((t) => t.pid === task.pid && flow.active(t)),
        'Kết thúc chuỗi trước khi mở lại việc cũ.',
      );
    if (['flow22', 'detach22', 'assign22', 'update22', 'sign22', 'approve22', 'redo22'].includes(b.action))
      return flow.apply({
        db,
        d,
        b,
        u,
        state,
        task,
        lead,
        now,
        log,
        guard,
        input,
        clean,
        dispatch: dispatch(),
        day,
      });
    if (task?.link22)
      guard(
        ['pause', 'resume'].includes(b.action),
        'Mở chi tiết việc để xử lý theo đúng chuỗi liên phòng.',
      );
    if (b.action === 'task')
      input(
        !d.tasks.some((t) => t.pid === b.pid && flow.active(t)),
        'Hãy kết thúc hoặc dừng chuỗi trước khi bổ sung việc.',
      );
    function assign(t) {
      const choice = b.actor == null || String(b.actor) === '-1' ? -1 : number(b.actor, 35);
      const seconds = number(b.seconds ?? 30, 120, 10);
      input([15, 30, 60, 120].includes(seconds), 'Thời gian mô phỏng không hợp lệ.');
      if (choice >= 0)
        input(!state.crew[choice].uid, 'Nhân vật đã gắn với tài khoản. Hãy chọn tài khoản đó.');
      else
        input(
          state.crew.some((a) => a.uid === t.owner),
          'Hết vị trí đại diện. Hãy chọn nhân vật còn trống.',
        );
      dispatch().queue(t, now, seconds, choice);
    }
    if (['launch', 'pause', 'resume', 'manual'].includes(b.action)) {
      guard(lead);
      input(task && ['todo', 'doing'].includes(task.state), 'Việc đã chuyển trạng thái.');
      if (b.action === 'launch') {
        input(!task.run && get(task.pid)?.state !== 'cancel');
        assign(task);
      } else {
        input(task.run);
        if (b.action === 'manual') delete task.run;
        else task.run.paused = b.action === 'pause';
      }
      return log(
        {
          launch: 'Điều phối 3D',
          pause: 'Dừng mô phỏng',
          resume: 'Tiếp tục mô phỏng',
          manual: 'Chuyển về thủ công',
        }[b.action],
        task.pid,
        task.id,
        task.name,
      );
    }
    if (['project', 'task', 'plan'].includes(b.action)) {
      guard(lead);
      input(person(b.owner), 'Chọn người phụ trách đang hoạt động.');
      const fields = { owner: b.owner, due: date(b.due) };
      if (b.action !== 'task' && b.id && d.office23?.[b.id]?.start)
        input(fields.due >= d.office23[b.id].start, 'Hạn mới phải bằng hoặc sau ngày bắt đầu kế hoạch.');
      if (b.action === 'plan') {
        input(get(b.id)?.rv);
        d.plans = d.plans.filter((p) => p.id !== b.id);
        d.plans.push({ id: b.id, ...fields });
        return log('Cập nhật kế hoạch tiếp nhận', b.id, '', person(b.owner).name + ' · ' + fields.due);
      }
      Object.assign(fields, {
        name: clean(b.name),
        dept: number(b.dept, 11),
        desc: clean(b.desc, 1200, 0),
      });
      const isTask = b.action === 'task',
        collection = isTask ? d.tasks : d.projects;
      let item = collection.find((x) => x.id === b.id);
      if (b.id) input(item, 'Không tìm thấy bản ghi.');
      if (isTask) {
        input(
          get(b.pid) && get(b.pid).state !== 'cancel' && (!item || item.pid === b.pid),
          'Dự án không hợp lệ.',
        );
        input(['normal', 'high', 'low'].includes(b.priority));
        input(!item || ['todo', 'doing'].includes(item.state), 'Chỉ sửa việc chưa gửi duyệt.');
        Object.assign(fields, { pid: b.pid, priority: b.priority, hours: number(b.hours, 1000, 1) });
      } else fields.budget = number(b.budget, 1e12);
      if (!item) {
        item = { id: (isTask ? 'CV' : 'DA') + ++d.seq, at: now, ...(isTask ? { state: 'todo' } : {}) };
        collection.unshift(item);
      }
      const old = item.run;
      const restart =
        old &&
        (item.owner !== fields.owner ||
          item.dept !== fields.dept ||
          old.choice !== Number(b.actor ?? -1) ||
          old.work !== Number(b.seconds ?? 30) * 1000);
      Object.assign(item, fields);
      if (isTask) {
        if (b.mode === 'manual') delete item.run;
        else if (!old || restart) assign(item);
      }
      return log(
        (b.id ? 'Cập nhật ' : 'Tạo ') + (isTask ? 'công việc' : 'dự án'),
        isTask ? item.pid : item.id,
        isTask ? item.id : '',
        fields.name + ' · ' + person(b.owner).name + ' · ' + fields.due,
      );
    }
    input(b.action === 'move' && task, 'Không tìm thấy công việc.');
    guard(lead || task.owner === u.id);
    guard(!dispatch().active(task), 'Việc đang do mô phỏng 3D xử lý. Quản lý có thể chuyển về thủ công.');
    const prev = task.state,
      next = b.state;
    if (prev === 'review' || prev === 'done')
      guard(lead, 'Chỉ quản lý có thể duyệt, trả lại hoặc mở lại việc.');
    input(
      { todo: ['doing'], doing: ['todo', 'review'], review: ['done', 'doing'], done: ['doing'] }[
        prev
      ].includes(next),
      'Bước chuyển không hợp lệ. Hãy mở thẻ để xem thao tác tiếp theo.',
    );
    const note = clean(
      b.note || '',
      1200,
      next === 'review' || (next === 'doing' && prev !== 'todo') ? 1 : 0,
    );
    const label =
      next === 'done'
        ? 'Duyệt hoàn tất'
        : next === 'review'
          ? 'Gửi duyệt'
          : prev === 'review'
            ? 'Yêu cầu bổ sung'
            : prev === 'done'
              ? 'Mở lại'
              : next === 'doing'
                ? 'Bắt đầu'
                : 'Trả về hàng đợi';
    task.state = next;
    if (next === 'doing' && task.run) {
      const { work, choice } = task.run;
      dispatch().queue(task, now, work / 1000, choice);
    }
    if (next === 'review') task.result = note;
    if (next === 'done') task.reviewer = actor;
    task.closed = next === 'done' ? now : 0;
    return log(label, task.pid, task.id, note);
  }
  return { init, view, apply, day };
})();
if (typeof module !== 'undefined') module.exports = Team20;
