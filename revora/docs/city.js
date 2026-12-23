// Cảnh đường phố nhìn từ sau yên. Chiếu các điểm thế giới lên mặt phẳng ảnh
// và cắt đa giác ở mặt phẳng gần trước khi chia theo chiều sâu.
const City = (() => {
  const { lines, span, bound, half, clamp, route } = RoadGame;
  const pi = Math.PI,
    tau = 2 * pi;
  let ctx, W, H, f, horizon, eye, x0, z0, co, si, night, car, clock;
  const things = [],
    near = 1.4;
  const hash = (n) => Math.abs(Math.sin(n * 63.717 + 7.21) * 4318.65) % 1;
  const point = (x, y, z) => [(x - x0) * co - (z - z0) * si, eye - y, (z - z0) * co + (x - x0) * si];
  function poly(col, ...ps) {
    let path = false;
    ctx.fillStyle = col;
    ctx.beginPath();
    function emit(p) {
      const x = W * 0.5 + (f * p[0]) / p[2],
        y = horizon + (f * p[1]) / p[2];
      if (!path) {
        ctx.moveTo(x, y);
        path = true;
      } else ctx.lineTo(x, y);
    }
    let prev = ps[ps.length - 1];
    for (const q of ps) {
      if (q[2] >= near !== prev[2] >= near) {
        const s = (near - prev[2]) / (q[2] - prev[2]);
        emit([prev[0] + s * (q[0] - prev[0]), prev[1] + s * (q[1] - prev[1]), near]);
      }
      if (q[2] >= near) emit(q);
      prev = q;
    }
    if (path) {
      ctx.closePath();
      ctx.fill();
    }
  }
  function flat(x, z, a, b, c, y = 0) {
    const dx = a / 2,
      dz = b / 2;
    poly(
      c,
      point(x - dx, y, z - dz),
      point(x + dx, y, z - dz),
      point(x + dx, y, z + dz),
      point(x - dx, y, z + dz),
    );
  }
  function block(x, z, y, w, h, b, front, side = front, top = front) {
    let X = w / 2,
      Z = b / 2;
    const x1 = x - X,
      x2 = x + X,
      z1 = z - Z,
      z2 = z + Z,
      u = y + h;
    if (z0 < z1 || z0 > z2) {
      const v = z0 < z1 ? z1 : z2;
      poly(front, point(x1, y, v), point(x2, y, v), point(x2, u, v), point(x1, u, v));
    }
    if (x0 < x1 || x0 > x2) {
      const v = x0 < x1 ? x1 : x2;
      poly(side, point(v, y, z1), point(v, y, z2), point(v, u, z2), point(v, u, z1));
    }
    if (eye > u) flat(x, z, w, b, top, u);
  }
  function circle(x, y, r, c) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = c;
    ctx.fill();
  }
  function text3(x, y, z, txt, c, size = 1) {
    const p = point(x, y, z);
    if (p[2] < 2) return;
    const px = f / p[2];
    ctx.fillStyle = c;
    ctx.textAlign = 'center';
    ctx.font = '900 ' + Math.max(4, px * size) + 'px Arial';
    ctx.fillText(txt, W / 2 + p[0] * px, horizon + p[1] * px);
  }
  function sky() {
    const g = ctx.createLinearGradient(0, 0, 0, horizon + 10);
    g.addColorStop(0, night ? '#0b1536' : '#4799dc');
    g.addColorStop(0.7, night ? '#342853' : '#9ad7f3');
    g.addColorStop(1, night ? '#e37f80' : '#ffe7bc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    let turn = car.look / tau;
    for (let j = 0; j < 50; j++) {
      const x = ((hash(j) - turn + 10) % 1) * W * 2 - W * 0.5,
        y = (0.08 + 0.64 * hash(j + 49)) * horizon;
      if (night) circle(x, y, 1.15, '#ffffffa9');
      else {
        ctx.beginPath();
        ctx.ellipse(x, y, hash(j + 52) * 150, hash(j + 13) * 7, 0, 0, tau);
        ctx.fillStyle = '#fffdf539';
        ctx.fill();
      }
    }
    const sun = W * (0.5 + RoadGame.wrap(0.32 - car.look) * 0.74);
    circle(sun, horizon * 0.55, H * 0.061, night ? '#eff5ff' : '#fff2bc');
    circle(sun, horizon * 0.55, H * 0.083, '#fff5cc26');
    for (let n = 0; n < 2; n++) {
      ctx.fillStyle = night ? ['#47395b', '#282d4d'][n] : ['#96bac7', '#70a1b2'][n];
      ctx.beginPath();
      ctx.moveTo(0, horizon + 1);
      for (let i = 0; i <= 90; i++) {
        let a = (car.look + i / 62) * 1;
        ctx.lineTo(
          (i * W) / 90,
          horizon -
            H *
              (0.064 -
                0.026 * n +
                0.031 * Math.sin(a * 7 + n) +
                0.018 * Math.cos(a * 15) +
                0.009 * Math.cos(a * 48 + n)),
        );
      }
      ctx.lineTo(W, horizon + 3);
      ctx.fill();
    }
    ctx.fillStyle = night ? '#193553' : '#3f9fb3';
    ctx.fillRect(0, horizon, W, H);
    flat(0, 0, 2478, 2478, night ? '#264647' : '#6fa985');
  }
  const facades = [
    ['#a6cee0', '#53899f', '#355b78'],
    ['#f2dfbb', '#b38374', '#444e68'],
    ['#d1e2df', '#7fa7ac', '#377586'],
    ['#7992b2', '#476585', '#324a72'],
    ['#f3c593', '#c17b60', '#635566'],
  ];
  function buildCity() {
    if (things.length) return;
    let id = 0;
    for (const cross of [false, true])
      for (const line of lines) {
        for (let k = -40; k <= 40; k++) {
          const t = k * 30;
          if (k % 20 === 0) continue;
          for (const s of [-1, 1]) {
            function add(off, pos, type, extra = 0) {
              const u = line + s * off;
              things.push({ x: cross ? pos : u, z: cross ? u : pos, type, cross, s, id: id++, extra });
            }
            add(18.9, t, 'tree');
            if (k % 2 === 0) add(16.85, t + 8, 'lamp');
            if (Math.abs(line + s * 43) < bound && Math.abs(k % 20) > 1 && Math.abs(k % 20) < 19) {
              const r = hash(id);
              if (r > 0.19 && !(line === -600 && s === 1 && Math.abs(t) < 520)) add(42, t, 'tower', r);
              else add(27, t, 'tree');
            }
          }
          if (k % 20 === 4 || k % 20 === -16) add(0, t, 'sign');
        }
        for (const z of lines)
          for (let s of [-1, 1]) {
            things.push({
              x: cross ? z + s * 18 : line - s * 16,
              z: cross ? line + s * 16 : z + s * 18,
              type: 'light',
              cross,
              s,
              id: id++,
            });
          }
      }
  }
  function roads() {
    flat(-390, 0, 356, 1040, night ? '#235473' : '#59b3d1');
    const tarmac = night ? '#273248' : '#485567',
      walk = night ? '#4b5366' : '#adb6b9',
      white = night ? '#c5cbd4' : '#fefff3';
    for (const cross of [false, true])
      for (const l of lines) {
        const dist = Math.abs((cross ? z0 : x0) - l);
        if (dist > 520) continue;
        function tile(v, t, a, b, color) {
          if (cross) flat(t, l + v, b, a, color);
          else flat(l + v, t, a, b, color);
        }
        tile(0, 0, 43, 2443, walk);
      }
    for (const cross of [false, true])
      for (const l of lines) {
        if (Math.abs((cross ? z0 : x0) - l) > 520) continue;
        if (cross) flat(0, l, 2432, 32, tarmac);
        else flat(l, 0, 32, 2432, tarmac);
      }
    for (const cross of [false, true])
      for (const l of lines) {
        const mid = cross ? x0 : z0;
        if (Math.abs((cross ? z0 : x0) - l) > 445) continue;
        function tile(v, t, a, b, color) {
          if (cross) flat(t, l + v, b, a, color);
          else flat(l + v, t, a, b, color);
        }
        for (let m = -1200; m < 1200; m += 600) {
          if (Math.abs(mid - m - 300) > 750) continue;
          for (const s of [-1, 1]) {
            tile(s * 0.18, m + 300, 0.125, 558, '#ffc553');
            tile(s * 15.55, m + 300, 0.22, 567, white);
            tile(s * 16.34, m + 300, 0.64, 567, night ? '#939799' : '#f4f1dc');
            tile(s * 17.2, m + 300, 0.96, 565, night ? '#ffaa44' : '#ff8845');
            for (let a of [2.6, 7.1, 11.7]) tile(a * s, m + 300, 1.55, 556, night ? '#242e43' : '#435062');
          }
          for (
            let n = Math.max(2, Math.floor((mid - m - 370) / 10));
            n <= Math.min(58, (mid - m + 370) / 10);
            n++
          ) {
            const t = m + n * 10;
            for (let v of [-9.48, -4.91, 4.91, 9.48]) tile(v, t, 0.17, 4.4, white);
            if (Math.abs(t - mid) < 110) for (const s of [-1, 1]) tile(s * 16.34, t, 0.64, 5, '#e95849');
          }
        }
        for (const m of lines) {
          if (Math.abs(m - mid) > 240) continue;
          for (const s of [-1, 1]) {
            if (Math.abs(m + s * 25) > bound) continue;
            for (let n = -7; n <= 7; n++) tile(n * 2, m + 18 * s, 1.03, 2.7, white);
            tile(0, m + 20.5 * s, 30, 0.29, white);
          }
        }
        for (const s of [-1, 1]) tile(0, s * (bound + 15.95), 32, 0.3, '#f2b236');
      }
  }
  function tower(o, d) {
    let { x, z, cross, id, extra } = o;
    const a = cross ? 26 : 32,
      b = cross ? 32 : 26;
    const height = Math.abs(z) > 900 ? 8 + extra * 9 : 10 + extra ** 2 * 65;
    const [front, side, glass] = night ? ['#263755', '#1a2941', '#596a89'] : facades[id % 5];
    block(x, z, 0, a, height, b, front, side, '#a6b7cb');
    if (d < 210) {
      for (let y = 4; y < height - 1; y += 4.2)
        block(
          x,
          z,
          y,
          a + 0.1,
          2.52,
          b + 0.1,
          night && hash(id + y) > 0.65 ? '#ffd697' : glass,
          night ? '#324366' : '#34516b',
        );
      for (let s of [-0.42, -0.18, 0.18, 0.42]) {
        if (cross) {
          const Z = z + Math.sign(z0 - z) * (b * 0.5 + 0.12);
          block(x + a * s, Z, 0.1, 0.56, height, 0.1, side);
        } else {
          const X = x + Math.sign(x0 - x) * (a * 0.5 + 0.12);
          block(X, z + b * s, 0.1, 0.1, height, 0.56, front);
        }
      }
      block(x, z, 3.45, a + 0.58, 0.59, b + 0.58, ['#ff724f', '#13c4c2', '#ffce55', '#ea577c'][id % 4]);
    }
    if (d < 125) {
      const s = Math.sign(cross ? z0 - z : x0 - x);
      const tx = x + (cross ? 0 : s * (a / 2 + 0.2)),
        tz = z + (cross ? s * (b / 2 + 0.2) : 0);
      block(tx, tz, 0.04, cross ? a * 0.85 : 0.1, 3.2, cross ? 0.1 : b * 0.85, night ? '#b39570' : '#314563');
      if (Math.abs(cross ? si : co) > 0.82)
        text3(
          tx,
          1.53,
          tz,
          ['R E V O R A', 'STUDIO', 'MOTO  /  LAB', 'C O F F E E', 'SPORT'][id % 5],
          '#ebfaff',
          0.79,
        );
    }
    if (height > 24) block(x, z, height, a * 0.77, 2.5, b * 0.74, side, glass);
  }
  function tree(o, d) {
    const { x, z, id } = o,
      h = 4.5 + hash(id) * 4;
    const p = point(x, h, z);
    if (p[2] < 2) return;
    const k = f / p[2],
      u = W / 2 + k * p[0],
      v = horizon + k * p[1],
      r = k * h * 0.42;
    flat(x + 1.1, z - 0.5, 4.6, 3.1, '#0e284527');
    block(x, z, 0, 0.45, h, 0.41, '#574546');
    const tone = night ? '#154751' : ['#308568', '#158476', '#459561', '#44836c', '#ce6742'][id % 5];
    circle(u, v, r, tone);
    circle(u - r * 0.44, v + r * 0.33, r * 0.74, tone);
    circle(u + r * 0.42, v + r * 0.24, r * 0.69, tone);
    circle(u - r * 0.12, v - r * 0.33, r * 0.78, night ? '#296058' : id % 5 === 4 ? '#f89747' : '#65b877');
  }
  function lamp(o) {
    const { x, z, cross, s, type } = o;
    if (type === 'sign') {
      const a = cross ? 0.4 : 32,
        b = cross ? 32 : 0.4;
      for (let n of [-1, 1])
        block(x + (cross ? 0 : n * 16.25), z + (cross ? n * 16.25 : 0), 0, 0.35, 8, 0.35, '#4c6579');
      block(x, z, 7, a, 2.68, b, '#116274', '#166786');
      block(x, z, 7, a + 0.04, 0.19, b + 0.04, '#47f1db');
      if (Math.abs(cross ? si : co) > 0.77)
        text3(
          x,
          7.93,
          z,
          cross ? '02   /   REVORA     ↑     ARENA' : '01   /   REVORA     ↑     CITY',
          '#fff',
          1.17,
        );
    } else if (type === 'light') {
      block(x, z, 0, 0.32, 4.87, 0.32, '#475061');
      block(x, z, 4.3, 1.02, 2, 1.02, '#192638');
      const go = RoadGame.lights(clock, cross);
      block(x, z, go ? 4.48 : 5.55, 1.05, 0.55, 1.05, go ? '#2effa3' : '#ff5650');
    } else {
      block(x, z, 0, 0.21, 8.6, 0.21, '#4c6378');
      block(
        x - (cross ? 0 : s * 1.35),
        z - (cross ? s * 1.35 : 0),
        8.48,
        cross ? 0.29 : 3,
        0.21,
        cross ? 3 : 0.29,
        night ? '#ffdc8e' : '#728899',
      );
    }
  }
  function auto(c) {
    const { x, z, cross, kind, a, dx, dz } = c;
    const palette = ['#f39c36', '#eb564c', '#ecc24a', '#2978be', '#dee9f6', '#1b9984', '#6355af'];
    const col = palette[kind],
      rear = (x0 - x) * dx + (z0 - z) * dz < 0;
    function part(u, v, y, w, b, h, tone, side = tone, top = tone) {
      block(x + dx * v + dz * u, z + dz * v - dx * u, y, cross ? b : w, h, cross ? w : b, tone, side, top);
    }
    const len = kind === 4 ? 6.45 : kind === 0 ? 2.3 : 4.46;
    flat(x, z, cross ? len + 0.6 : 2.36, cross ? 2.36 : len + 0.6, '#0b193a55');
    if (kind === 0) {
      for (const v of [-0.76, 0.76]) part(0, v, 0, 0.34, 0.71, 0.76, '#182536');
      part(0, 0, 0.58, 0.71, 1.96, 0.54, col);
      part(0, -0.12, 1, 0.76, 0.72, 0.75, '#122640');
      part(0, 0.04, 1.63, 0.56, 0.52, 0.56, col);
      part(0, -1.01, 0.76, 0.49, 0.09, 0.19, '#ff514a');
      return;
    }
    for (const u of [-1, 1])
      for (const v of [-1, 1]) part(0.89 * u, v * len * 0.32, 0, 0.33, 0.88, 0.72, '#151e2c');
    part(0, 0, 0.33, 2.12, len, 0.77, col, col, col);
    part(0, -0.13, 1, 1.93, len * 0.66, 0.72, '#183451', '#21415b', col);
    if (kind === 4) {
      part(0, -0.85, 1, 2.29, 4.75, 2.24, '#c3ced8', '#9eafc3', '#eff7fa');
      part(0, -0.85, 2, 2.33, 4.78, 0.32, '#ef6555');
    }
    part(0, (rear ? -1 : 1) * len * 0.5, 0.39, 2.1, 0.06, 0.18, '#263546');
    for (let u of [-1, 1])
      part(
        0.72 * u,
        (rear ? -1 : 1) * len * 0.51,
        0.78,
        0.48,
        0.11,
        0.22,
        rear ? (c.brake ? '#ffb391' : '#fb3137') : '#fffacf',
      );
    part(0, (rear ? -1 : 1) * len * 0.51, 0.62, 0.56, 0.11, 0.2, '#fdf3cf');
  }
  function paint(canvas, p, high) {
    buildCity();
    ctx = canvas.getContext('2d');
    W = canvas.width;
    H = canvas.height;
    clock = p.time;
    car = p;
    night = p.night;
    f = Math.min(H * 0.98, W * 0.91);
    horizon = H * (high ? 0.27 : 0.38);
    co = Math.cos(p.look);
    si = Math.sin(p.look);
    const back = high ? 15.4 : 10.95;
    eye = high ? 7.85 : 4.48;
    x0 = p.x - si * back;
    z0 = p.z - co * back;
    sky();
    roads();
    if(p.drag19) {
      for (let i=0;i<=420;i+=5) {
        if (i<p.travel-15||i>p.travel+220) continue;
        const z=-1150+i;
        flat(7,z,11,5.04,night?'#162337':'#364357');
        for(const x of [1.55,12.45]) flat(x,z,.19,5.04,Race19.zone(i)?'#cfff54':i%10?'#f36743':'#f6fafc');
        flat(7,z,.11,2.6,'#e0edf5');
      }
      for(const i of [0,100,200,300,402]) {
        if(i<p.travel-6||i>p.travel+200) continue;
        flat(7,i-1150,11,.25,'#ffffff');
        if(i>0) text3(2.1,1.05,i-1150,i+' M','#d7ff6c',.55);
      }
      if(p.travel>210) {
        for(let i=0;i<22;i++) for(let j=0;j<3;j++)
          flat(1.75+i*.5,-748+j*.5,.51,.51,(i+j)%2?'#112033':'#ffffff');
        text3(7,4.3,-748,'REVORA   /   402 M','#d7ff6c',.87);
      }
    }
    const visible = [];
    function gather(o, kind) {
      const X = o.x - x0,
        Z = o.z - z0,
        d = X * si + Z * co,
        l = X * co - Z * si;
      const r = kind === 'tower' ? 25 : kind === 'sign' ? 17 : 4;
      if (d < 1 || d > 430 || Math.abs(l) > (d * W) / (2 * f) + r * 1.55) return;
      if (d < back - 1.6 && Math.abs(l) < (kind === 'tower' ? 22 : 4.1)) return;
      visible.push({ o, d, kind, dist: Math.hypot(X, Z) });
    }
    for (const o of things) gather(o, o.type);
    for (const o of p.cars) gather(o, 'auto');
    if (p.timed && !p.finish) {
      const [x, z] = route[p.stage];
      gather({ x, z }, 'gate');
    }
    visible.sort((a, b) => b.dist - a.dist);
    for (const { o, d, kind } of visible) {
      if (d > 245) ctx.globalAlpha = clamp((430 - d) / 185, 0.06, 1);
      if (kind === 'auto') auto(o);
      else if (kind === 'tower') tower(o, d);
      else if (kind === 'tree') tree(o, d);
      else if (kind === 'gate') {
        flat(o.x, o.z, 32, 32, '#32efd854');
        block(o.x, o.z, 0, 3, 32, 3, '#43ffca88');
        text3(o.x, 7, o.z, '◆  ' + (p.stage + 1), 'white', 3.2);
      } else lamp(o);
      ctx.globalAlpha = 1;
    }
    if (night) {
      const beam = ctx.createRadialGradient(W * 0.5, H * 0.55, 0, W * 0.5, H * 0.54, W * 0.31);
      beam.addColorStop(0, '#ffedbe47');
      beam.addColorStop(1, '#ffffcc00');
      ctx.fillStyle = beam;
      ctx.fillRect(0, horizon, W, H);
    }
    const mist = ctx.createLinearGradient(0, horizon - H * 0.13, 0, horizon + H * 0.15);
    mist.addColorStop(0, '#ffedd000');
    mist.addColorStop(0.5, night ? '#8d7cca30' : '#fff5de45');
    mist.addColorStop(1, '#ffffff00');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, W, H);
    return { x: W / 2, y: horizon + (eye * f) / back, scale: f / back, angle: Math.atan(eye / back) };
  }
  return { paint };
})();
