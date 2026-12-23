const assert = require('node:assert/strict'),
  fs = require('fs'),
  load = (f) => fs.readFileSync(f + '.js', 'utf8');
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
prepareWalkways()
const document={querySelector:()=>null},panel='';
for(let z of liftZones)platforms[z]={lift:{set(h){assert.ok(h<=1.17&&h>=0)}},sample:{},ramp:{},lock:{}};
for(let num of [1,12]){
 S=fresh();S.auto=false;S.smart=true;S.qcManual=true;
 for(let i=0;i<num;i++)order(services[(i+6)%services.length])
 const mem={},stages=new Set();let retry=num===12?3:0;
 for(let i=0;i<35000&&active().length;i++){
 for(const q of active())if(q.flow.stage==="stored")q.release=true;tick(.05);runPlatforms(.05)
 const jobs=active();let slots=[];
 for(let j of jobs){
   let f=j.flow;
   if(j.review)qc(j,retry--<=0);
   if(f.bay!==-1)slots.push(f.bay)
   if(f.to!==-1)slots.push(f.to)
   if(mem[j.id]&&Math.hypot(mem[j.id][0]-f.x,mem[j.id][1]-f.z)>.35)throw Error('warp '+j.id)
   mem[j.id]=[f.x,f.z];
   if(!stages.has(f.stage)&&num===1)console.log(S.sim.toFixed(2),j.id,f.stage)
   stages.add(f.stage)
 }
 assert.equal(new Set(slots).size,slots.length)
 }
 console.log('Finished',S.jobs.filter(j=>j.done).length,'in',S.sim.toFixed(1),'s',active().map(j=>[j.id,step(j),j.flow.bay,j.flow.to,j.flow.stage,block(j)]))
 assert.equal(active().length,0)
}
`,
);
