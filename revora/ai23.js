// Giao diện chỉ đọc dữ liệu REVORA Work. Thao tác ghi dùng biểu mẫu có phân quyền của Work20.
function createCenter23({
  data,
  me23,
  go,
  icon,
  esc,
  name,
  unit,
  short,
  today,
  form,
  field,
  select,
  memo,
  modal,
  text,
  edit,
  taskDetail,
  action22,
  liveBar,
  el,
  dlg,
  portalScope,
  active,
  avatar,
  blank,
  space,
}) {
  const I = Intelligence23;
  let request = '',
    typed = '',
    filter = '',
    chosen = '',
    limit = 8,
    scope = 'all';
  const reset = () => {
    request = typed = filter = chosen = '';
    limit = 8;
    scope = 'all';
  };
  const model = () => I.analyze(data(), me23().id, today());
  const samples = ['Việc nào quá hạn?', 'Ai đang rảnh?', 'Chờ duyệt', 'Việc của tôi'];
  const hero = () => `<section class="aiHero">
 <div class="aiBlueprint" aria-hidden="true"><svg viewBox="0 0 340 160" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
 <defs><g id="rWheel"><circle r="36" stroke-width="7" opacity=".55"/><circle r="31"/><circle r="19" stroke-dasharray="2 4" stroke-width="3"/><circle r="13"/><circle r="6"/><path d="M0-30 4-13M22-21 13-4M30 0 13 5M20 22 4 13M0 30-4 13M-22 21-13 5M-30 0-13-4M-20-22-5-13"/></g></defs>
 <g opacity=".32" stroke-dasharray="3 5"><path d="M5 107H336M65 4V156M265 4V156M9 43H328M20 147H316"/><circle cx="65" cy="107" r="45"/><circle cx="265" cy="107" r="45"/></g>
 <use href="#rWheel" x="65" y="107"/><use href="#rWheel" x="265" y="107"/>
 <path d="m65 107 73-25 25 18-96 12zM110 64 60 51 23 24l68 13 23 15 27-2 20-13q25-7 39 12l20 5-7-17 29 9 23 19-23 6-20 17-19 40-67-2-26-28 23-21z" fill="#244275"/>
 <path d="M26 26 84 46l44 22 48 9 29-24M54 47 99 53M121 65l40-20 26-4M141 75l-8 25 19 19 47 2M218 55l38 10-46 13-18 24-22-4 21-24zM228 49l-17-26 18 8 20 21M220 52l45 55m-39-58 44 56M235 87q26-31 59-5M185 37l12-9h20M201 30l9 15M89 103l46 6 35 17h-48z"/>
 <path d="m142 62 24-14 20 4-20 8zM213 83l-20 25-23 4 19-6zM72 49l-4-5 29 7" fill="currentColor"/><circle cx="151" cy="93" r="13"/><circle cx="151" cy="93" r="8"/>
 <g opacity=".6"><path d="M6 71h27M6 80h16M300 50h30M309 58h21M123 13h61M155 8v10M12 134h20m-10-10v20"/></g></svg></div>
 <div class="aiIntro"><div class="aiKicker">${icon('Sparkles')} REVORA AI <span>Phân tích tại máy</span></div>
 <form data-ai-question><input aria-label="Hỏi về công việc" maxlength="160" autocomplete="off" value="${esc(typed)}" placeholder="${data().lead ? 'Tìm việc, hỏi về ca hoặc nhập “Tạo việc …”' : 'Tìm theo mã việc, tên xe hoặc hỏi về ca'}" ><button type="submit" aria-label="Gửi yêu cầu">${icon('ArrowRight')}</button></form>
 <div class="aiPrompts">${samples.map((v) => go('ask23', v, '', v)).join('')}</div></div></section>`;
  const status = (x) =>
    x.waiting
      ? 'Chờ bước trước'
      : x.blocked
        ? 'Đang vướng'
        : x.review
          ? 'Chờ duyệt'
          : x.ready
            ? 'Chờ ghi kết quả'
            : x.t.state === 'doing'
              ? 'Đang làm'
              : 'Chưa làm';
  const hint = (x) =>
    x.late
      ? 'Trễ ' + -x.delta + ' ngày'
      : x.delta === 0
        ? 'Hôm nay'
        : x.delta === 1
          ? 'Ngày mai'
          : short(x.t.due);
  const hintClass = (x) =>
    x.late || x.blocked
      ? 'red'
      : x.review || x.delta === 0
        ? 'amber'
        : x.t.state === 'doing'
          ? 'blue'
          : 'slate';
  function rowsFor(m) {
    const rows = m.rows.filter(
      (x) =>
        scope === 'all' ||
        (scope === 'real'
          ? x.t.link22?.real
          : scope === 'sim'
            ? x.t.link22 && !x.t.link22.real
            : !x.t.link22),
    );
    const result = I.query({ ...m, rows }, request);
    const group = [
      ['', 'Đang mở', 'ClipboardList', 'ink'],
      ['late', 'Quá hạn', 'Clock', 'red'],
      ['blocked', 'Vướng mắc', 'TriangleAlert', 'amber'],
      ['review', 'Chờ duyệt', 'ClipboardCheck', 'green'],
    ];
    const items = result.items.filter((x) => !filter || x[filter]);
    return { ...result, group, rows, items };
  }
  function line(x, selected) {
    const { t, p, a } = x;
    return go(
      'select23',
      `<i class="aiStripe ${hintClass(x)}"></i><span class="aiBody"><small>${esc(t.id)}　·　${esc(departments[t.dept].short)}${t.priority === 'high' ? '<em>Ưu tiên cao</em>' : ''}</small><b>${esc(t.name)}</b><small>${esc(p.name)} · ${esc(a?.name || 'Chưa giao')}</small>${t.run && t.state === 'doing' ? liveBar(t) : ''}</span><span class="aiEnd"><strong class="${hintClass(x)}">${hint(x)}</strong><small>${status(x)}</small></span>${icon('ChevronRight')}`,
      '',
      t.id,
      'aiLine' + (selected ? ' selected23' : ''),
    );
  }
  function personTile(a, action = 'user') {
    return go(
      action,
      `${avatar(a)}<span><b>${esc(a.name)}</b><small>${esc(unit(a.dept))} · ${a.count} việc · ${a.active} đang làm</small></span><strong>${a.hours} giờ</strong>`,
      '',
      a.id,
      'aiWorker',
    );
  }
  function detail(m, x) {
    const d = data(),
      { t, p, a } = x,
      r = t.run;
    const substitute = m.suggest(t.dept, t.owner, t.hours)[0];
    const can = d.lead || x.mine;
    const canChange = d.lead && !x.review && !x.waiting && !r?.issue && !r?.ready && !r?.actual;
    const button = x.review
      ? 'Xem kết quả'
      : x.waiting
        ? 'Xem quy trình'
        : r?.issue
          ? 'Xem vướng mắc'
          : x.ready
            ? 'Ghi kết quả'
            : 'Mở công việc';
    const live = Dispatch21.active(t) && r.start;
    return `<section class="aiSide">
  <div class="aiLabel">${icon('Sparkles')} Đề xuất xử lý</div>
  <div class="aiRule"><b>${esc(t.name)}</b><p>${esc(x.why)}</p></div>
  <p>${esc(x.recommended)}</p>
  <div class="aiMainActions">${go('t', can ? button : 'Chi tiết việc', 'ArrowUpRight', t.id, 'wprimary')}${live ? go('watch21', 'Theo dõi 3D', 'Eye', t.id) : go('room', 'Đến phòng', 'MapPin', t.dept)}</div>
  <div class="aiFacts"><small>Dự án</small>${go('p', esc(p.id + ' · ' + p.name), '', p.id, 'wlink')}
  <small>Phụ trách</small>${a ? go('user', esc(a.name), '', a.id, 'wlink') : 'Chưa giao'}
  <small>Kế hoạch</small><span>${t.hours} giờ · ${short(t.due)}</span>${t.link22 ? `<small>Quy trình</small><span>${t.link22.real ? 'Vận hành' : 'Mô phỏng'} · ${t.link22.n}/${t.link22.total}</span>` : ''}</div>
  ${canChange && substitute ? `<div class="aiReplacement"><b>Người có thể hỗ trợ</b>${personTile(substitute)}<p>Cùng phòng, ${substitute.active} việc đang làm. Tổng kế hoạch nếu nhận thêm là ${substitute.after} giờ.</p>${go('replace23', 'Xem phương án đổi người', 'UsersRound', t.id)}</div>` : ''}
  <details><summary>Cách xếp ưu tiên</summary><p>Ưu tiên việc vướng, quá hạn, sắp đến hạn, cần duyệt hoặc có nhiều bước phụ thuộc. Bước chưa đến lượt được xếp cuối. Gợi ý nhân sự dựa trên phòng, lịch nghỉ và giờ kế hoạch.</p></details>
  </section>`;
  }
  function results() {
    const m = model(),
      { items, group, rows, free, people, dep } = rowsFor(m);
    const focused = items.find((x) => x.t.id === chosen) || items[0];
    const chips = group
      .map(([key, label, ic, color]) =>
        go(
          'filter23',
          `<i>${icon(ic)}</i><span>${label}</span><strong>${rows.filter((x) => !key || x[key]).length}</strong>`,
          '',
          key,
          'aiMetric ' + color + (key === filter && !request ? ' picked23' : ''),
        ),
      )
      .join('');
    const options = [
      ['all', 'Tất cả nguồn'],
      ['real', 'Chuỗi vận hành'],
      ['sim', 'Chuỗi mô phỏng'],
      ['single', 'Việc độc lập'],
    ];
    const head = `<div class="aiMetrics">${chips}</div><div class="aiToolbar"><div><h2>${free ? 'Phân bổ nhân sự' : 'Thứ tự xử lý'} <small>${free ? people.length : items.length}</small></h2></div>${!free ? `<select aria-label="Nguồn công việc" data-ai-scope>${options.map(([n, v]) => `<option value="${n}" ${scope === n ? 'selected' : ''}>${v}</option>`).join('')}</select>` : ''}</div>`;
    const answer = free
      ? people.length
        ? people.filter((a) => !a.active).length +
          ' / ' +
          people.length +
          ' nhân viên chưa có việc đang làm. ' +
          (people[0].active ? 'Tất cả đều có việc đang làm.' : 'Có thể hỏi ' + people[0].name + ' trước.')
        : 'Không có nhân viên phù hợp.'
      : items.length + ' việc phù hợp' + (items.length > 1 ? ' · Xem ' + items[0].t.id + ' trước' : '');
    const reply =
      request || filter || scope !== 'all'
        ? `<div class="aiReply" role="status"><span>${esc(request || group.find((g) => g[0] === filter)?.[1] || '')} · ${esc(answer)}</span>${go('clear23', 'Đặt lại', 'RotateCcw')}</div>`
        : '';
    if (free)
      return (
        head +
        reply +
        `<div class="aiSide"><b>${dep < 0 ? 'Nhân viên đang trong ca' : esc(unit(dep))}</b><p>Ưu tiên người có ít việc đang làm, ít giờ đến hạn rồi đến tổng giờ kế hoạch trên mọi nguồn. Hãy xác nhận lịch thực tế trước khi giao việc.</p>${people.map((a) => personTile(a)).join('') || blank('Chưa có tài khoản nhân viên trong ca phù hợp.')}${go('page', 'Xem khối lượng việc', 'ChartColumn', 'load')}</div>`
      );
    if (!focused)
      return (
        head +
        reply +
        `<section class="aiSide">${blank(request || filter || scope !== 'all' ? 'Không có việc phù hợp. Thử mã CV, tên xe, phòng hoặc “Chờ duyệt”.' : 'Chưa có công việc đang mở.')}${space(go('clear23', 'Xem tất cả', 'RotateCcw'), data().lead ? go('draft23', 'Soạn việc', 'Pencil') : '', go('page', 'Dự án', 'Folder', 'projects'))}</section>`
      );
    return (
      head +
      reply +
      `<div class="aiColumns"><div class="aiList">${items
        .slice(0, limit)
        .map((x) => line(x, x === focused))
        .join(
          '',
        )}${items.length > limit ? go('more23', 'Xem thêm ' + Math.min(items.length - limit, 8) + ' việc', 'ChevronDown', '', 'aiMore') : ''}</div>${detail(m, focused)}</div>`
    );
  }
  function content() {
    return `<div class="aiCenter">${hero()}<div id="aiResult">${results()}</div></div>`;
  }
  function draw() {
    const node = el('#aiResult');
    if (node) node.innerHTML = results();
  }
  function ask(v) {
    typed = request = v.trim();
    filter = chosen = '';
    limit = 8;
    const input = el('[data-ai-question] input');
    if (input) input.value = typed;
    if (data().lead && /^(tao viec|giao viec|soan viec)\b/.test(I.fold(request))) {
      const title = request.replace(/^\s*\S+\s+\S+\s*[:\-]?\s*/, '');
      request = typed = '';
      if (input) input.value = '';
      draw();
      return title.trim() ? prepare(title.trim().slice(0, 120)) : draft();
    }
    draw();
  }
  function draft(title = '') {
    if (!data().lead) return;
    modal(
      'Soạn việc với AI',
      form(
        'prepare23',
        field(
          'title',
          'Mô tả ngắn công việc',
          title.slice(0, 120),
          'text',
          'required placeholder="Kiểm kê phụ tùng DA10 gấp ngày mai 2 giờ"',
        ) + text('Có thể thêm mã DA hoặc RV, “gấp”, “ngày mai” và số giờ. Bạn sẽ xem lại trước khi lưu.'),
        'Phân tích yêu cầu',
      ),
    );
  }
  function prepare(raw) {
    const d = data();
    if (!d.lead) return;
    if (!raw.trim()) return draft();
    const result = I.draft(model(), d, raw),
      { project, owner, dept, available } = result;
    if (!available.length)
      return modal(
        'Chọn dự án',
        text('Chưa có dự án nhận thêm việc. Tạo dự án mới hoặc xử lý quy trình đang mở trước.') +
          go('newp', 'Tạo dự án', 'Plus'),
      );
    if (result.missing)
      return modal(
        'Kiểm tra mã dự án',
        text('Dự án chưa tồn tại, đã hủy hoặc đang chạy chuỗi. Kiểm tra mã trước khi soạn lại.') +
          go('retry23', 'Sửa yêu cầu', 'Pencil', raw),
      );
    const possible = model().rows.find(
      (x) =>
        I.fold(x.t.name).length > 4 &&
        I.fold(raw).includes(I.fold(x.t.name)) &&
        (!project || x.p.id === project.id),
    );
    const formData =
      `<div class="cfg21">${possible ? '<b class="wred">Có thể trùng ' + esc(possible.t.id + ' · ' + possible.t.name) + '</b>' : ''}<b>${result.match ? 'Gợi ý · ' + esc(unit(dept)) : 'Hãy kiểm tra phòng phụ trách'}</b>${text(result.match ? 'Đối chiếu nội dung với chuyên môn và ví dụ công việc đã đóng.' : 'Chưa đủ thông tin để nhận diện chuyên môn chính xác.')}${text(owner ? owner.name + ' · ' + owner.hours + ' giờ kế hoạch đang mở, ' + owner.active + ' việc đang làm.' : 'Chọn tài khoản phụ trách. Chưa có gợi ý nhân viên cùng phòng trong ca.')}${text('Hạn mặc định là hôm nay. Kiểm tra lại hạn, số giờ và người nhận trước khi giao.')}</div>` +
      select(
        'pid',
        'Dự án',
        [['', 'Chọn dự án'], ...available.map((p) => [p.id, p.id + ' · ' + p.name])],
        project?.id || '',
      ) +
      field(
        'name',
        'Tên công việc',
        raw
          .replace(/\b(?:DA|RV)\d+\b/gi, '')
          .replace(/(?:ngày mai|hôm nay|gấp|\d+\s*(?:giờ|tiếng))(?=\s|$)/gi, '')
          .trim() || raw,
      ) +
      select(
        'dept',
        'Phòng phụ trách',
        [['', 'Chọn phòng'], ...departments.map((a) => [a.id, a.name])],
        dept ?? '',
      ) +
      select(
        'owner',
        'Người thực hiện',
        [
          ['', 'Chọn tài khoản'],
          ...d.staff.filter((a) => !a.locked).map((a) => [a.id, a.name + ' (@' + a.username + ')']),
        ],
        owner?.id || '',
      ) +
      select(
        'priority',
        'Ưu tiên',
        [
          ['normal', 'Thường'],
          ['high', 'Cao'],
          ['low', 'Thấp'],
        ],
        result.priority,
      ) +
      field('hours', 'Giờ kế hoạch', result.hours, 'number', 'min="1" max="1000" required') +
      field('due', 'Hạn chót', result.due, 'date') +
      memo('desc', 'Yêu cầu ban đầu', raw) +
      select(
        'mode',
        'Cách thực hiện',
        [
          ['manual', 'Cập nhật thủ công'],
          ['auto', 'Mô phỏng 3D · 30 giây, chờ duyệt'],
        ],
        'manual',
      );
    modal('Xem lại trước khi giao', form('task', formData, 'Lưu và giao việc', '', 'data-ai-draft'));
    dlg.querySelector('[name="pid"]').required = true;
  }
  function brief() {
    const m = model(),
      r = m.rows,
      by = (k) => r.filter((x) => x[k]).length;
    const notes = [
      'REVORA MOTO · ' + short(m.today) + ' · Tất cả nguồn',
      r.length +
        ' việc đang mở · ' +
        by('late') +
        ' quá hạn · ' +
        by('blocked') +
        ' vướng mắc · ' +
        by('review') +
        ' chờ duyệt',
      '',
      ...r.map(({ t, p, a, why, recommended }) =>
        [
          t.id +
            ' / ' +
            p.id +
            ' · ' +
            t.name +
            ' · ' +
            (t.link22 ? (t.link22.real ? 'Vận hành' : 'Mô phỏng') : 'Độc lập'),
          (a?.name || 'Chưa giao') + ' · ' + unit(t.dept) + ' · Hạn ' + short(t.due),
          why + ' · ' + recommended,
          '',
        ].join('\n'),
      ),
    ].join('\n');
    modal(
      'Tóm tắt ca',
      `<textarea class="aiBrief" readonly aria-label="Tóm tắt ca" rows="13">${esc(notes)}</textarea>` +
        space(
          go('save23', 'Tải bản tóm tắt', 'Download', '', 'wprimary'),
          go('page', 'Bàn giao ca', 'Workflow', 'shift22'),
        ),
    );
  }
  function click(a, v) {
    if (a === 'ask23') return ask(v);
    if (a === 'draft23') return draft();
    if (a === 'retry23') return draft(v);
    if (a === 'brief23') return brief();
    if (a === 'save23') {
      const node = document.createElement('a');
      node.href = URL.createObjectURL(
        new Blob(['\ufeff' + dlg.querySelector('.aiBrief').value], { type: 'text/plain;charset=utf-8' }),
      );
      node.download = 'Ca-REVORA-' + today() + '.txt';
      node.click();
      setTimeout(() => URL.revokeObjectURL(node.href), 5000);
      return;
    }
    if (a === 'replace23' && data().lead) {
      const m = model(),
        x = m.rows.find((y) => y.t.id === v);
      if (!x) return;
      const other = m.suggest(x.t.dept, x.t.owner, x.t.hours)[0];
      if (!other) return taskDetail(x.t);
      if (x.t.link22) return action22('assign22', x.t, other.id);
      return edit('task', {
        ...x.t,
        owner: other.id,
        run: x.t.run ? { ...x.t.run, choice: -1 } : undefined,
      });
    }
    if (a === 'clear23') {
      reset();
      el('[data-ai-question] input').value = '';
    }
    if (a === 'filter23') {
      filter = v;
      typed = request = chosen = '';
      limit = 8;
      el('[data-ai-question] input').value = '';
    }
    if (a === 'more23') limit += 8;
    if (a === 'select23') chosen = v;
    draw();
    if (a === 'select23' && window.innerWidth <= 1050) el('.aiSide')?.scrollIntoView({ block: 'nearest' });
  }
  portalScope.addEventListener('submit', (e) => {
    if (!active() || !e.target.matches('[data-ai-question]')) return;
    e.preventDefault();
    ask(e.target.querySelector('input').value);
  });
  portalScope.addEventListener('input', (e) => {
    if (!active()) return;
    if (e.target.closest('[data-ai-question]')) typed = e.target.value;
    if (e.target.matches('form[data-ai-draft] [name="dept"]')) {
      const pick = e.target.form.querySelector('[name="owner"]');
      const agent = e.target.value !== '' && model().suggest(+e.target.value)[0];
      pick.value = agent?.id || '';
      const note = e.target.form.querySelector('.cfg21');
      note.textContent = agent
        ? 'Đã đổi phòng. Đề xuất ' + agent.name + ' · ' + agent.hours + ' giờ kế hoạch đang mở.'
        : 'Đã đổi phòng. Chọn tài khoản phụ trách phù hợp.';
    }
    if (e.target.matches('[data-ai-scope]')) {
      scope = e.target.value;
      limit = 8;
      chosen = '';
      draw();
    }
  });
  return { reset, content, click, prepare, ask };
}
