// Chạy tại máy giữ dữ liệu. Không có API web nào nhận hoặc trả khóa Google.
'use strict';
const { randomBytes, createHash } = require('node:crypto');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const scope = 'https://www.googleapis.com/auth/gmail.send';
const dirDefault = () => process.env.REVORA_DATA || path.join(require('node:os').homedir(), '.revora-v12');
const target = (dir) => path.join(dir, 'gmail-oauth25.json');
const nonce = () => randomBytes(32).toString('base64url');
const fields = ['REVORA_GOOGLE_CLIENT_ID', 'REVORA_GOOGLE_CLIENT_SECRET', 'REVORA_GOOGLE_REFRESH_TOKEN'];
function settings(dir, env = process.env) {
  if (fields.some((k) => env[k])) {
    if (!fields.every((k) => env[k]))
      console.error('Gmail tắt vì thiếu biến REVORA_GOOGLE_*. Xóa cả 3 để dùng npm run gmail.');
    return env;
  }
  if (!fs.existsSync(target(dir))) return env;
  try {
    const config = JSON.parse(fs.readFileSync(target(dir), 'utf8'));
    if (!fields.every((k) => typeof config[k] === 'string' && config[k].trim())) throw Error();
    return { ...env, ...Object.fromEntries(fields.map((k) => [k, config[k]])) };
  } catch {
    console.error('Không đọc được kết nối Gmail. Hãy chạy lại npm run gmail.');
    return env;
  }
}
function save(dir, config, file = target(dir)) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const tmp = file + '.' + nonce() + '.tmp';
  try {
    fs.writeFileSync(tmp, JSON.stringify(config), { flag: 'wx', mode: 0o600 });
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
function launch(url) {
  console.log('Nếu trình duyệt chưa mở, hãy mở liên kết này ngay trên máy chạy VS Code\n' + url);
  const [cmd, ...args] =
    process.platform === 'win32'
      ? ['rundll32.exe', 'url.dll,FileProtocolHandler', url]
      : process.platform === 'darwin'
        ? ['open', url]
        : ['xdg-open', url];
  const p = spawn(cmd, args, { stdio: 'ignore', detached: true });
  p.on('error', () => {});
  p.unref();
}
async function authorize(
  client,
  { openUrl = launch, exchange = fetch, timeout = 180000, onGrant, signal } = {},
) {
  if (
    !/^[\w.-]+\.apps\.googleusercontent\.com$/.test(client?.client_id) ||
    typeof client.client_secret !== 'string' ||
    !client.client_secret
  )
    throw Error('Chọn tệp OAuth JSON loại Desktop app, không dùng khóa API hay Web application.');
  const { client_id, client_secret } = client;
  const verifier = nonce(),
    state = nonce(),
    entry = '/connect/' + nonce();
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return new Promise((resolve, reject) => {
    let host,
      redirect_uri,
      busy = false,
      finished = false;
    const abort = () => finish(Error('Phiên kết nối đã hủy.'));
    const server = http.createServer(async (req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      const reply = (status, msg) => {
        res.statusCode = status;
        res.end(msg);
      };
      if (req.method !== 'GET' || req.headers.host !== host || busy || finished)
        return reply(403, 'Không hợp lệ.');
      let url;
      try {
        url = new URL(req.url, redirect_uri);
      } catch {
        return reply(400, 'URL không hợp lệ.');
      }
      if (url.pathname === entry) {
        const params = new URLSearchParams({
          client_id,
          redirect_uri,
          response_type: 'code',
          scope: onGrant ? 'openid email ' + scope : scope,
          access_type: 'offline',
          prompt: 'select_account consent',
          state,
          code_challenge: challenge,
          code_challenge_method: 'S256',
        });
        res.setHeader('Location', 'https://accounts.google.com/o/oauth2/v2/auth?' + params);
        return reply(302, 'Chuyển tới Google…');
      }
      const q = url.searchParams;
      if (url.pathname !== '/' || q.get('state') !== state)
        return reply(403, 'Phiên kết nối không khớp. Hãy quay lại REVORA.');
      busy = true;
      clearTimeout(timer);
      const fail = (msg) => {
        reply(400, msg);
        finish(Error(msg));
      };
      if (q.has('error') || !q.get('code'))
        return fail('Chưa cấp quyền Gmail. Kiểm tra tài khoản thử nghiệm và quyền gửi thư.');
      try {
        const result = await exchange('https://oauth2.googleapis.com/token', {
          method: 'POST',
          redirect: 'error',
          signal: AbortSignal.timeout(20000),
          body: new URLSearchParams({
            client_id,
            client_secret,
            redirect_uri,
            code: q.get('code'),
            code_verifier: verifier,
            grant_type: 'authorization_code',
          }),
        });
        if (!result.ok) return fail('Google từ chối cấp mã. Kiểm tra tệp Desktop app và kết nối lại.');
        const token = await result.json();
        if (!token.refresh_token || !token.scope?.split(' ').includes(scope))
          return fail(
            'Thiếu quyền gửi hoặc quyền ngoại tuyến. Gỡ kết nối REVORA trong tài khoản Google và thử lại.',
          );
        const config = {
          REVORA_GOOGLE_CLIENT_ID: client_id,
          REVORA_GOOGLE_CLIENT_SECRET: client_secret,
          REVORA_GOOGLE_REFRESH_TOKEN: token.refresh_token,
        };
        if (onGrant) {
          if (!token.access_token || typeof token.refresh_token !== 'string')
            return fail('Thiếu quyền truy cập. Hãy kết nối lại.');
          const user = await exchange('https://openidconnect.googleapis.com/v1/userinfo', {
            method: 'GET',
            headers: { Authorization: 'Bearer ' + token.access_token },
            redirect: 'error',
            signal: AbortSignal.timeout(12000),
          });
          const info = user.ok && (await user.json());
          if (
            info?.email_verified !== true ||
            typeof info.email !== 'string' ||
            !/^[^\s@]+@[^\s@]+$/.test(info.email)
          )
            return fail('Chưa xác nhận được địa chỉ gửi. Hãy cấp quyền xem địa chỉ email.');
          if (finished || signal?.aborted) return;
          try {
            onGrant({ ...config, sender: info.email });
          } catch {
            return fail('Chưa lưu được kết nối. Kiểm tra phiên quản trị và quyền ghi dữ liệu rồi thử lại.');
          }
        }
        reply(
          200,
          onGrant
            ? 'REVORA MOTO · Đã kết nối Gmail. Bạn có thể đóng thẻ này và trở lại gara.'
            : 'REVORA MOTO · Google đã cấp quyền gửi. Đóng thẻ này và kiểm tra kết quả lưu trong VS Code.',
        );
        finish(null, config);
      } catch {
        fail('Không trao đổi được mã với Google. Kiểm tra mạng rồi kết nối lại.');
      }
    });
    function finish(err, value) {
      if (finished) return;
      finished = true;
      signal?.removeEventListener('abort', abort);
      clearTimeout(timer);
      server.close();
      server.closeIdleConnections?.();
      if (err) reject(err);
      else resolve(value);
    }
    const timer = setTimeout(
      () => finish(Error('Hết thời gian kết nối. Chạy lại npm run gmail.')),
      timeout,
    );
    signal?.addEventListener('abort', abort, { once: true });
    server.on('error', () => finish(Error('Không mở được cổng xác thực trên máy này.')));
    server.listen(0, '127.0.0.1', () => {
      host = '127.0.0.1:' + server.address().port;
      redirect_uri = 'http://' + host + '/';
      Promise.resolve()
        .then(() => openUrl('http://' + host + entry))
        .catch(() => finish(Error('Lỗi mở trình duyệt.')));
    });
  });
}
async function main() {
  const dir = dirDefault();
  if (process.argv[2] === 'disconnect') {
    fs.rmSync(target(dir), { force: true });
    console.log(
      'Đã xóa cấu hình cục bộ. Xóa biến REVORA_GOOGLE_* nếu có, khởi động lại gara và thu hồi quyền ở https://myaccount.google.com/connections',
    );
    return;
  }
  if (fields.some((k) => process.env[k]))
    throw Error('Hãy bỏ các biến REVORA_GOOGLE_* cũ trước khi kết nối bằng trình hướng dẫn.');
  console.log(
    'REVORA MOTO · Chỉ yêu cầu quyền gửi thư. Không nhập mật khẩu hay mã Google vào Terminal.\nHướng dẫn chi tiết trong HUONG-DAN-GMAIL.md.',
  );
  const rl = require('node:readline/promises').createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  let file;
  try {
    file = (await rl.question('Dán đường dẫn tệp JSON Desktop app rồi Enter > '))
      .trim()
      .replace(/^["']|["']$/g, '');
  } finally {
    rl.close();
  }
  let client;
  try {
    client = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')).installed;
  } catch {
    throw Error('Không đọc được JSON. Hãy sao chép đường dẫn đầy đủ đến tệp đã tải từ Google.');
  }
  const creds = await authorize(client);
  try {
    save(dir, creds);
  } catch {
    throw Error('Chưa lưu được kết nối. Kiểm tra quyền ghi thư mục dữ liệu.');
  }
  console.log(
    'Đã lưu kết nối Gmail riêng trên máy. Chạy npm start, mở hồ sơ → Thêm thông tin người nhận → Gửi thử.',
  );
}
if (require.main === module)
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { authorize, save, settings, scope, target, fields };
