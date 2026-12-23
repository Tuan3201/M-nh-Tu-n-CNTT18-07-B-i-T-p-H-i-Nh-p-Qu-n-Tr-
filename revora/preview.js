// Bản GitHub Pages chạy cục bộ trong trình duyệt, không thu thập mật khẩu.
window.REVORA_PREVIEW = (() => {
  const departments = window.DEMO_ROOMS;
  const roles = {
    admin: 'Quản trị hệ thống',
    manager: 'Quản lý gara',
    staff: 'Nhân viên',
    viewer: 'Người xem',
    customer: 'Chủ xe',
  };
  const key = 'revora-v12-preview-2';
  function read() {
    const saved = localStorage.getItem(key);
    if (saved) {
      const db = JSON.parse(saved);
      if (!db.users.some((u) => u.role === 'customer')) {
        db.users.push({
          username: 'chuxe',
          name: 'Khách trải nghiệm',
          id: 'demo-customer',
          role: 'customer',
          dept: null,
        });
        localStorage.setItem(key, JSON.stringify(db));
      }
      return db;
    }
    const users = [
      ['admin', 'Quản trị viên', 'admin'],
      ['quanly', 'Quản lý gara', 'manager'],
      ['letan', 'Lễ tân', 'staff', 0],
      ['kho', 'Nhân viên kho', 'staff', 9],
      ['khach', 'Người xem', 'viewer'],
      ['chuxe', 'Khách trải nghiệm', 'customer'],
    ].map(([username, name, role, dept], i) => ({
      username,
      name,
      role,
      dept: dept ?? null,
      id: 'demo-' + i,
      locked: false,
      mustChange: false,
    }));
    const state = { users, ledger: Ledger.initial(), tickets: [], audit: [], maintenance: false };
    localStorage.setItem(key, JSON.stringify(state));
    return state;
  }
  const current = (s) =>
    s.users.find(
      (u) => u.id === sessionStorage.getItem('rev-demo') && !u.locked && (!s.maintenance || u.role === 'admin'),
    ) || s.users[0];
  function info() {
    const s = read();
    return { roles, user: current(s), tag: 'demo', maintenance: s.maintenance };
  }
  const url = (path) => {
    const [page, hash] = path.slice(1).split('#');
    return (page === 'garage' ? 'garage.html' : 'index.html?r=' + page) + (hash ? '#' + hash : '');
  };
  const route = () => '/' + (new URLSearchParams(location.search).get('r') || 'business');
  function api(name, b) {
    const s = read(),
      user = current(s),
      admin = user.role === 'admin',
      boss = admin || user.role === 'manager';
    const fail = (message) => {
      throw Error(message);
    };
    const log = (action, detail = '') => {
      s.audit.unshift({ at: new Date().toISOString(), actor: user.username, action, detail });
      s.audit = s.audit.slice(0, 500);
      localStorage.setItem(key, JSON.stringify(s));
      return { action };
    };
    if (['team','hub','live21','users'].includes(name) && typeof Dispatch21 !== 'undefined' && Dispatch21.advance(s,Hub16)) localStorage.setItem(key,JSON.stringify(s));
    if(name==='live21'){
      if (user.role !== 'staff' && !boss) fail('Không có quyền.');
      return Dispatch21.snapshot(s);
    }
    if(name==='notices24'){
      const result=Notice24.request(s,user,b,{},true);
      if(b.action!=='read')log('Thông báo · '+b.action,b.pid);
      return result;
    }
    if (name === 'team') {
      if (user.role !== 'staff' && !boss) fail('Bạn không có quyền truy cập.');
      if (!s.team20) {
        Team20.init(s, true);
        localStorage.setItem(key,JSON.stringify(s));
      }
      if (!b) return Team20.view(s,user,Hub16);
      const result=Team20.apply(s,user,b,Hub16);
      Dispatch21.advance(s,Hub16);
      log(result.label,result.ref);
      return result;
    }
    if (name === 'hub') {
      if (!b) return Hub16.view(s, user, [user.id]);
      const result = Hub16.apply(s, user, b, Ledger, BK_N, () =>
        crypto.randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase(),
      );
      if(typeof Dispatch21 !== 'undefined') Dispatch21.advance(s,Hub16);
      if (b.action === 'move') localStorage.setItem(key, JSON.stringify(s));
      else log(result.title, 'RV' + result.id);
      return result;
    }
    if (name === 'me') return info();
    if (name === 'business' && boss) return b ? log(Ledger.apply(s.ledger, b)) : Ledger.businessView(s);
    if (name === 'admin' && admin) return { ...s, departments };
    if (name === 'work') {
      if (!b) return Ledger.workView(s, user, departments);
      const result = Ledger.progress(s, user, b, departments);
      log(departments[b.dept].task, '#' + result.id + ' · ' + result.result);
      return result;
    }
    if (name === 'maintenance' && admin) {
      s.maintenance = b.enabled;
      return log(s.maintenance ? 'Bật bảo trì' : 'Tắt bảo trì');
    }
    if (name === 'users' && admin) {
      const u = s.users.find((u) => u.id === b.id),
        profile = { name: b.name, role: b.role, dept: b.role === 'staff' ? b.dept : null };
      if (b.action === 'create') {
        if (s.users.some((o) => o.username.toLowerCase() === b.username.toLowerCase()))
          fail('Tên tài khoản đã tồn tại.');
        s.users.push({
          ...profile,
          id: 'demo-' + s.users.length,
          username: b.username,
          locked: false,
          mustChange: false,
        });
      } else if (!u || u.id === user.id) fail('Không thể thay đổi tài khoản này.');
      else if (b.action === 'edit') Object.assign(u, profile);
      else if (b.action === 'lock' || b.action === 'unlock') u.locked = b.action === 'lock';
      else fail('Chức năng này yêu cầu máy chủ Node.js.');
      return log('Cập nhật tài khoản mô phỏng', u?.username || b.username);
    }
    fail('Không có quyền trong vai trò này. Mở trang chủ để đổi vai trò.');
  }
  function switcher() {
    const s = read();
    editor(
      'Chọn tài khoản mô phỏng',
      '<p>Dữ liệu mẫu chỉ lưu trên trình duyệt này. Hãy dùng bản Node.js để đăng nhập và kiểm tra quyền trên máy chủ.</p>' +
        s.users
          .filter((u) => !u.locked && (!s.maintenance || u.role === 'admin'))
          .map((u) => button('selectDemo', u.username + ' · ' + roles[u.role], 'UserRound', 'demo-user', u.id))
          .join(''),
    );
  }
  function select(id) {
    sessionStorage.setItem('rev-demo', id);
    history.replaceState(null, '', location.pathname);
    location.reload();
  }
  function account() {
    tab = 'account';
    portalShell(
      'Hồ sơ mô phỏng',
      roles[info().user.role],
      '<article class="pad"><h2>Phiên trình diễn</h2><p>Dùng dữ liệu mẫu. Không nhập thông tin cá nhân hoặc mật khẩu thật.</p>' +
        button('switch', 'Đổi tài khoản', 'UsersRound', 'main') +
        '</article>',
    );
  }
  function decorate() {
    const a = el('.account');
    if (a)
      a.insertAdjacentHTML('beforebegin', button('switch', 'Demo · Đổi vai trò', 'UsersRound', 'demo-link'));
  }
  function dialog(d) {
    for (const node of d.querySelectorAll('[data-act=reset],[data-act=revoke]')) node.remove();
    const info = d.querySelector('form[data-form=create] small,form[data-form=edit] small');
    if (info) info.textContent = 'Tài khoản minh họa. Chọn Demo · Đổi vai trò để sử dụng.';
  }
  return { route, url, api, info, switcher, select, account, decorate, dialog };
})();
