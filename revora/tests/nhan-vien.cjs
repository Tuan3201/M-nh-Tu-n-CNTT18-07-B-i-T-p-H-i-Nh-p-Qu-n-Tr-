const fs = require('fs'),
  assert = require('node:assert/strict'),
  THREE = require(process.cwd() + '/vendor/three.min.js');
const load = (f) => fs.readFileSync(f + '.js', 'utf8'),
  localStorage = {
    getItem() {
      return null;
    },
  };
const document = {
    querySelector: () => url,
    createElement: () => ({ dataset: {}, style: { setProperty() {} } }),
  },
  url = { append() {} };
const s = load('scene');
const codes =
  ['data', 'engine', 'factory', 'people', 'service'].map(load).join('\n') +
  ';\nconst canvas={},T=THREE,V=T.Vector3,scene=new T.Scene(),shade=new T.MeshBasicMaterial();\n' +
  s.slice(s.indexOf('const batch ='), s.indexOf('const shade =')) +
  s.slice(s.indexOf('function shadow('), s.indexOf('function board(')) +
  s.slice(
    s.indexOf('function merge('),
    s.indexOf('function merge(') + s.slice(s.indexOf('function merge(')).indexOf('\n}') + 2,
  ) +
  s.slice(s.indexOf('function actor('), s.indexOf('function crew('));
