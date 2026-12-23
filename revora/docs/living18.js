// Giao diện bốn chế độ. HUMAN là bộ xương và ngoại hình chung cho cả bốn.
const Living18 = (() => {
  const dialog = $('#living18'),
    q = (s) => dialog.querySelector(s),
    canvas = document.createElement('canvas'),
    cam = new T.PerspectiveCamera(43, 1, 0.025, 162),
    world = new T.Scene(),
    root = group(world),
    cpu = createRaster();
  const sun18 = new T.DirectionalLight(0xffe6c7, 1.08),
    side = new T.DirectionalLight(0x94eaff, 0.68),
    hemi18 = new T.HemisphereLight(0xf1faff, 0x9894a7, 0.93);
  sun18.position.set(4, 9, 5);
  side.position.set(-5, 4, -4);
  world.add(sun18, side, hemi18, sun18.target);
  sun18.castShadow = true;
  Object.assign(sun18.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 35 });
  sun18.shadow.camera.updateProjectionMatrix();
  sun18.shadow.mapSize.set(1024, 1024);
  sun18.shadow.normalBias = 0.021;
  sun18.shadow.bias = -0.00042;
  const labels = { soul: 'SOUL', hands: 'HANDS', world: 'WORLD', cinema: 'CINEMA' },
    tools = ['Tay', 'Đèn pin', 'Cờ lê', 'Tua vít', 'Súng siết'],
    tasks = Core17.tasks;
  const keys = new Set(),
    u = Access.user,
    manager = ['admin', 'manager'].includes(u.role),
    can = (d) => manager || (u.role === 'staff' && u.dept === d);
  const keyboard = {
    e: 'use',
    h: 'help',
    i: 'bag',
    g: 'give',
    q: 'drop',
    c: 'camera',
    ' ': 'play',
    f: 'full',
  };
  const btn = (a, s, v = '', on = false) =>
    '<button data-act="' +
    a +
    '" data-val="' +
    v +
    '" class="' +
    (on ? 'solid18' : '') +
    '">' +
    E(s) +
    '</button>';
  const links = (id = 0) =>
    Object.entries(labels)
      .map(([k, n]) => '<button data-lv="' + k + '" data-rv="' + id + '">' + n + '</button>')
      .join('');
  const humanName = (i) => db.people[i]?.name || staff[i].name;
  const sample = () => ({
    id: 0,
    bike: 'Yamaha R3',
    plate: 'Thực hành',
    kind: 'plug',
    tech: 24,
    state: 'sample',
    mods: { paint: '#ee592c', rim: '#ffb032', pipe: true },
  });
  let db,
    renderer,
    sceneCtrl,
    last,
    raf,
    clock,
    mode,
    c,
    who,
    state,
    drag,
    location18,
    pending = false,
    marker,
    start = 1,
    helper,
    training = 0,
    practice = false,
    autoplay = true,
    reel = [],
    rate = 1,
    cursor = 0,
    segment = -1,
    notice = '',
    timer,
    clipCam = 'director',
    speaker;
  const active = () => c.id && c.state === 'repair' && can(8) && !practice;
  function warn(msg) {
    const g = q('#lvNotice');
    if (!g) return;
    g.textContent = msg;
    g.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => (g.hidden = true), 4100);
  }
  function tone(hz = 410) {
    if (!Life17.audible || !window.AudioContext) return;
    speaker ??= new AudioContext();
    const o = speaker.createOscillator(),
      g = speaker.createGain(),
      pan = speaker.createStereoPanner();
    o.type = 'triangle';
    o.frequency.value = hz;
    pan.pan = Math.max(-1, Math.min(1, (marker?.position.x || 0) / 3));
    o.connect(g).connect(pan).connect(speaker.destination);
    g.gain.setValueAtTime(0.08, speaker.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, speaker.currentTime + 0.18);
    o.start();
    o.stop(speaker.currentTime + 0.19);
  }
  function sync(d) {
    const old = db;
    db = d;
    if (
      dialog.open &&
      mode === 'world' &&
      old &&
      JSON.stringify(old.climate) !== JSON.stringify(db.climate)
    ) {
      start = location18.near;
      open(mode, c.id, who, true);
      return;
    }
    if (!dialog.open || !c?.id) return;
    const next = d.cases.find((x) => x.id === c.id);
    if (!next) {
      exit();
      return;
    }
    if (pending) return;
    if (JSON.stringify(next) !== JSON.stringify(c) && mode !== 'cinema') {
      const id = c.id;
      open(mode, id, mode === 'hands' ? undefined : who);
      warn('Đã đồng bộ hồ sơ RV' + id);
    }
  }
  function cleanup() {
    Motor181.stop('film');
    cancelAnimationFrame(raf);
    keys.clear();
    drag = null;
    sceneCtrl?.dispose();
    sceneCtrl = null;
    const shared = new Set();
    for (const t of team)
      t.hips.traverse((n) => {
        if (n.geometry) shared.add(n.geometry);
      });
    root.traverse((n) => {
      if (n.geometry?.attributes.color && !shared.has(n.geometry)) n.geometry.dispose();
    });
    root.clear();
  }
  function exit() {
    if (pending) return warn('Đang lưu phiếu…');
    cleanup();
    dialog.close();
    dialog.classList.remove('full18');
  }
  dialog.addEventListener('cancel', (e) => {
    if (pending) e.preventDefault();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) cleanup();
  });
  function nav() {
    return (
      '<header><strong><i>R</i> REVORA <em>18</em></strong><nav>' +
      Object.keys(labels)
        .map((k) => btn('mode', labels[k], k, k === mode))
        .join('') +
      '</nav><select id="lvOrder" aria-label="Chọn phiếu"><option value="0">Xe thực hành</option>' +
      db.cases
        .map(
          (v) =>
            '<option value="' +
            v.id +
            '" ' +
            (v.id === c.id ? 'selected' : '') +
            '>RV' +
            v.id +
            ' · ' +
            E(v.plate) +
            '</option>',
        )
        .join('') +
      '</select>' +
      btn('exit', 'Đóng ×') +
      '</header>'
    );
  }
  function open(k, id = 0, i, explicit = false) {
    if (!db || Twin16.playing) return Desk16.message('Hãy trở về chế độ trực tiếp.');
    cleanup();
    mode = k;
    c =
      db.cases.find((v) => v.id === +id) ||
      (!explicit &&
        (Desk16.caseOf() || db.cases.find((v) => v.state === 'repair') || db.cases.find(Hub16.open))) ||
      sample();
    who = i ?? c.tech ?? 24;
    if (!Number.isInteger(who) || !team[who]) who = 24;
    if (!c.id && k !== 'cinema') c.fitted = true;
    practice = !(c.state === 'repair' && can(8) && (!c.repaired || c.hands?.step === tasks.length));
    helper = c.helper;
    clock = 0;
    notice = '';
    segment = -1;
    cursor = 0;
    autoplay = true;
    clipCam = 'director';
    rate = 1;
    state = {
      tool: 0,
      step: practice ? training : c.hands?.step || 0,
      dist: mode === 'soul' ? 1.66 : mode === 'hands' ? 4.4 : 4.22,
      angle: mode === 'soul' ? 0.15 : 0.095,
      orbit: 0,
      talk: 3,
      camMode: 'wide',
      pulse: 0,
      help: helper != null,
      compare: false,
    };
    if (mode === 'cinema') {
      reel = [...(c.log || [])].reverse();
      if (!reel.length)
        reel = ['booked', 'diag', 'repair', 'qc', 'ready', 'done'].map((s, j) => ({
          state: s,
          title: Hub16.states[s][0],
          step: s === 'repair' ? 5 : 0,
          fitted: j > 1,
          actor: 'Minh họa',
        }));
    }
    dialog.className = 'lv18 ' + mode + '18';
    dialog.innerHTML =
      nav() +
      '<div class="lvBody"><div class="lvScene"><div class="lvStamp"></div><div id="lvNotice" role="status" hidden></div><div id="lvDock"></div></div><aside></aside></div>';
    q('.lvScene').prepend(canvas);
    if (!dialog.open) dialog.showModal();
    if (renderer === undefined) {
      try {
        renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
        renderer.shadowMap.type = T.PCFSoftShadowMap;
      } catch {
        renderer = null;
      }
    }
    const outside = mode === 'world',
      night = db.climate.night && outside;
    if (renderer) {
      renderer.shadowMap.enabled = qualityMode !== 'lite' && !outside;
      renderer.shadowMap.type = qualityMode === 'cinema' ? T.PCFSoftShadowMap : T.PCFShadowMap;
    }
    dialog.classList.toggle('filmGrade18', qualityMode === 'cinema');
    world.background = new T.Color(night ? 0x17365b : outside ? 0xaadcf1 : 0x163146);
    world.fog = outside ? new T.Fog(world.background, 29, 86) : null;
    sun18.intensity = outside ? (night ? 0.24 : 0.94) : 1.04;
    hemi18.intensity = night ? 0.34 : 0.88;
    cam.fov = outside ? 61 : 43;
    sceneCtrl = outside
      ? World18.build(root, db, c, start, who)
      : Workshop18.build(root, c, who, mode, helper);
    location18 = { near: start, min: 3.5 };
    render();
    last = performance.now();
    frame(last);
  }
  function heading(code, title, desc = '') {
    return '<small>' + E(code) + '</small><h2>' + E(title) + '</h2>' + (desc ? '<p>' + E(desc) + '</p>' : '');
  }
  function personSelect() {
    return (
      '<select id="lvPerson" aria-label="Đồng nghiệp">' +
      db.people
        .map(
          (v, i) =>
            '<option value="' +
            i +
            '" ' +
            (i === who ? 'selected' : '') +
            '>' +
            E(humanName(i)) +
            ' · ' +
            E(zones[staff[i].z].short) +
            '</option>',
        )
        .join('') +
      '</select>'
    );
  }
  const chip = () => (c.id ? 'RV' + c.id + '  /  ' + c.plate : 'THỰC HÀNH');
  const back = () => (c.id ? btn('case', 'Mở phiếu RV' + c.id) : btn('book', 'Lập hồ sơ xe'));
  function soul() {
    const p = db.people[who],
      m = db.lab.team18?.[who] || { energy: 90, merit: 0, skill: 0, history: [] };
    const attitude = ['Cẩn thận', 'Năng động', 'Điềm tĩnh', 'Sáng tạo'][who % 4],
      years = 2 + ((who * 7) % 11);
    const current = db.cases.find(
      (v) => Hub16.open(v) && (v.tech === who || v.helper === who || Hub16.dep(v.state) === staff[who].z),
    );
    const status = p.off
      ? 'Đang nghỉ phép'
      : current
        ? 'RV' + current.id + ' · ' + Hub16.states[current.state][0]
        : team[who].mode;
    const recent = m.history[0];
    const text =
      notice ||
      (p.off
        ? 'Tôi đang nghỉ. Hãy chọn một đồng nghiệp trong ca.'
        : current
          ? 'Tôi đang theo dõi ' +
            current.bike +
            ' tại ' +
            zones[Hub16.dep(current.state)].short +
            '. ' +
            (current.hands
              ? 'Đã hoàn thành ' + current.hands.step + ' / 14 thao tác.'
              : 'Bạn cần kiểm tra công đoạn nào?')
          : recent
            ? 'Tôi còn nhớ việc gần nhất, ' +
              recent.title.toLowerCase() +
              '. Bây giờ tôi có thể giúp gì cho bạn?'
            : 'Chào ' + u.name + '! Tôi có thể dẫn bạn tới xe hoặc cùng bạn kiểm tra tiến độ.');
    return (
      heading(
        'HUMAN  /  ' + pad(who + 1),
        humanName(who),
        staff[who].role + '  ·  ' + attitude + '  ·  ' + years + ' năm',
      ) +
      personSelect() +
      '<div class="stats18">' +
      [
        ['Tay nghề', Math.min(99, 75 + (who % 13) + m.skill)],
        ['Thể lực', m.energy],
        ['Khen', m.merit],
      ]
        .map(([l, n]) => '<span>' + l + '<b>' + n + '</b></span>')
        .join('') +
      '</div>' +
      '<small>' +
      E(status) +
      '</small><blockquote>' +
      E(text) +
      '</blockquote><div class="row18">' +
      btn('progress', 'Tiến độ') +
      btn('lead', 'Dẫn tới xe') +
      btn('mode', 'Bàn sửa', 'hands') +
      btn('stock', 'Liên hệ kho') +
      (can(8) &&
      c.state === 'repair' &&
      who !== c.tech &&
      [7, 8, 9].includes(staff[who].z) &&
      c.helper == null
        ? btn('order', 'Gọi hỗ trợ', 'help', true)
        : '') +
      (!p.off && (can(staff[who].z) || can(6))
        ? btn('order', 'Đi học', 'train') + btn('order', 'Nghỉ cà phê', 'rest')
        : '') +
      (!p.off && can(6) ? btn('order', 'Khen thưởng', 'praise') : '') +
      '</div><h3>Nhật ký cá nhân</h3>' +
      (m.history
        .map(
          (v) =>
            '<p class="line18">' +
            E(v.title) +
            '<br>' +
            E(v.by) +
            ' · ' +
            new Date(v.at).toLocaleString('vi-VN') +
            (v.id ? ' · RV' + v.id : '') +
            '</p>',
        )
        .join('') || '<p>Chưa có hoạt động V18.</p>') +
      back()
    );
  }
  function hands() {
    const n = state.step,
      done = n === tasks.length,
      need = tasks[n];
    return (
      heading(
        active() ? 'PHIẾU  /  ' + chip() : 'BÀI TẬP  /  KHÔNG GHI PHIẾU',
        Core17.parts[c.kind] || 'Bugi',
        c.bike + ' · ' + (c.id ? Hub16.states[c.state][0] : 'Mô phỏng'),
      ) +
      '<progress max="14" value="' +
      n +
      '"></progress><div class="line18"><small>' +
      (done ? 'HOÀN THÀNH' : 'BƯỚC ' + (n + 1) + '  /  14') +
      '</small><h3>' +
      (done ? 'Đã kiểm tra và hạ bàn nâng' : need[0]) +
      '</h3>' +
      (done
        ? active()
          ? 'Đã ghi kết quả vào hồ sơ. Xác nhận sửa xong để chuyển sang vệ sinh.'
          : 'Đã hoàn thành bài thực hành.'
        : 'Dụng cụ cần dùng · <b>' + need[1] + '</b>') +
      '</div>' +
      (done
        ? !active()
          ? btn('reset', 'Thực hành lại')
          : ''
        : '<div class="row18" id="lvTools">' +
          tools.map((t, i) => btn('equip', i + 1 + ' · ' + t, i, i === state.tool)).join('') +
          '</div>' +
          btn('use', 'E  ·  ' + need[0], '', true)) +
      '<h3>Đồng đội</h3><p>' +
      (state.help
        ? E(humanName(helper)) + ' đang giữ xe tại bàn nâng.'
        : 'Gọi một người hỗ trợ để giữ xe và đưa dụng cụ.') +
      '</p><div class="row18">' +
      (state.help ? btn('give', 'G · Nhờ đưa dụng cụ') : btn('help', 'H · Gọi hỗ trợ')) +
      btn('mode', 'Gặp thợ', 'soul') +
      back() +
      '</div>' +
      '<p>Nhấn vào vòng sáng hoặc E. Phím 1–5 chọn đồ, Q cất đồ, C soi gần. Kéo để xoay, cuộn để thu phóng.</p>' +
      (active()
        ? ''
        : '<p>Muốn lưu tiến độ, chọn phiếu đang sửa với quyền kỹ thuật xưởng 09 hoặc quản lý.</p>')
    );
  }
  function district() {
    const i = location18.near,
      site = World18.places[i];
    return (
      heading(
        'DISTRICT   /   ' + pad(i + 1),
        site[0],
        'W S đi bộ · A D xoay · Shift chạy · C đổi góc · E tương tác',
      ) +
      '<div class="row18">' +
      btn('visit', site[1], i, true) +
      btn('talk', 'Gặp nhân viên', site[3]) +
      (i === 6 ? btn('lift', 'Thang máy ↕') : '') +
      '</div>' +
      '<h3>Di chuyển nhanh</h3><div class="map18">' +
      World18.places
        .map(
          ([name, , , id, col], j) =>
            '<button data-act="go" data-val="' +
            j +
            '" class="' +
            (i === j ? 'solid18' : '') +
            '"><em style="background:#' +
            col.toString(16).padStart(6, '0') +
            '">' +
            pad(j + 1) +
            '</em> ' +
            name +
            '</button>',
        )
        .join('') +
      '</div><h3>Nhân viên theo xe</h3>' +
      personSelect() +
      back()
    );
  }
  function cinema() {
    return (
      heading(
        'CINEMA  /  ' + (c.log?.length ? chip() : 'TÁI HIỆN MẪU'),
        c.bike,
        'Dựng lại từ các mốc nghiệp vụ. Mỗi cảnh dài 4 giây.',
      ) +
      '<select id="lvCam" aria-label="Góc quay">' +
      [
        ['director', 'Đạo diễn'],
        ['orbit', 'Điện ảnh'],
        ['hands', 'Tay thợ'],
        ['drone', 'Trên cao'],
        ['helmet', 'Mũ bảo hiểm'],
        ['static', 'Camera cố định'],
      ]
        .map(
          ([k, t]) =>
            '<option value="' + k + '" ' + (clipCam === k ? 'selected' : '') + '>' + t + '</option>',
        )
        .join('') +
      '</select>' +
      '<div class="row18">' +
      btn('compare', state.compare ? 'Hiện cấu hình phiếu' : 'Xem xe gốc') +
      back() +
      '</div>' +
      '<h3>Dòng thời gian · ' +
      reel.length +
      ' cảnh</h3><div class="lvReel">' +
      reel
        .map(
          (e, i) =>
            '<button data-act="skip" data-val="' +
            i +
            '"><small>' +
            pad(i + 1) +
            '　' +
            (e.at ? new Date(e.at).toLocaleTimeString('vi-VN') : 'DEMO') +
            '</small><b>' +
            E(e.title) +
            '</b>' +
            E(e.actor || '') +
            '</button>',
        )
        .join('') +
      '</div>'
    );
  }
  function render() {
    const aside = q('aside'),
      scroll = aside.scrollTop;
    aside.innerHTML =
      mode === 'world' ? district() : mode === 'hands' ? hands() : mode === 'cinema' ? cinema() : soul();
    aside.scrollTop = scroll;
    q('.lvStamp').textContent =
      chip() + '   /   ' + (mode === 'world' ? World18.places[location18.near][0] : c.bike);
    const dock = q('#lvDock');
    dock.innerHTML =
      (mode === 'world'
        ? ['a', 'w', 's', 'd']
            .map((key, i) => '<button data-hold="' + key + '">' + ['↶', '↑', '↓', '↷'][i] + '</button>')
            .join('') +
          btn('visit', 'E · Vào') +
          btn('camera', 'C · Góc')
        : mode === 'cinema'
          ? btn('play', autoplay ? 'Ⅱ' : '▶') +
            '<input type="range" id="seek18" aria-label="Tua phim" min="0" step=".01" max="' +
            reel.length * 4 +
            '" value="' +
            cursor +
            '">' +
            btn('rate', rate + '×')
          : mode === 'hands'
            ? btn('camera', state.camMode === 'macro' ? 'Toàn xe' : 'C · Cận cảnh') +
              btn('drop', 'Q · Cất đồ')
            : btn('zoom', '−', '1') + btn('zoom', '+', '-1') + btn('progress', 'Hỏi tiến độ')) +
      btn('full', '⛶');
  }
  function sequence(dt) {
    if (autoplay) cursor += dt * rate;
    if (cursor >= 4 * reel.length) {
      autoplay = false;
      cursor = 4 * reel.length - 0.001;
      q('[data-act="play"]').textContent = '▶';
    }
    cursor = Math.max(0, cursor);
    const j = Math.min(reel.length - 1, Math.floor(cursor / 4)),
      f = reel[j];
    if (segment !== j) {
      if ((f.tech != null && f.tech !== who) || f.helper !== helper) {
        helper = f.helper;
        who = f.tech ?? who;
        cleanup();
        sceneCtrl = Workshop18.build(root, c, who, mode, helper);
      }
      state.help = f.helper != null;

      segment = j;
      state.film = f;
      state.step = f.step || 0;
      const items = dialog.querySelectorAll('.lvReel button');
      items.forEach((n, i) => n.classList.toggle('solid18', i === j));
      if (items[j]) {
        const a = q('aside');
        if (items[j].offsetTop > a.scrollTop + a.offsetHeight - 70 || items[j].offsetTop < a.scrollTop)
          a.scrollTop = Math.max(0, items[j].offsetTop - 122);
      }
      q('.lvStamp').textContent = pad(j + 1) + '  /  ' + f.title;
    }
    state.fraction = cursor / 4 - j;
    const v =
      clipCam === 'director'
        ? f.state === 'repair'
          ? 'hands'
          : ['ready', 'done'].includes(f.state)
            ? 'orbit'
            : j % 3
              ? 'static'
              : 'drone'
        : clipCam;
    state.orbit =
      v === 'orbit'
        ? 2 * Math.PI * state.fraction
        : v === 'static'
          ? -0.65
          : v === 'hands'
            ? -0.88
            : v === 'helmet'
              ? -1.49
              : 0.06;
    state.camMode = v;
    q('#seek18').value = cursor;
  }
  function frame(now) {
    if (!dialog.open) return;
    const dt = Math.max(0, Math.min(0.1, (now - last) * 0.001));
    last = now;
    clock += dt;
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (width && height) {
      cam.aspect = width / height;
      cam.updateProjectionMatrix();
      if (mode === 'world') {
        const prev = location18.near;
        location18 = sceneCtrl.frame(dt, clock, keys, cam);
        if (prev !== location18.near) render();
      } else {
        if (mode === 'cinema') {
          sequence(dt);
          if (
            Life17.audible &&
            autoplay &&
            ['booked', 'ready', 'out', 'delivery', 'done', 'back'].includes(state.film?.state) &&
            !document.hidden
          ) {
            const id = modelId(c.bike),
              p = Motor181.profiles[id],
              f = 0.09 + 0.35 * Math.sin(Math.PI * state.fraction);
            if (Motor181.begin('film', id, state.film.fitted && c.mods?.pipe))
              Motor181.update('film', p.idle + (p.limit - p.idle) * f, f);
          } else Motor181.stop('film');
        }
        state.pulse = Math.max(0, state.pulse - dt * 2.4);
        marker = sceneCtrl.tick(state, dt, mode === 'cinema' ? cursor : clock, cam);
      }
      cam.updateMatrixWorld();
      const scale = renderer
        ? Math.min(
            devicePixelRatio,
            qualityMode === 'lite' ? 0.77 : qualityMode === 'ultra' || qualityMode === 'cinema' ? 2 : 1.35,
          )
        : Math.min(1, 650 / width);
      const w = Math.round(width * scale),
        h = Math.round(height * scale);
      if (w !== canvas.width || h !== canvas.height) {
        if (renderer) renderer.setSize(w, h, false);
        else {
          canvas.width = w;
          canvas.height = h;
        }
      }
      if (renderer) renderer.render(world, cam);
      else {
        const ct = canvas.getContext('2d');
        ct.fillStyle = '#648399';
        ct.fillRect(0, 0, w, h);
        root.updateMatrixWorld(true);
        cpu(root, cam, ct, w, h);
      }
    }
    raf = requestAnimationFrame(frame);
  }
  async function send(b) {
    if (pending) return false;
    pending = true;
    try {
      const out = await Desk16.commit(b);
      if (!dialog.open) return false;
      if (c.id) c = db.cases.find((v) => v.id === c.id) || c;
      if (!out) return false;
      return true;
    } finally {
      pending = false;
    }
  }
  async function work() {
    const n = state.step,
      job = tasks[n];
    if (!job || pending) return;
    if (tools[state.tool] !== job[1]) return warn('Cần chọn ' + job[1].toLowerCase() + ' trước.');
    state.pulse = 1;
    tone(state.tool === 4 ? 117 : 425);
    if (active()) {
      if (!(await send({ action: 'hands18', id: c.id, part: c.kind, step: n, tool: tools[state.tool] }))) {
        if (!dialog.open) return;
        if (c.hands) state.step = c.hands.step;
        render();
        return;
      }
      state.step = c.hands.step;
    } else state.step = ++training;
    if (state.step === 14) {
      tone(870);
      warn(active() ? 'Hoàn tất · Phiếu đã cập nhật' : 'Hoàn tất thực hành');
    }
    render();
  }
  function choose(id) {
    const match = db.cases.find((v) => v.state === id);
    if (!match)
      return warn(id === 'ready' ? 'Kho B1 chưa có xe chờ giao.' : 'Chưa có phiếu ở công đoạn này.');
    exit();
    Desk16.pageTo('case', match.id);
  }
  async function act(a, v) {
    if (pending) return;
    if (a === 'exit') {
      exit();
      return;
    }
    if (a === 'full') {
      dialog.classList.toggle('full18');
      return;
    }
    if (a === 'mode') return open(v, c.id, v === 'world' ? who : undefined, true);
    if (a === 'case' || a === 'book') {
      exit();
      return Desk16.pageTo(a, c.id);
    }
    if (a === 'stock') {
      if (['viewer', 'customer'].includes(u.role)) return warn('Cần quyền nhân viên để xem kho.');
      exit();
      return Desk16.erp17('stock');
    }
    if (a === 'camera') {
      if (mode === 'world') sceneCtrl.view();
      if (mode === 'hands') {
        state.camMode = state.camMode === 'macro' ? 'wide' : 'macro';
        render();
      }
      return;
    }
    if (a === 'zoom') {
      state.dist = Math.min(4, Math.max(0.81, state.dist + 0.31 * +v));
      return;
    }
    if (a === 'use') {
      if (mode === 'world') return act('visit');
      if (mode === 'hands') return work();
      if (mode === 'soul') return act('progress');
      return;
    }
    if (mode === 'soul') {
      if (a === 'progress') {
        state.talk = clock + 4;
        const match = db.cases.find((v) => Hub16.open(v) && (v.tech === who || v.helper === who)) || c;
        notice = match.id
          ? 'RV' +
            match.id +
            ' · ' +
            match.bike +
            ' · ' +
            Hub16.states[match.state][0] +
            '. ' +
            (match.hands ? 'Bàn sửa đã xong ' + match.hands.step + '/14 bước. ' : '') +
            (match.repaired
              ? 'Đã ghi kết quả sửa chữa.'
              : match.state === 'parts'
                ? 'Kho cần cấp vật tư.'
                : 'Hãy mở phiếu để kiểm tra tiếp.')
          : 'Hiện chưa chọn phiếu. Tôi có thể cùng bạn thực hành trên xe mẫu.';
        render();
      }
      if (a === 'lead') {
        const match = db.cases.find((v) => Hub16.open(v) && (v.tech === who || v.helper === who)) || c;
        if (!match.id) return warn('Chọn phiếu xe trước.');
        exit();
        Desk16.pageTo('case', match.id);
        Twin16.focus(match.id);
      }
      if (a === 'order') {
        if (!(await send({ action: 'soul18', order: v, person: who, ...(v === 'help' ? { id: c.id } : {}) })))
          return;
        if (v === 'help') return open('hands', c.id);
        if (v !== 'praise') {
          start = v === 'rest' ? 7 : 5;
          open('world', c.id, who, true);
          sceneCtrl.perform(v);
          return;
        }
        notice = 'Cảm ơn bạn! Tôi sẽ tiếp tục cố gắng.';
        state.talk = clock + 3;
        render();
      }
    } else if (mode === 'hands') {
      if (a === 'reset') {
        training = 0;
        return open('hands', c.id, undefined, true);
      }
      if (a === 'bag') {
        dialog.classList.remove('full18');
        q('#lvTools')?.scrollIntoView({ block: 'nearest' });
        return;
      }
      if (a === 'drop' || a === 'equip') {
        state.tool = a === 'drop' ? 0 : +v;
        render();
        return;
      }
      if (a === 'give') {
        if (!state.help) return warn('Gọi đồng đội bằng phím H trước.');
        const job = tasks[state.step];
        if (!job) return;
        state.offer = clock;
        state.tool = tools.indexOf(job[1]);
        state.pulse = 1;
        render();
        warn(humanName(helper) + ' · ' + (state.tool ? 'Đã đưa ' + job[1] : 'Đã nhận lại dụng cụ.'));
      }
      if (a === 'help') {
        if (state.help) return warn('Đồng đội đã có mặt.');
        const person = [25, 26, 24, 22, 23, 27, 28, 29].find(
          (i) =>
            i !== who &&
            !db.people[i]?.off &&
            !db.cases.some((x) => x.state === 'repair' && [x.tech, x.helper].includes(i)) &&
            !Object.values(db.equipment).some((p) => p.person === i),
        );
        if (person == null) return warn('Chưa có đồng đội rảnh.');
        if (active() && !(await send({ action: 'soul18', order: 'help', person, id: c.id }))) return;
        helper = person;
        state.help = true;
        state.arrived = clock;
        const prevAngle = state.angle;
        cleanup();
        sceneCtrl = Workshop18.build(root, c, who, mode, helper);
        state.angle = prevAngle;
        last = performance.now();
        frame(last);
        render();
        warn('Đã gọi ' + humanName(person));
      }
    } else if (mode === 'world') {
      if (a === 'go') {
        start = +v;
        sceneCtrl.go(start);
        location18 = { near: start, min: 3.5 };
        render();
        return;
      }
      if (a === 'lift') {
        sceneCtrl.lift();
        return;
      }
      if (a === 'talk') return open('soul', c.id, +v, true);
      if (a === 'visit') {
        const i = location18.near,
          key = World18.places[i][2];
        start = i;
        if (location18.min > 7) {
          sceneCtrl.go(i);
          return warn('Đã tới cửa. Nhấn E để vào.');
        }
        if (key === 'hands') return open('hands', c.id, undefined, true);
        if (['custom', 'brain'].includes(key)) {
          exit();
          return Control17.open(key, c.id);
        }
        if (key === 'stock') return act('stock');
        if (key === 'drive') {
          exit();
          return Drive.showcase();
        }
        if (key === 'b1') return choose('ready');
        if (key === 'wash') return choose('wash');
        if (key === 'rescue') {
          exit();
          return Desk16.pageTo('book', 1);
        }
        if (key === 'train' || key === 'rest') {
          if (!can(staff[who].z) && !can(6)) return warn('Cần quyền quản lý hoặc cùng phòng nhân viên.');
          if (await send({ action: 'soul18', order: key, person: who })) {
            sceneCtrl.perform(key);
            warn(humanName(who) + (key === 'train' ? ' · Đã luyện tập +1 tay nghề' : ' · Đã hồi thể lực'));
            tone();
          }
        }
      }
    } else if (mode === 'cinema') {
      if (a === 'play') {
        if (cursor >= reel.length * 4 - 0.01) cursor = 0;
        autoplay = !autoplay;
        q('[data-act=play]').textContent = autoplay ? 'Ⅱ' : '▶';
      }
      if (a === 'rate') {
        rate = rate === 1 ? 2 : rate === 2 ? 0.25 : rate === 0.25 ? 0.5 : 1;
        q('[data-act=rate]').textContent = rate + '×';
      }
      if (a === 'skip') {
        cursor = +v * 4;
        segment = -1;
      }
      if (a === 'compare') {
        state.compare = !state.compare;
        q('[data-act=compare]').textContent = state.compare ? 'Hiện cấu hình phiếu' : 'Xem xe gốc';
      }
    }
  }
  document.addEventListener('click', (e) => {
    const n = e.target.closest('[data-lv]');
    if (n && !dialog.open)
      open(n.dataset.lv, +n.dataset.rv || 0, n.dataset.who == null ? undefined : +n.dataset.who);
  });
  dialog.addEventListener('click', (e) => {
    const n = e.target.closest('[data-act]');
    if (n) act(n.dataset.act, n.dataset.val);
  });
  dialog.addEventListener('change', (e) => {
    if (pending) {
      render();
      return;
    }
    if (e.target.id === 'lvOrder') open(mode, +e.target.value, undefined, true);
    if (e.target.id === 'lvPerson') {
      who = +e.target.value;
      open(mode, c.id, who, true);
    }
    if (e.target.id === 'lvCam') {
      clipCam = e.target.value;
      segment = -1;
    }
  });
  dialog.addEventListener('input', (e) => {
    if (e.target.id === 'seek18') {
      cursor = +e.target.value;
      autoplay = false;
      q('[data-act=play]').textContent = '▶';
    }
  });
  for (const event of ['keydown', 'keyup'])
    window.addEventListener(
      event,
      (e) => {
        if (!dialog.open || e.target.matches('input,select,textarea')) return;
        const k = e.key.toLowerCase();
        if (!keyboard[k] && !['w', 'a', 's', 'd', 'shift', 'escape', '1', '2', '3', '4', '5'].includes(k))
          return;
        e.stopImmediatePropagation();
        e.preventDefault();
        if (event === 'keyup') {
          keys.delete(k);
          return;
        }
        if (!e.repeat) {
          keys.add(k);
          if (k === 'escape') exit();
          else if (keyboard[k]) act(keyboard[k]);
          else if (+k) act('equip', +k - 1);
        }
      },
      true,
    );
  window.addEventListener('blur', () => keys.clear());
  dialog.addEventListener('pointerdown', (e) => {
    if (e.target.dataset.hold) {
      keys.add(e.target.dataset.hold);
      e.target.setPointerCapture(e.pointerId);
    }
    if (e.target !== canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, moved: false };
    if (e.button === 2) act('camera');
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const d = e.clientX - drag.x;
    if (Math.abs(d) > 2) drag.moved = true;
    drag.x = e.clientX;
    if (mode === 'world') sceneCtrl.turn(-d * 0.006);
    else state.angle -= d * 0.009;
  });
  for (const type of ['pointerup', 'pointercancel'])
    dialog.addEventListener(type, (e) => {
      keys.delete(e.target.dataset.hold);
      if (drag && !drag.moved && type === 'pointerup' && e.button !== 2 && e.target === canvas) {
        if (mode === 'hands' && marker?.visible) {
          const r = canvas.getBoundingClientRect(),
            p = marker.getWorldPosition(new V()).project(cam);
          if (
            Math.hypot(
              e.clientX - r.left - ((p.x + 1) * r.width) / 2,
              e.clientY - r.top - ((1 - p.y) * r.height) / 2,
            ) < 47
          )
            work();
          else warn('Chạm vòng sáng hoặc nhấn E.');
        } else if (mode === 'soul') act('progress');
        else if (mode === 'world') act('visit');
        else if (mode === 'cinema') act('play');
      }
      drag = null;
    });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      state.dist = Math.max(
        mode === 'soul' ? 0.8 : 1.25,
        Math.min(6.45, state.dist + Math.sign(e.deltaY) * 0.24),
      );
    },
    { passive: false },
  );
  return { sync, links, open, warn };
})();
