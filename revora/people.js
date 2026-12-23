// Nhân viên: cơ thể nhiều khớp, chuyển động theo quãng đường thực tế.
let watching = -1;
const crewColors = [0x192636, 0x512d24, 0x282032, 0x4b362d, 0x171e29];
function makeStaff() {
  prepareWalkways();
  const rounded = new T.SphereGeometry(1, 9, 6);
  function round(o, x, y, z, a, b, c, col) {
    return mesh(o, rounded, col, x, y, z, a, b, c);
  }
  staff.forEach((u, i) => {
    const unit = zones[u.z],
      id = u.z,
      role = i % 3,
      home = position[id],
      tech = id >= 7,
      color = u.hall !== undefined ? halls[u.hall].color : parseInt(unit.color.slice(1), 16),
      skin = [0xf6b382, 0xffcf9f, 0xd99063, 0xfab87f, 0xfbc799][i % 5],
      hair = crewColors[(i * 3) % 5],
      coat =
        u.hall !== undefined
          ? ink
          : [
              0xe7f6ff, 0x17264c, 0xaf1637, 0x6b275f, 0xff6029, 0x096353, 0x672e9b, 0xecfcfe, 0x263249,
              0x383690, 0x0a809c, 0x284637,
            ][id];
    let spot = station(i, 0),
      o = actor('person', i, spot[0], spot[1], u.name + ' · ' + u.role, 0.49, 2.26);
    shadow(o, 0, 0, 1.66, 1.14, 0.007);
    const hips = group(o, 0, 0.86, 0),
      body = group(hips),
      shirt = group(body),
      head = group(body, 0, 0.732, 0);
    round(shirt, 0, 0.312, 0, 0.335, 0.442, 0.222, coat);
    cyl(shirt, 0, 0.221, 0, 0.307, 0.36, coat).scale.z = 0.21;
    round(shirt, 0, 0.545, 0, 0.36, 0.174, 0.214, tech ? color : coat);
    cyl(shirt, 0, 0.049, 0, 0.32, 0.099, black).scale.z = 0.216;
    box(shirt, 0, 0.045, 0.209, 0.137, 0.074, 0.018, 0xa8b5c7);
    cyl(shirt, 0, 0.678, 0, 0.128, 0.202, skin);
    cyl(shirt, 0, 0.616, 0, 0.182, 0.083, white);
    if (tech) {
      box(shirt, 0, 0.339, 0.213, 0.534, 0.062, 0.018, 0xbce0e8);
      box(shirt, 0.161, 0.216, 0.197, 0.146, 0.111, 0.028, color);
      box(shirt, -0.3, 0.035, 0.095, 0.123, 0.163, 0.161, 0x304359);
    } else {
      for (let side of [-1, 1])
        box(shirt, side * 0.069, 0.514, 0.196, 0.124, 0.155, 0.028, white).rotation.z = side * 0.4;
      box(shirt, 0, 0.376, 0.217, 0.067, 0.302, 0.022, role === 0 ? color : 0x132946);
      box(shirt, -0.167, 0.387, 0.21, 0.133, 0.083, 0.027, white);
      box(shirt, -0.17, 0.393, 0.229, 0.081, 0.023, 0.01, blue);
    }
    // Dấu hiệu nhận biết của 12 tổ nằm trên thân áo và di chuyển cùng khớp.
    if (u.hall === undefined) {
      const stripe = (x, y, w, h, tint, angle = 0, z = 0.242) => {
        const patch = box(shirt, x, y, z, w, h, 0.023, tint);
        patch.rotation.z = angle;
      };
      switch (id) {
        case 0: // Khăn quàng chữ V
          for (const side of [-1, 1]) stripe(0.076 * side, 0.531, 0.085, 0.235, color, -side * 0.66);
          stripe(0.064, 0.369, 0.075, 0.215, color, 0.45);
          break;
        case 1: // Ve áo và cầu vai
          for (const side of [-1, 1]) {
            stripe(0.137 * side, 0.425, 0.034, 0.374, color, -side * 0.4);
            stripe(0.24 * side, 0.578, 0.12, 0.046, color, 0, 0.175);
          }
          for (let k = 0; k < 3; k++) stripe(0.03, 0.15 + k * 0.058, 0.028, 0.028, color);
          break;
        case 2:
          for (const x of [0.111, 0.188]) stripe(x, 0.337, 0.039, 0.5, white);
          break;
        case 3:
          stripe(0, 0.29, 0.53, 0.09, color);
          stripe(0, 0.24, 0.39, 0.024, white);
          break;
        case 4:
          stripe(0, 0.328, 0.59, 0.116, ink, 0.64);
          stripe(0, 0.254, 0.52, 0.036, white, 0.64);
          break;
        case 5:
          stripe(0, 0.397, 0.085, 0.31, color);
          stripe(0.164, 0.355, 0.16, 0.12, white);
          for (const x of [0.135, 0.189]) stripe(x, 0.404, 0.022, 0.132, ink, 0, 0.26);
          break;
        case 6:
          for (const side of [-1, 1]) stripe(0.069 * side, 0.422, 0.031, 0.386, color, -side * 0.36);
          stripe(0, 0.207, 0.184, 0.139, white);
          stripe(0, 0.241, 0.151, 0.038, color, 0, 0.26);
          break;
        case 7:
          stripe(0, 0.258, 0.55, 0.057, color);
          stripe(0.189, 0.378, 0.044, 0.347, color);
          break;
        case 8:
          for (const side of [-1, 1]) stripe(0.176 * side, 0.426, 0.071, 0.37, color);
          stripe(0, 0.223, 0.46, 0.243, color);
          stripe(0, 0.24, 0.28, 0.1, ink, 0, 0.263);
          break;
        case 9:
          for (const side of [-1, 1]) {
            stripe(0.177 * side, 0.334, 0.091, 0.49, 0xdafa69);
            stripe(0.177 * side, 0.334, 0.039, 0.49, white, 0, 0.26);
          }
          stripe(0, 0.175, 0.547, 0.052, 0xdafa69);
          break;
        case 10:
          stripe(0, 0.245, 0.45, 0.359, 0x98e9ff);
          for (const side of [-1, 1]) stripe(0.154 * side, 0.486, 0.053, 0.303, 0x98e9ff);
          stripe(0, 0.183, 0.23, 0.104, color, 0, 0.264);
          break;
        case 11:
          for (let a = 0; a < 8; a++)
            for (let b = 0; b < 2; b++)
              stripe((a - 3.5) * 0.066, 0.34 - b * 0.064, 0.066, 0.064, (a + b) % 2 ? white : ink);
          break;
      }
      box(shirt, 0, 0.43, -0.22, 0.39, 0.093, 0.026, color);
    }
    box(shirt, -0.14, 0.43, 0.217, 0.131, 0.05, 0.012, ink);
    for (let n = 0; n < 3; n++)
      box(shirt, -0.17 + n * 0.031, 0.43, 0.228, 0.014, 0.034, 0.01, n === 0 ? color : white).rotation.z =
        -0.31;
    merge(shirt);
    shirt.scale.x = 0.89;
    // Nét mặt, tóc, kính và mũ thay đổi theo vị trí.
    round(head, 0, 0.205, 0, 0.344, 0.376, 0.329, skin);
    for (const side of [-1, 1]) {
      round(head, 0.324 * side, 0.189, -0.013, 0.06, 0.084, 0.05, skin);
      round(head, 0.13 * side, 0.218, 0.3, 0.036, 0.057, 0.022, 0x1b2330);
      box(head, 0.129 * side, 0.3, 0.29, 0.099, 0.022, 0.015, hair).rotation.z = -side * 0.113;
      box(head, 0.124 * side, 0.235, 0.323, 0.012, 0.014, 0.006, white);
      if (i % 7 === 1 || (id === 1 && role === 0)) {
        const geo = geos.glasses ?? (geos.glasses = new T.TorusGeometry(0.093, 0.012, 4, 12));
        mesh(head, geo, ink, 0.128 * side, 0.211, 0.329, 1, 0.8, 1);
        box(head, 0, 0.22, 0.33, 0.088, 0.015, 0.012, ink);
      }
    }
    round(head, 0, 0.137, 0.316, 0.036, 0.033, 0.031, 0xe49972);
    for (let s of [-1, 1])
      box(head, s * 0.037, 0.063, 0.289, 0.081, 0.018, 0.014, 0x8e453e).rotation.z = s * 0.22;
    round(head, 0, 0.403, -0.055, 0.373, 0.267, 0.352, hair);
    round(head, 0, 0.246, -0.162, 0.349, 0.263, 0.235, hair);
    if (tech) {
      round(head, 0, 0.477, 0, 0.386, 0.224, 0.377, color);
      round(head, 0, 0.429, 0.277, 0.374, 0.051, 0.268, coat);
      box(head, 0, 0.535, 0.357, 0.123, 0.061, 0.026, white).rotation.z = -0.23;
    } else {
      round(head, -0.085, 0.439, 0.21, 0.304, 0.123, 0.141, hair).rotation.z = 0.265;
      if (i % 3 === 1) {
        round(head, 0, 0.133, -0.34, 0.153, 0.297, 0.141, hair).rotation.x = 0.48;
        round(head, 0, 0.336, -0.339, 0.145, 0.071, 0.116, color);
      }
      if (i % 3 === 2) {
        for (let s of [-1, 1]) round(head, 0.292 * s, 0.242, -0.064, 0.094, 0.293, 0.171, hair);
      }
      if (id === 3) {
        box(head, 0.365, 0.197, 0.007, 0.086, 0.181, 0.123, ink);
        line(head, [0.35, 0.174, 0.05], [0.127, 0.1, 0.329], 0.018, ink);
      }
    }
    if (u.hall === undefined) {
      if (id === 3) {
        for (const side of [-1, 1]) round(head, side * 0.35, 0.203, -0.007, 0.073, 0.124, 0.126, color);
        round(head, 0.122, 0.103, 0.34, 0.055, 0.038, 0.038, color);
      }
      if (id === 7) {
        box(head, 0, 0.216, 0.345, 0.538, 0.145, 0.04, 0x06415c);
        box(head, 0, 0.24, 0.37, 0.49, 0.027, 0.01, 0x44e9ed);
      }
      if (id === 9 || id === 11) box(head, 0, 0.53, 0.37, 0.341, 0.056, 0.038, id === 9 ? 0xdafa69 : white);
      if (id === 10) round(head, 0, 0.46, 0.303, 0.35, 0.056, 0.282, white);
    }
    merge(head);
    head.scale.set(0.897, 0.931, 0.9);
    // Chớp mắt lệch nhịp, giữ nguyên kính và vành mũ.
    const lids = group(head);
    for (const sign of [-1, 1]) {
      round(lids, 0.13 * sign, 0.218, 0.305, 0.056, 0.071, 0.025, skin);
      box(lids, 0.13 * sign, 0.208, 0.331, 0.084, 0.012, 0.008, hair);
    }
    merge(lids);
    lids.visible = false;
    const lips = round(head, 0, 0.059, 0.3, 0.063, 0.014, 0.018, 0x863d38);
    if (typeof Human18 !== 'undefined') Human18.face(head, i, skin, hair, color, tech, lids, lips);
    const limbs = [];
    for (const side of [-1, 1]) {
      let upper = group(hips, 0.151 * side, 0, 0),
        arm = group(body, 0.306 * side, 0.562, 0);
      cyl(upper, 0, -0.171, 0, 0.132, 0.35, 0x293954);
      round(upper, 0, -0.338, 0, 0.132, 0.137, 0.144, 0x22304a);
      round(upper, 0, -0.123, 0.011, 0.138, 0.234, 0.142, 0x293954);
      merge(upper);
      const knee = group(upper, 0, -0.357, 0);
      cyl(knee, 0, -0.167, 0, 0.111, 0.334, 0x22304a);
      if (tech) cyl(knee, 0, -0.212, 0, 0.114, 0.05, color);
      round(knee, 0, -0.12, -0.021, 0.117, 0.16, 0.127, 0x22304a);
      merge(knee);
      const foot = group(knee, 0, -0.346, 0);
      round(foot, 0, -0.046, 0.071, 0.138, 0.116, 0.217, black);
      box(foot, 0, -0.114, 0.066, 0.241, 0.062, 0.375, tech ? iron : 0x94a4b8);
      merge(foot);
      round(arm, 0, 0, 0, 0.131, 0.15, 0.135, tech ? color : coat);
      cyl(arm, 0, -0.141, 0, 0.113, 0.291, tech ? color : coat);
      cyl(arm, 0, -0.234, 0, 0.116, 0.038, tech ? white : color);
      round(arm, 0, -0.133, 0, 0.121, 0.163, 0.122, tech ? color : coat);
      merge(arm);
      const elbow = group(arm, 0, -0.303, 0);
      cyl(elbow, 0, -0.128, 0, 0.092, 0.293, tech ? 0x233751 : skin);
      round(elbow, 0, -0.31, 0, 0.099, 0.125, 0.096, tech ? 0x172934 : skin);
      if (side === 1 && role === 0) cyl(elbow, 0, -0.211, 0, 0.099, 0.059, iron);
      for (let j = 0; j < 4; j++)
        round(
          elbow,
          0.044 - j * 0.029,
          -0.383,
          0.022,
          0.021,
          0.055 - Math.abs(1.4 - j) * 0.006,
          0.031,
          tech ? 0x142335 : skin,
        );
      round(elbow, -side * 0.074, -0.337, 0.052, 0.037, 0.059, 0.04, tech ? ink : skin);
      merge(elbow);
      const prop = group(elbow, 0, -0.346, 0);
      if (side === 1) {
        if (tech && id !== 9 && (u.hall === undefined || role === 0)) {
          cyl(prop, 0, -0.103, 0, 0.038, 0.328, 0xabbccd);
          cyl(prop, 0, -0.31, 0, 0.088, 0.05, white, 'z');
        } else {
          box(prop, 0, -0.07, 0, 0.368, 0.477, 0.044, ink);
          box(prop, 0, -0.07, -0.026, 0.316, 0.407, 0.011, light(0x71d7ff));
        }
        merge(prop);
      }
      limbs.push({ side, upper, knee, foot, arm, elbow, prop });
    }
    o.rotation.y = 0.36;
    o.scale.setScalar([1.1, 1.035, 1.075][role]);
    const label = document.createElement('button');
    label.className = 'staffTag';
    label.hidden = true;
    label.dataset.a = 'person';
    label.dataset.v = i;
    label.textContent = u.name.split(' ').slice(-2).join(' ');
    label.title = u.name + ' · ' + u.role;
    label.style.setProperty(
      '--badge',
      u.hall === undefined ? unit.color : '#' + halls[u.hall].color.toString(16).padStart(6, '0'),
    );
    $('#labels').append(label);
    let uniform;
    if (u.hall === undefined && role === 0) {
      for (const x of limbs) {
        x.prop.visible = false;
        x.arm.rotation.z = x.side * 0.13;
      }
      uniform = hips.clone(true);
    }
    team.push({
      uniform,
      lips,
      lids,
      look: { coat, color, skin, hair },
      label,
      o,
      hips,
      body,
      head,
      limbs,
      role,
      tech,
      id,
      // Hướng hợp lệ ngay cả khi khung hình đầu tiên có thời lượng bằng 0.
      yaw: o.rotation.y,
      phase: 0,
      walk: 0,
      work: 0,
      route: [],
      task: '',
      speed: 0,
      gesture: 0,
      bend: 0,
      glance: 0,
      mode: 'Sẵn sàng',
    });
  });
}
// Lưới đi bộ với lề bao quanh đồ nội thất; tìm đường qua cửa, lối giữa các dãy.
const GRID = 4,
  NX = 241,
  NZ = 161,
  walkable = new Uint8Array(NX * NZ);
