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
  app = createServer(dir, google);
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

const Gmail = require('../gmail25.cjs'),
  N = require('../notice24');
const raw = [],
  to = 'nguoinhan@example.com';
async function google(url, opt) {
  if (url === 'https://oauth2.googleapis.com/token') {
    assert.equal(opt.body.get('refresh_token'), 'mock-token-25');
    return Response.json({ access_token: 'abc' });
  }
  assert.equal(url, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
  assert.equal(opt.headers.Authorization, 'Bearer abc');
  const mime = Buffer.from(JSON.parse(opt.body).raw, 'base64url').toString();
  assert(mime.startsWith('To: ' + to + '\r\n'));
  raw.push(Buffer.from(mime.split('\r\n\r\n')[1], 'base64').toString());
  return Response.json({ id: 'gmail-' + raw.length });
}
async function oauth() {
  const client = { client_id: 'desktop.apps.googleusercontent.com', client_secret: 'fake-key' };
  let q, success;
  const creds = await Gmail.authorize(client, {
    async openUrl(url) {
      const res = await fetch(url, { redirect: 'manual' });
      const consent = new URL(res.headers.get('location'));
      assert.equal(consent.origin, 'https://accounts.google.com');
      q = consent.searchParams;
      assert.equal(q.get('scope'), Gmail.scope);
      assert.equal(q.get('access_type'), 'offline');
      assert(!q.has('client_secret'));
      const callback = q.get('redirect_uri');
      assert(callback.startsWith('http://127.0.0.1:'));
      assert.equal((await fetch(callback + '?state=no&code=bad')).status, 403);
      success = fetch(callback + '?state=' + q.get('state') + '&code=good');
      await success;
    },
    async exchange(url, { body }) {
      assert.equal(url, 'https://oauth2.googleapis.com/token');
      assert.equal(body.get('code'), 'good');
      assert.equal(body.get('redirect_uri'), q.get('redirect_uri'));
      assert.equal(
        require('node:crypto').createHash('sha256').update(body.get('code_verifier')).digest('base64url'),
        q.get('code_challenge'),
      );
      return Response.json({ scope: Gmail.scope, refresh_token: 'mock-token-25' });
    },
  });
  assert.equal((await success).status, 200);
  Gmail.save(dir, creds);
  assert.deepEqual(Gmail.settings(dir, {}), creds);
  for (const k of Object.keys(creds)) delete process.env[k];
}
(async () => {
  try {
    await oauth();
    await start();
    const admin = client(),
      customer = client();
    const password = randomUUID();
    await admin('/api/setup', { username: 'boss', password, name: 'Quản trị', sample: 'no' });
    await customer('/api/register', { username: 'guest1', password: randomUUID(), name: 'Chủ xe' });
    let id;
    async function cmd(actor, action, opts = {}) {
      const { rev, ledgerRev } = await actor('/api/hub');
      return actor('/api/hub', { rev, ledgerRev, id, action, ...opts });
    }
    id = (
      await cmd(customer, 'book', { plate: '29A-01807', bike: 'Yamaha R3', problem: 'Bảo dưỡng', place: 0 })
    ).id;
    const pid = 'RV' + id;
    const read = () => admin('/api/notices24', { pid, action: 'read' });
    const notice = async (action, b = {}, expected = 200) =>
      admin('/api/notices24', { action, pid, rev: (await read()).rev, ...b }, expected);
    const p = (await notice('add', { channel: 'gmail', to, recipient: 'Tuấn', scope: 'final' })).people[0];
    await notice('test', { item: p.id }, 400);
    await notice('test', { item: p.id, consent: 'on' });
    await notice('test', { item: p.id, consent: 'on' }, 429);
    const wait = async (n) => {
      for (let i = 0; i < 60; i++) {
        const d = await read();
        assert(!JSON.stringify(d).includes('mock-token-25'));
        if (d.queue.length === n && d.queue.every((x) => x.status === 'accepted' && x.gmailId)) return;
        await new Promise((r) => setTimeout(r, 100));
      }
      assert.fail(JSON.stringify((await read()).queue));
    };
    await wait(1);
    assert.equal((await read()).people[0].auto, false);
    await cmd(admin, 'receive');
    const config = { item: p.id, consent: 'on', scope: 'complete', auto: 'on' };
    await notice('settings', { ...config, consent: '' }, 400);
    await notice('settings', config);
    await cmd(admin, 'diagnose', { kind: 'plug', note: 'Thử', tech: 24 });
    await cmd(admin, 'quote', { pid: 0, loc: 0, labor: 130000 });
    await cmd(customer, 'approve');
    await cmd(admin, 'issue', { tech: 24 });
    assert.equal((await read()).queue.length, 1);
    await cmd(admin, 'fixed');
    await wait(2);
    assert.match(raw[0], /thư kiểm tra/);
    assert.match(raw[1], /Đã sửa xong/);
    assert(!raw[1].includes('29A-01807'));
    const team = async (b) => admin('/api/team', { ...b, rev: (await admin('/api/team')).rev });
    const owner = (await admin('/api/me')).user.id,
      due = '2030-01-01';
    const task = await team({
      action: 'task',
      mode: 'manual',
      pid,
      name: 'Việc thử',
      owner,
      dept: 8,
      desc: 'Kiểm tra',
      due,
      priority: 'high',
      hours: 1,
    });
    for (const state of ['doing', 'review', 'done'])
      await team({ action: 'move', state, note: 'Đã kiểm tra', id: task.ref });
    await wait(3);
    assert(raw[2].includes(task.ref));
    await notice('settings', { ...config, auto: '' });
    await cmd(admin, 'clean');
    await cmd(admin, 'redo');
    await cmd(admin, 'fixed');
    await notice('settings', { ...config, scope: 'all' });
    await stop();
    await start();
    const again = client();
    await again('/api/login', { username: 'boss', password });
    assert.equal((await again('/api/notices24', { pid, action: 'read' })).queue.length, 3);
    const data = fs.readFileSync(path.join(dir, 'system.json'), 'utf8');
    assert(!data.includes('mock-token-25') && !data.includes('fake-key'));
    const snapshot = JSON.parse(data);
    snapshot.hub.cases[0].log.unshift({ state: 'ready', rev: 500, at: Date.now() + 1000 });
    N.capture(snapshot);
    N.capture(snapshot);
    const box = snapshot.notices24;
    assert.equal(box.queue.length, 4);
    N.request(
      snapshot,
      { role: 'admin' },
      { action: 'settings', pid, rev: box.rev, item: p.id, scope: 'complete', auto: '' },
      { gmail: true },
    );
    assert.equal(box.queue[0].status, 'cancelled');
    console.log(
      'OK · V25 · OAuth loopback, Gmail giả lập, thư thử, duyệt công việc, sửa xong, hủy gửi và khởi động lại.',
    );
  } finally {
    await stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
