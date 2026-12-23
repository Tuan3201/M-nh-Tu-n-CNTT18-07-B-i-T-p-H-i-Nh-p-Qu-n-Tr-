// Điều phối liên phòng. Cùng một bộ luật dùng cho Node và bản trình diễn.
const Flow22 = (() => {
  const routes = [
    ['Bảo dưỡng nhanh', [9, 8, 11]],
    ['Dịch vụ toàn diện', [0, 7, 2, 9, 8, 10, 11, 5, 3]],
    ['Nâng cấp phụ kiện', [2, 9, 8, 7, 11, 3]],
    ['Xử lý bảo hành', [3, 7, 1, 9, 8, 11, 3]],
    ['Chiến dịch dịch vụ', [1, 4, 2, 3, 5]],
    ['Bố trí ca và vật tư', [6, 1, 9, 5]],
  ];
  const jobs = [
    ['Tiếp nhận yêu cầu', 'Đối chiếu biển số và khách hàng', 'Ghi tình trạng xe, phụ kiện và yêu cầu'],
    ['Rà soát kế hoạch', 'Kiểm tra phạm vi và nguồn lực', 'Ghi quyết định của người có thẩm quyền'],
    ['Tư vấn và báo giá', 'Đối chiếu hạng mục và giá dự kiến', 'Ghi phản hồi, phạm vi được khách đồng ý'],
    ['Chăm sóc khách hàng', 'Đối chiếu yêu cầu với hồ sơ', 'Ghi phản hồi và lịch liên hệ tiếp theo'],
    ['Chuẩn bị nội dung', 'Kiểm tra thông tin dịch vụ', 'Ghi phiên bản nội dung được duyệt'],
    ['Đối soát chi phí', 'Đối chiếu bảng kê với chứng từ', 'Ghi chênh lệch và số tham chiếu'],
    ['Phân ca làm việc', 'Kiểm tra lịch và năng lực nhân sự', 'Ghi người phụ trách và ca dự phòng'],
    ['Chẩn đoán kỹ thuật', 'Ghi triệu chứng và kết quả kiểm tra', 'Ghi đề xuất xử lý và điểm cần lưu ý'],
    [
      'Thực hiện hạng mục tại xưởng',
      'Đối chiếu hạng mục được chấp thuận',
      'Ghi việc đã làm và vật tư sử dụng',
    ],
    ['Chuẩn bị vật tư', 'Đối chiếu mã và số lượng', 'Ghi mã phiếu vật tư hoặc lý do không cần xuất'],
    ['Chăm sóc xe', 'Đối chiếu phạm vi vệ sinh', 'Ghi tình trạng bề mặt sau xử lý'],
    [
      'Kiểm tra chất lượng',
      'Đối chiếu từng hạng mục với yêu cầu',
      'Ghi kết luận và tham chiếu biên bản kiểm tra',
    ],
  ];
  const active = (t) => t.link22 && t.state !== 'done';
  function notify(d, t, at, text) {
    d.chat.unshift({
      uid: 'system22',
      actor: 'Điều phối · ' + (t.link22.real ? 'Vận hành' : 'Mô phỏng'),
      at,
      pid: t.pid,
      text: t.id + ' · ' + text,
    });
    d.chat.length = Math.min(2000, d.chat.length);
    d.msgRev = (d.msgRev || 0) + 1;
  }
  function enqueue(t, at, queue, prev) {
    queue(t, at, t.link22.seconds, -1);
    if (prev)
      t.run.inbox = {
        index: prev.run.index,
        name: prev.run.name,
        point: prev.run.path.at(-1),
        dept: prev.dept,
        from: prev.id,
        title: prev.name,
      };
  }
  function finish(d, t, at, queue, event, actor) {
    const c = t.link22,
      r = t.run;
    t.state = 'done';
    r.finished = t.closed = at;
    t.reviewer = actor;
    if (!c.real) t.result = 'Mô phỏng · ' + r.name + ' · ' + t.name;
    event(t, c.real ? 'Xác nhận kết quả' : 'Hoàn tất bước mô phỏng', at, actor + ' · ' + t.result);
    const m = d.office23?.[t.pid]?.milestones.find((x) => x.auto24 && x.tid === t.id && !x.closed);
    if (m) {
      Object.assign(m, { closed: at, by: actor, note: t.result });
      event(t, 'Đạt mốc · ' + m.name, at, actor + ' · ' + t.result);
    }
    const next = d.tasks.find((v) => v.id === c.next);
    if (next) {
      enqueue(next, at, queue, t);
      event(next, 'Chuyển việc từ ' + t.id, at, t.name + ' → ' + next.name);
      notify(d, next, at, r.name + ' đã hoàn tất ' + t.name + '. Tiếp theo · ' + next.name);
    } else {
      const complete = !d.tasks.some((v) => v.pid === t.pid && v.state !== 'done');
      const label = complete ? 'Hoàn thành toàn bộ công việc dự án' : 'Đã kết thúc chuỗi bàn giao';
      event(t, label, at, c.real ? 'Nghiệm thu bởi ' + actor : 'Mô phỏng');
      notify(d, t, at, label);
    }
    return next;
  }
  function apply({ db, d, b, u, state, task, lead, now, log, guard, input, clean, dispatch, day }) {
    const event = (t, title, at, note) => log(title, t.pid, t.id, note);
    if (b.action === 'flow22') {
      guard(lead);
      let p = state.projects.find((x) => x.id === b.id);
      const quick = b.kind === 'quick',
        real = !quick && b.policy === 'real';
      if (quick) {
        p = {
          id: 'DA' + ++d.seq,
          owner: u.id,
          dept: 9,
          budget: 0,
          name: 'Yamaha R3 · Ca mẫu ' + d.seq,
          desc: 'Mô phỏng từ chuẩn bị vật tư tới kiểm định',
          sample: true,
          due: day(now),
          at: now,
        };
        d.projects.unshift(p);
      }
      input(p && p.state !== 'cancel', 'Không tìm thấy dự án đang mở.');
      const pending = d.tasks.filter((t) => t.pid === p.id && t.state !== 'done');
      input(
        pending.every((t) => !t.run && !t.link22 && t.state === 'todo'),
        'Chỉ xếp chuỗi khi các việc còn lại ở trạng thái Chưa làm và chưa có lượt 3D.',
      );
      input(quick || ['real', 'sim'].includes(b.policy));
      input(!p.rv || real, 'Phiếu xe chỉ dùng quy trình vận hành.');
      let list;
      if (b.kind === 'existing') {
        const ids = clean(b.order, 1400)
          .split(/[\s,]+/)
          .filter(Boolean);
        input(
          ids.length === pending.length &&
            new Set(ids).size === ids.length &&
            ids.length > 0 &&
            ids.length <= 60,
          'Nhập mỗi mã việc còn lại đúng một lần, tối đa 60 việc.',
        );
        list = ids.map((id) => pending.find((t) => t.id === id));
        input(
          list.every((t) => t && state.staff.some((a) => !a.locked && a.id === t.owner)),
          'Kiểm tra mã việc và tài khoản nhận việc.',
        );
      } else {
        input(!pending.length, 'Dự án đã có việc. Hãy dùng thứ tự việc hiện có.');
        const route = routes.find((_, i) => String(i) === (quick ? '0' : b.kind));
        input(route);
        list = route[1].map((dept, i) => {
          const owner = quick ? u.id : b['owner' + i];
          input(
            state.staff.some((a) => a.id === owner && !a.locked),
            'Cần chọn tài khoản cho từng bước.',
          );
          const [name, ...checks] = jobs[dept];
          return {
            id: 'CV' + ++d.seq,
            pid: p.id,
            dept,
            name,
            owner,
            desc: checks.join('. ') + '.',
            hours: 1,
            due: p.due || day(now),
            priority: 'normal',
            state: 'todo',
            at: now,
          };
        });
        d.tasks.unshift(...list);
      }
      const id = 'LP' + ++d.seq;
      list.forEach((t, i) => {
        t.link22 = {
          id,
          n: i + 1,
          total: list.length,
          next: list[i + 1]?.id,
          real,
          seconds: quick ? 7 : real ? 6 : 12,
        };
      });
      enqueue(list[0], now, dispatch.queue);
      return log(
        real ? 'Giao quy trình vận hành' : 'Khởi chạy chuỗi mô phỏng',
        p.id,
        list[0].id,
        list.map((t) => t.id).join(' → '),
      );
    }
    const t = task,
      c = t?.link22,
      r = t?.run;
    input(c && active(t), 'Lượt này đã kết thúc.');
    const can = lead || t.owner === u.id;
    if (b.action === 'detach22') {
      guard(lead);
      const why = clean(b.note, 1200);
      for (const v of d.tasks.filter((x) => x.link22?.id === c.id && active(x))) {
        for (const m of d.office23?.[v.pid]?.milestones || []) if (m.tid === v.id) m.auto24 = false;
        delete v.run;
        delete v.link22;
        v.state = 'todo';
        log('Dừng chuỗi · Trả về thủ công', v.pid, v.id, why);
      }
      return { ref: t.id, label: 'Đã trả về hàng đợi' };
    }
    if (b.action === 'assign22') {
      guard(lead);
      const target = state.staff.find((a) => a.id === b.owner && !a.locked);
      input(target && t.state !== 'review');
      t.owner = target.id;
      for (const m of d.office23?.[t.pid]?.milestones || [])
        if (m.auto24 && m.tid === t.id && !m.closed) m.owner = t.owner;
      if (r) {
        const pending = r.inbox && !r.received ? r.inbox : null;
        enqueue(t, now, dispatch.queue);
        if (pending) t.run.inbox = pending;
      }
      return log('Phân công lại · Chạy lại bước', t.pid, t.id, target.name + ' · ' + clean(b.note, 1200));
    }
    input(c.real && r);
    guard(can);
    const note = clean(b.note, 1200);
    if (b.action === 'approve22' || b.action === 'redo22') {
      guard(lead);
      input(t.state === 'review' && !c.next);
      input(!state.projects.some((p) => p.id === t.pid && p.state === 'cancel'), 'Phiếu đã hủy.');
      if (b.action === 'redo22') {
        enqueue(t, now, dispatch.queue);
        notify(d, t, now, 'Yêu cầu làm lại · ' + note);
      } else finish(d, t, now, dispatch.queue, event, u.name);
      return log(b.action === 'redo22' ? 'Yêu cầu làm lại' : 'Nghiệm thu cuối', t.pid, t.id, note);
    }
    input(
      t.state === 'doing' && r.ready && !r.hold && !r.paused,
      'Chờ nhân viên tới nơi, hoàn tất hoạt họa và gỡ tạm dừng.',
    );
    if (b.action === 'update22') {
      input(['0', '25', '50', '75', '90', 'blocked', 'resume'].includes(b.level));
      if (b.level === 'blocked') {
        r.issue = note;
        notify(d, t, now, 'Vướng mắc · ' + note);
      } else if (b.level === 'resume') {
        input(r.issue);
        delete r.issue;
      } else {
        input(!r.issue, 'Hãy gỡ vướng trước.');
        r.actual = +b.level;
      }
      return log(
        r.issue ? 'Báo vướng mắc' : b.level === 'resume' ? 'Gỡ vướng' : 'Cập nhật ' + r.actual + '%',
        t.pid,
        t.id,
        note,
      );
    }
    input(
      b.action === 'sign22' && b.check0 === 'on' && b.check1 === 'on' && !r.issue,
      'Cần hoàn tất kiểm tra và gỡ vướng trước khi bàn giao.',
    );
    t.result = note;
    r.signed = { by: u.id, name: u.name, at: now, checks: jobs[t.dept].slice(1) };
    if (!c.next) {
      t.state = 'review';
      r.finished = now;
      notify(d, t, now, 'Đã gửi kết quả, chờ quản lý nghiệm thu.');
      return log('Gửi nghiệm thu cuối', t.pid, t.id, note);
    }
    const next = finish(d, t, now, dispatch.queue, event, u.name);
    return { label: 'Đã chuyển việc', ref: next.id };
  }
  return { routes, jobs, apply, active, finish, notify };
})();
if (typeof module !== 'undefined') module.exports = Flow22;
