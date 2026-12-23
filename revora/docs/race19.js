// V19. Mọi phép đo dùng cùng mô hình vật lý RoadGame ở 100 bước/giây.
const Race19 = (() => {
  const distance = 402, zone = z => z>=20 && z<=55 ? 1 : z>=140 && z<=190 ? 2 : 0;
  const code = v => JSON.stringify([v.design.model,Object.entries(v.mods||{}).sort()]);
  const recordKey = v => CustomGarage.key()+'.402.'+code(v);
  function record(v) {
    try {
      const r = JSON.parse(localStorage.getItem(recordKey(v)));
      return r && Number.isFinite(r.time) && r.time>0 && r.time<=120 &&
        Array.isArray(r.path) && r.path.length===Math.ceil(r.time*20)+1 &&
        r.path.every((x,i)=>Number.isInteger(x) && x>=0 && x<=40200 && (!i || x>=r.path[i-1])) &&
        r.path.at(-1)===40200 ? r : null;
    } catch {return null;}
  }
  function fresh() {
    return {ticks:0, path:[0], hundred:null, time:null, peak:0, used:0, pulse:0, held:false};
  }
  function step(p,r,k) {
    if (r.time || (!r.ticks && !k.gas)) return;
    const before = p.travel, v = p.speed * 3.6, windowId = zone(before);
    if (windowId && !(r.used & windowId) && k.boost && !r.held && k.gas) {
      r.used |= windowId;
      r.pulse = 58;
    }
    r.held = !!k.boost;
    RoadGame.step(p,{gas:k.gas,stop:k.stop||k.reverse,boost:r.pulse>0},.01);
    if(r.pulse) r.pulse--;
    if (r.hundred===null && p.speed*3.6>=100)
      r.hundred = (r.ticks+(100-v)/(p.speed*3.6-v))/100;
    if (p.travel>=distance) {
      const time=(r.ticks+(distance-before)/(p.travel-before))/100;
      r.time=p.finish=time;
      r.peak=p.peak;
      p.travel=distance;
      p.z=-1150+distance;
      if(time<=120) r.path.push(40200);
    } else if ((r.ticks+1)%5===0 && r.ticks<12000) r.path.push(Math.round(p.travel*100));
    r.ticks++;
  }
  function simulate(v) {
    const p = RoadGame.create(v.design.model,false,true), r=fresh();
    p.spec=Core17.tune(p.spec,v.mods);
    while(!r.time && r.ticks<12000) step(p,r,{gas:true});
    return r;
  }
  function position(r,t) {
    if(t>=r.time) return distance;
    const i=Math.min(Math.floor(t*20),r.path.length-2);
    const span=Math.min(.05,r.time-i*.05);
    return (r.path[i]+(r.path[i+1]-r.path[i])*Math.min(1,(t-i*.05)/span))/100;
  }
  function finish(v,r) {
    if (!r.time || r.time>120) return 'Lượt trên 120 giây không lưu bóng đua.';
    const old=record(v);
    if(old && old.time<=r.time) return 'Thành tích tốt nhất · '+clock(old.time);
    try {
      localStorage.setItem(recordKey(v),JSON.stringify({time:r.time,path:r.path,hundred:r.hundred,peak:r.peak}));
      return 'Kỷ lục cá nhân mới · Đã lưu bóng đua';
    } catch {return 'Bộ nhớ đầy, chưa lưu được bóng đua.';}
  }
  function clock(t) {return Number.isFinite(t) ? t.toFixed(3).replace('.',',')+' s' : '—';}
  return {zone,code,record,fresh,step,simulate,position,finish,clock};
})();
