// Bản độ cá nhân dùng mã âm riêng, không chứa thông tin khách hoặc khóa phiếu.
const CustomGarage = (() => {
  const key = () => 'revora.custom.1.' + (window.REVORA_PREVIEW ? 'demo.' : 'local.') + Access.user.id;
  function build(model, mods, id = -999, stats = {}) {
    if (!Number.isInteger(model) || !BK_N[model] || !Number.isSafeInteger(id) || id > -999 ||
        !mods || typeof mods !== 'object' || Array.isArray(mods)) return null;
    const clean = {};
    for (const k of Object.keys(mods).sort()) {
      if (!Core17.validMod(k, mods[k])) return null;
      if (k === 'pipe' && Motor181.profiles[model].electric) continue;
      clean[k] = k === 'pipe' ? Core17.exhaust(mods[k]).id : mods[k];
    }
    const driveStats = {};
    for (const k of ['distance','peak','best']) driveStats[k] = Number.isFinite(stats?.[k]) && stats[k] > 0 ? stats[k] : 0;
    return { id, customRide:true, bike:BK_N[model], design:{model,trim:0}, mods:clean, driveStats };
  }
  function list() {
    try {
      const items = JSON.parse(localStorage.getItem(key()) || '[]');
      return items.map(x => build(x.model,x.mods,x.id,x.stats)).filter(v => v && v.id < -999);
    } catch { return []; }
  }
  function write(items) {
    localStorage.setItem(key(), JSON.stringify(items.map(v => ({
      id:v.id, model:v.design.model, mods:v.mods, stats:v.driveStats
    }))));
  }
  const same = (a,b) => a.design.model === b.design.model && JSON.stringify(a.mods) === JSON.stringify(b.mods);
  function save(v) {
    const rows = list();
    const old = rows.find(x=>same(x,v));
    if (old) return old;
    if(rows.length>=2000) throw Error('Kho đầy.');
    const copy = build(v.design.model,v.mods,-Date.now(),v.driveStats);
    while (rows.some(x=>x.id===copy.id)) copy.id--;
    write([copy,...rows]);
    return copy;
  }
  function update(v, remove = false) {
    const rows = list(), i = rows.findIndex(x=>x.id===v.id);
    if (i < 0) return;
    if (remove) rows.splice(i,1);
    else rows[i].driveStats = v.driveStats;
    write(rows);
  }
  const pipeName = v => Motor181.profiles[v.design.model].electric ? 'Điện' :
      'Pô ' + (Core17.exhaust(v.mods?.pipe)?.name || 'zin');
  const label = v => (v.id === -999 ? 'Bản thử' : '#' + String(-v.id).slice(-5)) + ' · ' + pipeName(v);
  // Chỉ chuyển cấu hình, màu và thống kê cá nhân. Không xuất thông tin người dùng hay phiếu.
  function exportData() {
    return JSON.stringify({format:'revora-garage',version:1,bikes:list().map(v=>({
      bike:v.bike,mods:v.mods,stats:v.driveStats
    }))},null,2);
  }
  function importData(text) {
    if (text.length>2000000) throw Error('Tệp quá lớn.');
    const obj=JSON.parse(text);
    if (obj?.format!=='revora-garage'||obj.version!==1||!Array.isArray(obj.bikes)||obj.bikes.length>2000)
      throw Error('Định dạng tệp không đúng.');
    // Lỗi đọc phải dừng trước khi thay đổi kho, kể cả khi bộ nhớ bị chặn.
    const prior=JSON.parse(localStorage.getItem(key()) || '[]');
    const rows=list(), n=rows.length;
    if (!Array.isArray(prior) || prior.length!==n) throw Error('Kho hiện tại không hợp lệ.');
    let id=-Date.now();
    for(const x of obj.bikes) {
      const model=BK_N.indexOf(x?.bike);
      if(model<0 || (Motor181.profiles[model].electric && x.mods?.pipe)) throw Error('Mẫu xe không hợp lệ.');
      while(rows.some(v=>v.id===id)) id--;
      const v=build(model,x.mods,id--,x.stats);
      if(!v) throw Error('Cấu hình không hợp lệ.');
      if(!rows.some(other=>same(other,v))) rows.push(v);
    }
    if (rows.length>2000) throw Error('Kho đã đầy.');
    if (rows.length>n) write(rows);
    return {added:rows.length-n,skipped:obj.bikes.length-(rows.length-n)};
  }
  return {build, list, save, update, same, pipeName, label,key,exportData,importData};
})();
// Kho chờ giao và chế độ tự lái hoạt động độc lập với đồng hồ điều phối.
const Drive = (() => {
  const root = $('#driveApp'),
    RG = RoadGame,
    rasterBike = createRaster(),
    local = (s) => root.querySelector(s);
  const pad = (n) => String(n).padStart(2, '0');
  const modelCam = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 80);
  const preview = document.createElement('canvas'),
    surface = preview.getContext('2d');
  const choices = BK_N.map((bike, model) => ({
    bike,
    design: { model, trim: 0 },
    id: -(model + 1),
    plate: 'RV / ' + pad(model + 1),
  }));
  const litreBikes = choices.filter(v => Motor181.profiles[v.design.model].litre)
    .sort((a,b) => RG.specs[b.design.model].top - RG.specs[a.design.model].top);
  let selected,
    mode = '',
    player = null,
    manual = true,
    last = 0,
    turn = 0.61,
    mesh3,
    locked = false,
    high = false,
    muted = false,
    litres = false,
    paused = false,
    confirming = false,
    prevTime = 0;
  let keys = new Set(),
    touches = new Map();
  const store = () => active().filter((j) => j.flow.stage === 'stored');
  const tuned = v => v.mods ? Core17.tune(RG.specs[v.design.model],v.mods) : RG.specs[v.design.model];
  const paint = (j) =>
    j.mods?.paint ? parseInt(j.mods.paint.slice(1),16) :
    j.factoryPaint ??
    (j.design.trim
      ? coachColors[(j.design.trim + j.design.model) % coachColors.length]
      : bodyStyles[j.design.model].paint);
  const color = (j) => '#' + paint(j).toString(16).padStart(6, '0');
  const stats = (j) =>
    j.id > 0 || j.customRide
      ? (j.driveStats ??= { distance: 0, peak: 0 })
      : ((S.practice ??= {})[j.id] ??= { distance: 0, peak: 0 });
  function make() { mesh3=modelFor(selected); }
  function modelFor(selected) {
    const { model, trim } = selected.design,
      base = new T.Group(),
      lean = group(base);
    const { body, wheels } = bikeBody(lean, model, trim, paint(selected), true, selected.mods);
    merge(body);
    const pilot = group(lean),
      rider = makeRider(pilot, paint(selected), 0);
    const brake = box(lean, -1.15, 1.14, 0, 0.09, 0.11, 0.37, light(0xff3922));
    return { base, lean, wheels, pilot, rider, brake };
  }
  function drawModel(size, angle, elevation, p, modelMesh=mesh3) {
    const { base, lean, wheels, pilot, rider, brake } = modelMesh;
    pilot.visible = !!p;
    brake.visible = !!p?.brake;
    lean.rotation.x = p ? p.lean : 0;
    for (const w of wheels) w.rotation.z = p ? -p.spin / bodyStyles[p.id].radius : 0;
    wheels[1].rotation.y = p ? -p.steer * 0.27 : 0;
    if (p) {
      poseCustomer(rider, { stage: 'ride', off: 0, driveSpeed: Math.abs(p.speed), time: p.time }, 0);
      const tuck = RG.clamp(Math.abs(p.speed) / 42, 0, 1);
      rider.torso.rotation.z -= 0.25 * tuck;
      rider.head.position.x += 0.2 * tuck;
      rider.head.position.y -= 0.18 * tuck;
      rider.head.rotation.y = -p.steer * 0.33;
      rider.head.rotation.x = p.lean * 0.36;
      rider.head.position.z = p.lean * 0.14;
      rider.torso.position.z = p.lean * 0.08;
    }
    if (preview.width !== size) preview.width = preview.height = size;
    const a = p ? 2.22 : 2.15;
    modelCam.left = -a;
    modelCam.right = a;
    modelCam.top = a;
    modelCam.bottom = -a;
    let y = p ? 1.22 : 0.91;
    modelCam.position.set(
      12 * Math.sin(angle) * Math.cos(elevation),
      y + 12 * Math.sin(elevation),
      12 * Math.cos(angle) * Math.cos(elevation),
    );
    modelCam.lookAt(0, y, 0);
    modelCam.updateProjectionMatrix();
    modelCam.updateMatrixWorld();
    rasterBike(base, modelCam, surface, size, size);
  }
  const button = (a, label, cl = '') =>
    '<button type="button" data-drv="' + a + '" class="' + cl + '">' + label + '</button>';
  const seconds = (t) => Math.floor(t / 60) + ':' + pad(Math.floor(t) % 60) + '.' + (Math.floor(t * 10) % 10);
  // Mở đúng xe trên phiếu V16. Việc nhận xe vẫn do chủ xe xác nhận.
  function testRide(j, timed, runway = false) {
    if (root.open || !S.net || j?.flow.stage !== 'stored') return false;
    selected = j;
    j.driveStats = { distance: 0, peak: 0 };
    make();
    root.showModal();
    start(timed, runway);
    return true;
  }
  let drafts = [], pendingRemoval = false;
  function custom(v, sprint = false) {
    drafts = CustomGarage.list();
    if (v) {
      selected = drafts.find(x=>CustomGarage.same(x,v)) || v;
      if (selected === v) drafts.unshift(v);
    } else selected = drafts[0];
    if (!selected) return false;
    manual = litres = confirming = pendingRemoval = false;
    prevTime = 0;
    if (!root.open) root.showModal();
    if (sprint) { make(); start(false,true); }
    else garage();
    return true;
  }
  let duelA, duelB, duelModels=[], duelGhost=false, challenge=null, rotation=0, raceScroll=0;
  const story = v=>v.bike+(v.customRide ? ' · '+CustomGarage.label(v) : ' · Zin');
  function duel(seed=null, message='') {
    if(!root.open) {root.showModal();duelA=duelB=null;duelGhost=false;raceScroll=0;}
    if (mode==='duel') raceScroll=local('.race19').scrollTop; else raceScroll=0;
    mode='duel'; challenge=null; player=null; paused=false; clearControls(); silence();
    const saved=CustomGarage.list();
    const options=[...saved,...choices];
    if(seed) {
      duelA=seed;
      duelB=seed.customRide ? choices[seed.design.model] : choices[seed.design.model===29?24:29];
      duelGhost=false;
    }
    if(duelA?.id===-999) options.unshift(duelA);
    const match = v => options.find(x=>x.id===v?.id);
    duelA=match(duelA)||saved[0]||choices[29];
    duelB=match(duelB)||choices[duelA.customRide?duelA.design.model:duelA.design.model===29?24:29];
    const best=Race19.record(duelA);
    if(!best) duelGhost=false;
    const B=duelGhost ? duelA : duelB;
    duelModels=[modelFor(duelA),modelFor(B)];
    const sims=[Race19.simulate(duelA),duelGhost?best:Race19.simulate(B)];
    const money=n=>n.toLocaleString('vi-VN')+' đ';
    function card(v,i) {
      const sp=tuned(v), sim=sims[i], tag=i?'B':'A';
      return '<article class="lane19 lane'+tag+'"><div class="line19"><b>'+tag+'</b>'+
        '<select aria-label="Xe '+tag+'" id="pick19'+tag+'" '+(i&&duelGhost?'disabled':'')+'>'+
        options.map(x=>'<option value="'+x.id+'" '+(v.id===x.id?'selected':'')+'>'+E(story(x))+'</option>').join('')+
        '</select></div><div class="stand19"><canvas width="464" height="310" aria-label="Mô hình xe '+tag+'"></canvas>'+
        '<small>'+ (i ? (duelGhost?'KỶ LỤC CỦA BẠN':'ĐỐI THỦ TỰ ĐỘNG') : 'BẠN LÁI') +'</small></div>'+
        '<div class="line19 info19"><strong>'+E(CustomGarage.pipeName(v))+'</strong>'+button('hear'+tag,'Nghe máy','ghost')+'</div>'+
        '<dl>'+[['0–100 km/h',Race19.clock(sim.hundred)],['402 m',Race19.clock(sim.time)],['Giới hạn',sp.top+' km/h'],['Giá đồ độ',money(Core17.prices(v.mods))]].map(([key,val])=>'<div><dt>'+key+'</dt><dd>'+val+'</dd></div>').join('')+'</dl></article>';
    }
    const delta=sims[0].time-sims[1].time;
    root.innerHTML='<section class="race19"><div class="raceInner19">'+
      '<div class="topRace19"><div><small>REVORA MOTO　 /　 V19</small><h2>Đua thẳng 402 m</h2></div>'+button('close',$('#lab17').open?'Về CUSTOMS':'Về gara','ghost')+'</div>'+
      '<div class="tools19">'+button('pair19','So hai xe',duelGhost?'ghost':'lime')+
      (best?button('ghost19','Đua với kỷ lục · '+Race19.clock(best.time),duelGhost?'lime':'ghost'):'<span>Hoàn thành lượt đầu để mở bóng đua.</span>')+
      '</div><div class="pair19">'+card(duelA,0)+card(B,1)+'</div>'+
      '<div class="go19"><div><b>'+(Math.abs(delta)<.001?'Hai xe ngang thời gian':(delta<0?'Xe A':'Xe B')+' nhanh hơn '+Race19.clock(Math.abs(delta)))+'</b><p>'+(duelGhost?'So lượt tiêu chuẩn của A với lượt tốt nhất đã lưu.':'Dự tính khi giữ ga liên tục và không tăng tốc bằng Shift.')+'</p></div>'+
      button('launch19','Xuất phát 402 m','lime')+'</div>'+
      '<p class="tips19">Giữ W hoặc nút Ga để bắt đầu. Nhấn Shift khi thanh báo chuyển xanh ở 20–55 m và 140–190 m. Xe tự giữ làn.</p>'+
      '<footer><div><strong>Kho xe độ · '+saved.length+'</strong><p>Chuyển xe và thống kê bằng tệp JSON. Bản trùng được bỏ qua. Bóng đua lưu riêng trên máy.</p></div>'+
      button('out19','Xuất kho','ghost')+button('in19','Nhập kho','ghost')+'<input type="file" accept=".json,application/json" hidden id="file19"></footer>'+
      '<p id="msg19" role="status">'+E(message)+'</p></div></section>';
    local('.race19').scrollTop=raceScroll;
    for (const side of ['A','B']) local('#pick19'+side).onchange=e=>{
      const v=options.find(x=>x.id===+e.target.value);
      if(side==='A') duelA=v; else duelB=v;
      duel();
    };
    local('#file19').onchange=async e=>{
      const file=e.target.files[0];
      if(!file) return;
      try {
        if(file.size>2000000) throw Error();
        const contents=await file.text();
        if(!root.open || mode!=='duel' || !e.target.isConnected) return;
        const r=CustomGarage.importData(contents);
        duel(null,'Đã thêm '+r.added+' xe · Bỏ qua '+r.skipped+' bản trùng.');
      } catch { if(local('#msg19')) local('#msg19').textContent='Nhập thất bại. Kiểm tra tệp kho REVORA (tối đa 2 MB) và dung lượng trống.'; }
    };
    last=0;
    showPair(0);
  }
  function showPair(dt) {
    rotation+=dt*.35;
    duelModels.forEach((mesh,i)=>{
      drawModel(464,.31+Math.sin(rotation)*.68,.2,null,mesh);
      const g=local(i?'.laneB canvas':'.laneA canvas').getContext('2d');
      g.clearRect(0,0,464,310);g.drawImage(preview,0,-85);
    });
  }
  function startDuel(ghost=duelGhost) {
    selected=duelA; manual=litres=false;
    const best=ghost && Race19.record(duelA);
    duelGhost=!!best;
    const rival=duelGhost?duelA:duelB;
    challenge={r:Race19.fresh(),ref:best||Race19.simulate(rival),rival,mesh:modelFor(rival),carry:0};
    make();
    start(false,true);
    player.drag19=true;player.x=9;
    const hud=local('#raceHud');
    hud.classList.add('dash19');
    local('.gameTop small').textContent='REVORA　/　402 M';
    local('[data-drv="return"]').textContent='Chọn xe';
    local('[data-drv="reset"]').textContent='Đua lại';
    local('.driveTips').textContent='W / ↑  Ga　　　 Shift  Tăng tốc khi sáng xanh　　　 S  Phanh　　　 Esc  Dừng';
    local('.tach small:last-child').textContent='TĂNG TỐC  /  SHIFT';
    local('[data-drv="boost"]').textContent='Shift';
    local('[data-drv="gas"]').textContent='Ga';
    local('.dMap').insertAdjacentHTML('afterend','<div id="track19"><div><span>Bạn</span><span id="gap19"></span></div><progress max="402" value="0"></progress><progress max="402" value="0"></progress><div><span>'+E(duelGhost?'Bóng đua':rival.bike)+'</span><span id="clock19"></span></div></div>');
  }
  function steps19(p,k,d) {
    challenge.carry+=d;
    while(challenge.carry>=.01 && !p.finish) {
      Race19.step(p,challenge.r,k);
      challenge.carry-=.01;
    }
  }
  function racerFrame(mesh,p,angle,elevation) {
    // Đường thẳng có góc máy cố định. Chỉ vẽ lại khi tư thế hoặc góc nhìn thay đổi.
    const key=[Math.round(angle*14),Math.round(elevation*14),Math.min(8,Math.floor(p.speed/5)),!!p.brake].join('/');
    if (mesh.pose19!==key) {
      drawModel(300,angle,elevation,p,mesh);
      if (!mesh.image19) {
        mesh.image19=document.createElement('canvas');
        mesh.image19.width=mesh.image19.height=300;
      }
      const ctx=mesh.image19.getContext('2d');
      ctx.clearRect(0,0,300,300);
      ctx.drawImage(preview,0,0);
      mesh.pose19=key;
    }
    return mesh.image19;
  }
  function pace19(p,ctx,pos,high) {
    const {r,ref,rival,mesh}=challenge;
    const t=r.time||r.ticks/100, b=Race19.position(ref,t);
    const diff=b-p.travel,back=high?15.4:10.95,depth=back+diff;
    const zone=Race19.zone(p.travel),ready=zone && !(r.used&zone);
    const bars=local('#track19').querySelectorAll('progress');
    bars[0].value=p.travel;bars[1].value=b;
    local('#clock19').textContent=Race19.clock(t);
    local('#gap19').textContent=(diff>0?'Sau ':'Trước ')+Math.abs(diff).toFixed(1)+' m';
    const gate=local('#nextGate');
    gate.classList.toggle('ready19',!!ready);
    gate.textContent=!r.ticks?'Giữ W hoặc Ga để xuất phát':ready?'NHẤN SHIFT':r.pulse?'ĐANG TĂNG TỐC':Math.ceil(402-p.travel)+' m · '+(p.travel<20?'Shift ở 20 m':p.travel<140?'Shift ở 140 m':'Về đích');
    if(depth<3||depth>235) return;
    const scale=pos.scale*back/depth;
    const angle=Math.atan((high?7.85:4.48)/depth);
    const speed=t<ref.time?(Race19.position(ref,t+.05)-b)/.05:0;
    const g={id:rival.design.model,lean:0,spin:b,steer:0,speed,time:t};
    const rivalImage=racerFrame(mesh,g,-Math.PI/2+Math.atan2(4,depth),angle);
    ctx.save();
    const x=pos.x-4*scale,y=pos.y+((high?7.85:4.48)*(scale-pos.scale));
    ctx.translate(x,y);ctx.globalAlpha=duelGhost ? .55 : 1;
    ctx.fillStyle=duelGhost?'#74faff':'#ff813b';
    ctx.beginPath();ctx.ellipse(0,0,.58*scale,.22*scale,0,0,Math.PI*2);ctx.fill();
    ctx.drawImage(rivalImage,-2.22*scale,-(2.22+1.22*Math.cos(angle))*scale,4.44*scale,4.44*scale);
    ctx.restore();
  }
  function results19(el,p) {
    const {r,ref}=challenge, delta=r.time-ref.time;
    const label=Math.abs(delta)<.001?'Hòa':(delta<0?'Thắng ':'Chậm hơn ')+Race19.clock(Math.abs(delta));
    const report=Race19.finish(selected,r);
    el.innerHTML='<div class="result19"><small>402 M　 /　 '+E(selected.bike)+'</small><h2>'+label+'</h2>'+
      '<p>Bạn · '+Race19.clock(r.time)+'　 /　 '+(duelGhost?'Kỷ lục':'Xe B')+' · '+Race19.clock(ref.time)+'</p>'+
      '<p>0–100 km/h · '+Race19.clock(r.hundred)+'　 /　 Đỉnh · '+Math.round(p.peak)+' km/h</p><strong>'+report+'</strong><br>'+
      button('retry','Đua lại','ghost')+(Race19.record(selected)?button('challenge19','Đua với kỷ lục','lime'):'')+button('return','Chọn xe','ghost')+'</div>';
  }
  function showcase() {
    if (root.open) return;
    manual = false;
    litres = true;
    selected = litreBikes[0];
    prevTime = 0;
    confirming = false;
    root.showModal();
    garage();
  }
  function open(id = 0) {
    litres = false;
    const list = store();
    if (!list.length && !root.open) return showcase();
    manual = !!list.length;
    selected = list.find((j) => j.id === id) || list[0] || choices[0];
    if (!root.open) root.showModal();
    prevTime = 0;
    confirming = false;
    garage();
  }
  function garage() {
    clearControls();
    mode = 'garage';
    player = null;
    paused = false;
    silence();
    last = 0;
    turn = 0.61;
    make();
    const j = selected,
      m = j.design.model,
      sp = tuned(j),
      list = j.customRide ? drafts : manual
        ? store()
        : litres
          ? litreBikes
          : choices,
      record = stats(j);
    const play = !j.release && !j.held;
    root.innerHTML = `<div class="depWrap">
    <div class="depHdr"><b><i>R</i> REVORA <em>DRIVE</em></b>${button('close', $('#lab17').open ? 'Về CUSTOMS' : 'Về gara', 'ghost') + (S.net ? '' : button('floor', 'Sơ đồ B1', 'lime'))}</div>
    <section class="depLeft">
     <div class="depotTitle"><small>${manual ? 'TẦNG B1' : 'XE TẬP'} &nbsp; / &nbsp; REVORA MOTO</small><h2>${j.customRide ? 'Xe độ' : litres ? '1000cc' : manual ? 'Kho xe' : 'Lái thử'}</h2></div>
     <div class="depSwitch">${S.net ? '' : button('stored', 'Kho · ' + store().length, manual ? 'sel' : '')}${button('sample', 'Tất cả · ' + choices.length, manual || litres || j.customRide ? '' : 'sel')}${button('litres', '1000cc · ' + litreBikes.length, litres ? 'sel' : '')}</div>
     <div class="vault183">${button('compare19','Đua 402 m','lime')}</div>
     <div class="vault183">${button('vault', 'Kho xe độ · '+CustomGarage.list().length,j.customRide ? 'sel' : 'ghost')}${j.customRide ? (j.id === -999 ? button('storeMod','Lưu xe','lime') : button('dropMod',pendingRemoval ? 'Xác nhận xóa' : 'Xóa xe','ghost')) : ''}</div>
     <select id="depSelect182"  aria-label="Chọn xe chạy thử">${list.map(v => '<option value="' + v.id + '"' + (v===j ? ' selected' : '') + '>' + E(v.bike) + ' · ' + (manual ? E(v.plate) : (v.customRide ? CustomGarage.label(v)+' · ' : '') + tuned(v).top + ' km/h') + '</option>').join('')}</select>
     <div class="depList">${list.map((v) => button('pick' + v.id, `<i style="background:${color(v)}"></i><span>${E(v.bike)}<small>${manual ? E(v.plate) + ' · Ô ' + pad(v.flow.slot + 1) : v.customRide ? CustomGarage.label(v) : bodyStyles[v.design.model].label}</small></span><strong>${tuned(v).top}</strong>`, v === j ? 'current' : '')).join('')}</div>
     ${S.net ? '' : liveGarage ? '<p>Phiên demo tự giao sau 90 giây mô phỏng.</p>' : button('auto', 'Tự giao sau 90 giây mô phỏng &nbsp; ' + (S.autoReturn ? 'BẬT' : 'TẮT'), 'autoDep')}
     <p>${S.net ? 'Xe tập hoạt động riêng với hồ sơ khách.' : 'Ca gara tạm dừng khi mở kho và khi lái.'}</p>
    </section>
    <section class="depShow">
     <div class="depName"><small>${j.customRide ? CustomGarage.label(j) : manual ? 'Ô ' + pad(j.flow.slot + 1) + ' &nbsp; / &nbsp; ' + E(j.plate) : 'XE TẬP &nbsp; / &nbsp; ' + pad(m + 1)} &nbsp; · &nbsp; ${bodyStyles[m].label.toUpperCase()}</small>
     <h2>${E(j.bike)}</h2><div class="engine181"><span>${Motor181.profiles[m].label}</span>${button('listen', '▶ Nghe thử', 'ghost')}<label>Âm lượng <input id="volume181" aria-label="Âm lượng động cơ" type="range" min="0" max="100" value="${Math.round(Motor181.volume * 100)}"></label></div></div>
     <div class="depStage"><div class="depRing"></div><canvas id="depPreview" aria-label="Mô hình xe, kéo để xoay"></canvas></div>
     <div class="depData">
      <div class="depSpecs"><span><strong>${sp.top}</strong> km/h<small>Tối đa mô phỏng</small></span><span><strong>${sp.acc.toFixed(1)}</strong> m/s²<small>Gia tốc đầu</small></span><span><strong>${(record.distance / 1000).toFixed(2)}</strong> km<small>Đã chạy</small></span><span><strong>${record.best ? seconds(record.best) : '—'}</strong><small>Kỷ lục 7 cổng</small></span></div>
      <div class="depButtons">${play ? button('free', '▶ &nbsp; Tự lái', 'lime') + button('sprint', 'Đường thử 2,3 km', 'ghost') + button('race', '7 cổng', 'ghost') : ''}${manual ? (j.release ? button('undo', 'Hủy lệnh giao', 'ghost') : j.held ? '<b>Phiếu đang tạm giữ</b>' : button('send', confirming ? 'Xác nhận giao' : 'Giao xe', 'handoff')) : ''}${confirming ? button('cancel', 'Hủy', 'ghost') : ''}${!S.net && !manual && !selected.customRide && !liveGarage && Access.can('roadDemo') ? button('pilot', 'Nhân viên chạy thử', 'ghost') : ''}</div>
      <p id="depTip">${j.customRide ? (pendingRemoval ? 'Bấm xác nhận để xóa bản độ này. ' + button('cancelDrop','Hủy','ghost') : Core17.prices(j.mods).toLocaleString('vi-VN') + ' đ · ' + (Object.keys(j.mods).map(k=> k==='pipe' ? CustomGarage.pipeName(j) : Core17.catalog[k][0]).join(', ') || 'Xe nguyên bản') + ' · Đỉnh ' + Math.round(record.peak) + ' km/h') : confirming ? 'Giao xe sẽ kết thúc quyền lái xe này.' : j.release ? 'Xe đang chờ thang nâng. Về gara để tiếp tục.' : manual ? 'Thông số mô phỏng · Trả xe về kho trước khi giao.' : 'Đây là xe tập. Xe của khách sẽ vào kho sau khi hoàn tất dịch vụ.'}</p>
     </div>
    </section></div>`;
    local('#depSelect182').onchange = e => action('pick' + e.target.value);
    const c = local('#depPreview');
    local('#volume181').oninput = (e) => Motor181.setVolume(+e.target.value / 100);
    let prev = null;
    locked = false;
    c.onpointerdown = (e) => {
      c.setPointerCapture(e.pointerId);
      prev = e.clientX;
      locked = true;
    };
    c.onpointermove = (e) => {
      if (prev !== null) {
        turn += (e.clientX - prev) * 0.012;
        prev = e.clientX;
      }
    };
    c.onlostpointercapture = () => {
      prev = null;
      locked = false;
    };
    const row = local('.current');
    if (row) row.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function close() {
    if (player) commit();
    mode = '';
    challenge=null; duelModels=[];
    player = null;
    clearControls();
    silence();
    root.close();
    mark();
    save();
    if (S.net) {
      if (selected?.id > 0 && selected?.driveStats?.distance > 1)
        Desk16.saveTrial(selected.id, selected.driveStats);
    } else render(true);
  }
  function commit() {
    const r = stats(selected);
    r.distance += Math.max(0, player.travel - prevTime);
    prevTime = player.travel;
    r.peak = Math.max(r.peak, player.peak);
    if (player.timed && !player.runway && player.finish && (!r.best || r.best > player.finish)) r.best = player.finish;
    if (selected.customRide) {
      try { CustomGarage.update(selected); } catch { toast('Không lưu được kỷ lục trên thiết bị này.'); }
      return;
    }
    mark();
    save();
  }
  function start(timed, runway = false) {
    silence();
    if (selected.release || selected.held || (selected.id > 0 && !store().includes(selected))) return;
    player = RG.create(selected.design.model, timed, runway);
    if (selected.mods) player.spec = Core17.tune(player.spec, selected.mods);
    player.night = S.night;
    prevTime = 0;
    mode = 'ride';
    last = 0;
    paused = false;
    clearControls();
    confirming = false;
    root.innerHTML = `<canvas id="driveScene" aria-label="Lái xe trong thành phố"></canvas>
    <div id="raceHud">
     <div class="gameTop"><div><small>REVORA &nbsp; / &nbsp; ${runway ? 'ĐƯỜNG THỬ' : timed ? 'THỬ THÁCH' : 'TỰ DO'}</small><b>${E(selected.bike)}${selected.mods?.pipe ? ' · ' + CustomGarage.pipeName(selected) : ''}</b></div>
      <div>${button('sound', muted ? 'Bật âm' : 'Tắt âm')}${button('light', player.night ? 'Bật ngày' : 'Bật đêm')}${button('cam', 'Góc nhìn')}${button('reset', 'Về làn')}${button('pause', 'Tạm dừng')}${button('return', 'Về kho', 'lime')}</div></div>
     <div id="nextGate"></div><div id="driveMsg"></div>
     <div class="dMap"><canvas width="360" height="360" id="driveMap"></canvas><b id="district"></b></div>
     <div class="tach"><span id="gear">N</span><b id="kmh">000</b><span>KM/H</span><div><i id="rev"></i></div><small id="soundRev181"></small><br><small id="trip"></small><div><i id="energy"></i></div><small>TĂNG TỐC &nbsp; / &nbsp; SHIFT</small></div>
     <div class="driveTips"><b>W S</b> Ga / Phanh, lùi &nbsp; <b>A D</b> Rẽ &nbsp; <b>Space</b> Phanh gấp &nbsp; <b>C</b> Góc nhìn &nbsp; <b>R</b> Về làn &nbsp; <b>Esc</b> Dừng</div>
     <div class="driveTouch"><div>${button('left', '◀')}${button('right', '▶')}</div><div>${button('boost', '⚡')}${button('stop', 'Phanh')}${button('reverse', '▼')}${button('gas', '▲', 'lime')}</div></div>
     <div id="pauseBox" hidden></div>
    </div>`;
    for (const el of root.querySelectorAll('.driveTouch button')) {
      el.onpointerdown = (e) => {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        touches.set(e.pointerId, el.dataset.drv);
        el.classList.add('pressed');
      };
      el.onlostpointercapture = (e) => {
        touches.delete(e.pointerId);
        el.classList.remove('pressed');
      };
    }
    if (!muted) audioStart();
  }
  function pause(on = true) {
    if (mode !== 'ride') return;
    paused = on;
    clearControls();
    silence();
    last = 0;
    const el = local('#pauseBox');
    el.hidden = !paused;
    if (!on) {
      if (!muted) audioStart();
      return;
    }
    const p = player;
    const victory = p.finish > 0,
      record = stats(selected);
    const best = victory && (!record.best || p.finish < record.best);
    commit();
    if (challenge && victory) return results19(el,p);
    el.innerHTML = `<div><small>REVORA &nbsp; / &nbsp; ${E(selected.bike)}</small>
    <h2>${victory ? (player.runway ? 'Đỉnh tốc độ · ' + Math.round(p.peak) + ' km/h' : (best ? 'Kỷ lục mới' : 'Về đích') + ' · ' + seconds(p.finish)) : 'Tạm dừng'}</h2>
    <p>${(p.travel / 1000).toFixed(2)} km &nbsp; · &nbsp; ${Math.round(p.peak)} km/h &nbsp; · &nbsp; ${p.collisions} lần va chạm</p>
    <p>${p.runway ? 'Đường thử 2,3 km · Giữ W để tăng ga. M bật hoặc tắt âm thanh.' : p.timed ? 'Qua 7 cổng xanh theo thứ tự. Mỗi lần va chạm cộng 2 giây.' : 'Đi tự do trên các đại lộ. Theo dõi xe khác trên bản đồ góc trái.'}</p>
    <p>W / ↑ tăng ga · S / ↓ phanh và lùi · A D / ← → đánh lái<br>Shift tăng tốc · Space phanh gấp · R về làn · C đổi camera</p>
    ${victory ? '' : button('resume', 'Tiếp tục', 'lime')}${button('retry', 'Chạy lại', 'ghost')}${button('return', 'Về kho', 'ghost')}</div>`;
  }
  function action(a) {
    if (a === 'compare19') return duel(manual ? choices[selected.design.model] : selected);
    if (mode==='duel') {
      if(a==='pair19'||a==='ghost19') {duelGhost=a==='ghost19';return duel();}
      if(a==='launch19') return startDuel();
      if(a==='hearA'||a==='hearB') {
        const v=a==='hearA'||duelGhost?duelA:duelB;
        return Motor181.sample(v.design.model,v.mods?.pipe);
      }
      if(a==='in19') return local('#file19').click();
      if(a==='out19') {
        if(!CustomGarage.list().length) {local('#msg19').textContent='Lưu xe từ CUSTOMS trước khi xuất kho.';return;}
        const url=URL.createObjectURL(new Blob([CustomGarage.exportData()],{type:'application/json'}));
        const link=document.createElement('a');
        link.href=url; link.download='REVORA-Kho-xe-V19.json';root.appendChild(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),30000);return;
      }
    }
    if(challenge && mode==='ride') {
      if(a==='reset'||a==='retry'||a==='challenge19') {commit(); return startDuel(a==='challenge19'||duelGhost);}
      if(a==='return') {commit();return duel();}
    }
    if (a === 'floor') {
      close();
      dispatch('b1List');
      return;
    }
    if (a === 'close') return close();
    if (a === 'pilot' && !S.net && !manual && !selected.customRide && !liveGarage && Access.can('roadDemo')) {
      const m = selected.design.model;
      close();
      toggleDemo(false, true, m);
      return;
    }
    if (a !== 'dropMod') pendingRemoval = false;
    if (a === 'vault') {
      if (!custom()) local('#depTip').textContent = 'Kho trống. Vào CUSTOMS, chọn phụ kiện rồi nhấn Lưu vào kho.';
      return;
    }
    if (a === 'cancelDrop') return garage();
    if ((a === 'dropMod' || a === 'storeMod') && selected.customRide) {
      try {
        if (a === 'storeMod') return custom(CustomGarage.save(selected));
        if (!pendingRemoval) { pendingRemoval = true; return garage(); }
        pendingRemoval = false;
        CustomGarage.update(selected,true);
        if (!custom()) action('litres');
      } catch { local('#depTip').textContent = 'Không thể cập nhật kho. Kiểm tra bộ nhớ trình duyệt.'; }
      return;
    }
    if (a === 'listen') {
      const b = local('[data-drv=listen]');
      const done = () => {
        b.textContent = '▶ Nghe thử';
        b.classList.remove('playing181');
      };
      if (Motor181.owner === 'sample') {
        Motor181.stop('sample');
        done();
        return;
      }
      try {
        if (!Motor181.sample(selected.design.model, selected.mods?.pipe, done)) throw Error();
        b.textContent = '■ Dừng';
        b.classList.add('playing181');
      } catch {
        done();
        local('#depTip').textContent = 'Trình duyệt chưa bật Web Audio.';
      }
      return;
    }
    if (a === 'sample' || a === 'stored' || a === 'litres') {
      if (S.net && a === 'stored') return;
      if (a === 'stored' && !store().length) {
        local('#depTip').textContent =
          'Chưa có xe chờ giao. Nhấn Về gara để tiếp tục dịch vụ hoặc chọn xe tập.';
        return;
      }
      litres = a === 'litres';
      manual = a === 'stored';
      selected = manual ? store()[0] : litres ? litreBikes[0] : choices[0];
      confirming = false;
      return garage();
    }
    if (a.startsWith('pick')) {
      selected = (selected.customRide ? drafts : manual ? store() : choices).find((j) => j.id === +a.slice(4)) || selected;
      confirming = false;
      return garage();
    }
    if (a === 'auto') {
      S.autoReturn = !S.autoReturn;
      mark();
      save();
      return garage();
    }
    if (a === 'cancel') {
      confirming = false;
      return garage();
    }
    if (a === 'undo') {
      selected.release = false;
      mark();
      save();
      return garage();
    }
    if (a === 'send') {
      if (!confirming) {
        confirming = true;
        return garage();
      }
      if (!store().includes(selected) || selected.held) return;
      selected.release = true;
      event(where(selected), selected.plate + ' · Đã yêu cầu xuất kho', selected.id);
      close();
      if (tracking !== selected.id) dispatch('track', selected.id);
      toast(S.paused ? 'Đã đặt lệnh giao. Tiếp tục mô phỏng để xuất kho.' : 'Đã đặt lệnh giao xe');
      return;
    }
    if (a === 'free' || a === 'race' || a === 'sprint') return start(a === 'race', a === 'sprint');
    if (!player) return;
    if (a === 'pause' || a === 'resume') {
      if (!player.finish) pause(!paused);
      return;
    }
    if (a === 'retry') {
      const timed = player.timed;
      commit();
      return start(timed, player.runway);
    }
    if (a === 'return') {
      if (S.net && selected.id > 0) return close();
      commit();
      return garage();
    }
    if (a === 'light') {
      player.night = !player.night;
      local('[data-drv=light]').textContent = player.night ? 'Bật ngày' : 'Bật đêm';
    }
    if (a === 'cam') high = !high;
    if (a === 'reset') {
      RG.reset(player);
      if (player.runway) {
        player.x = 6.8;
        player.z = -1150;
        player.a = player.look = 0;
      }
    }
    if (a === 'sound') {
      muted = !muted;
      if (muted) silence();
      else audioStart();
      local('[data-drv=sound]').textContent = muted ? 'Bật âm' : 'Tắt âm';
    }
  }
  root.onclick = (e) => {
    const b = e.target.closest('[data-drv]');
    if (b) action(b.dataset.drv);
  };
  root.oncancel = (e) => {
    e.preventDefault();
    if (mode === 'garage' || mode==='duel') close();
    else if (player.finish) action('return');
    else pause(!paused);
  };
  const map = {
    KeyW: 'gas',
    ArrowUp: 'gas',
    KeyS: 'reverse',
    ArrowDown: 'reverse',
    KeyA: 'left',
    ArrowLeft: 'left',
    KeyD: 'right',
    ArrowRight: 'right',
    ShiftLeft: 'boost',
    ShiftRight: 'boost',
    Space: 'stop',
  };
  function clearControls() {
    keys.clear();
    touches.clear();
    root.querySelectorAll('.pressed').forEach((o) => o.classList.remove('pressed'));
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (!root.open || e.ctrlKey || e.metaKey || e.altKey) return;
      if (mode === 'garage' || mode==='duel') {
        if (e.code === 'KeyK' && !e.repeat) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
        return;
      }
      if (map[e.code]) {
        e.preventDefault();
        if (!paused) keys.add(e.code);
        return;
      }
      if (e.repeat) return;
      const a = { KeyC: 'cam', KeyR: 'reset', KeyP: 'pause', KeyK: 'return', KeyN: 'light', KeyM: 'sound' }[
        e.code
      ];
      if (a) {
        e.preventDefault();
        if (!paused || a === 'pause' || a === 'return') action(a);
      }
    },
    true,
  );
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  function lost() {
    if (mode === 'garage') {
      silence();
      const b = local('[data-drv=listen]');
      if (b) {
        b.textContent = '▶ Nghe thử';
        b.classList.remove('playing181');
      }
    }
    if (mode === 'ride' && !paused) pause();
    else clearControls();
  }
  window.addEventListener('blur', lost);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) lost();
  });
  function inputs() {
    const k = {};
    for (const key of keys) k[map[key]] = true;
    for (const a of touches.values()) k[a] = true;
    if (navigator.getGamepads) {
      const controller = Array.from(navigator.getGamepads()).find((c) => c?.mapping === 'standard');
      if (controller) {
        const axis = controller.axes[0],
          trigger = (i) => controller.buttons[i]?.value || 0;
        if (Math.abs(axis) > 0.14) k[axis < 0 ? 'left' : 'right'] = (Math.abs(axis) - 0.14) / 0.86;
        k.gas ||= trigger(7) > 0.1;
        k.reverse ||= trigger(6) > 0.1;
        k.boost ||= trigger(0) > 0.4;
        k.stop ||= trigger(1) > 0.4;
      }
    }
    return k;
  }
  function audioStart() {
    try {
      if (!Motor181.begin('drive', player.id, selected.mods?.pipe)) throw Error();
    } catch {
      muted = true;
      local('[data-drv=sound]').textContent = 'Âm thanh tắt';
    }
  }
  function silence() {
    Motor181.stop('drive');
    Motor181.stop('sample');
  }
  function drawMap(p) {
    const c = local('#driveMap').getContext('2d'),
      delta = RG.route[p.stage],
      zoom = p.timed ? 0.126 : 0.265;
    c.fillStyle = '#102539';
    c.fillRect(0, 0, 360, 360);
    c.save();
    c.translate(180, 180);
    c.scale(zoom, zoom);
    if (!p.timed) c.translate(-p.x, p.z);
    c.fillStyle = '#244456';
    c.fillRect(-1240, -1240, 2480, 2480);
    c.lineCap = 'round';
    c.lineWidth = 8 / zoom;
    c.strokeStyle = '#75929e';
    c.beginPath();
    for (const x of RG.lines) {
      c.moveTo(x, -1200);
      c.lineTo(x, 1200);
      c.moveTo(-1200, x);
      c.lineTo(1200, x);
    }
    c.stroke();
    if (p.timed && !p.finish) {
      c.strokeStyle = '#46ead9';
      c.lineWidth = 3.4 / zoom;
      c.beginPath();
      c.moveTo(p.x, -p.z);
      for (const [x, z] of RG.route.slice(p.stage)) c.lineTo(x, -z);
      c.stroke();
      c.fillStyle = '#dbff54';
      c.beginPath();
      c.arc(delta[0], -delta[1], 11 / zoom, 0, 2 * Math.PI);
      c.fill();
    }
    c.fillStyle = '#f6c592';
    for (const o of p.cars) c.fillRect(o.x - 4, -o.z - 4, 5 / zoom, 5 / zoom);
    c.translate(p.x, -p.z);
    c.rotate(p.a);
    c.scale(1 / zoom, 1 / zoom);
    c.beginPath();
    c.moveTo(0, -22);
    c.lineTo(15, 16);
    c.lineTo(0, 9);
    c.lineTo(-15, 16);
    c.closePath();
    c.fillStyle = '#d8ff50';
    c.strokeStyle = '#142337';
    c.lineWidth = 4;
    c.stroke();
    c.fill();
    c.restore();
    c.font = 'bold 25px Arial';
    c.fillStyle = 'white';
    c.fillText('N', 169, 29);
  }
  function driveFrame(d) {
    const p = player,
      k = inputs();
    const steps = Math.max(1, Math.ceil(d * 100));
    if(challenge) {
      const size=innerWidth+'x'+innerHeight+'/'+high+'/'+p.night;
      if(!challenge.r.ticks && !k.gas && challenge.size===size) return;
      challenge.size=size;
      steps19(p,k,d);
    }
    else for (let n = 0; n < steps && !p.finish; n++) RG.step(p, k, d / steps);
    const canvas = local('#driveScene'),
      ratio = Math.min(1.5, devicePixelRatio, Math.sqrt((challenge ? 920000 : 1530000) / (innerWidth * innerHeight)));
    const W = Math.round(innerWidth * ratio),
      H = Math.round(innerHeight * ratio);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const pos = City.paint(canvas, p, high),
      c = canvas.getContext('2d'),
      scale = pos.scale;
    if(challenge) pace19(p,c,pos,high);
    c.save();
    c.translate(pos.x, pos.y);
    c.fillStyle = '#07122288';
    c.beginPath();
    c.ellipse(0, 0, 0.61 * scale, 0.68 * scale, 0, 0, Math.PI * 2);
    c.fill();
    if (p.boosted) {
      c.strokeStyle = '#ffffff69';
      c.lineWidth = 2;
      for (let i = 0; i < 24; i++) {
        const u = ((i / 24 + p.time * 1.5) % 1) * H,
          v = (i % 2 ? 1 : -1) * W * 0.55;
        c.beginPath();
        c.moveTo(v * 0.74, u * 0.72 - H * 0.56);
        c.lineTo(v, u - H * 0.56);
        c.stroke();
      }
    }
    if (!challenge) drawModel(336, -Math.PI / 2 + (p.a - p.look), pos.angle, p);
    c.drawImage(
      challenge ? racerFrame(mesh3,p,-Math.PI/2,pos.angle) : preview,
      -2.22 * scale,
      -(2.22 + 1.22 * Math.cos(pos.angle)) * scale,
      4.44 * scale,
      4.44 * scale,
    );
    c.restore();
    const speed = Math.abs(p.speed) * 3.6,
      frac = speed / p.spec.top,
      rev = Motor181.rev(p.id, frac, k.gas && !p.brake, p.currentGear || 1);
    p.currentGear = rev.gear;
    local('#soundRev181').textContent =
      Math.round(rev.rpm) +
      ' RPM · ' +
      (p.boosted ? 'BOOST' : Motor181.profiles[p.id].electric ? 'EV' : 'M · ÂM');
    if (p.runway && !challenge)
      local('#nextGate').textContent =
        'Còn ' + Math.max(0, Math.round(1150 - p.z)) + ' m · Đỉnh ' + Math.round(p.peak) + ' km/h';
    local('#kmh').textContent = String(Math.round(speed)).padStart(3, '0');
    local('#gear').textContent = speed < 0.3 ? 'N' : p.speed < 0 ? 'R' : rev.display;
    local('#rev').style.width = (rev.rpm / Motor181.profiles[p.id].limit) * 100 + '%';
    local('#energy').style.width = p.energy * 100 + '%';
    local('#trip').textContent = (p.travel / 1000).toFixed(2) + ' KM   /   MAX ' + p.spec.top;
    local('#district').textContent = RG.district(p);
    local('#driveMsg').textContent = p.notice > 0 ? p.msg : '';
    if (p.timed && !p.finish) {
      const [x, z] = RG.route[p.stage],
        dx = x - p.x,
        dz = z - p.z;
      local('#nextGate').innerHTML =
        '<b style="transform:rotate(' +
        (Math.atan2(dx, dz) - p.a) +
        'rad)">↑</b> Cổng ' +
        (p.stage + 1) +
        '/7 &nbsp; ' +
        Math.round(Math.hypot(dx, dz)) +
        ' m &nbsp; · &nbsp; ' +
        seconds(p.start === null ? 0 : p.time - p.start + p.penalty);
    }
    if (!challenge) drawMap(p);
    if (!muted) Motor181.update('drive', rev.rpm, k.gas && !p.brake ? 1 : 0, frac, rev.gear);
    if (p.finish) pause();
  }
  function frame(t) {
    const d = last ? Math.min(challenge ? 0.28 : 0.1, (t - last) / 1000) : 0;
    if(mode==='duel') {if(!last || t-last>49) {showPair(d); last=t;} return;}
    if (mode === 'ride') {
      last = t;
      if (!paused) driveFrame(d);
      return;
    }
    if (last && t - last < 33) return;
    last = t;
    if (!locked) turn += d * 0.36;
    drawModel(556, turn, 0.24, null);
    const c = local('#depPreview');
    if (c.width !== 556) c.width = c.height = 556;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 556, 556);
    g.drawImage(preview, 0, 0);
  }
  return {
    open,
    duel,
    custom,
    showcase,
    testRide,
    frame,
    get opened() {
      return root.open;
    },
  };
})();
