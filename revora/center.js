// Cửa sổ điều hành dùng lại chính ca gara và phiên đăng nhập hiện tại.
// Tách CSS quản trị khỏi bản đồ, không cần nhúng trang hoặc nới chính sách iframe.
const Center = (() => {
  const modal = document.getElementById('center');
  if (!modal) return null;
  const host = document.getElementById('centerHost');
  const scope = host.attachShadow({ mode: 'open' });
  scope.append(document.getElementById('centerContent').content.cloneNode(true));
  const pageTitle = document.title;
  const backBtn = document.getElementById('backToMap');
  let path = '',
    section = '',
    previousHash = '',
    ticket = 0;
  const url = (to) => '#hub' + to.replace('#', '/');
  const active = () => modal.open;
  const closeEditor = () => {
    const editor = scope.querySelector('#editor');
    if (editor.open) editor.close();
  };
  function close(room) {
    if (!active()) return;
    ticket++;
    closeEditor();
    modal.close();
    document.title = pageTitle;
    history.replaceState(
      null,
      '',
      location.pathname + location.search + (room == null ? previousHash : '#zone-' + room),
    );
    if (room != null && zones[room]) dispatch('zone', room);
    window.dispatchEvent(new Event('resize'));
  }
  async function go(to) {
    const [next, part = ''] = to.split('#');
    if (next === '/garage') {
      const n = /^zone-(\d+)$/.exec(part);
      return close(n ? Number(n[1]) : null);
    }
    if (!['/work', '/account', '/admin', '/business', '/team'].includes(next)) return;
    if (
      (next === '/team' && !['admin','manager','staff'].includes(Access.user.role)) ||
      (next === '/admin' && !Access.admin) ||
      (next === '/business' && !['admin', 'manager'].includes(Access.user.role))
    ) {
      if (!active()) toast('Bạn không có quyền mở khu vực này.');
      return;
    }
    const seq = ++ticket;
    if (!active()) {
      previousHash = location.hash.startsWith('#hub/') ? '' : location.hash;
      save();
      modal.showModal();
      backBtn.focus();
    }
    closeEditor();
    path = next;
    section = part;
    history.replaceState(null, '', url(to));
    scope.querySelector('#app').innerHTML = '<p class="loading" role="status">Đang mở bảng điều hành…</p>';
    host.scrollTop = 0;
    try {
      if (!me) me = await api('me');
      if (!me.user || me.user.id !== Access.user.id) {
        location.reload();
        return;
      }
      if (seq !== ticket) return;
      await loadPage(seq);
    } catch (err) {
      if (ticket !== seq) return;
      const line = scope.querySelector('#app');
      line.innerHTML = '<p class="loading"></p>';
      line.firstElementChild.textContent = warn(err);
    }
  }
  backBtn.addEventListener('click', () => close());
  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  scope.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#hub/"]');
    if (!link) return;
    e.preventDefault();
    go(
      link
        .getAttribute('href')
        .slice(4)
        .replace(/^\/(\w+)\//, '/$1#'),
    );
  });
  function restore() {
    const match = /^#hub\/(business|admin|account|work|team)(?:\/([a-z0-9]+))?$/.exec(location.hash);
    if (match) go('/' + match[1] + (match[2] ? '#' + match[2] : ''));
  }
  return {
    scope,
    url,
    go,
    close,
    active,
    restore,
    get path() {
      return path;
    },
    get section() {
      return section;
    },
    get ticket() {
      return ticket;
    },
  };
})();
