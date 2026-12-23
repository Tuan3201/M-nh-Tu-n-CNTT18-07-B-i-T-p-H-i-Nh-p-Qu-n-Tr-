const assert = require('node:assert/strict'),
  H = require('../hub16'),
  W = require('../team20'),
  L = require('../commerce'),
  P = require('../projects23');
const a = { id: 'a', role: 'admin', name: 'Quản trị' },
  u = { id: 'u', role: 'staff', name: 'Nhân viên', dept: 8 },
  m = { id: 'm', role: 'manager', name: 'Quản lý' };
const db = { users: [a, u, m], ledger: L.initial(true) };
H.init(db);
const d = W.init(db, true),
  p = d.projects[2],
  p2 = d.projects[1],
  today = W.day(),
  stats = () => P.stats(d, p, today, W.day);
const send = (body, user = a) => W.apply(db, user, { action: 'pm23', id: p.id, rev: d.rev, ...body }, H);
const bad = (body, code = 400, user = a) =>
  assert.throws(
    () => send(body, user),
    (e) => e.status === code,
  );
const setup = { op: 'setup', start: p.due, priority: 'high', target: 'Nghiệm thu', budget: 100000 };
bad(setup, 403, u);
bad({ ...setup, start: '2199-01-01' });
send(setup, m);
assert.equal(p.budget, 100000);
const prev = { rev: d.rev, projectRev: d.versions22[p.id] };
const cost = { op: 'cost', name: 'Ốc', amount: 120000, category: 'Vật tư' };
bad({ ...cost, amount: 0 });
bad({ ...cost, category: '?' });
send({ ...cost, id: p2.id });
send({ ...cost, ...prev });
bad({ ...cost, ...prev }, 409, m);
assert.equal(stats().spent, 120000);
assert.ok(stats().flags.some((v) => v.includes('Vượt')));
const cancel = { op: 'void', item: 'C1', note: 'Ghi nhầm' };
bad(cancel, 403, u);
send(cancel);
bad(cancel);
assert.equal(stats().spent, 0);
assert.equal(stats().plan.costs[0].amount, 120000);
const t = d.tasks.find((x) => x.pid === p.id);
t.state = 'doing';
const gate = { op: 'milestone', name: 'Bàn giao', due: today, owner: u.id, tid: t.id };
bad({ ...gate, id: p2.id });
send(gate);
const sign = { op: 'sign', item: 'M1', note: 'Đạt' };
bad(sign);
t.state = 'done';
bad(sign, 403, u);
send(sign, m);
assert.equal(stats().gates.length, 0);
t.state = 'todo';
assert.equal(stats().gates.length, 1);
const risk = {
  op: 'risk',
  name: 'Thiếu hàng',
  owner: u.id,
  due: today,
  severity: 'high',
  solution: 'Gọi nhà cung cấp',
};
bad({ ...risk, owner: '?' });
send(risk);
assert.equal(stats().risks.length, 1);
send({ op: 'resolve', item: 'R1', note: 'Đã đặt' }, u);
assert.equal(stats().risks.length, 0);
assert.equal(W.view(JSON.parse(JSON.stringify(db)), m, H).office23[p.id].risks[0].by, u.name);
console.log('PM23 · Quyền, mốc, rủi ro, ngân sách, lịch sử, xung đột cùng dự án và cập nhật khác dự án OK');
const intel = require('../intelligence23');
const sample = intel.analyze(W.view(db, a, H), a.id, today).rows.find((x) => x.t.id === 'CV3');
assert.match(sample.why, /Hoàn tất lắp đặt/);
assert.equal(sample.urgent, true);
