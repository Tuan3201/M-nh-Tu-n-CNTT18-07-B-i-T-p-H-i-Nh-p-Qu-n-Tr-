const assert = require('node:assert/strict');
const fs = require('node:fs');
const Core17 = require('../core17.js');
const Motor181 = require('../motor181.js');
const { BK_N } = require('../data.js');
const game = eval(fs.readFileSync('road-game.js','utf8')+';RoadGame');
const table=new Map(), Access={user:{id:'A'}}, window={};
const localStorage={getItem:k=>table.get(k),setItem:(k,v)=>table.set(k,v)};
const mount=()=>eval(fs.readFileSync('drive.js','utf8').split('const Drive =')[0]+';CustomGarage');
const shop=mount();
assert.equal(Object.keys(Core17.pipes).length,8);
assert.equal(Core17.exhaust(true),Core17.pipes.sport);
assert.equal(Core17.validMod('pipe','toString'),false);
assert.equal(shop.build(22,{pipe:'carbon'}).mods.pipe,undefined);
assert.equal(shop.build(5,{paint:'bad'}),null);
for (let i=0;i<BK_N.length;i++) {
  if (Motor181.profiles[i].electric) continue;
  const waves = new Set();
  for(const [pipe, spec] of Object.entries(Core17.pipes)) {
    const pcm = Motor181.bake(i,pipe);
    assert.ok(pcm.every(s=>Number.isFinite(s) && Math.abs(s)<=1));
    waves.add(Buffer.from(pcm.buffer).toString('base64'));
    const drive=game.create(i,false,true);
    drive.spec=Core17.tune(game.specs[i],{pipe});
    assert.equal(drive.spec.top,game.specs[i].top+spec.top);
    assert.equal(Core17.prices({pipe}),spec.price);
    for(let k=0;k<10000 && !drive.finish;k++) game.step(drive,{gas:true},.01);
    assert.ok(drive.finish && drive.peak>0 && drive.peak<=drive.spec.top+.01);
  }
  assert.equal(waves.size,8);
}
const first=shop.save(shop.build(0,{paint:'#171d28',rim:'#fa6525',pipe:'carbon'}));
first.driveStats.peak=173;
shop.update(first);
const other=shop.save(shop.build(0,{pipe:'gp'}));
assert.equal(shop.save(shop.build(0,{pipe:'gp'})).id,other.id);
const loaded=mount().list();
assert.equal(loaded.length,2);
assert.equal(loaded[1].driveStats.peak,173);
assert.deepEqual(first.mods,loaded[1].mods);
Access.user.id='B';
assert.deepEqual(shop.list(),[]);
Access.user.id='A';
shop.update(other,true);
assert.deepEqual(shop.list(),[first]);
console.log('OK · 240 cấu hình âm thanh và chạy thử, lưu xe theo tài khoản, mở lại, kỷ lục, chống trùng và xóa.');
