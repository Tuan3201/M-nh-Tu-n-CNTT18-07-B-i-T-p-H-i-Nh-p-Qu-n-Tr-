// Camera bám theo xe. Tiến độ chỉ tính cho bước thực sự đang xử lý.
let tracking = 0;
function updateTracking() {
  if (Handover.camera()) return;
  if (watching >= 0) {
    const txt = $('#personAction');
    if (txt && txt.textContent !== team[watching].mode) txt.textContent = team[watching].mode;
    return;
  }
  if (!tracking) return;
  const j = jobOf(tracking),
    v = vehicles.get(tracking);
  if (!j || j.done) {
    if (j) toast(j.bike + ' · Đã giao xe · ' + cash(j.total));
    setCamera('iso');
    return;
  }
  if (v) {
    const f = j.flow,
      person = f.worker;
    let x = insideB1(f) ? v.position.x : Math.max(-32, v.position.x),
      z = v.position.z;
    if (person && (f.stage === 'collect' || f.stage === 'stowWalk')) {
      const offset = person.x + basementShift - x,
        dz = person.z - z;
      const factor =
        smooth(f.time / 0.74) *
        (f.stage === 'stowWalk' ? smooth(Math.hypot(person.x - finalX, person.z - laneZ + 1) / 4) : 1);
      x += Math.max(-3.3, Math.min(3.3, offset * 0.5)) * factor;
      z += dz * 0.48 * factor;
    } else if (person) {
      x += Math.max(-1, Math.min(1, (person.x + (insideB1(f) ? basementShift : 0) - x) * 0.28));
      z += Math.max(-0.85, Math.min(0.85, (person.z - z) * 0.28));
    }
    if (f.stage === 'waitingGuest' && f.guestRoute?.length) {
      x += Math.max(-2.1, Math.min(0, (f.guestX - x) * 0.45));
      z += (f.guestZ - z) * 0.32;
    }
    target.set(x, 1.31 + v.position.y * 0.44, z);
  }
  const caption = $('#motionText');
  if (caption)
    caption.textContent = j.index + 1 + '/' + j.path.length + ' · ' + (serviceText(j) || steps[step(j)][1]);
  const meter = $('#followProgress');
  if (meter) {
    const fraction = j.staff < 0 || !j.duration ? 0 : Math.max(0, Math.min(1, 1 - j.left / j.duration));
    meter.style.width = ((j.index + fraction) * 100) / j.path.length + '%';
  }
}
function drawPin() {
  if (Handover.current()) {
    $('#pin').hidden = true;
    return;
  }
  const el = $('#pin'),
    v = tracking && vehicles.get(tracking);
  el.hidden = !v;
  if (!v) return;
  if (!v.visible) {
    el.hidden = true;
    return;
  }
  const [x, y] = project(v.position.x, v.position.y + 3.57, v.position.z);
  el.dataset.v = tracking;
  el.style.left = x + 'px';
  el.style.top = Math.max(bounds.top + 21, y) + 'px';
}
function renderTracking() {
  if (Handover.hud()) return;
  if (trialHUD()) return;
  const j = jobOf(tracking),
    el = $('#followbar');
  const follow = !!(tracking && j && !j.done);
  if (watching >= 0) {
    el.hidden = false;
    $('#feed').hidden = true;
    replace(
      '#followbar',
      '<button data-a="person" data-v="' +
        watching +
        '" class="followJob">' +
        icon('UserRound') +
        '<b>' +
        E(staff[watching].name) +
        '</b><span id="personAction">' +
        E(team[watching].mode) +
        '</span><small>' +
        E(staff[watching].role) +
        '</small></button>' +
        I('fit', 'X', 'Dừng theo dõi và xem toàn cảnh'),
    );
    return;
  }
  el.hidden = !follow;
  $('#feed').hidden = follow;
  if (!follow) return;
  if (j.flow.stage === 'stored') {
    replace(
      '#followbar',
      '<button class="followJob" data-a="depot" data-v="' +
        j.id +
        '">' +
        icon('Warehouse') +
        '<b>' +
        E(j.bike) +
        '</b><span>' +
        (j.release ? 'Chờ giao xe' : 'Kho B1 · Tự lái / Giao xe (K)') +
        '</span></button>' +
        I('track', 'X', 'Dừng theo dõi', 0),
    );
    return;
  }
  $('#pin').textContent = '#' + j.id + ' · ' + j.plate;
  $('#pin').title = 'Mở phiếu ' + j.plate;
  const detail = S.paused
    ? 'Tạm dừng'
    : (block(j) === 'Đang xử lý' || block(j) === serviceText(j)) && j.staff >= 0
      ? staff[j.staff].name
      : block(j) === serviceText(j)
        ? j.plate
        : block(j);
  replace(
    '#followbar',
    '<button data-a="job" data-v="' +
      j.id +
      '" class="followJob">' +
      icon('Locate') +
      '<b>' +
      E(j.bike) +
      '</b><span id="motionText">' +
      (j.index + 1) +
      '/' +
      j.path.length +
      ' · ' +
      E(serviceText(j) || steps[step(j)][1]) +
      '</span><small>' +
      E(detail) +
      '</small></button>' +
      I('track', 'X', 'Dừng theo dõi và xem toàn cảnh', 0) +
      '<div id="followProgress"></div>',
  );
}
