'use strict';
const demo = window.REVORA_PREVIEW;
const portalScope = Center?.scope || document;
const routeURL = (url) => (Center ? Center.url(url) : demo ? demo.url(url) : url);
const el = (q) => portalScope.querySelector(q);
const root = el('#app'),
  dlg = el('#editor');
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const glyph = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;
const button = (act, label, icon = '', cl = '', id = '') =>
  `<button type="button" class="${cl}" data-act="${act}" data-id="${esc(id)}" title="${esc(label)}">${icon ? glyph(icon) : ''}<span>${esc(label)}</span></button>`;
const link = (url, label, icon, cl = '') =>
  `<a href="${routeURL(url)}" class="${cl}">${glyph(icon)}${esc(label)}</a>`;
const portalField = (name, label, val = '', type = 'text', max = 60, extra = '') =>
  `<label>${esc(label)}<input required name="${name}" type="${type}" maxlength="${max}" value="${esc(val)}" ${extra}></label>`;
const pass = (title = 'Mật khẩu mới', current = false) =>
  portalField(
    current ? 'current' : 'password',
    title,
    '',
    'password',
    128,
    current ? 'autocomplete="current-password"' : 'minlength="10" autocomplete="new-password"',
  );
const userField = (v = '') =>
  portalField(
    'username',
    'Tên đăng nhập',
    v,
    'text',
    32,
    'minlength="3" pattern="[a-zA-Z0-9][a-zA-Z0-9._\\-]*" autocomplete="username" autocapitalize="none"',
  );
const confirmPwd = () =>
  portalField(
    'confirm',
    'Nhập lại mật khẩu',
    '',
    'password',
    128,
    'minlength="10" autocomplete="new-password"',
  );
const option = (id, label, selected) =>
  `<option value="${esc(id)}" ${String(id) === String(selected) ? 'selected' : ''}>${esc(label)}</option>`;
const send = (t) =>
  `<div class="error" role="alert"></div><button class="main" type="submit">${esc(t)}${glyph('ArrowRight')}</button>`;
