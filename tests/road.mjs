import {Traffic,levels,vehicle,LINE,timeStr,overlap} from '../dist/traffic.mjs';
import assert from 'node:assert/strict';
const dt=1/90;
const seconds=(g,n)=>{for(let i=0;i<n*90;i++)g.step(dt)};
let still=new Traffic(0);seconds(still,30);
assert.equal(still.reason,'jam');
let busy=new Traffic(0);busy.lanes[0].cars=[vehicle(0,1,LINE,150)];
busy.toggle(0);busy.toggle(1);seconds(busy,2);assert.equal(busy.reason,'crash');assert.ok(busy.contact);
const snap=busy.elapsed;seconds(busy,1);assert.equal(snap,busy.elapsed);
let commute=new Traffic(1);commute.toggle(1);commute.toggle(3);seconds(commute,.3);commute.toggle(1);
seconds(commute,3);assert.equal(commute.passed,2);assert.equal(commute.state,'running');
let amb=new Traffic(1);amb.lanes[1].cars=[vehicle(1,10,LINE,150)];seconds(amb,9);assert.equal(amb.reason,'ambulance');
let walk=new Traffic(2);walk.ped={dir:1,x:65,stage:'cross',left:0,skin:2};walk.toggle(1);seconds(walk,.5);assert.equal(walk.reason,'ped');
assert.equal(timeStr(125.23),'02:05');
function play(index,seed,until){
 const g=new Traffic(index,seed);let peak=0,visits=0;
 const climates=new Set();
 while(g.state==='running'&&g.elapsed<until){
   if(Math.floor(g.elapsed*90)%14===0){
     const open=g.lanes.filter(l=>l.go);
     const occupied=g.lanes.filter(l=>l.cars.some(c=>c.committed&&!c.scored));
     const choices=g.lanes.filter(l=>!l.block&&l.head&&l.head.front>LINE-26).sort((a,b)=>(b.pressure+Number(b.urgent)*.25)-(a.pressure+Number(a.urgent)*.25));
     const want=choices[0]?.dir;
     if(!open.length&&!occupied.length&&want!==undefined)for(const l of choices)if(l.dir%2===want%2)g.toggle(l.dir);
     for(const l of open)if(l.block||l.greenTime>2.85)g.toggle(l.dir);
   }
   g.step(dt);climates.add(g.light);
   for(const e of g.events)if(e.kind==='ped')visits++;
   g.events.length=0;peak=Math.max(peak,g.lanes.reduce((n,l)=>n+l.cars.length,0));
   for(const l of g.lanes)for(let i=1;i<l.cars.length;i++)assert.ok(l.cars[i-1].front-l.cars[i-1].len>=l.cars[i].front+10.99);
 }
 console.log(index,g.state,g.reason,Math.round(g.elapsed)+'s',g.passed+' passed',g.rescues+' ambulances',visits+' pedestrians',peak+' peak',Array.from(climates).join(' '));
 return g;
}
for(let i=0;i<5;i++){const g=play(i,undefined,120);assert.equal(g.state,'won');assert.equal(g.passed,levels[i].goal)}
for(const seed of [34,9827,916,119,938]){
 const g=play(5,seed,160);assert.equal(g.endless,true);assert.ok(g.elapsed>32);assert.notEqual(g.state,'won');
}
