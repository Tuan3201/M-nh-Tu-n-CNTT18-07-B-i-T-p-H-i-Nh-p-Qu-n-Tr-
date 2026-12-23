// Tổng hợp tín hiệu cho trò chơi. Mỗi dòng mô tả một chất âm, không phải số đo máy thật.
// Pha các xung theo chu kỳ 720°, tua nghỉ, ngưỡng đổi số, cộng hưởng, độ sắc, tiếng hút gió.
const Motor181 = (() => {
  const single = [0],
    twin = [0, 180],
    offset = [0, 270],
    quad = [0, 180, 360, 540],
    cross = [0, 270, 450, 540],
    v4 = [0, 90, 290, 380];
  const profiles = [
    ['R3 · Hai máy giòn', twin, 1420, 12800, 2.72, 0.59, 0.3],
    ['CBR · Hai máy ấm', twin, 1240, 9000, 2.14, 0.39, 0.22],
    ['Ninja · Hai máy sáng', twin, 1450, 13200, 3.26, 0.71, 0.39],
    ['Vision · Ga nhẹ', single, 1650, 8400, 2.85, 0.23, 0.17],
    ['Exciter · Nhịp gọn', single, 1510, 10700, 3.27, 0.74, 0.24],
    ['Winner · Bass khô', single, 1460, 10900, 2.28, 0.54, 0.32],
    ['Raider · Nhịp sắc', single, 1590, 12400, 3.87, 0.84, 0.43],
    ['Z400 · Hai máy gằn', twin, 1360, 11900, 2.54, 0.61, 0.49],
    ['SH · Ga trầm', single, 1550, 8900, 2.06, 0.36, 0.19],
    ['NVX · Ga thể thao', single, 1690, 9400, 2.69, 0.51, 0.37],
    ['Air Blade · Ga êm', single, 1600, 9000, 3.21, 0.3, 0.25],
    ['Classic · Nhịp thưa', single, 1120, 7800, 1.87, 0.42, 0.12],
    ['Trail · Nhịp lệch', offset, 1350, 9600, 2.3, 0.68, 0.27],
    ['Heritage · V trầm', [0, 315], 970, 7200, 1.67, 0.43, 0.16],
    ['R15 · Một máy sáng', single, 1580, 11600, 3.49, 0.66, 0.43],
    ['ZX-25R · Bốn máy cao', quad, 1820, 17800, 4.95, 0.89, 0.71],
    ['CBR250RR · Hai máy rít', twin, 1630, 14100, 3.64, 0.77, 0.58],
    ['MT-03 · Hai máy dày', twin, 1390, 12400, 2.43, 0.63, 0.49],
    ['Duke · Một máy lực', single, 1490, 10400, 1.96, 0.78, 0.39],
    ['S 1000 RR · Bốn máy kim loại', quad, 1220, 14600, 4.19, 0.76, 0.58],
    ['Rebel · Hai máy thấp', twin, 1160, 8600, 1.79, 0.32, 0.12],
    ['Rally · Nhịp đôi địa hình', offset, 1440, 10200, 2.66, 0.82, 0.42],
    ['Volt · Điện turbine', [], 0, 15000, 6.12, 0.2, 0.64],
    ['Café · Ống xả ngắn', single, 1250, 9400, 2.47, 0.73, 0.32],
    ['R1M · Crossplane dồn nhịp', cross, 1240, 14200, 2.19, 0.75, 0.56],
    ['ZX-10RR · Bốn máy rít', quad, 1360, 15100, 5.28, 0.92, 0.77],
    ['Fireblade · Bốn máy cao vút', quad, 1410, 15600, 4.84, 0.83, 0.68],
    ['GSX-R · Bốn máy dày', quad, 1180, 13800, 3.33, 0.61, 0.51],
    ['V4 R · Nhịp kép trầm', v4, 1450, 16600, 2.81, 0.85, 0.53],
    ['H2R · Hú siêu nạp', quad, 1330, 14700, 3.95, 0.88, 1],
    ['Apex · Ba máy lệch pha', [0, 240, 465], 1320, 15200, 3.14, 0.73, 0.88],
  ].map(([label, phases, idle, limit, tone, edge, intake], id) => ({
    id,
    label,
    phases,
    idle,
    limit,
    tone,
    edge,
    intake,
    cvt: [3, 8, 9, 10].includes(id),
    electric: id === 22,
    litre: id === 19 || id >= 24,
  }));
  const clamp = (x) => Math.min(1, Math.max(0, x)),
    TAU = Math.PI * 2;
  // 8 chu kỳ ở 3000 vòng/phút. Chồng đuôi xung sang đầu để lặp kín, không có tiếng tách.
  function pipeData(value) {
    if (!value) return null;
    if (typeof Core17 !== 'undefined') return Core17.exhaust(value);
    if (typeof require === 'function') return require('./core17.js').exhaust(value);
    return null;
  }
  function bake(id, pipe = false) {
    const p = profiles[id],
      size = 1920,
      N = 8 * size,
      pcm = new Float32Array(N);
    let seed = (id + 1) * 83119;
    const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
    if (p.electric) {
      for (let i = 0; i < N; i++) {
        const a = (TAU * i) / size;
        pcm[i] =
          0.54 * Math.sin(5 * a) +
          0.24 * Math.sin(10 * a) +
          0.13 * Math.sin(16 * a + 0.47 * Math.sin(2 * a)) +
          0.09 * Math.sin(21 * a);
      }
    } else {
      const can = pipeData(pipe), tone = p.tone * (can?.tone ?? 1),
        edge = p.edge * (can?.edge ?? 1);
      for (let cycle = 0; cycle < 8; cycle++)
        p.phases.forEach((phase, k) => {
          const time = cycle * size + Math.round((phase * size) / 720 + noise() * 4);
          const amp = 1 + noise() * 0.051 + 0.081 * Math.sin(2 * k + id);
          for (let j = 0; j < size; j++) {
            const x = j / size,
              a = x * TAU,
              env = (1 - Math.exp(-260 * x)) * Math.exp(-x * (6.9 + 3.1 * edge));
            const chamber = Math.sin(a * tone + 0.79 * Math.sin(4 * a) * Math.exp(-12 * x));
            const tail = 0.57 * Math.sin(a * (tone * 1.77)) + 0.24 * Math.sin(a * (tone * 3.1));
            const snap =
              Math.exp(-x * 19) * (0.63 * Math.sin(a * 12.7) + 0.33 * Math.sin(a * 22.5) + noise() * 0.27);
            pcm[(time + j + N) % N] += amp * env * ((pipe ? 1.36 : 1) * chamber + edge * (tail + snap));
          }
        });
      for (let i = 0; i < N; i++) {
        const a = (TAU * i) / size;
        pcm[i] +=
          0.1 * Math.sin(2 * a) +
          (0.055 + 0.04 * p.edge) * Math.sin(a * (p.phases.length || 1)) +
          0.04 * Math.sin(6 * a + 0.4 * Math.sin(2 * a));
        if (id === 29) pcm[i] += 0.147 * Math.sin(15 * a + 0.25 * Math.sin(2 * a)) + 0.045 * Math.sin(30 * a);
        if (id === 30) pcm[i] += 0.085 * Math.sin(9 * a);
      }
    }
    let mean = 0,
      peak = 0;
    for (const v of pcm) mean += v / N;
    for (let i = 0; i < N; i++) {
      pcm[i] = Math.tanh((pcm[i] - mean) * (pipe ? 1.9 : 1.37));
      peak = Math.max(peak, Math.abs(pcm[i]));
    }
    for (let i = 0; i < N; i++) pcm[i] *= 0.89 / peak;
    return pcm;
  }
  function rev(id, frac, gas, gear = 1) {
    const p = profiles[id],
      f = clamp(frac);
    if (p.electric) return { rpm: p.limit * f, gear: 1, display: 'D' };
    if (p.cvt)
      return {
        rpm: p.idle + (p.limit - p.idle) * clamp((gas ? 0.36 : 0) + Math.sqrt(f) * (gas ? 0.64 : 0.75)),
        gear: 1,
        display: 'A',
      };
    const stops = [0.32, 0.48, 0.63, 0.765, 0.893, 1];
    while (gear < 6 && f > stops[gear - 1]) gear++;
    while (gear > 1 && f < stops[gear - 2] - 0.035) gear--;
    return {
      rpm: Math.max(p.idle + (gas ? 850 : 0), Math.min(p.limit, (p.limit * f) / stops[gear - 1])),
      gear,
      display: gear,
    };
  }
  const buffers = new Map();
  let ctx,
    master,
    channel,
    vol = 0.54,
    previewTimer;
  try {
    let v = localStorage.getItem('rv181Volume');
    if (v != null && Number.isFinite(+v)) vol = clamp(+v);
  } catch {}
  function setVolume(n) {
    vol = clamp(n);
    if (ctx) master.gain.setTargetAtTime(vol, ctx.currentTime, 0.022);
    try {
      localStorage.setItem('rv181Volume', String(vol));
    } catch {}
  }
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = vol;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.ratio.value = 4;
      master.connect(limiter);
      limiter.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  function stop(owner) {
    if (owner === 'sample' || !owner) {
      clearInterval(previewTimer);
      previewTimer = null;
    }
    if (!channel || (owner && channel.owner !== owner)) return;
    const { bus, sources } = channel;
    const t = ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(0, t, 0.014);
    for (const s of sources) s.stop(t + 0.1);
    sources[0].onended = () => bus.disconnect();
    channel = null;
  }
  function begin(owner, id, pipe = false) {
    if (!unlock()) return false;
    const can = profiles[id].electric ? null : pipeData(pipe);
    pipe = can?.id || false;
    if (channel?.id === id && channel.owner === owner && channel.pipe === pipe) return true;
    stop();
    const p = profiles[id],
      bus = ctx.createGain(),
      sources = [];
    bus.gain.value = 0;
    bus.connect(master);
    const loop = (array) => {
      const source = ctx.createBufferSource(),
        buf = ctx.createBuffer(1, array.length, 48000);
      buf.getChannelData(0).set(array);
      source.buffer = buf;
      source.loop = true;
      sources.push(source);
      return source;
    };
    const key = id + '-' + pipe;
    if (!buffers.has(key)) buffers.set(key, bake(id, pipe));
    const engine = loop(buffers.get(key)),
      filter = ctx.createBiquadFilter(),
      bass = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.65;
    bass.type = 'peaking';
    bass.frequency.value = 100 + p.tone * 17;
    bass.gain.value = can?.bass ?? 3.4;
    bass.Q.value = 0.88;
    engine.connect(filter);
    filter.connect(bass);
    bass.connect(bus);
    const air = loop(Float32Array.from({ length: 24000 }, () => Math.random() * 2 - 1)),
      airFilter = ctx.createBiquadFilter(),
      wind = ctx.createGain();
    wind.gain.value = 0;
    airFilter.type = 'bandpass';
    airFilter.Q.value = 0.63;
    air.connect(airFilter);
    airFilter.connect(wind);
    wind.connect(bus);
    const intake = ctx.createOscillator(),
      whine = ctx.createGain();
    intake.type = 'sine';
    whine.gain.value = 0;
    intake.connect(whine);
    whine.connect(bus);
    sources.push(intake);
    for (const s of sources) s.start();
    channel = {
      owner,
      id,
      pipe,
      p,
      bus,
      sources,
      engine,
      filter,
      wind,
      airFilter,
      intake,
      whine,
      gear: 0,
      load: 0,
      cut: 0,
    };
    return true;
  }
  function update(owner, rpm, load, frac = 0, gear = 1) {
    const c = channel;
    if (!c || c.owner !== owner) return;
    const t = ctx.currentTime,
      p = c.p,
      r = clamp(rpm / p.limit),
      f = clamp(frac),
      n = clamp(load);
    if (c.gear && gear > c.gear) c.cut = t + 0.07;
    if (c.load > 0.65 && n < 0.25 && f > 0.25 && p.id === 29) {
      c.whine.gain.setValueAtTime(0.18, t);
      c.intake.frequency.setValueAtTime(3100, t);
    }
    const cut = t < c.cut;
    c.gear = gear;
    c.load = n;
    c.engine.playbackRate.setTargetAtTime(Math.max(0.01, rpm / 3000), t, cut ? 0.019 : 0.043);
    c.filter.frequency.setTargetAtTime(
      (p.electric ? 1400 : 470) + r * (2300 + 2800 * p.edge) + n * 1250 + (c.pipe ? 540 : 0),
      t,
      0.044,
    );
    c.airFilter.frequency.setTargetAtTime(380 + f * 1120, t, 0.091);
    c.wind.gain.setTargetAtTime(0.17 * f * f + 0.094 * p.intake * n, t, 0.072);
    c.intake.frequency.setTargetAtTime(75 + r * (p.id === 29 ? 3300 : 920 + 580 * p.intake), t, 0.047);
    c.whine.gain.setTargetAtTime((p.id === 29 ? 0.17 : 0.054) * r * p.intake * (0.33 + n), t, 0.048);
    const volume = (p.electric ? Math.min(1, f * 32 + n * 0.4) : 1) * (0.16 + 0.18 * n + 0.08 * r);
    c.bus.gain.setTargetAtTime(cut ? 0.073 : volume, t, 0.016);
  }
  function sample(id, pipe, done) {
    stop();
    if (!begin('sample', id, pipe)) return false;
    const p = profiles[id],
      start = ctx.currentTime;
    function tick() {
      const t = ctx.currentTime - start;
      if (t >= 4.55) {
        stop('sample');
        done?.();
        return;
      }
      const v =
        t < 0.48
          ? 0
          : t < 1.48
            ? (t - 0.48) * 0.72
            : t < 2.08
              ? 0.72 - (t - 1.48) * 0.93
              : t < 3.47
                ? 0.162 + 0.56 * (t - 2.08)
                : 0.94 * Math.exp(-3 * (t - 3.47));
      update(
        'sample',
        p.idle + (p.limit - p.idle) * v,
        t > 0.48 && (t < 1.48 || (t >= 2.08 && t < 3.47)) ? 0.9 : 0.05,
        v * 0.46,
      );
    }
    tick();
    previewTimer = setInterval(tick, 25);
    return true;
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => stop());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
    });
  }
  return {
    profiles,
    bake,
    rev,
    begin,
    update,
    sample,
    stop,
    unlock,
    setVolume,
    get volume() {
      return vol;
    },
    get owner() {
      return channel?.owner;
    },
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Motor181;