const logo = `<div class="logo"><b><svg viewBox="0 0 44 44" fill="white"><path d="M12 11H30Q39 11 34 20L29 26H24L30 34H22L14 21H25L28 17H9ZM11 21H16L10 34H4Z"/></svg></b><div>REVORA <em>MOTO</em><small>GARA THÔNG MINH 3D</small></div></div>`;
const date = (t) =>
  t ? new Date(t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : 'Chưa đăng nhập';
const portalMark = (t, color = 'green') => `<span class="pill ${color}">${esc(t)}</span>`;
const avatar = (u) =>
  `<b class="avatar">${esc(
    u.name
      .split(/\s+/)
      .slice(-2)
      .map((a) => a[0])
      .join('')
      .toUpperCase(),
  )}</b>`;
const empty = (t) => `<div class="empty">${glyph('ClipboardCheck')}<p>${esc(t)}</p></div>`;
let me,
  data,
  tab = '',
  dept,
  timer;
async function api(name, payload) {
  if (demo) return demo.api(name, payload);
  const response = await fetch('/api/' + name, {
    method: payload ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-Revora-Session': me?.tag || (Center ? Access.tag : ''),
    },
    body: payload ? JSON.stringify(payload) : undefined,
    cache: 'no-store',
  });
  const body = await response.json();
  if (!response.ok) {
    if (response.status === 401 && me?.user) location.replace('/');
    throw Error(body.error || 'Không thể xử lý yêu cầu.');
  }
  return body;
}
function flash(t) {
  clearTimeout(timer);
  el('#notice').textContent = t;
  el('#notice').hidden = false;
  timer = setTimeout(() => (el('#notice').hidden = true), 4200);
}
function warn(e) {
  return e instanceof TypeError ? 'Không kết nối được máy chủ. Kiểm tra Terminal và thử lại.' : e.message;
}
function login() {
  const init = me.bootstrap;
  root.innerHTML = `<div class="entrance"><section class="intro">${logo}
 <div class="pitch"><div class="over"><i></i> TRUNG TÂM VẬN HÀNH</div>
 <h1>Một gara.<br><em>12 phòng ban.</em></h1>
 <p>Theo dõi từng chiếc xe từ lúc tiếp nhận đến khi bàn giao.</p></div>
 <svg class="art" viewBox="0 0 640 300" fill="none" stroke-linejoin="round" aria-hidden="true">
 <defs><linearGradient id="paint" x2=".95" y2=".55"><stop stop-color="#426bff"/><stop offset="1" stop-color="#27dcf1"/></linearGradient><g id="wheel"><circle r="70" stroke="#060f22" stroke-width="26"/><circle r="60" stroke="#4ca4ff" stroke-width="4"/><circle r="51" stroke="#192e50" stroke-width="9"/><path d="M-55 0H55M-28 -48L28 48M-28 48L28 -48" stroke="#30619d" stroke-width="9"/><circle r="28" stroke="#aec9e6" stroke-dasharray="6 3" stroke-width="7"/><circle r="10" fill="#adc8e7"/></g></defs>
 <path d="M6 268H617M56 283H410M110 293H452" stroke="#4070ac" stroke-width="2"/>
 <use href="#wheel" x="152" y="184"/><use href="#wheel" x="489" y="184"/>
 <path d="M152 184L265 119L357 201Z" fill="#101f39" stroke="#729ac1" stroke-width="9"/>
 <path d="M487 183L416 53" stroke="#f9b543" stroke-width="13"/>
 <path d="M467 131L426 58M412 50L393 23H368" stroke="#a2c6e7" stroke-width="7"/>
 <path d="M84 48L208 69L261 88L310 42L391 57L416 88L325 170L288 138L213 110Z" fill="#081832" stroke="#496899" stroke-width="5"/>
 <path d="M54 35L179 52L240 87L183 83L105 64Z" fill="url(#paint)"/>
 <path d="M240 87L277 50Q313 19 358 40L391 70L321 117Z" fill="url(#paint)"/>
 <path d="M267 106L332 133L343 208H268L235 146Z" fill="#07142c" stroke="#5383bb" stroke-width="5"/>
 <circle cx="293" cy="160" r="26" stroke="#b6d0de" stroke-width="6"/><circle cx="293" cy="160" r="15" fill="#376096"/>
 <path d="M400 6L460 35L484 62L381 76Z" fill="#95dffd" fill-opacity=".42"/>
 <path d="M389 62L456 35L515 88L449 94L405 142L391 198L357 230L233 221L267 200L331 197L358 147L317 116Z" fill="url(#paint)"/>
 <path d="M459 66L503 85L471 84Z" fill="white"/>
 <path d="M348 121L438 96L382 135L401 113Z" fill="#061a3a"/>
 <path d="M272 202L186 172L169 185L248 215Z" fill="#93acc6" stroke="#162e54" stroke-width="6"/>
 <path d="M123 64L175 77" stroke="#ff606b" stroke-width="6"/>
 </svg>
 <div class="foot">ĐẠI HỌC ĐẠI NAM <span>•</span> CNTT 18-07</div></section>
 <section class="auth"><form data-form="${init ? 'setup' : 'login'}">
 <div class="over">${glyph('ShieldCheck')} REVORA MOTO / V26</div>
 <h2>${init ? 'Tạo quản trị viên' : 'Đăng nhập'}</h2>
 <p>${init ? 'Thiết lập tài khoản đầu tiên để quản lý nhân sự và phân quyền phòng ban.' : 'Dùng tài khoản được cấp để vào khu vực làm việc.'}</p>
 ${me.maintenance ? portalMark('Đang bảo trì · Chỉ quản trị viên được đăng nhập', 'orange') : ''}
 ${init ? portalField('name', 'Họ và tên') : ''}${userField(init ? 'admin' : '')}
 ${init ? pass('Mật khẩu · tối thiểu 10 ký tự') + confirmPwd() : pass('Mật khẩu', true)}
 ${init ? '<label class="check"><input type="checkbox" name="sample" value="yes" checked> Khởi tạo dữ liệu kinh doanh mẫu để trình diễn</label>' : ''}
 ${send(init ? 'Khởi tạo hệ thống' : 'Đăng nhập')}
 ${init ? '' : '<button type="button" id="newCustomer" class="demo-link">Đăng ký tài khoản chủ xe</button>'}
 <small>${init ? 'Hãy lưu mật khẩu ở nơi an toàn.' : 'Quên mật khẩu? Liên hệ quản trị viên để được cấp lại.'}</small></form></section></div>`;
}
document.addEventListener('click', (e) => {
  if (e.target.id === 'newCustomer') {
    e.target.closest('.auth').innerHTML =
      '<form data-form="register"><div class="over">REVORA CUSTOMER</div><h2>Tạo tài khoản chủ xe</h2>' +
      portalField('name', 'Họ tên') +
      userField() +
      pass('Mật khẩu từ 10 ký tự') +
      confirmPwd() +
      send('Đăng ký') +
      '<a href="/login">Quay lại đăng nhập</a></form>';
  }
});
function portalShell(title, sub, content, tools = '') {
  const u = me.user,
    adm = u.role === 'admin';
  const small = u.mustChange;
  root.innerHTML = `<div class="shell">
    <button type="button" id="menu" aria-label="Mở danh mục">${glyph('Menu')}</button>
    <aside><div class="logo"><b>${glyph('Bike')}</b><div>REVORA<br>MOTO</div></div>
    ${small ? '' : Business.nav()}
    <div class="account">${avatar(u)}<a href="${routeURL('/account')}"><strong>${esc(u.username)}</strong><small>${me.roles[u.role]}</small></a>${button(demo ? 'switch' : 'logout', demo ? 'Đổi vai trò' : 'Đăng xuất', demo ? 'UsersRound' : 'Power', 'ico')}</div>
    </aside><section class="page">
    <div class="top"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div class="actions">${tools}</div></div>
    ${me.maintenance ? portalMark('Đang bảo trì', 'orange') : ''}
    ${content}
    <div class="footnote">REVORA MOTO · CNTT 18-07 ${demo ? '· Bản demo trên trình duyệt' : Business.sample() ? '· Có dữ liệu minh họa' : ''}</div>
    </section></div>`;
  Business.connect();
  if (demo) demo.decorate();
  document.title = title + ' · REVORA MOTO';
}
function accounts() {
  const list = data.users;
  const stats = [
    ['Tổng tài khoản', list.length, 'UsersRound'],
    ['Quản trị viên', list.filter((u) => u.role === 'admin').length, 'ShieldCheck'],
    ['Chờ đổi mật khẩu', list.filter((u) => u.mustChange && !u.locked).length, 'Clock'],
    ['Đang khóa', list.filter((u) => u.locked).length, 'Power'],
  ];
  portalShell(
    'Tài khoản',
    'Cấp quyền truy cập và phân công phòng ban.',
    `
 <div class="metrics">${stats.map(([title, n, ic]) => `<article>${glyph(ic)}<div><small>${title}</small><b>${n}</b></div></article>`).join('')}</div>
 <article><div class="bar"><div class="find">${glyph('Search')}<input id="query" aria-label="Tìm tài khoản" placeholder="Tìm tên, tài khoản hoặc phòng…"></div>
 <select aria-label="Lọc vai trò" id="filter">${
   option('', 'Tất cả vai trò') +
   Object.entries(me.roles)
     .map(([k, t]) => option(k, t))
     .join('')
 }</select></div>
 <div class="scroll"><table><thead><tr><th>Người dùng</th><th>Vai trò</th><th>Phòng ban</th><th>Trạng thái</th><th>Quản lý</th></tr></thead><tbody></tbody></table></div>
 <footer>Nhân vật trong gara 3D là nhân sự mô phỏng. Tài khoản đăng nhập được cấp tại đây.</footer></article>`,
    button('refresh', 'Tải lại', 'RefreshCw', 'ico') +
      button('create', 'Thêm tài khoản', 'UserPlus', 'main'),
  );
  function filter() {
    const users = list.filter(
      (u) =>
        (!el('#filter').value || u.role === el('#filter').value) &&
        [u.name, u.username, data.departments[u.dept]?.name]
          .join(' ')
          .toLowerCase()
          .includes(el('#query').value.trim().toLowerCase()),
    );
    el('tbody').innerHTML =
      users
        .map(
          (
            u,
          ) => `<tr><td><div class="identity">${avatar(u)}<div><strong>${esc(u.name)}</strong><small>@${esc(u.username)}</small></div></div></td>
 <td>${me.roles[u.role]}</td><td>${data.departments[u.dept]?.name || 'Toàn gara'}</td><td>${u.locked ? portalMark('Đã khóa', 'red') : u.mustChange ? portalMark('Chờ đổi mật khẩu', 'orange') : portalMark('Hoạt động')}</td>
 <td>${u.id === me.user.id ? link('/account', 'Hồ sơ', 'UserRound', 'text') : button('edit', 'Quản lý', 'Pencil', '', u.id)}</td></tr>`,
        )
        .join('') || '<tr><td colspan="5">Không có tài khoản phù hợp.</td></tr>';
  }
  el('#query').oninput = el('#filter').onchange = filter;
  filter();
}
function editor(title, body) {
  dlg.innerHTML = `<div class="top"><h2>${esc(title)}</h2>${button('close', 'Đóng', 'X', 'ico')}</div>${body}`;
  if (demo) demo.dialog(dlg);
  if (!dlg.open) dlg.showModal();
}
function edit(u) {
  const action = u ? 'edit' : 'create';
  editor(
    u ? 'Quản lý @' + u.username : 'Thêm tài khoản',
    `<form data-form="${action}" data-id="${u?.id || ''}">
 ${portalField('name', 'Họ và tên', u?.name)}${u ? '' : demo ? userField() : userField() + pass('Mật khẩu tạm · tối thiểu 10 ký tự')}
 <label>Vai trò<select name="role">${Object.entries(me.roles)
   .map(([k, t]) => option(k, t, u?.role || 'staff'))
   .join('')}</select></label>
 <label id="assign">Phòng ban<select name="dept" required>${option('', 'Chọn phòng ban') + data.departments.map((d) => option(d.id, d.name, u?.dept)).join('')}</select></label>
 <small>${u ? 'Lưu thay đổi sẽ kết thúc các phiên đăng nhập của tài khoản này.' : 'Người dùng phải đổi mật khẩu tạm khi đăng nhập lần đầu.'}</small>
 ${send(u ? 'Lưu thay đổi' : 'Tạo tài khoản')}</form>
 ${u ? `<hr><small>Đăng nhập gần nhất · ${date(u.lastLogin)}</small><div class="actions">${button('reset', 'Cấp lại mật khẩu', 'RotateCcw', '', u.id) + button('revoke', 'Thu hồi phiên', 'Power', '', u.id) + button(u.locked ? 'unlock' : 'lock', u.locked ? 'Mở khóa' : 'Khóa tài khoản', 'ShieldCheck', 'danger', u.id)}</div>` : ''}`,
  );
  const role = el('[name=role]');
  role.onchange = () => {
    el('#assign').hidden = el('[name=dept]').disabled = role.value !== 'staff';
  };
  role.onchange();
}
function rights() {
  portalShell(
    'Phân quyền',
    'Bốn vai trò có phạm vi truy cập khác nhau.',
    `<article class="scroll"><table><thead><tr><th>Chức năng</th>${Object.values(me.roles)
      .map((t) => '<th>' + t + '</th>')
      .join('')}</tr></thead><tbody>
 ${[
   ['Quản lý tài khoản, nhật ký, bảo trì', 1, 0, 0, 0],
   ['Thao tác mọi phòng ban', 1, 1, 0, 0],
   ['Xử lý phiếu được phân công', 1, 1, 1, 0],
   ['Xem tiến độ', 1, 1, 1, 1],
   ['Đổi mật khẩu cá nhân', 1, 1, 1, 1],
 ]
   .map(
     ([n, ...flags]) =>
       '<tr><td>' +
       n +
       '</td>' +
       flags.map((b) => '<td>' + (b ? portalMark('Có') : '—') + '</td>').join('') +
       '</tr>',
   )
   .join('')}
 </tbody></table><footer>Nhân viên chỉ xử lý phiếu của phòng được giao. Người xem chỉ thấy số phiếu và trạng thái. Đổi vai trò trong Quản trị → Quản lý.</footer></article>
 <h2>12 phòng ban</h2><div class="grid">${data.departments.map((d) => deptCard(d)).join('')}</div>`,
  );
}
function audit() {
  portalShell(
    'Nhật ký hệ thống',
    '500 sự kiện gần nhất theo thời gian trên máy.',
    `<article><div class="bar"><div class="find">${glyph('Search')}<input id="query" aria-label="Tìm nhật ký" placeholder="Tìm tài khoản hoặc thao tác…"></div></div><div class="scroll"><table><thead><tr><th>Thời gian</th><th>Tài khoản</th><th>Thao tác</th><th>Chi tiết</th></tr></thead><tbody></tbody></table></div></article>`,
    button('refresh', 'Tải lại', 'RefreshCw'),
  );
  el('#query').oninput = () =>
    (el('tbody').innerHTML =
      data.audit
        .filter((e) => Object.values(e).join(' ').toLowerCase().includes(el('#query').value.toLowerCase()))
        .map(
          (x) =>
            `<tr><td>${date(x.at)}</td><td>${esc(x.actor)}</td><td>${esc(x.action)}</td><td>${esc(x.detail)}</td></tr>`,
        )
        .join('') || '<tr><td colspan="4">Không tìm thấy sự kiện.</td></tr>');
  el('#query').oninput();
}
function settings() {
  portalShell(
    'Cài đặt',
    'Quản lý truy cập toàn gara.',
    (demo
      ? ''
      : '<article class="pad"><h2>Thông báo qua Gmail</h2><p>Đăng nhập Google và quản lý người nhận tự động.</p>' +
        link('/admin#gmail', 'Kết nối Gmail', 'Send') +
        '</article><br>') +
      `<article class="pad"><h2>Chế độ bảo trì ${portalMark(data.maintenance ? 'Đang bật' : 'Đang tắt', data.maintenance ? 'orange' : 'green')}</h2><p>Khi bật, mọi phiên ngoài nhóm quản trị sẽ kết thúc. Chỉ quản trị viên được đăng nhập cho đến khi tắt bảo trì.</p>${button('maintenance', data.maintenance ? 'Tắt bảo trì' : 'Bật bảo trì', 'Settings', 'main')}</article>`,
  );
}
function account() {
  if (demo) return demo.account();
  const u = me.user;
  portalShell(
    'Hồ sơ cá nhân',
    '@' + u.username + ' · ' + me.roles[u.role],
    `<article class="pad narrow"><h2>${u.mustChange ? 'Đổi mật khẩu tạm' : 'Đổi mật khẩu'}</h2><p>${u.mustChange ? 'Bạn cần đặt mật khẩu mới để bắt đầu làm việc.' : 'Sau khi đổi, các phiên trên thiết bị khác sẽ kết thúc.'}</p><form data-form="password">${pass('Mật khẩu hiện tại', true) + pass('Mật khẩu mới · tối thiểu 10 ký tự') + confirmPwd() + send('Lưu mật khẩu')}</form></article>`,
  );
}
const padNum = (n) => String(n).padStart(2, '0');
function deptCard(d) {
  const count = data.tickets?.filter((t) => t.dept === d.id && !t.done).length;
  return `<a class="team" href="${routeURL('/work#' + d.id)}" style="--tone:${d.color}"><b>${glyph(d.icon)}</b><div><small>${padNum(d.id + 1)} / ${d.code} ${count ? ' · ' + count + ' chờ xử lý' : ''}</small><strong>${d.name}</strong><span>${d.task}</span></div>${glyph('ChevronRight')}</a>`;
}
const writable = (d) =>
  ['admin', 'manager'].includes(me.user.role) || (me.user.role === 'staff' && me.user.dept === d.id);
