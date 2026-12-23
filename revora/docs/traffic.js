// Người lái dùng chung hệ trục với khung xe, đầu trước nằm trên trục +X.
const coachColors = [0x228ada, 0xe83232, 0x1ab69a, 0xf6af23, 0x775bd4];
function makeRider(o, paint, id) {
  const torso = group(o, -0.46, 1.25, 0),
    jacket = id % 3 === 0 ? 0xe0e6ef : 0x1a2940,
    pants = 0x26354e;
  orb(torso, 0, 0.06, 0, 0.25, 0.19, 0.275, pants);
  orb(torso, 0.164, 0.435, 0, 0.265, 0.494, 0.35, jacket).rotation.z = -0.42;
  orb(torso, 0.24, 0.64, 0, 0.24, 0.246, 0.42, paint);
  orb(torso, -0.041, 0.45, 0, 0.125, 0.338, 0.309, 0x0e182b).rotation.z = -0.43;
  box(torso, -0.143, 0.505, 0, 0.025, 0.059, 0.44, white).rotation.z = -0.42;
  cyl(torso, 0.35, 0.776, 0, 0.168, 0.31, black);
  merge(torso);
  const arms = [];
  for (const side of [-1, 1]) {
    const arm = group(o, -0.215, 1.887, 0.32 * side);
    line(arm, [0, 0, 0], [0.235, -0.232, 0.12 * side], 0.119, jacket);
    orb(arm, 0.235, -0.232, 0.12 * side, 0.124, 0.125, 0.123, paint);
    merge(arm);
    const lower = group(arm, 0.235, -0.232, 0.12 * side);
    line(lower, [0, 0, 0], [0.49, -0.179, -0.027 * side], 0.094, jacket);
    line(lower, [0.225, -0.078, -0.01 * side], [0.295, -0.107, -0.018 * side], 0.102, white);
    orb(lower, 0.485, -0.192, -0.029 * side, 0.123, 0.103, 0.101, black);
    merge(lower);
    arms.push({ side, arm, lower });
  }
  const head = group(o, -0.055, 2.115, 0);
  orb(head, 0, 0.205, 0, 0.389, 0.401, 0.372, paint);
  orb(head, 0.048, 0.184, 0, 0.398, 0.332, 0.38, black);
  orb(head, 0.176, 0.213, 0, 0.316, 0.222, 0.357, 0x20435f);
  orb(head, 0.222, 0.269, 0, 0.277, 0.117, 0.34, 0x51829c);
  orb(head, 0.254, 0.13, 0, 0.223, 0.095, 0.3, 0x11243d);
  orb(head, 0.17, -0.022, 0, 0.316, 0.155, 0.338, paint);
  orb(head, 0.431, 0.002, 0, 0.062, 0.064, 0.195, ink);
  orb(head, -0.006, 0.56, 0, 0.28, 0.06, 0.085, white);
  for (let side of [-1, 1]) {
    cyl(head, 0.014, 0.206, 0.372 * side, 0.084, 0.035, iron, 'z');
    line(head, [-0.29, 0.39, 0.172 * side], [-0.085, 0.51, 0.23 * side], 0.037, white);
    line(head, [0.318, 0.332, 0.249 * side], [0.41, 0.281, 0.19 * side], 0.017, light(0xaeeeff));
  }
  merge(head);
  const legs = [];
  for (let side of [-1, 1]) {
    let hip = group(o, -0.455, 1.318, side * 0.213);
    // Hai đoạn chân nối bằng khớp gối.
    let thigh = group(hip);
    line(thigh, [0, 0, 0], [0, -0.587, 0], 0.145, pants);
    orb(thigh, 0, -0.58, 0, 0.153, 0.157, 0.157, ink);
    box(thigh, 0, -0.419, 0.126 * side, 0.167, 0.162, 0.044, paint);
    merge(thigh);
    let shin = group(thigh, 0, -0.59, 0);
    line(shin, [0, 0, 0], [0, -0.594, 0], 0.112, pants);
    cyl(shin, 0, -0.497, 0, 0.13, 0.25, black);
    merge(shin);
    let boot = group(shin, 0, -0.602, 0);
    orb(boot, 0.052, -0.025, 0, 0.203, 0.113, 0.123, black);
    box(boot, 0.05, -0.106, 0, 0.346, 0.041, 0.205, iron);
    box(boot, 0.128, -0.012, 0.11 * side, 0.143, 0.05, 0.023, paint);
    merge(boot);
    legs.push({ thigh, shin, boot, side });
  }
  return { torso, head, legs, arms };
}
// Khách giữ chân trụ, xoay chân kia qua đuôi, thẳng lưng và đi về quầy.
function poseCustomer(r, f, id) {
  const u = f.off,
    walking = u === 1 && f.guestRoute?.length,
    breath = Math.sin(S.sim * 2.3 + id);
  const wave = walking ? Math.sin(f.stride) : 0,
    shift = smooth((u - 0.12) / 0.88),
    rise = Math.sin(u * Math.PI);
  const tilt = u * 0.42;
  r.torso.rotation.z = tilt;
  r.torso.position.set(-0.46 + 0.24 * u, 1.25 + rise * 0.124 - 0.066 * u + 0.011 * breath, 0);
  r.head.position.set(-0.055 - 0.194 * u, 2.115 + 0.12 * rise + 0.009 * breath + 0.03 * Math.abs(wave), 0);
  r.head.rotation.y = 0.085 * Math.sin(S.sim * 1.36 + id);
  r.head.rotation.z = -0.1 * (1 - u);
  const greet = f.stage === 'return' ? Math.sin(Math.min(1, f.time / 1.6) * Math.PI) : 0;
  const waiting = u === 1 && !walking && !f.collecting;
  r.head.rotation.z += greet * 0.17 * Math.sin((f.time ?? 0) * 6) + 0.1 * rise;
  if (waiting) r.head.rotation.y += 0.31 * Math.sin(S.sim * 1.22 + id);
  for (let { side, arm, lower } of r.arms) {
    arm.position.set(-0.215 - 0.041 * u, 1.887 + 0.12 * rise + 0.014 * breath, side * 0.32);
    const drop = smooth((u - 0.26) / 0.7);
    arm.rotation.z = drop * (-1.01 + wave * 0.45 * side) - 0.25 * rise;
    lower.rotation.z = -0.123 * drop;
    if (side === -1) {
      arm.rotation.z += greet * 1.05;
      lower.rotation.z += greet * (0.9 + Math.sin(f.time * 9) * 0.22);
    }
  }
  for (let { side, thigh, shin, boot } of r.legs) {
    let hip = thigh.parent,
      mountSide = f.mountSide ?? 1,
      down = side === mountSide ? 1 : 0;
    const swing = side === -mountSide ? Math.sin(Math.PI * smooth((u - 0.04) / 0.87)) : 0;
    hip.position.set(-0.455 + 0.25 * u, 1.318 + 0.106 * rise - 0.033 * u, 0.213 * side);
    const stop =
      down *
      (f.stage === 'ride'
        ? 1 - smooth((f.driveSpeed ?? 4) / 1.7)
        : f.stage === 'queue'
          ? 1 - smooth((f.driveSpeed ?? 0) / 1.7)
          : 1);
    const bend = Math.max(0, side * wave) * 0.5;
    thigh.rotation.order = 'XZY';
    thigh.rotation.x = -side * (0.327 - 0.08 * stop) * (1 - shift) - mountSide * 0.46 * rise;
    thigh.rotation.z =
      (1.021 - 0.84 * stop) * (1 - shift) - 2.21 * swing + u * (wave * side * 0.46 + 0.12 + bend * 0.48);
    shin.rotation.z = (-1.633 + 1.34 * stop) * (1 - shift) + 0.69 * swing - u * (0.23 + bend);
    boot.rotation.z = -(thigh.rotation.z + shin.rotation.z);
    boot.rotation.x = -thigh.rotation.x;
  }
}
function vehicle(j, slot) {
  const { model, trim } = j.design,
    spec = bodyStyles[model],
    paint = j.factoryPaint ?? (trim ? coachColors[(trim + model) % coachColors.length] : spec.paint);
  let o = actor('job', j.id, -28.3, 7.62, '#' + j.id + ' · ' + j.bike + ' · ' + j.plate, 0.94, 2.79);
  o.userData.hit.scale.x = 3.05;
  let g = group(o);
  const { wheels } = bikeBody(g, model, trim, paint, true, j.mods);
  o.userData.skin = JSON.stringify(j.mods);
  for (const w of wheels) o.add(w);
  shadow(g, 0, 0, 3.73, 1.23, 0.018);
  merge(g);
  const customer = actor(
    'job',
    j.id,
    0,
    0,
    (j.roadReport ? testCrew[j.testPilot] + ' · ' : 'Khách · ') + j.plate,
    0.38,
    2.66,
  );
  const shade = shadow(customer, 0, 0, 1.58, 1.5, 0.01);
  o.userData.frame = g;
  o.userData.customer = customer;
  o.userData.rider = makeRider(customer, j.roadReport ? raceColors[j.testPilot] : paint, j.testPilot ?? j.id);
  o.userData.shade = shade;
  o.userData.wheels = wheels;
  o.userData.spec = spec;
  vehicles.set(j.id, o);
  return o;
}
function removeVehicle(o) {
  for (let part of [o, o.userData.customer]) {
    const k = hitAreas.indexOf(part.userData.hit);
    if (k >= 0) hitAreas.splice(k, 1);
    part.traverse((m) => {
      if (m.isMesh && m !== part.userData.hit && m.geometry !== plane) m.geometry.dispose();
    });
    scene.remove(part);
  }
}
function moveTraffic(dt) {
  for (const [id, o] of vehicles) {
    const j = jobOf(id);
    if (
      !j ||
      j.done ||
      o.userData.skin !== JSON.stringify(j.mods) ||
      o.userData.meta.title !== '#' + id + ' · ' + j.bike + ' · ' + j.plate
    ) {
      removeVehicle(o);
      vehicles.delete(id);
    }
  }
  for (const j of active()) {
    const f = j.flow,
      o = vehicles.get(j.id) || vehicle(j);
    const { customer, rider, shade, wheels, hit } = o.userData;
    o.visible = f.x >= -34.1;
    const { axle, radius } = o.userData.spec;
    let dx = Math.cos(f.a) * axle,
      dz = -Math.sin(f.a) * axle;
    const front = contactHeight(f.x + dx, f.z + dz),
      rear = contactHeight(f.x - dx, f.z - dz);
    const depth =
      f.stage === 'storeIn' ? smooth(f.time / 2.2) : f.stage === 'storeOut' ? 1 - smooth(f.time / 2.2) : 0;
    o.position.set(f.x + (insideB1(f) ? basementShift : 0), (front + rear) / 2 - 2.4 * depth, f.z);
    o.rotation.order = 'YXZ';
    const walking = ['push', 'park', 'retrieve', 'present'].includes(f.stage);
    const slope = Math.atan2(front - rear, axle * 2);
    const turn = shiftAngle(o.rotation.y, f.a, 1) - o.rotation.y;
    const steer = walking
      ? Math.max(-0.36, Math.min(0.36, (turn / Math.max(0.01, dt * S.speed)) * 0.42)) * (f.rollingBack ? -1 : 1)
      : 0;
    const mix = S.paused ? 0 : 1 - Math.exp(-dt * S.speed * 10);
    o.rotation.set(
      o.rotation.x + ((walking ? 0.023 + 0.008 * Math.sin(f.roll * 5.42) : 0) - o.rotation.x) * mix,
      f.a,
      slope,
      'YXZ',
    );
    // Độ nén và hồi của hệ thống treo khi đi qua dốc bàn nâng.
    const frame = o.userData.frame;
    const height = (front + rear) / 2;
    const displacement = Math.max(-0.045, Math.min(0.045, (o.userData.lastGround ?? height) - height));
    o.userData.lastGround = height;
    const delta = Math.min(0.05, dt);
    const spring = (o.userData.spring ?? 0) + displacement * 3.5;
    o.userData.spring = (spring - 54 * frame.position.y * delta) * Math.exp(-delta * 8);
    frame.position.y = Math.max(-0.043, Math.min(0.043, frame.position.y + o.userData.spring * delta));
    wheels.at(-1).rotation.order = 'YXZ';
    wheels.at(-1).rotation.y += (steer - wheels.at(-1).rotation.y) * mix;
    for (let wheel of wheels) wheel.rotation.z = -f.roll / radius;
    hit.scale.y = 1.78;
    hit.position.y = 0.91;
    hit.scale.z = 1.04;
    customer.visible = f.x >= -34.1;
    shade.visible = f.off > 0.64;
    if (f.off >= 1) {
      customer.position.set(f.guestX, 0.052, f.guestZ);
      customer.rotation.y = shiftAngle(customer.rotation.y, f.guestAngle, 1 - Math.exp(-dt * S.speed * 9));
    } else {
      customer.position.set(f.x, 0.05, f.z + smooth(f.off) * 1.04);
      customer.rotation.y = shiftAngle(customer.rotation.y, 0, 1 - Math.exp(-dt * S.speed * 9));
    }
    poseCustomer(rider, f, j.testPilot ?? j.id);
  }
}
