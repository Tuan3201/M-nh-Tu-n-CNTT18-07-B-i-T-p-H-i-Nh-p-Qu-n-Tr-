const assert = require('node:assert/strict'),
  P = require('../planner24'),
  D = require('../dispatch21'),
  W = require('../team20'),
  H = require('../hub16'),
  L = require('../commerce');
let now = Date.parse('2026-12-22T08:00:00+07:00');
Date.now = () => now;
const a = { id: 'a', name: 'Giám đốc', role: 'admin' },
  u = { id: 'u', name: 'Kho', role: 'staff', dept: 9 },
  v = { id: 'v', name: 'Xưởng', dept: 8, role: 'staff' };
function setup() {
  const db = { users: [a, u, v], ledger: L.initial(true) };
  H.init(db);
  const d = W.init(db, false);
  const view = () => W.view(db, a, H);
  const tick = (ms = 0) => D.advance(db, H, (now += ms));
  function send(b, user = a) {
    const res = W.apply(db, user, { rev: d.rev, ...b }, H);
    tick();
    return res;
  }
  function make(kind, policy) {
    const list = P.schedule(view(), W.day(), kind);
    const b = {
      name: 'Yamaha R3 ' + kind,
      kind,
      policy,
      action: 'launch24',
      due: list.at(-1).due,
      budget: 5200000,
      priority: 'high',
      target: 'Kiểm định',
      signature: P.signature(list),
    };
    list.forEach((x, i) => {
      b['owner' + i] = x.owner;
      b['hours' + i] = x.hours;
    });
    return b;
  }
  return { send, view, tick, d, make, db };
}
for (const [i, [name, route]] of D.flow.routes.entries()) {
  const { send, view, tick, d, make, db } = setup();
  const b = make(i, 'sim');
  assert.throws(
    () => send(b, u),
    (e) => e.status === 403,
  );
  assert.throws(
    () => send({ ...b, signature: 'stale' }),
    (e) => e.status === 409,
  );
  assert.throws(() => send({ ...b, hours0: 9 }));
  assert.throws(() => send({ ...b, due: '2020-01-01' }));
  assert.throws(() => send({ ...b, owner0: 'missing' }));
  assert.equal(d.projects.length, 0);
  const { pid } = send(b);
  assert.throws(() => send(b));
  assert.equal(d.tasks.length, route.length);
  assert.equal(d.tasks[0].state, 'doing');
  assert.equal(d.office23[pid].milestones.length, 2);
  const next = P.schedule(view(), W.day(), 0, {}, P.sequence(view(), pid));
  const revise = {
    action: 'replan24',
    signature: P.signature(next),
    id: pid,
    note: 'Đợi vật tư',
    due: P.dayAfter(b.due, 1),
  };
  assert.throws(() => send(revise, u));
  assert.throws(() => send({ ...revise, rev: 0 }));
  const before = d.tasks[0].run.start;
  send(revise);
  assert.equal(d.projects[0].due, revise.due);
  assert.equal(d.office23[pid].baseline24, b.due);
  assert.equal(d.tasks[0].run.start, before);
  assert(d.chat[0].text.includes(revise.note));
  for (let n = 0; n < route.length + 2; n++) tick(150000);
  assert(
    d.tasks.every((t) => t.state === 'done'),
    name,
  );
  assert(d.office23[pid].milestones.every((m) => m.closed && m.note));
  assert.equal(d.events.filter((x) => x.label === 'Bàn giao trên mô hình 3D').length, route.length - 1);
  assert.equal(db.ledger.orders.length, 97);
}
{
  const { send, view, tick, d, make } = setup();
  const { pid } = send(make(0, 'real'));
  const ms = d.office23[pid].milestones;
  for (const t of d.tasks) {
    tick(90000);
    assert(t.run.ready);
    send({ action: 'sign22', id: t.id, check0: 'on', check1: 'on', note: 'Đã kiểm tra' });
  }
  assert(ms[0].closed && !ms[1].closed);
  assert.equal(d.tasks.at(-1).state, 'review');
  const approve = { action: 'approve22', id: d.tasks.at(-1).id, note: 'Đạt' };
  assert.throws(() => send(approve, u));
  send(approve);
  assert(ms[1].closed);
  assert.deepEqual(P.sequence(view(), pid), []);
}
{
  const { view } = setup(),
    s = view(),
    day = W.day();
  assert.equal(P.classify('Lắp pô R77'), 2);
  assert.equal(P.classify('Xử lý bảo hành'), 3);
  assert.equal(P.classify('Ngày hội lái thử'), 4);
  assert.equal(P.schedule(s, day, 0)[0].owner, 'u');
  s.crew.find((x) => x.uid === 'u').off = true;
  assert.equal(P.schedule(s, day, 0)[0].owner, 'a');
  s.projects.push({ id: 'X' });
  s.tasks.push({ pid: 'X', due: day, owner: 'a', hours: 15, state: 'todo' });
  const x = P.schedule(s, day, 0)[0];
  assert.equal(x.due, P.dayAfter(day, 1));
  assert.equal(x.end, 8);
}
console.log('OK · V24 · 6 mẫu, 8 giờ, nghỉ ca, chống trùng, xếp lại lịch, bàn giao 3D và ký duyệt thật.');
