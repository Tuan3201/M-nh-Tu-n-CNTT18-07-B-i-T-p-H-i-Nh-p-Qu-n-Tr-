const assert = require('node:assert/strict');
const L = require('../commerce.js');
const sample = L.initial(true),
  all = L.stats(sample, 'all', 90);
assert.equal(all.pending.length, 3);
assert.equal(all.recent.length, 94);
assert.ok(L.stats(sample, 'all', 30).recent.length < 50);
assert.equal(all.qty, L.stats(sample, '0', 90).qty + L.stats(sample, '1', 90).qty);
const s = L.initial(false);
const apply = (action, data) => L.apply(s, { revision: s.revision, action, ...data });
apply('product', { name: 'Nhớt', min: 3, cost: 60000, price: 90000 });
apply('customer', { name: 'Khách mẫu', phone: '0900000000' });
apply('receive', { pid: 1, loc: 1, count: 5, supplier: 'Kho thử' });
const sale = { pid: 1, loc: 1, count: 2, client: 1 };
apply('online', sale);
assert.equal(s.products[0].qty[1], 5);
assert.equal(L.stats(s, 'all', 30).current.sales, 0);
apply('confirm', { id: 1 });
assert.throws(() => apply('confirm', { id: 1 }));
assert.equal(s.products[0].qty[1], 3);
assert.equal(L.stats(s, '1', 7).current.profit, 60000);
assert.equal(L.stats(s, '0', 7).current.profit, 0);
apply('online', sale);
apply('cancel', { id: 2 });
assert.equal(L.stats(s, 'all', 30).alerts.length, 1);
apply('display', { pid: 1 });
assert.throws(() => apply('online', sale));
apply('clientLock', { id: 1 });
assert.throws(() => apply('sale', sale));
assert.equal(L.fund26(s,1).balance,180000);
apply('wallet', { loc: 0, note: 'Nạp', amount: 70000 });
assert.throws(() => apply('wallet', { loc: 1, note: 'Chi', amount: 180001, kind: 'out' }));
apply('wallet', { loc: 0, note: 'Chi', amount: 30000, kind: 'out' });
assert.equal(
  s.cash.reduce((a, b) => a + b.amount, 0),
  220000,
);
apply('location', { loc: 0, name: 'Kho 1' });
assert.equal(s.locations[0], 'Kho 1');
console.log('OK · Doanh thu, lợi nhuận, lọc 2 kho, đơn online, trưng bày, nhập hàng, ví và tài khoản khách');
