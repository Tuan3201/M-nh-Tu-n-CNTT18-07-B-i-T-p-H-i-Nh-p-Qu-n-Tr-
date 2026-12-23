const assert=require('node:assert/strict'), fs=require('node:fs');
const {BK_N}=require('../data.js'),Core17=require('../core17.js'),Motor181=require('../motor181.js');
const code=f=>fs.readFileSync(f+'.js','utf8');
const RoadGame=eval(code('road-game')+';RoadGame');
const Access={user:{id:1}},window={},data=new Map(),localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
const CustomGarage=eval(code('drive').split('const Drive =')[0]+';CustomGarage');
const Race19=eval(code('race19')+';Race19');
let n=0;
for (const [model,bike] of BK_N.entries()) {
 for(const mods of [{},...(model===22?[]:Object.keys(Core17.pipes).map(pipe=>({pipe,kit:true})))]) {
  const v=CustomGarage.build(model,mods), r=Race19.simulate(v);
  assert.ok(r.time>0 && r.time<120);
  assert.equal(r.path.at(-1),40200);
  assert.equal(Race19.position(r,0),0);
  assert.equal(Race19.position(r,r.time+1),402);
  let prev=0;
  for(let t=0;t<r.time;t+=.015) {
   const x=Race19.position(r,t);
   assert.ok(x>=prev && x<=402);
   prev=x;
  }
  assert.match(Race19.finish(v,r),/mới/);
  assert.equal(Race19.record(v).time,r.time);
  const p=RoadGame.create(model,false,true), fast=Race19.fresh();
  p.spec=Core17.tune(p.spec,mods);
  Race19.step(p,fast,{});
  assert.equal(fast.ticks,0);
  while(!fast.time && fast.ticks<12000) Race19.step(p,fast,{gas:true,boost:!!Race19.zone(p.travel)});
  assert.equal(fast.used,3);
  assert.ok(fast.time<r.time);
  Race19.finish(v,fast);
  Race19.finish(v,r);
  assert.equal(Race19.record(v).time,fast.time);
  n++;
 }
}
const v=CustomGarage.save(CustomGarage.build(0,{pipe:'carbon',paint:'#333333'}));
v.driveStats.distance=570;
CustomGarage.update(v);
const text=CustomGarage.exportData();
assert.equal(CustomGarage.importData(text).skipped,1);
Access.user.id=2;
assert.equal(CustomGarage.list().length,0);
assert.equal(Race19.record(v),null);
assert.equal(CustomGarage.importData(text).added,1);
assert.equal(CustomGarage.list()[0].driveStats.distance,570);
const broken=JSON.parse(text);
broken.bikes.push({bike:BK_N[1],mods:{pipe:'twin'}},{bike:BK_N[2],mods:{pipe:'bad'}});
assert.throws(()=>CustomGarage.importData(JSON.stringify(broken)));
assert.equal(CustomGarage.list().length,1);
console.log('OK · '+n+' cặp chạy thường và tăng tốc, đường 402 m, bóng đua, giữ kỷ lục, chuyển kho, bỏ trùng và từ chối tệp lỗi.');
