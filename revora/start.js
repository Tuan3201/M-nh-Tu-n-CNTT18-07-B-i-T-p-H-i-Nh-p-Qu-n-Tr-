if (Access) {
  initFlows();
  setup();
  if (!restored) {
    event(1, 'Gara sẵn sàng · Chọn khu vực để điều phối');
    order('full', 'Yamaha R3', '29A1-030.25');
  }
  render(true);
  initScene();
  goZone(Access.user.dept ?? 0);
  aim.copy(target);
  yaw = goalYaw;
  tilt = goalTilt;
  camera(1);
  Relay.start();
  if (Access.user.role === 'customer' || ((!location.hash || location.hash.startsWith('#hub/')) && !location.search.includes('classic')))
    Desk16.open();
  const direct = /^#zone-(\d+)$/.exec(location.hash);
  if (direct && zones[+direct[1]]) dispatch('zone', +direct[1]);
  if (Access.user.role === 'viewer') toast('Chế độ xem · Mô phỏng không lưu thay đổi.');

  let lastFrame = performance.now(),
    redraw = 0,
    saveAt = 0;
  function frame(t) {
    if (Center.active() && bootReady) {
      lastFrame = t;
      fpsStart = 0;
      requestAnimationFrame(frame);
      return;
    }
    if ($('#living18').open && Motor181.owner === 'garage') Motor181.stop('garage');
    if ($('#living18').open || (!Drive.opened && $('#lab17').open && $('#lab17').classList.contains('studio17'))) {
      lastFrame = t;
      requestAnimationFrame(frame);
      return;
    }
    if (bootReady && !Drive.opened && !Life17.active) Life17.ambient();
    if (Drive.opened) {
      if (!document.hidden) Drive.frame(t);
      lastFrame = t;
      requestAnimationFrame(frame);
      return;
    }
    if (document.hidden || t - lastFrame < (rd ? 14 : 30)) {
      requestAnimationFrame(frame);
      return;
    }
    let d = Math.max(0, Math.min(0.5, (t - lastFrame) / 1000));
    lastFrame = t;
    if (S.net) {
      Twin16.frame(d, Desk16.move, Desk16.allowDrive());
      camera(d);
      if (!Life17.active) updateStaffDetail();
      const localCam = Life17.frame(d);
      sampleGraphics(t);
      if (rd) rd.render(scene, localCam);
      else raster(null, localCam);
      if (!bootReady) {
        bootReady = true;
        $('#boot')?.remove();
        Center.restore();
        if (!location.hash) {
          const entry = new URLSearchParams(location.search);
          if (entry.get('drive') === '402') Drive.duel();
          else if (entry.get('drive') === '1000') Drive.showcase();
          else if (entry.get('customs') === '1') {
            const startCustom = () => {
              const button = document.querySelector('#modules17 [data-x="custom"]');
              if (button) button.click();
              else if (performance.now() < 16000) setTimeout(startCustom,150);
            };
            startCustom();
          }
        }
      }
      requestAnimationFrame(frame);
      return;
    }
    // Bước thời gian nhỏ giữ đúng thứ tự nâng, dắt và bàn giao khi tua nhanh.
    const n = Math.max(1, Math.ceil((d * S.speed) / 0.045));
    for (let i = 0; i < n; i++) {
      tick(d / n);
      runPlatforms(d / n);
      advanceLine(d / n);
      advanceTrials(d / n);
    }
    animateActors(d);
    if (liveGarage && S.shot === 'depot' && S.jobs[0]?.flow?.stage === 'stored' && S.jobs[0].flow.time > 2)
      S.jobs[0].release = true;
    if (liveGarage && S.jobs[0]?.done) {
      toggleDemo(true);
      return requestAnimationFrame(frame);
    }
    camera(d);
    updateStaffDetail();
    sampleGraphics(t);
    if (t > redraw) {
      render();
      redraw = t + 230;
    }
    if (t > saveAt) {
      if (dirty || active().length || S.meeting) save();
      saveAt = t + 1300;
    }
    if (rd) rd.render(scene, cam);
    else raster();
    if (!bootReady) {
      bootReady = true;
      document.getElementById('boot').remove();
      Center.restore();
    }
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) save();
    lastFrame = performance.now();
    fpsStart = 0;
  });
  if (preserveOldSession) toast('Không đọc được phiên cũ. Chạy tạm thời và giữ nguyên dữ liệu đã lưu.');
  window.addEventListener('pagehide', save);
  requestAnimationFrame(frame);
}
