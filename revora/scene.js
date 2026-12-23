// Mặt bằng 3D. Đơn vị cảnh xấp xỉ mét, trục Y hướng lên.
const T = THREE,
  V = T.Vector3,
  cv = $('#world'),
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-30, 30, 20, -20, 0.1, 320);
let rd = null;
try {
  rd = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
} catch {}
let ctx = rd ? null : cv.getContext('2d'),
  w = 0,
  hh = 0,
  view = 'campus',
  focusZone = -1,
  zoom = 1,
  yaw = 0.205,
  tilt = 0.66,
  aim = new V(0, 1, 0),
  target = new V(0, 1, 0),
  scale = 1,
  panX = 0,
  panY = 0,
  cx = 0,
  cy = 0,
  goalYaw = yaw,
  goalTilt = tilt,
  night = null;
const hemi = new T.HemisphereLight(0xf1f7ff, 0x98b3d1, 1.1),
  sun = new T.DirectionalLight(0xfff1d8, 0.94),
  rim = new T.DirectionalLight(0x93d8ff, 0.36);
sun.position.set(15, 49, 25);
rim.position.set(-18, 17, -20);
scene.add(hemi, sun, rim);
if (rd) {
  rd.shadowMap.enabled = true;
  rd.shadowMap.type = T.PCFSoftShadowMap;
  rd.shadowMap.autoUpdate = false;
  rd.shadowMap.needsUpdate = true;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -51, right: 62, top: 49, bottom: -63, near: 0.2, far: 115 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.025;
}
const batch = new T.Group(),
  obj = [],
  mats = {},
  geos = {},
  bots = [],
  team = [],
  vehicles = new Map(),
  marks = [],
  position = [],
  objects = [],
  hitAreas = [],
  labels = [],
  glows = [];
scene.add(batch);
const ink = 0x192c45,
  iron = 0x51657c,
  blue = 0x1569d0,
  white = 0xeef3f6,
  black = 0x101c2f,
  teal = 0x00cabb,
  wood = 0xc78b56,
  red = 0xf14326,
  gold = 0xffb725;
const arrangement = arrangement21;
arrangement.forEach((id, i) => (position[id] = { x: ((i % 4) - 1.5) * 15, z: (Math.floor(i / 4) - 1) * 13.5 }));
function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
function tex(fn, W = 512, H = 512) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  fn(c.getContext('2d'), W, H);
  const t = new T.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
function mat(c) {
  if (c?.isMaterial) return c;
  return mats[c] ?? (mats[c] = new T.MeshLambertMaterial({ color: c }));
}
function mesh(g, geo, c, x, y, z, sx, sy, sz) {
  const b = new T.Mesh(geo, mat(c));
  b.position.set(x, y, z);
  b.scale.set(sx, sy, sz);
  b.castShadow = !b.material.transparent;
  b.receiveShadow = true;
  g.add(b);
  return b;
}
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 12, 9),
  cylinder = new T.CylinderGeometry(1, 1, 1, 16),
  plane = new T.PlaneGeometry();
