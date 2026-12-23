// Dựng hình bằng CPU khi trình duyệt không hỗ trợ WebGL.
// Dùng chung lưới, camera trực giao và đối tượng chọn với bản WebGL.
// Dùng bộ đệm riêng cho mô hình xe trong kho và trên đường.
function createRaster() {
  let contrast = 1;
  let W = 0,
    H = 0,
    r = 1,
    image,
    frame,
    depth,
    base,
    baseDepth,
    key = '',
    surface;
  const viewProjection = new T.Matrix4(),
    local = new T.Matrix4(),
    normalMatrix = new T.Matrix3();
  const visibleVolume = new T.Frustum();
  const texels = new WeakMap();
  function readTex(m) {
    if (!m.map) return null;
    let img = m.map.image;
    if (!texels.has(img)) {
      const data = img.getContext('2d').getImageData(0, 0, img.width, img.height).data;
      texels.set(img, { w: img.width, h: img.height, data });
    }
    return texels.get(img);
  }
  function drawMesh(o) {
    let m = o.material,
      g = o.geometry,
      attr = g.attributes,
      p = attr.position.array,
      n = attr.normal.array;
    let col = attr.color?.array,
      uv = attr.uv?.array,
      ix = g.index?.array;
    const A = local.multiplyMatrices(viewProjection, o.matrixWorld).elements,
      N = normalMatrix.getNormalMatrix(o.matrixWorld).elements;
    let texture = readTex(m),
      count = ix ? ix.length : attr.position.count;
    let baseR = m.color.r * 255,
      baseG = m.color.g * 255,
      baseB = m.color.b * 255;
    for (let tri = 0; tri < count; tri += 3) {
      let i = ix ? ix[tri] : tri,
        j = ix ? ix[tri + 1] : tri + 1,
        k = ix ? ix[tri + 2] : tri + 2;
      let a = i * 3,
        b = j * 3,
        c = k * 3;
      // Phép chia phối cảnh cho LIFE và V18. Với camera trực giao w luôn bằng 1.
      const aw = A[3] * p[a] + A[7] * p[a + 1] + A[11] * p[a + 2] + A[15],
        bw = A[3] * p[b] + A[7] * p[b + 1] + A[11] * p[b + 2] + A[15],
        cw = A[3] * p[c] + A[7] * p[c + 1] + A[11] * p[c + 2] + A[15];
      if (Math.min(aw, bw, cw) < 0.018) continue;
      const ax = (1 + (A[0] * p[a] + A[4] * p[a + 1] + A[8] * p[a + 2] + A[12]) / aw) * W * 0.5;
      const ay = (1 - (A[1] * p[a] + A[5] * p[a + 1] + A[9] * p[a + 2] + A[13]) / aw) * H * 0.5;
      const bx = (1 + (A[0] * p[b] + A[4] * p[b + 1] + A[8] * p[b + 2] + A[12]) / bw) * W * 0.5;
      const by = (1 - (A[1] * p[b] + A[5] * p[b + 1] + A[9] * p[b + 2] + A[13]) / bw) * H * 0.5;
      const cx = (1 + (A[0] * p[c] + A[4] * p[c + 1] + A[8] * p[c + 2] + A[12]) / cw) * W * 0.5;
      const cy = (1 - (A[1] * p[c] + A[5] * p[c + 1] + A[9] * p[c + 2] + A[13]) / cw) * H * 0.5;
      let x1 = bx - ax,
        y1 = by - ay,
        x2 = cx - ax,
        y2 = cy - ay,
        D = x1 * y2 - y1 * x2;
      if (D >= -0.001) continue;
      let xMin = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)),
        xMax = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
      let yMin = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)),
        yMax = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
      if (xMin > xMax || yMin > yMax) continue;
      const az = (A[2] * p[a] + A[6] * p[a + 1] + A[10] * p[a + 2] + A[14]) / aw;
      const bz = (A[2] * p[b] + A[6] * p[b + 1] + A[10] * p[b + 2] + A[14]) / bw - az;
      const cz = (A[2] * p[c] + A[6] * p[c + 1] + A[10] * p[c + 2] + A[14]) / cw - az;
      let R = col ? col[a] * 255 : baseR,
        G = col ? col[a + 1] * 255 : baseG,
        B = col ? col[a + 2] * 255 : baseB;
      let lr = 1,
        lg = 1,
        lb = 1;
      if (!m.isMeshBasicMaterial) {
        let nx = N[0] * n[a] + N[3] * n[a + 1] + N[6] * n[a + 2],
          ny = N[1] * n[a] + N[4] * n[a + 1] + N[7] * n[a + 2],
          nz = N[2] * n[a] + N[5] * n[a + 1] + N[8] * n[a + 2];
        let inv = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz || 1);
        let sunlit = Math.max(0, (nx * 0.38 + ny * 0.83 + nz * 0.38) * inv);
        let v = 0.51 + 0.12 * ny * inv + 0.45 * sunlit;
        lr = S.night && contrast === 1 ? v * 0.46 : v * 0.95;
        lg = S.night && contrast === 1 ? v * 0.63 : v;
        lb = S.night && contrast === 1 ? v * 0.84 : v * 1.045;
      }
      let solid =
        (255 << 24) | (Math.min(255, B * lb) << 16) | (Math.min(255, G * lg) << 8) | Math.min(255, R * lr);
      let ux = y2 / D,
        uy = -x2 / D,
        vx = -y1 / D,
        vy = x1 / D;
      for (let y = yMin; y <= yMax; y++) {
        let U = (xMin + 0.5 - ax) * ux + (y + 0.5 - ay) * uy,
          V = (xMin + 0.5 - ax) * vx + (y + 0.5 - ay) * vy;
        for (let x = xMin, index = y * W + x; x <= xMax; x++, index++, U += ux, V += vx) {
          if (U < -0.000002 || V < -0.000002 || U + V > 1.000002) continue;
          let z = az + bz * U + cz * V;
          if (z > depth[index] + 0.0000001) continue;
          if (!texture && !m.transparent) {
            depth[index] = z;
            frame[index] = solid;
            continue;
          }
          let rr = R,
            gg = G,
            bb = B,
            opacity = m.opacity;
          if (texture) {
            let tx = uv[2 * i] * (1 - U - V) + uv[2 * j] * U + uv[2 * k] * V,
              ty = uv[2 * i + 1] * (1 - U - V) + uv[2 * j + 1] * U + uv[2 * k + 1] * V;
            let offset =
              4 *
              (Math.min(texture.h - 1, Math.max(0, ((1 - ty) * texture.h) | 0)) * texture.w +
                Math.min(texture.w - 1, Math.max(0, (tx * texture.w) | 0)));
            let d = texture.data;
            rr = d[offset];
            gg = d[offset + 1];
            bb = d[offset + 2];
            opacity *= d[offset + 3] / 255;
          }
          rr = Math.min(255, rr * lr);
          gg = Math.min(255, gg * lg);
          bb = Math.min(255, bb * lb);
          if (opacity < 1) {
            if (opacity < 0.01) continue;
            let orig = frame[index];
            rr = rr * opacity + (orig & 255) * (1 - opacity);
            gg = gg * opacity + ((orig >> 8) & 255) * (1 - opacity);
            bb = bb * opacity + ((orig >> 16) & 255) * (1 - opacity);
          } else depth[index] = z;
          frame[index] = (255 << 24) | (bb << 16) | (gg << 8) | rr;
        }
      }
    }
  }
  const boxForView = new T.Box3();
  function drawSet(group, skip) {
    let alpha = [];
    group.traverseVisible((o) => {
      if (!o.isMesh || (skip && (o.parent === batch || o.parent === outside))) return;
      if (!visibleVolume.intersectsObject(o)) return;
      if (!skip && o.geometry.attributes.position.count > 300) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        boxForView.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        if (!visibleVolume.intersectsBox(boxForView)) return;
      }
      if (o.material.transparent) alpha.push(o);
      else drawMesh(o);
    });
    alpha.forEach(drawMesh);
  }
  return function renderCPU(model = null, viewCam = cam, context = ctx, width = w, height = hh) {
    contrast = model ? 1.1 : 1;
    let ratio = model ? 1 : resolutionRatio();
    const w = width,
      hh = height,
      ctx = context,
      cam = viewCam;
    if (!surface || Math.round(w * ratio) !== W || Math.round(hh * ratio) !== H) {
      r = ratio;
      W = Math.round(w * r);
      H = Math.round(hh * r);
      surface = document.createElement('canvas');
      surface.width = W;
      surface.height = H;
      image = surface.getContext('2d').createImageData(W, H);
      frame = new Uint32Array(image.data.buffer);
      depth = new Float32Array(W * H);
      base = new Uint32Array(W * H);
      baseDepth = new Float32Array(W * H);
      key = '';
    }
    (model || scene).updateMatrixWorld(true);
    viewProjection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    visibleVolume.setFromProjectionMatrix(viewProjection);
    let next =
      viewProjection.elements.map((e) => Math.round(e * 300000)).join('|') + S.night + ':' + !!S.simple;
    if (model) {
      depth.fill(5);
      frame.fill(0);
      drawSet(model, false);
    } else if (next !== key) {
      depth.fill(5);
      frame.fill(0);
      if (outside.visible) drawSet(outside, false);
      drawSet(batch, false);
      base.set(frame);
      baseDepth.set(depth);
      key = next;
    } else {
      frame.set(base);
      depth.set(baseDepth);
    }
    if (!model) drawSet(scene, true);
    surface.getContext('2d').putImageData(image, 0, 0);
    ctx.clearRect(0, 0, w, hh);
    ctx.drawImage(surface, 0, 0, w, hh);
  };
}
const raster = createRaster();
