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

S=fresh();S.auto=false;S.smart=true;S.qcManual=true;order(services[6]);
function play(n){for(let i=0;i<n;i++){for(const q of active())if(q.flow.stage==="stored")q.release=true;tick(.05);runPlatforms(.05)}}
function until(test){let n=6000;while(!test()&&n-->0)play(1);assert.ok(test())}
until(()=>active()[0].flow.stage==='push')
play(5);let j=active()[0];j.held=true;const xx=j.flow.x;play(100);assert.equal(j.flow.x,xx)
S=JSON.parse(JSON.stringify(S));j=active()[0];j.held=false;S.paused=true;play(50);assert.equal(j.flow.x,xx);S.paused=false
until(()=>j.flow.stage==='work');let l=liftState(where(j)),left=j.left;l.mode='down';play(60);assert.equal(l.height,0);assert.equal(left,j.left);l.mode='auto'
until(()=>j.review);S.qcManual=false;until(()=>j.done);console.log('Pause / hold / restore / manual lift / QC OK')
`,
);