function box(g, x, y, z, a, b, c, col) {
  return mesh(g, cube, col, x, y, z, a, b, c);
}
function orb(g, x, y, z, a, b, c, col) {
  return mesh(g, ball, col, x, y, z, a, b, c);
}
function cyl(g, x, y, z, a, b, col, axis = 'y') {
  let o = mesh(g, cylinder, col, x, y, z, a, b, a);
  if (axis === 'x') o.rotation.z = 1.571;
  if (axis === 'z') o.rotation.x = 1.571;
  return o;
}
function line(g, a, b, r, c) {
  let A = new V(...a),
    B = new V(...b),
    m = A.clone().lerp(B, 0.5),
    o = cyl(g, m.x, m.y, m.z, r, A.distanceTo(B), c);
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), B.sub(A).normalize());
  return o;
}
function light(c) {
  return mats['l' + c] ?? (mats['l' + c] = new T.MeshBasicMaterial({ color: c }));
}
const glass = new T.MeshPhongMaterial({
  color: 0x91d8f7,
  transparent: true,
  opacity: 0.27,
  depthWrite: false,
  shininess: 80,
});
const shade = new T.MeshBasicMaterial({
  transparent: true,
  depthWrite: false,
  map: tex(
    (c) => {
      let a = c.createRadialGradient(128, 128, 0, 128, 128, 128);
      a.addColorStop(0, '#000a19b0');
      a.addColorStop(0.65, '#000a194d');
      a.addColorStop(1, '#000a1900');
      c.fillStyle = a;
      c.fillRect(0, 0, 256, 256);
    },
    256,
    256,
  ),
});
function shadow(g, x, z, w, d, y = 0.047) {
  let o = mesh(g, plane, shade, x, y, z, w, d, 1);
  o.rotation.x = -Math.PI / 2;
  o.castShadow = false;
  return o;
}
function object(g, x, y, z, type, id, title) {
  let o = group(g, x, y, z);
  o.userData.meta = { type, id, title };
  return o;
}
function board(g, x, y, z, w, h, title, sub = '', color = '#103255', floor = false) {
  let key = title + sub + color;
  let m =
    mats[key] ??
    (mats[key] = new T.MeshBasicMaterial({
      map: tex(
        (c, W, H) => {
          c.fillStyle = color;
          c.fillRect(0, 0, W, H);
          c.fillStyle = '#00def1';
          c.fillRect(0, 0, W * 0.02, H);
          c.fillStyle = 'white';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.font = '900 ' + Math.min(80, 800 / title.length) + 'px Arial';
          c.fillText(title, 262, sub ? 52 : 70, 476);
          if (sub) {
            c.fillStyle = '#8adcff';
            c.font = 'bold 27px Arial';
            c.fillText(sub, 262, 105, 472);
          }
        },
        512,
        136,
      ),
    }));
  let o = mesh(g, plane, m, x, y, z, w, h, 1);
  if (floor) o.rotation.x = -Math.PI / 2;
  o.castShadow = false;
  return o;
}
// Gộp lưới tĩnh, giữ bảng tra tam giác để chọn đúng đồ vật.
function merge(root, staticMesh = false) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    let m = o.material,
      use = m.type === 'MeshLambertMaterial' && !m.map,
      key = use ? 'solid' : m;
    // Tách vật thể tĩnh theo ô để loại những cụm ngoài khung nhìn trước khi vẽ.
    if (staticMesh && use) {
      const pos = o.matrixWorld.elements;
      key = Math.floor(pos[12] / 14) + ',' + Math.floor(pos[14] / 14);
    }
    if (!sets.has(key)) sets.set(key, { p: [], n: [], c: [], uv: [], ranges: [] });
    let out = sets.get(key),
      geo = o.geometry,
      attrs = geo.attributes,
      ind = geo.index,
      M = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld),
      N = new T.Matrix3().getNormalMatrix(M),
      v = new V();
    for (let i = 0; i < (ind ? ind.count : attrs.position.count); i++) {
      let k = ind ? ind.getX(i) : i;
      v.fromBufferAttribute(attrs.position, k).applyMatrix4(M);
      out.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(attrs.normal, k).applyMatrix3(N).normalize();
      out.n.push(v.x, v.y, v.z);
      if (use) out.c.push(m.color.r, m.color.g, m.color.b);
      else out.uv.push(attrs.uv.getX(k), attrs.uv.getY(k));
    }
    let a = o;
    while (a !== root && !a.userData.meta) a = a.parent;
    out.ranges.push([out.p.length / 9, a.userData.meta]);
  });
  root.clear();
  for (let [key, b] of sets) {
    if (typeof key === 'string') key = 'solid';
    let g = new T.BufferGeometry();
    for (let [k, arr, size] of [
      ['position', b.p, 3],
      ['normal', b.n, 3],
      ['uv', b.uv, 2],
      ['color', b.c, 3],
    ])
      if (arr.length) g.setAttribute(k, new T.Float32BufferAttribute(arr, size));
    let m =
      key === 'solid' ? (mats.solid ?? (mats.solid = new T.MeshLambertMaterial({ vertexColors: true }))) : key;
    let o = new T.Mesh(g, m);
    o.castShadow = staticMesh && key === 'solid';
    o.receiveShadow = key === 'solid' || m.isMeshLambertMaterial;
    if (staticMesh) {
      o.userData.ranges = b.ranges;
      objects.push(o);
    }
    root.add(o);
  }
}
function tiling(col, line, nx, nz, finish = null) {
  let k = col + line + nx + nz + (finish?.paint || '');
  return (
    mats[k] ??
    (mats[k] = new T.MeshLambertMaterial({
      map: tex(
        (c, W, H) => {
          c.fillStyle = col;
          c.fillRect(0, 0, W, H);
          c.strokeStyle = line;
          c.lineWidth = 2;
          for (let i = 0; i <= nx; i++) {
            c.beginPath();
            c.moveTo((W * i) / nx, 0);
            c.lineTo((W * i) / nx, H);
            c.stroke();
          }
          for (let i = 0; i <= nz; i++) {
            c.beginPath();
            c.moveTo(0, (H * i) / nz);
            c.lineTo(W, (H * i) / nz);
            c.stroke();
          }
          if (finish) {
            const band = H * 0.094;
            c.fillStyle = finish.deep;
            c.fillRect(0, 0, W, band);
            c.fillStyle = finish.paint;
            c.fillRect(0, 0, W, band * 0.78);
            c.strokeStyle = finish.paint;
            c.lineWidth = 9;
            c.strokeRect(5, 6, W - 10, H - 12);
            for (let side of [0, 1]) {
              c.save();
              if (side) {
                c.translate(W, 0);
                c.scale(-1, 1);
              }
              c.beginPath();
              c.moveTo(0, H);
              c.lineTo(W * 0.32, H);
              c.lineTo(W * 0.26, H - band);
              c.lineTo(0, H - band);
              c.fill();
              c.strokeStyle = '#ffffffcc';
              c.lineWidth = 4;
              for (let i = 0; i < 3; i++) {
                let x = W * (0.17 + i * 0.022);
                c.beginPath();
                c.moveTo(x, H - band * 0.85);
                c.lineTo(x + band * 0.53, H - band * 0.15);
                c.stroke();
              }
              c.restore();
            }
          }
        },
        finish ? 512 : 1024,
        finish ? 384 : 1024,
      ),
    }))
  );
}
function floor(g, x, z, w, d, y, m) {
  let o = mesh(g, plane, m, x, y, z, w, d, 1);
  o.rotation.x = -Math.PI / 2;
  o.castShadow = false;
  return o;
}
function plant(g, x, z) {
  shadow(g, x, z, 1.25, 1);
  cyl(g, x, 0.34, z, 0.34, 0.66, white);
  cyl(g, x, 0.67, z, 0.31, 0.04, ink);
  for (let i = 0; i < 7; i++) {
    let a = i * 2.4;
    let b = orb(
      g,
      x + Math.sin(a) * 0.2,
      1.12 + (i % 3) * 0.12,
      z + Math.cos(a) * 0.2,
      0.185,
      0.56,
      0.15,
      [0x1cbc72, 0x85c934, 0x088463][i % 3],
    );
    b.rotation.z = Math.sin(a) * 0.55;
    b.rotation.x = -Math.cos(a) * 0.55;
  }
}
function chair(g, x, z, c = blue, rot = 0) {
  let o = group(g, x, 0, z);
  o.rotation.y = rot;
  shadow(o, 0, 0, 1.45, 1.3);
  cyl(o, 0, 0.16, 0, 0.36, 0.08, iron);
  cyl(o, 0, 0.38, 0, 0.07, 0.4, ink);
  box(o, 0, 0.6, 0, 0.77, 0.15, 0.71, c);
  box(o, 0, 1.04, -0.33, 0.76, 0.86, 0.16, c).rotation.x = -0.12;
}
function pc(g, x, z) {
  box(g, x, 1.28, z, 0.1, 0.53, 0.11, ink);
  box(g, x, 1.55, z, 1.18, 0.72, 0.11, ink);
  box(g, x, 1.55, z + 0.065, 1.06, 0.61, 0.02, light(0x4187bd));
  for (let i = 0; i < 4; i++)
    box(g, x - 0.34 + i * 0.2, 1.43 + i * 0.04, z + 0.081, 0.12, 0.19 + i * 0.09, 0.01, light(0x85efff));
  box(g, x, 1.09, z + 0.48, 0.9, 0.05, 0.3, ink);
}
function desk(g, x, z, id, wide = 3.3) {
  let o = object(g, x, 0, z, 'object', id, 'Bàn làm việc ' + (x < 0 ? 'A' : 'B'));
  shadow(o, 0, 0, wide * 1.4, 2.4);
  box(o, 0, 1, 0, wide, 0.14, 1.26, wood);
  box(o, 0, 0.881, 0, wide - 0.18, 0.12, 1.18, finishes[id].base);
  for (let s of [-1, 1]) box(o, s * (wide / 2 - 0.21), 0.53, 0, 0.19, 0.94, 1.13, iron);
  pc(o, 0, -0.32);
  chair(o, 0.12, 1.02, finishes[id].base, Math.PI);
  box(o, -1, 1.12, 0, 0.47, 0.095, 0.58, white);
  cyl(o, 1, 1.21, 0.1, 0.115, 0.27, finishes[id].base);
}
function rack(g, x, z, id, tools = false) {
  let o = object(
    g,
    x,
    0,
    z,
    'object',
    id,
    (tools ? 'Kệ dụng cụ ' : 'Kệ phụ tùng ') + (x < 0 ? 'A' : 'B') + (z > 0 ? '2' : '1'),
  );
  shadow(o, 0, 0, 3.8, 1.9);
  for (let s of [-1, 1]) box(o, s * 1.5, 1.27, 0, 0.11, 2.5, 0.94, ink);
  for (let k = 0; k < 4; k++) {
    box(o, 0, 0.24 + k * 0.72, 0, 3.1, 0.1, 1, iron);
    if (k < 3)
      for (let i = 0; i < 4; i++) {
        let col = tools
          ? [finishes[id].base, gold, iron, white][(k + i) % 4]
          : [0xff8e20, 0x28ada0, 0x446eea, 0xd34a65][(k + (x > 0 ? 1 : 0) + (z > -1 ? 2 : 0)) % 4];
        box(o, -1.08 + i * 0.72, 0.55 + k * 0.72, 0, 0.64, 0.51, 0.86, col);
        box(o, -1.08 + i * 0.72, 0.56 + k * 0.72, 0.44, 0.32, 0.13, 0.03, white);
      }
  }
}
function moto(g, x, y, z, col, angle = 0) {
  let o = group(g, x, y, z);
  o.rotation.y = angle;
  shadow(o, 0, 0, 3.8, 1.34, 0.02);
  for (let side of [-1, 1]) {
    let a = side * 1.02;
    let tire = mesh(
      o,
      geos.tyre ?? (geos.tyre = new T.TorusGeometry(0.365, 0.126, 8, 22)),
      black,
      a,
      0.49,
      0,
      1,
      1,
      side < 0 ? 1.51 : 1.2,
    );
    cyl(o, a, 0.49, 0, 0.295, 0.18, iron, 'z');
    cyl(o, a, 0.49, 0, 0.25, 0.19, ink, 'z');
    for (let i = 0; i < 5; i++) box(o, a, 0.49, 0, 0.056, 0.57, 0.205, 0xb8ccda).rotation.z = i * 0.628;
    cyl(o, a, 0.49, 0, 0.135, 0.25, col, 'z');
    for (let s of [-1, 1]) {
      line(
        o,
        [a, 0.49, s * 0.15],
        [side > 0 ? 0.57 : -0.13, side > 0 ? 1.31 : 0.65, s * 0.15],
        0.05,
        side > 0 ? gold : iron,
      );
      line(o, [-0.8, 1.11, s * 0.13], [0, 0.5, s * 0.16], 0.067, col);
    }
  }
  box(o, 0, 0.65, 0, 0.86, 0.58, 0.54, ink);
  cyl(o, -0.08, 0.69, 0, 0.236, 0.66, iron, 'z');
  cyl(o, -0.08, 0.69, 0, 0.16, 0.7, black, 'z');
  orb(o, 0.18, 1.18, 0, 0.52, 0.31, 0.365, col);
  box(o, 0.44, 0.9, 0, 0.38, 0.54, 0.58, col).rotation.z = -0.45;
  box(o, -0.47, 1.15, 0, 0.83, 0.16, 0.54, black).rotation.z = -0.12;
  box(o, -0.94, 1.28, 0, 0.65, 0.19, 0.45, col).rotation.z = -0.3;
  box(o, -1.25, 1.38, 0, 0.09, 0.11, 0.37, light(0xff3828));
  box(o, 0.74, 1.27, 0, 0.42, 0.39, 0.52, col).rotation.z = -0.32;
  box(o, 0.88, 1.57, 0, 0.12, 0.42, 0.45, 0x335069).rotation.z = 0.55;
  box(o, 0.97, 1.29, 0, 0.04, 0.12, 0.39, light(0xbff6ff));
  box(o, 0.52, 1.45, 0, 0.095, 0.08, 1, black);
  cyl(o, -0.69, 0.58, 0.35, 0.108, 0.97, 0xa4b6c7, 'x').rotation.z = 1.38;
  return o;
}
function bay(g, id) {
  let col = finishes[id].base;
  let o = object(
    g,
    -0.4,
    0,
    -0.06,
    'object',
    id,
    id === 10 ? 'Bệ rửa xe' : id === 11 ? 'Bệ kiểm định' : 'Bàn nâng mô tô',
  );
  o.position.x = 0;
  shadow(o, 0, 0, 3.5, 6.6);
  servicePlatform(id, col);
  for (let sd of [-1, 1]) {
    box(g, 1.67 * sd, 0.048, 0, 0.07, 0.013, 5.52, white);
    box(g, 0, 0.048, 2.73 * sd, 3.34, 0.013, 0.07, white);
    for (let b = 0; b < 6; b++)
      box(g, sd * 1.89, 0.055, -1.18 + 0.46 * b, 0.29, 0.015, 0.16, gold).rotation.y = -0.53;
  }
  if (id === 10) {
    for (let s of [-1, 1]) box(g, s * 2.31, 1.69, 1.28, 0.18, 3.31, 0.19, teal);
    box(g, 0, 3.52, 1.28, 4.8, 0.26, 0.23, teal);
    box(g, 0, 3.36, 1.28, 4.57, 0.063, 0.16, light(0x87ffff));
  }
  if (id === 7 || id === 11) {
    let t = object(g, -3.17, 0, 0.2, 'object', id, 'Máy quét điện tử');
    box(t, 0, 0.55, 0, 1, 0.98, 0.9, iron);
    box(t, 0, 1, 0, 1.16, 0.12, 1.1, white);
    pc(t, 0, -0.34);
  }
}
function build() {
  let grid = new T.GridHelper(200, 100, 0x45617e, 0x45617e);
  grid.position.y = -1.18;
  grid.material.transparent = true;
  grid.material.opacity = 0.19;
  blueprintGrid = grid;
  scene.add(grid);
  batch.userData.meta = { type: 'options', id: 0, title: 'Điều khiển gara' };
  box(batch, 0, -0.64, 0, 60, 1, 39.6, 0x0d1e32);
  box(batch, 0, -0.29, 0, 60.03, 0.095, 39.63, light(0x00b6dc));
  box(batch, 0, -0.15, 0, 60, 0.24, 39.6, iron);
  floor(batch, 0, 0, 59.96, 39.58, -0.018, tiling('#47586b', '#3f4f64', 30, 20));
  for (const x of [-15, 0, 15]) {
    box(batch, x, -0.012, 0, 2.9, 0.018, 36.12, 0x395876);
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        box(batch, x + side * 1.22, 0.004, end * 13.5, 0.066, 0.018, 8.8, 0x92acc0);
      }
    for (let a = -17; a <= 17; a += 1.8)
      if (Math.abs(Math.abs(a) - 6.75) > 2.3) box(batch, x, 0.006, a, 0.075, 0.016, 0.78, 0xc4d4df);
  }
  for (const z of [-6.75, 6.75]) {
    box(batch, 0, -0.008, z, 59.97, 0.02, 4.44, 0x243650);
    for (const x of [-22.5, -7.5, 7.5, 22.5]) {
      for (const side of [-1, 1]) {
        box(batch, x, 0.012, z + side * 1.995, 11.93, 0.017, 0.085, z > 0 ? 0xffbd35 : 0x27e1d5);
        box(batch, x, 0.02, z + side * 0.95, 1.13, 0.012, 0.115, white);
        for (const r of [-1, 1])
          box(batch, x - side * 0.36, 0.022, z + side * 0.95 + r * 0.21, 0.67, 0.014, 0.115, white).rotation.y =
            -r * side * 0.73;
      }
      for (let i = -5; i <= 5; i += 2) box(batch, x + i, 0.015, z, 1.07, 0.015, 0.082, 0xd8e6f1);
    }
    for (const x of [-15, 0, 15]) {
      for (let n = -3; n <= 3; n++) box(batch, x, 0.016, z + n * 0.51, 1.69, 0.019, 0.226, 0xd6e7ec);
    }
  }
  for (let s of [-1, 1]) {
    let g = group(batch, s * 28.6, 0, -s * 6.75);
    for (let i of [-1, 1]) {
      box(g, 0, 0.43, 1.62 * i, 0.22, 0.86, 0.22, 0x182535);
      box(g, 0, 0.61, 1.62 * i, 0.23, 0.15, 0.23, light(s > 0 ? 0xfbb949 : 0x27efb0));
    }
  }
  for (let side = 0; side < 2; side++) {
    let wall = group(batch, side ? -29.78 : 0, 0, side ? 0 : -19.48);
    wall.rotation.y = side ? Math.PI / 2 : 0;
    wall.userData.meta = { type: 'night', id: 0, title: 'Đổi ánh sáng ngày / đêm' };
    const L = side ? 39.3 : 59.9;
    if (side) {
      for (const [x, wid] of [
        [-14.45, 10.4],
        [7.58, 24.14],
      ])
        box(wall, x, 1.68, 0, wid, 3.44, 0.34, 0xa7b8c8);
      for (let end of [-9.26, -4.46]) box(wall, end, 1.63, 0.04, 0.26, 3.36, 0.43, ink);
      board(wall, -6.85, 3.3, 0.26, 4.63, 0.79, 'CHECK-IN');
    } else box(wall, 0, 1.68, 0, L, 3.44, 0.34, 0xa7b8c8);
    box(wall, 0, 3.43, 0, L + 0.3, 0.16, 0.44, ink);
    box(wall, 0, 3.22, 0.19, L, 0.084, 0.06, light(0x85efff));
    for (let i = 0; i < (side ? 8 : 12); i++) {
      let x = (i - (side ? 3.5 : 5.5)) * (side ? 4.78 : 4.88);
      if (side && i === 2) continue;
      if (side && i === 3) x = -2.31;
      box(wall, x, 1.96, 0.195, 4.18, 1.88, 0.11, ink);
      for (let k = -1; k <= 1; k++) {
        box(wall, x + 1.34 * k, 1.97, 0.26, 1.24, 1.63, 0.025, 0x497493);
        box(wall, x + 1.34 * k - 0.12, 2.1, 0.288, 0.11, 1.3, 0.015, 0x739eb7).rotation.z = -0.46;
      }
      box(wall, x, 1, 0.3, 4.38, 0.105, 0.28, white);
    }
  }
  board(
    object(batch, 0, 0, 0, 'about', 0, 'Về REVORA MOTO'),
    0,
    2.14,
    -19.08,
    7.7,
    2.05,
    'REVORA MOTO',
    'S E R V I C E   •   3 D',
  );
  board(batch, 0, 0.015, 18.96, 7.5, 1.48, 'REVORA MOTO', '', '#163854', true);
  zones.forEach((z) => {
    const id = z.id,
      { x, z: zz } = position[id],
      g = object(batch, x, 0, zz, 'zone', id, z.name),
      accent = parseInt(z.color.slice(1), 16);
    box(g, 0, -0.015, 0, 12, 0.095, 9, accent);
    floor(g, 0, 0, 11.78, 8.78, 0.036, tiling(finishes[id].tile, finishes[id].edge, 12, 9, finishes[id]));
    for (let s of [-1, 1]) {
      box(g, s * 5.89, 0.63, 0, 0.067, 1.15, 8.75, glass);
      box(g, s * 5.89, 1.24, 0, 0.09, 0.071, 8.8, accent);
      for (let u of [-4.35, -1.45, 1.45, 4.35]) box(g, s * 5.89, 0.65, u, 0.09, 1.21, 0.08, iron);
      box(g, s * 3.88, 0.14, 4.36, 4.03, 0.25, 0.15, accent);
    }
    const entrance = [0, 7, 8, 10].includes(id);
    for (let off of entrance ? [-3.93, 3.93] : [0]) {
      box(g, off, 0.36, -4.34, entrance ? 3.96 : 11.8, 0.69, 0.14, accent);
      box(g, off, 0.72, -4.34, entrance ? 3.96 : 11.8, 0.1, 0.15, accent);
    }
    const ring = group(scene, x, 0.071, zz);
    for (let s of [-1, 1]) {
      box(ring, 0, 0, s * 4.53, 12.12, 0.09, 0.105, light(0x46f2ff));
      box(ring, s * 6.03, 0, 0, 0.11, 0.095, 9.12, light(0x46f2ff));
    }
    marks.push(ring);
    ring.visible = false;
    if (id === 0) {
      let o = object(g, 0, 0, -0.38, 'object', 0, 'Quầy tiếp nhận');
      box(o, 0, 0.64, 0, 5.7, 1.2, 1.4, blue);
      box(o, 0, 1.27, 0, 5.96, 0.16, 1.54, wood);
      board(o, 0, 0.72, 0.71, 3.5, 0.86, 'REVORA MOTO');
      for (let s of [-1, 1]) {
        let d = group(o, s * 1.72, 0.29, 0);
        pc(d, 0, -0.21);
        chair(o, s * 1.7, -1.18);
      }
    } else if (id === 1) {
      let o = object(g, 0, 0, -0.43, 'meeting', 1, 'Bàn họp điều hành');
      shadow(o, 0, 0, 7, 3.7);
      box(o, 0, 0.97, 0, 5.23, 0.18, 1.97, 0x874a34);
      for (let s of [-1, 1]) {
        box(o, s * 1.7, 0.5, 0, 0.19, 0.9, 1.5, ink);
        for (let i = -1; i < 2; i++) {
          chair(o, i * 1.55, 1.41 * s, accent, s === 1 ? Math.PI : 0);
          box(o, i * 1.55, 1.09, 0.58 * s, 0.62, 0.05, 0.43, white);
        }
      }
      board(o, 0, 2.03, -2.53, 4.78, 1.34, 'REVORA', 'M O T O   •   H Q');
    } else if (id === 2) {
      for (let s of [-1, 1]) {
        let o = object(g, s * 2.65, 0, -0.75, 'sale', 2, 'Xe trưng bày');
        cyl(o, 0, 0.15, 0, 1.85, 0.22, accent);
        cyl(o, 0, 0.28, 0, 1.8, 0.04, white);
        moto(o, 0, 0.33, 0, s === 1 ? red : blue, -0.45);
      }
    } else if (id === 9) {
      for (let x of [-2.95, 2.65]) {
        rack(g, x, -3.38, id);
        rack(g, x, -0.12, id);
      }
    } else if ([7, 8, 10, 11].includes(id)) {
      bay(g, id);
      rack(g, -3.85, -3.63, id, true);
      rack(g, 3.39, -3.63, id, true);
      let cart = object(g, 4.29, 0, -0.42, 'object', id, 'Tủ dụng cụ kỹ thuật');
      box(cart, 0, 0.58, 0, 1.29, 1, 1.05, accent);
      for (let i = 0; i < 4; i++) box(cart, 0, 0.35 + i * 0.2, 0.535, 1, 0.055, 0.04, black);
      box(cart, 0, 1.12, 0, 1.39, 0.12, 1.1, ink);
    } else {
      desk(g, -2.7, -1.93, id);
      desk(g, 2.7, -1.93, id);
      if (id === 3 || id === 6) {
        for (let i = 0; i < 3; i++) chair(g, -4.4 + i * 0.94, 1.84, accent);
      }
      if (id === 3) {
        let sofa = object(g, 3.6, 0, 1.64, 'crm', 3, 'Quầy hỗ trợ bảo hành');
        box(sofa, 0, 0.53, 0, 1.9, 0.95, 0.78, accent);
        box(sofa, 0, 1.07, 0, 2, 0.14, 1, wood);
        board(sofa, 0, 0.63, 0.401, 1.6, 0.48, 'CARE DESK');
      }
      if (id === 5 || id === 6 || id === 3) {
        let wall = object(
          g,
          0,
          0,
          -4.06,
          'object',
          id,
          id === 5 ? 'Màn hình tài chính' : id === 6 ? 'Bảng phân ca' : 'Lịch chăm sóc khách hàng',
        );
        box(wall, 0, 1.83, 0, 3.95, 2.05, 0.11, ink);
        board(
          wall,
          0,
          1.92,
          0.07,
          3.8,
          1.16,
          id === 5 ? 'FINANCE' : id === 6 ? 'TEAM REVORA' : 'CUSTOMER CARE',
          id === 5 ? 'R E V O R A   •   P A Y' : id === 6 ? 'P E O P L E   •   H R' : 'S E R V I C E',
          finishes[id].deep,
        );
      }
      if (id === 4) {
        box(g, -0.14, 1.74, -4.06, 5, 2.58, 0.11, ink);
        board(g, -0.14, 1.8, -3.97, 4.78, 1.44, 'REVORA MOTO', 'S T U D I O', finishes[id].deep);
      }
    }
    if (id !== 9) plant(g, 5.18, -3.55);
    if (id < 7) plant(g, -5.13, 3.54);
    const l = document.createElement('button');
    l.className = 'maplabel';
    l.dataset.a = 'zone';
    l.dataset.v = id;
    l.innerHTML = '<b>' + pad(id + 1) + '</b><span>' + z.short + '</span>';
    l.style.setProperty('--t', finishes[id].glow);
    l.style.setProperty('--paint', z.color);
    l.style.setProperty('--deep', finishes[id].deep);
    l.title = z.name;
    $('#labels').append(l);
    labels.push(l);
  });
  industrialPark();
  buildB1();
  const depotPad = object(batch, finalX, 0, laneZ, 'depot', 0, 'B1 · Kho chờ giao và tự lái');
  box(depotPad, 0, 0.025, 0, 4.65, 0.047, 2.73, 0x273850);
  for (const side of [-1, 1]) {
    box(depotPad, 0, 0.057, side * 1.28, 4.6, 0.035, 0.114, teal);
    for (let n = -3; n <= 3; n++)
      box(depotPad, 2.18 * side, 0.06, n * 0.32, 0.21, 0.032, 0.15, n % 2 ? gold : ink);
  }
  board(depotPad, 0, 0.066, 0, 3.38, 0.98, 'B1   /   DRIVE', '', '#123858', true);
  buildCampus();
  buildMill();
  testFacilities();
  merge(batch, true);
  makeGrounds();
}
function actor(type, id, x, z, title, r, h) {
  let o = object(scene, x, 0.06, z, type, id, title);
  let hit = mesh(o, cube, black, 0, h / 2, 0, r * 2, h, r * 2);
  if (type === 'agent') {
    hit.position.y = 2.35;
    hit.scale.y = 1.52;
  }
  hit.visible = false;
  hitAreas.push(hit);
  o.userData.hit = hit;
  return o;
}
function crew() {
  makeStaff();
  zones.forEach((z) => {
    const p = position[z.id],
      o = actor('agent', z.id, p.x + 5.1, p.z - 1.86, 'Trợ lý ' + z.agent, 0.58, 2.65),
      body = group(o);
    let c = parseInt(z.color.slice(1), 16);
    box(body, 0, 0, 0, 0.89, 0.58, 0.58, white);
    box(body, 0, 0, 0.306, 0.74, 0.4, 0.095, ink);
    for (let a of [-1, 1]) {
      box(body, a * 0.165, 0.025, 0.37, 0.092, 0.18, 0.025, light(0x29ffff));
      orb(body, a * 0.49, 0, 0, 0.11, 0.19, 0.2, c);
    }
    cyl(body, 0, 0.445, 0, 0.038, 0.3, iron);
    orb(body, 0, 0.614, 0, 0.093, 0.093, 0.093, teal);
    orb(body, 0, -0.46, 0, 0.31, 0.26, 0.27, c);
    merge(body);
    o.rotation.y = 0.5;
    bots.push({ o, body });
  });
}
function animateActors(dt) {
  let t = S.sim;
  runMachinery(dt);
  animateMill();
  showTrials();
  animateCircuit(dt);
  rotateStand(dt);
  moveTraffic(dt);
  streets();
  for (const [i, a] of team.entries()) a.o.visible = staff[i].hall === undefined || !factoryState().roof;
  walkStaff(dt);
  bots.forEach(({ o, body }, i) => {
    body.position.y = 2.35 + 0.13 * Math.sin(t * 1.5 + i);
    o.rotation.y = yaw + 0.19 * Math.sin(t + i);
    marks[i].visible = focusZone === i || offlineBay(i);
    marks[i].children.forEach((mesh) => (mesh.material = light(offlineBay(i) ? 0xff6a33 : finishes[i].base)));
  });
  if (S.night !== night) {
    night = S.night;
    hemi.intensity = night ? 0.47 : 0.64;
    sun.intensity = night ? 0.26 : 0.52;
    sun.color.set(night ? 0x96bfff : 0xfff1e5);
    rim.intensity = night ? 0.46 : 0.12;
  }
}
function setCamera(v) {
  watching = -1;
  tracking = 0;
  focusZone = -1;
  view = v;
  goalYaw = v === 'campus' ? 0.205 : v === 'iso' ? 0.48 : v === 'front' ? 0 : 0.001;
  goalTilt = v === 'campus' ? 0.66 : v === 'iso' ? 0.83 : v === 'top' ? 1.568 : 0.31;
  zoom = 1;
  panX = panY = 0;
  if (v === 'campus' || v === 'top') target.set(66, 2.6, 27);
  else target.set(14.5, 1.6, 0);
  mark();
}
function goZone(i) {
  watching = -1;
  tracking = 0;
  focusZone = i;
  view = 'near';
  target.set(position[i].x, 1, position[i].z);
  zoom = 5.4;
  goalYaw = 0.36;
  goalTilt = 0.57;
  panX = panY = 0;
  mark();
}
function zoomBy(f) {
  if (view === 'product') roadManual = true;
  zoom = Math.max(0.36, Math.min(12, zoom * f));
  if (
    !tracking &&
    watching < 0 &&
    view !== 'product' &&
    view !== 'mill' &&
    view !== 'b1' &&
    view !== 'handoff' &&
    view !== 'tow' &&
    view !== 'town'
  )
    view = ['campus', 'top', 'campusCustom'].includes(view) ? 'campusCustom' : 'custom';
  mark();
}
let bounds;
function layout() {
  w = innerWidth;
  hh = innerHeight;
  if (rd) {
    let pr = resolutionRatio();
    if (cv.width !== Math.floor(w * pr) || cv.height !== Math.floor(hh * pr)) {
      rd.setPixelRatio(pr);
      rd.setSize(w, hh, false);
    }
  } else {
    if (cv.width !== w) cv.width = w;
    if (cv.height !== hh) cv.height = hh;
  }
  const small = w <= 940;
  if (compact !== small) {
    compact = small;
    document.body.classList.toggle('leanL', small);
    document.body.classList.toggle('leanR', small);
    mark();
  }
  const rect = (id) => $(id).getBoundingClientRect(),
    l = compact || !rect('#left').width ? 5 : rect('#left').right + 6,
    r = compact || !rect('#right').width ? w - 5 : rect('#right').left - 6;
  bounds = {
    l,
    r,
    top: Math.max(rect('#views').bottom, hh <= 600 ? rect('#lens').bottom : 0) + 4,
    bottom: rect('#dock').top - 5,
  };
  if (S.net) {
    const box = rect('#rvPanel'),
      small = w <= 760,
      closed = $('#rv16').classList.contains('collapsed');
    bounds = {
      l: small || closed ? 6 : box.right + 8,
      r: w - 7,
      top: small ? 98 : 113,
      bottom: small && !closed ? box.top - 5 : hh - 62,
    };
  }
}
function project(x, y, z) {
  let v = new V(x, y, z).project(cam);
  return [((1 + v.x) * w) / 2, ((1 - v.y) * hh) / 2];
}
function camera(dt) {
  let f = 1 - Math.exp(-dt * (view === 'product' ? 11 : 8));
  yaw += (goalYaw - yaw) * f;
  tilt += (goalTilt - tilt) * f;
  updateTracking();
  followProduct();
  if (watching >= 0) {
    const q = team[watching].o.position;
    target.set(q.x, 1.22, q.z);
  }
  // Khi xe đã lên đường, neo vào quỹ đạo, chỉ nội suy góc nhìn và độ phóng đại.
  const ride = view === 'product' && roadActors.get(focusProduct)?.b.road;
  if (Math.abs(aim.x - target.x) > 215) aim.copy(target);
  aim.lerp(target, ride && ride.elapsed > 2 && aim.distanceTo(target) < 18 ? 1 : f);
  let { l, r, top, bottom } = bounds;
  if (panel && w > 940) r = Math.min(r, $('#sheet').getBoundingClientRect().left - 8);
  if (hh > 600) r -= w <= 680 ? 34 : 37;
  const campusFit = view === 'campus' || view === 'top' || view === 'campusCustom';
  let co = Math.abs(Math.cos(yaw)),
    si = Math.abs(Math.sin(yaw)),
    aw = campusFit ? 206 * co + 111 * si : 89.8 * co + 40 * si,
    ah = (campusFit ? 206 * si + 111 * co : 89.8 * si + 40 * co) * Math.sin(tilt) + 8.6 * Math.cos(tilt);
  if (view === 'town') {
    aw = 82;
    ah = 84;
  }
  if (view === 'tow') {
    aw = 74;
    ah = 72;
  }
  if (view === 'b1') {
    aw = 29;
    ah = 19;
  }
  if (view === 'mill') {
    aw = 93 * co + 112 * si;
    ah = (93 * si + 112 * co) * Math.sin(tilt) + 9 * Math.cos(tilt);
  }
  let fit = Math.max(1, Math.min((r - l - 14) / aw, (bottom - top - 12) / ah));
  if (['near', 'person', 'track', 'handoff'].includes(view)) {
    fit = Math.min((r - l - 12) / 82, (bottom - top - 6) / 52);
    if (view === 'near' && w < 620) fit *= 1.18;
    if (view === 'person' && w < 620) fit *= 1.52;
  }
  scale += (Math.max(1, fit) * zoom - scale) * f;
  cx += ((l + r) / 2 + panX - cx) * f;
  cy += ((top + bottom) / 2 + panY - cy) * f;
  cam.left = -cx / scale;
  cam.right = (w - cx) / scale;
  cam.top = cy / scale;
  cam.bottom = (cy - hh) / scale;
  cam.position
    .set(Math.sin(yaw) * Math.cos(tilt) * 161, Math.sin(tilt) * 161, Math.cos(yaw) * Math.cos(tilt) * 161)
    .add(aim);
  cam.lookAt(aim);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  placeNames(l, r, top, bottom);
  Relay.halo();
  drawPin();
  factoryLabels(l, r, top, bottom);
  labelYards(l, r, top, bottom);
  labelMill(l, r, top, bottom);
  document.body.classList.toggle('distant', scale < 6.9);
  if(typeof Bridge24!=='undefined')Bridge24.draw(l,r,top,bottom);
  const busyRooms = new Set(active().map(where));
  labels.forEach((el, i) => {
    const p = position[i],
      [x, y] = project(p.x, 0.34, p.z + 4.14);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.hidden =
      !S.labels ||
      (scale > 23 && (watching >= 0 || tracking || (focusZone >= 0 && focusZone !== i))) ||
      (focusZone >= 12 && zoom > 2) ||
      ((tracking || watching >= 0) && Math.abs(x - cx) < 120 && Math.abs(y - cy) < 98) ||
      x < l - 20 ||
      x > r + 20 ||
      y < top - 6 ||
      y > bottom + 4 ||
      scale < 2.62;
    el.classList.toggle('hot', busyRooms.has(i));
    const n = S.net && typeof Bridge24!=='undefined'?Bridge24.count[i]||0:Relay.waiting(i).length;
    if(S.net&&zones[i]){const title=zones[i].name+' · '+n+' việc dự án đang mở';if(el.title!==title)el.title=title;}
    if (el.dataset.count !== String(n)) el.dataset.count = n;
    el.classList.toggle('hasTask', n > 0);
    el.classList.toggle('roomName', focusZone === i && scale > 22);
  });
}
const ray = new T.Raycaster();
function hit(x, y) {
  ray.setFromCamera({ x: (x * 2) / w - 1, y: 1 - (y * 2) / hh }, cam);
  let a = ray.intersectObjects(
    hitAreas.filter((h) => h.parent.visible),
    false,
  )[0];
  if (a) return a.object.parent.userData.meta;
  let b = ray.intersectObjects(
    objects.filter((x) => x.parent.visible),
    false,
  );
  let dynamic = ray
    .intersectObjects(
      mobileParts.filter((o) => o.visible),
      true,
    )
    .find((h) => {
      for (let node = h.object; node; node = node.parent) if (!node.visible) return false;
      return true;
    });
  if (dynamic && (!b[0] || dynamic.distance <= b[0].distance + 0.03)) {
    for (let node = dynamic.object; node; node = node.parent) if (node.userData.meta) return node.userData.meta;
  }
  for (let h of b) {
    let meta = h.object.userData.ranges.find((i) => i[0] > h.faceIndex)?.[1];
    if (meta) return meta;
  }
}
let ptr = {},
  drag = false,
  last = null,
  pinched = false,
  hoverAt = 0,
  scrollTimer;
