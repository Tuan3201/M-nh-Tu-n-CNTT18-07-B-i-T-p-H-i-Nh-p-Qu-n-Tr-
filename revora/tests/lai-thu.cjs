const assert = require('node:assert/strict'),
  fs = require('fs'),
  load = (f) => fs.readFileSync(f + '.js', 'utf8');
const localStorage = {
  getItem() {
    return null;
  },
};
const src =
  ['data', 'engine', 'factory', 'people', 'service', 'production', 'trials'].map(load).join('\n') +
  ';const position=[],team=[],arrangement =' +
  load('scene').split('const arrangement =')[1].split('function group')[0];
eval(
  src +
    `
prepareWalkways()
const document={querySelector:()=>null},panel='';
for(let z of liftZones)platforms[z]={lift:{set(h){assert.ok(h<=1.17&&h>=0)}},sample:{},ramp:{},lock:{}};
const run=t=>{for(const q of active())if(q.flow.stage==="stored")q.release=true;tick(t);runPlatforms(t);advanceLine(t);advanceTrials(t)};
const sim=sec=>{for(let i=0;i<Math.round(sec*25);i++)run(.04)};
const limit=(cond,seconds=200)=>{
 let left=25*seconds;
 while(!cond()&&left-->0)run(.04);
 assert.ok(cond(),JSON.stringify(testFleet().map(b=>[b.id,b.road.s,b.road.state])));
};
assert.ok(Math.abs(roadPath.lap-60-2*Math.PI*12.95)<.02);
for(let d=.1;d<roadPath.total;d+=.1){
 const p=roadPath.pose(d),q=roadPath.pose(d-.1);
 assert.ok(Math.abs(Math.hypot(p.x-q.x,p.z-q.z)-.1)<.001);
 assert.ok(Number.isFinite(p.curve)&&Math.abs(p.curve)<.26,JSON.stringify([d,p]))
}
const end=roadPath.pose(roadPath.total);
assert.ok(Math.hypot(end.x+33,end.z-laneZ)<.001)
S=fresh();S.auto=false;
const line=production();line.automatic=false;line.slots=[null,null,null,null,{model:0,id:1,color:0}];line.p=.69;
S.units[0].paused=true;
const stages=[];
for(const state of ['collect','inspect','mount','out','lap','back','gate']){
 limit(()=>testFleet()[0]?.road.state===state);
 stages.push(state);
 S.paused=true;const snap=JSON.stringify(S);sim(.32);assert.equal(JSON.stringify(S),snap);
 S=JSON.parse(snap);S.paused=false;
}
assert.equal(S.jobs.length,0);sim(3);S.units[0].paused=false;
limit(()=>!!S.jobs[0]);
const j=S.jobs[0],b=production().finished[0];
assert.equal(j.plate,'RV-0001');assert.equal(j.id,b.ticket);assert.equal(j.customer,testCrew[b.road.pilot]);
assert.equal(j.total,0);assert.equal(j.factoryPaint,enamels[0][1]);assert.equal(j.flow.x,-33);assert.equal(b.road.laps,1);
assert.ok(j.roadReport.lap>12&&j.roadReport.lap<24);
limit(()=>j.done,250);
assert.ok(j.checked);assert.equal(S.jobs.length,1);
console.log('OK · F → D → gara',stages.join(' → '),'vòng',j.roadReport.lap.toFixed(2),'s');
S=fresh();S.auto=false;S.smart=true;
for(let i=0;i<3;i++)queueProduction(3);
production().automatic=false;
for(let k=0;k<42000;k++){
 run(.04);
 const list=testFleet();
 assert.ok(list.length<=3);
 const pilots=[...list.map(b=>b.road.pilot),...active().map(j=>j.testPilot)];
 assert.equal(pilots.length,new Set(pilots).size);
 assert.ok(list.filter(b=>b.road.state==='lap').length<=1);
 if(k%2000===0) S=JSON.parse(JSON.stringify(S));
 if(S.jobs.length===14&&S.jobs.every(j=>j.done))break;
}
console.log('Lô',production().delivery,'phiếu',S.jobs.length,'đã kiểm tra',S.jobs.filter(j=>j.checked).length,'thời gian',S.sim);
assert.equal(S.jobs.length,14);assert.equal(new Set(S.jobs.map(j=>j.plate)).size,14);
assert.ok(S.jobs.every(j=>j.done&&j.checked&&j.roadReport.lap>0));
`,
);