function renderRoom() {
  const teams = data.departments;
  const hash = Center?.section ?? location.hash.slice(1);
  dept = hash !== '' && /^\d+$/.test(hash) ? teams[+hash] : hash === '' ? teams[me.user.dept] : null;
  const read = me.user.role === 'viewer';
  const tools =
    button('refresh', 'Tải lại', 'RefreshCw', 'ico') + link('/garage', 'Vào gara 3D', 'Bike', 'main');
  if (!dept) {
    portalShell(
      'Phòng ban',
      read
        ? 'Bạn đang xem tiến độ. Dữ liệu chi tiết của phiếu được ẩn.'
        : 'Chọn phòng để xem công việc, đồng phục và phiếu đang chờ.',
      `<div class="grid">${teams.map(deptCard).join('')}</div>`,
      tools,
    );
    return;
  }
  const d = dept;
  const list = data.tickets.filter((t) => t.dept === d.id || t.steps.some((s) => s.dept === d.id));
  const here = list.filter((t) => t.dept === d.id && !t.done);
  const rows = [...here, ...list.filter((t) => !here.includes(t))];
  const can = writable(d);
  portalShell(
    d.name,
    d.desc,
    `<article class="banner" style="--tone:${d.color}"><div><div class="over">KV ${padNum(d.id + 1)} / ${d.code}</div><h2>${d.task}</h2><p>${d.uniform}</p><div class="actions">${can ? button('record', 'Lập phiếu', 'Plus', 'white') : portalMark('Chỉ xem', 'orange')}${link('/garage#zone-' + d.id, 'Đến phòng 3D', 'Locate', 'outline')}</div></div><b>${glyph(d.icon)}</b></article>
 <div class="bar"><h2>Sổ công việc ${portalMark(here.length + ' chờ xử lý', 'blue')}</h2>${link('/work#all', 'Tất cả phòng', 'Grid2x2', 'text')}</div>
 <article>${
   rows.length
     ? rows
         .map(
           (
             t,
           ) => `<div class="ticket"><div><small>PHIẾU #${t.id}${t.revision ? ' · ' + t.revision + ' bước' : ''}</small><strong>${esc(t.subject)}</strong>${t.incoming ? '<small>Chuyển từ ' + teams[t.incoming.dept].short + ' · ' + esc(t.incoming.result) + '</small>' : ''}</div>
 ${t.done ? portalMark('Đã hoàn tất') : portalMark('Chờ ' + teams[t.dept].short, 'orange')}
 <div class="actions">${!t.done && t.dept !== d.id ? link('/work#' + t.dept, 'Phòng đang giữ', 'ArrowRight') : ''}${read ? '' : button('timeline', 'Lịch sử', 'History', '', t.id)}${can && here.includes(t) ? button('record', 'Xử lý', 'ArrowRight', 'main', t.id) : ''}</div></div>`,
         )
         .join('')
     : empty('Chưa có phiếu trong phạm vi bạn được xem.')
 }</article>`,
    link('/work#all', '12 phòng ban', 'Grid2x2') + button('refresh', 'Tải lại', 'RefreshCw', 'ico'),
  );
}
function handoff(t) {
  const step = t?.incoming || t?.steps[0];
  if (!step || t.done || step.dept === t.dept) return '';
  const value = [2, 5].includes(step.dept)
    ? Number(step.note).toLocaleString('vi-VN') + ' ₫'
    : esc(step.note);
  return (
    '<div class="handoff"><small>Bàn giao từ ' +
    data.departments[step.dept].name +
    '</small><strong>' +
    esc(step.result) +
    '</strong><div>' +
    value +
    '</div></div>'
  );
}
function sharedNotes(t) {
  if (!t) return '';
  const done = (t.route || []).concat(t.done ? [] : [t.dept]);
  return (
    '<div class="handoffPath">' +
    done
      .map(
        (id, i) =>
          '<span class="' +
          (i === done.length - 1 ? 'here' : '') +
          '">' +
          esc(data.departments[id].short) +
          '</span>',
      )
      .join(' → ') +
    '</div>' +
    (t.brief || [])
      .filter((s) => s.dept !== t.incoming?.dept)
      .map(
        (s) =>
          '<p class="memo"><b>' +
          esc(data.departments[s.dept].short) +
          '</b> · ' +
          esc(s.note) +
          ([2, 5].includes(s.dept) ? ' ₫' : '') +
          '</p>',
      )
      .join('')
  );
}
function record(t, source) {
  const d = dept,
    money = [2, 5].includes(d.id);
  editor(
    d.task,
    `<form data-form="work" data-id="${t?.id || ''}" data-revision="${t?.revision || 0}" data-unit="${d.id}">
 ${t ? `<strong>#${t.id} · ${esc(t.subject)}</strong>` : portalField('subject', d.subject, source?.subject || '', 'text', 100)}
 ${sharedNotes(t) + handoff(t)}
 ${d.id === 9 ? '<label>Trừ tồn khi chuyển cho xưởng<select name="supply"><option value="">Chỉ ghi chú, không trừ tồn</option>' + data.supplies.map((x) => option(x.key, x.desc)).join('') + '</select></label><label>Số lượng<input name="units" type="number" min="1" max="999" value="1"></label>' : ''}
 ${portalField('note', d.field, source?.note || (d.id === 5 ? t?.brief?.find((s) => s.dept === 2)?.note : '') || '', 'text', money ? 12 : 180, money ? 'inputmode="numeric" pattern="[1-9][0-9]{0,11}"' : '')}
 <label>Kết quả<select name="choice">${d.options.map(([result, to], i) => option(i, result + ' → ' + (to == null ? 'Kết thúc' : data.departments[to].short))).join('')}</select></label>
 <small>Phòng nhận sẽ thấy kết quả và các thông tin cần thiết từ phiếu này. Hãy kiểm tra trước khi xác nhận.</small>${send('Xác nhận kết quả')}</form>`,
  );
}
function timeline(t) {
  editor(
    'Phiếu #' + t.id,
    `<strong>${esc(t.subject)}</strong><p>${t.done ? 'Đã hoàn tất' : 'Đang chờ ' + data.departments[t.dept].name}</p>
 ${me.user.role === 'staff' ? handoff(t) + '<p>Lịch sử dưới đây chỉ gồm các bước của phòng bạn.</p>' : ''}
 ${t.steps.map((s) => `<div class="step"><small>${date(s.at)} · @${esc(s.username)}</small><strong>${data.departments[s.dept].name}</strong><p>${[2, 5].includes(s.dept) ? Number(s.note).toLocaleString('vi-VN') + ' ₫' : esc(s.note)}</p>${portalMark(s.result, 'blue')}</div>`).join('') || empty('Chưa có bước xử lý của phòng này.')}`,
  );
}
async function loadPage(seq = Center?.ticket) {
  const stale = () => Center && seq !== Center.ticket;
  const route = Center?.path || (demo ? demo.route() : location.pathname);
  if (route === '/team') return Work20.open(seq);
  if (route !== '/login' && me.user && !me.user.mustChange) await Business.load();
  if (stale()) return;
  if (route === '/business') {
    if (!['admin', 'manager'].includes(me.user.role)) return location.replace(routeURL('/work'));
    const key = Center?.section ?? location.hash.slice(1);
    tab = Object.hasOwn(Business.pages, key) ? key : 'overview';
    return Business.render();
  }
  if (dlg.open) dlg.close();
  if (route === '/login') return login();
  if (route === '/account') {
    tab = 'account';
    return account();
  }
  if (route === '/work') {
    tab = 'work';
    const resultwork = await api('work');
    if (stale()) return;
    data = resultwork;
    if (Center) Relay.update(data);
    return renderRoom();
  }
  const resultadmin = await api('admin');
  if (stale()) return;
  data = resultadmin;
  me.maintenance = data.maintenance;
  const views = {
    users: accounts,
    rights,
    audit,
    settings,
    ...(!demo ? { gmail: () => GmailPanel26.page() } : {}),
  };
  tab = Object.hasOwn(views, Center?.section ?? location.hash.slice(1))
    ? (Center?.section ?? location.hash.slice(1))
    : 'users';
  views[tab]();
}
portalScope.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const { act, id } = btn.dataset;
  if (act.startsWith('shop-')) return Business.open(act.slice(5), id);
  if (act === 'switch') return demo.switcher();
  if (act === 'selectDemo') return demo.select(id);
  const u = data?.users?.find((x) => x.id === id),
    t = data?.tickets?.find((x) => x.id === +id);
  try {
    if (act === 'logout') {
      await api('logout', {});
      location.replace('/');
      return;
    }
    if (act === 'close') return dlg.close();
    if (act === 'refresh') return await loadPage();
    if (act === 'create' || act === 'edit') return edit(u);
    if (act === 'record') return record(t);
    if (act === 'timeline') return timeline(t);
    if (act === 'reset')
      return editor(
        'Cấp lại mật khẩu',
        `<form data-form="reset" data-id="${id}"><p>@${esc(u.username)} sẽ phải đổi mật khẩu khi đăng nhập lại.</p>${pass('Mật khẩu tạm · tối thiểu 10 ký tự') + confirmPwd() + send('Đặt lại mật khẩu')}</form>`,
      );
    const obj = u ? '@' + u.username : 'toàn hệ thống';
    editor(
      btn.title,
      `<form data-form="${act}" data-id="${id}"><p>Xác nhận thao tác với ${esc(obj)}?${act === 'maintenance' && !data.maintenance ? ' Mọi phiên ngoài nhóm quản trị sẽ kết thúc.' : ''}</p>${send('Xác nhận')}</form>`,
    );
  } catch (err) {
    flash(warn(err));
  }
});
portalScope.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (e.target.matches('[data-wform],[data-ai-question]')) return;
  const form = e.target,
    { form: act, id, unit, revision } = form.dataset;
  const b = Object.fromEntries(new FormData(form)),
    error = form.querySelector('.error'),
    btn = form.querySelector('button[type=submit]');
  if (btn.disabled) return;
  btn.disabled = true;
  error.textContent = '';
  try {
    if ('confirm' in b && b.password !== b.confirm) throw Error('Hai mật khẩu không trùng nhau.');
    delete b.confirm;
    if (['password', 'setup', 'login', 'register'].includes(act)) {
      if (act === 'login') {
        b.password = b.current;
        delete b.current;
      }
      await api(act, b);
      location.replace('/');
      return;
    }
    let msg = 'Đã lưu thay đổi.';
    if (act === 'business') msg = await Business.commit(form, b);
    else if (act === 'maintenance') await api(act, { enabled: !data.maintenance });
    else if (act === 'work') {
      const result = await api('work', {
        ...b,
        choice: +b.choice,
        id: id ? +id : null,
        dept: +unit,
        revision: +revision,
      });
      if (Center) {
        dlg.close();
        Center.close();
        Relay.sent(result, +unit);
        return;
      }
      msg =
        'Phiếu #' +
        result.id +
        (result.to == null ? ' đã hoàn tất.' : ' đã chuyển đến ' + data.departments[result.to].name + '.');
    } else await api('users', { ...b, action: act, id, dept: b.dept ? +b.dept : null });
    dlg.close();
    await loadPage();
    flash(msg);
  } catch (err) {
    error.textContent = warn(err);
  } finally {
    btn.disabled = false;
  }
});
async function verify() {
  if (!me?.user || document.hidden) return;
  try {
    if ((await api('me')).tag !== me.tag) location.replace('/');
  } catch {
    flash('Không kết nối được máy chủ.');
  }
}
async function boot() {
  if (!demo && (location.protocol === 'file:' || location.pathname.endsWith('/portal.html'))) {
    root.innerHTML =
      '<div class="loading">Khởi động REVORA V11 bằng CHAY-GARA.cmd hoặc chạy node server.cjs trong Terminal. Sau đó mở http://127.0.0.1:5511/.</div>';
    return;
  }
  try {
    me = await api('me');
    if (!me.user && location.pathname !== '/login') return location.replace('/');
    await loadPage();
    window.addEventListener('hashchange', () => loadPage().catch((err) => flash(warn(err))));
    if (demo) return;
    setInterval(verify, 10000);
    document.addEventListener('visibilitychange', verify);
    window.addEventListener('pageshow', verify);
  } catch (e) {
    root.innerHTML = '<p class="loading">' + esc(warn(e)) + ' <a href="/">Thử lại</a></p>';
  }
}
if (!Center) boot();
