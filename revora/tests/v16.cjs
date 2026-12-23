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
      cu = client(),
      other = client(),
      password = 'TestOnly_1807';
    await admin('/api/setup', { username: 'boss', name: 'Quản trị', password, sample: 'yes' });
    await cu('/api/register', { username: 'guest1', name: 'Khách A', password });
    await other('/api/register', { username: 'guest2', name: 'Khách B', password });
    let id;
    const read = (a) => a('/api/hub'),
      cmd = async (a, action, opts = {}, expect = 200) => {
        const v = await read(a);
        return a('/api/hub', { rev: v.rev, ledgerRev: v.ledgerRev, action, id, ...opts }, expect);
      };
    const job = async (a) => (await read(a)).cases.find((c) => c.id === id);
    const stock = async () => (await read(admin)).products[0].qty[0];
    const initial = await stock();
    await other('/api/business', null, 403);
    await cmd(other, 'weather', {}, 403);
    id = (await cmd(cu, 'book', { plate: '29A-01807', bike: 'Yamaha R3', problem: 'hụt ga', place: 4 })).id;
    assert.equal((await read(other)).cases.length, 0);
    assert.ok((await job(cu)).suggestions.length);
    await cmd(cu, 'dispatch', {}, 403);
    await cmd(admin, 'dispatch');
    await cmd(admin, 'arrive', {}, 400);
    const drive = async (x0, x1) => {
      for (let x = x0; x !== x1; ) {
        x += Math.sign(x1 - x) * 4;
        await cmd(admin, 'move', { x, z: 0, a: x1 < x0 ? Math.PI : 0 });
      }
    };
    await drive(0, -48);
    await cmd(admin, 'arrive');
    await cmd(admin, 'load', {}, 400);
    await cmd(admin, 'supplier', { name: 'Motor Việt', contract: 'MV-01' });
    const supplier = (await read(admin)).suppliers[0].id;
    await cmd(admin, 'buy', { pid: 1, count: 1, loc: 0, supplier, when: new Date().toISOString() });
    const po = (await read(admin)).purchases[0].id;
    await admin('/api/business', {
      revision: (await read(admin)).ledgerRev,
      action: 'wallet',
      loc: 0,
      kind: 'in',
      amount: 5000000,
      note: 'Tạm ứng',
    });
    for (const a of ['authorize', 'stock', 'settle']) await cmd(admin, a, { po });
    assert.equal(await stock(), initial + 1);
    for (const a of ['shift', 'shift', 'leave', 'leave']) await cmd(admin, a, { person: 12 });
    await cmd(admin, 'payroll', { person: 24, rate: 50000, bonus: 200000, penalty: 0 });
    await cmd(admin, 'weather', { rain: true, night: true });
    await new Promise((r) => setTimeout(r, 4060));
    await cmd(admin, 'load');
    await drive(-48, 0);
    await cmd(admin, 'arrive');
    async function repair(pid) {
      await cmd(admin, 'machine', { zone: 7 });
      await cmd(admin, 'receive', {}, 400);
      await cmd(admin, 'machine', { zone: 7 });
      await cmd(admin, 'receive');
      await cmd(admin, 'diagnose', { kind: 'plug', note: 'kiểm tra bugi', tech: 24 });
      const price = { pid, count: 1, loc: 0, labor: 130000 };
      await cmd(admin, 'quote', price);
      await cmd(other, 'approve', {}, 403);
      await cmd(admin, 'approve', {}, 403);
      await cmd(cu, 'decline');
      await cmd(admin, 'quote', price);
      await cmd(cu, 'approve');
      await cmd(admin, 'issue', { tech: 24 });
      await cmd(admin, 'issue', { tech: 24 }, 409);
      for (const a of ['fixed', 'clean', 'redo', 'fixed', 'clean', 'pass', 'paid']) await cmd(admin, a);
      await cmd(admin, 'paid', {}, 409);
      assert.equal(await stock(), initial);
      assert.equal((await job(admin)).pin, undefined);
      return (await job(cu)).pin;
    }
    const pin = await repair(1);
    assert.equal(pin.length, 10);
    await cmd(cu, 'trial', { meters: 870, peak: 103 });
    assert.equal((await job(admin)).trial.meters, 870);
    await cmd(cu, 'pickup', { place: 0 });
    await cmd(admin, 'handoff', { pin: 'wrong' }, 400);
    await cmd(admin, 'handoff', { pin });
    await cmd(cu, 'review', { stars: 5, comment: 'Rất tốt' });
    const check = { pid: 'RV' + id, action: 'read' };
    await cu('/api/notices24', check, 403);
    const result24 = await admin('/api/notices24', check);
    assert.deepEqual(
      result24.events.filter((e) => ['done', 'ready', 'bill', 'wash'].includes(e.code)).map((e) => e.code),
      ['done', 'ready', 'bill', 'wash', 'wash'],
    );
    const r = await admin('/api/notices24', {
      ...check,
      action: 'add',
      recipient: 'Mẫu',
      channel: 'gmail',
      scope: 'vehicle',
      to: 'demo@example.com',
      rev: result24.rev,
    });
    assert.equal(r.people.length, 1);
    assert(!JSON.stringify(await admin('/api/team')).includes('demo@example.com'));
    const vid = (await job(cu)).vid;
    id = (await cmd(cu, 'book', { vid, problem: 'Bảo dưỡng', place: 0 })).id;
    const code = await repair(0);
    await cmd(cu, 'pickup', { place: 4 });
    await cmd(admin, 'deliver');
    await drive(0, -48);
    await cmd(admin, 'arrive', { pin: code });
    assert.equal((await job(cu)).state, 'done');
    assert.equal((await admin('/api/business')).orders.filter((x) => x.source === 'garage').length, 2);
    await stop();
    await start();
    const again = client();
    await again('/api/login', { username: 'guest1', password });
    assert.equal((await read(again)).cases.length, 2);
    const exec = require('node:child_process').execFileSync;
    exec(process.execPath, ['backup.cjs'], { env: { ...process.env, REVORA_DATA: dir } });
    const out = path.join(dir, 'backups');
    assert.ok(
      fs
        .readFileSync(path.join(dir, 'system.json'))
        .equals(fs.readFileSync(path.join(out, fs.readdirSync(out)[0]))),
    );
    console.log(
      'OK · V16 hai chủ xe, cứu hộ, AI, phân quyền, ERP, kiểm định lại, hóa đơn, mã nhận xe, giao tận nơi, khởi động lại',
    );
  } finally {
    await stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
