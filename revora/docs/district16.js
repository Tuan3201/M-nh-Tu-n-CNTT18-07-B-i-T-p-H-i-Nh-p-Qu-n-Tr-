// Khu phố nằm trên cùng cảnh Three.js với gara. Một đơn vị bản đồ ứng với một mét mô phỏng.
const District16 = (() => {
  const base = 480,
    keys = new Set(),
    cars = [],
    lights = [],
    pins = [],
    drops = [];
  let city,
    truck,
    deck,
    blueLight,
    tyres = [],
    load,
    moto,
    driver,
    beacon,
    stop,
    trip = null,
    auto = false,
    controlling = false,
    physical,
    dirty = false,
    at = 0;
  const keyMap = { arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd', ' ': ' ' };
  function key(k, on) {
    k = keyMap[k] || k;
    if (on) {
      keys.add(k);
      auto = false;
    } else keys.delete(k);
  }
  function create() {
    city = group(scene, base, 0, 0);
    const land = group(city);
    box(land, 0, -0.55, 0, 171, 1, 171, 0x70997d);
    for (const d of [-48, 0, 48])
      for (const cross of [false, true]) {
        const r = group(land, cross ? 0 : d, 0, cross ? d : 0);
        r.rotation.y = cross ? Math.PI / 2 : 0;
        box(r, 0, 0, 0, 12, 0.1, 135, 0x354257);
        for (let i = -66; i <= 66; i += 4)
          if (Math.abs(i - Math.round(i / 48) * 48) > 6) {
            box(r, 0, 0.07, i, 0.13, 0.02, 2.1, 0xffd075);
            for (const s of [-1, 1]) box(r, s * 5.68, 0.07, i, 0.1, 0.02, 4, white);
          }
        for (const z of [-48, 0, 48])
          for (const s of [-1, 1]) {
            for (let x = -5; x <= 5; x++) box(r, x, 0.083, z + s * 7, 0.53, 0.029, 1.37, white);
            const p = group(land, cross ? z + s * 6.6 : d + s * 6.56, 0, cross ? d - s * 6.56 : z - s * 6.6);
            cyl(p, 0, 1.62, 0, 0.081, 3.24, ink);
            box(p, 0, 3.12, 0, 0.52, 1.05, 0.55, ink);
            const lamp = orb(city, p.position.x, 3.53, p.position.z, 0.29, 0.29, 0.29, gold);
            lights.push({ lamp, cross });
          }
      }
    const colors = [0x93bcd6, 0xffb575, 0xb8badd, 0xe7ddd1, 0x4db4b0, 0x577796];
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 4; k++) {
        const x = i * 48 - 72,
          z = k * 48 - 72;
        box(land, x, 0.066, z, 35.8, 0.22, 35.8, 0xb3c3c3);
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) {
            const h = 3 + ((i * 7 + k * 5 + sx * 4 + sz * 2 + 9) % 7) * 1.32;
            const g = group(land, x + sx * 7.2, 0, z + sz * 7.2);
            if (i === 1 && k === 1 && sx === 1 && sz === 1) {
              box(g, 0, 0.15, 0, 12, 0.2, 12, 0x395671);
              for (const side of [-1, 1]) box(g, side * 5, 2.22, 0, 0.35, 4.3, 10, teal);
              box(g, 0, 4.5, 0, 11, 0.22, 10, white);
              board(g, 0, 4.2, 5.23, 10, 2.1, 'REVORA', 'RESCUE    /    24 H', '#006a72');
              continue;
            }
            box(g, 0, h / 2, 0, 10, h, 10, colors[(i + k + sx + sz + 6) % 6]);
            box(g, 0, h, 0, 10.34, 0.32, 10.34, white);
            box(g, -2, h + 0.55, 1, 3, 1, 2, iron);
            for (let y = 1.53; y < h - 0.57; y += 2.32)
              for (const sign of [-1, 1]) {
                box(g, 0, y, 5.015 * sign, 8, 0.95, 0.08, 0x31557b);
                box(g, 5.015 * sign, y, 0, 0.08, 0.95, 8, 0x31557b);
                box(g, 2, y, 5.073 * sign, 1.4, 0.86, 0.06, 0xffd48d);
              }
          }
        for (let n = 0; n < 6; n++)
          for (const s of [-1, 1]) {
            const p = group(land, x - 14 + n * 5.6, 0, z + s * 15.7);
            cyl(p, 0, 1.09, 0, 0.157, 2, wood);
            orb(p, 0, 2.37, 0, 1.1, 1.35, 1.07, n % 2 ? 0x069876 : 0x45b375);
          }
      }
    for (let n = 0; n < 12; n++) {
      const car = group(city);
      box(car, 0, 0.61, 0, 3.6, 0.79, 1.66, colors[n % 6]);
      box(car, 0, 1.16, 0, 2, 0.58, 1.57, 0x1a3c5c);
      for (const s of [-1, 1]) for (const d of [-1, 1]) cyl(car, 1.08 * s, 0.4, 0.8 * d, 0.34, 0.17, ink, 'z');
      merge(car);
      cars.push(car);
    }
    Hub16.points.forEach(([name, x, z], i) => {
      const pin = actor('rvStop', i, base + x, 0, name, 1.2, 3);
      pin.position.z = z;
      pin.userData.hit.scale.x = 4;
      board(pin, 0, 4.3, 0, 7.2, 1.63, name, '0' + i, '#16385d');
      const ring = new T.Mesh(new T.TorusGeometry(3.37, 0.115, 6, 48), light(teal));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.16;
      pin.add(ring);
      pins.push(pin);
    });
    merge(land);
    truck = group(city);
    const body = group(truck);
    box(body, 0.04, 0.73, 0, 6.48, 0.34, 2.33, ink);
    box(body, 2.13, 1.25, 0, 2.08, 1.19, 2.44, 0xf65727);
    box(body, 2.17, 2.1, 0, 1.9, 1.04, 2.33, 0x234456);
    box(body, 2.17, 2.65, 0, 2.05, 0.12, 2.49, 0xff7939);
    box(body, 3.22, 1.08, 0, 0.16, 0.49, 1.3, ink);
    for (let i = 0; i < 3; i++) box(body, 3.318, 0.95 + i * 0.13, 0, 0.032, 0.04, 1.12, iron);
    for (const s of [-1, 1]) {
      box(body, 3.215, 1.25, 0.9 * s, 0.14, 0.29, 0.43, light(0xfff2d3));
      box(body, 1.79, 1.31, 1.235 * s, 1.1, 0.22, 0.044, white);
      for (const x of [-2.08, 2.09]) {
        const w = group(truck, x, 0.57, 1.14 * s);
        cyl(w, 0, 0, 0, 0.57, 0.39, black, 'z');
        cyl(w, 0, 0, 0.205 * s, 0.315, 0.03, iron, 'z');
        box(w, 0, 0, 0.23 * s, 0.16, 0.51, 0.02, white);
        merge(w);
        tyres.push(w);
      }
    }
    box(body, 1, 1.7, 0, 0.21, 1.7, 2.54, 0xffba4a);
    merge(body);
    blueLight = box(truck, 2.16, 2.82, 0, 0.46, 0.19, 1.51, light(blue));
    deck = group(truck, -1.08, 1.04, 0);
    box(deck, 0, 0, 0, 4.28, 0.19, 2.38, 0x56697e);
    for (const s of [-1, 1])
      for (let k = 0; k < 10; k++)
        box(deck, -1.93 + k * 0.43, 0.06, s * 1.17, 0.405, 0.17, 0.134, k % 2 ? gold : ink);
    merge(deck);
    driver = group(truck);
    cyl(driver, 0, 1.19, 0, 0.314, 0.76, 0xff8131);
    orb(driver, 0, 1.79, 0, 0.29, 0.32, 0.29, 0xe6a575);
    cyl(driver, 0, 2, 0, 0.32, 0.18, 0xffd135);
    for (const s of [-1, 1]) {
      cyl(driver, 0, 0.499, s * 0.15, 0.126, 0.9, ink);
      box(driver, 0.11, 0.13, s * 0.15, 0.38, 0.2, 0.24, black);
    }
    const arms = [-1, 1].map((s) => {
      const p = group(driver, 0, 1.43, 0.313 * s);
      cyl(p, 0, -0.31, 0, 0.091, 0.65, 0xf6652a);
      orb(p, 0, -0.667, 0, 0.105, 0.12, 0.116, black);
      return p;
    });
    driver.userData.arms = arms;
    beacon = group(city);
    for (let k = 0; k < 3; k++) box(beacon, 0, 0.27 + k * 0.2, 0, 1.8 - k * 0.5, 0.11, 0.34, light(0x00ffd0));
  }
  function focus(c, motor) {
    if (!city) create();
    city.visible = true;
    pins.forEach((p) => (p.visible = true));
    if (load) load.visible = !!c && Hub16.traffic.includes(c.state);
    if (!c || !Hub16.traffic.includes(c.state)) {
      trip = null;
      truck.visible = false;
      beacon.visible = false;
      stop = null;
      return;
    }
    if (!trip || c.id !== trip.id || c.state !== trip.state) {
      reset();
      physical = { ...c.pos, speed: 0 };
      stop = Hub16.goal(c);
      if (moto !== motor || load?.userData.order !== c.id) {
        if (load) {
          load.parent.remove(load);
          load.traverse((n) => {
            if (n.isMesh) n.geometry.dispose();
          });
        }
        moto = motor;
        load = group(truck);
        load.userData.order = c.id;
        bikeBody(load, motor, 0, bodyStyles[motor].paint, false, c.fitted ? c.mods : null);
        merge(load);
      }
    } else if (!controlling) physical = { ...c.pos, speed: 0 };
    trip = c;
    truck.visible = beacon.visible = true;
  }
  function reset() {
    keys.clear();
    controlling = false;
    auto = false;
    dirty = false;
    trip = null;
  }
  function hide() {
    reset();
    if (city) city.visible = false;
    for (const pin of pins) pin.visible = false;
  }
  function autopilot() {
    auto = !auto;
    controlling = true;
    keys.clear();
  }
  function frame(dt, t, canDrive, onMove) {
    if (!city?.visible) return;
    const phase = t % 16;
    for (const { lamp, cross } of lights) lamp.material = light(phase < 8 === cross ? 0x26ff99 : 0xff384c);
    for (let i = 0; i < cars.length; i++) {
      const car = cars[i],
        cross = i % 2 === 1,
        s = i < 6 ? 1 : -1;
      const m = ((Math.floor(i / 2) % 3) - 1) * 48 + s * 3.18;
      const tt = t + (cross ? 0 : 8);
      const offset = Math.floor(tt / 16) * 48 + Math.min(8, tt % 16) * 6;
      const u = (((offset + 36 + 48 * (i % 3)) % 144) - 72) * s;
      car.position.set(cross ? u : m, 0.06, cross ? m : u);
      car.rotation.y = cross ? 0 : Math.PI / 2;
    }
    if (!trip) return;
    const p = physical,
      [, x, z] = stop;
    if (canDrive && trip.state !== 'loading' && (keys.size || controlling)) {
      controlling = true;
      dt = Math.min(0.09, dt);
      const ox = p.x,
        oz = p.z;
      if (auto) {
        const dx = x - p.x,
          dz = z - p.z;
        const horizontal = Math.abs(dx) > 0.1 && Math.abs(p.z - Math.round(p.z / 48) * 48) < 0.2;
        const side = !horizontal && Math.abs(p.x - Math.round(p.x / 48) * 48) > 0.2;
        const u = horizontal ? dx : side ? Math.round(p.x / 48) * 48 - p.x : 0;
        const v = u ? 0 : Math.abs(dz) > 0.1 ? dz : Math.round(p.z / 48) * 48 - p.z;
        const d = Math.hypot(u, v);
        if (Math.hypot(dx, dz) < 0.16) {
          auto = false;
          p.speed = 0;
        } else {
          p.a = shiftAngle(p.a, Math.atan2(-v, u), 1 - Math.exp(-dt * 9));
          const f = Math.min(1, (dt * 12) / (d || 1));
          p.x += u * f;
          p.z += v * f;
          p.speed = 12;
        }
      } else {
        const target = keys.has(' ') ? 0 : keys.has('w') ? 15 : keys.has('s') ? -7 : 0;
        p.speed += (target - p.speed) * (1 - Math.exp(-dt * (keys.has(' ') ? 12 : 3)));
        p.a += (+keys.has('a') - keys.has('d')) * dt * 1.86;
        p.x += Math.cos(p.a) * p.speed * dt;
        p.z -= Math.sin(p.a) * p.speed * dt;
      }
      if (!Hub16.fits(p.x, p.z)) {
        p.x = ox;
        p.z = oz;
        p.speed = 0;
      }
      dirty = dirty || Math.hypot(p.x - ox, p.z - oz) > 0.0001 || keys.size > 0;
      if (dirty && performance.now() - at > 420) {
        dirty = false;
        at = performance.now();
        onMove({ ...p });
      }
    }
    truck.position.set(p.x, 0.07, p.z);
    truck.rotation.y = p.a;
    tyres.forEach((w) => (w.rotation.z -= (dt * p.speed) / 0.57));
    blueLight.material = light(Math.floor(t * 4) % 2 ? 0x257aff : 0xff5531);
    const loading = trip.state === 'loading',
      off = trip.state === 'out';
    const step = Math.min(1, Math.max(0, (Date.now() - trip.since) / 4000));
    const ramp = loading ? Math.sin(Math.PI * step) : 0;
    deck.position.set(-1.08 - ramp * 0.86, 1.04 - ramp * 0.46, 0);
    deck.rotation.z = ramp * 0.216;
    const progress = loading ? smooth((step - 0.14) / 0.7) : off ? 0 : 1;
    load.position.set(-5.3 + 4.22 * progress, 0.05 + 1.11 * progress - 0.19 * ramp, 0);
    load.rotation.z = ramp * 0.216;
    if (off) {
      load.position.set(x, 0, z);
      load.parent !== city && city.add(load);
      load.position.y = 0.1;
    } else if (load.parent !== truck) truck.add(load);
    driver.visible = loading;
    driver.position.set(-5.25 + 4.2 * progress + Math.sin(step * 19) * 0.05, 0, -1.39);
    driver.userData.arms.forEach((p, k) => (p.rotation.x = -1.08 + Math.sin(step * 18 + k) * 0.27));
    beacon.position.set(x, 0.11 + Math.sin(t * 3) * 0.07, z);
    if (view === 'tow') target.set(base + p.x - 1, 1, p.z);
  }
  function info() {
    return trip
      ? { p: physical, d: Math.hypot(physical.x - stop[1], physical.z - stop[2]), dest: stop[0], auto }
      : null;
  }
  return { base, focus, hide, frame, key, autopilot, info, reset, clear: () => keys.clear() };
})();
