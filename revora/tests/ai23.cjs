const assert = require('node:assert/strict');
const I = require('../intelligence23');
const today = '2026-12-22';
const staff = ['An', 'Hà', 'Bình', 'Hoàng', 'Linh', 'Tú'].map((name, i) => ({
  name,
  id: 'U' + i,
  role: i === 5 ? 'manager' : 'staff',
  dept: i === 4 ? 8 : 9,
  locked: i === 2,
}));
const crew = staff.map((a, i) => ({ uid: a.id, off: i === 3 }));
const projects = [
  { id: 'DA10', name: 'Kiểm kê kho B1' },
  { id: 'RV1', state: 'cancel', name: 'R3' },
  { id: 'DA12', name: 'R3' },
  { id: 'DA13', name: 'R3' },
];
const task = (i, f = {}) => ({
  id: 'CV' + i,
  pid: 'DA10',
  owner: 'U0',
  name: 'Thẻ ' + i,
  state: 'todo',
  due: today,
  priority: 'normal',
  dept: 9,
  hours: 2,
  ...f,
});
const data = {
  staff,
  crew,
  projects,
  lead: true,
  tasks: [
    task(1, { state: 'doing', run: { issue: 'hết phụ tùng' }, link22: { id: 'LP1', n: 1, total: 2 } }),
    task(2, { priority: 'high', link22: { id: 'LP1', n: 2, total: 2 } }),
    task(3, { owner: 'U1', due: '2026-12-20', state: 'review' }),
    task(4, { owner: 'U1', due: '2026-12-23', priority: 'high' }),
    task(5, { state: 'done', name: 'Lập danh sách vật tư' }),
    task(6, { pid: 'RV1' }),
    task(7, { dept: 8, owner: 'U4', pid: 'DA12', name: 'Thay nhớt' }),
  ],
};
const before = JSON.stringify(data),
  m = I.analyze(data, 'U1', today);
const ids = (s) => I.query(m, s).items.map((x) => x.t.id);
assert.equal(m.rows.length, 5);
assert.equal(m.rows[0].t.id, 'CV1');
assert.equal(m.rows.at(-1).t.id, 'CV2');
assert.deepEqual(ids('việc nào quá hạn?'), ['CV3']);
assert.deepEqual(ids('kho cho duyet'), ['CV3']);
assert.deepEqual(ids('CV 4'), ['CV4']);
assert.deepEqual(ids('Hôm nay ở xưởng'), ['CV7']);
assert.deepEqual(ids('việc của tôi'), ['CV3', 'CV4']);
assert.deepEqual(ids('Vướng mắc'), ['CV1']);
assert.deepEqual(ids('Ưu tiên cao ngày mai'), ['CV4']);
assert.deepEqual(ids('RV1'), []);
assert.deepEqual(ids('CV5'), []);
assert.deepEqual(ids('R3'), ['CV7']);
assert.deepEqual(ids('Lệnh không khớp'), []);
assert.deepEqual(
  I.query(m, 'Ai đang rảnh ở kho?').people.map((x) => x.name),
  ['Hà', 'An'],
);
assert.deepEqual(
  m.suggest(9, 'U0', 4).map((x) => [x.id, x.after]),
  [['U1', 6]],
);
assert.equal(m.suggest(8, 'U4').length, 0);
const examples = [
  'Đặt lịch hẹn',
  'họp điều phối',
  'bán hàng',
  'bảo hành',
  'chạy quảng cáo',
  'đối soát hóa đơn',
  'phân ca',
  'đọc mã lỗi',
  'lắp pô R77',
  'kiểm kê phụ tùng',
  'rửa xe',
  'kiểm định chất lượng',
];
examples.forEach((s, i) => assert.equal(I.classify(s, data)?.dept, i, s));
assert.equal(I.classify('xyz abc', data), null);
assert(I.draft(m, data, 'kiểm kê DA10').missing);
assert(I.draft(m, data, 'kiểm kê RV1').missing);
assert(I.draft(m, data, 'kiểm kê DA9999').missing);
assert(!I.draft(m, data, 'thay dầu R3').project);
const draft = I.draft(m, data, 'Kiểm kê phụ tùng DA12 gấp ngày mai 3 giờ');
assert.deepEqual(
  [draft.dept, draft.owner.id, draft.project.id, draft.priority, draft.due, draft.hours],
  [9, 'U1', 'DA12', 'high', '2026-12-23', 3],
);
assert.equal(JSON.stringify(data), before);
assert.deepEqual(I.analyze({ ...data, tasks: [] }, 'U1', today).rows, []);
console.log(
  'OK · V23 · 12 chuyên môn, tìm tiếng Việt, mức ưu tiên, giới hạn dự án, lịch nghỉ, khối lượng và soạn nháp không ghi dữ liệu.',
);
