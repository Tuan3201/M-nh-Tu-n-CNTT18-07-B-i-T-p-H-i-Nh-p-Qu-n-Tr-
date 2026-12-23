// Khu mở rộng. Chỉ chuyển sang nghiệp vụ sau khi người chơi chọn điểm đến.
const World18 = (() => {
  const places = [
    ['Showroom', 'Phối xe', 'custom', 6, 0x1686dd],
    ['Động cơ', 'Mở bàn sửa', 'hands', 24, 0xe85139],
    ['Xưởng sơn', 'Chọn màu', 'custom', 12, 0x7d57cc],
    ['Dyno', 'Đo công suất', 'custom', 22, 0x0e9595],
    ['Kho tự động', 'Kiểm tra kho', 'stock', 27, 0xe39624],
    ['Học viện', 'Huấn luyện', 'train', 18, 0x3378d7],
    ['Điều hành', 'Mở BRAIN', 'brain', 3, 0x15325c],
    ['Cà phê', 'Nghỉ cùng đồng đội', 'rest', 9, 0x966342],
    ['Hầm B1', 'Tìm xe chờ giao', 'b1', 10, 0x31576e],
    ['Cứu hộ', 'Gọi cứu hộ', 'rescue', 1, 0xe45433],
    ['Đường thử', 'Chạy thử 1000cc', 'drive', 33, 0x33798b],
    ['Chăm sóc', 'Xem phiếu rửa xe', 'wash', 30, 0x2396c8],
  ];
  function build(root, db, c, start, who) {
    const area = group(root),
      tiles = group(area),
      glass = new T.MeshPhongMaterial({
        color: 0x6dc5e4,
        transparent: true,
        opacity: 0.19,
        depthWrite: false,
        shininess: 94,
      });
    const night = db.climate.night,
      wet = db.climate.rain;
    const road = new T.MeshPhongMaterial({
      color: night ? 0x152637 : 0x384758,
      shininess: wet ? 94 : 28,
      specular: wet ? 0x88a5c1 : 0x14191c,
    });
    box(tiles, 0, -0.23, 0, 122, 0.42, 106, road);
    const shops = [],
      crowd = [],
      cars = [],
      leaves = [],
      spray = [],
      lines = light(0x94f5ff);
    for (let j = 0; j < 40; j++) {
      const a = (j * Math.PI) / 20,
        xx = 65 * Math.cos(a),
        zz = 58 * Math.sin(a),
        height = 9 + ((j * 13) % 23);
      box(tiles, xx, height * 0.5, zz, 8, height, 9, [0x57708f, 0x35577a, 0x96a6b9][j % 3]);
      for (let y = 2; y < height; y += 3)
        box(tiles, xx, y, zz, 8.1, 0.65, 9.1, night ? light(0xffca69) : 0xabcde2);
    }
    for (let r = -1; r <= 1; r++) {
      for (let j = -10; j <= 10; j++) box(tiles, 5 * j, 0.001, 24 * r + 10.5, 2, 0.009, 0.11, white);
      for (let j = -2; j <= 2; j++) {
        const x = j * 20,
          z = r * 24 + 5;
        cyl(tiles, x, 1.6, z, 0.12, 3.3, wood);
        for (let s = -1; s <= 1; s++) {
          const leaf = Human18.oval(
            area,
            x + s * 0.72,
            3.48 + 0.62 * Math.cos(j),
            z,
            1.6,
            1.8,
            1.53,
            s ? 0x26815f : 0x5ea441,
          );
          leaves.push(leaf);
        }
        cyl(tiles, x + 1, 2.12, z + 1, 0.065, 4.32, black);
        cyl(tiles, x + 1, 4.3, z + 1, 0.38, 0.18, light(0xffe4b3));
        for (let m = 0; m < 8; m++) box(tiles, x, 0.006, r * 24 + 7 + m, 2.7, 0.01, 0.36, white);
      }
      for (let k = 0; k < 2; k++) {
        let ride = group(area),
          side = k ? 1 : -1;
        if (k) moto(ride, 0, 0, 0, red);
        else {
          box(ride, 0, 0.7, 0, 4, 0.94, 1.78, white);
          box(ride, 0, 1.28, 0, 2.36, 0.73, 1.63, 0x163451);
          for (let n of [-1, 1])
            for (let s of [-1, 1]) cyl(ride, n * 1.27, 0.41, s * 0.85, 0.43, 0.2, black, 'z');
        }
        merge(ride);
        cars.push({ ride, side, r });
      }
      const walker = Human18.clone(area, 10 + r);
      crowd.push({ walker, r });
    }
    let bot;
    places.forEach(([name, task, key, person, color], i) => {
      const x = (i % 4) * 20 - 30,
        z = Math.floor(i / 4) * 24 - 24;
      const hall = group(tiles, x, 0, z);
      box(hall, 0, 0, 0, 17, 0.15, 12, 0xc5d4dc);
      box(hall, 0, 2, -5.6, 16, 4, 0.2, 0x233a50);
      box(hall, 0, 3.88, 4.84, 16, 0.28, 0.4, color);
      box(hall, 0, 3.62, 4.83, 15.9, 0.075, 0.21, lines);
      for (let s of [-1, 1]) {
        box(hall, 7.78 * s, 1.93, -0.5, 0.17, 3.85, 10.8, 0x304861);
        box(hall, s * 4.95, 1.74, 4.85, 5.82, 3.42, 0.08, glass);
        for (let k of [2, 5, 7.83]) box(hall, k * s, 1.87, 4.87, 0.13, 3.76, 0.14, ink);
        box(hall, 7.4 * s, 3.81, 0, 0.12, 0.08, 9.9, lines);
        plant(hall, s * 6.7, 3.9);
      }
      const doors = [-1, 1].map((s) => {
        const d = group(area, x + s, 0, z + 4.85);
        box(d, 0, 1.73, 0, 1.96, 3.4, 0.08, glass);
        box(d, -s * 0.95, 1.72, 0, 0.06, 3.45, 0.09, teal);
        return d;
      });
      const sign = '#' + color.toString(16).padStart(6, '0');
      board(
        hall,
        0,
        4.33,
        4.99,
        6,
        1.18,
        pad(i + 1) + '  ' + name.toUpperCase(),
        'REVORA   /   DISTRICT 18',
        sign,
      );
      board(hall, 0, 2.51, -5.46, 6, 1.42, 'REVORA  /  ' + name.toUpperCase(), task, sign);
      if ([5, 6, 7].includes(i)) {
        for (const n of [-4, 3]) {
          box(hall, n, 0.9, -2, 3.8, 0.17, 1.22, wood);
          box(hall, n, 0.44, -2, 2, 0.82, 1, ink);
          chair(hall, n, -3.23, color);
          if (i !== 7) pc(hall, n, -2);
          else for (const a of [-1, 0, 1]) cyl(hall, n + a, 1.14, -2, 0.124, 0.25, white);
        }
      } else if (i === 4) {
        for (let k = 0; k < 4; k++)
          for (let j = 0; j < 6; j++)
            box(hall, j * 2 - 5, k * 0.79 + 0.47, -3.2, 1.95, 0.73, 1.68, (k + j) % 2 ? 0xc98d52 : 0xdba973);
        bot = group(area, x, 0.29, z - 1);
        box(bot, 0, 0, 0, 1.45, 0.54, 1.26, gold);
        box(bot, 0, 0.66, 0, 1, 0.81, 1, wood);
      } else {
        for (let j of [-4, 0, 4]) {
          box(hall, j, 0.13, -2, 3.86, 0.16, 1.73, color);
          if (j === 0 && c.id && [1, 8, 10].includes(i)) {
            const m = modelId(c.bike);
            bikeBody(group(hall, j, 0.22, -2), m, 0, bodyStyles[m].paint, false, c.fitted ? c.mods : {});
          } else moto(hall, j, 0.23, -2, [color, red, teal][j / 4 + 1]);
        }
        if (i === 11)
          for (let j = 0; j < 40; j++)
            spray.push(box(area, x + Math.sin(j) * 2, 1, z - 1 + Math.cos(j), 0.023, 0.32, 0.023, lines));
      }
      if (i === 6) {
        box(hall, 0, 4.04, -0.69, 15.8, 0.2, 8.6, 0x4d6074);
        box(hall, 0, 5.17, 3.62, 15.8, 2.08, 0.12, glass);
        box(hall, 0, 6.36, 3.62, 16, 0.26, 0.24, ink);
        box(hall, 0, 6, -5.6, 16, 4, 0.2, 0x163657);
        board(hall, 0, 6, -5.45, 6, 1.36, 'OPERATIONS', 'REVORA   /   02');
        box(hall, 0, 5.02, -2, 5, 0.18, 1.8, wood);
        pc(group(hall, 0, 4.14, 0), 0, -2);
        for (let j = 0; j < 16; j++)
          box(hall, -5.9, 0.12 + j * 0.26, 3.75 - j * 0.49, 1.56, 0.25, 0.53, iron);
        for (let s of [-1, 1]) box(hall, 5 + s, 3.5, 1, 0.09, 7, 2.4, glass);
      }
      shops.push({ x, z, doors });
    });
    merge(tiles);
    const car = box(area, 15, 0.08, 1, 1.95, 0.09, 2.4, gold);
    const player = Human18.clone(area, Access.user.dept == null ? 3 : 3 * Access.user.dept),
      guide = Human18.clone(area, who ?? c.tech ?? 24);
    const rain = [];
    if (wet) {
      for (let j = 0; j < 4; j++) {
        const drops = group(area);
        for (let k = 0; k < 130; k++)
          box(
            drops,
            Math.random() * 70 - 35,
            Math.random() * 12,
            Math.random() * 65 - 32,
            0.018,
            0.38,
            0.018,
            0x9ddaff,
          );
        merge(drops);
        rain.push(drops);
      }
    }
    let action = '',
      elapsed = 0;
    const cup = group(guide.limbs[1].elbow, 0, -0.39, 0);
    cyl(cup, 0, 0, 0, 0.07, 0.17, white);
    cyl(cup, 0, 0.09, 0, 0.069, 0.011, wood);
    const book = group(guide.limbs[1].elbow, 0, -0.39, 0);
    box(book, 0, 0, 0, 0.35, 0.043, 0.43, teal);
    box(book, 0, 0, 0.01, 0.32, 0.062, 0.38, white);
    let x,
      z,
      y = 0,
      angle = Math.PI,
      zoom = 0,
      near,
      level = 0,
      up = false,
      speed = 0,
      walk = 0,
      metro = false;
    function go(i) {
      near = i;
      action = '';
      const h = shops[i];
      x = h.x;
      z = h.z + 7;
      angle = Math.PI;
      zoom = level = y = speed = 0;
      up = false;
      guide.root.position.set(x + 1.77, 0.09, z - 4.5);
    }
    go(start);
    const permitted = (xx, zz) => {
      if (Math.abs(xx) > 47 || Math.abs(zz) > 38) return false;
      if (level > 2 && !(Math.abs(xx - 10) < 7.6 && zz > -5.2 && zz < (Math.abs(xx - 4.1) < 1 ? 4.1 : 3.56)))
        return false;
      return !shops.some(({ x, z }, i) => {
        const a = Math.abs(xx - x),
          b = zz - z;
        return (
          a < 8.1 &&
          b > -5.9 &&
          b < 5.15 &&
          (a > 7.36 || b < -5.15 || (b > 4.53 && a > 1.64) || (b < -0.65 && a < 5.6 && level < 1 && i !== 6))
        );
      });
    };
    function frame(dt, t, keys, cam) {
      angle += (+keys.has('a') - keys.has('d')) * dt * 2.04;
      const sx = Math.sin(angle),
        sz = Math.cos(angle);
      speed +=
        ((+keys.has('w') - keys.has('s')) * (keys.has('shift') ? 7 : 3) - speed) * (1 - Math.exp(-dt * 12));
      if (permitted(x + sx * dt * speed, z)) x += sx * dt * speed;
      if (permitted(x, z + sz * dt * speed)) z += sz * dt * speed;
      let min = Infinity;
      shops.forEach(({ x: xx, z: zz, doors }, i) => {
        const d = Math.hypot(x - xx, z - zz - 3.5);
        if (d < min) {
          min = d;
          near = i;
        }
        doors.forEach(
          (o, j) =>
            (o.position.x +=
              (xx + (j ? 1 : -1) * (d < 5 ? 2.98 : 1) - o.position.x) * (1 - Math.exp(-dt * 7))),
        );
      });
      if (Math.abs(x - 4.1) < 0.96 && Math.abs(z) < 4.2) {
        level = Math.min(4.14, Math.max(0, (4 - z) * 0.53));
        up = level > 2;
      } else if (up || level > 0) level = Math.min(4.14, Math.max(0, level + (up ? 1 : -1) * dt * 2.1));
      car.position.y = 0.08 + level;
      y = level + 0.09;
      walk += dt * Math.abs(speed) * 0.36;
      player.root.visible = zoom !== 1;
      player.root.position.set(x, y, z);
      player.root.rotation.y = angle;
      Human18.animate(player, walk, Math.min(1, Math.abs(speed) / 2.9));
      elapsed += dt;
      const moving = action ? Math.max(0, 1 - elapsed / 2) : 0;
      if (action) {
        const site = shops[action === 'rest' ? 7 : 5];
        guide.root.position.set(site.x + 2.12, 0.09, site.z + 0.49 + 2.3 * moving);
      }
      Human18.animate(guide, t, Math.min(1, moving * 8), min < 5 && !action);
      guide.root.lookAt(x, 0.09, z);
      if (moving) guide.root.rotation.y = Math.PI;
      cup.visible = action === 'rest' && !moving;
      book.visible = action === 'train' && !moving;
      if (action && !moving) {
        const l = guide.limbs[1];
        l.arm.rotation.x = -0.8;
        l.elbow.rotation.x = cup.visible ? -1.53 - 0.57 * Math.cos(t * 2) : -0.89;
        guide.head.rotation.x = book.visible ? 0.38 : 0.04;
        if (book.visible) guide.limbs[0].arm.rotation.x = -1.21;
      }
      crowd.forEach(({ walker, r }) => {
        walker.root.position.set(35 * Math.sin(t * 0.092 + r * 2), 0, r * 24 + 6);
        walker.root.rotation.y = Math.cos(t * 0.092 + r * 2) > 0 ? 1.571 : -1.571;
        Human18.animate(walker, t, 1);
      });
      cars.forEach(({ ride, r, side }) => {
        ride.position.set((((t * (5 + r) + r * 12 + 120) % 96) - 48) * side, 0, r * 24 + 10.5 + side * 2);
        ride.rotation.y = side === 1 ? 0 : Math.PI;
      });
      leaves.forEach((o, i) => (o.rotation.z = 0.08 * Math.sin(t * 1.6 + i)));
      bot.position.x = -30 + Math.sin(t) * 5;
      spray.forEach((o, i) => (o.position.y = 3 - ((t * 3 + i * 0.42) % 3)));
      rain.forEach((o, i) => (o.position.y = -(t * 8 + i * 3) % 12));
      if (zoom === 2) {
        cam.position.set(x + 13, 47, z + 31);
        cam.lookAt(x, 0, z);
      } else {
        const dist = zoom === 1 ? -0.19 : 4.4;
        cam.position.set(x - sx * dist, y + (zoom === 1 ? 1.79 : 3.14), z - sz * dist);
        cam.lookAt(x + sx * 3.85, y + 1.36, z + sz * 3.85);
      }
      return { near, min, x, z };
    }
    return {
      go,
      frame,
      perform(key) {
        action = key;
        elapsed = 0;
      },
      turn: (v) => (angle += v),
      view: () => (zoom = (zoom + 1) % 3),
      lift() {
        if (near !== 6) go(6);
        x = 15;
        z = 1;
        up = !up;
        angle = Math.PI;
      },
      dispose: () => {
        road.dispose();
        glass.dispose();
      },
    };
  }
  return { build, places };
})();
