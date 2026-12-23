const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  { BK_N } = require('../data.js'),
  audio = require('../motor181.js');
const game = eval(fs.readFileSync('road-game.js', 'utf8') + ';RoadGame');
assert.equal(BK_N.length, 31);
assert.equal(game.specs.length, BK_N.length);
assert.equal(audio.profiles.length, BK_N.length);
const shapes = new Set();
for (const [id, model] of BK_N.entries()) {
  const p = audio.profiles[id],
    wave = audio.bake(id);
  assert.ok(wave.every((n) => Number.isFinite(n) && Math.abs(n) < 1));
  assert.ok(Math.max(...wave) > 0.15);
  shapes.add(Buffer.from(wave.buffer).toString('base64'));
  if (!p.electric) assert.notDeepEqual(wave, audio.bake(id, true));
  let gear = 1;
  for (let f = 0; f <= 100; f++) {
    const r = audio.rev(id, f / 100, true, gear);
    assert.ok(r.gear >= gear && r.rpm <= p.limit + 1 && r.rpm >= p.idle);
    gear = r.gear;
  }
  if (!p.litre) continue;
  const drive = game.create(id, false, true);
  assert.equal(drive.cars.length, 0);
  for (let i = 0; i < 5000 && !drive.finish; i++) game.step(drive, { gas: true }, 0.01);
  assert.ok(drive.finish > 0);
  assert.equal(Math.round(drive.peak), game.specs[id].top);
  assert.ok(drive.peak > 299);
  console.log(model, Math.round(drive.peak), 'km/h');
}
assert.equal(shapes.size, 31);
assert.equal(audio.profiles.filter((p) => p.litre).length, 8);
console.log('OK · 31 dạng sóng, 8 xe trên 299 km/h hết đường thử, không cần tăng tốc Shift.');
