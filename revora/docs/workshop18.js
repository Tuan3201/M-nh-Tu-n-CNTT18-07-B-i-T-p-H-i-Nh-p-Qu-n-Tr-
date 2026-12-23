// Xưởng cận cảnh dùng chung mô hình với X-RAY và kho B1.
const Workshop18 = (() => {
  function build(root, order, who, mode, helper) {
    const staticSet = group(root),
      tools = group(root),
      platform = group(root),
      model = modelId(order.bike);
    const chrome = new T.MeshStandardMaterial({ color: 0xb0beca, metalness: 0.48, roughness: 0.34 }),
      floorMat = new T.MeshStandardMaterial({ color: 0x526679, metalness: 0.26, roughness: 0.36 }),
      shellMat = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.19, roughness: 0.35 });
    const human = Human18.clone(root, who),
      back = group(staticSet),
      bright = light(0xb7f5ff);
    const hand = group(root),
      kit = [],
      oval = Human18.oval;
    box(back, 0, -0.09, 0, 29, 0.18, 25, floorMat);
    for (let i = -8; i <= 8; i++) {
      box(back, i * 1.5, 0.003, 0, 0.012, 0.005, 24, 0x273e51);
      box(back, 0, 0.003, i * 1.5, 27, 0.005, 0.012, 0x273e51);
    }
    for (const s of [-1, 1]) {
      box(back, 0, 0.006, s * 1.84, 5.18, 0.009, 0.048, gold);
      box(back, s * 2.56, 0.006, 0, 0.044, 0.009, 3.69, gold);
      box(back, 0, 3, s * 6, 21, 6, 0.28, 0x1e3046);
      box(back, 0, 1.46, s * 5.84, 20, 0.055, 0.08, teal);
      for (let j = -7; j <= 7; j++) box(back, j * 1.35, 2.96, s * 5.8, 0.026, 5.84, 0.041, iron);
      box(back, s * 8, 3, 0, 0.2, 6, 12, ink);
      for (let j = -2; j <= 2; j++) {
        box(back, s * 7.86, 3, j * 2.31, 0.08, 3.54, 2.22, 0x4e7a94);
        box(back, s * 7.76, 3, j * 2.31, 0.1, 0.055, 2.3, bright);
      }
      box(back, 0, 4.38, s * 5.75, 20, 0.052, 0.17, bright);
      for (let j = -2; j <= 2; j++) box(back, s * 5.78, 5.2, 2 * j, 3.4, 0.086, 0.094, bright);
      for (let j = 0; j < 3; j++) {
        box(back, s * 4.32, 0.29 + j * 0.76, -4.81, 3.28, 0.09, 0.82, 0x788aa1);
        for (let n = 0; n < 7; n++)
          box(
            back,
            s * 4.32 + 0.44 * (n - 3),
            0.62 + j * 0.76,
            -4.81,
            0.4,
            0.52,
            0.6,
            [0xb96238, 0x40759c, 0x243e5d][(n + j) % 3],
          );
      }
      moto(back, s * 5, 0.04, -1.3, s > 0 ? teal : red, -s * 0.5);
      plant(back, s * 6, -3.66);
      for (let j = -4; j < 5; j++)
        box(back, j * 0.41, 0.048, s * 0.6, 0.23, 0.032, 0.098, gold).rotation.y = 0.5;
    }
    board(back, 0, 3.33, -5.72, 5.8, 1.4, 'REVORA  /  MOTO', 'LIVING GARAGE     •     18', '#102235');
    box(back, 0, 0.89, -4.8, 4.6, 1.78, 0.86, ink);
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 5; k++) {
        box(back, 1.48 * (j - 1), 0.26 + k * 0.32, -4.35, 1.4, 0.29, 0.06, 0x315169);
        box(back, 1.48 * (j - 1), 0.31 + k * 0.32, -4.3, 0.54, 0.03, 0.04, chrome);
      }
    merge(back);
    shadow(root, 0, 0, 5.8, 2.8, 0.025);
    box(platform, 0, -0.113, 0, 4.15, 0.22, 1.16, 0x20364b);
    box(platform, 0, -0.113, 0.594, 4.16, 0.087, 0.033, 0xeb6733);
    const legs = [];
    for (const s of [-1, 1])
      for (const n of [-1, 1]) legs.push([box(root, 0, 0.24, s * 0.42, 2.2, 0.102, 0.104, chrome), n]);
    const cabinet = group(root, -2.32, 0, 0.95);
    box(cabinet, 0, 0.515, 0, 0.89, 1.02, 0.73, 0xbc392a);
    for (let j = 1; j <= 3; j++) {
      box(cabinet, 0, j * 0.212, 0.387, 0.84, 0.18, 0.05, 0xf05a36);
      box(cabinet, 0, j * 0.212 + 0.05, 0.417, 0.62, 0.03, 0.04, chrome);
    }
    const drawer = group(cabinet, 0, 0.91, 0.38);
    box(drawer, 0, -0.06, -0.34, 0.85, 0.05, 0.73, 0x111f33);
    box(drawer, 0, 0, 0, 0.88, 0.19, 0.06, red);
    for (let i = 0; i < 5; i++)
      cyl(drawer, i * 0.154 - 0.31, 0.024, -0.35, 0.037, 0.46, i % 2 ? chrome : gold, 'z');
    const control = group(root, 2.27, 0, 0.94);
    box(control, 0, 0.45, 0, 0.16, 0.92, 0.16, iron);
    box(control, 0, 0.99, 0, 0.36, 0.35, 0.28, ink);
    cyl(control, 0, 1, 0.16, 0.112, 0.075, light(0x20f6a4), 'z');
    const tray = group(root, 1.64, 0, 1.12);
    box(tray, 0, 0.39, 0, 0.081, 0.76, 0.12, chrome);
    box(tray, 0, 0.767, 0, 0.72, 0.074, 0.56, gold);
    box(tray, 0, 0.047, 0, 0.57, 0.092, 0.34, black);
    const newPart = group(tray, 0, 0.83, 0);
    const carrier = group(platform),
      original = group(carrier),
      modified = group(carrier);
    const x0 = bodyStyles[model].axle;
    const dx = order.kind === 'brake' ? x0 : order.kind === 'tire' || order.kind === 'chain' ? -x0 : 0;
    const dy = dx ? bodyStyles[model].radius : 0.78;
    const hatch = group(platform, dx, dy - 0.78, 0);
    const variants = [original, modified].map((g, i) => {
      const b = bikeBody(g, model, 0, bodyStyles[model].paint, true, i ? order.mods || {} : {});
      merge(b.body);
      b.body.children.forEach((o) => {
        if (o.material === mats.solid) o.material = shellMat;
      });
      return b;
    });
    const cover = group(hatch, 0, 0.78, 0.55),
      nuts = [],
      part = group(hatch, 0, 0.78, 0.554);
    box(cover, 0, 0, 0, 0.64, 0.4, 0.044, 0x28435d);
    for (let j = 0; j < 5; j++) box(cover, 0, j * 0.05 - 0.1, 0.024, 0.3, 0.019, 0.022, chrome);
    const kind = order.kind || 'plug';
    function component(g) {
      if (kind === 'batt') {
        box(g, 0, 0, 0, 0.42, 0.21, 0.14, black);
        for (let s of [-1, 1]) box(g, s * 0.13, 0.126, 0, 0.07, 0.043, 0.088, s > 0 ? red : iron);
      } else if (kind === 'plug') {
        cyl(g, 0, 0, 0, 0.054, 0.25, white);
        cyl(g, 0, -0.085, 0, 0.082, 0.085, chrome);
        for (let j = -2; j < 3; j++) cyl(g, 0, 0.035 + j * 0.024, 0, 0.062, 0.012, chrome);
        cyl(g, 0, 0.128, 0, 0.03, 0.058, gold);
      } else if (kind === 'chain') {
        for (let j = -2; j <= 2; j++) cyl(g, j * 0.074, 0, 0, 0.047, 0.113, chrome, 'z');
      } else if (kind === 'full' || kind === 'oil') {
        for (let j = -6; j <= 6; j++) box(g, j * 0.028, 0, 0, 0.02, 0.245, 0.12, j % 2 ? gold : white);
      } else {
        cyl(g, 0, 0, 0, 0.17, 0.102, kind === 'tire' ? black : chrome, 'z');
        cyl(g, 0, 0, 0, 0.106, 0.123, iron, 'z');
        cyl(g, 0, 0, 0, 0.046, 0.144, gold, 'z');
      }
    }
    component(part);
    component(newPart);
    newPart.position.y = 0.943;
    for (const s of [-1, 1]) {
      const n = group(hatch, s * 0.249, 0.78, 0.594);
      cyl(n, 0, 0, 0, 0.059, 0.051, chrome, 'z');
      box(n, 0, 0, 0.027, 0.064, 0.018, 0.009, black);
      nuts.push(n);
    }
    // Găng tay, đốt ngón, cổ tay và các đầu dụng cụ có chung một mốc tiếp xúc.
    const sleeve = group(hand, 0.28, -0.27, 0.32);
    oval(sleeve, 0, 0, 0, 0.115, 0.124, 0.16, 0x16273c);
    for (let j = 0; j < 4; j++)
      oval(sleeve, -0.09, -0.071 + j * 0.046, -0.04, 0.067, 0.029, 0.076, j % 2 ? 0x304964 : 0x253953);
    oval(sleeve, 0.002, 0.101, -0.084, 0.074, 0.048, 0.082, black);
    line(sleeve, [0.023, -0.046, 0.04], [0.52, -0.47, 0.61], 0.119, 0x184669);
    line(sleeve, [0.052, -0.076, 0.094], [0.117, -0.13, 0.161], 0.137, 0xfe6a31);
    for (let i = 0; i < 5; i++) {
      const g = group(hand);
      kit.push(g);
      if (!i) continue;
      line(g, [0, 0, 0], [0.245, -0.241, 0.27], i === 1 ? 0.061 : 0.027, chrome);
      line(g, [0.116, -0.116, 0.128], [0.29, -0.289, 0.325], 0.047, i % 2 ? gold : black);
      if (i === 2) cyl(g, 0, 0, 0, 0.083, 0.087, chrome, 'z');
      if (i === 4) {
        box(g, 0.133, -0.073, 0.16, 0.19, 0.15, 0.23, 0xee5020);
        cyl(g, 0.03, 0, 0.083, 0.055, 0.146, iron, 'z');
      }
    }
    const beam = new T.PointLight(0xfff6d2, 0, 1.9);
    hand.add(beam);
    beam.position.set(0.02, 0.06, 0.35);
    const humanShadow = shadow(root, -1, 0, 1.5, 1, 0.016);
    const helmet = group(human.head);
    oval(helmet, 0, 0.288, 0, 0.368, 0.386, 0.388, 0x141c2f);
    oval(helmet, 0, 0.298, 0.191, 0.353, 0.182, 0.299, 0x357b96);
    oval(helmet, 0, 0.131, 0.243, 0.324, 0.127, 0.195, 0xe55122);
    const tool = group(human.limbs[1].elbow, 0, -0.314, 0);
    cyl(tool, 0, 0, 0, 0.032, 0.39, chrome, 'x');
    cyl(tool, 0.19, 0, 0, 0.079, 0.086, chrome, 'z');
    const wash = Array.from({ length: 27 }, () => oval(root, 0, 0, 0, 0.022, 0.055, 0.022, bright));
    const badge = group(human.body, -0.132, 0.409, 0.252);
    board(badge, 0, 0, 0, 0.147, 0.045, 'REVORA', '', '#102443');
    const markMat = new T.MeshBasicMaterial({
      color: 0x53ffdf,
      depthTest: false,
      transparent: true,
      depthWrite: false,
    });

    const marker = group(root),
      ring = (geos.target18 ??= new T.TorusGeometry(0.104, 0.01, 6, 32));
    mesh(marker, ring, markMat, 0, 0, 0, 1, 1, 1).renderOrder = 100;
    const assistant = Human18.clone(root, helper ?? (who === 25 ? 26 : 25));
    const sparks = Array.from({ length: 18 }, () => box(root, 0, 0, 0, 0.013, 0.052, 0.012, light(0xffd867)));
    let lift = 0.245,
      open = 0;
    function tick(state, dt, t, cam) {
      const { step, film, tool, last, compare, pulse, angle, dist, camMode } = state;
      const story = mode === 'cinema',
        soul = mode === 'soul',
        manual = mode === 'hands';
      const pause = story ? film?.state : order.state;
      const work = manual || (story && pause === 'repair'),
        position = state.fraction || 0;
      const riding = story && ['back', 'delivery', 'out', 'done', 'ready', 'booked'].includes(pause);
      const weight = 1 - Math.exp(-dt * 8);
      lift += ((work && step >= 2 && step < 14 ? 0.735 : 0.242) - lift) * weight;
      platform.position.y = lift;
      platform.position.x = 0;
      carrier.position.x = riding ? (position - 0.5) * 3.2 : 0;
      if (soul) {
        carrier.visible = false;
      }
      if (riding) {
        carrier.position.y = -lift;
        platform.children.forEach((o) => {
          if (o.isMesh) o.visible = false;
        });
      } else {
        carrier.position.y = 0;
        platform.children.forEach((o) => {
          if (o.isMesh) o.visible = true;
        });
      }
      for (const [o] of legs) o.visible = !riding;
      for (const v of variants) {
        const wheel = v.wheels[0];
        wheel.visible = !(work && kind === 'tire' && step >= 7 && step < 9);
      }

      open += ((step >= 1 && step < 14 ? 0.66 : 0) - open) * weight;
      drawer.position.z = 0.38 + open;
      for (const [o, s] of legs) {
        o.position.y = (lift - 0.105) / 2;
        o.rotation.z = s * Math.asin((lift - 0.144) / 2.2);
      }
      original.visible = compare || (story ? !(film?.fitted ?? order.fitted) : !order.fitted);
      modified.visible = !original.visible;
      for (let v of variants) for (let wheel of v.wheels) wheel.rotation.z = riding ? -position * 7 : 0;
      const target = [
        [-2.32, 0.95, 1.4],
        [2.27, 1, 1.15],
        [0, lift + 0.78, 0.66],
        [-0.249, lift + 0.78, 0.63],
        [0.249, lift + 0.78, 0.63],
        [0, lift + 0.78, 0.65],
        [0, lift + 0.78, 0.65],
        [1.64, 0.963, 1.29],
        [0, lift + 0.78, 0.65],
        [0, lift + 0.78, 0.66],
        [0.249, lift + 0.78, 0.63],
        [-0.249, lift + 0.78, 0.63],
        [0, lift + 0.78, 0.66],
        [2.27, 1, 1.15],
      ][step];
      marker.visible = manual && !!target;
      marker.scale.setScalar(1 + 0.101 * Math.sin(6 * t));
      if (target) {
        marker.position.set(...target);
        if (step >= 2 && step <= 12 && step !== 7) {
          marker.position.x += dx;
          marker.position.y += dy - 0.78;
        }
      }
      if (step === 0) marker.position.z += open;
      cover.visible = work;
      part.visible = work && !(step >= 7 && step < 9);
      cover.position.lerp(
        step >= 6 && step < 10 ? new V(-1.5 - dx, 1.08 - dy, 0.62) : new V(0, 0.78, 0.55),
        weight,
      );
      nuts[0].visible = work && (step <= 3 || step >= 12);
      nuts[1].visible = work && (step <= 4 || step >= 11);
      newPart.visible = step <= 8 && work;
      if (step === 8) newPart.position.lerp(new V(dx - 1.64, lift + dy, 0.95 - 1.12), weight);
      else newPart.position.set(0, 0.943, 0);
      const use = manual && !!target;
      hand.visible = use;
      kit.forEach((g, i) => (g.visible = i === tool));
      beam.intensity = tool === 1 && use ? 1.35 : 0;
      if (use) {
        const dest = marker.position.clone();
        dest.z += 0.055 + 0.18 * (1 - pulse);
        dest.x += 0.09 * (1 - pulse);
        hand.position.lerp(dest, weight);
        hand.rotation.z = tool === 2 ? pulse * 0.97 : Math.sin(t * 11) * 0.043 * pulse;
        marker.quaternion.copy(cam.quaternion);
      }
      sparks.forEach((v, j) => {
        v.visible = use && pulse > 0.16 && tool === 4;
        if (v.visible) {
          const r = (t * 2.6 + j * 0.379) % 1;
          v.position.copy(marker.position).add(new V(Math.sin(j) * r * 0.31, 0.14 - r * r * 0.47, 0.14 * r));
          v.rotation.z = j;
        }
      });
      const h = human,
        helperVisible = state.help && work;
      const mounted = riding && pause !== 'ready';
      tool.visible = story && work;
      helmet.visible = mounted;
      drawer.visible = !soul;
      cabinet.visible = !soul;
      control.visible = !soul;
      tray.visible = !soul;
      humanShadow.visible = !manual;
      humanShadow.position.x = soul ? -0.68 : riding ? carrier.position.x : 0;
      humanShadow.position.z = soul ? 1.42 : riding ? 0 : 1.1;
      wash.forEach((o, i) => {
        o.visible = story && pause === 'wash';
        if (o.visible) {
          const t1 = (i * 0.3 + t * 2) % 1;
          o.position.set(Math.sin(i * 2) * t1, 1.3 - t1 * 0.65, 1 - t1 * 0.94);
        }
      });

      h.root.visible = !manual;
      if (soul) {
        h.root.position.set(-0.68, 0, 1.43);
        h.root.rotation.y = 0.13;
        Human18.animate(h, t, 0, state.talk > t);
      }
      if (story) {
        h.root.position.set(
          riding ? carrier.position.x + (mounted ? -0.21 : 0.055) : work ? dx : 0,
          mounted ? 0.32 : 0,
          mounted ? 0 : riding ? 0.62 : 1.06,
        );
        h.root.rotation.y = riding ? 1.67 : 3.14;
        Human18.animate(h, t, riding ? 0.59 : 0, false, work ? 0.54 : 0.04);
        if (mounted) {
          h.body.rotation.x = 0.36;
          h.head.rotation.x = -0.19;
          for (const l of h.limbs) {
            l.upper.rotation.set(-1.54, 0, l.side * 0.42);
            l.knee.rotation.set(1.86, 0, 0);
            l.foot.rotation.set(-0.34, 0, 0);
          }
        }
        for (let j = 0; j < 2; j++)
          Human18.reach(
            h,
            j,
            new V(
              carrier.position.x + (riding ? 0.52 : (work ? dx : 0) + 0.24 * (j ? 1 : -1)),
              riding ? 1.459 + carrier.position.y + lift : lift + dy + 0.1 * Math.sin(7 * t + j),
              mounted ? (j ? -0.411 : 0.411) : riding ? 0.38 : 0.55,
            ),
          );
      }
      assistant.root.visible = helperVisible;
      if (helperVisible) {
        const walkIn = Math.max(0, 1 - (t - (state.arrived ?? -2)) * 0.72);
        const handoff = Math.max(0, 1 - Math.abs((t - (state.offer ?? -2)) * 1.7 - 1));
        assistant.root.position.set(0.76 + 2.8 * walkIn, 0.01, -0.59 - 0.58 * walkIn);
        assistant.root.rotation.y = -0.3 - 1.19 * walkIn;
        Human18.animate(assistant, t, Math.min(1, walkIn * 4), false, 0.22 + 0.15 * handoff);
        assistant.limbs[1].prop.visible = handoff > 0;
        if (handoff > 0) {
          assistant.limbs[1].arm.rotation.x = -1.3;
          assistant.limbs[1].elbow.rotation.x = -0.28;
        }

        for (let j = 0; j < 2; j++)
          Human18.reach(
            assistant,
            j,
            new V(0.52 + 0.09 * j, 1.38 + lift * 0.41, -0.33 + j * 0.19),
            Math.max(0, 1 - walkIn * 4) * (j === 1 ? 1 - handoff : 1),
          );
      }
      const a = angle + state.orbit;
      const center = soul ? new V(-0.61, 1.47, 1.38) : new V(carrier.position.x, 1.18, 0);
      let d = dist,
        cameraHeight = 0.42;
      if (soul) {
        cameraHeight = 0.08;
        assistant.root.visible = false;
      }
      if (manual) {
        center.y = 1.22;
        cameraHeight = 0.71;
        if (target) {
          center.x = target[0] * 0.28;
          center.z = 0.26;
        }
        if (camMode === 'macro' && target) {
          center.copy(marker.position);
          d = 1.67;
          cameraHeight = 0.36;
        }
      }
      if (story) {
        if (camMode === 'hands') {
          center.set(0, 1.32, 0.55);
          d = 2.24;
          cameraHeight = 0.67;
        }
        if (camMode === 'helmet') {
          center.set(carrier.position.x + 1.52, 1.31, 0);
          d = 1.33;
          cameraHeight = 0.69;
        }
        if (camMode === 'drone') {
          d = 4;
          cameraHeight = 6;
        }
      }
      const dest = new V(center.x + Math.sin(a) * d, center.y + cameraHeight, center.z + Math.cos(a) * d);
      const framing =
        camMode === 'macro' ? 1 : Math.max(1, (manual ? 2.08 : soul ? 0.81 : 1.12) / cam.aspect);
      cam.fov = Math.min(108, (2 * Math.atan(0.394 * framing) * 180) / Math.PI);
      cam.updateProjectionMatrix();
      dest.x = Math.max(-7.34, Math.min(7.34, dest.x));
      dest.z = Math.max(-5.03, Math.min(5.03, dest.z));

      if (!state.aim) {
        state.aim = center.clone();
        cam.position.copy(dest);
      }
      state.aim.lerp(center, weight);
      cam.position.lerp(dest, weight);
      cam.lookAt(state.aim);
      return marker;
    }
    return {
      tick,
      dispose() {
        markMat.dispose();
        chrome.dispose();
        floorMat.dispose();
        shellMat.dispose();
      },
    };
  }
  return { build };
})();
