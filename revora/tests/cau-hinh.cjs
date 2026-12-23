const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = (f) => fs.readFileSync(f, 'utf8');
const config = (f) => JSON.parse(read(f));
const files = [...read('index.html').matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
assert.ok(files.includes('vendor/three.min.js') && files.at(-1) === 'start.js');
for (const f of files) {
  assert.ok(fs.statSync(f).size > 0);
  if (f.endsWith('.js')) new vm.Script(read(f), { filename: f });
}
for (const match of read('portal.html').matchAll(/(?:href|src)="([^"]+)"/g)) {
  const name = match[1];
  assert.ok(fs.statSync(name).size > 0);
  if (name.endsWith('.js')) new vm.Script(read(name), { filename: name });
}
const contents = files
  .filter((f) => f.endsWith('.js') && !f.includes('/'))
  .map(read)
  .join('\n;\n');
new vm.Script(contents);
// Hai khai báo function cùng tên vẫn hợp lệ trong JS nhưng khai báo sau sẽ ghi đè hàm trước.
const names = new Set();
for (const [, name] of contents.matchAll(/^(?:async )?function (\w+)\(/gm)) {
  assert(!names.has(name), 'Trùng tên hàm dùng chung trong gara và quản trị: ' + name);
  names.add(name);
}
for (const part of ['center.js', 'portal.js', 'business.js', 'dashboard.css'])
  assert(files.includes(part));
assert(read('index.html').includes('id="backToMap"'));
assert(read('start.js').includes('Center.active()'));
assert.equal(config('REVORA.code-workspace').folders[0].path, '.');
for (const c of config('.vscode/launch.json').configurations) {
  assert.equal(c.request, 'launch');
  assert.equal(
    path.resolve(c.program.replace('${workspaceFolder}', process.cwd())),
    path.resolve('server.cjs'),
  );
}
const run = config('.vscode/tasks.json').tasks.find((t) => t.group.kind === 'build' && t.group.isDefault);
assert.ok(fs.existsSync(run.args[0]));
assert.ok(read('CHAY-GARA.cmd').includes('vendor\\three.min.js'));
console.log('OK · VS Code · ' + files.length + ' tài nguyên cục bộ');

// Đảm bảo dữ liệu hỏng không bị ghi đè và phiếu đã lưu mở lại được.
function restore(raw) {
  let last = raw;
  const context = {
    localStorage: {
      getItem() {
        return raw;
      },
      setItem(k, v) {
        last = v;
      },
    },
  };
  const restoredOK = vm.runInNewContext(
    ['data', 'engine', 'factory', 'service'].map((f) => read(f + '.js')).join('\n') +
      '\ninitFlows();if(!restored) order("full","Yamaha R3");save();restored',
    context,
  );
  return { restoredOK, last };
}
const initial = restore(null);
assert.ok(initial.last && !initial.restoredOK);
assert.ok(restore(initial.last).restoredOK);
for (const invalid of ['{', '{}', 'null']) assert.equal(restore(invalid).last, invalid);
console.log('OK · Khôi phục phiếu và bảo vệ phiên cũ');
