const assert = require('node:assert/strict'),
  N = require('../notice24'),
  delivery = require('../delivery24.cjs');
(async () => {
  const db = {
    hub: { cases: [{ id: 1, log: [] }] },
    team20: { projects: [{ id: 'DA2', sample: true }], tasks: [] },
  };
  const admin = { role: 'admin', id: 'a' },
    mgr = { role: 'manager', id: 'm' },
    staff = { role: 'staff' };
  const env = {
    REVORA_GOOGLE_CLIENT_ID: 'example',
    REVORA_GOOGLE_CLIENT_SECRET: 'secret-test',
    REVORA_GOOGLE_REFRESH_TOKEN: 'mock-refresh',
    REVORA_ZALO_ACCESS_TOKEN: 'mock-zalo',
    REVORA_ZALO_TEMPLATE_ID: 'test',
    REVORA_WEBHOOK_URL: 'https://example.org/revora',
    REVORA_WEBHOOK_TOKEN: 'mock-webhook',
  };
  let calls = [],
    mode = 'ok';
  const http = async (url, options) => {
    calls.push({ url, ...options });
    if (mode === 'offline' || (mode === 'lost' && url.includes('messages/send'))) throw Error('offline');
    if (mode === 'reject') return { ok: false, status: 400 };
    return { ok: true, json: async () => ({ id: 'ok', error: 0, access_token: 'mock' }) };
  };
  const worker = delivery(
      () => db,
      () => {},
      env,
      http,
    ),
    available = worker.available();
  const send = (b, user = admin) =>
    N.request(
      db,
      user,
      {
        pid: 'RV1',
        action: 'add',
        rev: db.notices24?.rev || 0,
        channel: 'gmail',
        to: 'one@example.com',
        scope: 'final',
        auto: 'on',
        recipient: 'An',
        consent: 'on',
        ...b,
      },
      available,
    );
  assert.throws(() => send({}, staff));
  assert.throws(() => send({ consent: '' }));
  assert.throws(() => send({ to: 'x@example.com\nBcc:test@example.com' }));
  send({});
  send({ to: 'two@example.com' });
  assert.throws(() => send({ to: 'ONE@example.com' }));
  assert.throws(() => send({ channel: 'hook' }, mgr));
  send({ channel: 'zalo', to: '0900000000' });
  send({ channel: 'hook' });
  send({ pid: 'DA2' });
  const at = Date.now() + 1000;
  db.team20.tasks.push({ state: 'done', id: 'CV1', pid: 'DA2', closed: at });
  db.hub.cases[0].log.push({ state: 'ready', rev: 9, at });
  N.capture(db);
  N.capture(db);
  const queue = db.notices24.queue;
  assert.equal(queue.length, 4);
  for (let i = 0; i < 6; i++) await worker.tick();
  assert(queue.every((q) => q.status === 'accepted'));
  const sent = calls.filter((c) => c.url.includes('/messages/send'));
  assert.equal(sent.length, 2);
  const content = sent.map((c) => Buffer.from(JSON.parse(c.body).raw, 'base64url').toString());
  assert(content.some((s) => s.startsWith('To: one@example.com') && !s.includes('two@example.com')));
  assert(content.some((s) => s.startsWith('To: two@example.com') && !s.includes('one@example.com')));
  assert.equal(JSON.parse(calls.find((c) => c.url.includes('zalo.me')).body).phone, '84900000000');
  assert(!calls.find((c) => c.url.includes('example.org')).body.includes('example.com'));
  assert(!JSON.stringify(db).includes('secret-test'));
  db.hub.cases[0].log.unshift({ state: 'done', rev: 10, at: at + 1 });
  N.capture(db);
  while(queue.slice().reverse().find(x=>x.status==='pending')?.channel!=='gmail' && queue.some(x=>x.status==='pending')) await worker.tick();
  mode = 'offline';
  await worker.tick();
  const offline = queue.find((x) => x.nextTry > Date.now());
  assert(offline && offline.status === 'pending' && offline.retries === 1);
  offline.nextTry = Date.now() - 100;
  mode = 'lost';
  await worker.tick();
  const bad = queue.find((x) => x.status === 'unknown');
  assert(bad);
  send({ action: 'retry', item: bad.id });
  mode = 'reject';
  await worker.tick();
  assert.equal(bad.status, 'failed');
  const target = queue.find((q) => q.status === 'pending');
  send({ action: 'remove', item: target.who });
  assert.equal(target.status, 'cancelled');
  assert.equal(
    N.message({ name: 'An', pid: 'DA2' }, { code: 'step', dept: 9, next: 8 }).status.includes(
      'Kho phụ tùng sang Xưởng sửa chữa',
    ),
    true,
  );
  console.log(
    'OK · V24 · Gmail, Zalo, webhook qua máy chủ giả lập, quyền, chống gửi trùng, chặn dữ liệu mẫu và thử lại có kiểm soát.',
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
