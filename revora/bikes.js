// Các mảng thân ghép từ lát cắt. Tọa độ dọc xe tăng từ đuôi đến đầu xe.
function shell(g, color, sections) {
  const pts = [],
    indices = [];
  sections.forEach(([x, y, b, h], index) => {
    for (const [k, l] of [
      [-0.68, 1],
      [0.68, 1],
      [1, 0.22],
      [0.79, -0.84],
      [0, -1],
      [-0.79, -0.84],
      [-1, 0.22],
    ])
      pts.push(x, y + h * l, b * k);
    if (index)
      for (let i = 0; i < 7; i++) {
        const a = 7 * (index - 1) + i,
          b = 7 * (index - 1) + ((i + 1) % 7);
        indices.push(a, b, a + 7, b, b + 7, a + 7);
      }
  });
  const last = 7 * (sections.length - 1);
  for (let i = 1; i < 6; i++) indices.push(0, i + 1, i, last, last + i, last + i + 1);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const part = new T.Mesh(geo, mat(color));
  g.add(part);
}
function bikeBody(parent, model, trim = 0, paint = bodyStyles[model].paint, rolling = false, custom = null) {
  const m = custom || {},
    color = (s) => parseInt(s.slice(1), 16);
  if (m.paint) paint = color(m.paint);
  const spec = bodyStyles[model],
    L = spec.axle,
    R = spec.radius,
    body = group(parent),
    wheels = [];
  const scooter = [3, 8, 9, 10, 22].includes(model),
    sport = model >= 24 || model <= 2 || [14, 15, 16, 19].includes(model),
    under = [4, 5, 6].includes(model),
    adventure = model === 12 || model === 21;
  const trimColor = [white, black, gold, 0x87efff][trim % 4];
  const low = model === 13 || model === 20,
    tail = low ? 1.07 : under ? 1.23 : scooter ? 1.16 : 1.28;
  const wheelGeo = geos.wheel7 ?? (geos.wheel7 = new T.TorusGeometry(0.365, 0.126, 7, 24));
  for (const side of [-1, 1]) {
    const x = side * L,
      wheel = group(rolling ? parent : body, x, R, 0),
      scale = R / 0.491;
    const width = (m.tire ? 1.23 : 1) * (scooter || under ? 0.84 : 1) * (side > 0 ? 1 : 1.32);
    mesh(wheel, wheelGeo, black, 0, 0, 0, scale, scale, width);
    cyl(wheel, 0, 0, 0, R * 0.61, 0.139, m.rim ? color(m.rim) : trim ? trimColor : iron, 'z');
    cyl(wheel, 0, 0, 0, R * 0.55, 0.155, ink, 'z');
    for (let k = 0; k < spec.spokes; k++) {
      const a = (k * 2 * Math.PI) / spec.spokes;
      box(
        wheel,
        R * 0.32 * Math.cos(a),
        R * 0.32 * Math.sin(a),
        0,
        R * 0.54,
        0.037,
        0.175,
        m.rim ? color(m.rim) : model === 2 ? paint : 0xb8c9d8,
      ).rotation.z = a + 0.13;
    }
    cyl(wheel, 0, 0, 0, 0.09, 0.218, paint, 'z');
    if (custom) {
      const accent = m.rim ? color(m.rim) : 0xd1d9df;
      const ring = (geos.rim17 ??= new T.TorusGeometry(0.312, 0.014, 5, 30));
      for (const s of [-1, 1]) {
        mesh(wheel, ring, accent, 0, 0, s * 0.097, scale, scale, 1);
        cyl(wheel, 0, 0, s * 0.109, 0.17, 0.018, 0x8293a0, 'z');
        for (let k = 0; k < 10; k++) {
          const a = (k * Math.PI) / 5;
          cyl(wheel, 0.135 * Math.cos(a), 0.135 * Math.sin(a), s * 0.12, 0.014, 0.01, ink, 'z');
        }
      }
    }
    if (rolling) {
      merge(wheel);
      wheels.push(wheel);
    }
    for (const s of [-1, 1]) {
      line(
        body,
        [x, R, 0.166 * s],
        side > 0 ? [0.55, 1.405, 0.166 * s] : [0, 0.56, 0.166 * s],
        side > 0 ? (m.fork ? 0.073 : 0.047) : 0.064,
        m.fork ? 0xf79421 : side > 0 && !scooter ? gold : iron,
      );
    }
  }
  // Cadre commun, position du guidon et selle conservées pour le pilote.
  box(body, 0.52, 1.459, 0, 0.105, 0.085, 1.02, black);
  line(body, [0.52, 1.42, 0], [0.06, 0.45, 0], 0.095, ink);
  if (scooter) {
    const size = model === 9 ? 1.15 : model === 3 ? 0.88 : 1;
    box(body, 0, 0.402, 0, 1.62, 0.16, 0.626, ink);
    shell(body, paint, [
      [-1.21 * size, 1.04, 0.135, 0.085],
      [-0.96, 1.01, 0.344, 0.143],
      [-0.54, 0.87, 0.36, 0.25],
      [-0.24, 0.78, 0.275, 0.285],
      [-0.128, 0.47, 0.267, 0.082],
    ]);
    shell(body, paint, [
      [0.19, 0.459, 0.28, 0.061],
      [0.38, 0.72, 0.32, 0.29],
      [0.56, 1.01, 0.36, 0.423],
      [0.742, 1.23, 0.3, 0.21],
      [0.84, 1.23, 0.166, 0.083],
    ]);
    if (model === 9 || model === 10)
      shell(body, ink, [
        [-0.45, 0.61, 0.22, 0.06],
        [0.06, 0.635, 0.18, 0.152],
        [0.44, 0.876, 0.212, 0.169],
      ]);
    if (model === 8) orb(body, 0.59, 1.5, 0, 0.19, 0.164, 0.433, paint);
    if (model === 3) orb(body, 0.612, 1.454, 0, 0.176, 0.13, 0.378, paint);
    box(body, 0.787, model === 8 ? 1.51 : 1.28, 0, 0.055, 0.126, 0.436, light(0xf6fffe));
    cyl(body, -0.674, 0.52, -0.157, 0.177, 0.33, iron, 'z');
  } else {
    line(body, [-0.65, 1.13, 0], [0.12, 0.5, 0], 0.086, paint);
    box(body, -0.021, 0.663, 0, under ? 0.519 : 0.729, 0.483, under ? 0.388 : 0.554, ink);
    cyl(body, -0.013, 0.64, 0, under ? 0.18 : 0.252, 0.612, iron, 'z');
    cyl(body, -0.013, 0.64, 0, 0.143, 0.641, black, 'z');
    if (under) {
      const rise = [1.02, 1.17, 0.89][model - 4];
      shell(body, paint, [
        [-0.24, 0.903, 0.21, 0.127],
        [0.18, rise - 0.107, 0.257, 0.16],
        [0.472, 1.117, 0.284, 0.257],
        [0.663, 1.331, 0.213, 0.153],
      ]);
      if (model !== 6)
        shell(body, paint, [
          [0.03, 0.44, 0.14, 0.042],
          [0.28, 0.635, 0.275, 0.18],
          [0.544, 0.956, 0.24, 0.22],
        ]);
      box(body, 0.65, 1.443, 0, 0.285, 0.227, model === 6 ? 0.32 : 0.594, paint).rotation.z = -0.28;
      box(body, 0.8, 1.425, 0, 0.04, 0.119, 0.315, light(0xdbffff));
    } else {
      orb(
        body,
        0.12,
        low ? 1.08 : 1.184,
        0,
        low ? 0.546 : 0.469,
        low ? 0.232 : 0.303,
        model === 7 ? 0.408 : 0.36,
        paint,
      );
      if (sport) {
        const nose =
            [1.106, 1.214, 1.014][model] ??
            [1.14, 1.23, 1.18, 1.15, 1.24, 1.32, 1.285][model - 24] ??
            (model === 19 ? 1.26 : 1.065),
          tip =
            [1.345, 1.446, 1.294][model] ??
            [1.405, 1.44, 1.387, 1.369, 1.423, 1.397, 1.454][model - 24] ??
            (model === 14 ? 1.32 : 1.41);
        shell(body, paint, [
          [-0.386, 0.433, 0.18, 0.052],
          [0.06, 0.724, 0.356, 0.413],
          [0.44, 0.864, 0.373, 0.52],
          [0.59, 1.028, 0.329, 0.376],
          [0.82, 1.258, 0.355, 0.205],
          [nose, tip, 0.09, 0.045],
        ]);
        for (const s of [-1, 1]) {
          box(body, 0.286, 0.925, s * 0.371, 0.467, 0.172, 0.042, ink).rotation.z = 0.468;
          box(body, 0.185, 0.77, s * 0.375, 0.565, 0.054, 0.029, trimColor).rotation.z = 0.468;
          box(body, 0.927, tip + 0.016, s * 0.18, 0.169, 0.062, 0.187, light(0xceffff)).rotation.z = -0.49;
        }
        box(
          body,
          0.791,
          tip + 0.137,
          0,
          0.102,
          0.458 + (model === 1 ? 0.22 : 0),
          0.456,
          0x28496a,
        ).rotation.z = 0.65;
      } else if (adventure) {
        shell(body, paint, [
          [0.27, 1.03, 0.305, 0.2],
          [0.61, 1.19, 0.401, 0.283],
          [1.264, 1.126, 0.225, 0.056],
        ]);
        box(body, 0.792, 1.392, 0, 0.27, 0.237, 0.457, light(0xe9ffef));
        for (const s of [-1, 1]) line(body, [0.43, 1.11, s * 0.415], [-0.273, 0.47, s * 0.414], 0.046, iron);
      } else if ([7, 17, 18].includes(model)) {
        for (const s of [-1, 1]) line(body, [-0.443, 1.14, s * 0.302], [0.44, 0.76, s * 0.312], 0.053, paint);
        box(body, 0.682, 1.285, 0, 0.311, 0.338, 0.377, ink).rotation.z = -0.39;
        box(body, 0.849, 1.31, 0, 0.053, 0.115, 0.331, light(0xc5f9ff)).rotation.z = -0.39;
      } else {
        cyl(body, 0.712, 1.273, 0, 0.233, 0.262, iron, 'x');
        cyl(body, 0.858, 1.273, 0, 0.189, 0.058, light(0xfff1bb), 'x');
        for (let k = 0; k < 4; k++) box(body, 0.032, 0.807 + 0.065 * k, 0, 0.48, 0.033, 0.569, 0xbdced7);
        if (low) orb(body, -1.13, 0.938, 0, 0.51, 0.15, 0.25, paint);
      }
    }
  }
  if (!scooter)
    shell(body, paint, [
      [-1.32, tail + 0.083, 0.072, 0.041],
      [-0.888, tail, 0.243, 0.119],
      [-0.45, 1.044, 0.231, 0.129],
      [-0.2, 1.068, 0.17, 0.055],
    ]);
  shell(body, m.seat ? 0xc93b2a : model === 11 ? 0x63341f : black, [
    [-1.12, tail + 0.137, 0.133, 0.05],
    [-0.81, tail + 0.092, 0.244, 0.077],
    [-0.467, 1.175, 0.231, 0.074],
    [-0.154, 1.151, 0.201, 0.064],
  ]);
  box(body, -1.185, tail + 0.037, 0, 0.087, 0.084, 0.28, light(0xff2428));
  const can = m.pipe && typeof Core17 !== 'undefined' && Core17.exhaust(m.pipe);
  if (model !== 22 && can) {
    const underbody = can.id === 'under';
    const cans = can.id === 'twin' ? [1, -1] : can.id === 'stack' ? [1, 1] : [1];
    cans.forEach((side, i) => {
      const start = underbody ? -.06 : -.34, height = underbody ? .31 : .47 + (can.id === 'stack' ? .218*i : 0);
      const point = t => [start - can.length*t, height + can.rise*t, side*(.339 + .07*t)];
      line(body,[.11,.47,.24*side],point(-.1),.05,iron);
      line(body,point(-.1),point(.12),.071,can.band);
      line(body,point(0),point(1),can.radius,can.color);
      for (const t of [.08,.77]) line(body,point(t),point(t+.047),can.radius*1.045,can.band);
      if (can.id === 'carbon') {
        for (let t=.15;t<.73;t+=.075) line(body,point(t),point(t+.019),can.radius*1.008,0x445061);
      }
      line(body,point(.93),point(1.025),can.radius*1.015,can.band);
      line(body,point(1.024),point(1.09),can.radius*.79,iron);
      line(body,point(1.089),point(1.095),can.radius*.64,0x0d1217);
    });
  } else if (model !== 22) {
    cyl(body,-.827,.569,.352,low ? .074 : .098,low ? 1.22 : .845,0xb1c0cc,'x').rotation.z = low ? 1.553 : 1.314;
  }
  // Các bộ phận nhận dạng riêng, cùng khung tham chiếu yên và tay lái.
  if (model >= 14) {
    for (const s of [-1, 1]) {
      if (sport) {
        const rim = model === 19 ? 0x005bdc : model === 16 ? white : black;
        box(body, 0.28, 1.04, s * 0.38, 0.53, 0.083, 0.043, rim).rotation.z = -0.38;
        box(body, 0.65, 1.24, s * 0.35, 0.3, 0.041, model === 19 ? 0.43 : 0.23, ink).rotation.x = s * 0.18;
        if (model === 19 || model === 16)
          box(body, 0.44, 0.867, s * 0.39, 0.35, 0.071, 0.045, red).rotation.z = 0.45;
        if (model === 15)
          for (let n = 0; n < 2; n++)
            line(body, [0.18 + n * 0.09, 0.82, s * 0.22], [0.1 + n * 0.09, 0.4, s * 0.23], 0.043, iron);
        if (model === 14) box(body, -1.025, 1.45, s * 0.145, 0.364, 0.07, 0.069, paint).rotation.z = -0.28;
      }
      if (model === 17) orb(body, 0.84, 1.355, 0.164 * s, 0.071, 0.073, 0.099, light(0xcdfaff));
      if (model === 18)
        for (let k = 0; k < 4; k++)
          line(
            body,
            [-0.47 + k * 0.219, k % 2 ? 0.8 : 1.14, s * 0.326],
            [-0.251 + k * 0.219, k % 2 ? 1.14 : 0.8, s * 0.326],
            0.037,
            paint,
          );
      if (model === 20) line(body, [-1.24, 0.5, s * 0.374], [0.09, 0.49, s * 0.374], 0.074, black);
      if (model === 21) box(body, 0.535, 1.51, s * 0.49, 0.28, 0.15, 0.215, paint);
      if (model === 22) box(body, -0.35, 0.65, s * 0.309, 0.85, 0.08, 0.045, light(0x26fae0));
      if (model === 23) line(body, [0.532, 1.417, s * 0.29], [0.64, 1.279, s * 0.56], 0.026, gold);
    }
    if (model === 19) box(body, 0.98, 1.438, 0, 0.12, 0.076, 0.064, ink);
    if (model === 20) orb(body, -1.12, 1.21, 0, 0.35, 0.18, 0.245, black);
    if (model === 21) box(body, L, 1.178, 0, 0.775, 0.08, 0.364, paint).rotation.z = 0.08;
    if (model === 22) box(body, -0.35, 0.65, 0, 0.79, 0.39, 0.59, ink);
    if (model === 23) orb(body, -1.096, 1.392, 0, 0.317, 0.19, 0.246, paint);
  }
  // Biến thể cùng dòng dùng tổ hợp thùng, kính gió, túi hông và thanh bảo vệ.
  if (model >= 24) {
    const k = model - 24,
      accent = [0xb9d6ff, 0x233123, 0xf3fbff, 0xffd829, 0xf5f5ee, 0x58eb58, 0x35eee3][k],
      span = [0.255, 0.36, 0.31, 0.21, 0.39, 0.54, 0.44][k];
    for (const s of [-1, 1]) {
      for (let i = 0; i < [1, 2, 3, 1, 2, 2, 3][k]; i++)
        box(
          body,
          0.69 - 0.094 * i,
          1.16 - 0.127 * i,
          s * (0.385 + 0.024 * i),
          0.283,
          0.04,
          span,
          i === 0 ? black : accent,
        ).rotation.x = s * (0.14 + 0.08 * i);
      line(body, [-0.34, 0.62, s * 0.32], [0.36, 1.12, s * 0.4], 0.033, accent);
      line(body, [-1.28, 1.398, s * 0.073], [-0.7, 1.32, s * 0.25], 0.038, accent);
      for (let i = 0; i < 2 + (k % 3); i++)
        box(body, 0.25 - i * 0.091, 0.865, s * 0.396, 0.055, 0.213, 0.035, black).rotation.z = -0.48;
      if (k === 5 || k === 6) {
        line(body, [0.65, 0.86, s * 0.38], [-0.31, 1.12, s * 0.392], 0.032, accent);
        line(body, [-0.31, 1.12, s * 0.392], [-0.03, 0.587, s * 0.367], 0.032, accent);
        box(body, 0.839, 1.427, s * 0.51, 0.343, 0.052, 0.485, ink).rotation.x = s * 0.49;
      }
      if (k === 4) line(body, [-0.11, 0.382, 0.32 * s], [-0.66, 0.476, 0.37 * s], 0.112, iron);
      if (k === 0) orb(body, 0.932, 1.32, 0.22 * s, 0.09, 0.074, 0.084, light(0xc1eaff));
    }
    if (k === 3 || k === 5) box(body, 1.085, 1.357, 0, 0.087, 0.132, 0.157, light(white));
    if (k === 6) box(body, -1.18, 1.507, 0, 0.208, 0.042, 0.65, black);
  }
  if (trim & 1) {
    box(body, -1.19, tail + 0.26, 0, 0.16, 0.34, 0.137, iron);
    box(body, -1.288, tail + 0.468, 0, 0.512, 0.401, 0.65, ink);
    box(body, -1.288, tail + 0.642, 0, 0.53, 0.134, 0.67, paint);
  }
  if (trim & 2 || adventure || model === 9)
    box(body, 0.691, trim & 2 ? 1.921 : 1.735, 0, 0.079, trim & 2 ? 0.91 : 0.58, 0.555, 0x46678a).rotation.z =
      0.35;
  if (trim & 4 || adventure)
    for (const s of [-1, 1]) {
      box(body, -0.962, 1.052, s * 0.409, trim & 4 ? 0.79 : 0.57, trim & 4 ? 0.614 : 0.453, 0.319, iron);
      box(body, -0.962, trim & 4 ? 1.33 : 1.25, s * 0.409, trim & 4 ? 0.83 : 0.602, 0.141, 0.333, paint);
    }
  if (trim & 8)
    for (const s of [-1, 1]) {
      line(body, [0.14, 0.509, s * 0.433], [0.501, 1.185, s * 0.453], 0.066, gold);
      box(body, 0.203, 0.52, s * 0.387, 0.678, 0.127, 0.311, trimColor);
    }
  for (const s of [-1, 1]) {
    line(body, [0.556, 1.447, s * 0.352], [0.596, 1.698, s * 0.52], 0.023, iron);
    box(body, 0.596, 1.693, s * 0.53, 0.07, 0.098, 0.186, black);
  }
  for (const side of [-1, 1]) {
    if (m.kit) box(body, 0.27, 0.83, 0.36 * side, 0.73, 0.45, 0.13, paint).rotation.z = -0.32;
    if (m.wing) box(body, 0.71, 1.17, 0.49 * side, 0.42, 0.055, 0.52, ink).rotation.x = 0.23 * side;
    if (m.stripe)
      for (let i = 0; i < 3; i++)
        box(
          body,
          0.21 + 0.118 * i,
          1.04,
          (m.kit ? 0.44 : 0.397) * side,
          0.068,
          0.34,
          0.028,
          color(m.stripe),
        ).rotation.z = -0.54;
    if (m.lamp)
      box(body, 0.94, 1.306, 0.144 * side, 0.13, 0.094, 0.266, light(0x7af9ff)).rotation.x = 0.27 * side;
    if (m.fork) cyl(body, -0.42, 0.75, 0.22 * side, 0.057, 0.44, gold).rotation.z = -0.5;
  }

  return { body, wheels };
}
