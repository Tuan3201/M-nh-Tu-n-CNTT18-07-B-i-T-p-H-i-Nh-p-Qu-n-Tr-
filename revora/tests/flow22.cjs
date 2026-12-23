const assert = require('node:assert/strict'),
  D = require('../dispatch21'),
  H = require('../hub16'),
  W = require('../team20'),
  L = require('../commerce'),
  N = require('../people');
const admin = { id: 'a', role: 'admin', name: 'Quản trị' },
  worker = { id: 'w', role: 'staff', name: 'NV kho', dept: 9 },
  other = { id: 'b', role: 'staff', name: 'NV xưởng', dept: 8 };
let now = Date.now();
Date.now = () => now;
function setup() {
  const db = { users: [admin, worker, other], ledger: L.initial(true) },
    h = H.init(db),
    d = W.init(db, false);
  const tick = (n = 0) => D.advance(db, H, (now += n));
  function send(b, u = admin) {
    const { ref } = W.apply(db, u, { rev: d.rev, ...b }, H);
    tick();
    return [...d.tasks, ...d.projects].find((t) => t.id === ref);
  }
  const project = () =>
    send({
      action: 'project',
      owner: 'a',
      name: 'Gara R3',
      due: '2027-01-01',
      budget: 0,
      dept: 0,
      desc: '',
    });
  return { db, h, d, tick, send, project };
}
for (let i = 0; i < 12; i++)
  for (let j = 0; j < 12; j++)
    for (let seat = 0; seat < 3; seat++) {
      const p = D.meeting({ point: D.route(i * 3, i, 1).path.at(-1) }, j * 3, j, seat);
      for (const r of [p.give, p.take, D.route(j * 3, j, seat, p.take.path.at(-1))])
        assert(r.path.every((point, k) => !k || N.clearPath(r.path[k - 1], point)));
    }
for (const [i, [name, route]] of D.flow.routes.entries()) {
  const { send, project, tick, d, h, db } = setup();
  const b = {
    id: project().id,
    action: 'flow22',
    kind: String(i),
    policy: 'sim',
    ...Object.fromEntries(route.map((_, j) => ['owner' + j, 'a'])),
  };
  assert.throws(() => send(b, worker));
  const t = send(b);
  assert.equal(t.state, 'doing');
  tick(t.run.work + t.run.travel);
  const next = d.tasks[1];
  assert(next.run.pass);
  assert.notEqual(next.run.index, t.run.index);
  assert(D.status(next, now + next.run.pass.meet + 1000).hand);
  send({ action: 'pause', id: next.id });
  tick(250000);
  assert(next.run.hold);
  assert(!next.run.received);
  send({ action: 'resume', id: next.id });
  tick(1000000);
  assert(
    d.tasks.every((t) => t.state === 'done'),
    name,
  );
  assert.equal(d.events.filter((e) => e.label === 'Bàn giao trên mô hình 3D').length, route.length - 1);
  assert.equal(d.events.filter((e) => e.label === 'Hoàn thành toàn bộ công việc dự án').length, 1);
  assert.equal(tick(12345), false);
  assert.equal(h.cases.length, 0);
  assert.equal(db.ledger.orders.length, 97);
}
{
  const { send, d, h, tick, project } = setup(),
    id = project().id;
  const first = send({
    action: 'flow22',
    id,
    kind: '0',
    policy: 'real',
    owner0: 'w',
    owner1: 'b',
    owner2: 'a',
  });
  const sign = (t) => ({ action: 'sign22', id: t.id, note: 'Biên bản A', check0: 'on', check1: 'on' });
  assert.throws(() => send(sign(first)));
  tick(900000);
  assert(first.run.ready);
  assert.equal(first.state, 'doing');
  assert(!d.tasks[1].run);
  assert.throws(() => send(sign(first), other));
  assert.throws(() => send({ ...sign(first), check1: '' }, worker));
  assert.throws(() => send({ action: 'move', id: d.tasks[1].id, state: 'doing' }));
  const update = (level) => send({ action: 'update22', note: 'Vật tư', level, id: first.id }, worker);
  update('50');
  assert.equal(D.status(first, now).pct, 50);
  update('blocked');
  assert.throws(() => send(sign(first), worker));
  update('resume');
  h.equipment[8] = { person: 13 };
  const second = send(sign(first), worker);
  assert.equal(second.state, 'todo');
  assert(second.run.reason);
  delete h.equipment[8];
  tick(60000);
  assert.equal(second.run.start, now);
  assert.throws(() => send(sign(first), worker));
  tick(90000);
  const third = send(sign(second), other);
  tick(90000);
  send(sign(third));
  assert.equal(third.state, 'review');
  const approve = { action: 'approve22', id: third.id, note: 'Đạt' };
  assert.throws(() => send(approve, worker));
  send({ ...approve, action: 'redo22', note: 'Thiếu số đo' });
  tick(90000);
  send(sign(third));
  send(approve);
  assert(d.tasks.every((t) => t.state === 'done'));
}
{
  const { send, tick, d, project } = setup(),
    p = project();
  for (const dept of [3, 2, 11])
    send({
      action: 'task',
      mode: 'manual',
      name: 'Kiểm tra ' + dept,
      pid: p.id,
      owner: 'a',
      dept,
      due: p.due,
      priority: 'normal',
      hours: 1,
      desc: '',
    });
  const b = {
    action: 'flow22',
    id: p.id,
    kind: 'existing',
    policy: 'sim',
    order: d.tasks.map((t) => t.id).join(', '),
  };
  assert.throws(() => send({ ...b, order: 'CV1,CV1,CV1' }));
  const f = send(b);
  send({ action: 'assign22', id: f.id, owner: 'b', note: 'Đổi ca' });
  assert.equal(f.owner, 'b');
  assert.throws(() => send({ action: 'manual', id: f.id }));
  send({ action: 'detach22', id: f.id, note: 'Tạm ngừng' });
  tick(900000);
  assert(d.tasks.every((t) => !t.link22 && !t.run && t.state === 'todo'));
}
{
  const { send, tick, d } = setup();
  for (let n = 0; n < 4; n++) send({ action: 'flow22', kind: 'quick' });
  for (let i = 0; i < 400; i++) {
    tick(1000);
    const used = new Set();
    for (const { run: r } of d.tasks.filter((t) => t.state === 'doing')) {
      for (const idx of [r.index, ...(r.pass && !r.received ? [r.inbox.index] : [])]) {
        assert(!used.has(idx));
        used.add(idx);
      }
    }
  }
  assert(d.tasks.every((t) => t.state === 'done'));
}
{
  const { send, project, d } = setup(),
    a = project();
  const versions = { rev: d.rev, projectRev: d.versions22[a.id] };
  const b = project();
  const request = {
    action: 'flow22',
    kind: '0',
    id: a.id,
    policy: 'real',
    owner0: 'w',
    owner1: 'b',
    owner2: 'a',
    ...versions,
  };
  const initial = send(request);
  assert(initial.run);
  assert.throws(
    () => send(request),
    (e) => e.status === 409,
  );
}
console.log(
  'OK · V22 · 432 cặp đường đi, 6 mẫu, 4 ca song song, kiểm tra, phân quyền, vướng mắc, trả lại, nghiệm thu.',
);
