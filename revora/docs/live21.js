// Hoạt họa bám đồng hồ của gara. Không cộng tiến độ theo FPS hay theo số tab.
const Live21 = (() => {
  let runs = [],
    offset = 0,
    lastGood = Date.now(),
    selected = '',
    ticket = 0,
    loading = false,
    byIndex = new Map(),
    disconnected = false;
  const enabled = ['admin', 'manager', 'staff'].includes(Access.user.role);
  const now = () => Math.min(Date.now(), lastGood + 3500) + offset;
  const current = () => runs.find((t) => t.id === selected);
  function receive(packet) {
    if (!enabled) return;
    Bridge24.sync(packet);
    lastGood = Date.now();
    offset = packet.now - lastGood;
    disconnected = false;
    const previous = current();
    runs = packet.runs;
    byIndex = new Map(
      runs
        .filter(
          (t) => t.state === 'doing' && t.run.start && (!t.run.reason || t.run.reason === 'Đã tạm dừng'),
        )
        .map((t) => [t.run.index, t]),
    );
    for (const t of [...byIndex.values()]) {
      const r = t.run;
      if (r.pass && Dispatch21.status(t, now()).hand && !byIndex.has(r.inbox.index))
        byIndex.set(r.inbox.index, { ...t, sender: true, run: { ...r, name: r.inbox.name } });
    }
    if (previous?.link22) {
      const same = runs
        .filter((t) => t.link22?.id === previous.link22.id)
        .sort((a, b) => b.link22.n - a.link22.n);
      if (same.length) selected = same[0].id;
      else if (
        !current() &&
        ['done', 'review'].includes(previous.state) &&
        Date.now() - previous.run.finished < 90000
      )
        runs.push(previous);
    }
    if (previous && !current() && previous.state === 'review' && Date.now() - previous.run.finished < 90000)
      runs.push(previous);
    if (previous && !current() && previous.state !== 'review') selected = '';
    paint();
  }
  function entry(i) {
    if (!enabled || !S.net || Twin16.playing) return;
    return byIndex.get(i);
  }
  function step(i) {
    const t = entry(i);
    if (!t) return null;
    const r = t.run,
      info = Dispatch21.status(t, now());
    if (info.hand) {
      const p = r.pass,
        leg = t.sender ? p.give : p.take;
      const ms = info.elapsed - (t.sender ? 0 : p.meet - leg.travel);
      const [x, z, angle] = Dispatch21.pose(leg, ms);
      const moving = ms > 0 && ms < leg.travel,
        dt = info.dt;
      const phase = dt < 0 ? 'carry' : dt < 3400 ? 'give' : 'check';
      const packet = {
        a: r.inbox.index,
        b: r.index,
        x: p.x,
        z: p.z,
        box: p.box,
        to: t.dept,
        phase,
        clock: phase === 'give' ? dt / 1600 : phase === 'check' ? (dt - 3400) / 940 : 0,
      };
      return {
        ...info,
        item: t,
        x,
        z,
        moving,
        packet: dt >= 0 || t.sender ? packet : null,
        yaw: moving ? angle : t.sender ? Math.PI / 2 : -Math.PI / 2,
      };
    }
    if (t.sender) return null;
    const [x, z, yaw] = Dispatch21.pose(r, info.elapsed);
    let aim =
      t.dept === 11
        ? Math.PI / 2
        : [7, 8, 10].includes(t.dept)
          ? -Math.PI / 2
          : t.dept === 0 && r.seat !== 1
            ? 0
            : Math.PI;
    const packet =
      r.pass && info.step === -1
        ? { a: r.inbox.index, b: r.index, box: r.pass.box, phase: 'deliver', clock: 0, to: t.dept, x, z }
        : null;
    return { ...info, item: t, packet, x, z, yaw: info.step < 0 ? yaw : aim };
  }
  // Xe mẫu tại bệ trống, độc lập với xe của khách trong hồ sơ RV.
  function platform(id, bay, job) {
    const t = !job && S.net && !Twin16.playing && [...byIndex.values()].find((t) => t.dept === id);
    const s = t && Dispatch21.status(t, now());
    if (bay.copy21) bay.copy21.visible = false;
    if (!s || s.step < 0) return;
    const m = modelId(t.run.bike || 'Yamaha R3');
    if (!bay.copy21 || bay.copy21.userData.model !== m) {
      if (bay.copy21) {
        bay.lift.top.remove(bay.copy21);
        bay.copy21.traverse((obj) => {
          if (obj.isMesh) obj.geometry.dispose();
        });
      }
      const g = group(bay.lift.top, 0, 0.016, 0);
      bikeBody(g, m);
      merge(g);
      g.userData.model = m;
      bay.copy21 = g;
    }
    bay.copy21.visible = true;
    const height = 0.36 * Math.max(0, Math.min(1, (s.f - 0.08) / 0.16, (0.96 - s.f) / 0.14));
    return { height };
  }
  function tool(part, type) {
    const tools = (part.tools21 ??= {});
    if (!tools[type]) {
      const g = group(part.elbow, 0, -0.355, 0);
      if (type === 'wrench') {
        cyl(g, 0, -0.085, 0, 0.035, 0.42, 0xa9b7c7);
        cyl(g, 0, -0.305, 0, 0.088, 0.066, white, 'z');
        cyl(g, 0, -0.305, 0, 0.045, 0.071, iron, 'z');
        cyl(g, 0, 0.008, 0, 0.049, 0.21, 0xff7636);
      } else if (type === 'meter') {
        box(g, 0, -0.065, 0, 0.23, 0.34, 0.085, 0xffb723);
        box(g, 0, -0.08, 0.046, 0.18, 0.15, 0.02, light(0x25faf0));
        box(g, 0, -0.26, 0, 0.075, 0.14, 0.065, ink);
      } else if (type === 'parcel') {
        box(g, -0.19, -0.07, 0, 0.52, 0.42, 0.38, 0xc18748);
        box(g, -0.19, -0.07, 0, 0.09, 0.426, 0.385, 0xffda97);
        box(g, -0.07, -0.12, 0.196, 0.13, 0.12, 0.01, white);
      } else if (type === 'sponge') {
        box(g, 0, -0.1, 0, 0.24, 0.24, 0.13, 0x2cded7);
        box(g, 0, -0.22, 0, 0.26, 0.06, 0.13, white);
      } else {
        box(g, 0, -0.07, 0, 0.32, 0.425, 0.04, ink);
        box(g, 0, -0.07, 0.023, 0.28, 0.38, 0.011, light(0x76d5ff));
        for (let n = 0; n < 4; n++) box(g, 0, -0.17 + 0.062 * n, 0.032, 0.215, 0.018, 0.008, white);
      }
      merge(g);
      tools[type] = g;
    }
    return tools[type];
  }
  function animate(a, cmd) {
    if (a.tools21) a.tools21.visible = false;
    if (!cmd || cmd.step < 0 || cmd.step === 3 || cmd.item.run.hold) return;
    const { dept } = cmd.item;
    const active = cmd.step === 1;
    const type = active
      ? { 7: 'meter', 8: 'wrench', 9: 'parcel', 10: 'sponge', 11: 'meter' }[dept] || 'tablet'
      : 'tablet';
    const phase = cmd.elapsed / 1000;
    const turn = Math.sin(phase * 5),
      wave = Math.sin(phase * 2.8);
    const part = a.limbs.find((x) => x.side === 1);
    const obj = (a.tools21 = tool(part, type));
    obj.visible = true;
    part.prop.visible = false;
    const left = a.limbs.find((x) => x.side === -1);
    if (type === 'tablet') {
      part.arm.rotation.x = -0.57;
      part.elbow.rotation.x = -1.54;
      part.arm.rotation.z = 0.04;
      left.arm.rotation.x = -1.1 - 0.18 * wave;
      left.elbow.rotation.x = -0.91 - 0.19 * turn;
      left.arm.rotation.z = 0.48;
      a.head.rotation.x = 0.32 + 0.05 * wave;
    } else if (type === 'parcel') {
      for (const l of a.limbs) {
        l.arm.rotation.x = -0.9 - 0.28 * wave;
        l.elbow.rotation.x = -0.75 - 0.21 * wave;
      }
    } else {
      const wipe = type === 'sponge';
      part.arm.rotation.x = -1.15 - (wipe ? 0.5 : 0.22) * turn;
      part.elbow.rotation.x = -0.44 + 0.32 * turn;
      part.arm.rotation.z = 0.12 + 0.23 * wave;
      obj.rotation.z = type === 'wrench' ? 0.85 * turn : wave * 0.16;
      a.body.rotation.x = 0.28 + 0.1 * turn;
      a.head.rotation.x = 0.13 + 0.14 * wave;
    }
  }
  function stop() {
    selected = '';
    const box = document.getElementById('livePanel21');
    if (box) box.hidden = true;
  }
  function paint() {
    const btn = document.querySelector('#rv16 [data-r="jobs21"]');
    const list = runs.filter(Dispatch21.active);
    if (btn) {
      const label = 'Việc 3D' + (list.length ? ' · ' + list.length : '');
      if (btn.textContent !== label) btn.textContent = label;
      btn.classList.toggle('busy21', !!list.length);
    }
    const box = document.getElementById('livePanel21'),
      t = current();
    if (!box) return;
    box.hidden = !t || !Twin16.exists() || Twin16.playing;
    if (box.hidden) return;
    const info = Dispatch21.status(t, now());
    const msg = disconnected ? 'Mất kết nối · Đang thử lại' : info.label;
    const c = t.link22,
      r = t.run;
    if (info.hand && watching === r.index) watching = r.inbox.index;
    if (!info.hand && r.pass && watching === r.inbox.index) watching = r.index;
    const changed = t.id + '-' + t.state + '-' + msg;
    if (box.dataset.state !== changed) {
      box.dataset.state = changed;
      box.innerHTML = `<div class="jobHead21"><b>${esc(t.id)} · ${esc(t.pid)} </b><button data-r="close21" aria-label="Đóng theo dõi">${icon('X')}</button></div><strong>${esc(t.name)}</strong><div class="jobWho21">${esc(t.run.name || 'Chờ nhân vật')} → ${esc(zones[t.dept].short)}${[7, 8, 10, 11].includes(t.dept) && !dockOwner(t.dept) ? ' · Bệ mô phỏng' : ''}</div><div class="jobText21"><span>${esc(msg)}</span><b></b></div><div class="jobTrack21"><i></i></div><div class="jobActions21"><button data-r="detail21">${t.state === 'review' ? 'Xem kết quả' : 'Chi tiết việc'}</button><button data-r="path24" data-i="${esc(t.pid)}">Lộ trình</button><button data-r="profile24" data-i="${esc(t.pid)}">Hồ sơ</button>${['admin','manager'].includes(Access.user.role)&&t.state==='done'?'<button data-r="notify24" data-i="'+esc(t.pid)+'">Báo tin</button>':''}</div>`;
    }
    if (c) {
      box.querySelector('.jobHead21 b').textContent =
        t.pid + '  /  ' + (c.real ? 'VẬN HÀNH' : 'MÔ PHỎNG') + '  ·  ' + c.n + ' / ' + c.total;
      const desc = box.querySelector('.jobWho21');
      if (info.hand) {
        desc.textContent =
          info.dt < 0
            ? r.inbox.name + ' → ' + r.name + ' · ' + zones[t.dept].short
            : info.dt < 3400
              ? r.inbox.name +
                ' · “Tôi chuyển ' +
                (r.pass.box ? 'vật tư' : 'hồ sơ') +
                ' của ' +
                r.inbox.from +
                '.”'
              : r.name + ' · “Đã nhận. Tôi tiếp tục ' + t.id + '.”';
        desc.classList.add('talk22');
      }
      if (!box.querySelector('.total22'))
        box.querySelector('.jobActions21').insertAdjacentHTML('beforebegin', '<div class="total22"></div>');
      const sum = box.querySelector('.total22');
      sum.textContent =
        t.state === 'done' && !c.next
          ? '✓ Đã hoàn tất toàn bộ công việc'
          : t.state === 'review'
            ? 'Chờ quản lý nghiệm thu'
            : c.n -
              1 +
              ' / ' +
              c.total +
              ' bước xong' +
              (c.next ? '   ·   Tiếp theo ' + c.next : '   ·   Bước cuối');
      box.querySelector('[data-r="detail21"]').textContent =
        r.ready && t.state === 'doing'
          ? 'Ghi kết quả'
          : t.state === 'done'
            ? 'Xem kết quả'
            : 'Chi tiết việc';
    }
    box.querySelector('.jobText21 b').textContent = info.pct + '%';
    box.querySelector('.jobTrack21 i').style.width = info.pct + '%';
  }
  function focus(t) {
    selected = t.id;
    document.getElementById('rv16').classList.add('collapsed');
    const i = Dispatch21.status(t, now()).hand ? t.run.inbox.index : t.run.index;
    if (Number.isInteger(i) && !t.run.reason && t.state === 'doing') {
      Twin16.person(i);
      goalYaw = t.link22 ? 0.34 : 0.66;
      goalTilt = 0.52;
      zoom = t.link22 ? 7.5 : 8.6;
    } else Twin16.zone(t.dept);
    layout();
    paint();
  }
  async function watch(id) {
    Center.close();
    await Desk16.open();
    await Desk16.refresh20();
    Desk16.pageTo('list');
    await poll(true);
    const t = runs.find((t) => t.id === id);
    if (t) focus(t);
    else Work20.show21(id);
  }
  async function poll(force = false) {
    if (!enabled || (!force && (loading || document.hidden || (!Twin16.exists() && !Center.active()))))
      return;
    const seq = ++ticket;
    loading = true;
    try {
      const packet = await api('live21');
      if (seq !== ticket) return;
      const prev = current();
      receive(packet);
      const t = current();
      if (
        t &&
        t.state === 'doing' &&
        !t.run.reason &&
        (!prev || prev.run.reason || prev.run.index !== t.run.index) &&
        !Center.active() &&
        Twin16.exists() &&
        !Twin16.playing
      )
        focus(t);
      await Work20.sync21(packet);
    } catch (e) {
      if (Date.now() - lastGood > 3500) disconnected = true;
      if (force) Desk16.message(warn(e));
    } finally {
      if (seq === ticket) loading = false;
    }
  }
  function onAction(a) {
    if (a === 'close21') {
      stop();
      Desk16.pageTo('list');
    } else if (a === 'detail21') Work20.show21(selected);
    else if (['next21', 'jobs21'].includes(a)) Work20.board21();
    else return false;
    return true;
  }
  if (enabled) {
    setInterval(poll, 950);
    setInterval(() => {
      if (!document.hidden) {
        if (Center.active()) Work20.paint21(disconnected);
        else if (Twin16.exists()) paint();
      }
    }, 250);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) poll(true);
    });
  }
  return { entry, step, platform, animate, watch, onAction, stop, now, receive };
})();
