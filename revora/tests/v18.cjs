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
      owner = client(),
      other = client(),
      password = 'TuAn-Demo_17';
    await admin('/api/setup', { username: 'admin', name: 'Trưởng ca', password, sample: 'yes' });
    await owner('/api/register', { username: 'owner', name: 'Chủ xe', password });
    await other('/api/register', { username: 'guest', name: 'Khách', password });
    const location = { x: 1, y: 0, z: 2, angle: 1.8 };
    await admin('/api/life', { ...location, text: 'Chào khách' });
    const view = await owner('/api/life', { ...location, ride: 'bike' });
    assert.equal(view.actors[0].name, 'Trưởng ca');
    assert.equal(view.chat[0].text, 'Chào khách');
    await other('/api/life', { ...location, x: 72 }, 400);
    await admin('/api/life', { leave: true });
    assert.equal((await owner('/api/life')).actors.length, 0);
    let id;
    const read = () => admin('/api/hub'),
      exec = async (a, action, opts = {}, status = 200) => {
        const v = await a('/api/hub');
        return a('/api/hub', { id, rev: v.rev, ledgerRev: v.ledgerRev, action, ...opts }, status);
      };
    const act = (key, args, status) => exec(admin, key, args, status);
    const incident = async (type) => {
      await act('incident17', { type, pid: 1 });
      return (await read()).lab.alerts[0].no;
    };
    const fix = (no) => act('resolve17', { no, mode: 'backup', result: 'Đã xử lý' });
    id = (await exec(owner, 'book', { plate: '29-A-1707', bike: 'Yamaha R3', problem: 'hụt ga', place: 0 }))
      .id;
    await act('delay17');
    const mods = { paint: '#112233', stripe: '#ff0605', rim: '#ffaa00', kit: true, pipe: "carbon", wing: true };
    await exec(other, 'custom17', { mods }, 403);
    await exec(owner, 'custom17', { mods: { paint: 'red' } }, 400);
    await exec(owner, 'custom17', { mods: { pipe: "unknown" } }, 400);
    await exec(owner, 'custom17', { mods });
    assert.equal((await read()).cases[0].mods.pipe, 'carbon');
    await act('scan17', { part: 'plug' });
    const amount = require('../core17.js').prices(mods);
    assert.equal((await read()).cases[0].extra, amount);
    const outage = await incident('power');
    await act('receive', {}, 400);
    await exec(other, 'resolve17', { no: outage }, 403);
    await fix(outage);
    await act('grid17');
    await act('receive');
    await act('diagnose', { tech: 24, kind: 'plug', note: 'Chẩn đoán' });
    await act('quote', { loc: 0, pid: 1, count: 1, labor: 100000 });
    await exec(owner, 'custom17', { mods: {} }, 409);
    await exec(owner, 'approve');
    const shortage = await incident('low');
    await act('issue', { tech: 24 }, 400);
    assert.equal((await read()).lab.stock.pipe, 6);
    await fix(shortage);
    await act('issue', { tech: 24 });
    assert.equal((await read()).lab.stock.pipe, 5);

    const task = require('../core17.js').tasks;
    const before = (await read()).products[0].qty[0];
    const cmd = (n) => ({ step: n, tool: task[n][1], part: 'plug' });
    await exec(owner, 'hands18', cmd(0), 403);
    await exec(owner, 'soul18', { person: 25, order: 'help' }, 403);
    await act('hands18', { ...cmd(0), part: 'brake' }, 400);
    await act('hands18', cmd(1), 400);
    await act('soul18', { person: 24, order: 'help' }, 400);
    await act('soul18', { person: 25, order: 'help' });
    await act('soul18', { person: 26, order: 'help' }, 400);
    await act('assign17', { tech: 25 }, 400);
    await act('hands18', cmd(0));
    await act('fixed', {}, 400);
    await act('hands18', cmd(0), 400);
    await act('hands18', { ...cmd(1), tool: 'Búa' }, 400);
    const stopPower = await incident('power');
    await act('hands18', cmd(1), 400);
    await fix(stopPower);
    await act('grid17');
    for (let n = 1; n < task.length; n++) {
      const prev = await read();
      assert.equal(prev.cases[0].hands.step, n);
      await act('hands18', cmd(n));
    }
    let h = await read();
    assert.equal(h.cases[0].hands.step, 14);
    assert.equal(h.cases[0].repaired.part, 'plug');
    assert.equal(h.cases[0].log.filter((x) => x.action === 'hands18').length, 14);
    assert.equal(h.lab.team18[25].skill, 1);
    assert.equal(h.lab.team18[24].skill, 1);
    assert.deepEqual((await owner('/api/hub')).lab.team18, {});
    await act('hands18', cmd(0), 400);
    await act('fixed');
    await act('clean');
    await act('redo');
    h = await read();
    assert.ok(!h.cases[0].hands && !h.cases[0].helper);
    await act('fixed');
    await act('clean');
    await act('pass');
    await act('paid');
    await act('soul18', { person: 25, order: 'train' });
    await act('soul18', { person: 25, order: 'rest' });
    await act('soul18', { person: 25, order: 'praise' });
    await stop();
    await start();
    const again = client();
    await again('/api/login', { username: 'admin', password });
    h = await again('/api/hub');
    assert.equal(h.lab.team18[25].energy, 100);
    assert.equal(h.lab.team18[25].merit, 1);
    assert.equal(h.lab.team18[25].skill, 2);
    assert.equal(h.products[0].qty[0], before);
    assert.equal(h.lab.stock.pipe, 5);
    console.log(
      'OK · V18 phân quyền, giữ chỗ trợ lý, 14 động tác, phát lại, mất điện, làm lại, lưu qua khởi động và chống trừ kho hai lần.',
    );
  } finally {
    await stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
