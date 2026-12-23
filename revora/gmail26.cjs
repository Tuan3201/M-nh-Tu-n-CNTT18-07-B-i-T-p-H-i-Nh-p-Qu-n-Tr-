// Adapter cho bản Node chạy trên máy người quản trị. Không trả khóa hoặc token về giao diện.
'use strict';
const OAuth = require('./gmail25.cjs');
const Notice = require('./notice24.js');
const fs = require('node:fs'),
  path = require('node:path'),
  { randomUUID } = require('node:crypto');
module.exports = function gmail26({ dir, getDb, request, log, deny }) {
  const file = path.join(dir, 'gmail-client26.json');
  const managed = OAuth.fields.some((k) => process.env[k]);
  const env = { ...OAuth.settings(dir) };
  const connected = () => OAuth.fields.every((k) => !!env[k]);
  const read = (f) => {
    try {
      return JSON.parse(fs.readFileSync(f, 'utf8'));
    } catch {
      return null;
    }
  };
  let sender = (!managed && connected() && read(OAuth.target(dir))?.sender) || '';
  function app() {
    if (connected())
      return { client_id: env.REVORA_GOOGLE_CLIENT_ID, client_secret: env.REVORA_GOOGLE_CLIENT_SECRET };
    return read(file);
  }
  function validClient(c) {
    return (
      c &&
      typeof c.client_id === 'string' &&
      /^[\w.-]{1,255}\.apps\.googleusercontent\.com$/.test(c.client_id) &&
      typeof c.client_secret === 'string' &&
      /^[\x21-\x7e]{1,500}$/.test(c.client_secret)
    );
  }
  let flow;
  const active = () => flow?.state === 'waiting';
  function shutdown() {
    if (active()) flow.controller.abort();
    flow = null;
  }
  function stats() {
    const b = getDb().notices24;
    const people = (b?.people || []).filter((p) => p.channel === 'gmail');
    const queue = (b?.queue || []).filter((q) => q.channel === 'gmail');
    return {
      connected: connected(),
      managed,
      clientReady: !managed && !!validClient(app()),
      sender,
      enabled: people.filter((p) => p.auto).length,
      pending: queue.filter((q) => q.status === 'pending').length,
      sending: queue.some((q) => q.status === 'sending'),
      recipients: people
        .filter(
          (p) =>
            !p.auto &&
            Notice.validEmail(p.to) &&
            !getDb().team20?.projects.some((x) => x.id === p.pid && x.sample),
        )
        .map(({ id, pid, name, to }) => ({ id, pid, name, to })),
    };
  }
  function selected(body) {
    const items = body.recipients || [];
    if (
      !Array.isArray(items) ||
      items.some((id) => typeof id !== 'string') ||
      new Set(items).size !== items.length
    )
      deny(400, 'Danh sách người nhận không hợp lệ.');
    const list = stats().recipients.filter((p) => items.includes(p.id));
    if (items.length !== list.length) deny(409, 'Danh bạ đã thay đổi. Mở lại kết nối.');
    return list;
  }
  function enable(list, sess) {
    const db = getDb(),
      b = db.notices24;
    for (const record of list) {
      const p = b?.people.find(
        (x) => x.id === record.id && x.channel === 'gmail' && x.pid === record.pid && x.to === record.to,
      );
      if (!p || p.auto) continue;
      Object.assign(p, {
        auto: true,
        scope: 'complete',
        by: sess.id,
        since: Date.now(),
        seen: Notice.events(db, p.pid).map((e) => e.id),
      });
      b.rev++;
    }
  }
  async function handle(b, sess, valid, username) {
    const action = b.action;
    if (action === 'status') return stats();
    if (action === 'poll') {
      if (!flow || flow.owner !== sess || b.id !== flow.id)
        deny(409, 'Phiên đã kết thúc. Kiểm tra lại kết nối.');
      return { state: flow.state, message: flow.message };
    }
    if (action === 'cancel') {
      if (!flow || flow.owner !== sess || flow.id !== b.id) deny(409, 'Phiên không khớp.');
      shutdown();
      return stats();
    }
    if (action === 'enable') {
      if (!connected()) deny(409, 'Hãy kết nối Gmail trước.');
      const list = selected(b);
      if (!list.length) deny(400, 'Hãy chọn người nhận.');
      enable(list, sess);
      log(username, 'Bật thông báo Gmail', list.length + ' địa chỉ theo hồ sơ');
      return stats();
    }
    if (managed)
      deny(
        409,
        'Gmail đang dùng biến môi trường. Bỏ các biến REVORA_GOOGLE_* và khởi động lại trước khi cấu hình qua giao diện.',
      );
    if (active() && !flow.valid()) shutdown();
    if (active()) deny(409, 'Có một phiên Google đang mở. Hoàn tất hoặc hủy phiên đó trước.');
    if (stats().sending) deny(409, 'Đang gửi thư. Vui lòng chờ rồi thử lại.');
    if (action === 'disconnect') {
      const existing = app();
      if (validClient(existing)) OAuth.save(dir, existing, file);
      fs.rmSync(OAuth.target(dir), { force: true });
      for (const k of OAuth.fields) delete env[k];
      sender = '';
      shutdown();
      log(username, 'Ngắt Gmail trên máy chủ');
      return stats();
    }
    if (action !== 'begin') deny(400, 'Thao tác không hợp lệ.');
    const client = b.client === undefined ? app() : b.client;
    if (!validClient(client)) deny(400, 'Cần tệp OAuth Desktop app hợp lệ từ Google Cloud.');
    const list = selected(b);
    const f = (flow = {
      id: randomUUID(),
      owner: sess,
      valid,
      state: 'waiting',
      controller: new AbortController(),
    });
    return new Promise((resolve, reject) => {
      OAuth.authorize(client, {
        signal: f.controller.signal,
        exchange: request,
        openUrl: (url) => resolve({ url, id: f.id }),
        onGrant: (config) => {
          if (f !== flow || !valid() || stats().sending) throw Error();
          OAuth.save(dir, config);
          for (const key of OAuth.fields) env[key] = config[key];
          sender = config.sender;
          enable(list, sess);
          log(
            username,
            'Kết nối Gmail',
            list.length ? 'Bật thêm thông báo theo ' + list.length + ' hồ sơ' : 'Google OAuth',
          );
          f.state = 'connected';
        },
      }).catch((e) => {
        f.state = 'failed';
        f.message = e.message;
        reject(Object.assign(Error('Không mở được kết nối Google. Hãy thử lại.'), { status: 400 }));
      });
    });
  }
  return { handle, shutdown, env };
};