const cell = (x, z) => Math.round((z + 20) * GRID) * NX + Math.round((x + 30) * GRID);
const point = (c) => [(c % NX) / GRID - 30, Math.floor(c / NX) / GRID - 20];
function prepareWalkways(rooms = position) {
  walkable.fill(1);
  function wall(x, z, w, d, pad = 0.38) {
    for (
      let a = Math.max(0, Math.ceil((x - w / 2 - pad + 30) * 4));
      a <= Math.min(NX - 1, Math.floor((x + w / 2 + pad + 30) * 4));
      a++
    )
      for (
        let b = Math.max(0, Math.ceil((z - d / 2 - pad + 20) * 4));
        b <= Math.min(NZ - 1, Math.floor((z + d / 2 + pad + 20) * 4));
        b++
      )
        walkable[b * NX + a] = 0;
  }
  wall(0, -19.48, 60, 1.2);
  wall(0, 19.67, 60, 0.34);
  wall(-29.76, 0, 0.62, 40);
  wall(29.85, 0, 0.7, 40);
  rooms.forEach(({ x, z }, id) => {
    let block = (dx, dz, w, d, pad) => wall(x + dx, z + dz, w, d, pad);
    for (let side of [-1, 1]) {
      block(side * 5.9, 0, 0.1, 8.8);
      block(side * 3.88, 4.36, 4.03, 0.15);
    }
    if ([0, 7, 8, 10].includes(id)) {
      for (let side of [-1, 1]) block(side * 3.93, -4.34, 3.96, 0.18);
    } else block(0, -4.34, 11.8, 0.18);
    if (id !== 9) block(5.18, -3.55, 0.72, 0.78);
    if (id < 7) block(-5.13, 3.54, 0.77, 0.74);
    if (id === 0) {
      block(0, -0.38, 6, 1.54);
      for (let s of [-1, 1]) block(s * 1.7, -1.56, 0.84, 0.81);
    } else if (id === 1) block(0, -0.43, 5.3, 3.77);
    else if (id === 2) {
      for (let s of [-1, 1]) block(s * 2.65, -0.75, 3.72, 3.7);
    } else if (id === 9) {
      for (let u of [-2.95, 2.65]) for (let v of [-3.38, -0.12]) block(u, v, 3.2, 1);
    } else if ([7, 8, 10, 11].includes(id)) {
      block(0, 0, 1.94, 4.5, 0.19);
      block(4.29, -0.42, 1.4, 1.25);
      if (id !== 10) block(-3.17, 0.2, 1.2, 1.1);
      block(-3.85, -3.63, 3.14, 1.04);
      block(3.39, -3.63, 3.14, 1.04);
    } else {
      for (let s of [-1, 1]) {
        block(s * 2.7, -1.93, 3.3, 1.31);
        block(s * 2.7 + 0.12, -0.91, 0.82, 0.8);
      }
      if (id === 3 || id === 6) block(-3.46, 1.84, 2.72, 0.8);
      if (id === 3) block(3.6, 1.64, 2.06, 1);
    }
  });
}
function clearPath(a, b) {
  let n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) * 9);
  for (let i = 1; i <= n; i++)
    if (!walkable[cell(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)]) return false;
  return true;
}
const parents = new Int32Array(NX * NZ),
  queueCells = new Int32Array(NX * NZ);
