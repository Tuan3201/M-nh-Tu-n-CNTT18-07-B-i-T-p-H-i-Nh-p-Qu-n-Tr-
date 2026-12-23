const fs = require('node:fs'),
  assert = require('node:assert/strict');
const localStorage = {
  getItem() {
    return null;
  },
};
const load = (f) => fs.readFileSync(f + '.js', 'utf8');
eval(
  ['data', 'engine', 'factory', 'service', 'production', 'mill'].map(load).join('\n;\n') +
    `
const line=()=>production()
assert.equal(halls.length,8);
assert.equal(staff.length,60);
for(let i=0;i<8;i++)assert.equal(hallTeam(i).length,3)
function run(seconds){
 for(let i=0;i<seconds*20;i++)advanceLine(.05);
}
function unique(){
 const a=line(),all=[...a.finished,...a.slots,...a.queue].filter(Boolean);
 assert.equal(new Set(all.map(b=>b.id)).size,all.length)
}
line().automatic=false
line().manual=true
run(12)
assert.ok(blockedQC())
const p=line().p
run(15)
assert.equal(p,line().p)
line().slots[3].passed=true
run(7)
assert.equal(line().delivery,1)
line().manual=false
line().closed[3]=true
let p2=line().p
run(10);assert.equal(line().p,p2)
line().closed[3]=false
S.units[9].paused=true;run(5);assert.equal(line().p,p2)
S.units[9].paused=false;S.paused=true;run(5);assert.equal(line().p,p2);S.paused=false
run(60);assert.equal(line().delivery,5)
assert.ok(lineBlock())
line().selected=2;line().color=4;let first=queueProduction(3)
assert.equal(first,6);assert.equal(line().slots[0].id,first)
for(let i=0;i<5;i++){
 assert.equal(line().slots[i].id,first);run(14.01);unique()
 S=JSON.parse(JSON.stringify(S))
}
run(29)
assert.deepEqual(line().finished.slice(0,3).map(b=>b.id),[8,7,6])
assert.ok(line().finished.slice(0,3).every(b=>b.model===2&&b.color===4))
for(let i=0;i<4;i++)queueProduction(3)
assert.equal(queueProduction(3),null)
line().automatic=true;S.speed=10;run(140);unique()
assert.equal(line().finished.length,40)
for(let i=0;i<4;i++)assert.deepEqual(carrierPosition(i,1),carrierPosition(i+1,0))
assert.equal(carrierPosition(4,.5).y,7.6);
assert.equal(carrierPosition(4,1).y,0)
S.night=true;assert.equal(energyLevels().solar,0);line().noWind=true
assert.equal(energyLevels().grid,78)
S.night=false;line().noWind=false;assert.equal(energyLevels().grid,0)
console.log('OK · Xưởng G–K, thứ tự lô xe, dừng/bảo trì, duyệt tay, lưu phiên, giao xe, năng lượng')
`,
);