eval(
  codes +
    '\nconst rd=null;const jobOf=id=>S.jobs.find(j=>j.id===+id);let scale=7,panel=null,value=null;\n' +
    load('human18') +
    '\n' +
    load('workshop18') +
    '\n' +
    load('graphics') +
    '\n' +
    load('bikes') +
    '\n' +
    load('traffic') +
    '\n' +
    load('campus') +
    '\n' +
    load('production') +
    '\n' +
    load('trials') +
    '\n' +
    ['core17', 'hub16', 'district16', 'twin16'].map(load).join('\n') +
    '\n' +
    load('trial-view') +
    '\n' +
    load('handover') +
    '\n' +
    load('relay')
      .split('function stageScene(')
      .slice(1)
      .map((t) => 'function stageScene(' + t.split("$('#relayBar').addEventListener")[0])
      .join('') +
    `
function board(){return null}
function moto(){} function plant(){}
makeStaff()
for (const model of [0,3,19,29]) {
  const shapes=new Set();
  for (const pipe of Object.keys(Core17.pipes)) {
    const {body}=bikeBody(new T.Group(),model,0,0xff9944,true,{pipe});
    merge(body);
    const dims=[];
    body.traverse(x=>{
      if (!x.isMesh) return;
      const pos=x.geometry.attributes.position.array;
      assert.ok(pos.every(Number.isFinite));
      dims.push(Buffer.from(pos.buffer).toString('base64'));
    });
    shapes.add(dims.join('.'));
  }
  assert.equal(shapes.size,8);
}
console.log('OK · 8 hình dáng pô 3D trên R3, Vision, S 1000 RR và H2R');
{
 const camera=new T.PerspectiveCamera(49,1,.025,162);
 for(const [i,kind] of Object.keys(Core17.parts).entries()){
  const o=new T.Group(), order={id:1,kind,bike:BK_N[i],fitted:true,mods:{paint:'#e0632a'}};
  const scene18=Workshop18.build(o,order,24,'hands',25);
  for(let step=0;step<=14;step++){
   camera.aspect=step%2?1.42:.82;
   scene18.tick({step,tool:step%5,angle:.09,dist:4.4,orbit:0,camMode:step%2?'macro':'wide',pulse:.5,help:true},.04,step,camera);
   o.updateMatrixWorld(true);o.traverseVisible(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite),kind+' '+step));
   assert.ok(camera.position.toArray().every(Number.isFinite));
  }
  scene18.dispose();
 }
 for (const m of ['soul','cinema']){
  const o=new T.Group(), scene18=Workshop18.build(o,{bike:BK_N[1],kind:'plug'},24,m,25);
  for (const state of Object.keys(Hub16.states)){
   scene18.tick({step:5,film:{state},tool:1,angle:0,orbit:.25,dist:3,camMode:'hands',help:true},.03,1,camera);
   o.updateMatrixWorld(true);o.traverseVisible(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite),m+' '+state));
  }
  scene18.dispose()
 }
 console.log('OK · V18 hình người, tay IK, 7 chi tiết × 15 tư thế bàn sửa và 19 mốc hồ sơ');
}
assert.equal(team.filter(x=>x.uniform).length,12);
for(let i=0;i<12;i++){
 const figure=team[3*i].uniform;
 assert.ok(figure&&figure!==team[3*i].hips);
 figure.updateMatrixWorld(true);
 figure.traverseVisible(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
}
console.log('OK · 12 mẫu đồng phục 3D');
const target=new T.Vector3();let zoom,goalYaw,goalTilt,view='tow',tracking=0;url.style={};
{
 const sample={id:824,model:0,color:0,road:{pilot:0,s:0,state:'collect',elapsed:0,clock:0,v:0}};
 const actor9=createTestActor(sample);
 for(const [state,duration] of [['collect',3.3],['inspect',1.45],['mount',2.35],['lap',35]]){
  const r=sample.road;
  r.state=state;
  for(let j=0;j<100;j++){
   r.clock=j*duration/100;r.elapsed+=duration/100;
   if(state==='lap'){r.s=roadPath.total*j/100;r.v=8.6}
   drawTestActor(actor9);actor9.o.updateMatrixWorld(true);
   actor9.o.traverseVisible(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite),state+' '+j));
   roadCamera(sample);
   assert.ok(actor9.o.position.distanceTo(target)<3.25);
  }
 }
 scene.remove(actor9.o);
 console.log('OK · 400 tư thế người lái, xe và tâm camera');
}
const crypto=require('node:crypto');
const fingerprint=(model,trim)=>{
 const g=new T.Group(),{body,wheels}=bikeBody(g,model,trim,undefined,true);
 merge(body);
 const hash=crypto.createHash('sha256');
 g.updateMatrixWorld(true);
 g.traverse(o=>{
  if(!o.isMesh)return;
  for(const data of [o.geometry.attributes.position.array,o.geometry.attributes.normal.array]){
   assert.ok(data.every(Number.isFinite));hash.update(Buffer.from(data.buffer));
  }
 });
 assert.equal(wheels.length,2);
 return hash.digest('hex');
};
assert.equal(new Set(finishes.map(z=>z.paint)).size,20);
assert.equal(new Set(bodyStyles.map((b,i)=>fingerprint(i,0))).size,31);
for(const [m,name] of BK_N.entries()){
 assert.equal(modelId(name),m);
 S=fresh();for(let i=0;i<12;i++)order('check',name);
 assert.equal(new Set(active().map(j=>fingerprint(j.design.model,j.design.trim))).size,12);
 const saved=JSON.stringify(S);S=JSON.parse(saved);initFlows();
 assert.equal(JSON.stringify(S),saved);
}
for(let d=0;d<circuitLength;d+=.25){
 const [x,z]=routePoint(d),[u,v]=routePoint(d+.25);
 assert.ok(Math.abs(Math.hypot(u-x,v-z)-.25)<.001)
}
console.log('OK · 31 kiểu xe, 12 biến thể đồng thời mỗi kiểu, 20 màu nhận diện và đường thử liên tục')
S=fresh()

const loc=()=>team.map(a=>a.o.position.clone());
const start=loc(),progress=team.map(()=>0);
function validate(){
 scene.updateMatrixWorld(true);
 assert.equal(team.length,60);
 for(const a of team)assert.ok(a.head.matrixWorld.elements.every(Number.isFinite));
}
S.auto=false;walkStaff(0);validate();
function triangles(){
 let total=0;
 for(const a of team)a.o.traverseVisible(node=>{
  if(node.isMesh)total+=(node.geometry.index?.count||node.geometry.attributes.position.count)/3;
 });
 return total;
}
const nearCount=triangles();
updateStaffDetail();validate();
const farCount=triangles();
assert.ok(farCount>0&&farCount<nearCount*.5);
console.log('Tam giac cho 60 nhan vien - gan:',nearCount,'xa:',farCount);
watching=2;updateStaffDetail();assert.ok(team[2].hips.visible);watching=-1;
scale=55;updateStaffDetail();assert.equal(nearCount,triangles());
S.paused=true;walkStaff(.1);assert.deepEqual(loc(),start);S.paused=false;
for(let i=0;i<370;i++){
 const dt=(i%17===0)?0:0.05;
 S.sim+=dt;advanceLine(dt);for(let line of factoryState().lines)line.p=.5+.49*Math.sin(S.sim);
 walkStaff(dt);if(i%12===0)validate();
 team.forEach((a,k)=>progress[k]=Math.max(progress[k],a.o.position.distanceTo(start[k])))
}
console.log('Moved',progress.filter(n=>n>.1).length,'of 60','minimum displacement',Math.min(...progress));
assert.ok(progress.every(n=>n>.1));
team[6].o.rotation.y=NaN;walkStaff(.05);validate();
console.log("zero frame + pause + recovery OK")
{
 S=fresh();S.auto=false;S.autoReturn=false;
 const panel='', seen=new Set(),poses=new Set();
 for(const z of liftZones)platforms[z]={lift:{set(){}},sample:{},ramp:{},lock:{}};
 const j=order('full','Yamaha R3','DEMO-14');
 for(let k=0;k<14800&&!j.done;k++){
  tick(.05);runPlatforms(.05);moveTraffic(.05);walkStaff(.05);
  const f=j.flow;
  if(j.done)break;
  const v=vehicles.get(j.id);
  if(f.stage==='stored'){assert.ok(f.parked);j.release=true}
  seen.add(f.stage);
  if(j.staff>=0&&f.worker&&!f.worker.path.length){
    const a=team[j.staff],k=a.special?.kit;
    if(['park','push','retrieve'].includes(f.stage)&&a.special?.root.visible){
     assert.ok(a.special.arms[1].glove.position.distanceTo(v.localToWorld(new V(.52,1.459,-.445)))<.00001);
    }
    if(k?.socket.visible&&a.special.root.visible)assert.ok(a.special.arms[1].glove.position.distanceTo(k.socket.localToWorld(new V(0,-.34,0)))<.00001);
    if(k?.hammer.visible&&a.special.root.visible)assert.ok(a.special.arms[1].glove.position.distanceTo(k.hammer.localToWorld(new V(0,-.39,0)))<.00001);
  }
  if(k%6===0){
    v.updateMatrixWorld(true);
    assert.ok(v.matrixWorld.elements.every(Number.isFinite));
    if(insideB1(f))assert.ok(v.position.x<-200&&v.visible);
    if(j.staff>=0){
      const a=team[j.staff];
      if(a.special?.root.visible){
        a.special.root.updateMatrixWorld(true);
        a.special.root.traverseVisible(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite),f.stage));
        for(const [part,m] of Object.entries(a.special.kit))if(m.visible&&part!=='leaf')poses.add(part);
        if(['park','retrieve','present'].includes(f.stage))assert.ok(a.o.position.distanceTo(v.position)<1.3);
      }
    }
  }
 }
 assert.ok(j.done);
 for(const a of ['book','hammer','finger','socket','keys'])assert.ok(poses.has(a),a);
 for(const a of ['park','stowWalk','collect','retrieve','present','waitingGuest','return','mount','ride'])assert.ok(seen.has(a),a);
 console.log('OK · 3D theo xe từ cửa vào đến lúc giao, điểm nắm tay, dụng cụ, chuyển tầng và chìa khóa');
}
{
 url.classList={remove(){}};
 for(let model=0;model<BK_N.length;model++){
   stageScene('repair',model);
   const j=S.jobs[0];
   assert.equal(j.design.model,model);
   const actions=new Set();
   for(let k=0;k<550;k++){
      tick(.05);runPlatforms(.05);
      if(j.flow.stage==='work'&&j.index===4)actions.add(repairBeat(j).i);
      if(j.index>4)break;
   }
   assert.equal(actions.size,5,j.bike);
 }
 for(let slot=0;slot<12;slot++){
   stageScene('depot',slot,slot);
   const j=S.jobs[0];
   let park=false;
   for(let k=0;k<1800&&!j.done;k++){
      tick(.05);runPlatforms(.05);
      if(j.flow?.stage==='stored'){
        assert.ok(Math.abs(j.flow.x-finalX-4.19-slot%6*3.14)<.001);
        assert.equal(Math.sign(j.flow.z-laneZ),slot<6?1:-1);
        j.release=true;park=true;
      }
   }
   assert.ok(park&&j.done,'B1 '+slot);
 }
 console.log('OK · Cảnh sửa chữa 31 mẫu xe và dắt xe hai chiều ở cả 12 ô B1');
}
{
 liveGarage=null;S=fresh();S.auto=false;
 const ids=new Set(),actors=new Set(),observed=new Set(),seen=new Set();
 const check=()=>{
   const pairs=new Set();
   for(let i=0;i<36;i++){
    const r=Handover.get(i);
    if(!r)continue;
    assert.ok(!owner(i));assert.notEqual(r.a,r.b);
    assert.ok(r.a===i||r.b===i);
    assert.equal(team[i].task,r);
    assert.equal(staff[r.b].z,r.to);assert.equal(staff[r.a].z,r.from);
    if(i!==r.a)continue;
    assert.ok(!pairs.has(r.to));pairs.add(r.to);
    const A=team[r.a],B=team[r.b];
    const count=[A,B].filter(x=>x.special.kit[r.box?'carton':'file'].visible).length;
    assert.equal(count,1);
    if(r.phase==='give') {
      const gap=A.o.position.distanceTo(B.o.position);
      assert.ok(gap>1.36&&gap<1.5,'Bàn giao xa '+gap);
    }
    if(r.phase==='check'){
      const tool=r.box?'part':[1,5,11].includes(r.to)?'stamp':'pen';
      assert.ok(B.special.kit[tool].visible);
      observed.add(tool);
    }
    ids.add(r.id);seen.add(r.phase);
    actors.add(staff[r.a].z);actors.add(staff[r.b].z);
   }
 };
 const advance=(n=1)=>{
   for(let i=0;i<n;i++){S.sim+=.095;walkStaff(.095);check()}
 };
 Handover.sync([{id:100,route:[4],dept:1}]);assert.equal(Handover.count(),0);
 Handover.shared(90,1,9,8);
 Handover.sync([{id:90,route:[9],dept:8}]);
 Handover.shared(90,1,9,8);
 assert.equal(Handover.count(),1);
 advance(12);
 const freeze=loc();
 S.paused=true;walkStaff(.5);assert.deepEqual(loc(),freeze);S.paused=false;
 const courier=team.findIndex((a,i)=>Handover.get(i)?.a===i);
 assert.ok(courier>=0);
 S.units[8].paused=true;advance(5);assert.ok(team[courier].o.position.distanceTo(freeze[courier])<.0001);S.units[8].paused=false;
 Handover.suspend();team[courier].o.position.set(0,0,0);team[courier].route=[];Handover.resume();
 assert.ok(team[courier].o.position.distanceTo(freeze[courier])<.0001);
 Handover.sync([{id:14,route:[0,7,2,9,8,10,11,5],dept:3}]);
 Handover.sync([{id:14,route:[0,7,2,9,8,10,11,5],dept:3}]);
 Handover.shared(101,1,4,1);
 Handover.shared(102,1,6,1);
 assert.equal(Handover.count(),11);
 for(let k=0;k<5200&&Handover.count();k++)advance();
 assert.equal(Handover.count(),0);
 assert.equal(actors.size,12);assert.equal(ids.size,11);
 assert.deepEqual([...observed].sort(),['part','pen','stamp']);
 assert.equal(S.events.filter(m=>m.text.includes('Phiếu chung')).length,11);
 for(const phase of ['carry','give','back','check'])assert.ok(seen.has(phase));
 console.log('OK · 11 lượt chuyển, đủ 12 phòng, trao vật, ký, đóng dấu, nhận hàng, chống lặp, dừng và khôi phục');
}


function board(){return group(scene)}
function animateActors(d){moveTraffic(d);walkStaff(d)}
{
 S=fresh();S.auto=false;S.net=true;liveGarage=null;
 document.body={classList:{toggle(){}}};
 const c={id:101,state:'booked',slot:0,tech:24,kind:'plug',plate:'29A1',bike:'Yamaha R3',since:Date.now()-1100};
 const d={...Hub16.init({}),rev:1,cases:[c],products:[{id:1,qty:[2,2]}]};
 Twin16.sync(d);
 for(const step16 of ['booked','diag','pricing','consent','parts','repair','wash','qc','bill','ready','pickup','done']){
 c.state=step16;c.since=Date.now()-1100;
 for(const age of [1100,5200,67000]){
  c.since=Date.now()-age;
  for(let k=0;k<10;k++)Twin16.frame(.06,()=>{},false);
  if(step16!=='done'){
   const bike16=vehicles.get(c.id);assert.ok(bike16);
   bike16.updateMatrixWorld(true);bike16.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  }
 }
 }
 const route={...c,state:'out',pos:{x:0,z:0,a:0},place:1,since:Date.now()};
 District16.focus(route,0);District16.autopilot();
 for(let i=0;i<180;i++)District16.frame(.065,i*.065,true,()=>{});
 assert.ok(District16.info().d<1);
 scene.updateMatrixWorld(true);scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
 console.log('OK · V16 mô hình 3D, bệ, B1 và xe cứu hộ tự lái đến đích');
}
function toggleDemo(){
 if(liveGarage){S=liveGarage;liveGarage=null;return}
 liveGarage=S;S=fresh();S.auto=false;order('full','Yamaha R3','R3-DEMO');
}
function toast(){}
`,
);
