// Bản sao phản ánh lệnh đã ghi nhận. Hiển thị độc lập với giao dịch kế toán.
const Twin16 = (() => {
  let previous = null,
    data,
    selected = 0,
    town = false,
    playback = null,
    marks16 = [],
    last = 0,
    product = 0,
    curb = [],
    inFlight = false;
  const names = staff.map((x) => x.name);
  const exists = () => !!previous;
  const activeCase = () => data?.cases.find((q) => q.id === selected);
  function clear() {
    for (const v of vehicles.values()) removeVehicle(v);
    vehicles.clear();
    team.forEach((a, i) => {
      const [x, z] = station(i, 0);
      a.o.position.set(x, 0.066, z);
      a.route = [];
      a.task = null;
      a.work = a.walk = 0;
      if (a.special) a.special.root.visible = false;
      for (const l of a.limbs) l.arm.visible = true;
    });
  }
  function enter() {
    if (previous) return;
    if (liveGarage) toggleDemo();
    closePage(false);
    save();
    Handover.suspend();
    previous = S;
    S = fresh();
    S.net = true;
    S.auto = false;
    S.speed = 1;
    S.labels = true;
    clear();
    document.body.classList.add('rvOn');
    $('#rv16').hidden = false;
    layout();
    overview();
    last = 0;
    data = null;
    selected = 0;
  }
  function exit() {
    if(typeof Live21!=="undefined")Live21.stop();
    if (!previous) return;
    District16.hide();
    clear();
    for (const el of [...marks16, ...curb]) el.visible = false;
    staff.forEach((p, i) => (p.name = names[i]));
    town = false;
    playback = null;
    S = previous;
    previous = null;
    Handover.resume();
    document.body.classList.remove('rvOn', 'rvRain');
    $('#rv16').hidden = true;
    layout();
    setCamera('iso');
    mark();
    render(true);
  }
  function overview() {
    town = false;
    District16.hide();
    setCamera('iso');
    target.set(0, 1, 0);
    zoom = 1.18;
    goalYaw = 0.34;
    goalTilt = 0.8;
  }
  function zone(i) {
    town = false;
    District16.hide();
    goZone(i);
    zoom = 4.35;
  }
  function person(i) {
    zone(staff[i].z);
    focusZone = -1;
    watching = i;
    view = 'person';
    zoom = 8;
  }
  function shelf(pid) {
    product = pid;
    zone(9);
    const p = position[9];
    target.set(p.x, 1.3, p.z + 2.12);
    zoom = 6.85;
    goalTilt = 0.48;
    goalYaw = 0.16;
    refreshProps();
  }
  function refreshProps() {
    if (!data) return;
    if (!marks16.length) {
      for (const i of [7, 8, 10, 11]) {
        const g = actor('rvMachine', i, bayX(i) + 1.92, dockZ(i), 'Bảo trì · ' + zones[i].short, 0.53, 2.2);
        cyl(g, 0, 0.79, 0, 0.069, 1.54, ink);
        box(g, 0, 1.53, 0, 1.32, 0.95, 0.13, gold);
        for (let s of [-1, 1]) box(g, 0, 1.52, 0.09, 0.14, 0.93, 0.052, red).rotation.z = s * 0.78;
        marks16.push(g);
      }
      for (let i = 0; i < 24; i++) {
        const p = position[9],
          g = actor('rvStock', 0, p.x + ((i % 8) - 3.5) * 0.57, p.z + 2.03, 'Thùng phụ tùng', 0.25, 0.48);
        g.position.y = 0.13 + Math.floor(i / 8) * 0.52;
        box(g, 0, 0.24, 0, 0.526, 0.46, 0.56, i % 2 ? 0xe79442 : 0xf6b44f);
        box(g, 0, 0.25, 0.294, 0.337, 0.188, 0.022, white);
        box(g, 0, 0.25, 0.314, 0.195, 0.091, 0.012, blue);
        curb.push(g);
      }
    }
    marks16.forEach((g) => (g.visible = !!data.equipment[g.userData.meta.id]));
    const prod = data.products.find((q) => q.id === product) || data.products[0];
    curb.forEach((g, i) => {
      g.visible = !!prod && i < prod.qty.reduce((n, v) => n + v, 0);
      g.userData.meta.title = prod?.name || '';
      g.userData.meta.id = prod?.id;
    });
  }
  function city(c, wide = false) {
    town = true;
    setCamera('iso');
    District16.focus(c, c ? modelId(c.bike) : 0);
    if (c && Hub16.traffic.includes(c.state) && !wide) {
      view = 'tow';
      target.set(District16.base + c.pos.x, 1, c.pos.z);
      zoom = 3.05;
      goalYaw = 0.19;
      goalTilt = 0.86;
    } else {
      view = 'town';
      target.set(District16.base, 0, 0);
      zoom = 0.57;
      goalTilt = 1.19;
      goalYaw = 0.05;
    }
  }
  function focus(id) {
    selected = id;
    const c = activeCase();
    if (!c) return;
    if (Hub16.traffic.includes(c.state) || c.state === 'rescue') return city(c, c.state === 'rescue');
    zone(Hub16.dep(c.state));
    const j = jobOf(c.id);
    if (j || (Hub16.open(c) && !Hub16.traffic.includes(c.state) && c.state !== 'rescue')) {
      tracking = c.id;
      view = 'track';
      focusZone = -1;
      zoom = 7;
      goalYaw = 0.57;
      goalTilt = 0.47;
    }
  }
  function sync(d) {
    const old = data;
    data = d;
    if (!old) last = d.rev;
    if (playback) return;
    if (town) {
      const c = activeCase();
      if (!c || !Hub16.traffic.includes(c.state)) District16.focus(null, 0);
      else District16.focus(c, modelId(c.bike));
    }
    const changes = d.events.filter((e) => e.rev > last).reverse();
    for (const e of changes) {
      if (e.from != null && !e.id && e.zone !== e.from)
        Handover.shared('alert' + e.rev, e.rev, e.from, e.zone);
      if (e.from != null && e.zone !== e.from && e.id) Handover.shared('RV' + e.id, e.rev, e.from, e.zone);
      if (['buy', 'authorize', 'stock', 'settle', 'payroll'].includes(e.action)) {
        const pair = { buy: [9, 1], authorize: [1, 9], stock: [9, 5], settle: [5, 9], payroll: [6, 5] }[
          e.action
        ];
        Handover.shared(-e.rev, 1, ...pair);
      }
      const c = d.cases.find((x) => x.id === e.id);
      if (c?.pid && e.action === 'issue') product = c.pid;
    }
    last = d.rev;
    if (!old || old.rev !== d.rev || old.ledgerRev !== d.ledgerRev) refreshProps();
    if (old && activeCase()?.state !== old.cases.find((c) => c.id === selected)?.state) focus(selected);
  }
  function make(c) {
    const j = {
      id: c.id,
      k: c.kind || 'full',
      bike: c.bike,
      plate: c.plate,
      customer: c.customer || '',
      path: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      index: 0,
      staff: -1,
      left: 18,
      duration: 18,
      history: [],
      design: { model: modelId(c.bike), trim: 0 },
    };
    j.flow = {
      slot: c.slot,
      stage: 'ready',
      time: 0,
      bay: -1,
      to: -1,
      off: 1,
      guestX: 0,
      guestZ: 0,
      guestAngle: 0,
      stride: 0,
      roll: 0,
      x: 0,
      z: 0,
      a: 0,
    };
    [j.flow.guestX, j.flow.guestZ] = guestSeat(j.flow);
    return j;
  }
  // Nội suy theo độ dài tuyến, dùng cùng điểm nắm ghi đông với chế độ tự do.
  function transport(c, j, t, assign) {
    const f = j.flow,
      dest = Hub16.dep(c.state);
    const routes = {
      diag: [-1, 7],
      repair: c.backup ? [8, 7] : [c.log?.[0]?.action === 'redo' ? 11 : -1, 8],
      wash: [c.lastBay || 8, 10],
      qc: [10, 11],
      bill: [11, 98],
    };
    const ends = routes[c.state];
    if (!ends) return false;
    const [from, to] = ends;
    const path = getRoute(from, to);
    const length = path.at(-1).s;
    const release = atBay(from) ? 1.55 : 0;
    const duration = Math.max(3.1, Math.min(10, length / 2.5));
    if (t >= duration + release) return false;
    const index = dest === 8 ? c.tech : dest === 5 ? 9 : dest * 3;
    if (!assign(index)) return false;
    f.bay = from;
    f.to = to;
    const distance = length * smooth(Math.max(0, (t - release) / duration));
    let k = 1;
    while (k < path.length - 1 && path[k].s < distance) k++;
    const a = path[k - 1],
      b = path[k],
      v = (distance - a.s) / (b.s - a.s);
    f.x = a.x + (b.x - a.x) * v;
    f.z = a.z + (b.z - a.z) * v;
    f.a = shiftAngle(a.a, b.a, v);
    f.stage = t < release ? 'grip' : 'push';
    f.rollingBack = b.reverse;
    f.roll += (distance - (f.lastDist ?? 0)) * (b.reverse ? -1 : 1);
    f.lastDist = distance;
    const [x, z] = handlePoint(f, 1.04);
    f.worker = { x, z, a: f.a + 1.23, path: [] };
    return true;
  }
  function jobs(dt) {
    const busy = new Set(),
      list = playback ? [playback] : data.cases;
    const pool = S.jobs;
    S.jobs = list
      .filter((c) => Hub16.open(c) && !Hub16.traffic.includes(c.state) && c.state !== 'rescue')
      .map((c) => {
        let j = pool.find((q) => q.id === c.id && q.snap === c.since && q.status === c.state) || make(c);
        j.mods = c.fitted ? c.mods : null;
        j.status = c.state;
        j.snap = c.since;
        j.k = c.kind || 'full';
        const f = j.flow,
          t = Math.max(0, (Date.now() - c.since) / 1000) * (playback ? 6 : 1),
          z = Hub16.dep(c.state);
        f.time = t;
        f.to = -1;
        f.rollingBack = false;
        j.staff = -1;
        f.worker = null;
        f.stage = 'ready';
        j.index = Math.max(
          0,
          steps.findIndex((a) => a[0] === z),
        );
        function assign(id) {
          const ok = (i) =>
            !S.people[i].off &&
            !busy.has(i) &&
            !(typeof Live21!=="undefined" && Live21.entry(i)) &&
            !data.cases.some((v) => v.helper === i && v.state === 'repair' && !v.repaired) &&
            !Handover.get(i) &&
            !Object.values(data.equipment).some((q) => q.person === i);
          const n = [id, ...roomTeam(z).map((u) => u.id)].find((i) => i >= 0 && ok(i));
          if (n == null) return false;
          j.staff = n;
          busy.add(n);
          return true;
        }
        if (
          (data.lab?.power === 'off' && [7, 8, 10, 11].includes(z)) ||
          (z === 8 && (data.equipment[c.backup ? 7 : 8] || data.people[c.tech]?.off))
        ) {
          f.bay = z === 8 && c.backup ? 7 : z;
          [f.x, f.z, f.a] = bikeDock(f.bay);
          f.stage = 'ready';
          return j;
        }
        if (transport(c, j, t, assign)) return j;
        if (['diag', 'repair', 'wash', 'qc'].includes(c.state)) {
          f.bay = z === 8 && c.backup ? 7 : z;
          [f.x, f.z, f.a] = bikeDock(f.bay);
          f.stage = 'work';
          j.left = 18 - (t % 18);
          if (assign(z === 8 ? c.tech : z * 3)) {
            const [x, z0] = toolPoint(j);
            f.worker = { x, z: z0, path: [], a: f.a };
          }
        } else if (['ready', 'pickup', 'home'].includes(c.state)) {
          f.stage = 'stored';
          f.bay = 200 + c.slot;
          f.parkTravel ??= 0;
          const outgoing = c.state !== 'ready',
            duration = parkSeconds(f);
          if (t < duration && assign(9)) {
            f.stage = outgoing ? 'retrieve' : 'park';
            f.rollingBack = outgoing;
            parkPose(f, outgoing ? 1 - t / duration : t / duration);
          } else if (!outgoing) parkPose(f, 1);
          else {
            f.stage = 'waitingGuest';
            f.x = finalX + 2.8;
            f.z = laneZ;
            f.a = 0;
            f.guestX = f.x;
            f.guestZ = f.z + 1.04;
            f.guestAngle = Math.PI;
            if (assign(9)) {
              f.worker = { x: f.x - 1.35, z: f.z + 1.04, a: Math.PI / 2, path: [] };
              f.stage = 'return';
              f.time = (t - duration + 60) % 3;
            }
          }
        } else if (c.state === 'bill') {
          f.bay = 98;
          f.x = finalX;
          f.z = laneZ;
          f.a = 0;
        } else {
          f.bay = 400 + c.slot;
          f.a = 0;
          f.x = -24 + (c.slot % 6) * 4.22;
          f.z = 6.27 + Math.floor(c.slot / 6) * 1.8;
          if (c.state === 'booked' && t < 4) {
            f.x -= 9 * (1 - smooth(t / 3));
            f.roll = 9 * smooth(t / 3);
            f.off = smooth(t - 3);
            f.stage = 'off';
          }
        }
        return j;
      });
    indexedCount = -1;
    for (const id of liftZones) S.equipment[id + '|Bàn nâng'] = !!data.equipment[id];
  }
  function frame(dt, onMove, canDrive) {
    if (!data) return;
    const d = Math.min(0.15, dt);
    S.sim += d;
    S.night = data.climate.night || data.lab?.power === 'off';
    document.body.classList.toggle('rvRain', data.climate.rain);
    data.people.forEach((p, i) => {
      const run=typeof Live21!=='undefined'&&Live21.entry(i)
      staff[i].name=run?.run?.name||p.name||names[i]
      S.people[i].off = !run&&(p.off || p.online === false);
    });
    jobs(d);
    runPlatforms(d);
    animateActors(d);
    team.slice(0, 36).forEach((a, i) => {
      const shown = !S.people[i].off || owner(i) || Handover.get(i);
      if (!shown) {
        a.o.visible = false;
        if (a.special) a.special.root.visible = false;
      }
    });
    if (town) {
      if (playback?.trail?.length && Hub16.traffic.includes(playback.state)) {
        const points = playback.trail,
          n = Math.min(1, (Date.now() - playback.since) / 3100) * (points.length - 1);
        const a = points[Math.floor(n)],
          b = points[Math.ceil(n)],
          w = n % 1;
        const pos = { x: a.x + (b.x - a.x) * w, z: a.z + (b.z - a.z) * w, a: shiftAngle(a.a, b.a, w) };
        District16.focus({ ...playback, pos }, modelId(playback.bike));
      }
      District16.frame(d, S.sim, canDrive && !playback, onMove);
    }
  }
  function replay(c) {
    playback = c;
    District16.hide();
    town = false;
    if (!c) {
      last = data.rev;
      refreshProps();
      if (activeCase()) focus(selected);
      else overview();
      return;
    }
    if (Hub16.traffic.includes(c.state)) {
      city(c);
      return;
    }
    zone(Hub16.dep(c.state));
    if (Hub16.open(c) && c.state !== 'rescue') {
      tracking = c.id;
      focusZone = -1;
      view = 'track';
      zoom = 6.5;
      goalTilt = 0.51;
    }
  }
  return {
    enter,
    exit,
    exists,
    overview,
    zone,
    person,
    shelf,
    city,
    focus,
    sync,
    frame,
    replay,
    activeCase,
    assist: (i) =>
      !playback && data?.cases.find((c) => c.state === 'repair' && c.helper === i && !c.repaired),
    maintenance: (i) => Object.entries(data?.equipment || {}).find(([, e]) => e.person === i)?.[0],
    get town() {
      return town;
    },
    get playing() {
      return !!playback;
    },
    get selected() {
      return selected;
    },
  };
})();
