// Hình người dựng tại máy, không tải bản đồ bề mặt hoặc mô hình bên ngoài.
const Human18 = (() => {
  const oval = (o, x, y, z, w, h, d, c) => mesh(o, ball, c, x, y, z, w, h, d);
  function face(h, i, skin, hair, tint, tech, lids, lips) {
    const previous = h.children[0];
    previous.geometry.dispose();
    h.remove(previous);
    const face = group(h),
      female = [0, 4, 6, 9, 11, 14, 16, 18, 20, 22, 25, 30, 35].includes(i);
    h.scale.set(0.59, 0.63, 0.61);
    const section = [
      [0, 0.003, 0.02, 0.14],
      [0.023, 0.099, 0.12, 0.091],
      [0.096, female ? 0.183 : 0.211, 0.2, 0.045],
      [0.176, 0.241, 0.248, 0.023],
      [0.249, 0.26, 0.274, 0.003],
      [0.333, 0.257, 0.262, 0],
      [0.395, 0.255, 0.275, 0],
      [0.49, 0.232, 0.243, -0.02],
      [0.56, 0.151, 0.177, -0.022],
      [0.592, 0.004, 0.003, 0],
    ];
    const vertices = [],
      indices = [];
    section.forEach(([y, w, d, c], k) => {
      for (let j = 0; j < 32; j++) {
        const a = (j * Math.PI) / 16;
        vertices.push(w * Math.sin(a), y, c + d * Math.cos(a));
        if (!k) continue;
        const p = (k - 1) * 32 + j,
          q = (k - 1) * 32 + ((j + 1) % 32);
        indices.push(p, q, p + 32, q, q + 32, p + 32);
      }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    face.add(new T.Mesh(geo, mat(skin)));
    for (const s of [-1, 1]) {
      oval(face, s * 0.254, 0.24, -0.01, 0.046, 0.072, 0.037, skin);
      oval(face, s * 0.259, 0.237, 0.011, 0.026, 0.044, 0.023, 0xc77d5c);
      const x = s * 0.099;
      oval(face, x, 0.288, 0.249, 0.057, 0.024, 0.016, 0xfff2dc).rotation.y = 0.28 * s;
      oval(face, x, 0.288, 0.263, 0.022, 0.024, 0.009, hair);
      oval(face, x, 0.288, 0.269, 0.013, 0.016, 0.007, 0x171a28);
      oval(face, x - 0.006, 0.295, 0.276, 0.005, 0.006, 0.003, white);
      oval(face, x, 0.34, 0.25, 0.067, 0.014, 0.017, hair).rotation.z = s * 0.115;
      line(face, [0.045 * s, 0.295, 0.263], [0.147 * s, 0.307, 0.236], 0.005, hair);
      oval(face, 0.033 * s, 0.197, 0.275, 0.023, 0.014, 0.025, skin);
      oval(face, 0.025 * s, 0.19, 0.295, 0.01, 0.004, 0.006, 0x9c5644);
      oval(
        face,
        s * 0.033,
        0.124,
        0.26 - 0.017,
        0.042,
        0.008,
        0.012,
        female ? 0xb34e4d : 0xab6155,
      ).rotation.z = s * 0.07;
      if (i % 5 === 1 || i === 3) {
        const ring = (geos.frames18 ??= new T.TorusGeometry(0.081, 0.008, 6, 24));
        mesh(face, ring, black, s * 0.098, 0.29, 0.284, 1, 0.73, 1);
        line(face, [s * 0.178, 0.29, 0.278], [s * 0.273, 0.303, 0.02], 0.008, black);
        box(face, 0, 0.298, 0.282, 0.037, 0.012, 0.008, black);
      }
    }
    oval(face, 0, 0.25, 0.265, 0.027, 0.072, 0.032, skin).rotation.x = -0.27;
    oval(face, 0, 0.208, 0.29, 0.033, 0.026, 0.035, skin);
    oval(face, 0, 0.111, 0.24, 0.05, 0.009, 0.008, 0xe28c7a);
    oval(face, 0, 0.476, -0.044, 0.276, 0.166, 0.279, hair);
    oval(face, 0, 0.357, -0.122, 0.269, 0.244, 0.198, hair);
    for (const s of [-1, 1]) oval(face, 0.236 * s, 0.372, 0, 0.039, 0.122, 0.142, hair);
    for (let j = -3; j <= 3; j++)
      oval(
        face,
        j * 0.062,
        0.482 + 0.016 * Math.cos(j),
        0.175 - 0.009 * j * j,
        0.076,
        0.11,
        0.077,
        hair,
      ).rotation.z = -0.65;
    if (female) {
      oval(face, 0, 0.22, -0.292, 0.121, 0.253, 0.102, hair).rotation.x = -0.42;
      oval(face, 0, 0.402, -0.304, 0.114, 0.073, 0.081, tint);
      for (const s of [-1, 1]) oval(face, s * 0.26, 0.17, 0.029, 0.011, 0.013, 0.011, gold);
    }
    if (tech) {
      oval(face, 0, 0.512, -0.02, 0.302, 0.174, 0.317, tint);
      oval(face, 0, 0.464, 0.248, 0.28, 0.024, 0.189, black);
      box(face, 0, 0.563, 0.285, 0.074, 0.04, 0.022, white).rotation.z = 0.3;
    }
    merge(face);
    geo.dispose();
    lids.scale.set(0.86, 0.68, 0.81);
    lids.position.set(0, 0.141, 0.01);
    lips.position.set(0, 0.122, 0.249);
    lips.scale.set(0.052, 0.008, 0.007);
  }
  function clone(parent, i) {
    const source = team[i],
      root = group(parent),
      hips = source.hips.clone(true),
      map = new Map(),
      list = [];
    root.add(hips);
    source.hips.traverse((n) => list.push(n));
    let k = 0;
    hips.traverse((n) => {
      map.set(list[k++], n);
      if (n.isMesh) n.castShadow = true;
    });
    const take = (n) => map.get(source[n]);
    const limbs = source.limbs.map((l) => {
      const joint = { side: l.side };
      for (const n of ['arm', 'elbow', 'upper', 'knee', 'foot', 'prop']) joint[n] = map.get(l[n]);
      joint.prop.visible = false;
      return joint;
    });
    hips.visible = true;
    const body = take('body'),
      head = take('head');
    body.visible = head.visible = true;
    root.scale.set(0.94 + 0.019 * (i % 4), 1 + (i % 4) * 0.021, 0.99);
    for (const l of limbs) {
      l.arm.visible = l.elbow.visible = l.upper.visible = true;
      l.foot.visible = l.knee.visible = true;
    }
    return { root, hips, body, head, lids: take('lids'), lips: take('lips'), limbs, i };
  }
  // Cinématique inverse à deux segments, coude orienté vers le bas et l'extérieur.
  const axis = new V(0, -1, 0);
  function reach(p, index, goal, blend = 1) {
    const l = p.limbs[index],
      arm = l.arm,
      elbow = l.elbow;
    const v = arm.parent.worldToLocal(goal.clone()).sub(arm.position);
    const A = 0.303,
      B = 0.326,
      d = Math.max(0.055, Math.min(A + B - 0.0001, v.length()));
    v.normalize();
    const u = (d * d + A * A - B * B) / (2 * d),
      pole = new V(l.side * 0.87, -1, -0.28);
    pole.addScaledVector(v, -pole.dot(v)).normalize();
    const start = pole.multiplyScalar(Math.sqrt(Math.max(0, A * A - u * u))).addScaledVector(v, u);
    const q = new T.Quaternion().setFromUnitVectors(axis, start.clone().normalize());
    const end = v.multiplyScalar(d).sub(start).normalize().applyQuaternion(q.clone().invert());
    arm.quaternion.slerp(q, blend);
    elbow.quaternion.slerp(new T.Quaternion().setFromUnitVectors(axis, end), blend);
  }
  function animate(p, t, speed = 0, speak = false, lean = 0) {
    const wave = Math.sin(t * 1.84 + p.i),
      step = t * 7.8,
      swing = Math.sin(step) * speed;
    p.hips.position.set(0.019 * swing, 0.858 + 0.01 * wave - 0.04 * Math.abs(swing) - lean * 0.085, 0);
    p.body.rotation.set(lean * 0.41 + speed * 0.07, 0.116 * swing, 0.029 * swing);
    p.head.rotation.set(
      0.06 + lean * 0.2 + wave * (speak ? 0.09 : 0.026),
      0.083 * Math.sin(t + p.i),
      wave * 0.026,
    );
    p.lids.visible = (t + p.i * 0.56) % 3.8 < 0.116;
    p.lips.scale.y = speak ? 0.009 + 0.019 * Math.abs(Math.sin(14 * t)) : 0.006;
    for (const l of p.limbs) {
      const s = l.side;
      l.upper.rotation.set(s * swing * 0.61 - 0.47 * lean, 0, s * 0.055);
      l.knee.rotation.set(Math.max(0.042, -s * Math.cos(step) * speed * 0.84) + lean * 0.89, 0, 0);
      l.foot.rotation.set(-l.knee.rotation.x * 0.54, 0, 0);
      l.arm.rotation.set(-s * swing * 0.48 - 0.05, 0, s * (0.11 + 0.023 * wave));
      l.elbow.rotation.set(-0.18 - (speak && s === 1 ? 0.62 + 0.34 * wave : 0), 0, 0);
    }
  }
  return { clone, animate, reach, face, oval };
})();
