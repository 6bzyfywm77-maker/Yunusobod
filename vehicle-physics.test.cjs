const assert=require('node:assert/strict');
const P=require('./vehicle-physics.js');
function run(index,seconds,input,u=0){const s={};P.reset(s);for(let i=0;i<Math.round(seconds*120);i++)u=P.advance(s,u,typeof input==='function'?input(i):input,1/120,index);return {u,s}}
for(let i=0;i<P.profiles.length;i++){
 const a=run(i,8,{gas:1});assert(a.u>15&&a.u<P.profiles[i].max+1,'acceleration');
 function stop(wet){const s={};P.reset(s);let u=a.u;for(let j=0;j<1200&&u>.25;j++)u=P.advance(s,u,{gas:-1,wet},1/120,i);return u}
 assert(stop(false)<=.25,'dry braking stops');assert(stop(true)<=.25,'wet braking stops');
 const dryStop=run(i,1,{gas:-1},20),wetStop=run(i,1,{gas:-1,wet:true},20);
 assert(wetStop.u>dryStop.u+1,'wet road reduces braking grip');
 const rev=run(i,2,{gas:-1});assert(rev.u<-.5,'reverse');
 const turn=run(i,2,{gas:0,turn:1},12);assert(turn.s.yaw>0&&Number.isFinite(turn.s.lat),'steering');
 for(const v of Object.values(turn.s))assert(typeof v==='boolean'||Number.isFinite(v),'finite state');
 console.log(P.profiles[i].name,'8s:',(a.u*3.6).toFixed(1),'km/h, dry 1s:',(dryStop.u*3.6).toFixed(1),'wet 1s:',(wetStop.u*3.6).toFixed(1));
}