function pathTo(from, to) {
  const src = cell(...from),
    end = cell(...to);
  if (src === end || clearPath(from, to)) return [to];
  parents.fill(-1);
  let n = 1;
  parents[src] = src;
  queueCells[0] = src;
  for (let k = 0; k < n && parents[end] < 0; k++) {
    const pos = queueCells[k];
    for (let next of [pos + 1, pos - 1, pos + NX, pos - NX]) {
      if (!walkable[next] || parents[next] !== -1) continue;
      parents[next] = pos;
      queueCells[n++] = next;
    }
  }
  if (parents[end] === -1) return [];
  let route = [],
    temp = end;
  while (temp !== src) {
    route.push(point(temp));
    temp = parents[temp];
  }
  route[0] = to;
  let result = [],
    a = from;
  while (route.length) {
    let i = 0;
    while (i < route.length - 1 && !clearPath(a, route[i])) i++;
    a = route[i];
    result.push(a);
    route.length = i;
  }
  return result;
}
function station(i, mode, rooms = position, workers = staff) {
  const id = workers[i].z,
    role = i % 3,
    p = rooms[id],
    s = role - 1;
  if (workers[i].hall !== undefined) {
    const hall = workers[i].hall,
      k = mode === 2 ? 1 : mode === 1 ? 2 : mode === 3 ? 3 : 0;
    if (hall >= 3) {
      const { x, z } = halls[hall];
      const dx = [-6, 6, 11][role],
        dz = [7.5, 6.3, 8.6][role];
      return [x + dx + (role === 0 ? -1 : 1) * [0, -1.4, 1.6, 2.1][k], z + dz + [0, -1.6, 1.2, 1.9][k]];
    }
    // Lối đi phía trước dây chuyền, tách khỏi tuyến xe nâng.
    const stationX = [
      [-4.25, -4.5, -2.54, -5.31],
      [3.75, 4.55, 2.25, 5.05],
      [6.42, 6.84, 6.37, 6.03],
    ][role][k];
    let stationZ =
      role === 2
        ? [3.54, 3.24, 2.49, 4.02][k]
        : hall === 2
          ? [4.44, 4.05, 4.19, 4.88][k]
          : [3.22, 1.82, 2.84, 4.04][k];
    return [45.8 + stationX, lineZ(hall) + stationZ];
  }
  let x = s * 3.46,
    z = 2.45 + (role === 1 ? 0.54 : 0);
  if (id === 0 && role !== 1) {
    x = 3.5 * s;
    z = -1.48;
  }
  if ([3, 6].includes(id) && !role) {
    x = -3.13;
    z = 3.16;
  }
  if (id === 3 && role === 2) {
    x = 2.08;
    z = 2.87;
  }
  if (mode === 1) {
    x = s * 2.1;
    z = 3.47;
  }
  if (mode === 2) {
    if ([7, 8, 10, 11].includes(id)) {
      x = s * 1.44 - 0.4;
      z = id === 10 ? 1.95 : 1.6;
    } else if (id === 9) {
      x = [-2.93, -0.43, 2.7][role];
      z = 1.05;
    } else if (id === 0) {
      x = s * 2.71;
      z = role === 1 ? 1.12 : -1.82;
    } else if (id === 1 || id === 2) {
      x = s * 2.34;
      z = 2.15;
    } else if (id === 3) {
      x = [-1.31, 0.13, 2.03][role];
      z = 1.15;
    } else {
      x = [-2.68, 0, 2.71][role];
      z = 0.24;
    }
  }
  // Các điểm kiểm tra tại bàn, kệ và hai bên bệ, không đi ngang qua bệ nâng.
  if (mode === 6) {
    const rounds = {
      0: [
        [-4.48, 2.46],
        [0, 1.04],
        [4.36, 2.51],
      ],
      1: [
        [-3.56, -1.77],
        [0.07, 2.37],
        [4.13, 3.41],
      ],
      2: [
        [-1.16, 2.32],
        [0.04, -1.42],
        [1.53, 2.39],
      ],
      3: [
        [-1.2, 0.08],
        [0.1, -2.23],
        [1.94, 0.25],
      ],
      6: [
        [-1.29, 0.07],
        [0.07, -2.43],
        [3.48, 0.17],
      ],
      9: [
        [-4.96, -2.07],
        [0.03, -3.23],
        [4.85, -2.14],
      ],
    };
    const point =
      rounds[id] ||
      (liftZones.includes(id)
        ? [
            [-4.97, -2.17],
            [-1.74, 0.43],
            [2.39, -2.37],
          ]
        : [
            [-3.63, 0.14],
            [0, -2.56],
            [3.49, 0.13],
          ]);
    [x, z] = point[role];
  }
  if (mode === 3) {
    x = 4.92;
    z = 3.73 - role * 0.97;
    if (id === 3) x = 1.92;
  }
  if (mode === 4) {
    x = [-1.99, -0.68, 0.68, 1.99][[3, 6, 12, 18].indexOf(i)];
    z = 2.09;
    return [rooms[1].x + x, rooms[1].z + z];
  }
  if (mode === 5) {
    x = s * 1.18;
    z = 2.54;
  }
  if (id === 1 && mode === 0 && role !== 0) {
    x = s === 0 ? 3.4 : 4.92;
    z = 0.39;
  }
  if ([7, 8, 10, 11].includes(id)) {
    if (mode === 2) {
      x = id === 11 ? -1.54 : 1.54;
      z = s * 0.92;
    }
    if (mode === 0 || mode === 1 || mode === 5) {
      x = [-3.98, -2.27, 3.86][role] + (mode === 5 ? 0.42 : mode === 1 ? -0.44 : 0);
      z = mode === 5 ? 3.38 : mode === 1 ? 2.96 : 2.13;
    }
  }
  return [p.x + x, p.z + z];
}
function walkStaff(dt) {
  if (S.paused || !(dt > 0)) return;
  const t = S.sim,
    sec = dt * S.speed,
    workList = active();
  if (typeof Handover !== 'undefined') Handover.advance(sec);
  team.forEach((a, i) => {
    const { o, body, hips, head, limbs, id, role } = a,
      job = workList.find((q) => q.staff === i);
    if (o.position.x < -200 && !insideB1(job?.flow)) {
      o.position.set(finalX, 0.066, laneZ - 1);
      a.task = null;
      a.route = [];
    }
    let working =
      job &&
      !job.held &&
      !S.units[id].paused &&
      !offlineBay(id) &&
      !job.review &&
      (!liftZones.includes(id) || liftState(id).mode === 'auto');
    const hall = staff[i].hall,
      atPlant = hall !== undefined,
      off = S.people[i].off;
    let mode = S.people[i].off ? 3 : S.meeting && [3, 6, 12, 18].includes(i) ? 4 : working ? 2 : 0;
    if (hall >= 3) {
      const a = production(),
        available = !off && !lineBlock();
      working = available && !!a.slots[hall - 3] && a.p < 0.6;
      mode = off ? 3 : working ? 2 : available && (t / 4 + i) % 3 < 1.7 ? 1 : 0;
    } else if (atPlant) {
      let line = factoryState().lines[hall];
      const atLeft = line.reverse ? line.p > 0.65 : line.p < 0.35,
        atRight = line.reverse ? line.p < 0.35 : line.p > 0.65;
      working = !off && line.play && !machineStop(hall) && (role === 2 || (role === 0 ? atLeft : atRight));
      mode = off
        ? 3
        : working
          ? 2
          : line.play && !machineStop(hall) && line.p > 0.35 && line.p < 0.65
            ? 1
            : 0;
    } else if (!mode && !S.units[id].paused && !job) {
      // Lệch nhịp theo phòng và ca để luôn có người trực tại chỗ.
      const cycle = (t + 5 * role + ((id * 1.79) % 15)) % 15;
      if (cycle < 5) mode = 6;
      else if (cycle >= 9 && cycle < 11.5 && role !== 1) mode = 1;
    }
    const duty = operation(job),
      packet = typeof Handover !== 'undefined' ? Handover.get(i) : null;
    const serviceZone = S.net && Twin16.maintenance(i);
    const support = S.net && !packet && !job && !serviceZone && !off && Twin16.assist?.(i);
    const cmd21=S.net && !job&&!packet&&!serviceZone&&!support&&typeof Live21!=='undefined'&&Live21.step(i);
    if(cmd21){
      a.task='live21';a.route=[];mode=9;working=cmd21.step>=0&&cmd21.step<3&&!cmd21.item.run.hold
    }else if (support) {
      const loc = position[support.backup ? 7 : 8],
        dest = 'help18-' + support.id + '-' + !!support.backup;
      if (a.task !== dest) {
        a.task = dest;
        a.route = pathTo([o.position.x, o.position.z], [loc.x + 1.35, loc.z + 1.18]);
      }
      mode = 8;
      working = !a.route.length;
    } else if (serviceZone && !packet && !job) {
      const number = +serviceZone,
        p = position[number];
      const task = 'fix' + number;
      if (a.task !== task) {
        a.task = task;
        a.route = pathTo([o.position.x, o.position.z], [p.x - 1.48, p.z + 0.84]);
      }
      mode = 8;
      working = !a.route.length;
    } else if (packet) {
      mode = 7;
      working = false;
    } else if (duty) {
      working =
        !job.held &&
        !S.units[id].paused &&
        !offlineBay(id) &&
        ['work', 'check', 'secure', 'return'].includes(duty.stage);
      mode = 2;
      a.route = [];
      a.task = 'service';
    } else if (a.task !== mode) {
      a.route = atPlant ? [station(i, mode)] : pathTo([o.position.x, o.position.z], station(i, mode));
      a.task = mode;
    }
    let speed = packet
      ? packet.box
        ? 1.85
        : 2.34
      : mode === 4
        ? 3.25
        : mode === 2
          ? 2.54
          : mode === 6
            ? 1.68
            : 1.48;
    // Tăng giảm tốc theo khoảng cách tới đích, giữ bước chân theo quãng đường.
    if (!duty && a.route.length) {
      const target = a.route[0],
        distance = Math.hypot(target[0] - o.position.x, target[1] - o.position.z);
      const desired = a.route.length === 1 ? Math.min(speed, Math.sqrt(8 * distance) + 0.12) : speed;
      a.speed += (desired - a.speed) * (1 - Math.exp(-sec * 8));
      speed = Math.max(0.1, a.speed);
    } else a.speed = 0;
    let walked = 0,
      left = packet && Handover.busy(packet) ? 0 : sec;
    while (left > 0.00001 && a.route.length) {
      let q = a.route[0],
        dx = q[0] - o.position.x,
        dz = q[1] - o.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.018) {
        a.route.shift();
        continue;
      }
      let ds = Math.min(d, speed * left);
      o.position.x += (dx * ds) / d;
      o.position.z += (dz * ds) / d;
      a.yaw = Math.atan2(dx, dz);
      left -= ds / speed;
      walked += ds;
      if (d - ds < 0.01) a.route.shift();
    }
    if (duty) {
      const w = duty.worker;
      const floorX = w.x + (insideB1(duty) ? basementShift : 0);
      const dx = floorX - o.position.x,
        dz = w.z - o.position.z;
      walked = Math.hypot(dx, dz);
      if (walked > 9) walked = 0;
      if (walked > 0.001) a.yaw = Math.atan2(dx, dz);
      const sink =
        duty.stage === 'storeIn'
          ? smooth(duty.time / 2.2)
          : duty.stage === 'storeOut'
            ? 1 - smooth(duty.time / 2.2)
            : 0;
      o.position.set(floorX, 0.066 - 2.4 * sink, w.z);
    }
    if(cmd21){
      const {x,z,yaw}=cmd21
      const dist=Math.hypot(x-o.position.x,z-o.position.z)
      walked=dist>2?0:dist
      o.position.set(x,.066,z)
      a.yaw=yaw
    }
    const pushing =
      duty && ['push', 'grip', 'park', 'retrieve', 'present', 'storeIn', 'storeOut'].includes(duty.stage);
    const moving = cmd21 ? (cmd21.moving??(cmd21.step<0))&&!cmd21.item.run.hold : duty ? walked > 0.002 : !!a.route.length;
    const turn = 1 - Math.exp(-sec * 8),
      blend = 1 - Math.exp(-sec * 6);
    a.walk += ((moving ? 1 : 0) - a.walk) * blend;
    const inspecting = mode === 6 && !moving && !duty;
    a.work += ((!moving && working ? 1 : inspecting ? 0.75 : 0) - a.work) * blend;
    a.phase += (walked * (duty?.rollingBack ? -1 : 1) * 2 * Math.PI) / 1.16;
    a.lips.scale.y =
      packet || (job && job.flow?.stage === 'return') ? 0.015 + Math.abs(Math.sin(t * 9)) * 0.03 : 0.009;
    a.lids.visible = (t + 0.79 * i) % (3.3 + 0.23 * (i % 5)) < 0.124;
    a.guide = (a.guide || 0) + ((pushing ? 1 : 0) - (a.guide || 0)) * (1 - Math.exp(-sec * 9));
    const freeHands = !cmd21 && !packet && !duty && !job && !moving && !off && !S.units[id].paused;
    const cycle = (t + i * 2.073) % 9;
    const waveHand =
      freeHands &&
      !inspecting &&
      (id === 0 || id === 3 || mode === 4 || (atPlant && role === 2)) &&
      cycle < 2.7;
    a.gesture += ((waveHand ? Math.sin((cycle / 2.7) * Math.PI) : 0) - a.gesture) * blend;
    const reach = inspecting && id === 9;
    const crouch = cmd21 && cmd21.step===1 && [7,8,10,11].includes(cmd21.item.dept) || duty?.stage === 'secure' || (reach && role === 0);
    a.bend += ((crouch ? 1 : 0) - a.bend) * blend;
    const glance = freeHands && !a.tech && cycle > 5 && cycle < 7.1 && !inspecting;
    a.glance += ((glance ? 1 : 0) - a.glance) * blend;
    const wave = Math.sin(a.phase),
      legSwing = 0.56 * wave * a.walk;
    const repair = a.tech && id !== 9 && (!atPlant || role === 0) ? a.work : 0,
      hand = Math.sin(t * 5.36 + i);
    const idle = 0.026 * Math.sin(t * 2.5 + i * 1.7);
    const aimYaw =
      support && !moving
        ? -2.4
        : serviceZone && !moving && !packet
          ? Math.PI / 2
          : packet && !moving
            ? packet.phase === 'give' || packet.phase === 'carry'
              ? i === packet.a
                ? Math.PI / 2
                : -Math.PI / 2
              : -0.48
            : inspecting
              ? id === 9
                ? role === 0
                  ? Math.PI / 2
                  : role === 2
                    ? -Math.PI / 2
                    : Math.PI
                : Math.PI + (role - 1) * 0.14
              : pushing
                ? duty.a + Math.PI / 2
                : duty && ['waitingGuest', 'return'].includes(duty.stage) && !moving
                  ? Math.PI / 2
                  : duty && !moving
                    ? Math.atan2(duty.x - o.position.x, duty.z - o.position.z)
                    : moving
                      ? a.yaw
                      : atPlant && mode === 2 && role === 2
                        ? Math.PI / 2
                        : atPlant && mode === 1
                          ? Math.PI + (role === 0 ? -0.34 : 0.34)
                          : mode === 2 || mode === 4
                            ? Math.PI + (role - 1) * 0.11
                            : mode === 3
                              ? -1.2
                              : 0.42 + 0.24 * Math.sin(t * 0.75 + i);
    const heading = cmd21?cmd21.yaw:Number.isFinite(aimYaw) ? aimYaw : 0.36;
    const current = Number.isFinite(o.rotation.y) ? o.rotation.y : heading;
    o.rotation.y = current + Math.atan2(Math.sin(heading - current), Math.cos(heading - current)) * turn;
    hips.position.y =
      0.831 -
      (0.018 + 0.023 * Math.cos(a.phase * 2)) * a.walk -
      0.105 * repair -
      0.167 * a.bend +
      idle * 0.19;
    body.rotation.x = 0.082 * a.walk + 0.31 * repair + 0.085 * a.work + idle + 0.24 * a.bend;
    body.rotation.z = 0.046 * a.walk * wave + 0.015 * hand * a.work;
    head.rotation.x = idle + 0.082 * a.work - 0.041 * a.walk;
    head.rotation.y = 0.24 * Math.sin(t * 1.17 + i) * (1 - a.work * 0.79);
    body.rotation.y = 0.095 * a.walk * wave + 0.17 * Math.sin(t * 2.8 + i) * a.work;
    head.rotation.x += a.glance * 0.36 + (0.1 + 0.14 * Math.sin(t * 3 + i)) * a.gesture;
    head.rotation.y -= a.glance * 0.43;
    hips.position.x = 0.029 * wave * a.walk;
    body.rotation.y -= a.guide * (0.93 + 0.042 * wave);
    body.rotation.x += a.guide * (0.106 + 0.032 * Math.cos(2 * a.phase));
    head.rotation.y += a.guide * (duty?.rollingBack ? -0.86 : 0.67);
    head.rotation.x += 0.13 * a.guide;
    if (duty?.stage === 'work' && where(job) === 8) {
      const beat = repairBeat(job);
      const weight = Math.sin(Math.PI * beat.t);
      body.rotation.x -= 0.18 * weight;
      body.rotation.y *= 0.25;
      head.rotation.x += beat.i === 0 ? 0.08 : -0.42 * weight;
      head.rotation.y *= 0.32;
    }
    for (const { side, upper, knee, foot, arm, elbow, prop } of limbs) {
      // Giữ bàn chân trên sàn trong pha trụ, gập đầu gối theo chiều dài đùi và cẳng chân.
      const cycle = (((a.phase / (2 * Math.PI) + (side > 0 ? 0.5 : 0)) % 1) + 1) % 1;
      const swing = cycle > 0.5,
        u = swing ? 2 * cycle - 1 : 2 * cycle;
      const forward = 0.29 * (swing ? 2 * smooth(u) - 1 : 1 - 2 * u) * a.walk;
      const lift = (swing ? 0.135 * Math.sin(Math.PI * u) ** 2 : 0) * a.walk;
      const drop = hips.position.y - 0.146 - lift;
      const l1 = 0.357,
        l2 = 0.346;
      const cosK = (drop * drop + forward * forward - l1 * l1 - l2 * l2) / (2 * l1 * l2);
      const bend = Math.acos(Math.max(-1, Math.min(0.9999, cosK)));
      upper.rotation.x =
        -Math.atan2(forward, drop) - Math.atan2(l2 * Math.sin(bend), l1 + l2 * Math.cos(bend));
      knee.rotation.x = bend;
      foot.rotation.x = -upper.rotation.x - bend + (swing ? 0.17 * Math.sin(Math.PI * 2 * u) * a.walk : 0);
      arm.rotation.z = side * (0.075 + idle + 0.104 * a.work);
      arm.rotation.x = -side * legSwing * 0.94 - (0.72 + hand * 0.18 * side) * a.work - 0.036;
      elbow.rotation.x = -0.16 - 0.85 * a.work + hand * 0.19 * side * a.work - 0.22 * a.walk;
      if (side === 1) {
        arm.rotation.z += a.gesture * (1.72 + 0.19 * Math.sin(8.2 * t));
        arm.rotation.x -= a.gesture * 0.46;
        elbow.rotation.x -= a.gesture * 0.9;
        if (reach) {
          arm.rotation.x -= a.work * (0.66 + 0.55 * Math.sin(3 * t));
          elbow.rotation.x += 0.46 * a.work;
        }
      } else {
        arm.rotation.x -= a.glance * 0.88;
        arm.rotation.z += a.glance * 0.41;
        elbow.rotation.x -= a.glance * 0.88;
        if (!a.tech) elbow.rotation.z = 0.41 * a.work;
      }
      prop.visible = side === 1 && a.work > 0.54;
      prop.rotation.y = 0.2 * Math.cos(t * 3);
    }
    poseOperator(a, job, duty, packet||cmd21?.packet, i);
    if(a.tools21)a.tools21.visible=false
    if(cmd21){
      Live21.animate(a,cmd21)
      a.mode=cmd21.item.id+' · '+cmd21.label
      return
    }
    a.mode = support
      ? moving
        ? 'Đến hỗ trợ RV' + support.id
        : 'Hỗ trợ sửa RV' + support.id
      : serviceZone && !packet && !job
        ? moving
          ? 'Tới bệ bảo trì'
          : 'Bảo trì bàn nâng'
        : packet
          ? Handover.mode(packet, i)
          : a.gesture > 0.35
            ? mode === 4
              ? 'Đang trình bày'
              : atPlant
                ? 'Ra hiệu điều phối'
                : 'Chào khách'
            : a.glance > 0.5
              ? 'Xem giờ'
              : duty
                ? serviceText(job)
                : moving
                  ? 'Đang di chuyển'
                  : inspecting
                    ? id === 9
                      ? 'Đang kiểm kê kệ hàng'
                      : a.tech
                        ? 'Đang kiểm tra thiết bị'
                        : 'Đang xem hồ sơ'
                    : mode === 2
                      ? atPlant
                        ? lineStatus(hall)
                        : steps[step(job)][1]
                      : mode === 4
                        ? 'Đang họp'
                        : mode === 3
                          ? 'Nghỉ giải lao'
                          : 'Đang trực';
  });
}

