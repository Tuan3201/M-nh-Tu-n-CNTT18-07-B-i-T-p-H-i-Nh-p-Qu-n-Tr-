// Thời gian giả lập: tiến hàng giờ mà không thay đồng hồ hệ điều hành.
const assert = require('node:assert/strict'),
  D = require('../dispatch21.js'),
  H = require('../hub16.js'),
  W = require('../team20.js'),
  L = require('../commerce.js'),
  N = require('../people.js');
const admin = { role: 'admin', name: 'Quản trị', id: 'a' },
  worker = { role: 'staff', name: 'Kho A', dept: 9, id: 's' };
const db = { users: [admin, worker], ledger: L.initial(true) },
  h = H.init(db),
  d = W.init(db, true);
const pid = d.projects[0].id;
let now = Date.now();
function tick(delta = 0) {
  now += delta;
  D.advance(db, H, now);
}
function apply(b, u = admin) {
  const { ref } = W.apply(db, u, { rev: d.rev, ...b }, H);
  const t = d.tasks.find((x) => x.id === ref);
  now = Math.max(now, t?.run?.queued || 0);
  tick();
  return t;
}
function create(fields = {}) {
  return apply({
    action: 'task',
    pid,
    name: 'Lắp pô Yamaha R3',
    owner: 's',
    dept: 8,
    due: '2027-02-02',
    hours: 1,
    priority: 'normal',
    seconds: 15,
    desc: '',
    ...fields,
  });
}
for (let i = 0; i < 36; i++)
  for (let j = 0; j < 12; j++)
    for (let seat = 0; seat < 3; seat++) {
      const r = D.route(i, j, seat);
      assert(
        r.path.every((p, k) => !k || N.clearPath(r.path[k - 1], p)),
        [i, j, seat].join('/'),
      );
      assert.deepEqual(
        D.pose(r, r.travel + 10)
          .slice(0, 2)
          .map((x) => x.toFixed(5)),
        r.path.at(-1).map((x) => x.toFixed(5)),
      );
    }
const t = create(),
  r = t.run;
assert.equal(r.index, 27);
assert.equal(r.name, worker.name);
assert.equal(t.state, 'doing');
const b = create({ dept: 9 }),
  c = create({ priority: 'high', dept: 0 });
assert.equal(b.run.reason, 'Chờ nhân viên rảnh');
assert.equal(c.state, 'todo');
const x = create({ owner: 'a', actor: 25 });
assert.equal(x.run.reason, 'Chờ chỗ làm việc');
const y = create({ owner: 'a', actor: 15, dept: 5 });
assert.equal(y.state, 'doing');
assert.throws(() => apply({ action: 'pause', id: t.id }, worker));
assert.throws(() => apply({ action: 'move', id: t.id, state: 'review', note: 'Xong' }, worker));
tick(2200);
assert.equal(D.status(t, now).step, -1);
apply({ action: 'pause', id: t.id });
const paused = D.status(t, now).pct;
tick(35000);
assert.equal(D.status(t, now).pct, paused);
assert.equal(y.state, 'review');
apply({ action: 'resume', id: t.id });
tick(r.travel);
assert.equal(D.status(t, now).step, 0);
h.people[27].off = true;
tick();
assert.equal(r.reason, 'Nhân viên nghỉ ca');
tick(7800);
h.people[27].off = false;
tick();
tick(4800);
assert.equal(D.status(t, now).step, 1);
h.equipment[8] = { person: 13 };
tick();
assert(r.hold);
delete h.equipment[8];
tick();
tick(3150);
assert.equal(D.status(t, now).step, 2);
tick(5900);
assert.equal(t.state, 'review');
assert.equal(D.status(t, now).pct, 100);
assert.equal(c.state, 'doing');
assert.equal(b.state, 'todo');
assert.equal(x.state, 'doing');
assert.deepEqual(c.run.path[0], t.run.path.at(-1));
assert.equal(D.advance(db, H, now), false);
assert.throws(() => apply({ id: t.id, action: 'move', state: 'done' }, worker));
apply({ id: t.id, action: 'move', state: 'done' });
assert.equal(t.state, 'done');
tick(500000);
assert([x, b, c].every((z) => z.state === 'review'));
assert.equal(d.events.filter((e) => e.tid === t.id && e.label.startsWith('Hoàn thành')).length, 1);
assert.equal(h.cases.length, 0);
assert.equal(db.ledger.orders.length, 97);
const z = create({ actor: 21 });
apply({ action: 'manual', id: z.id });
assert.equal(z.run, undefined);
const v = create();
assert.equal(v.state, 'doing');
const reassigned = apply({
  action: 'task',
  id: v.id,
  owner: 'a',
  dept: 6,
  pid,
  name: 'Đổi phòng',
  priority: 'normal',
  hours: 1,
  due: '2027-02-02',
  desc: '',
  seconds: 30,
});
assert.equal(reassigned.run.index, 3);
assert.equal(reassigned.run.work, 30000);
const restore = JSON.parse(JSON.stringify(db));
assert(D.advance(restore, H, now + 90000));
assert.equal(restore.team20.tasks[0].state, 'review');
console.log(
  'OK · V21 · 1.296 lộ trình, hàng đợi, hành động, phân quyền, nghỉ ca, bảo trì, duyệt, khởi động lại.',
);
