// Chỉ nạp trên Node. Không xuất mã truy cập, URL webhook hoặc nội dung phản hồi ra trình duyệt.
const Notice = require('./notice24.js');
function delivery(getDb, save, env = process.env, http = fetch) {
  const available = () => ({
    gmail: !!(
      env.REVORA_GOOGLE_CLIENT_ID &&
      env.REVORA_GOOGLE_CLIENT_SECRET &&
      env.REVORA_GOOGLE_REFRESH_TOKEN
    ),
    zalo: !!(env.REVORA_ZALO_ACCESS_TOKEN && env.REVORA_ZALO_TEMPLATE_ID),
    hook: !!(env.REVORA_WEBHOOK_URL?.startsWith('https://') && env.REVORA_WEBHOOK_TOKEN),
  });
  async function post(url, headers, body) {
    const res = await http(url, {
      method: 'POST',
      redirect: 'error',
      headers,
      body,
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok)
      throw Object.assign(Error('HTTP ' + res.status), {
        status: res.status,
        rejected: res.status >= 400 && res.status < 500,
      });
    return res;
  }
  const json = { 'Content-Type': 'application/json' };
  async function send(q, p) {
    const { subject, status, body } = Notice.message(p, q.event);
    if (p.channel === 'gmail') {
      if (!Notice.validEmail(p.to) || /[\r\n]/.test(subject))
        throw Object.assign(Error('Địa chỉ'), { rejected: true, hint: 'Kiểm tra địa chỉ người nhận.' });
      let token;
      try {
        token = await (
          await post(
            'https://oauth2.googleapis.com/token',
            { 'Content-Type': 'application/x-www-form-urlencoded' },
            new URLSearchParams({
              client_id: env.REVORA_GOOGLE_CLIENT_ID,
              client_secret: env.REVORA_GOOGLE_CLIENT_SECRET,
              refresh_token: env.REVORA_GOOGLE_REFRESH_TOKEN,
              grant_type: 'refresh_token',
            }),
          )
        ).json();
        if (!token.access_token) throw Error('OAuth');
      } catch (e) {
        throw Object.assign(Error('OAuth'), {
          rejected: true,
          beforeSend: !e.rejected || e.status === 429,
          hint:
            e.status === 400 || e.status === 401
              ? 'Quyền Google hết hạn hoặc không hợp lệ. Chọn Kết nối Gmail trong Cài đặt để đăng nhập lại.'
              : 'Chưa lấy được quyền gửi. Kiểm tra mạng và kết nối Google.',
        });
      }
      const b64 = (x) => Buffer.from(x).toString('base64');
      const words = [];
      let chunk = '';
      for (const c of subject) {
        if (Buffer.byteLength(chunk + c) > 42) {
          words.push(chunk);
          chunk = '';
        }
        chunk += c;
      }
      words.push(chunk);
      const mime = [
        'To: ' + p.to,
        'Subject: ' + words.map((x) => '=?UTF-8?B?' + b64(x) + '?=').join('\r\n '),
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        '',
        b64(body)
          .match(/.{1,76}/g)
          .join('\r\n'),
      ].join('\r\n');
      const response = await post(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        { ...json, Authorization: 'Bearer ' + token.access_token },
        JSON.stringify({ raw: Buffer.from(mime).toString('base64url') }),
      );
      const result = await response.json();
      if (!result.id) throw Error('Gmail');
      return result.id;
    } else if (p.channel === 'zalo') {
      const response = await post(
        'https://business.openapi.zalo.me/message/template',
        { ...json, access_token: env.REVORA_ZALO_ACCESS_TOKEN },
        JSON.stringify({
          phone: p.to,
          template_id: env.REVORA_ZALO_TEMPLATE_ID,
          template_data: { customer_name: p.name, order_code: p.pid, status },
          tracking_id: q.event.id + '-' + q.id,
        }),
      );
      const result = await response.json();
      if (result.error !== 0)
        throw Object.assign(Error('Zalo'), { rejected: typeof result.error === 'number' });
    } else if (p.channel === 'hook') {
      await post(
        env.REVORA_WEBHOOK_URL,
        { ...json, Authorization: 'Bearer ' + env.REVORA_WEBHOOK_TOKEN, 'Idempotency-Key': q.event.id },
        JSON.stringify({ version: 1, project: p.pid, event: q.event, status }),
      );
    } else throw Error('Channel');
  }
  let busy = false;
  async function tick() {
    if (busy) return;
    const db = getDb(),
      box = db.notices24;
    if (!box || db.maintenance) return;
    const q = box.queue
      .slice()
      .reverse()
      .find(
        (x) => x.status === 'pending' && (!x.nextTry || x.nextTry <= Date.now()) && available()[x.channel],
      );
    if (!q) return;
    busy = true;
    try {
      const p = box.people.find((x) => Notice.allowed(x, q));
      if (!p || q.event.sim) {
        q.status = 'cancelled';
        box.rev++;
        save();
        return;
      }
      delete q.error25;
      delete q.nextTry;
      q.status = 'sending';
      box.rev++;
      save();
      let final, gmailId, hint, delay;
      try {
        gmailId = await send(q, p);
        final = 'accepted';
      } catch (e) {
        final = e.rejected ? 'failed' : 'unknown';
        if (p.channel === 'gmail')
          hint =
            e.hint ||
            {
              400: 'Kiểm tra địa chỉ và nội dung thư.',
              401: 'Đăng nhập lại qua Kết nối Gmail trong Cài đặt.',
              403: 'Kiểm tra Gmail API, quyền gmail.send và hạn mức gửi.',
              429: 'Google giới hạn lượt gửi. Hãy chờ rồi thử lại.',
            }[e.status] ||
            'Chưa rõ Gmail đã nhận thư chưa. Kiểm tra thư Đã gửi trước khi thử lại.';
        // Chỉ thử lại tự động nếu chưa hề gọi API gửi thư.
        if (e.beforeSend && q.event.code !== 'test' && (q.retries || 0) < 3) {
          delay = [15, 60, 300][q.retries || 0];
          final = 'pending';
          hint = 'Chưa lấy được quyền gửi. Tự thử lại sau ' + delay + ' giây.';
        }
      }
      const actual = getDb().notices24;
      const item = actual.queue.find((x) => x.id === q.id);
      if (item?.status === 'sending') {
        item.status = final;
        if (delay) {
          item.nextTry = Date.now() + delay * 1000;
          item.retries = (item.retries || 0) + 1;
        }
        if (gmailId) item.gmailId = gmailId;
        if (hint) item.error25 = hint;
        item.updated = Date.now();
        actual.rev++;
        save();
      }
    } finally {
      busy = false;
    }
  }
  function recover() {
    const box = getDb().notices24;
    if (!box) return;
    for (const q of box.queue)
      if (q.status === 'sending') {
        q.status = 'unknown';
        box.rev++;
      }
  }
  return { available, tick, recover };
}
module.exports = delivery;
