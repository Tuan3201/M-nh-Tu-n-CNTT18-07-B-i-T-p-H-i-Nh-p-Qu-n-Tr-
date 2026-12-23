// Bàn thao tác một xe. Không ghi thay đổi vào ca khi chỉ xoay, tách chi tiết hay thử Dyno.
const Studio17 = (() => {
  const dialog = $('#lab17'),
    Q = (s) => dialog.querySelector(s),
    X = Core17,
    fmt = (n) => n.toLocaleString('vi-VN') + ' ₫';
  const lens = new T.OrthographicCamera(-3, 3, 2, -2, 0.01, 50),
    world = new T.Scene(),
    canvas = document.createElement('canvas'),
    cpu = createRaster();
  const base = group(world),
    ray17 = new T.Raycaster();
  const light1 = new T.DirectionalLight(0xfff0df, 1.35),
    light2 = new T.DirectionalLight(0xade8ff, 0.9);
  light1.position.set(4, 7, 4);
  light2.position.set(-3, 2, -5);
  world.add(light1, light2, new T.HemisphereLight(0xffffff, 0x9eaccf, 0.96));
  let renderer,
    frameId,
    mode,
    c,
    model,
    mods,
    picked,
    alpha,
    spread,
    scale17,
    angle,
    tilt17,
    drag,
    run,
    rpm,
    phase,
    prior,
    selected,
    step,
    assembled,
    xray,
    groups,
    pistons,
    gears,
    ghost,
    spindle,
    compare,
    rot,
    cycles;
  const parts = X.parts,
    items = X.catalog,
    btn = (a, t, v = '', cl = '') =>
      '<button class="' + cl + '" data-s="' + a + '" data-k="' + v + '">' + E(t) + '</button>';
  const allowed = (...ids) =>
    ['admin', 'manager'].includes(Access.user.role) ||
    (Access.user.role === 'staff' && ids.includes(Access.user.dept));
  const actions = ['Tháo chi tiết', 'Thay mới', 'Lắp lại', 'Kiểm tra'];
  const editable = () =>
    c.id &&
    ['booked', 'rescue', 'diag', 'pricing'].includes(c.state) &&
    (allowed(0, 2, 8) || Access.user.role === 'customer');
  const good = () => !!c.repaired || step === 4;
  function reset() {
    base.traverse((o) => {
      if (o.isMesh && o.geometry.attributes?.color) o.geometry.dispose();
    });
    base.clear();
    ghost?.dispose();
    groups = {};
    pistons = [];
    gears = [];
  }
  function engineNote() {
    if (typeof Life17 !== 'undefined') Life17.motor(run ? rpm : 0, model, compare ? false : mods.pipe);
  }
  function mount() {
    engineNote();
    reset();
    const edit = compare ? {} : mods;
    const { body, wheels } = bikeBody(base, model, 0, bodyStyles[model].paint, true, edit);
    merge(body);
    ghost = new T.MeshPhongMaterial({
      transparent: true,
      color: 0x66d8ff,
      opacity: 0.13,
      depthWrite: false,
      side: T.DoubleSide,
    });
    body.traverse((q) => {
      if (q.isMesh && mode === 'xray' && xray) q.material = ghost;
    });
    const attach = (key, o, vec) => {
      groups[key] = o;
      o.userData.key = key;
      o.userData.home = o.position.clone();
      o.userData.delta = new V(...vec);
      return o;
    };
    attach('tire', wheels[0], [-0.92, -0.08, 0]);
    attach('front', wheels[1], [0.92, -0.08, 0]);
    attach('body', body, [0, 0.96, -0.38]);
    if (mode !== 'xray') return;
    const L = bodyStyles[model].axle,
      R = bodyStyles[model].radius;
    const col = (k) =>
      k === c.kind && !good() && step < 2 ? 0xff4f3d : selected === k ? 0x31f3d2 : 0xfabc53;
    const ring = new T.Mesh(
      (geos.ring17 ??= new T.TorusGeometry(R * 0.76, 0.014, 6, 36)),
      light(col('tire')),
    );
    groups.tire.add(ring);
    ring.position.z = 0.173;
    const battery = attach('batt', group(base, -0.47, 0.88, 0.17), [-0.96, 0.88, 0.23]);
    box(battery, 0, 0, 0, 0.415, 0.328, 0.366, 0x22364b);
    box(battery, 0, 0.156, 0, 0.42, 0.085, 0.38, col('batt'));
    for (const s of [-1, 1]) box(battery, s * 0.116, 0.22, 0, 0.075, 0.071, 0.08, s === 1 ? red : iron);
    const filter = attach('full', group(base, -0.13, 1.145, 0), [-0.38, 0.75, 0.5]);
    for (let i = 0; i < 11; i++)
      box(filter, -0.19 + i * 0.038, 0, 0, 0.018, 0.13, 0.38, i % 2 ? white : col('full'));
    const disc = attach('brake', group(base, L, R, 0.221), [1.06, 0.74, 0.29]);
    cyl(disc, 0, 0, 0, 0.29, 0.033, 0x9dafc7, 'z');
    cyl(disc, 0, 0, 0, 0.13, 0.042, iron, 'z');
    for (let i = 0; i < 16; i++)
      cyl(
        disc,
        0.216 * Math.cos((i * Math.PI) / 8),
        0.216 * Math.sin((i * Math.PI) / 8),
        0.028,
        0.016,
        0.012,
        ink,
        'z',
      );
    box(disc, -0.18, 0.14, 0.044, 0.126, 0.219, 0.129, col('brake')).rotation.z = -0.49;
    const chain = attach('chain', group(base, -L, R, 0.236), [-0.68, -0.57, 0.36]);
    for (let x of [0, L - 0.17]) cyl(chain, x, 0, 0, 0.133, 0.036, col('chain'), 'z');
    for (let s of [-1, 1])
      for (let i = 0; i < 16; i++) box(chain, (i * (L - 0.17)) / 15, 0.12 * s, 0, 0.053, 0.035, 0.037, iron);
    const oil = attach('oil', group(base, 0.35, 0.41, 0.28), [0.39, -0.47, 0.6]);
    cyl(oil, 0, 0, 0, 0.114, 0.222, col('oil'), 'z');
    cyl(oil, 0, 0, 0.115, 0.086, 0.011, ink, 'z');
    const tips = attach('plug', group(base, 0.19, 1.05, 0.13), [0.55, 0.66, 0.51]);
    const motor = attach('engine', group(base, 0.13, 0.57, 0.02), [0, 0, 0.57]);
    spindle = group(motor);
    cyl(spindle, 0, 0, 0, 0.045, 0.54, iron, 'x');
    for (const sign of [-1, 1]) {
      const x = sign * 0.116;
      cyl(tips, x, 0, 0, 0.032, 0.186, white);
      cyl(tips, x, 0.051, 0, 0.045, 0.048, col('plug'));
      const p = group(motor, x, 0.29, 0.115);
      cyl(p, 0, 0, 0, 0.1, 0.107, 0xc2d9e9);
      cyl(p, 0, 0.029, 0, 0.103, 0.013, iron);
      const rod = cyl(motor, x, 0, 0.115, 0.023, 1, gold);
      cyl(spindle, x, 0, 0, 0.104, 0.055, 0x55708d, 'x');
      cyl(spindle, x, sign * 0.065, 0, 0.032, 0.081, red, 'x');
      pistons.push({ x, sign, p, rod });
    }
    const gear = attach('gear', group(base, -0.29, 0.52, 0.225), [-0.23, -0.29, 0.74]);
    for (let i = 0; i < 2; i++) {
      const g = group(gear, i * 0.234, 0, 0);
      gears.push(g);
      cyl(g, 0, 0, 0, 0.103, 0.067, iron, 'z');
      for (let k = 0; k < 12; k++) {
        const r = (k * Math.PI) / 6 + (i * Math.PI) / 12;
        box(g, 0.111 * Math.cos(r), 0.111 * Math.sin(r), 0, 0.038, 0.028, 0.057, gold).rotation.z = r;
      }
    }
  }
  function moveParts(dt) {
    alpha += (spread - alpha) * (1 - Math.exp(-dt * 8));
    if (run) phase += dt * (0.9 + rpm / 1550);
    for (const [k, o] of Object.entries(groups)) {
      const loose = (step === 1 || step === 2) && selected === k;
      o.position.copy(o.userData.home).addScaledVector(o.userData.delta, loose ? 1.45 : alpha);
      if (mode === 'xray' && parts[k])
        o.scale.setScalar(k === selected ? 1.09 + 0.029 * Math.sin(performance.now() * 0.005) : 1);
    }
    if (mode === 'xray') {
      spindle.rotation.x = phase;
      for (const { x, sign, p, rod } of pistons) {
        const a = new V(x, 0.065 * sign * Math.cos(phase), 0.065 * sign * Math.sin(phase)),
          z = 0.073;
        const b = new V(x, a.y + Math.sqrt(0.275 ** 2 - (z - a.z) ** 2), z);
        p.position.copy(b);
        rod.position.copy(a).lerp(b, 0.5);
        rod.scale.y = a.distanceTo(b);
        rod.quaternion.setFromUnitVectors(new V(0, 1, 0), b.sub(a).normalize());
      }
      gears[0].rotation.z = phase * 0.55;
      gears[1].rotation.z = -phase * 0.55;
    } else if (run) groups.tire.rotation.z = -phase * 2.2;
  }
  function frame(t) {
    if (!dialog.open || !canvas.isConnected) return;
    const delta = Math.min(0.095, (t - prior) * 0.001);
    prior = t;
    moveParts(delta);
    if (rot && !drag) angle += delta * 0.4;
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (width > 4 && height > 4) {
      const h17 = ((1.32 + alpha * 0.49) / scale17) * Math.max(1, (1.55 * height) / width);
      const ratio = width / height;
      lens.left = -h17 * ratio;
      lens.right = -lens.left;
      lens.top = h17;
      lens.bottom = -h17;
      lens.position.set(
        8 * Math.sin(angle) * Math.cos(tilt17),
        1 + 8 * Math.sin(tilt17),
        8 * Math.cos(angle) * Math.cos(tilt17),
      );
      lens.lookAt(0, 1, 0);
      lens.updateProjectionMatrix();
      lens.updateMatrixWorld();
      const factor = renderer ? Math.min(devicePixelRatio, 1.6) : Math.min(1, 640 / width);
      const W = Math.round(width * factor),
        H = Math.round(height * factor);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
        if (renderer) renderer.setSize(W, H, false);
      }
      if (renderer) renderer.render(world, lens);
      else {
        base.updateMatrixWorld(true);
        const ct = canvas.getContext('2d');
        ct.clearRect(0, 0, W, H);
        cpu(base, lens, ct, W, H);
      }
    }
    frameId = requestAnimationFrame(frame);
  }
  function selectPart(k) {
    if (!parts[k] || k === selected) return;
    selected = k;
    step = 0;
    mount();
    sidebar();
  }
  canvas.onpointerdown = (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: false };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    angle += dx * 0.009;
    tilt17 = Math.min(1.44, Math.max(-0.64, tilt17 + dy * 0.009));
    if (Math.abs(dx) + Math.abs(dy) > 1) drag.moved = true;
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerup = (e) => {
    if (drag && !drag.moved && mode === 'xray') {
      const r = canvas.getBoundingClientRect();
      ray17.setFromCamera(
        { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 },
        lens,
      );
      const hits = ray17.intersectObjects(
        Object.keys(parts).map((k) => groups[k]),
        true,
      );
      let o = hits[0]?.object;
      while (o && !o.userData.key) o = o.parent;
      if (o) selectPart(o.userData.key);
    }
    drag = null;
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    scale17 = Math.min(3.2, Math.max(0.56, scale17 * Math.exp(-e.deltaY * 0.001)));
  };
  function dyno() {
    const limit = Motor181.profiles[model].limit,
      before = RoadGame.specs[model],
      sp = X.tune(before, mods);
    const calc = (s, r) => {
      let torque = (s.acc * 4.1 + s.top * 0.065) * (0.55 + 0.45 * Math.sin((Math.PI * r) / (limit * 1.27)));
      return [(torque * r) / 7127, torque];
    };
    const tracks = [0, 1].map((i) =>
      Array.from({ length: 51 }, (_, k) => calc(sp, 1000 + ((limit - 1000) * k) / 50)[i]),
    );
    const max = Math.max(...tracks.flat()) * 1.15;
    const chart =
      '<svg class="curve17" viewBox="0 0 310 126">' +
      [16, 48, 80, 112]
        .map((y) => '<path d="M8 ' + y + 'H302" stroke="#41526a" stroke-dasharray="3 4"/>')
        .join('') +
      tracks
        .map(
          (l, i) =>
            '<polyline fill="none" stroke="' +
            (i ? '#ffc16b' : '#2ad8ca') +
            '" stroke-width="3" points="' +
            l.map((v, k) => [8 + k * 5.88, 112 - (v / max) * 102].join(',')).join(' ') +
            '"/>',
        )
        .join('') +
      '<path d="M' +
      (8 + (294 * (rpm - 1000)) / (limit - 1000)) +
      ' 5v107" stroke="white"/></svg>';
    const [power, torque] = calc(sp, rpm);
    return (
      '<div class="dyno17"><p>' +
      E(Motor181.profiles[model].label) +
      '</p><b>DYNO · ' +
      rpm +
      ' vòng/phút</b>' +
      chart +
      '<strong>' +
      power.toFixed(1) +
      ' hp</strong>　<span>' +
      torque.toFixed(1) +
      ' Nm</span><p>' +
      before.top +
      ' → ' +
      sp.top +
      ' km/h　 •　' +
      before.acc.toFixed(1) +
      ' → ' +
      sp.acc.toFixed(1) +
      ' m/s²</p></div>'
    );
  }
  function wear(k) {
    return k === c.kind
      ? good()
        ? 2
        : 87
      : Math.floor(8 + ((c.id * 5 + Object.keys(parts).indexOf(k) * 9) % 46));
  }
  function pipeSelector() {
    if (Motor181.profiles[model].electric) return '<p>Xe điện dùng mô tơ, không lắp pô.</p>';
    const can = X.exhaust(mods.pipe);
    return '<section class="pipes183"><label for="pipe183">Pô xe</label><b>' +
      fmt(can?.price || 0) + '</b><select id="pipe183">' +
      '<option value="">Pô nguyên bản</option>' +
      Object.values(X.pipes).map(p=>'<option value="'+p.id+'" '+(p === can ? 'selected' : '')+'>'+
        p.name+' · '+p.note+'</option>').join('') + '</select>' +
      '<div><span>'+ (can ? '+'+can.top+' km/h · '+(can.acc*100).toFixed(1)+'% gia tốc' : 'Âm thanh nguyên bản') +
      '</span>'+btn('hear','Nghe pô')+'</div></section>';
  }
  function sidebar() {
    const panel = Q('.aside17'),
      scroll = panel.scrollTop;
    let content = '';
    if (mode === 'xray') {
      const canRecord = allowed(8) && c.state === 'repair' && !c.repaired;
      content =
        '<h3>Kiểm tra chi tiết</h3><p>Tỷ lệ hao mòn giả lập · Chọn trên xe hoặc danh sách</p>' +
        Object.entries(parts)
          .map(
            ([k, name]) =>
              '<button data-s="part" data-k="' +
              k +
              '" class="part17 ' +
              (k === selected ? 'on' : '') +
              '"><b>' +
              name +
              '</b><i style="--wear:' +
              wear(k) +
              '%;--tint:' +
              (wear(k) > 70 ? '#fc6252' : '#0ba797') +
              '"></i><span>' +
              wear(k) +
              '%</span></button>',
          )
          .join('') +
        '<div class="slab17"><b>' +
        parts[selected] +
        ' · ' +
        (selected === c.kind ? (good() ? 'Đã xử lý' : 'Cần kiểm tra') : 'Theo dõi') +
        '</b><p>' +
        E(Hub16.classes[selected][4]) +
        '</p>' +
        (['diag', 'booked'].includes(c.state) && allowed(0, 7, 8)
          ? btn('scan', 'Chuyển kết quả cho kỹ thuật', '', 'go17')
          : '') +
        '<h4>' +
        (canRecord ? 'Sửa trên phiếu' : 'Thực hành mô phỏng') +
        ' · ' +
        step +
        '/4</h4><div class="pair17">' +
        actions.map((s, i) => btn('step', (i < step ? '✓ ' : '') + s, i, i === step ? 'go17' : '')).join('') +
        '</div>' +
        (step === 4
          ? '<p>Hao mòn mô phỏng sau thay mới còn 2%.</p>' +
            (canRecord ? btn('record', 'Ghi kết quả vào RV' + c.id, '', 'go17') : '')
          : '') +
        btn('reset', 'Thực hiện lại') +
        '</div>';
    } else {
      const saved = CustomGarage.list();
      const perf = X.tune(RoadGame.specs[model],mods);
      content =
        '<div class="tune183"><div><strong>'+perf.top+' km/h</strong><span>'+fmt(X.prices(mods))+'</span></div>'+
        '<div>'+btn('runMod','Chạy thử ngay','','go17')+btn('keepMod','Lưu vào kho')+'</div></div>'+
        pipeSelector() +
        '<div class="manage183">'+btn('myMods','Kho xe độ · '+saved.length) +
        (c.id ? btn('practice','Độ xe mẫu') : '')+'</div>' +
        (saved.length && !c.id ? '<select id="load183" aria-label="Mở lại bản độ"><option value="">Mở bản đã lưu để chỉnh sửa…</option>' +
        saved.map(v=>opt(v.id,v.bike+' · '+CustomGarage.label(v),false)).join('')+'</select>' : '')+
        '<p>'+(c.id ? 'Chạy thử và lưu kho sử dụng bản sao, giữ nguyên phiếu khách.' :
            'Kho cá nhân lưu trên trình duyệt này. Tốc độ và giá là mô phỏng.')+'</p>' +
        '<h3>Gói tùy chỉnh</h3>' +
        Object.entries(items).filter(([k])=>k!=='pipe')
          .map(
            ([k, [name, fee]]) =>
              '<div class="option17"><label><input type="checkbox" data-opt="' +
              k +
              '" ' +
              (mods[k] ? 'checked' : '') +
              '>' +
              name +
              '</label>' +
              (['paint', 'stripe', 'rim'].includes(k)
                ? '<input aria-label="' +
                  name +
                  '" type="color" data-color="' +
                  k +
                  '" value="' +
                  (mods[k] || { paint: '#152131', stripe: '#ff461f', rim: '#ffa329' }[k]) +
                  '">'
                : '') +
              '<small>' +
              fmt(fee) +
              '</small></div>',
          )
          .join('') +
        '<div class="pair17">' +
        btn('sport', 'Đen • cam') +
        btn('clear', 'Nguyên bản') +
        '</div><h3 id="sum17">Tổng ' +
        fmt(X.prices(mods)) +
        '</h3>' +
        (editable() ? btn('save', 'Lưu vào RV' + c.id, '', 'go17') : '') +
        '<div id="dyno17">' +
        dyno() +
        '</div><label>Vòng tua<input id="rpm17" type="range" min="1000" max="' +
        Motor181.profiles[model].limit +
        '" step="100" value="' +
        rpm +
        '"></label>' +
        btn('pdf', 'In cấu hình / Lưu PDF');
    }
    panel.innerHTML = content;
    panel.scrollTop = scroll;
  }
  function open(type, order, index = 0, savedMods = null) {
    stop();
    c = order || { id: 0, bike: BK_N[index], kind: 'plug', plate: 'Xe mẫu', state: 'sample' };
    model = modelId(c.bike);
    mode = type;
    mods = { ...(savedMods || c.mods) };
    if (Motor181.profiles[model].electric) delete mods.pipe;
    selected = c.kind || 'plug';
    alpha = 0;
    spread = mode === 'xray' ? 0.51 : 0;
    angle = 0.38;
    tilt17 = 0.24;
    scale17 = 1;
    xray = true;
    run = true;
    rpm = 5700;
    phase = 0;
    step = 0;
    compare = rot = false;
    if (renderer === undefined) {
      try {
        renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
      } catch {
        renderer = null;
      }
    }
    dialog.innerHTML =
      '<div class="top17"><b>REVORA　/　' +
      (mode === 'xray' ? 'X-RAY' : 'CUSTOMS') +
      '</b>' +
      btn('switch', mode === 'xray' ? 'CUSTOMS' : 'X-RAY') +
      btn('close', 'Đóng ×') +
      '</div><div class="grid17"><main class="stage17"><div class="caption17"><small>' +
      (c.id ? 'RV' + c.id + '　/　' + E(c.plate) : 'CHẾ ĐỘ THỰC HÀNH') +
      '</small>' +
      (c.id
        ? '<h2>' + E(c.bike) + '</h2>'
        : '<select id="sample17">' + BK_N.map((b, i) => opt(i, b, i === model)).join('') + '</select>') +
      '</div><div class="commands17">' +
      (mode === 'xray'
        ? btn('ghost', 'Xuyên thấu') + btn('split', 'Tách rời')
        : btn('compare', 'So bản gốc')) +
      btn('rotate', 'Xoay') +
      btn('play', 'Dừng máy') +
      btn('sound', Life17.audible ? 'Tắt âm' : 'Bật âm') +
      btn('zoom', '＋', 1.2) +
      btn('zoom', '−', 0.8) +
      '</div></main><div class="aside17"></div></div><div id="err17" role="status"></div>';
    Q('.stage17').prepend(canvas);
    sidebar();
    mount();
    prior = performance.now();
    frame(prior);
  }
  function resetCompare() {
    compare = false;
    const b = Q('[data-s=compare]');
    if (b) b.textContent = 'So bản gốc';
    Motor181.stop('sample');
    note('');
  }
  function driveMod(v,sprint) {
    if (!sprint && !CustomGarage.list().length) return note('Kho đang trống. Nhấn Lưu vào kho để thêm xe.');
    cancelAnimationFrame(frameId);
    Motor181.stop('sample');
    Life17.motor(0);
    const resume = () => {
      if (!dialog.open || !canvas.isConnected) return;
      prior = performance.now();
      sidebar();
      engineNote();
      frame(prior);
    };
    if (!Drive.custom(v,sprint)) return resume();
    $('#driveApp').addEventListener('close',resume,{once:true});
  }
  function stop() {
    Motor181.stop('sample');
    cancelAnimationFrame(frameId);
    drag = null;
    reset();
    if (typeof Life17 !== 'undefined') Life17.motor(0);
  }
  function note(s) {
    Q('#err17').textContent = s;
  }
  async function send(action, data) {
    const ok = await Desk16.commit({ action, id: c.id, ...data });
    if (ok) dialog.close();
  }
  dialog.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'sample17') return open(mode, null, +el.value);
    if (el.id === 'load183') {
      const v = CustomGarage.list().find(x=>x.id === Number(el.value));
      if (v) open('custom',null,v.design.model,v.mods);
      return;
    }
    if (el.id === 'pipe183') {
      if (X.exhaust(el.value)) mods.pipe = el.value;
      else delete mods.pipe;
      resetCompare();
      mount();
      sidebar();
      return;
    }
    const k = el.dataset.opt || el.dataset.color;
    if (!k) return;
    if (el.dataset.opt && !el.checked) delete mods[k];
    else mods[k] = Q('[data-color="' + k + '"]')?.value || true;
    resetCompare();
    mount();
    sidebar();
  });
  dialog.addEventListener('input', (e) => {
    if (e.target.id === 'rpm17') {
      rpm = +e.target.value;
      Q('#dyno17').innerHTML = dyno();
      engineNote();
    }
  });
  dialog.addEventListener('click', (e) => {
    const b = e.target.closest('[data-s]');
    if (!b) return;
    const { s, k } = b.dataset;
    if (s === 'practice') return open('custom',null,model);
    if (s === 'myMods') return driveMod(null,false);
    if (s === 'keepMod' || s === 'runMod') {
      resetCompare();
      mount();
      const v = CustomGarage.build(model,mods);
      if (!v) return note('Cấu hình chưa hợp lệ.');
      if (s === 'runMod') return driveMod(v,true);
      try {
        const stored = CustomGarage.save(v);
        sidebar();
        note('Đã lưu trong Kho xe độ · ' + stored.bike + ' · ' + CustomGarage.label(stored));
      } catch { note('Chưa lưu được. Kiểm tra quyền lưu dữ liệu của trình duyệt.'); }
      return;
    }
    if (s === 'hear') {
      try {
        if (!Motor181.sample(model,compare ? false : mods.pipe,()=>{ if(dialog.open && !Drive.opened) engineNote(); })) note('Trình duyệt chưa bật âm thanh.');
      } catch { note('Trình duyệt chưa bật âm thanh.'); }
      return;
    }
    if (s === 'part') return selectPart(k);
    if (s === 'close') return dialog.close();
    if (s === 'switch') return open(mode === 'xray' ? 'custom' : 'xray', c.id ? c : null, model, mods);
    if (s === 'play') {
      run = !run;
      b.textContent = run ? 'Dừng máy' : 'Khởi động';
      engineNote();
    }
    if (s === 'sound') {
      Life17.sound();
      engineNote();
      b.textContent = Life17.audible ? 'Tắt âm' : 'Bật âm';
    }
    if (s === 'rotate') rot = !rot;
    if (s === 'zoom') scale17 = Math.max(0.56, Math.min(3.2, scale17 * +k));
    if (s === 'split') spread = spread >= 0.98 ? 0 : 1;
    if (s === 'ghost') {
      xray = !xray;
      mount();
    }
    if (s === 'compare') {
      compare = !compare;
      b.textContent = compare ? 'Xem bản độ' : 'So bản gốc';
      mount();
    }
    if (s === 'sport' || s === 'clear') {
      mods =
        s === 'clear'
          ? {}
          : {
              paint: '#171d28',
              stripe: '#ff401c',
              rim: '#fa6525',
              ...(Motor181.profiles[model].electric ? {} : {pipe:mods.pipe || 'sport'}),
              wing: true,
              lamp: true,
              kit: true,
            };
      resetCompare();
      mount();
      sidebar();
    }
    if (s === 'save') return send('custom17', { mods });
    if (s === 'scan') return send('scan17', { part: selected });
    if (s === 'reset') {
      step = 0;
      sidebar();
      mount();
    }
    if (s === 'step') {
      if (+k !== step) return note('Hãy thực hiện theo thứ tự từ tháo đến kiểm tra.');
      if (selected !== c.kind) return note('Tìm cụm cần kiểm tra có độ hao mòn cao nhất.');
      step++;
      spread = step < 3 ? 0.84 : 0.24;
      note(step === 4 ? 'Đã kiểm tra xong.' : 'Đã ' + actions[step - 1].toLowerCase());
      mount();
      sidebar();
    }
    if (s === 'record')
      return send('repair17', { part: selected, procedure: 'remove:replace:install:verify' });
    if (s === 'pdf') {
      const report = document.createElement('article');
      report.id = 'print17';
      report.innerHTML =
        '<h2>REVORA MOTO · CUSTOMS</h2><h3>' +
        E(c.bike) +
        ' / ' +
        E(c.plate) +
        '</h3><p>' +
        new Date().toLocaleString('vi-VN') +
        ' · Cấu hình đề xuất · Thông số mô phỏng</p>' +
        Object.entries(mods)
          .map(
            ([p, v]) =>
              '<p>' + items[p][0] + ' ' + (p === 'pipe' ? X.exhaust(v).name : v === true ? '' : E(v)) + ' · ' + fmt(X.prices({[p]:v})) + '</p>',
          )
          .join('') +
        '<h3>Tổng phụ kiện ' +
        fmt(X.prices(mods)) +
        '</h3>' +
        dyno();
      document.body.append(report);
      window.print();
      report.remove();
    }
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) stop();
  });
  return { open, stop };
})();