// Xác định vị trí bàn tay theo tay nắm, yên xe và điểm thao tác trên xe.
function poseOperator(a, j, f, packet, index) {
  const use =
    packet ||
    (f &&
      !f.worker.path.length &&
      [
        'grip',
        'push',
        'check',
        'work',
        'secure',
        'return',
        'park',
        'retrieve',
        'present',
        'storeIn',
        'storeOut',
      ].includes(f.stage));
  if (a.special) a.special.root.visible = !!use;
  for (const part of a.limbs) part.arm.visible = !use;
  if (!use) return;
  if (!a.special) {
    const root = group(scene);
    const arms = a.limbs.map(({ side }) => {
      let shirt = side === 1 ? parseInt(zones[a.id].color.slice(1), 16) : ink;
      return {
        upper: cyl(root, 0, 0, 0, 0.113, 1, shirt),
        joint: orb(root, 0, 0, 0, 0.11, 0.11, 0.11, ink),
        lower: cyl(root, 0, 0, 0, 0.088, 1, a.tech ? 0x284157 : 0xf3b284),
        glove: orb(root, 0, 0, 0, 0.109, 0.115, 0.104, a.tech ? black : 0xe9a779),
      };
    });
    const wrench = group(root);
    cyl(wrench, 0, 0, 0, 0.045, 0.41, 0xc8d4e2);
    cyl(wrench, 0, 0.207, 0, 0.103, 0.086, iron, 'z');
    cyl(wrench, 0, -0.155, 0, 0.067, 0.152, red);
    merge(wrench);
    const pad = group(root);
    box(pad, 0, 0, 0, 0.46, 0.58, 0.065, black);
    box(pad, 0, 0, 0.041, 0.388, 0.49, 0.021, light(0x4fcefa));
    merge(pad);
    const spray = group(root);
    for (let k = 0; k < 11; k++) orb(spray, 0, 0, 0, 0.039, 0.044, 0.054, light(0x80ddff));
    const nozzle = group(root);
    cyl(nozzle, 0, 0, 0, 0.061, 0.34, 0x1896dd);
    cyl(nozzle, 0, 0.137, 0.181, 0.046, 0.399, iron, 'z');
    cyl(nozzle, 0, 0.137, 0.37, 0.075, 0.109, gold, 'z');
    merge(nozzle);
    const beam = box(root, 0, 0, 0, 0.042, 0.024, 0.81, light(0x00ffe1));
    for (const p of arms) {
      p.cuff = cyl(root, 0, 0, 0, 0.108, 0.077, a.tech ? 0x101c2f : 0xe0e9f0);
      p.thumb = orb(root, 0, 0, 0, 0.051, 0.074, 0.057, a.tech ? 0x324253 : 0xf3b284);
    }
    a.special = { kit: workshopKit(root), arms, root, wrench, pad, spray, nozzle, beam };
  }
  const { arms, root, wrench, pad, spray } = a.special;
  root.visible = true;
  const bike = vehicles.get(j?.id),
    guide =
      !packet && ['push', 'grip', 'park', 'retrieve', 'present', 'storeIn', 'storeOut'].includes(f.stage),
    inspect =
      !packet &&
      (['check', 'return'].includes(f.stage) || ([7, 11].includes(where(j)) && f.stage === 'work'));
  const wash = !packet && f.stage === 'work' && where(j) === 10;
  const { beam, nozzle } = a.special;
  const kit = a.special.kit;
  for (const item of Object.values(kit)) if (item !== kit.leaf) item.visible = false;
  if (packet && !kit.file) {
    kit.file = Handover.prop(root, false);
    kit.carton = Handover.prop(root, true);
    kit.file.visible = kit.carton.visible = false;
  }
  const hands = packet ? Handover.pose(packet, a, index, kit) : actionHands(a, j, f, bike, kit);
  nozzle.visible = wash;
  beam.visible = inspect && f.stage === 'work';
  if (beam.visible) beam.position.copy(bike.localToWorld(new V(0.61 * Math.sin(f.time * 2.1), 1.57, -0.06)));
  wrench.visible = !hands && !guide && !inspect && !wash;
  pad.visible = !hands && inspect;
  spray.visible = wash;
  const pulse = Math.sin((f?.time || 0) * 5.1),
    u = new V(0, 1, 0);
  const segment = (obj, start, end) => {
    let v = end.clone().sub(start);
    obj.position.copy(start).lerp(end, 0.5);
    obj.scale.y = Math.max(0.002, v.length());
    obj.quaternion.setFromUnitVectors(u, v.normalize());
  };
  const workingAt =
    packet || where(j) !== 8
      ? 0
      : j.k === 'brake'
        ? 0.99
        : ['tire', 'chain'].includes(j.k)
          ? -1.03
          : j.k === 'full'
            ? Math.sin(f.time * 0.72) * 0.6
            : 0;
  const badgePos = a.body.localToWorld(new V(0, 0.39, 0.54));
  if (inspect) {
    pad.position.copy(badgePos);
    pad.position.y += 0.038 * Math.sin(f.time * 3.1);
    pad.rotation.set(-0.4 + 0.079 * Math.sin(f.time * 3.1), a.o.rotation.y + Math.PI, 0, 'YXZ');
  }
  for (const [i, { side, arm }] of a.limbs.entries()) {
    let shoulder = arm.getWorldPosition(new V()),
      hand;
    if (hands) {
      hand = hands[i];
      const delta=hand.clone().sub(shoulder);
      if(packet&&delta.length()>.88) hand.copy(shoulder).add(delta.setLength(.88));
    }
    else if (guide) {
      const grip = side === 1 ? new V(0.52, 1.459, -0.445) : new V(-0.4, 1.188, -0.242);
      hand = bike.localToWorld(grip);
      if (f.stage === 'grip')
        hand.lerp(a.body.localToWorld(new V(side * 0.285, 0.245, 0.52)), 1 - smooth(f.time / 0.52));
    } else if (inspect) {
      hand = a.body.localToWorld(new V(0.205 * side, 0.373 + (i ? 0.083 * pulse : 0), 0.55));
    } else {
      const anchor =
        f.stage === 'secure' ? bike.userData.spec.axle : wash ? 0.32 * Math.sin(f.time * 2.13) : workingAt;
      hand = bike.localToWorld(new V(anchor + side * 0.189, 0.58 + 0.062 * pulse, -0.53));
      if (f.stage === 'secure') hand.y += 0.31;
      if (wash) hand.y += 0.27 + Math.sin(f.time * 3) * 0.16;
      if (i === 1) {
        wrench.position.copy(hand);
        wrench.rotation.set(0.34 + 0.48 * pulse, f.a, 0.62 + pulse * 0.43, 'YXZ');
        if (wash) {
          let end = bike.localToWorld(new V(0.57 * Math.sin(f.time * 2.68), 0.97, -0.216));
          nozzle.position.copy(hand);
          nozzle.lookAt(end);
          const from = nozzle.localToWorld(new V(0, 0.137, 0.415));
          spray.children.forEach((drop, k) => {
            let t = (k / 11 + f.time * 2.48) % 1;
            drop.position.copy(from).lerp(end, t);
            drop.position.y += 0.065 * Math.sin(k * 3.85) * t;
          });
        }
      }
    }
    const elbow = shoulder.clone().lerp(hand, 0.49);
    elbow.y -= Math.max(0.077, 0.241 - shoulder.distanceTo(hand) * 0.16);
    elbow.x += side * 0.115 * Math.cos(a.o.rotation.y);
    elbow.z -= side * 0.115 * Math.sin(a.o.rotation.y);
    if (hands || guide || wash || inspect) {
      const axis = hand.clone().sub(shoulder);
      const reach = axis.length();
      axis.normalize();
      const pole = new V(side * 0.53 * Math.cos(a.o.rotation.y), -1, -side * 0.53 * Math.sin(a.o.rotation.y));
      pole.addScaledVector(axis, -pole.dot(axis)).normalize();
      elbow
        .copy(shoulder)
        .lerp(hand, 0.5)
        .addScaledVector(pole, Math.sqrt(Math.max(0.005, 0.435 ** 2 - (reach * 0.5) ** 2)));
    }
    const p = arms[i];
    p.glove.position.copy(hand);
    p.joint.position.copy(elbow);
    segment(p.upper, shoulder, elbow);
    segment(p.lower, elbow, hand);
    p.cuff.position.copy(hand).lerp(elbow, 0.28);
    p.cuff.quaternion.copy(p.lower.quaternion);
    p.thumb.position
      .copy(hand)
      .add(new V(-side * 0.08 * Math.cos(a.o.rotation.y), 0.059, side * 0.08 * Math.sin(a.o.rotation.y)));
  }
}
// Các dụng cụ được gắn theo điểm cầm hoặc điểm tiếp xúc với xe.
function workshopKit(root) {
  const book = group(root),
    leaf = group(book),
    hammer = group(root),
    finger = group(root),
    socket = group(root),
    anvil = group(root),
    keys = group(root);
  for (const s of [-1, 1]) {
    const page = group(book, s * 0.158, 0, 0);
    page.rotation.z = s * 0.1;
    box(page, 0, -0.035, 0, 0.329, 0.062, 0.423, 0x14569e);
    box(page, 0, 0, 0, 0.31, 0.032, 0.406, 0xfff9e2);
    for (let i = 0; i < 5; i++)
      box(page, -0.01, 0.02, 0.048 * i - 0.078, 0.21 - (i % 2) * 0.045, 0.009, 0.012, ink);
    box(page, 0, 0.021, -0.14, 0.238, 0.01, 0.046, 0x169eb6);
  }
  box(leaf, 0.151, 0.023, 0, 0.3, 0.012, 0.4, white);
  for (let i = 0; i < 5; i++) box(leaf, 0.146, 0.032, 0.048 * i - 0.078, 0.21, 0.009, 0.014, ink);
  box(leaf, 0.15, 0.032, -0.14, 0.22, 0.01, 0.052, red);
  cyl(hammer, 0, -0.215, 0, 0.042, 0.48, 0xffbd31);
  cyl(hammer, 0, -0.402, 0, 0.057, 0.19, ink);
  cyl(hammer, 0, 0, 0, 0.108, 0.316, black, 'z');
  for (const s of [-1, 1]) cyl(hammer, 0, 0, s * 0.153, 0.113, 0.064, 0xd7e3f1, 'z');
  box(anvil, 0, 0, 0, 0.29, 0.19, 0.117, iron);
  box(anvil, 0, 0, -0.069, 0.19, 0.122, 0.037, gold);
  cyl(socket, 0, -0.19, 0, 0.034, 0.407, 0xcddbeb);
  cyl(socket, 0, -0.34, 0, 0.051, 0.181, 0xf04030);
  cyl(socket, 0, 0, 0, 0.087, 0.146, iron, 'z');
  cyl(socket, 0, 0, -0.081, 0.06, 0.026, black, 'z');
  cyl(finger, 0, 0, 0.096, 0.038, 0.206, ink, 'z');
  orb(finger, 0, 0, 0.189, 0.04, 0.04, 0.039, 0x9baec4);
  cyl(keys, 0, 0.012, 0, 0.066, 0.045, gold, 'z');
  box(keys, 0, -0.086, 0, 0.046, 0.158, 0.028, 0xedf7ff);
  box(keys, 0.033, -0.145, 0, 0.059, 0.034, 0.031, white);
  for (const g of [leaf, hammer, finger, socket, anvil, keys]) merge(g);
  return { book, leaf, hammer, finger, socket, anvil, keys };
}
function actionHands(a, j, f, bike, kit) {
  const { book, leaf, hammer, finger, socket, anvil, keys } = kit;
  for (const obj of [book, hammer, finger, socket, anvil, keys]) obj.visible = false;
  if (f.stage === 'return') {
    const hand = a.body.localToWorld(new V(0.22, 0.47, 0.48));
    const end = new V(f.guestX - 0.31, 1.52, f.guestZ - 0.18);
    const tau = smooth(f.time / 1.5);
    const center = hand.clone().lerp(end, 0.29);
    keys.visible = true;
    keys.position
      .copy(hand)
      .lerp(center, smooth(tau * 2))
      .lerp(end, smooth(tau * 2 - 1));
    return [a.body.localToWorld(new V(-0.28, 0.22, 0.35)), hand.lerp(center, Math.sin(Math.PI * tau))];
  }
  if (f.stage !== 'work' || where(j) !== 8) return null;
  const { i, t, tap } = repairBeat(j);
  const amount = smooth(Math.min(t, 1 - t) * 9);
  const rest = a.body.localToWorld(new V(0.29, 0.25, 0.46));
  const loc = j.k === 'brake' ? 0.94 : ['chain', 'tire'].includes(j.k) ? -0.93 : 0;
  const joint = bike.localToWorld(new V(loc, 0.57, -0.39));
  const point = (x, y, z) => bike.localToWorld(new V(loc + x, 0.57 + y, -0.39 + z));
  let left = point(-0.21, 0.12, -0.16),
    right = point(0.12, 0.08, -0.23);
  const desk = i === 0 || (i === 3 && !tap);
  book.visible = desk;
  if (desk) {
    const spot = a.body.localToWorld(new V(0, 0.315, 0.57));
    book.position.copy(spot);
    book.position.y -= 0.26 * (1 - amount);
    book.rotation.set(0.37, a.o.rotation.y, 0, 'YXZ');
    leaf.rotation.z = 0.1 + 2.92 * smooth((t - 0.24) / 0.51);
    left = book.localToWorld(new V(-0.271, -0.055, 0.075));
    right = leaf.localToWorld(new V(0.242, 0.095, 0.04));
    a.head.rotation.x += 0.49 * Math.sin(Math.PI * t);
  } else if (i === 1) {
    finger.visible = true;
    right = point(0.28 * Math.cos(t * 3.14), 0.22 * Math.sin(t * 6.28), -0.245);
    right.lerp(rest, 1 - amount);
    finger.position.copy(right);
    finger.lookAt(joint);
    a.head.rotation.y += 0.31 * Math.sin(6 * t);
  } else if (i === 3) {
    hammer.visible = anvil.visible = true;
    anvil.position.copy(joint);
    anvil.rotation.y = f.a;
    // Lấy đà chậm, đánh nhanh, nảy nhẹ. Mặt đầu búa dừng tại mặt đệm gá.
    const u = (Math.max(0, Math.min(0.9999, (t - 0.11) / 0.78)) * 3) % 1;
    const swing =
      u < 0.59
        ? smooth(u / 0.59)
        : u < 0.81
          ? 1 - smooth((u - 0.59) / 0.22)
          : 0.14 * Math.sin((Math.PI * (u - 0.81)) / 0.19);
    const recoil = u > 0.81 ? 0.025 * Math.sin((Math.PI * (u - 0.81)) / 0.19) : 0;
    hammer.rotation.set(-0.86 * swing, f.a, 0.19 + 0.11 * swing, 'YXZ');
    hammer.position.copy(point(0.012, 0.39 * swing, -0.2725 - 0.34 * swing));
    const handle = hammer.localToWorld(new V(0, -0.39, 0));
    hammer.position.addScaledVector(rest.clone().sub(handle), 1 - amount);
    right = hammer.localToWorld(new V(0, -0.39, 0));
    left = point(-0.32, 0.13, -0.1);
    a.body.rotation.x -= 0.105 * swing + recoil;
    a.body.rotation.z += 0.062 * swing;
    a.head.rotation.x += 0.055 * (1 - swing);
  } else {
    socket.visible = true;
    const u = (t * (i === 4 ? 2 : 3)) % 1;
    const arc = u < 0.65 ? smooth(u / 0.65) : 1 - smooth((u - 0.65) / 0.35);
    const angle = (i === 4 ? -0.93 : 1.18) * (arc - 0.42);
    socket.position.copy(point(0, 0, -0.077));
    socket.rotation.set(0, f.a, angle, 'YXZ');
    const handle = socket.localToWorld(new V(0, -0.34, 0));
    socket.position.addScaledVector(rest.clone().sub(handle), 1 - amount);
    right = socket.localToWorld(new V(0, -0.34, 0));
    a.body.rotation.z += 0.095 * angle * amount;
    a.body.rotation.x += 0.046 * arc * amount;
    left = point(-0.18, 0.12, -0.1);
  }
  // Tay giữ và tay thao tác cùng rút về trước khi đổi dụng cụ.
  left.lerp(a.body.localToWorld(new V(-0.32, 0.22, 0.49)), 1 - amount);
  if (desk) right.lerp(rest, 1 - amount);
  for (const obj of [book, hammer, socket, finger]) if (obj.visible && amount < 0.018) obj.visible = false;
  return [left, right];
}

if (typeof module !== 'undefined' && module.exports) module.exports = { prepareWalkways, pathTo, station, clearPath };
