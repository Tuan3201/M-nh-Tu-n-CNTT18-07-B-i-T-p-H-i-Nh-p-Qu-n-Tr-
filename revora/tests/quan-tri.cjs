// Kiểm thử trên thư mục dữ liệu tạm, không chạm đến hệ thống người dùng.
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const vm = require('node:vm');
const { randomUUID } = require('node:crypto');
const { createServer } = require('../server.cjs');
const { departments } = require('../data.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'revora-quan-tri-'));
let app, base;
async function start() {
  app = createServer(dir);
  await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + app.address().port;
}
async function stop() {
  if (app?.listening)
    await new Promise((resolve) => {
      app.close(resolve);
      app.closeAllConnections();
    });
}
function client() {
  let cookie = '',
    tag = '';
  async function api(route, b, expected = 200, origin = base) {
    const res = await fetch(base + route, {
      method: b ? 'POST' : 'GET',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/json', Cookie: cookie, Origin: origin, 'X-Revora-Session': tag },
      body: b ? JSON.stringify(b) : undefined,
    });
    const text = await res.text();
    assert.equal(res.status, expected, route + ' → ' + res.status + ' ' + text.slice(0, 120));
    const set = res.headers.get('set-cookie');
    if (set) {
      assert.match(set, /HttpOnly/);
      assert.match(set, /SameSite=Strict/);
      cookie = set.split(';')[0];
      tag = (await api('/api/me')).tag || '';
    }
    return res.headers.get('content-type')?.includes('application/json') ? JSON.parse(text) : text;
  }
  return api;
}
function checkControls(role, dept) {
  const fake = {
    addEventListener() {},
    getElementById: () => ({ textContent: JSON.stringify({ user: { role, dept } }) }),
  };
  const can = vm.runInNewContext(fs.readFileSync('access.js', 'utf8') + ';Access.can', {
    window: fake,
    document: fake,
    setInterval() {},
    panel: 'new',
  });
  for (const k of ['zone', 'watch', 'account', 'teamBook', 'logout', 'view', 'help']) assert.ok(can(k), k);
  assert.equal(can('admin'), role === 'admin');
  if (role === 'staff') {
    [
      'run',
      'meet',
      'sale',
      'warranty',
      'promo',
      'tax',
      'train',
      'check',
      'assign',
      'refill',
      'wash',
      'pass',
    ].forEach((a, i) => assert.equal(can(a), i === dept, a));
    assert.equal(can('liftUp', 8), dept === 8);
    assert.equal(can('create'), dept === 0);
  }
  if (role === 'viewer')
    for (const k of [
      'admin',
      'reset',
      'run',
      'new',
      'refill',
      'pass',
      'depot',
      'send',
      'stopUnit',
      'create',
      'tax',
      'liftAuto',
    ])
      assert.equal(can(k, 8), false, k);
}
async function test() {
  assert.equal(departments.length, 12);
  for (const k of ['uniform', 'color', 'task', 'icon', 'code'])
    assert.equal(new Set(departments.map((d) => d[k])).size, 12);
  departments.forEach((d) => checkControls('staff', d.id));
  for (const role of ['admin', 'manager', 'viewer']) checkControls(role);
  console.log('OK · 12 màu, biểu tượng, đồng phục và chức năng riêng, quyền trên thanh điều hướng');
  await start();
  const admin = client(),
    staff = client(),
    viewer = client(),
    manager = client(),
    guest = client();
  const first = { username: 'admin', name: 'Quản trị', password: randomUUID() };
  assert.ok((await admin('/api/me')).bootstrap);
  await guest('/admin', null, 303);
  await guest('/garage', null, 303);
  await guest('/api/work', null, 401);
  await guest('/api/setup', first, 403, 'https://example.invalid');
  await admin('/api/setup', first);
  await guest('/api/setup', first, 409);
  const self = await admin('/api/me');
  assert.equal(self.user.role, 'admin');
  const page = await admin('/garage');
  const signed = JSON.parse(page.match(/id="sessionInfo">([^<]+)<\/script>/)[1]);
  assert.equal(signed.tag, self.tag);
  assert.equal(signed.user.id, self.user.id);
  await admin('/api/users', { action: 'lock', id: self.user.id }, 403);
  await admin('/api/users', { action: 'edit', id: self.user.id, name: 'Tôi', role: 'viewer' }, 403);
  await admin('/server.cjs', null, 404);
  await admin('/system.json', null, 404);
  const users = {};
  for (const [role, c] of Object.entries({ staff, viewer, manager })) {
    const user = {
      action: 'create',
      role,
      name: 'Thành viên ' + role,
      username: role,
      password: randomUUID(),
      dept: 0,
    };
    if (role === 'staff') await admin('/api/users', { ...user, dept: 12 }, 400);
    await admin('/api/users', user);
    await admin('/api/users', user, 409);
    await c('/api/login', user);
    const who = await c('/api/me');
    assert.equal(who.user.role, role);
    assert.equal(who.user.mustChange, true);
    await c('/api/work', null, 403);
    await c('/garage', null, 303);
    const password = randomUUID();
    await c('/api/password', { current: user.password, password });
    users[role] = { ...user, id: who.user.id, password };
    await c('/api/admin', null, 403);
    await c('/admin', null, 403);
    await c('/api/users', { action: 'edit', id: who.user.id, name: user.name, role: 'admin' }, 403);
    await c('/api/maintenance', { enabled: true }, 403);
    assert.equal((await c('/api/me')).user.role, role);
  }
  await staff('/api/business', null, 403);
  await viewer('/api/business', { action: 'wallet', amount: 9000, loc: 0, note: 'test', revision: 0 }, 403);
  const emptyLedger = await admin('/api/business');
  assert.equal(emptyLedger.orders.length, 0);
  assert.ok((await manager('/business')).includes('business.js'));
  for (const f of ['dashboard.css', 'business.js', 'commerce.js', 'portal.js'])
    assert.ok((await admin('/' + f)).length > 300);
  await admin('/api/business', {
    action: 'product',
    name: 'Bugi',
    cost: 60000,
    price: 90000,
    min: 3,
    revision: 0,
  });
  await manager('/api/business', {
    action: 'receive',
    loc: 0,
    pid: 1,
    count: 5,
    supplier: 'NCC mẫu',
    revision: 1,
  });
  await manager('/api/business', { action: 'sale', loc: 0, pid: 1, count: 1, client: 0, revision: 2 });
  await manager('/api/business', { action: 'sale', loc: 0, pid: 1, count: 1, client: 0, revision: 2 }, 409);
  await manager('/api/business', { action: 'sale', loc: 0, pid: 1, count: 15, client: 0, revision: 3 }, 400);
  const after = await admin('/api/business');
  assert.equal(after.products[0].qty[0], 4);
  assert.equal(after.orders.length, 1);
  console.log('OK · Doanh số và kho dùng chung qua API, kiểm tra vai trò, chống ghi trùng');
  const testTicket = { dept: 0, subject: 'R3 · Mẫu kiểm thử', note: 'Xe cần kiểm tra', choice: 0 };
  await viewer('/api/work', testTicket, 403);
  await staff('/api/work', { ...testTicket, dept: 9 }, 403);
  const t = await staff('/api/work', testTicket);
  assert.equal(t.to, 7);
  assert.equal(t.revision, 1);
  const review = (await viewer('/api/work')).tickets[0];
  assert.equal(review.steps.length, 0);
  assert.ok(!review.subject.includes('R3'));
  const next = { id: t.id, dept: 7, choice: 0, note: 'Tình trạng', revision: 1 };
  await staff('/api/work', next, 403);
  await staff('/api/work', { ...next, dept: 0 }, 409);
  assert.equal((await manager('/api/work', next)).to, 2);
  await manager('/api/work', next, 409);
  await manager('/api/work', { ...next, dept: 2, note: '-1', revision: 2 }, 400);
  let revision = 2;
  for (const [dept, choice, to] of [
    [2, 0, 9],
    [9, 0, 8],
    [8, 0, 10],
    [10, 0, 11],
    [11, 1, 8],
    [8, 0, 10],
    [10, 0, 11],
    [11, 0, 5],
    [5, 0, 3],
    [3, 0, null],
  ]) {
    assert.equal((await manager('/api/work', { id: t.id, dept, note: '250000', choice, revision })).to, to);
    revision++;
  }
  const done = (await admin('/api/work')).tickets[0];
  assert.ok(done.done);
  assert.equal(done.steps.length, revision);
  assert.equal((await staff('/api/work')).tickets[0].steps.length, 1);
  for (const dept of [4, 6]) {
    const proposal = await manager('/api/work', { ...testTicket, dept });
    assert.equal(proposal.to, 1);
    assert.equal((await manager('/api/work', { ...next, id: proposal.id, dept: 1 })).to, null);
  }
  console.log('OK · Chuyển phiếu qua 12 phòng, báo giá, kiểm định lại, thanh toán, bàn giao và phê duyệt');
  const id = users.staff.id;
  await admin('/api/users', { action: 'revoke', id });
  await staff('/api/work', null, 401);
  await staff('/api/login', users.staff);
  await admin('/api/users', { action: 'lock', id });
  await staff('/api/work', null, 401);
  await staff('/api/login', users.staff, 401);
  await admin('/api/users', { action: 'unlock', id });
  await admin('/api/users', { action: 'edit', id, name: 'Thủ kho', role: 'staff', dept: 9 });
  const temp = randomUUID();
  await admin('/api/users', { action: 'reset', id, password: temp });
  await staff('/api/login', users.staff, 401);
  await staff('/api/login', { username: 'staff', password: temp });
  await staff('/api/password', { current: temp, password: users.staff.password });
  assert.equal((await staff('/api/me')).user.dept, 9);
  await staff('/api/work', testTicket, 403);
  const route = await manager('/api/work', { ...testTicket, dept: 2, note: '150000' });
  const received = (await staff('/api/work')).tickets.find((ticket) => ticket.id === route.id);
  assert.equal(received.incoming.note, '150000');
  assert.equal(received.steps.length, 0);
  await staff('/api/work', { id: route.id, dept: 9, revision: 1, note: 'LT-02', choice: 0 });
  const sent = (await staff('/api/work')).tickets.find((ticket) => ticket.id === route.id);
  assert.equal(sent.incoming, null);
  assert.equal(sent.steps.length, 1);
  await admin('/api/maintenance', { enabled: true });
  await viewer('/api/work', null, 401);
  await manager('/api/login', users.manager, 403);
  await admin('/api/maintenance', { enabled: false });
  const dashboard = await admin('/api/admin');
  assert.ok(dashboard.audit.some((row) => row.action === 'Từ chối quyền'));
  assert.ok(!/digest|salt/.test(JSON.stringify(dashboard)));
  const saved = fs.readFileSync(path.join(dir, 'system.json'), 'utf8');
  for (const pw of [temp, first.password, users.staff.password]) assert.ok(!saved.includes(pw));
  await admin('/api/logout', {});
  await admin('/api/admin', null, 401);
  await stop();
  await start();
  assert.equal((await guest('/api/me')).bootstrap, false);
  await guest('/api/login', first);
  assert.equal((await guest('/api/business')).orders.length, 1);
  assert.equal((await guest('/api/admin')).users.length, 4);
  assert.equal((await guest('/api/work')).tickets.length, 4);
  console.log(
    'OK · 4 vai trò, kiểm soát API, khóa, đổi phòng, mật khẩu, đăng xuất, bảo trì, nhật ký và khởi động lại',
  );
}
test()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await stop();
    fs.rmSync(dir, { recursive: true, force: true });
  });
