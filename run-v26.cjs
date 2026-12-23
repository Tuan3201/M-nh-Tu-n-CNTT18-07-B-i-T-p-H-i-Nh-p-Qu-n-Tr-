'use strict';
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const version = require('./revora/package.json').version;
if (version !== '26.0.0') throw Error('Hãy giải nén lại toàn bộ gói REVORA MOTO V26.0.0.');
if (Number(process.versions.node.split('.')[0]) < 18) throw Error('Cần Node.js 22 hoặc 24.');
const port = 5526;
const url = 'http://127.0.0.1:' + port + '/';
const dir = path.join(os.homedir(), '.revora-v26-5526');
process.env.REVORA_DATA = dir;
if (process.argv.includes('--backup')) {
  require('./revora/backup.cjs');
  return;
}
for (const f of ['vendor/three.min.js','server.cjs','portal.js','index.html','work20.js','gmail26.cjs']) {
  if (!fs.existsSync(path.join(__dirname,'revora',f))) throw Error('Thiếu '+f+'. Hãy giải nén đầy đủ trước khi chạy.');
}
const {createServer} = require('./revora/server.cjs');
const server = createServer(dir);
function show() {
  console.log('REVORA MOTO V' + version + '  |  ' + url);
  console.log('Giữ cửa sổ này mở trong khi sử dụng. Nhấn Ctrl+C để dừng.');
  if (!process.argv.includes('--open')) return;
  const win = process.platform === 'win32';
  const cmd = win ? 'rundll32.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const child = spawn(cmd,win ? ['url.dll,FileProtocolHandler',url] : [url],{detached:true,stdio:'ignore'});
  child.on('error',()=>console.log('Hãy mở trình duyệt tại '+url));
  child.unref();
}
server.on('error',e=>{
  console.error(e.code==='EADDRINUSE' ? 'Cổng 5526 đang bận. Kiểm tra cửa sổ V26 đã chạy tại '+url : e.message);
  process.exitCode=1;
});
server.listen(port,'127.0.0.1',show);
