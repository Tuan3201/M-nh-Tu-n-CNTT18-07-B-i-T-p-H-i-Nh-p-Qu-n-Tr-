const assert = require('node:assert/strict'),
  fs = require('node:fs');
const load = (f) => fs.readFileSync(f + '.js', 'utf8');
const game = eval(load('road-game') + ';RoadGame');
const advance = (o, k, n) => {
  for (let i = 0; i < n; i++) game.step(o, k, 0.01);
};
assert.equal(new Set(game.specs.map((s) => s.top)).size, 31);
for (let model = 0; model < game.specs.length; model++) {
  const o = game.create(model);
  o.cars = [];
  advance(o, { gas: true }, 1400);
  assert.ok(Math.abs(o.peak - o.spec.top) < 1e-5, model + ' ' + o.peak);
  advance(o, { stop: true }, Math.ceil(o.peak / 3.6 / 18 * 100) + 2);
  assert.equal(o.speed, 0);
  advance(o, { reverse: true }, 120);
  assert.ok(o.speed < 0);
}
const p = game.create(0);
advance(p, { gas: true, right: true, boost: true }, 135);
assert.ok(p.a > 0.1 && p.energy < 1 && p.lean > 0);
game.reset(p);
assert.equal(p.speed, 0);
const before = p.cars.map((c) => [c.x, c.z]);
advance(p, { gas: true }, 2000);
assert.ok(p.cars.some((c, i) => Math.hypot(c.x - before[i][0], c.z - before[i][1]) > 100));
assert.ok(p.cars.every((c) => Number.isFinite(c.x + c.z)));
const trial = game.create(5, true);
trial.cars = [];
advance(trial, { gas: true }, 200);
for (const [x, z] of game.route) {
  trial.x = x;
  trial.z = z;
  advance(trial, {}, 1);
}
assert.ok(trial.finish > 0);
const crash = game.create(0, true);
crash.x = 14.9;
crash.z = 86;
crash.a = Math.PI / 2;
crash.speed = 10;
crash.cars = [];
advance(crash, { gas: true }, 25);
assert.ok(crash.collisions === 1 && crash.penalty === 2 && game.legal(crash.x, crash.z));
console.log('OK · 31 mức vận tốc, phanh, lùi, tăng tốc, rẽ, giao thông, va chạm và 7 cổng');
const localStorage = {
  getItem() {
    return null;
  },
};
const src =
  ['data', 'engine', 'factory', 'people', 'service'].map(load).join('\n') +
  ';const position=[],team=[],arrangement =' +
  load('scene').split('const arrangement =')[1].split('function group')[0];
eval(
  src +
    `
prepareWalkways();
const document={querySelector:()=>null},panel='';
for(let z of liftZones)platforms[z]={lift:{set(h){assert.ok(h<=1.17&&h>=0)}},sample:{},ramp:{},lock:{}};
const run=sec=>{for(let k=0;k<sec*20;k++){tick(.05);runPlatforms(.05)}};
S=fresh();S.auto=false;
order('check','Yamaha R3','29-R3');order('wash','Honda Vision','30-VS');
run(420);
assert.ok(active().length===2&&active().every(j=>j.flow.stage==='stored'&&j.staff===-1&&j.paid&&j.checked&&!j.done));
assert.notEqual(S.jobs[0].flow.bay,S.jobs[1].flow.bay);
S.jobs[0].driveStats={distance:455,peak:78};
S=JSON.parse(JSON.stringify(S));initFlows();run(50);
assert.equal(active().length,2);
S.jobs[0].release=true;run(50);
assert.ok(S.jobs[0].done);
assert.equal(S.jobs[0].driveStats.distance,455);assert.equal(active()[0].plate,'30-VS');
S.autoReturn=true;run(40);
assert.equal(active().length,0);
assert.ok(S.jobs.every(j=>j.history.filter(e=>e.t===8).length===1));
console.log('OK · B1 giữ 2 xe qua tải lại, giải phóng nhân viên, giao thủ công và tự động đúng 1 lần');
`,
);
