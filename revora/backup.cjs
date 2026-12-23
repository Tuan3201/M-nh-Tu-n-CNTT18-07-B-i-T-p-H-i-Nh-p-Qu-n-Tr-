// Chỉ chạy từ máy giữ dữ liệu, không phát hành bản sao qua giao diện web.
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const dir = path.resolve(process.env.REVORA_DATA || path.join(os.homedir(), '.revora-v12'));
const source = path.join(dir, 'system.json'),
  out = path.join(dir, 'backups');
if (!fs.existsSync(source)) {
  console.log('Chưa có dữ liệu. Khởi tạo tài khoản quản trị trước khi sao lưu.');
} else {
  const b = fs.readFileSync(source);
  if (!Array.isArray(JSON.parse(b).users)) throw Error('Tệp dữ liệu không hợp lệ.');
  fs.mkdirSync(out, { recursive: true, mode: 0o700 });
  const target = path.join(out, 'revora-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json');
  fs.writeFileSync(target, b, { flag: 'wx', mode: 0o600 });
  if (!fs.readFileSync(target).equals(b)) throw Error('Kiểm tra bản sao thất bại.');
  console.log('Đã sao lưu vào ' + target + '. Giữ kín bản sao vì có thông tin tài khoản và khách hàng.');
}
