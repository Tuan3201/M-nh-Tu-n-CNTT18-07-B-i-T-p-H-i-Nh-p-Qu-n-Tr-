// Người chơi dùng hình người cùng bộ xương với đội ngũ NPC. Đồng bộ vị trí tách khỏi phiên bản phiếu.
const Life17 = (() => {
  const hud = $('#life17'),
    q = (s) => hud.querySelector(s),
    keys = new Set(),
    peers = new Map(),
    eye = new T.PerspectiveCamera(62, 1, 0.08, 320);
  let active = false,
    root,
    player,
    x = -22.5,
    z = 6.75,
    angle = 0,
    first = false,
    walk = 0,
    ride = '',
    held = 0,
    sitting = false,
    vehicles17,
    gate,
    crane,
    sky,
    arm,
    lamp,
    lamps = [],
    time = 0,
    cameraMode = '',
    lighting = 'day',
    fog = false,
    autoView = 0,
    flash = '',
    nearest,
    cache,
    room = 0,
    chatText = '',
    sending = false,
    stamp = 0,
    lastStep = 0,
    soundOn = false,
    ac,
    rideId = 29,
    load = false,
    mission = false,
    lifted = false,
    headlight,
    velocity = 0;
  const roles = ['Sổ công việc', 'Cờ lê', 'Thùng hàng', 'Chìa khóa'],
    vehiclesName = { lift: 'Xe nâng', truck: 'Xe tải', bike: 'Mô tô' },
    button = (k, t) => '<button data-life="' + k + '">' + t + '</button>';
  function sound() {
    if (!window.AudioContext || !Motor181.unlock()) return;
    ac ??= new AudioContext();
    ac.resume();
    soundOn = !soundOn;
    if (!soundOn) motor(0);
  }
  function motor(v, id = 0, pipe = false, force = null) {
    if (!v || !soundOn || document.hidden) {
      Motor181.stop('garage');
      return;
    }
    if (Motor181.begin('garage', id, pipe)) {
      const p = Motor181.profiles[id],
        fraction = Math.min(1, v / p.limit);
      Motor181.update('garage', v, force ?? fraction, fraction);
    }
  }
  function ambient() {
    if (
      !soundOn ||
      S.paused ||
      document.hidden ||
      (S.net && active) ||
      $('#living18').open ||
      $('#lab17').open ||
      Drive.opened
    ) {
      motor(0);
      return;
    }
    const trial = !S.net && testFleet().find((b) => b.road.v > 0.08);
    const j = S.jobs.find(
      (o) =>
        o.flow?.stage === 'ride' || (o.status === 'booked' && o.flow?.stage === 'off' && o.flow.time < 3),
    );
    if (!j && !trial) {
      motor(0);
      return;
    }
    const id = trial ? trial.model : (j.design?.model ?? modelId(j.bike));
    const p = Motor181.profiles[id],
      f = trial ? Math.min(0.86, trial.road.v / 30) : Math.min(0.45, (j.flow.driveSpeed || 1.7) / 11);
    motor(p.idle + (p.limit - p.idle) * f, id, trial ? false : j.mods?.pipe, 0.24);
  }
  function beep(freq, vol = 0.03, len = 0.08) {
    if (!soundOn) return;
    const source = ac.createOscillator(),
      en = ac.createGain();
    source.type = 'sine';
    source.connect(en);
    en.connect(ac.destination);
    source.frequency.value = freq;
    en.gain.setValueAtTime(vol, ac.currentTime);
    en.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + len);
    source.start();
    source.stop(ac.currentTime + len);
  }
  function avatar(dept, who) {
    const t = team[dept * 3],
      o = group(scene),
      hips = t.hips.clone(true),
      a = [],
      b = [];
    t.hips.traverse((v) => a.push(v));
    hips.traverse((v) => b.push(v));
    o.add(hips);
    hips.visible = true;
    const limbs = t.limbs.map((l) =>
      Object.fromEntries(['upper', 'knee', 'arm', 'elbow'].map((n) => [n, b[a.indexOf(l[n])]])),
    );
    limbs.forEach(({ arm }, i) => {
      arm.visible = true;
      b[a.indexOf(t.limbs[i].prop)].visible = false;
    });
    const hand = group(limbs[1].elbow, 0, -0.32, 0.04),
      items = roles.map(() => group(hand));
    box(items[0], 0, 0, 0.11, 0.38, 0.052, 0.48, 0x105293);
    box(items[0], 0, 0.032, 0.1, 0.343, 0.02, 0.416, white);
    cyl(items[1], 0, 0.16, 0, 0.035, 0.52, iron);
    cyl(items[1], 0, 0.41, 0, 0.092, 0.053, gold, 'z');
    box(items[2], -0.37, 0.05, 0.21, 0.74, 0.46, 0.56, 0xb87543);
    box(items[2], -0.37, 0.05, 0.21, 0.12, 0.47, 0.57, 0xfec36b);
    cyl(items[3], 0, 0.065, 0, 0.06, 0.04, blue, 'z');
    box(items[3], 0, -0.04, 0, 0.045, 0.17, 0.033, gold);
    shadow(o, 0, 0, 1.65, 1.13);
    if (who) board(o, 0, 2.79, 0, 2.55, 0.54, who.slice(0, 24), '', '#0b6378');
    return { o, hips, limbs, items, head: b[a.indexOf(t.head)], lids: b[a.indexOf(t.lids)] };
  }
  function pose(p, a, moving, sit, carry, t) {
    p.o.rotation.y = a;
    p.lids.visible = time % 3.2 < 0.13;
    p.head.rotation.y = Math.sin(time * 0.91) * 0.12;
    p.head.rotation.x = 0.07 + moving * 0.12;
    p.hips.position.y =
      (sit ? 0.58 : 0.86) + Math.abs(Math.sin(t)) * 0.064 * moving + 0.012 * Math.sin(time * 2);
    p.items.forEach((v, i) => (v.visible = i === carry));
    p.limbs.forEach(({ upper, knee, arm, elbow }, i) => {
      const stride = Math.sin(t + i * Math.PI) * moving;
      upper.rotation.x = sit ? -1.5 : stride * 0.6;
      knee.rotation.x = sit ? 1.42 : Math.max(0.045, -Math.cos(t + i * Math.PI) * moving * 0.82);
      arm.rotation.x = carry === 2 || (i === 1 && carry >= 0) ? -0.83 : -stride * 0.52;
      elbow.rotation.x = carry === 2 || (i === 1 && carry >= 0) ? -0.91 : -0.19;
    });
  }
  function environment() {
    root = group(scene);
    const props = group(root);
    // Cổng cuốn, cầu trục và cánh tay robot phía đông.
    gate = group(root, -29.7, 0, 6.75);
    for (let s of [-1, 1]) box(props, -29.7, 2, 6.75 + s * 2.23, 0.35, 4, 0.31, 0x253f54);
    box(props, -29.7, 4.11, 6.75, 0.55, 0.4, 5.1, teal);
    for (let i = 0; i < 12; i++) box(gate, 0, 0.16 + i * 0.315, 0, 0.145, 0.29, 4.17, i === 1 ? gold : iron);
    merge(gate);
    for (const s of [-1, 1]) box(props, 32.6, 3, -1 + s * 6, 0.35, 6, 0.35, gold);
    box(props, 32.6, 6, -1, 0.52, 0.52, 12.7, gold);
    crane = group(root, 32.6, 5.5, 0);
    box(crane, 0, 0, 0, 1.4, 0.76, 1.26, 0xf3851d);
    cyl(crane, 0, -1.45, 0, 0.042, 2.39, ink);
    box(crane, 0, -2.9, 0, 1.88, 1, 1.42, 0xcb9755);
    arm = group(root, 31.7, 0.33, 10);
    cyl(arm, 0, 0.1, 0, 0.69, 0.45, iron);
    line(arm, [0, 0.31, 0], [0.84, 2, 0], 0.23, 0xf88a22);
    cyl(arm, 0.84, 2, 0, 0.37, 0.62, ink, 'z');
    line(arm, [0.84, 2, 0], [2.18, 1.53, 0], 0.18, gold);
    box(arm, 2.18, 1.32, 0, 0.36, 0.52, 0.36, iron);
    // Mặt nước, lan can và đường dạo phía bắc.
    box(props, 0, -0.125, -29, 47, 0.25, 10, 0x288998);
    for (let i = 0; i < 28; i++)
      box(
        props,
        Math.sin(i * 4.2) * 21,
        0.01,
        -29 + Math.sin(i * 7) * 4,
        0.7 + (i % 4),
        0.012,
        0.09,
        0x68c9d2,
      );
    for (let i = -9; i <= 9; i++) {
      const y = 0.13 + 1.8 * Math.cos(i * 0.161);
      box(props, 0, y, -29 + i, 5, 0.33, 1.12, wood);
      for (let s of [-1, 1]) {
        box(props, s * 2.44, y + 0.61, -29 + i, 0.109, 1.16, 0.12, iron);
        box(props, s * 2.44, y + 1.19, -29 + i, 0.154, 0.113, 1.12, teal);
      }
    }
    for (let i = -4; i <= 4; i++)
      for (const s of [-1, 1]) {
        const X = i * 6.85,
          Z = s * 22.23;
        if (i) {
          cyl(props, X, 1, Z, 0.15, 2.8, wood);
          orb(props, X, 2.64, Z, 1.08, 1.44, 1.16, i % 2 ? 0x289876 : 0x4dbf85);
        }
        cyl(props, X + 2, 1.47, Z, 0.056, 3, iron);
        lamps.push(orb(root, X + 2, 3, Z, 0.23, 0.31, 0.23, white));
      }
    merge(props);
    headlight = new T.SpotLight(0xe7f7ff, 0, 14, 0.43, 0.46, 1);
    root.add(headlight, headlight.target);
    lamp = new T.PointLight(0xffddaa, 0, 13);
    root.add(lamp);
    vehicles17 = group(scene);
  }
  function rideModel(kind) {
    vehicles17.traverse((o) => {
      if (o.geometry?.attributes.color) o.geometry.dispose();
    });
    vehicles17.clear();
    if (!kind) return;
    const base = group(vehicles17);
    if (kind === 'bike') {
      base.rotation.y = -Math.PI / 2;
      bikeBody(base, rideId);
      merge(base);
      return;
    }
    const truck = kind === 'truck';
    box(base, 0, 0.57, 0, 1.65, 0.57, truck ? 3.3 : 2.15, truck ? blue : gold);
    for (const s of [-1, 1])
      for (const r of [-1, 1]) cyl(base, s * 0.83, 0.38, r * (truck ? 1.07 : 0.71), 0.382, 0.29, ink, 'x');
    for (let s of [-1, 1]) {
      box(base, 0.72 * s, 1.46, 0.65, 0.083, 1.79, 0.085, iron);
      box(base, 0.72 * s, 1.46, -0.32, 0.083, 1.79, 0.085, iron);
      box(base, 0.6 * s, 0.83, truck ? 1.68 : 1.12, 0.26, 0.15, 0.12, light(0xffecaf));
    }
    box(base, 0, 2.47, 0.15, 1.68, 0.13, 1.41, truck ? blue : gold);
    if (truck) box(base, 0, 1.3, -1, 1.65, 1, 1.25, iron);
    else {
      for (const s of [-1, 1]) {
        box(base, 0.52 * s, 1, 1.14, 0.1, 2, 0.12, iron);
        box(base, 0.52 * s, lifted ? 1.45 : 0.22, 1.65, 0.15, 0.085, 1.2, ink);
      }
    }
    if (load) box(base, 0, truck ? 2.2 : lifted ? 1.94 : 0.71, truck ? -1 : 1.66, 1.4, 0.87, 1.08, 0xae723f);
    merge(base);
  }
  function nearestZone() {
    const list = position.map((p, i) => [i, Math.hypot(p.x - x, p.z - z)]);
    return list.sort((a, b) => a[1] - b[1])[0][0];
  }
  function start() {
    if (active) return;
    Twin16.overview();
    cameraMode = '';
    active = true;
    keys.clear();
    first = false;
    player ??= avatar(Access.user.dept ?? (Access.user.role === 'customer' ? 3 : 1));
    player.o.visible = true;
    document.body.classList.add('living17');
    hud.hidden = false;
    hud.innerHTML =
      '<div class="ltop17"><b>REVORA LIFE　/　' +
      E(Access.user.name) +
      '</b><span id="goal17"></span>' +
      button('c', 'C · Góc nhìn') +
      button('v', 'V · Điều hành') +
      '</div>' +
      '<div class="lmap17"><canvas width="300" height="200"></canvas><span id="here17"></span></div>' +
      '<div class="lctrl17">' +
      button('e', 'E · Tương tác') +
      button('world18', 'WORLD') +
      button('f', 'F · Xe') +
      button('i', 'I · Túi đồ') +
      button('r', 'R · Ngồi') +
      button('t', 'T · Trò chuyện') +
      button('m', 'Âm thanh') +
      '</div>' +
      '<div class="lkeys17">' +
      ['a', 'w', 's', 'd', 'shift']
        .map((k, i) => '<button data-down="' + k + '">' + ['↶', '↑', '↓', '↷', 'Chạy'][i] + '</button>')
        .join('') +
      '</div><div id="ltask17"></div><div id="lbox17" hidden></div><div id="lsay17"></div>';
    info('W / S di chuyển · A / D xoay · Shift chạy · Tab bản đồ · E thao tác · V thoát');
    sync();
  }
  function info(s) {
    flash = s;
    if (q('#lsay17')) q('#lsay17').textContent = s;
  }
  function stop() {
    cameraMode = '';
    if (!active) return;
    active = false;
    velocity = 0;
    keys.clear();
    hud.hidden = true;
    document.body.classList.remove('living17');
    player.o.visible = false;
    if (vehicles17) vehicles17.visible = false;
    ride = '';
    load = lifted = false;
    held = 0;
    sitting = false;
    for (const p of peers.values()) p.o.visible = false;
    if (!window.REVORA_PREVIEW) api('life', { leave: true }).catch(() => {});
    motor(0);
    Twin16.overview();
    layout();
  }
  function popup(html) {
    q('#lbox17').hidden = false;
    q('#lbox17').innerHTML = button('close', '× Đóng') + html;
    keys.clear();
  }
  function act(k) {
    const panel = q('#lbox17');
    if (k === 'close' || (k === 'escape' && !panel.hidden)) {
      panel.hidden = true;
      return;
    }
    if (k === 'v' || k === 'escape') {
      stop();
      return;
    }
    if (k === 'tab') {
      q('.lmap17').classList.toggle('big17');
      return;
    }
    if (k === 'c') {
      first = !first;
      return;
    }
    if (k === 'm') {
      sound();
      info(soundOn ? 'Đã bật âm thanh' : 'Đã tắt âm thanh');
      return;
    }
    if (k === 't') {
      popup(
        '<h3>Liên lạc trong gara</h3><div id="messages17"></div><form><input maxlength="140" placeholder="Nhập tin…" required><button>Gửi</button></form>',
      );
      q('input').focus();
      return;
    }
    if (k === 'r') {
      if (ride === 'lift') {
        lifted = !lifted;
        rideModel(ride);
      } else sitting = !sitting;
      return;
    }
    if (k === 'i')
      return popup(
        '<h3>Túi đồ · ' +
          cache.lab.xp +
          ' XP</h3>' +
          roles.map((v, i) => button('item' + i, v)).join('') +
          button('item4', 'Cất đồ'),
      );
    if (k.startsWith('item')) {
      held = +k.slice(4);
      panel.hidden = true;
      return;
    }
    if (k === 'f') {
      if (ride) {
        if (load) return info('Giao hàng ở xưởng trước khi xuống xe.');
        ride = '';
        sitting = false;
        panel.hidden = true;
        motor(0);
        return;
      }
      return popup(
        '<h3>Chọn phương tiện thực hành</h3><select id="lifeMotor181" aria-label="Chọn mô tô">' +
          [true, false].map(big =>
            '<optgroup label="' + (big ? '1000cc' : 'Các dòng xe khác') + '">' +
            BK_N.map((n, i) => !!Motor181.profiles[i].litre === big ? opt(i, n, i === rideId) : '').join('') +
            '</optgroup>').join('') +
          '</select>' +
          Object.entries(vehiclesName)
            .map(([a, t]) => button('ride' + a, t))
            .join('') +
          '<p>Chạy trong hành lang. Tới kho số 10 và bấm E lấy hàng, đưa đến xưởng số 09 rồi bấm E. Phím R điều khiển càng nâng.</p>',
      );
    }
    if (k.startsWith('ride')) {
      ride = k.slice(4);
      if (ride === 'bike') {
        rideId = +q('#lifeMotor181').value;
        if (!soundOn) sound();
      }
      rideModel(ride);
      panel.hidden = true;
      sitting = false;
      return;
    }
    if (k === 'e') {
      if (ride && ride !== 'bike' && room === 9 && !load) {
        load = true;
        rideModel(ride);
        return info('Đã lấy kiện hàng. Tới xưởng 09 rồi bấm E.');
      }
      if (load && room === 8) {
        load = false;
        mission = true;
        rideModel(ride);
        beep(688);
        return info('Đã giao kiện thực hành. Mở phiếu tại xưởng để ghi nghiệp vụ.');
      }
      if (load) return info('Tới xưởng 09 để hạ hàng.');
      const local = cache.cases.filter((c) => Hub16.open(c) && Hub16.dep(c.state) === room);
      const npc = team
        .slice(0, 36)
        .map((p, i) => [i, p.o.position.distanceTo(player.o.position)])
        .filter(([i, d]) => d < 3 && team[i].o.visible)
        .sort((a, b) => a[1] - b[1])[0];
      popup(
        '<h3>' +
          E(zones[room].name) +
          '</h3>' +
          button('room', 'Vào phòng') +
          (npc ? button('npc' + npc[0], E(staff[npc[0]].name) + ' · ' + E(team[npc[0]].mode)) : '') +
          local.map((c) => button('job' + c.id, 'RV' + c.id + ' · ' + E(c.bike))).join('') +
          (room === 0 ? button('book', 'Tiếp nhận xe') : '') +
          (room === 9 ? button('stock', 'Xem kho') : '') +
          (room === 3 ? button('b1', 'Thang xuống B1') : '') +
          ([7, 8].includes(room) ? button('xray', 'X-RAY') : '') +
          '<p>' +
          E(zones[room].desc) +
          '</p>',
      );
      return;
    }
    stop();
    if (k === 'world18') Living18.open('world');
    else if (k === 'room') Desk16.mapAction('zone', room);
    else if (k.startsWith('job')) Desk16.pageTo('case', +k.slice(3));
    else if (k.startsWith('npc')) Living18.open('soul', 0, +k.slice(3));
    else if (k === 'stock' && Access.user.role !== 'customer') Desk16.erp17('stock');
    else if (k === 'book') Desk16.pageTo('book', 0);
    else if (k === 'xray') Control17.open('xray');
    else if (k === 'b1') {
      const c = cache.cases.find((v) => v.state === 'ready');
      if (c) Desk16.pageTo('case', c.id);
      else {
        setCamera('b1');
        target.set(basementShift + 37, 1, laneZ);
      }
    }
  }
  async function sync() {
    if (!active || sending) return;
    if (window.REVORA_PREVIEW) {
      if (q('#messages17'))
        q('#messages17').textContent = 'Dùng bản Node.js để trò chuyện giữa các tài khoản.';
      return;
    }
    const text = chatText;
    chatText = '';
    sending = true;
    try {
      const res = await api('life', { x, y: 0, z, angle, ride, text });
      if (!active) return;
      peers.forEach((p, id) => (p.o.visible = res.actors.some((a) => a.id === id)));
      for (const p of res.actors) {
        if (!peers.has(p.id)) peers.set(p.id, avatar(p.dept, p.name));
        const g = peers.get(p.id);
        if (!g.o.visible || !g.data) g.o.position.set(p.x, 0.07, p.z);
        g.o.visible = true;
        g.data = p;
      }
      if (q('#messages17'))
        q('#messages17').innerHTML =
          res.chat.map((m) => '<p><b>' + E(m.name) + '</b> ' + E(m.text) + '</p>').join('') ||
          'Chưa có tin nhắn.';
    } catch (e) {
      info(e.message);
    } finally {
      sending = false;
    }
  }
  setInterval(sync, 280);
  hud.addEventListener('submit', (e) => {
    e.preventDefault();
    chatText = q('input').value;
    q('input').value = '';
    sync();
  });
  hud.onclick = (e) => {
    const b = e.target.closest('[data-life]');
    if (b) act(b.dataset.life);
  };
  hud.onpointerdown = (e) => {
    const b = e.target.closest('[data-down]');
    if (b) {
      keys.add(b.dataset.down);
      b.setPointerCapture(e.pointerId);
    }
  };
  hud.onlostpointercapture =
    hud.onpointerup =
    hud.onpointercancel =
      (e) => keys.delete(e.target.dataset.down);
  for (const type of ['keydown', 'keyup'])
    window.addEventListener(
      type,
      (e) => {
        if (!active || e.ctrlKey || e.metaKey) return;
        const k = e.key.toLowerCase();
        if (e.target.matches('input,select') && k !== 'escape') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (type === 'keyup') {
          keys.delete(k);
          return;
        }
        if (['w', 'a', 's', 'd', 'shift'].includes(k)) keys.add(k);
        else if (!e.repeat && ['v', 'tab', 'e', 'c', 'i', 't', 'r', 'f', 'escape', 'm'].includes(k)) act(k);
      },
      true,
    );
  window.addEventListener('blur', () => keys.clear());
  function map() {
    const canvas = q('canvas'),
      g = canvas.getContext('2d');
    g.fillStyle = '#0b2038';
    g.fillRect(0, 0, 300, 200);
    g.font = 'bold 15px Arial';
    g.textAlign = 'center';
    position.forEach(({ x, z }, i) => {
      g.fillStyle = zones[i].color;
      g.fillRect(150 + x * 5 - 30, 100 + z * 5 - 24, 60, 48);
      g.fillStyle = '#fff';
      g.fillText(pad(i + 1), 150 + x * 5, 105 + z * 5);
    });
    g.save();
    g.translate(150 + x * 5, 100 + z * 5);
    g.rotate(-angle);
    g.fillStyle = '#ffec45';
    g.beginPath();
    g.moveTo(0, 10);
    g.lineTo(7, -6);
    g.lineTo(-7, -6);
    g.fill();
    g.restore();
    q('#here17').textContent = pad(room + 1) + ' · ' + zones[room].short;
    q('#goal17').textContent =
      (ride === 'bike' ? BK_N[rideId] : ride ? vehiclesName[ride] : roles[held] || 'Đi bộ') +
      '　/　' +
      cache.lab.xp +
      ' XP　/　' +
      (1 + [...peers.values()].filter((p) => p.o.visible).length) +
      ' người';
    const task = cache.cases.find(
      (c) => Hub16.open(c) && (Access.user.dept == null || Access.user.dept === Hub16.dep(c.state)),
    );
    q('#ltask17').textContent = load
      ? 'Giao kiện hàng → Xưởng 09'
      : task
        ? 'RV' + task.id + ' → ' + zones[Hub16.dep(task.state)].short + ' · ' + Hub16.states[task.state][0]
        : mission
          ? 'Đã hoàn tất bài vận chuyển'
          : 'Nhiệm vụ · Lấy kiện hàng bằng xe nâng ở kho 10';
  }
  function frame(dt) {
    time += dt;
    if (!root) environment();
    root.visible = !!S.net;
    if (!root.visible) {
      scene.fog = null;
      scene.background = null;
      return cam;
    }
    const down = cache?.lab.power === 'off';
    const shade17 = down
      ? 0x18243c
      : S.night
        ? 0x17315a
        : lighting === 'dusk'
          ? 0xfcac85
          : lighting === 'dawn'
            ? 0xffd9b3
            : 0xbde2f6;
    if (!sky) sky = new T.Color();
    scene.background = sky.set(shade17);
    if (fog) {
      scene.fog ??= new T.Fog(shade17, active ? 7 : 152, active ? 54 : 225);
      scene.fog.color.set(shade17);
      scene.fog.near = active ? 7 : 152;
      scene.fog.far = active ? 54 : 225;
    } else scene.fog = null;
    hemi.intensity = down ? 0.14 : S.night ? 0.52 : 0.92;
    sun.intensity = down ? 0.07 : S.night ? 0.33 : lighting === 'day' ? 0.85 : 0.64;
    sun.color.set(S.night ? 0x9ac4ff : lighting === 'day' ? 0xfff1e5 : 0xffb978);
    lamps.forEach((o) => (o.material = light(S.night && !down ? 0xffd790 : 0xbdced9)));
    const nearby = (active && x < -25) || S.jobs.some((j) => j.flow?.x < -23);
    gate.position.y += ((nearby ? 3.58 : 0) - gate.position.y) * (1 - Math.exp(-dt * 3));
    if (!down) {
      crane.position.z = Math.sin(time * 0.48) * 4.6;
      crane.position.y = 5.18 + Math.sin(time * 1.1) * 0.6;
      arm.rotation.y = Math.sin(time * 0.75) * 1.9;
    }
    if (rd && qualityMode !== 'lite' && time - stamp > (qualityMode === 'ultra' ? 0.065 : 0.32)) {
      stamp = time;
      rd.shadowMap.needsUpdate = true;
    }
    headlight.intensity = 0;
    lamp.intensity = S.night && !down ? 1.34 : 0;
    lamp.position.set(active ? x : aim.x, 3, active ? z : aim.z);
    if (!active) {
      if (cameraMode === 'drone') {
        goalYaw += dt * 0.146;
        goalTilt = 0.83;
      }
      if (cameraMode === 'cctv') {
        autoView += dt;
        if (autoView > 6) {
          autoView = 0;
          Twin16.zone((Math.max(focusZone, 0) + 1) % 12);
          goalTilt = 1.17;
        }
      }
      if (soundOn && S.jobs.some((j) => j.status === 'repair') && time - lastStep > 1.12) {
        beep(780, 0.017);
        lastStep = time;
      }
      return cam;
    }
    dt = Math.min(0.1, dt);
    for (const [i, a] of team.entries()) {
      if (i >= 36) continue;
      const near = Math.hypot(a.o.position.x - x, a.o.position.z - z) < 11;
      if (near) {
        a.hips.visible = true;
        if (a.far) a.far.g.visible = false;
      }
    }
    const desired = (+keys.has('w') - keys.has('s')) * (ride ? 9 : keys.has('shift') ? 5.4 : 2.9);
    velocity += (desired - velocity) * (1 - Math.exp(-dt * (ride ? 5 : 16)));
    const speed = Math.abs(velocity) < 0.025 ? 0 : velocity;
    angle += (+keys.has('a') - keys.has('d')) * dt * 1.94;
    const sx = Math.sin(angle),
      sz = Math.cos(angle),
      legal = (X, Z) => Math.abs(X) < 29.6 && Math.abs(Z) < 19.45 && !!walkable[cell(X, Z)];
    if (speed) sitting = false;
    if (legal(x + sx * speed * dt, z)) x += sx * speed * dt;
    if (legal(x, z + sz * speed * dt)) z += sz * speed * dt;
    walk += dt * speed * 2.8;
    if (ride && S.night && !down) {
      headlight.intensity = 2.4;
      headlight.position.set(x + sx * 1.6, 1.3, z + sz * 1.6);
      headlight.target.position.set(x + sx * 7, 0.1, z + sz * 7);
    }
    room = nearestZone();
    if (speed && !ride && time - lastStep > 0.29) {
      beep(103);
      lastStep = time;
    }
    if (ride === 'bike') {
      const p = Motor181.profiles[rideId],
        f = Math.min(0.74, Math.abs(speed) / 13);
      motor(p.idle + (p.limit - p.idle) * f, rideId, false, keys.has('w') ? 0.75 : 0.07);
    } else motor(ride ? 1100 + Math.abs(speed) * 215 : 0, ride === 'truck' ? 13 : 11);
    player.o.visible = !first;
    for (const a of team.slice(0, 36)) {
      const dx = x - a.o.position.x,
        dz = z - a.o.position.z;
      if (dx * dx + dz * dz < 10 && !a.work) {
        const diff = Math.atan2(dx, dz) - a.o.rotation.y;
        a.head.rotation.y += Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(diff), Math.cos(diff)))) * 0.84;
      }
    }
    player.o.position.set(x, ride ? (ride === 'bike' ? 0.66 : 0.95) : 0.07, z);
    player.blend =
      (player.blend || 0) +
      (Math.min(1, Math.abs(speed) / 2.6) - (player.blend || 0)) * (1 - Math.exp(-dt * 13));
    pose(player, angle, ride ? 0 : player.blend, !!ride || sitting, ride ? 4 : held, walk);
    vehicles17.visible = !!ride;
    vehicles17.position.set(x, 0.06, z);
    vehicles17.rotation.y = angle;
    for (const p of peers.values())
      if (p.o.visible) {
        const a = p.data,
          d = Math.hypot(a.x - p.o.position.x, a.z - p.o.position.z);
        p.o.position.lerp(new V(a.x, 0.07, a.z), 1 - Math.exp(-dt * 9));
        pose(p, a.angle, Math.min(1, d * 4), false, 4, time * 8);
      }
    eye.aspect = w / hh;
    eye.updateProjectionMatrix();
    const dist = first ? -0.18 : ride ? 6.9 : 4.65;
    eye.position.set(
      x - sx * dist,
      first ? 1.93 + player.o.position.y - (sitting ? 0.32 : 0) : ride ? 4.25 : 3.59,
      z - sz * dist,
    );
    eye.lookAt(x + sx * 2.6, first ? eye.position.y - 0.29 : 1.16, z + sz * 2.6);
    eye.updateMatrixWorld();
    map();
    return eye;
  }
  function mode(k) {
    cameraMode = k;
    autoView = 0;
    if (k === 'drone' || k === 'cctv') Twin16.overview();
    if (k === 'cctv') Twin16.zone(0);
    if (k === 'wide') setCamera('campus');
    if (k === 'film') {
      const c = Desk16.caseOf();
      if (c) Twin16.focus(c.id);
      else Twin16.zone(8);
      goalTilt = 0.32;
      zoom = 6.4;
    }
  }
  return {
    start,
    stop,
    frame,
    sound,
    motor,
    ambient,
    mode,
    sync: (d) => (cache = d),
    setSky: (k) => {
      lighting = k;
    },
    get active() {
      return active;
    },
    get audible() {
      return soundOn;
    },
    get fog() {
      return fog;
    },
    set fog(v) {
      fog = v;
    },
    leave: () => {
      stop();
      if (root) root.visible = false;
      scene.background = scene.fog = null;
      night = null;
    },
  };
})();
