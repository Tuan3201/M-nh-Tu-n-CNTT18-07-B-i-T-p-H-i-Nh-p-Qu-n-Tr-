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
  Ledger = require('../commerce.js');
let sent = [];
async function google(url, opts) {
  if (url === 'https://oauth2.googleapis.com/token') {
    if (opts.body.get('grant_type') === 'refresh_token')
      return Response.json({ access_token: 'test-access' });
    return Response.json({
      access_token: 'test-access',
      scope: Gmail.scope + ' openid email',
      refresh_token: 'mock-refresh26',
    });
  }
  if (url === 'https://openidconnect.googleapis.com/v1/userinfo')
    return Response.json({ email: 'owner@example.com', email_verified: true });
  assert.equal(url, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
  const raw = Buffer.from(JSON.parse(opts.body).raw, 'base64url').toString();
  sent.push(Buffer.from(raw.split('\r\n\r\n')[1], 'base64').toString());
  return Response.json({ id: 'msg-' + sent.length });
}
(async () => {
  try {
    for (const k of Gmail.fields) delete process.env[k];
    await start();
    const a = client(),
      customer = client(),
      password = randomUUID();
    await a('/api/setup', { username: 'admin', name: 'Chủ gara', password, sample: 'no' });
    await customer('/api/register', { username: 'guest2', name: 'Khách', password: randomUUID() });
    const auth = (action, b = {}, expected) => a('/api/gmail26', { action, ...b }, expected);
    const api = async (actor, action, fields = {}, expected) => {
      const { rev, ledgerRev } = await actor('/api/hub');
      return actor('/api/hub', { rev, ledgerRev, action, ...fields }, expected);
    };
    const ledger = () => a('/api/business');
    const fund = async (scope = 'all') => Ledger.fund26(await ledger(), scope);
    const shop = async (action, b, expected) =>
      a('/api/business', { revision: (await ledger()).revision, action, ...b }, expected);
    const book = async (plate) =>
      (
        await api(customer, 'book', {
          bike: 'Yamaha R3',
          plate,
          place: 0,
          odo: 15500,
          problem: 'Bảo dưỡng',
        })
      ).id;
    const id = await book('29-A12345'),
      pid = 'RV' + id;
    await customer('/api/gmail26', { action: 'status' }, 403);
    const notice = async (action, b = {}) => {
      const { rev } = await a('/api/notices24', { pid, action: 'read' });
      return a('/api/notices24', { pid, rev, action, ...b });
    };
    const person = (
      await notice('add', {
        channel: 'gmail',
        recipient: 'Người nhận',
        to: 'customer@example.com',
        scope: 'final',
      })
    ).people[0];
    await auth('begin', {}, 400);
    const config = { client_id: 'test.apps.googleusercontent.com', client_secret: 'mock-secret26' };
    const begin = await auth('begin', { client: config, recipients: [person.id] });
    const page = await fetch(begin.url, { redirect: 'manual' });
    const q = new URL(page.headers.get('location')).searchParams;
    assert(q.get('scope').includes('gmail.send'));
    const callback = q.get('redirect_uri') + '?state=' + q.get('state') + '&code=mock';
    assert.equal((await fetch(callback)).status, 200);
    const connected = await auth('status');
    assert.equal(connected.sender, 'owner@example.com');
    assert.equal(connected.enabled, 1);
    assert(!JSON.stringify(connected).includes('mock-secret26'));
    assert((await notice('read')).available.gmail);
    await notice('settings', { item: person.id, scope: 'receipt', auto: 'on', consent: 'on' });
    async function repair(id) {
      const go = (action, b = {}) => api(a, action, { id, ...b });
      await go('receive');
      await go('diagnose', { kind: 'oil', note: 'Thay dầu', tech: 24 });
      await go('quote', { pid: 0, loc: 0, labor: 300000 });
      await api(customer, 'approve', { id });
      await go('issue', { tech: 24 });
      await go('fixed', { nextKm: 20000, serviceNote: 'Kiểm tra xích' });
      await go('clean');
      await go('pass');
      await go('later26');
      await api(customer, 'pickup', { id, place: 0 });
      return (await customer('/api/hub')).cases.find((c) => c.id === id).pin;
    }
    const pin = await repair(id);
    await api(a, 'handoff', { id, method: 'cash', pin: '000' }, 400);
    assert.equal((await fund()).balance, 0);
    await api(a, 'handoff', { id, pin, method: 'due' });
    assert.equal((await fund()).owed, 300000);
    await api(customer, 'collect26', { id, method: 'cash' }, 403);
    await api(a, 'collect26', { id, method: 'bank', amount: 1 });
    await api(a, 'collect26', { id, method: 'cash' }, 409);
    assert.equal((await fund()).owed, 0);
    const id2 = await book('29-A12888');
    const pin2 = await repair(id2);
    await api(a, 'handoff', { id: id2, pin: pin2, method: 'cash' });
    const f = await fund();
    assert.equal(f.balance, 600000);
    assert.equal(f.collected, 600000);
    assert.equal(f.delivered, 600000);
    assert.equal((await fund(1)).balance, 0);
    assert.equal(f.services[0].nextKm, 20000);
    assert(!JSON.stringify(await ledger()).includes(pin));
    const tax = { kind: 'GTGT', period: 'Kỳ kiểm thử', due: '2030-01-31', loc: 0, amount: 100000 };
    await shop('tax26', tax);
    await shop('tax26', tax, 400);
    await shop('taxPaid26', { id: 1, ref: 'CT-1', amount: 40000 });
    await shop('taxPaid26', { id: 1, ref: 'CT-1', amount: 40000 }, 400);
    await shop('taxPaid26', { id: 1, ref: 'CT-2', amount: 70000 }, 400);
    const partial = await fund();
    assert.equal(partial.taxDue, 60000);
    assert.equal(partial.balance, 560000);
    assert.equal(partial.remaining, 500000);
    await shop('taxPaid26', { id: 1, ref: 'CT-2', amount: 60000 });
    assert.equal((await fund()).balance, 500000);
    for (let i = 0; i < 48 && !sent.length; i++) await new Promise((r) => setTimeout(r, 100));
    assert.equal(sent.length, 1);
    assert(sent[0].includes('300.000') && !sent[0].includes(pin));
    await stop();
    await start();
    const again = client();
    await again('/api/login', { username: 'admin', password });
    assert.equal((await again('/api/gmail26', { action: 'status' })).sender, 'owner@example.com');
    const off = await again('/api/gmail26', { action: 'disconnect' });
    assert(off.clientReady && !off.connected);
    assert.equal(Ledger.fund26(await again('/api/business')).balance, 500000);
    const trial = await again('/api/gmail26', { action: 'begin' });
    const r = await fetch(trial.url, { redirect: 'manual' });
    const params = new URL(r.headers.get('location')).searchParams;
    await again('/api/logout', {});
    const expired = await fetch(
      params.get('redirect_uri') + '?state=' + params.get('state') + '&code=mock',
    );
    assert.equal(expired.status, 400);
    assert(!fs.existsSync(Gmail.target(dir)));
    assert(!fs.readFileSync(path.join(dir, 'system.json'), 'utf8').includes('mock-refresh26'));
    console.log(
      'OK · V26 · Gmail trong giao diện, quyền, thu khi giao, công nợ, không cộng trùng, thuế, số dư và khôi phục.',
    );
  } finally {
    await stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
