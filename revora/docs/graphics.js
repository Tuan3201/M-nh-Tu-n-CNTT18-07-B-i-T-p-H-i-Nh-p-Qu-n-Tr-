// Chọn độ phân giải theo tải máy. Chuyển mức có độ trễ để màn hình không nhấp nháy.
let qualityMode = 'auto',
  qualityLevel = rd ? 1 : 0,
  currentFPS = 0;
const graphicsKey = 'revora.graphics.v1';
try {
  const savedMode = localStorage.getItem(graphicsKey);
  if (['high', 'lite', 'medium', 'ultra', 'cinema'].includes(savedMode)) qualityMode = savedMode;
} catch {}
function detailLevel() {
  return qualityMode === 'lite'
    ? 0
    : qualityMode === 'high' || ['ultra', 'cinema'].includes(qualityMode)
      ? 2
      : qualityMode === 'medium'
        ? 1
        : qualityLevel;
}
function resolutionRatio() {
  const i = detailLevel();
  const area = Math.max(1, w * hh);
  if (rd && ['ultra', 'cinema'].includes(qualityMode)) return Math.min(2, Math.sqrt(6500000 / area));
  return rd
    ? Math.min(devicePixelRatio, [0.9, 1.15, 1.6][i], Math.sqrt([1500000, 2400000, 4200000][i] / area))
    : Math.min([0.88, 1, 1.32][i], Math.sqrt([740000, 1320000, 2050000][i] / area));
}
function graphicsInfo() {
  return (
    (rd ? 'WebGL' : 'CPU') +
    ' · ' +
    (currentFPS ? currentFPS + ' FPS' : 'Đang đo') +
    ' · ' +
    ['Nhẹ', 'Cân bằng', 'Chi tiết'][detailLevel()] +
    ' · ' +
    (storageOK ? 'Lưu trên trình duyệt' : 'Phiên tạm thời')
  );
}
function changeQuality(value) {
  if (!['lite', 'auto', 'high', 'medium', 'ultra', 'cinema'].includes(value)) return;
  qualityMode = value;
  try {
    localStorage.setItem(graphicsKey, value);
  } catch {}
  layout();
}
let fpsStart = 0,
  frames = 0,
  performanceTrend = 0;
function sampleGraphics(time) {
  if (!fpsStart) {
    fpsStart = time;
    frames = 0;
    return;
  }
  const elapsed = time - fpsStart;
  frames++;
  if (elapsed < 1500) return;
  currentFPS = Math.round((frames * 1000) / elapsed);
  fpsStart = time;
  frames = 0;
  if (qualityMode === 'auto' && !S.paused) {
    const slow = currentFPS < (rd ? 30 : 16),
      fast = currentFPS > (rd ? 51 : 26);
    performanceTrend = slow
      ? Math.min(0, performanceTrend) - 1
      : fast
        ? Math.max(0, performanceTrend) + 1
        : 0;
    if (performanceTrend <= -2 || performanceTrend >= 6) {
      const nextLevel = Math.max(0, Math.min(rd ? 2 : 1, qualityLevel + Math.sign(performanceTrend)));
      if (nextLevel !== qualityLevel) {
        qualityLevel = nextLevel;
        layout();
      }
      performanceTrend = 0;
    }
  }
  const out = document.getElementById('graphicsInfo');
  if (out) out.textContent = graphicsInfo();
}
// Mô hình nhìn xa dùng ít tam giác, cùng quỹ đạo và nhịp bước với mô hình chi tiết.
function makeDistantStaff(a) {
  const { o, id, role, tech, look } = a;
  const g = group(o),
    core = group(g),
    limbs = [];
  const sphere = geos.smallHead ?? (geos.smallHead = new T.SphereGeometry(1, 7, 5));
  const { coat, color, skin, hair } = look;
  mesh(core, sphere, coat, 0, 0.33, 0, 0.37, 0.46, 0.24);
  box(core, 0, 0.55, 0, 0.7, 0.17, 0.39, tech ? color : coat);
  box(core, 0, 0.41, 0.232, 0.12, 0.34, 0.035, tech ? white : role === 0 ? color : white);
  mesh(core, sphere, skin, 0, 0.951, 0, 0.348, 0.37, 0.341);
  mesh(core, sphere, tech ? color : hair, 0, 1.16, -0.043, 0.39, 0.246, 0.382);
  if (tech) box(core, 0, 1.176, 0.265, 0.62, 0.064, 0.39, coat);
  else box(core, 0, 0.966, -0.21, 0.58, 0.43, 0.22, hair);
  for (const side of [-1, 1]) box(core, side * 0.13, 0.94, 0.319, 0.06, 0.089, 0.04, ink);
  merge(core);
  for (const side of [-1, 1]) {
    const leg = group(g, side * 0.15, 0, 0),
      arm = group(g, side * 0.355, 0.55, 0);
    box(leg, 0, -0.36, 0, 0.235, 0.725, 0.238, 0x263957);
    box(leg, 0, -0.743, 0.079, 0.246, 0.167, 0.384, black);
    box(arm, 0, -0.222, 0, 0.226, 0.52, 0.23, coat);
    box(arm, 0, -0.561, 0.056, 0.188, 0.226, 0.219, tech ? ink : skin);
    merge(leg);
    merge(arm);
    limbs.push({ leg, arm, side });
  }
  return { g, core, limbs };
}
function updateStaffDetail() {
  const threshold = [rd ? 23 : 29, 16, 9][detailLevel()];
  for (const [i, a] of team.entries()) {
    if (typeof project === 'function' && scale > 12) {
      const pos = a.o.position,
        [sx, sy] = project(pos.x, 1.4, pos.z),
        margin = 3.6 * scale;
      if (sx < -margin || sy < -margin || sx > w + margin || sy > hh + margin) {
        a.o.visible = false;
        continue;
      }
    }
    const simple = scale < threshold && watching !== i && !a.special?.root.visible;
    a.hips.visible = !simple;
    if (!simple) {
      if (a.far) a.far.g.visible = false;
      continue;
    }
    const far = a.far ?? (a.far = makeDistantStaff(a));
    far.g.visible = true;
    far.g.position.y = a.hips.position.y;
    far.core.rotation.copy(a.body.rotation);
    const swing = 0.55 * Math.sin(a.phase) * a.walk;
    for (const { leg, arm, side } of far.limbs) {
      leg.rotation.x = side * swing;
      arm.rotation.x = -side * swing - 0.84 * a.work - 0.08;
      arm.rotation.z = side * 0.1 + (side > 0 ? a.gesture * 1.8 : 0);
    }
  }
}
