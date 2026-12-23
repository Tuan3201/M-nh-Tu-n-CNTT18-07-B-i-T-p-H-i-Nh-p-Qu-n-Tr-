'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const { departments, BK_N } = require('./data.js');
const Hub16 = require('./hub16.js');
const Dispatch21 = require('./dispatch21.js');
const Notice24=require('./notice24.js');
const Team20 = require('./team20.js');
const Ledger = require('./commerce.js');
const roles = {
  admin: 'Quản trị hệ thống',
  manager: 'Quản lý gara',
  staff: 'Nhân viên',
  viewer: 'Người xem',
  customer: 'Chủ xe',
};
const random = () => crypto.randomBytes(32).toString('hex');
const time = () => new Date().toISOString();
const deny = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const str = (v, max = 80, min = 1) => {
  if (typeof v !== 'string' || v.trim().length < min || v.trim().length > max || /[\u0000-\u001f]/.test(v))
    deny(400, 'Kiểm tra thông tin, độ dài và ký tự đã nhập.');
  return v.trim();
};
function accountName(v) {
  const name = str(v, 32, 3).toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(name))
    deny(400, 'Tên đăng nhập chỉ dùng chữ không dấu, số, dấu chấm, gạch dưới và gạch ngang.');
  return name;
}
function credentials(password) {
  if (typeof password !== 'string' || password.trim().length < 10 || password.length > 128)
    deny(400, 'Mật khẩu cần từ 10 đến 128 ký tự.');
  const salt = random();
  return { salt, digest: crypto.scryptSync(password, salt, 64).toString('hex') };
}
function checkPassword(u, password) {
  const hash = crypto.scryptSync(
    typeof password === 'string' && password.length <= 128 ? password : '',
    u?.salt || 'invalid',
    64,
  );
  return crypto.timingSafeEqual(hash, u ? Buffer.from(u.digest, 'hex') : Buffer.alloc(64)) && !!u;
}
function profile(b) {
  if (typeof b.role !== 'string' || !Object.hasOwn(roles, b.role)) deny(400, 'Vai trò không hợp lệ.');
  const dept = b.role === 'staff' ? b.dept : null;
  if (b.role === 'staff' && (!Number.isInteger(dept) || !departments[dept]))
    deny(400, 'Hãy phân nhân viên vào một phòng ban.');
  return { name: str(b.name, 60), role: b.role, dept };
}
const publicUser = ({ id, name, username, role, dept, locked, mustChange, lastLogin }) => ({
  id,
  name,
  username,
  role,
  dept,
  locked,
  mustChange,
  lastLogin,
});
const superteam = (u) => u.role === 'admin' || u.role === 'manager';
const permit = (u, d) => superteam(u) || (u.role === 'staff' && d === u.dept);
const portalAssets = [
  'center.js',
  'dashboard.css',
  'business.js',
  'commerce.js',
  'portal.css',
  'portal.js',
  'gmail-panel26.js',
  'vendor/font.css',
  'vendor/icons.js',
];
const garageAssets = [
  ...fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').matchAll(/(?:href|src)="([^"]+)"/g),
].map((m) => m[1]);
function createServer(dir = process.env.REVORA_DATA || path.join(os.homedir(), '.revora-v12'), deliveryFetch=fetch) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = path.join(dir, 'system.json');
  let db = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : { users: [], audit: [], tickets: [], maintenance: false };
  let stable = JSON.stringify(db);
  const life = new Map(),
    chat = [];
  const sessions = new Map(),
    attempts = new Map();
  function log(actor, action, detail = '') {
    db.audit.unshift({ at: time(), actor: actor || 'Khách', action, detail });
    db.audit.length = Math.min(500, db.audit.length);
    saveDb();
  }
  function saveDb() {
    try {
      Notice24.capture(db);
      const next = JSON.stringify(db);
      fs.writeFileSync(file + '.tmp', next, { mode: 0o600 });
      fs.renameSync(file + '.tmp', file);
      stable = next;
    } catch (e) {
      db = JSON.parse(stable);
      sessions.clear();
      throw e;
    }
  }
  function revoke(id) {
    for (const [token, s] of sessions) if (s.id === id) sessions.delete(token);
  }
  const server = http.createServer(async (req, res) => {
    const reply = (code, data, type = 'application/json; charset=utf-8') => {
      res.writeHead(code, { 'Content-Type': type });
      res.end(type.startsWith('application/json') ? JSON.stringify(data) : data);
    };
    const ok = (data = { ok: true }) => reply(200, data);
    const go = (target) => {
      res.writeHead(303, { Location: target });
      res.end();
    };
    const serve = (f) =>
      reply(
        200,
        fs.readFileSync(path.join(__dirname, f)),
        (f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'text/css') +
          '; charset=utf-8',
      );
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    );
    try {
      const port = server.address().port,
        host = req.headers.host;
      if (!['localhost:' + port, '127.0.0.1:' + port, req.socket.localAddress + ':' + port].includes(host))
        deny(403, 'Địa chỉ máy chủ không hợp lệ.');
      const p = new URL(req.url, 'http://' + host).pathname;
      const post = req.method === 'POST';
      if (!post && req.method !== 'GET') deny(405, 'Phương thức không hỗ trợ.');
      let b = {};
      if (post) {
        if (
          req.headers.origin !== 'http://' + host ||
          req.headers['content-type']?.split(';')[0] !== 'application/json'
        )
          deny(403, 'Yêu cầu phải gửi từ REVORA.');
        const chunks = [];
        let bytes = 0;
        for await (const chunk of req) {
          bytes += chunk.length;
          if (bytes > 8192) deny(413, 'Dữ liệu quá lớn.');
          chunks.push(chunk);
        }
        try {
          b = JSON.parse(Buffer.concat(chunks).toString());
        } catch {
          deny(400, 'Dữ liệu JSON không hợp lệ.');
        }
        if (!b || typeof b !== 'object' || Array.isArray(b)) deny(400, 'Dữ liệu không hợp lệ.');
      }
      const name = 'revora_' + port;
      const token = req.headers.cookie
        ?.split(/;\s*/)
        .find((k) => k.startsWith(name + '='))
        ?.slice(name.length + 1);
      for (const [k, s] of sessions) if (s.until <= Date.now()) sessions.delete(k);
      const sess = sessions.get(token),
        u = sess && db.users.find((x) => x.id === sess.id && !x.locked);
      const cookie = (s, age) =>
        res.setHeader('Set-Cookie', name + '=' + s + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + age);
      function enter(person) {
        if (token) sessions.delete(token);
        const t = random();
        sessions.set(t, { id: person.id, tag: crypto.randomUUID(), until: Date.now() + 28800000 });
        cookie(t, 28800);
        return ok();
      }
      const info = () => ({
        user: u ? publicUser(u) : null,
        tag: sess?.tag,
        bootstrap: db.users.length === 0,
        roles,
        maintenance: db.maintenance,
      });
      const badAccess = (message = 'Bạn không có quyền thực hiện thao tác này.') => {
        log(u.username, 'Từ chối quyền', p);
        deny(403, message);
      };
      if (sess) sess.seen = Date.now();
      const home = !u ? '/login' : u.mustChange ? '/account' : '/garage';
      if (!post) {
        if (p === '/api/me') return ok(info());
        if (p === '/') return go(home);
        if (p === '/login') return u ? go(home) : serve('portal.html');
        if (portalAssets.includes(p.slice(1))) return serve(p.slice(1));
        if (!p.startsWith('/api/')) {
          if (!u) return go('/login');
          if (u.mustChange && p !== '/account') return go('/account');
          if (p === '/admin' && u.role !== 'admin') return badAccess();
          if (p === '/business' && !superteam(u)) return badAccess();
          if (['/business', '/admin', '/account', '/work'].includes(p)) return serve('portal.html');
          if (p === '/garage' || p === '/index.html') {
            const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
            const data = JSON.stringify(info()).replaceAll('<', '\\u003c');
            return reply(
              200,
              page.replace(
                /id="sessionInfo">\s*null\s*<\/script>/,
                () => 'id="sessionInfo">' + data + '</script>',
              ),
              'text/html; charset=utf-8',
            );
          }
          if (garageAssets.includes(p.slice(1))) return serve(p.slice(1));
          deny(404, 'Không có tài nguyên này.');
        }
      }
      if (post && p === '/api/setup') {
        if (db.users.length) deny(409, 'Hệ thống đã có quản trị viên.');
        const first = {
          id: crypto.randomUUID(),
          username: accountName(b.username),
          ...profile({ ...b, role: 'admin' }),
          ...credentials(b.password),
          locked: false,
          mustChange: false,
          lastLogin: time(),
        };
        db.ledger = Ledger.initial(b.sample === 'yes');
        db.users.push(first);
        Team20.init(db, b.sample === 'yes');
        log(first.username, 'Khởi tạo quản trị viên');
        return enter(first);
      }
      if (post && p === '/api/register') {
        if (!db.users.length || db.maintenance) deny(403, 'Cần khởi tạo gara hoặc kết thúc bảo trì trước.');
        const username = accountName(b.username);
        if (db.users.some((x) => x.username === username)) deny(409, 'Tên đăng nhập đã có người dùng.');
        const person = {
          id: crypto.randomUUID(),
          name: str(b.name, 60),
          username,
          role: 'customer',
          dept: null,
          ...credentials(b.password),
          locked: false,
          mustChange: false,
          lastLogin: time(),
        };
        db.users.push(person);
        log(username, 'Đăng ký chủ xe');
        return enter(person);
      }
      if (post && p === '/api/login') {
        const username = accountName(b.username);
        for (const [key, v] of attempts) if (v.until < Date.now()) attempts.delete(key);
        const attempt = attempts.get(username) || { n: 0, until: Date.now() + 60000 };
        if (attempt.n >= 6) deny(429, 'Quá nhiều lần thử. Hãy thử lại sau một phút.');
        const person = db.users.find((x) => x.username === username);
        if (!checkPassword(person, b.password) || person.locked) {
          attempt.n++;
          attempts.set(username, attempt);
          log(username, 'Đăng nhập thất bại');
          deny(401, 'Sai thông tin hoặc tài khoản bị khóa.');
        }
        if (db.maintenance && person.role !== 'admin') deny(403, 'Hệ thống đang bảo trì.');
        attempts.delete(username);
        person.lastLogin = time();
        log(username, 'Đăng nhập');
        return enter(person);
      }
      if (!u) deny(401, 'Hết phiên đăng nhập.');
      if (req.headers['x-revora-session'] !== sess.tag) deny(409, 'Phiên đã thay đổi. Vui lòng tải lại trang.');
      if (post && p === '/api/logout') {
        sessions.delete(token);
        cookie('', 0);
        log(u.username, 'Đăng xuất');
        return ok();
      }
      if (post && p === '/api/password') {
        if (!checkPassword(u, b.current)) deny(400, 'Mật khẩu hiện tại không đúng.');
        if (b.password === b.current) deny(400, 'Mật khẩu mới phải khác mật khẩu hiện tại.');
        Object.assign(u, credentials(b.password), { mustChange: false });
        revoke(u.id);
        log(u.username, 'Đổi mật khẩu');
        return enter(u);
      }
      if (u.mustChange) return badAccess('Hãy đổi mật khẩu tạm trước khi tiếp tục.');
      if(post && p==='/api/gmail26'){
        if(u.role!=='admin') return badAccess();
        if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress) ||
           !['localhost:'+port,'127.0.0.1:'+port].includes(host))deny(403,'Kết nối Gmail tại máy chạy gara bằng địa chỉ 127.0.0.1.');
        const valid=()=>sessions.get(token)===sess && sess.until>Date.now() && db.users.some(x=>x.id===sess.id&&x.role==='admin'&&!x.locked&&!x.mustChange);
        return ok(await gmail26.handle(b,sess,valid,u.username));
      }
      if (p === '/api/life') {
        const now = Date.now();
        for (const [id, x] of life)
          if (now - x.at > 5000 || !db.users.some((z) => z.id === id && !z.locked)) life.delete(id);
        if (post) {
          if (b.leave) life.delete(u.id);
          else {
            const { x, y, z, angle } = b;
            if (
              ![x, y, z, angle].every(Number.isFinite) ||
              Math.abs(x) > 42 ||
              Math.abs(z) > 33 ||
              y < -3 ||
              y > 3
            )
              deny(400, 'Vị trí không hợp lệ.');
            life.set(u.id, {
              x,
              y,
              z,
              angle,
              dept: u.dept ?? (u.role === 'customer' ? 3 : 1),
              at: now,
              name: u.name,
              ride: ['lift', 'truck', 'bike'].includes(b.ride) ? b.ride : '',
              id: u.id,
            });
            if (b.text) {
              if (chat.some((m) => m.id === u.id && now - m.at < 800)) deny(429, 'Gửi chậm hơn.');
              chat.unshift({ id: u.id, name: u.name, text: str(b.text, 140), at: now });
              chat.length = Math.min(12, chat.length);
            }
          }
        }
        return ok({
          actors: [...life.values()].filter((a) => a.id !== u.id),
          chat: chat.filter((m) => now - m.at < 180000),
        });
      }
      if (['/api/live21','/api/team','/api/hub','/api/users'].includes(p) && Dispatch21.advance(db,Hub16)) saveDb();
      if (!post && p === '/api/live21') {
        if (!superteam(u) && u.role !== 'staff') return badAccess();
        return ok(Dispatch21.snapshot(db));
      }
      if (p === '/api/hub') {
        db.ledger ??= Ledger.initial(false);
        if (!post)
          return ok(
            Hub16.view(
              db,
              u,
              [...sessions.values()].filter((s) => Date.now() - s.seen < 30000).map((s) => s.id),
            ),
          );
        const next = structuredClone(db);
        const out = Hub16.apply(next, u, b, Ledger, BK_N, () =>
          crypto.randomBytes(5).toString('hex').toUpperCase(),
        );
        Dispatch21.advance(next,Hub16);
        db = next;
        if (b.action === 'move') saveDb();
        else log(u.username, out.title, out.id ? 'RV' + out.id : 'V26');
        return ok(out);
      }
      if (u.role === 'customer') return badAccess();
      if (post && p==='/api/notices24'){
        if(!superteam(u)) return badAccess();
        const next=structuredClone(db);
        const result=Notice24.request(next,u,b,delivery.available());
        if(b.action!=='read'){db=next;log(u.username,'Thông báo · '+b.action,b.pid)}
        return ok(result);
      }
      if (p === '/api/team') {
        if (!superteam(u) && u.role !== 'staff') return badAccess();
        db.ledger ??= Ledger.initial(false);
        if (!post) return ok(Team20.view(db, u, Hub16));
        const next = structuredClone(db);
        const out = Team20.apply(next, u, b, Hub16);
        Dispatch21.advance(next,Hub16);
        db = next;
        log(u.username, out.label, out.ref);
        return ok(out);
      }
      if (p === '/api/business') {
        if (!superteam(u)) return badAccess();
        db.ledger ??= Ledger.initial(false);
        if (!post) return ok(Ledger.businessView(db));
        const next = structuredClone(db.ledger);
        const action = Ledger.apply(next, b);
        db.ledger = next;
        log(u.username, action);
        return ok({ action });
      }
      if (p === '/api/work') {
        if (!post) return ok(Ledger.workView(db, u, departments));
        if (!permit(u, b.dept)) return badAccess();
        const result = Ledger.progress(db, u, b, departments);
        log(
          u.username,
          departments[b.dept].task,
          '#' +
            result.id +
            ' · ' +
            result.result +
            (result.issue ? ' · Xuất mã ' + result.issue.pid + ' × ' + result.issue.n : ''),
        );
        return ok(result);
      }
      if (u.role !== 'admin') return badAccess();
      if (!post && p === '/api/admin')
        return ok({
          users: db.users.map(publicUser),
          departments,
          audit: db.audit,
          maintenance: db.maintenance,
        });
      if (post && p === '/api/maintenance') {
        if (typeof b.enabled !== 'boolean') deny(400, 'Chế độ không hợp lệ.');
        db.maintenance = b.enabled;
        if (db.maintenance) for (const x of db.users) if (x.role !== 'admin') revoke(x.id);
        log(u.username, db.maintenance ? 'Bật bảo trì' : 'Tắt bảo trì');
        return ok();
      }
      if (post && p === '/api/users') {
        if (b.action === 'create') {
          const username = accountName(b.username);
          if (db.users.some((x) => x.username === username)) deny(409, 'Tên đăng nhập đã được sử dụng.');
          const newUser = {
            id: crypto.randomUUID(),
            username,
            ...profile(b),
            ...credentials(b.password),
            locked: false,
            mustChange: true,
            lastLogin: null,
          };
          db.users.push(newUser);
          log(u.username, 'Tạo tài khoản', username + ' · ' + roles[newUser.role]);
          return ok();
        }
        const person = db.users.find((x) => x.id === b.id);
        if (!person) deny(404, 'Không tìm thấy người dùng.');
        if (person === u)
          return badAccess(
            'Không thể tự khóa, đặt lại hoặc sửa quyền của chính mình. Dùng Hồ sơ để đổi mật khẩu.',
          );
        let action;
        switch (b.action) {
          case 'edit': {
            const changes = profile(b);
            if (person.role === 'admin' && changes.role !== 'admin') revoke(person.id);
            Object.assign(person, changes);
            action =
              'Cập nhật · ' +
              roles[person.role] +
              (person.dept == null ? '' : ' · ' + departments[person.dept].name);
            break;
          }
          case 'lock':
            person.locked = true;
            action = 'Khóa tài khoản';
            break;
          case 'unlock':
            person.locked = false;
            action = 'Mở khóa';
            break;
          case 'reset':
            Object.assign(person, credentials(b.password), { mustChange: true });
            action = 'Đặt lại mật khẩu';
            break;
          case 'revoke':
            action = 'Thu hồi phiên';
            break;
          default:
            deny(400, 'Thao tác không hợp lệ.');
        }
        revoke(person.id);
        log(u.username, action, person.username);
        return ok();
      }
      deny(404, 'Đường dẫn không tồn tại.');
    } catch (e) {
      if (!e.status) console.error(e);
      reply(e.status || 500, {
        error: e.status ? e.message : 'Không thể lưu hoặc xử lý dữ liệu. Kiểm tra Terminal.',
      });
    }
  });
  const gmail26=require('./gmail26.cjs')({dir,getDb:()=>db,request:deliveryFetch,log,deny});
  const delivery=require('./delivery24.cjs')(()=>db,saveDb,gmail26.env,deliveryFetch);
  delivery.recover();
  const timer=setInterval(()=>delivery.tick().catch(()=>console.error('Lỗi lưu thông báo. Kiểm tra thư mục dữ liệu.')),2000);
  timer.unref();
  server.on('close',()=>{clearInterval(timer);gmail26.shutdown()});
  return server;
}
module.exports = { createServer };
if (require.main === module) {
  const server = createServer();
  server.on('error', (err) => {
    console.error(
      err.code === 'EADDRINUSE'
        ? 'Cổng 5511 đang được sử dụng. Hãy kiểm tra cửa sổ REVORA đang chạy.'
        : err.message,
    );
    process.exitCode = 1;
  });
  server.listen(5511, process.argv.includes('--lan') ? '0.0.0.0' : '127.0.0.1', () => {
    const url = 'http://127.0.0.1:5511/';
    console.log('REVORA MOTO V26 · ' + url + ' · Ctrl+C để dừng');
    if (process.argv.includes('--open')) {
      const win = process.platform === 'win32';
      const child = require('node:child_process').spawn(
        win ? 'cmd.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open',
        win ? ['/d', '/c', 'start', '', url] : [url],
        { detached: true, stdio: 'ignore' },
      );
      child.on('error', () => console.log('Mở trình duyệt tại ' + url));
      child.unref();
    }
  });
}
