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
    id = (await exec(owner, 'book', { plate: '29-A-1707', bike: 'Yamaha R3', problem: 'hụt ga', place: 0 })).id;
    await act('delay17');
    const mods = { paint: '#112233', stripe: '#ff0605', rim: '#ffaa00', kit: true, pipe: true, wing: true };
    await exec(other, 'custom17', { mods }, 403);
    await exec(owner, 'custom17', { mods: { paint: 'red' } }, 400);
    await exec(owner, 'custom17', { mods });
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
    const absent = await incident('absence');
    await act('fixed', {}, 400);
    await act('assign17', { tech: 25 });
    await fix(absent);
    const broken = await incident('broken');
    await act('fixed', {}, 400);
    await act('backup17');
    assert.equal((await read()).cases[0].backup, true);
    await act('repair17', { part: 'oil', procedure: 'remove:replace:install:verify' }, 400);
    await act('repair17', { part: 'plug', procedure: 'remove:replace:install:verify' });
    await act('fixed');
    await fix(broken);
    for (const a of ['clean', 'pass', 'paid']) await act(a);
    const db = await read(),
      o = (await admin('/api/business')).orders[0];
    assert.equal(o.price, db.products[0].price + amount + 100000);
    assert.equal(o.cost, db.products[0].cost + Math.round(amount * 0.65));
    assert.ok(db.lab.xp > 0);
    await exec(owner, 'incident17', { type: 'complaint', note: 'Kiểm tra âm thanh' });
    await fix((await read()).lab.alerts[0].no);
    for (const type of ['audit', 'rush']) await fix(await incident(type));
    assert.ok((await read()).lab.alerts.every((a) => a.closed));
    console.log('OK · V17 hai phiên, kiểm tra xe, cấu hình, chi phí, chuyển bệ, 7 sự cố và phân quyền');
  } finally {
    await stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
