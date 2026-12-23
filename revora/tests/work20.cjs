// Kiểm thử trên thư mục dữ liệu tạm, không chạm đến hệ thống người dùng.
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { createServer } = require('../server.cjs');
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
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
        Origin: origin,
        'X-Revora-Session': tag,
      },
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
(async () => {
  try {
    await start();
    const admin = client(),
      staff = client(),
      mgr = client(),
      other = client(),
      viewer = client(),
      customer = client();
    const password = randomUUID();
    await admin('/api/setup', { username: 'boss', password, name: 'Quản trị', sample: 'no' });
    const path = '/api/team';
    assert.equal((await admin(path)).projects.length, 0);
    const cmd = async (a, b, status = 200) => a(path, { rev: (await a(path)).rev, ...b }, status);
    const accountPasswords = {};
    for (const [c, role, username] of [
      [mgr, 'manager', 'chief'],
      [staff, 'staff', 'worker'],
      [other, 'staff', 'worker2'],
      [viewer, 'viewer', 'visitor'],
    ]) {
      const account = { role, username, name: username, dept: 8, password: randomUUID() };
      await admin('/api/users', { action: 'create', ...account });
      await c('/api/login', account);
      await c(path, null, 403);
      await c('/api/password', {
        current: account.password,
        password: (accountPasswords[username] = randomUUID()),
      });
    }
    await viewer(path, null, 403);
    await customer('/api/register', { username: 'client', password: randomUUID(), name: 'Khách' });
    await customer(path, null, 403);
    const hub = await customer('/api/hub');
    const rv = await customer('/api/hub', {
      action: 'book',
      rev: hub.rev,
      ledgerRev: hub.ledgerRev,
      plate: '29A-01807',
      bike: 'Yamaha R3',
      problem: 'Bảo dưỡng',
      place: 0,
    });
    const pid = 'RV' + rv.id;
    const owner = (await staff('/api/me')).user.id;
    const due = '2027-06-01';
    await cmd(mgr, { action: 'plan', owner, due, id: pid });
    const p = (await staff(path)).projects.find((p) => p.id === pid);
    assert.ok(p.name.includes('29A-01807') && p.owner === owner && p.state === 'booked' && p.log.length);
    assert(!('pin' in p || 'cost' in p));
    const common = { name: 'Kiểm tra mô phỏng', owner, dept: 8, desc: 'Kiểm tra', due };
    await cmd(staff, { action: 'project', ...common, budget: 0 }, 403);
    const project = await cmd(admin, { action: 'project', ...common, budget: 900000 });
    await cmd(mgr, { action: 'project', ...common, id: project.ref, budget: 500000 });
    const entry = {
      action: 'pm23',
      id: pid,
      op: 'cost',
      category: 'Nhân công',
      name: 'Phiếu thử',
      amount: 240000,
    };
    const baseline = await admin(path);
    await cmd(staff, entry, 403);
    await cmd(mgr, entry);
    await admin(path, { ...entry, projectRev: baseline.versions22[pid], rev: baseline.rev }, 409);
    const task = { action: 'task', mode: 'manual', pid, ...common, priority: 'high', hours: 4 };
    await cmd(mgr, { ...task, due: '2027-02-29' }, 400);
    await cmd(mgr, { ...task, owner: 'missing' }, 400);
    const id = (await cmd(mgr, task)).ref;
    const move = (a, state, note = '', status = 200) => cmd(a, { id, action: 'move', state, note }, status);
    await move(other, 'doing', '', 403);
    await move(staff, 'done', '', 400);
    const before = (await staff(path)).rev;
    await cmd(staff, { action: 'chat', pid, text: 'Nhận việc' });
    await cmd(staff, { action: 'post', pid, text: 'Tin' }, 403);
    await cmd(admin, { action: 'post', pid, text: 'Tin' });
    await cmd(staff, { action: 'comment', id, text: 'Ghi chú' });
    await cmd(staff, { action: 'move', id, state: 'doing', rev: before });
    await cmd(mgr, { ...task, rev: before, id }, 409);
    await move(staff, 'review', '', 400);
    await move(staff, 'review', 'Lần 1');
    await move(staff, 'done', '', 403);
    await move(mgr, 'doing', '', 400);
    await move(mgr, 'doing', 'Bổ sung');
    await move(staff, 'review', 'Lần 2');
    await move(mgr, 'done');
    assert.equal((await customer('/api/hub')).cases[0].state, 'booked');
    await stop();
    await start();
    const again = client();
    await again('/api/login', { username: 'boss', password });
    const state = await again(path);
    assert.equal(state.office23[pid].costs.length, 1);
    assert.equal(state.office23[pid].costs[0].amount, 240000);
    assert.equal(state.tasks[0].state, 'done');
    assert.equal(state.tasks[0].result, 'Lần 2');
    assert.equal(state.tasks[0].reviewer, 'chief');
    assert.equal(state.chat[0].pid, pid);
    assert.equal(state.feed[0].text, 'Tin');
    assert.equal(state.projects.find((p) => p.id === project.ref).budget, 500000);
    assert(state.events.some((e) => e.note === 'Bổ sung'));
    assert(!JSON.stringify(state).includes('digest'));
    // Hai phiên đọc cùng lệnh 3D và thời điểm, nhân viên không thể tự duyệt.
    await client()('/api/live21', null, 401);
    const member = client(),
      guest = client();
    await member('/api/login', { username: 'worker', password: accountPasswords.worker });
    await guest('/api/login', { username: 'visitor', password: accountPasswords.visitor });
    await guest('/api/live21', null, 403);
    const dispatch = await cmd(again, { ...task, mode: 'auto', seconds: 60 });
    const a = await again('/api/live21'),
      b = await member('/api/live21');
    assert.deepEqual(a.runs, b.runs);
    assert.equal(b.runs[0].id, dispatch.ref);
    assert.equal(b.runs[0].run.name, 'worker');
    await cmd(member, { action: 'pause', id: dispatch.ref }, 403);
    await cmd(again, { action: 'pause', id: dispatch.ref });
    assert((await member('/api/live21')).runs[0].run.hold);
    await cmd(again, { action: 'resume', id: dispatch.ref });
    assert(!(await member('/api/live21')).runs[0].run.hold);
    assert.equal((await again('/api/hub')).cases[0].state, 'booked');
    await cmd(member, { action: 'flow22', kind: 'quick' }, 403);
    const flow = await cmd(again, { action: 'flow22', kind: 'quick' });
    const find = async (client) => (await client('/api/live21')).runs.find((x) => x.id === flow.ref);
    assert.deepEqual(await find(again), await find(member));
    assert.equal((await find(member)).link22.total, 3);
    await cmd(member, { action: 'detach22', id: flow.ref, note: 'Không được phép' }, 403);
    await cmd(again, { action: 'detach22', id: flow.ref, note: 'Chốt ca' });
    assert.equal(await find(member), undefined);
    console.log('OK · V22 · Quản lý khởi tạo và dừng chuỗi, phiên nhân viên theo dõi');
    console.log('OK · V21 · Hai phiên cùng tiến độ, dừng và tiếp tục từ phiên quản lý.');
    console.log(
      'OK · V20 · 5 vai trò, RV, dự án, giao việc, chat, nhận xét, gửi lại, duyệt, xung đột và khởi động lại.',
    );
  } finally {
    await stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})();
