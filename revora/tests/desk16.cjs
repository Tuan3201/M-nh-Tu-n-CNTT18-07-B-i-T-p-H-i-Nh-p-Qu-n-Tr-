const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const H = require('../hub16.js'),
  Ledger = require('../commerce.js');
const script = (f) => fs.readFileSync(f + '.js', 'utf8');
async function run(role, dept = null) {
  const user = { id: 1, name: 'Test', role, dept },
    db = { users: [user], ledger: Ledger.initial(true) };
  const h = H.init(db);
  const now = Date.now();
  h.cases = Object.keys(H.states).map((state, i) => ({
    id: i + 1,
    state,
    since: now,
    plate: '29-A1',
    bike: 'Yamaha R3',
    client: 1,
    when: new Date().toISOString(),
    customer: 'Test',
    kind: 'plug',
    slot: 1,
    problem: 'hụt ga',
    pin: 'ABC0123456',
    place: 1,
    pid: 1,
    tech: 24,
    count: 1,
    loc: 0,
    invoice: 29,
    log: [{ id: i + 1, at: now, zone: H.dep(state), title: 'test', state }],
  }));
  h.vehicles = [{ id: 1, plate: '29-A1', bike: 'Yamaha R3', client: 1 }];
  const nodes = {},
    events = {},
    noop = () => {};
  const app = {
    classList: { remove: noop },
    addEventListener: (k, f) => (events[k] = f),
    querySelector: (s) => (s.startsWith('form') ? null : (nodes[s] ??= { scrollTop: 0, innerHTML: '' })),
  };
  const tw = new Proxy(
    { exists: () => !!app.innerHTML, playing: false, town: false },
    { get: (o, k) => o[k] ?? noop },
  );
  const ctx = {
    Access: { user, roles: {} },
    document: { querySelector: () => app },
    window: { addEventListener: noop },
    api: async () => H.view(db, user),
    Hub16: H,
    Ledger,
    layout: noop,
    Twin16: tw,
    District16: { info: noop },
    Center: { active: () => false },
    Handover: { current: noop, count: () => 0 },
    focusZone: -1,
    watching: -1,
    tracking: 0,
    S: { jobs: [] },
    setInterval: noop,
    clearInterval: noop,
    setTimeout: noop,
    clearTimeout: noop,
  };
  const desktop = vm.runInNewContext(
    [
      script('vendor/icons'),
      script('vendor/qr16'),
      script('data'),
      script('interface').split('function toast(')[0],
      script('desk16'),
      script('bridge24'),
      'Desk16',
    ].join(';\n'),
    ctx,
  );
  await desktop.open();
  assert.ok(
    nodes['#rvRows'] || nodes['#rvBody'].innerHTML.includes('Hồ sơ dịch vụ'),
    nodes['#rvMsg']?.textContent,
  );
  async function click(r, i = '') {
    await events.click({ target: { closest: () => ({ dataset: { r, i: String(i) } }) } });
    assert.ok(nodes['#rvBody'].innerHTML.length > 0);
  }
  for (const t of ['list', 'garage', 'book', 'city', 'history']) await click(t);
  for (const c of h.cases) {
    await click('case', c.id);
    if (role === 'customer' && c.state === 'ready') assert.match(nodes['#rvBody'].innerHTML, /ABC0123456/);
    await click('history', c.id);
    await click('event', 0);
    await click('live');
  }
  for (let j = 0; j < 12; j++) await click('zone', j);
  if (role !== 'customer')
    for (const tab of ['stock', 'orders', 'people', 'tools', 'cash']) await click('erpTab', tab);
}
(async () => {
  for (const role of ['admin', 'manager', 'customer', 'viewer']) await run(role);
  for (let j = 0; j < 12; j++) await run('staff', j);
  console.log('OK · Mẫu giao diện V16 của 5 vai trò, 12 phòng và 19 trạng thái');
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
