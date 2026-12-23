// Các thao tác mô phỏng cá nhân. Máy chủ tự kiểm tra quyền với mọi thay đổi sổ chung.
const Access = (() => {
  const info = window.REVORA_PREVIEW?.info() || JSON.parse(document.getElementById('sessionInfo').textContent);
  if (!info?.user) {
    location.replace('portal.html');
    return null;
  }
  const { user, tag, roles } = info;
  const admin = user.role === 'admin',
    manager = admin || user.role === 'manager';
  const catalog = [
    'new run enterBike demoRide',
    'meeting meet',
    'sale',
    'crm warranty depot',
    'campaign launch promo',
    'finance tax report export copyBill',
    'training train break',
    'check',
    'workshop assign priority hold',
    'stock smart buy refill',
    'wash',
    'quality pass redo qcMode',
  ].map((s) => s.split(' '));
  const adminActions = 'reset config saveConfig zalo copy openZalo admin'.split(' ');
  const management =
    'lineToggle paintLine takeProduct solar wind plan feedLine manualLine approveLine maintain makeLine machinePlay machineAuto machineOnce maintenance stopUnit ot auto rush lineCSV'.split(
      ' ',
    );
  function can(a, v) {
    if (adminActions.includes(a)) return admin;
    if (manager) return true;
    if (management.includes(a)) return false;
    const mine = user.role === 'staff' ? user.dept : -1;
    if (a === 'create')
      return ['new', 'sale', 'check', 'wash'].some((p) => catalog[mine]?.includes(p) && panel === p);
    if (['liftUp', 'liftDown', 'liftAuto'].includes(a)) return mine === +v && mine >= 7;
    if (['target', 'send'].includes(a)) return mine !== -1;
    const required = catalog.findIndex((group) => group.includes(a));
    return required === -1 || mine === required;
  }
  async function verify() {
    if (document.hidden) return;
    try {
      const res = await fetch('/api/me', { cache: 'no-store' });
      if (!res.ok || (await res.json()).tag !== tag) location.replace('/');
    } catch {
      location.replace('/');
    }
  }
  async function logout() {
    if (window.REVORA_PREVIEW) return location.assign('index.html?r=account');
    try {
      const resp = await fetch('/api/logout', {
        method: 'POST',
        body: '{}',
        headers: { 'Content-Type': 'application/json', 'X-Revora-Session': tag },
      });
      if (resp.ok || [401, 409].includes(resp.status)) location.replace('/');
      else toast('Không đăng xuất được, hãy thử lại.');
    } catch {
      toast('Không kết nối được máy chủ.');
    }
  }
  if (!window.REVORA_PREVIEW) {
    setInterval(verify, 10000);
    document.addEventListener('visibilitychange', verify);
    window.addEventListener('pageshow', verify);
  }
  return {
    user,
    roles,
    tag,
    can,
    admin,
    logout,
    attr: (a, v) => (can(a, v) ? '' : 'disabled aria-disabled="true"'),
  };
})();
