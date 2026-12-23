window.DEMO_ROOMS=[{"id":0,"name":"Lễ tân & tiếp nhận","icon":"BellRing","color":"#147afb","desc":"Nhận xe, lập phiếu và hẹn giờ bàn giao.","short":"Lễ tân","code":"LT","uniform":"Khăn quàng xanh","task":"Tiếp nhận xe","subject":"Mẫu xe, biển số","field":"Yêu cầu của khách","options":[["Chuyển chẩn đoán",7],["Chỉ rửa xe",10]]},{"id":1,"name":"Ban giám đốc","icon":"Crown","color":"#f5ae1d","desc":"Giám sát hiệu suất, điều hành và tổ chức họp liên phòng ban.","short":"Điều hành","code":"GĐ","uniform":"Vest viền vàng","task":"Phê duyệt đề xuất","subject":"Tên đề xuất","field":"Căn cứ phê duyệt","options":[["Duyệt",null],["Từ chối",null],["Yêu cầu sửa kế hoạch truyền thông",4],["Điều chỉnh lịch đào tạo",6],["Duyệt để báo giá",2]]},{"id":2,"name":"Kinh doanh","icon":"BriefcaseBusiness","color":"#d92652","desc":"Tư vấn xe, bán gói dịch vụ và theo dõi báo giá.","short":"Showroom","code":"KD","uniform":"Áo sọc đua đỏ","task":"Lập báo giá","subject":"Xe hoặc mã khách","field":"Giá đề xuất (₫)","options":[["Khách đồng ý",9],["Khách từ chối",null],["Xin giám đốc duyệt chi phí",1]]},{"id":3,"name":"CSKH & bảo hành","icon":"Headset","color":"#eb489c","desc":"Giao xe, lưu lịch sử và xử lý yêu cầu bảo hành.","short":"CSKH","code":"CS","uniform":"Tai nghe hồng","task":"Bàn giao xe","subject":"Xe hoặc mã bảo hành","field":"Phản hồi của khách","options":[["Đã giao xe",null],["Chuyển bảo hành",7],["Gửi phản hồi cho Marketing",4]]},{"id":4,"name":"Marketing","icon":"Megaphone","color":"#fc6937","desc":"Điều chỉnh ưu đãi và mô phỏng chiến dịch tìm khách mới.","short":"Marketing","code":"MK","uniform":"Áo cam phối chéo","task":"Đề xuất chiến dịch","subject":"Tên chiến dịch","field":"Kênh và ngân sách","options":[["Xin phê duyệt",1],["Lưu bản khảo sát",null]]},{"id":5,"name":"Tài chính & kế toán","icon":"Wallet","color":"#0cb581","desc":"Báo giá, thu tiền, theo dõi chi phí và thuế giả lập.","short":"Kế toán","code":"TC","uniform":"Sơ mi ngọc bích","task":"Xác nhận thanh toán","subject":"Mã hóa đơn hoặc xe","field":"Số tiền đã thu (₫)","options":[["Đã thu tiền",3]]},{"id":6,"name":"Phòng nhân sự","icon":"UsersRound","color":"#af55ec","desc":"Quản lý ca trực, nghỉ giữa ca và đào tạo chuyên môn.","short":"Nhân sự","code":"NS","uniform":"Thẻ đeo tím","task":"Sắp lịch đào tạo","subject":"Tên chuyên đề","field":"Nhân sự và lịch học","options":[["Gửi duyệt lịch",1],["Đã tổ chức",null],["Gửi yêu cầu thực hành đến xưởng",8]]},{"id":7,"name":"Chẩn đoán kỹ thuật","icon":"Activity","color":"#009aa8","desc":"Kiểm tra tình trạng xe và chọn chuyên môn phù hợp.","short":"Chẩn đoán","code":"CĐ","uniform":"Kính quét lam ngọc","task":"Chẩn đoán tình trạng","subject":"Xe cần kiểm tra","field":"Kết quả chẩn đoán","options":[["Yêu cầu báo giá",2],["Không cần sửa",11]]},{"id":8,"name":"Xưởng sửa chữa","icon":"Wrench","color":"#f23927","desc":"Phân tuyến sửa chữa theo động cơ, điện và gầm.","short":"Sửa chữa","code":"SC","uniform":"Yếm thợ máy đỏ","task":"Ghi nhận sửa chữa","subject":"Xe hoặc số bàn nâng","field":"Hạng mục đã sửa","options":[["Chuyển chăm sóc xe",10],["Cần thêm phụ tùng",9],["Đề nghị đào tạo kỹ thuật",6]]},{"id":9,"name":"Kho phụ tùng","icon":"Boxes","color":"#6450d8","desc":"Xuất vật tư theo phiếu, kiểm kê và cảnh báo thiếu hàng.","short":"Kho","code":"PT","uniform":"Áo phản quang chàm","task":"Xuất phụ tùng","subject":"Xe hoặc mã yêu cầu","field":"Mã vật tư và số lượng","options":[["Đã cấp cho xưởng",8],["Thiếu hàng, báo giá lại",2]]},{"id":10,"name":"Rửa xe & detailing","icon":"Droplets","color":"#00b8f0","desc":"Rửa, làm sạch và chăm sóc bề mặt trước khi trả xe.","short":"Chăm sóc xe","code":"RX","uniform":"Tạp dề xanh biển","task":"Chăm sóc bề mặt","subject":"Xe hoặc mã dịch vụ","field":"Gói chăm sóc đã làm","options":[["Hoàn tất vệ sinh",11]]},{"id":11,"name":"Kiểm định chất lượng","icon":"ShieldCheck","color":"#75b620","desc":"Kiểm tra chất lượng trước khi bàn giao, theo dõi xe làm lại.","short":"Kiểm định","code":"KĐ","uniform":"Đồng phục cờ đích","task":"Kiểm định xe","subject":"Xe hoặc hồ sơ kiểm định","field":"Kết quả chạy thử","options":[["Đạt yêu cầu",5],["Trả về sửa lại",8]]}];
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
