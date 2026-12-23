// Phòng trưng bày sử dụng cùng hình học với 12 trưởng bộ phận.
// Mẫu dựng sẵn ở tư thế đứng, chia sẻ vật liệu với cảnh chính.
const Uniforms = (() => {
  const dialog = $('#uniforms'),
    draw = createRaster();
  const cam3 = new T.OrthographicCamera(-1.39, 1.39, 1.39, -1.39, 0.1, 40);
  let current = 0,
    angle = 0.27,
    hold = null;
  function repaint() {
    const canvas = dialog.querySelector('canvas');
    if (!canvas) return;
    const model = team[current * 3].uniform;
    cam3.position.set(8 * Math.sin(angle), 1.94, 8 * Math.cos(angle));
    cam3.lookAt(0, 1.16, 0);
    cam3.updateMatrixWorld();
    draw(model, cam3, canvas.getContext('2d'), canvas.width, canvas.height);
  }
  function showUnit(n) {
    current = (n + departments.length) % departments.length;
    angle = 0.27;
    const d = departments[current],
      person = staff[current * 3];
    dialog.style.setProperty('--tone', d.color);
    dialog.innerHTML = `<div class="row"><b>${icon(d.icon)} KV ${pad(current + 1)} / ${d.name}</b>
   <button type="button" data-look="close" aria-label="Đóng">${icon('X')}</button></div>
   <div class="lookStage"><button type="button" data-look="prev" aria-label="Phòng trước">${icon('ChevronLeft')}</button>
   <canvas width="500" height="500" aria-label="Mẫu đồng phục của ${d.name}. Kéo để xoay."></canvas>
   <button type="button" data-look="next" aria-label="Phòng tiếp theo">${icon('ChevronRight')}</button></div>
   <h2>${d.uniform}</h2>
   <div>${d.task} · ${person.name}</div><small>Kéo để xoay mẫu · Phím ← → để đổi phòng</small>
   <div class="swatches">${departments.map((x) => `<button type="button" data-look="${x.id}" title="${x.name}" aria-label="${x.name}" aria-pressed="${x.id === current}" style="--swatch:${x.color}"></button>`).join('')}</div>
   <div class="tools"><button type="button" data-look="go">${icon('Building2')} Mở phòng</button>
   <button type="button" data-look="follow">${icon('Eye')} Theo dõi nhân viên</button></div>`;
    const c = dialog.querySelector('canvas');
    c.onpointerdown = (e) => {
      c.setPointerCapture(e.pointerId);
      hold = e.clientX;
    };
    c.onpointermove = (e) => {
      if (hold !== null) {
        angle -= (e.clientX - hold) * 0.018;
        hold = e.clientX;
        repaint();
      }
    };
    c.onlostpointercapture = () => (hold = null);
    hold = null;
    if (!dialog.open) dialog.showModal();
    repaint();
  }
  dialog.onclick = (e) => {
    const b = e.target.closest('[data-look]');
    if (!b) return;
    const a = b.dataset.look;
    if (a === 'close') return dialog.close();
    if (a === 'go' || a === 'follow') {
      dialog.close();
      return a === 'go' ? dispatch('zone', current) : dispatch('watch', current * 3);
    }
    showUnit(a === 'prev' ? current - 1 : a === 'next' ? current + 1 : +a);
    dialog.querySelector('[data-look="' + a + '"]')?.focus({ preventScroll: true });
  };
  dialog.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      showUnit(current + (e.key === 'ArrowRight' ? 1 : -1));
    }
  };
  return { showUnit };
})();