function input() {
  cv.oncontextmenu = (e) => e.preventDefault();
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    ptr[e.pointerId] = [e.clientX, e.clientY];
    pinched = Object.keys(ptr).length > 1;
    last = [e.clientX, e.clientY];
    drag = false;
    $('#tooltip').textContent = '';
    cv.style.cursor = 'grabbing';
  };
  cv.onpointermove = (e) => {
    let a = ptr[e.pointerId],
      x = e.clientX,
      y = e.clientY;
    if (!a) {
      if (performance.now() - hoverAt < 85) return;
      hoverAt = performance.now();
      let m = hit(x, y);
      cv.style.cursor = m ? 'pointer' : 'grab';
      let t = $('#tooltip');
      t.textContent = m?.title || '';
      t.style.left = Math.min(w - 220, x + 12) + 'px';
      t.style.top = y + 12 + 'px';
      return;
    }
    let others = Object.keys(ptr).filter((i) => +i !== e.pointerId);
    if (others.length) {
      let b = ptr[others[0]];
      zoomBy(Math.hypot(b[0] - x, b[1] - y) / Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])));
      ptr[e.pointerId] = [x, y];
      return;
    }
    if (Math.hypot(last[0] - x, last[1] - y) > 4) drag = true;
    if (drag) {
      if (e.buttons === 2 || e.shiftKey) {
        if (view === 'product' || view === 'handoff') view = 'custom';
        if (tracking || watching >= 0) {
          watching = -1;
          tracking = 0;
          mark();
        }
        panX += x - a[0];
        panY += y - a[1];
      } else {
        if (view === 'product') roadManual = true;
        goalYaw -= (x - a[0]) * 0.008;
        goalTilt = Math.max(0.15, Math.min(1.568, goalTilt + (y - a[1]) * 0.006));
      }
      if (
        !tracking &&
        watching < 0 &&
        view !== 'product' &&
        view !== 'mill' &&
        view !== 'b1' &&
        view !== 'handoff' &&
        view !== 'tow' &&
        view !== 'town'
      )
        view = ['campus', 'top', 'campusCustom'].includes(view) ? 'campusCustom' : 'custom';
      mark();
    }
    ptr[e.pointerId] = [x, y];
  };
  cv.onpointerleave = () => ($('#tooltip').textContent = '');
  cv.onpointercancel = (e) => {
    delete ptr[e.pointerId];
    drag = true;
  };
  cv.onpointerup = (e) => {
    delete ptr[e.pointerId];
    cv.style.cursor = 'grab';
    if (!drag && !pinched && e.button === 0) {
      let m = hit(e.clientX, e.clientY);
      if (m) dispatch(m.type, m.type === 'object' ? m.id + '|' + m.title : String(m.id));
      else if (panel) closePage();
    }
  };
  cv.onwheel = (e) => {
    e.preventDefault();
    zoomBy(Math.exp(-Math.max(-160, Math.min(160, e.deltaY)) * 0.0017));
  };
  cv.ondblclick = (e) => {
    if (!hit(e.clientX, e.clientY)) dispatch('fit');
  };
}
function initScene() {
  aim.copy(target.set(66, 2.6, 27));
  build();
  crew();
  input();
  layout();
  addEventListener('resize', layout);
  let ro = new ResizeObserver(layout);
  ['#dock', '#left', '#right', '#views'].forEach((id) => ro.observe($(id)));
  camera(1);
}
// Sàn dắt xe giữa hai dãy gồm 12 ô đỗ.
function buildB1() {
  const g = object(batch, finalX + basementShift, 0, laneZ, 'depot', 0, 'Kho B1 · Chọn xe');
  box(g, 10, -0.27, 0, 43, 0.54, 34, 0x334961);
  box(g, 10, 0.013, 0, 26, 0.024, 15.8, 0x52677d);
  box(g, 10, 0.028, 0, 26, 0.016, 4.74, 0x172e49);
  for (let i = 0; i < 12; i++) {
    const s = i < 6 ? 1 : -1,
      x = 4.19 + (i % 6) * 3.14,
      accent = s > 0 ? 0x23c6ad : 0xffbd46;
    box(g, x, 0.026, s * 5, 3.02, 0.022, 5.21, i % 2 ? 0x32495f : 0x394f69);
    box(g, x, 0.04, s * 2.49, 2.98, 0.012, 0.14, accent);
    box(g, x, 0.04, s * 7.56, 3.01, 0.012, 0.14, accent);
    box(g, x, 0.107, s * 6.62, 1.52, 0.15, 0.21, gold);
    board(g, x, 0.049, s * 2.99, 1.26, 0.61, pad(i + 1), '', s > 0 ? '#097961' : '#885420', true);
    if (s < 0) {
      box(g, x, 1.57, -7.99, 3.12, 3.13, 0.27, 0x183853);
      box(g, x, 2.97, -7.79, 2.71, 0.081, 0.064, light(0x62eeff));
      board(g, x, 1.87, -7.8, 2.63, 1.06, i === 6 ? 'REVORA' : 'B1  /  ' + pad(i + 1), '', '#173554');
    }
  }
  for (let s of [-1, 1]) {
    box(g, 10, 0.045, s * 2.22, 25.77, 0.017, 0.063, white);
    box(g, 0.04, 0.047, s * 1.32, 4.51, 0.022, 0.1, gold);
    for (let k = 0; k < 9; k++)
      box(g, 3.3 + k * 2.14, 0.044, s * 0.38, 0.94, 0.018, 0.086, 0xe9effa).rotation.y = s * 0.06;
  }
  board(g, 0.08, 0.057, 0, 3.43, 1.08, 'B1   /   LIFT', '', '#096a8b', true);
  for (let x of [-2.53, 2.45, 21.97])
    for (let s of [-1, 1]) {
      box(g, x, 1.52, s * 7.49, 0.48, 3.03, 0.49, ink);
      for (let k = 0; k < 4; k++) box(g, x, 0.29 + k * 0.39, s * 7.49, 0.49, 0.17, 0.5, gold);
    }
}
