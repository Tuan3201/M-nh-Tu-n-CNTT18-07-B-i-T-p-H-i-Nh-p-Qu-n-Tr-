// Mặt đường theo mét. Góc 0 hướng bắc, góc dương rẽ phải. Thông số cân bằng cho game.
const RoadGame = (() => {
  const specs = [
    [188, 8.3],
    [196, 8.8],
    [181, 7.9],
    [98, 4.1],
    [137, 5.5],
    [141, 5.7],
    [146, 6.1],
    [202, 9.3],
    [122, 4.8],
    [128, 5.2],
    [115, 4.6],
    [132, 5.0],
    [208, 9.6],
    [218, 10.1],
    [149, 6.4],
    [191, 8.6],
    [185, 8.5],
    [178, 8.1],
    [172, 8.2],
    [317, 13.2],
    [158, 7.2],
    [177, 7.8],
    [124, 6.6],
    [166, 7.4],
    [326, 13.35],
    [330, 13.61],
    [334, 13.85],
    [322, 13.52],
    [341, 14.06],
    [401, 15.87],
    [356, 14.86],
  ].map(([top, acc], id) => ({ top, acc, turn: [1, 7, 12, 13].includes(id) ? 0.91 : id === 3 ? 1.24 : 1 }));
  const span = 600,
    bound = 1200,
    half = 16,
    lines = [-1200, -600, 0, 600, 1200];
  const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
  const nearest = (x) => clamp(Math.round(x / span) * span, -bound, bound);
  const legal = (x, z) =>
    Math.max(Math.abs(x), Math.abs(z)) < bound + half - 1 &&
    Math.min(Math.abs(x - nearest(x)), Math.abs(z - nearest(z))) < half - 1;
  const route = [
    [0, 300],
    [0, 600],
    [600, 600],
    [600, 0],
    [600, -600],
    [0, -600],
    [0, 0],
  ];
  const names = ['Bến sóng', 'Cảng Đông', 'Trung tâm', 'Khu thể thao', 'Đồi thông'];
  function district(p) {
    return names[2 + nearest(p.z) / span];
  }
  const direction = (a) => [Math.sin(a), Math.cos(a)];
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function traffic() {
    const cars = [];
    for (let k = 0; k < 10; k++)
      for (let s of [-1, 1])
        for (let n = 0; n < 18; n++) {
          const cross = k >= 5,
            lane = lines[k % 5],
            a = cross ? (s * Math.PI) / 2 : s > 0 ? 0 : Math.PI;
          const [dx, dz] = direction(a);
          const offset = ((k * 37 + n * 71 + (s + 1) * 11) % 3) * 4.55 + 2.6;
          const t = -1180 + 133 * n + ((k * 73 + n * 27 + (s + 1) * 39) % 78);
          cars.push({
            id: cars.length,
            x: cross ? t : lane + dz * offset,
            z: cross ? lane - dx * offset : t,
            dx,
            dz,
            a,
            cross,
            cruise: 10 + (14 - offset) * 0.79,
            v: 12,
            kind: (n + 2 * k + (s + 1)) % 7,
            brake: false,
          });
        }
    // Cùng làn thì theo đuôi, không chồng xe khi đợi đèn.
    const lanes = new Map();
    for (const c of cars) {
      const key = (c.cross ? 'x' : 'z') + ':' + (c.cross ? c.z : c.x);
      if (!lanes.has(key)) lanes.set(key, []);
      lanes.get(key).push(c);
    }
    for (const lane of lanes.values()) {
      lane.sort((a, b) => a.dx * (a.x - b.x) + a.dz * (a.z - b.z));
      if (lane.length > 1) lane.forEach((c, i) => (c.ahead = lane[(i + 1) % lane.length].id));
    }
    return cars;
  }
  function lights(t, cross) {
    return (t % 28 < 13 && !cross) || (t % 28 >= 14 && t % 28 < 27 && cross);
  }
  function moveCars(p, d) {
    for (const c of p.cars) {
      const dir = c.cross ? c.dx : c.dz;
      const dist = (c.cross ? c.x : c.z) * dir;
      const gap = Math.ceil((dist + 20) / span) * span - dist - 20;
      let want = !lights(p.time, c.cross) && gap < 43 ? Math.min(c.cruise, Math.sqrt(10 * gap)) : c.cruise;
      const car = p.cars[c.ahead];
      if (car) {
        const ds = (car.x - c.x) * c.dx + (car.z - c.z) * c.dz;
        if (ds > 0 && ds < 42) want = Math.min(want, Math.max(0, (ds - 8) * 0.9));
      }
      if (gap < 0.28 && !lights(p.time, c.cross)) want = 0;
      if (Math.abs((p.x - c.x) * c.dz - (p.z - c.z) * c.dx) < 1.9) {
        const along = (p.x - c.x) * c.dx + (p.z - c.z) * c.dz;
        if (along > 0 && along < 26) want = Math.min(want, Math.max(0, (along - 5) * 1.1));
      }
      c.brake = want < c.v - 0.2 || want < 1;
      c.v += clamp(want - c.v, -7 * d, 4 * d);
      c.x += c.dx * c.v * d;
      c.z += c.dz * c.v * d;
      if (Math.abs(c.x) > bound + 18) c.x = -Math.sign(c.x) * (bound + 18);
      if (Math.abs(c.z) > bound + 18) c.z = -Math.sign(c.z) * (bound + 18);
    }
  }
  function create(id, timed = false, runway = false) {
    const p = {
      spec: specs[id],
      id,
      x: 6.8,
      z: 0,
      a: 0,
      look: 0,
      speed: 0,
      lean: 0,
      steer: 0,
      travel: 0,
      peak: 0,
      time: 0,
      spin: 0,
      energy: 1,
      cars: runway ? [] : traffic(),
      runway,
      timed,
      stage: 0,
      start: null,
      finish: 0,
      penalty: 0,
      collisions: 0,
      immune: 0,
      msg: '',
      notice: 0,
    };
    if (runway) {
      p.z = -1150;
      p.timed = false;
    }
    for (const c of p.cars)
      if (Math.hypot(c.x - p.x, c.z - p.z) < 32) {
        c.x += c.dx * 49;
        c.z += c.dz * 49;
      }
    return p;
  }
  function alert(p, text, delay = 1.5) {
    p.msg = text;
    p.notice = delay;
  }
  function contact(p, msg) {
    if (p.immune > 0) return;
    p.immune = 1.55;
    p.collisions++;
    p.speed *= 0.24;
    if (p.timed && p.start !== null && !p.finish) p.penalty += 2;
    alert(p, msg + (p.timed && !p.finish ? '  +2 s' : ''));
  }
  function reset(p) {
    const vertical = Math.abs(nearest(p.x) - p.x) <= Math.abs(nearest(p.z) - p.z);
    if (vertical) {
      p.a = Math.cos(p.a) < 0 ? Math.PI : 0;
      p.x = nearest(p.x) + 6.9 * Math.cos(p.a);
    } else {
      p.a = Math.sin(p.a) < 0 ? -Math.PI / 2 : Math.PI / 2;
      p.z = nearest(p.z) - 6.9 * Math.sin(p.a);
    }
    p.look = p.a;
    p.speed = p.lean = p.steer = 0;
    p.immune = 2;
    alert(p, 'Đã đưa xe về làn');
  }
  function step(p, k, d) {
    const profile = p.spec,
      v = Math.abs(p.speed);
    p.time += d;
    if (p.timed && p.start === null && (k.gas || k.reverse || v > 0.1)) p.start = p.time;
    p.notice -= d;
    p.immune -= d;
    moveCars(p, d);
    const boost = k.boost && k.gas && p.energy > 0.01 && p.speed >= 0 && !k.stop;
    p.boosted = boost;
    p.energy = clamp(p.energy + d * (boost ? -0.26 : k.boost ? 0 : 0.094), 0, 1);
    const max = profile.top / 3.6;
    p.brake = k.stop || (k.reverse && p.speed > 0) || (k.gas && p.speed < 0);
    if (k.stop) p.speed = Math.sign(p.speed) * Math.max(0, v - 18 * d);
    else if (k.gas)
      p.speed = Math.min(
        max,
        p.speed + d * (p.speed < 0 ? 11 : profile.acc * (boost ? 1.85 : 1) * (1 - 0.57 * (v / max) ** 2)),
      );
    else if (k.reverse) p.speed = Math.max(-4.2, p.speed - d * (p.speed > 0 ? 12 : 3.8));
    else p.speed = Math.sign(p.speed) * Math.max(0, v - d * (1.15 + 0.0018 * v * v));
    const turn = Number(k.right || 0) - Number(k.left || 0);
    p.steer += (turn - p.steer) * (1 - Math.exp(-d * (turn ? 9 : 16)));
    const rate =
      p.steer *
      profile.turn *
      Math.sign(p.speed) *
      Math.min(v * 0.32, 2.02 / (1 + 0.054 * v)) *
      (k.stop ? 1.22 : 1);
    p.a += rate * d;
    // Hỗ trợ giữ hướng sau một cú nhấp phím nhẹ trên đoạn thẳng.
    const straight = (Math.round(p.a / (Math.PI / 2)) * Math.PI) / 2;
    if (!turn && v > 1 && Math.abs(straight - p.a) < 0.16) p.a += (straight - p.a) * (1 - Math.exp(-6 * d));
    p.lean += (clamp((rate * v) / 19, -0.74, 0.74) - p.lean) * (1 - Math.exp(-d * 7));
    p.look += wrap(p.a - p.look) * (1 - Math.exp(-d * 8));
    const x = p.x + Math.sin(p.a) * p.speed * d,
      z = p.z + Math.cos(p.a) * p.speed * d;
    if (legal(x, z)) {
      p.x = x;
      p.z = z;
    } else {
      contact(p, 'Chạm lề');
      if (legal(x, p.z)) p.x = x;
      if (legal(p.x, z)) p.z = z;
      p.speed = clamp(p.speed, -2, 4);
    }
    for (const c of p.cars) {
      if (Math.abs(c.x - p.x) > 5 || Math.abs(c.z - p.z) > 5) continue;
      const u = (c.x - p.x) * c.dz - (c.z - p.z) * c.dx,
        w = (c.x - p.x) * c.dx + (c.z - p.z) * c.dz;
      if (
        Math.abs(u) < (c.kind === 0 ? 0.98 : 1.57) &&
        Math.abs(w) < (c.kind === 4 ? 4.47 : c.kind === 0 ? 2.02 : 3.19)
      ) {
        contact(p, 'Va chạm');
        break;
      }
    }
    p.spin += d * p.speed;
    p.travel += d * Math.abs(p.speed);
    p.peak = Math.max(p.peak, Math.abs(p.speed) * 3.6);
    if (p.runway && p.z >= 1150 && !p.finish) {
      p.finish = p.time;
      p.speed = 0;
      return;
    }
    if (p.timed && !p.finish) {
      if (p.start === null && v > 0.1) p.start = p.time;
      const dest = route[p.stage];
      if (Math.hypot(dest[0] - p.x, dest[1] - p.z) < 24) {
        p.stage++;
        if (p.stage === route.length) {
          p.finish = p.time - p.start + p.penalty;
          alert(p, 'Hoàn thành thử thách', 3);
        } else alert(p, 'Qua cổng ' + p.stage + ' / ' + route.length, 1);
      }
    }
  }
  return {
    specs,
    create,
    step,
    reset,
    route,
    span,
    lines,
    half,
    bound,
    district,
    wrap,
    legal,
    clamp,
    lights,
  };
})();
