// Kết nối từ máy chạy REVORA. Thông tin đăng nhập Google chỉ nhập trên trang của Google.
const GmailPanel26 = (() => {
  const send = (action, opts = {}) => api('gmail26', { action, ...opts });
  const act = (key, label, cl = '') =>
    `<button type="button" class="${cl}" data-gmail="${key}">${label}</button>`;
  const ext = (href, label) =>
    `<a href="https://${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
  const icon = `<svg viewBox="0 0 32 24" width="33" height="27" aria-hidden="true"><path fill="#4285f4" d="M0 6L6 10V24H2Q0 24 0 22Z"/><path fill="#34a853" d="M32 6L26 10V24H30Q32 24 32 22Z"/><path fill="#fbbc04" d="M26 2Q32 -3 32 4V7L26 12Z"/><path fill="#ea4335" d="M6 2L16 9L26 2V12L16 19L6 12Z"/><path fill="#c5221f" d="M6 2Q0 -3 0 4V7L6 12Z"/></svg>`;
  const guide = `<details class="g-guide"><summary>Tạo tệp kết nối Google lần đầu</summary><ol>
  <li>Mở ${ext('console.cloud.google.com/projectcreate', 'Google Cloud')}, tạo hoặc chọn dự án REVORA MOTO. Bật ${ext('console.cloud.google.com/apis/library/gmail.googleapis.com', 'Gmail API')}.</li>
  <li>Vào ${ext('console.cloud.google.com/auth/overview', 'Google Auth Platform')}. Nhập tên ứng dụng và email hỗ trợ. Với Gmail cá nhân, chọn <b>External</b>. Trong <b>Audience → Test users</b>, thêm địa chỉ gửi của gara.</li>
  <li>Vào ${ext('console.cloud.google.com/auth/scopes', 'Data Access')}, thêm <b>gmail.send</b>, <b>openid</b> và <b>userinfo.email</b>.</li>
  <li>Vào ${ext('console.cloud.google.com/auth/clients', 'Clients')} → <b>Create client → Desktop app → Download JSON</b>. Chỉ dùng tệp của dự án do bạn quản lý.</li>
  </ol><p>Chế độ Testing cần cấp lại quyền sau 7 ngày. Đừng chia sẻ tệp JSON.</p></details>`;
  function page() {
    portalShell(
      'Kết nối Gmail',
      'Gửi thông báo từ hộp thư của gara.',
      '<section class="g26" aria-live="polite"></section>',
    );
    mount(el('.g26'));
  }
  function dialog(back) {
    editor('Kết nối Gmail', '<section class="g26" aria-live="polite"></section>');
    dlg.scrollTop = 0;
    mount(dlg.querySelector('.g26'), back);
  }
  async function mount(container, back) {
    if (!container || demo || me?.user.role !== 'admin') return;
    let stopped = false,
      busy = false,
      attempt = '',
      pollTimer;
    const $ = (q) => container.querySelector(q);
    const alive = () => !stopped && container.isConnected && (!back || dlg.open);
    const cancel = () => {
      clearTimeout(pollTimer);
      if (attempt) send('cancel', { id: attempt }).catch(() => {});
      attempt = '';
    };
    if (back)
      dlg.addEventListener(
        'close',
        () => {
          stopped = true;
          cancel();
        },
        { once: true },
      );
    const title = (g) =>
      `<div class="g-id"><div>${icon}</div><section><strong>${esc(g.sender || (g.connected ? 'Gmail của gara' : 'Hộp thư gửi'))}</strong><small>${g.connected ? 'Đã lưu kết nối' : 'Chưa kết nối'}</small></section><i class="${g.connected ? 'linked' : ''}"></i></div>`;
    const backBtn = back ? act('back', '← Về người nhận', 'g-sub') : '';
    const recipients = (g) =>
      g.recipients.length
        ? `<div class="g-people">
    <strong>Nhận tin tự động</strong><p>Chọn địa chỉ đã được phép nhận tin khi hoàn thành công việc hoặc sửa xong xe. Chỉ áp dụng cho sự kiện mới của hồ sơ đã chọn.</p>
    <div class="g-list">${g.recipients.map((r) => `<label><input type="checkbox" value="${esc(r.id)}"><span>${esc(r.name)} · ${esc(r.pid)}<small>${esc(r.to)}</small></span></label>`).join('')}</div>
    ${g.connected ? act('enable', 'Bật cho người đã chọn', 'g-sub') : '<small>Lựa chọn sẽ được áp dụng khi đăng nhập thành công.</small>'}</div>`
        : '';
    async function render(note = '', err = false) {
      if (!alive()) return;
      busy = true;
      container.innerHTML = '<p role="status">Đang đọc kết nối…</p>';
      try {
        const g = await send('status');
        if (!alive()) return;
        const file = `<label class="g-file">Tệp OAuth Desktop app<input type="file" accept=".json,application/json" aria-label="Chọn tệp JSON"></label>`;
        const manage = g.managed
          ? '<p>Máy chủ dùng biến môi trường REVORA_GOOGLE_*. Xóa cả ba biến và khởi động lại để quản lý tại đây.</p>'
          : g.clientReady
            ? '<details><summary>Đổi tệp ứng dụng Google</summary>' + file + '</details>'
            : guide + file;
        container.innerHTML = `<article class="g-card">${title(g)}
          <div class="g-metrics"><div><b>${g.enabled}</b> Địa chỉ đã bật</div><div><b>${g.pending}</b> Thư đang chờ</div></div>
          <div class="g-note ${err ? 'g-err' : ''}" role="status" ${note ? '' : 'hidden'}>${esc(note)}</div>
          ${manage}
          ${g.pending && !g.managed ? '<p><b>Lưu ý</b> · Thư đang chờ sẽ được gửi từ tài khoản đã kết nối. Kiểm tra người nhận trước khi đổi tài khoản.</p>' : ''}
          ${!g.connected && !g.managed ? recipients(g) : ''}
          <p>Google xác nhận địa chỉ và cấp quyền gửi thư. REVORA không đọc hộp thư của bạn.</p>
          <div class="g-actions">${g.managed ? '' : act('connect', g.connected ? 'Đăng nhập lại với Google' : 'Đăng nhập với Google', 'g-primary') + (g.connected ? act('disconnect', 'Ngắt kết nối', 'g-sub') : '')}${backBtn}</div>
          ${g.connected ? recipients(g) : ''}
          <details><summary>Kiểm tra và quản lý gửi thư</summary>
          <p>Vào Dự án → mở hồ sơ → Thêm thông tin người nhận. Chọn Gửi thử, sau đó Làm mới để kiểm tra lịch sử. Chỉnh từng người trong Cài đặt gửi.</p>
          <p>Dự án mẫu không gửi tự động. Hãy giữ máy chủ chạy khi sử dụng. Nếu Google hết quyền, hãy đăng nhập lại.</p>
          ${ext('myaccount.google.com/connections', 'Quản lý quyền trên Google')}</details>
        </article>`;
      } catch (e) {
        container.innerHTML = `<article class="g-card"><p class="g-err">${esc(warn(e))}</p>${act('reload', 'Thử lại')} ${backBtn}</article>`;
      } finally {
        busy = false;
      }
    }
    function error(message) {
      const n = $('.g-note');
      if (!n) return;
      n.textContent = message;
      n.classList.add('g-err');
      n.hidden = false;
      n.scrollIntoView({ block: 'nearest' });
    }
    const chosen = () => Array.from(container.querySelectorAll('.g-list input:checked'), (i) => i.value);
    async function poll(id) {
      if (!alive() || attempt !== id) {
        if (attempt === id) cancel();
        return;
      }
      try {
        const res = await send('poll', { id });
        if (attempt !== id) return;
        if (res.state === 'waiting') {
          pollTimer = setTimeout(() => poll(id), 1200);
          return;
        }
        attempt = '';
        if (res.state === 'connected')
          await render('Đã kết nối. Thông báo tự động đã sẵn sàng cho các địa chỉ được bật.');
        else await render(res.message || 'Chưa kết nối được Google.', true);
      } catch (e) {
        if (attempt === id) {
          cancel();
          await render(warn(e), true);
        }
      }
    }
    container.onclick = async (e) => {
      const key = e.target.closest('[data-gmail]')?.dataset.gmail;
      if (!key || busy) return;
      if (key === 'back') {
        cancel();
        stopped = true;
        return back();
      }
      if (key === 'reload') return render();
      if (key === 'cancel') {
        const id = attempt;
        attempt = '';
        clearTimeout(pollTimer);
        try {
          await send('cancel', { id });
        } catch {}
        return render();
      }
      let tab;
      busy = true;
      try {
        const ids = chosen();
        if (key === 'enable') {
          if (!ids.length) return error('Chọn ít nhất một người nhận.');
          await send('enable', { recipients: ids });
          return await render('Đã bật thông báo cho ' + ids.length + ' địa chỉ theo hồ sơ.');
        }
        if (key === 'disconnect') {
          if (
            !window.confirm(
              'Dừng gửi từ máy này? Cấu hình ứng dụng và danh sách người nhận được giữ lại. Thư đang chờ có thể gửi khi kết nối lại.',
            )
          )
            return;
          await send('disconnect');
          return await render(
            'Đã ngắt trên máy này. Để thu hồi quyền trên Google, mở Quản lý quyền trên Google bên dưới.',
          );
        }
        if (key !== 'connect') return;
        const file = $('input[type=file]')?.files[0];
        if (!file && !$('details .g-file'))
          return error('Hãy chọn tệp JSON tải từ Google Cloud trong lần kết nối đầu tiên.');
        if (file && file.size > 65536) return error('Tệp quá lớn. Kiểm tra tệp OAuth Desktop app.');
        tab = window.open('about:blank', '_blank');
        if (tab) {
          tab.opener = null;
          tab.document.body.textContent = 'Đang mở Google…';
        }
        let client;
        if (file) {
          let parsed;
          try {
            parsed = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
          } catch {}
          if (!parsed?.installed?.client_id || !parsed.installed.client_secret)
            throw Error('Hãy chọn tệp JSON OAuth loại Desktop app.');
          client = { client_id: parsed.installed.client_id, client_secret: parsed.installed.client_secret };
        }
        const result = await send('begin', { client, recipients: ids });
        attempt = result.id;
        if (!alive()) {
          cancel();
          tab?.close();
          return;
        }
        if (!/^http:\/\/127\.0\.0\.1:\d+\/connect\/[\w-]+$/.test(result.url))
          throw Error('Địa chỉ kết nối không hợp lệ.');
        container.innerHTML = `<article class="g-card">${icon}<h3>Chờ bạn đăng nhập Google</h3>
          <p>Trong thẻ Google, chọn địa chỉ gửi của gara và cấp quyền. Giữ trang này mở, kết quả sẽ tự cập nhật.</p>
          <a target="_blank" rel="noopener noreferrer" href="${esc(result.url)}">Mở Google nếu thẻ chưa xuất hiện ↗</a>
          <div class="g-actions">${act('cancel', 'Hủy kết nối', 'g-sub')}</div></article>`;
        if (tab && !tab.closed) tab.location.replace(result.url);
        poll(attempt);
      } catch (e) {
        tab?.close();
        if (attempt) {
          cancel();
          await render(warn(e), true);
        } else error(warn(e));
      } finally {
        busy = false;
      }
    };
    await render();
  }
  return { page, dialog };
})();
