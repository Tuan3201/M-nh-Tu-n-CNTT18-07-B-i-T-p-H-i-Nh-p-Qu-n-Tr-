const assert = require('node:assert/strict');
const ledger = require('../commerce.js'),
  { departments } = require('../data.js');
const db = { tickets: [], ledger: ledger.initial(true) };
const staff = (dept) => ({ role: 'staff', dept, username: 'nv' + dept });
const read = (dept) => ledger.workView(db, staff(dept), departments);
const input = (dept, opts = {}) => ({
  id: db.tickets[0]?.id,
  revision: db.tickets[0]?.revision,
  subject: 'Yamaha R3 · TEST',
  dept,
  note: 'Dữ liệu từ phòng ' + dept,
  choice: 0,
  ...opts,
});
const post = (dept, opts = {}) => ledger.progress(db, staff(dept), input(dept, opts), departments).to;
assert.equal(post(0), 7);
assert.throws(() => post(0, { id: null }), { status: 409 });
assert.throws(() => ledger.progress(db, staff(1), input(7), departments), { status: 403 });
assert.equal(read(8).tickets.length, 0);
assert.equal(post(7), 2);
assert.equal(post(2, { note: '480000' }), 9);
const product = db.ledger.products[0];
assert.equal(product.qty[0], 3);
assert.throws(() => post(9, { supply: '1-0', units: 5 }), { status: 409 });
assert.equal(product.qty[0], 3);
const issue = input(9, { supply: '1-0', units: 2 });
assert.equal(post(9, issue), 8);
assert.throws(() => post(9, issue), { status: 409 });
assert.equal(product.qty[0], 1);
assert.ok(read(8).tickets[0].brief.some((s) => s.dept === 7));
assert.ok(read(8).tickets[0].incoming.note.includes(product.name));
assert.equal(post(8), 10);
assert.equal(post(10), 11);
assert.equal(post(11), 5);
assert.ok(read(5).tickets[0].brief.some((s) => s.note === '480000'));
assert.equal(post(5, { note: '480000' }), 3);
assert.equal(post(3), null);
assert.equal(db.tickets[0].done, true);
assert.deepEqual(read(3).tickets[0].route, [0, 7, 2, 9, 8, 10, 11, 5, 3]);
assert.ok(!JSON.stringify(ledger.workView(db, { role: 'viewer' }, departments)).includes('Yamaha'));
for (const dept of [4, 6]) {
  assert.equal(post(dept, { id: null }), 1);
  assert.equal(read(1).tickets[0].brief[0].dept, dept);
  assert.equal(post(1), null);
}
console.log('OK · 12 phòng, phân quyền, báo giá, cấp vật tư, chặn xuất trùng và phê duyệt.');
