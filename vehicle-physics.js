// Approximate road-car dynamics. SI units throughout. Shared by all render rates.
(function(root){
'use strict';
const profiles=[
 {name:'Malibu 2',mass:1580,lf:1.18,lr:1.67,track:1.58,height:.53,iz:2650,radius:.316,power:180000,torque:350,gears:[4.49,2.61,1.91,1.45,1,0.75],final:3.17,max:62},
 {name:'Nexia 2',mass:1050,lf:.99,lr:1.49,track:1.40,height:.50,iz:1430,radius:.295,power:79e3,torque:141,gears:[3.55,1.95,1.28,.97,.76],final:3.89,max:45},
 {name:'Cobalt',mass:1120,lf:1.08,lr:1.64,track:1.48,height:.51,iz:1650,radius:.318,power:78e3,torque:141,gears:[3.82,2.05,1.30,.95,.76],final:3.94,max:48},
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const approach=(v,t,rate,dt)=>v+(t-v)*(-Math.expm1(-rate*dt));
function reset(s){Object.assign(s,{gear:1,rpm:850,shift:0,delta:0,lat:0,yaw:0,accel:0,sideAccel:0,pitch:0,roll:0,heave:0,pitchRate:0,rollRate:0,heaveRate:0,reverse:false,reverseHold:0,travel:0});}
function spring(x,v,target,k,c,dt){v+=(k*(target-x)-c*v)*dt;return [x+v*dt,v]}
function advance(s,u,input,dt,index=0){
 const p=profiles[index]||profiles[0],g=9.81,L=p.lf+p.lr,mu=input.wet?.58:.92;
 const gas=clamp(input.gas||0,-1,1),turn=clamp(input.turn||0,-1,1),hand=!!input.hand;
 const speed=Math.abs(u),sign=Math.sign(u),braking=gas*sign<0&&speed>.03;
 if(speed>.03)s.reverse=u<0;
 if(speed<=.03){const want=gas<0;if(!gas||want===s.reverse)s.reverseHold=0;
 else if((s.reverseHold=(s.reverseHold||0)+dt)>.35){s.reverse=want;s.reverseHold=0;}}
 s.shift=Math.max(0,s.shift-dt);let gear=clamp(s.gear||1,1,p.gears.length);
 const ratio=p.gears[gear-1]*p.final;
 const wheelRpm=speed/(2*Math.PI*p.radius)*60;
 let rpmTarget=s.reverse?Math.max(850,wheelRpm*3.3*p.final):Math.max(850,wheelRpm*ratio);
 if(!s.reverse&&!s.shift&&speed>2){
  if(rpmTarget>5600&&gear<p.gears.length){gear++;s.shift=.22}
  else if(gear>1&&wheelRpm*p.gears[gear-2]*p.final<3100&&rpmTarget<1750){gear--;s.shift=.18}
 }
 s.gear=gear;
 if(speed<3&&!braking&&gas!==0)rpmTarget=Math.max(rpmTarget,850+Math.abs(gas)*1400*(1-speed/3));
 s.rpm=approach(s.rpm||850,clamp(rpmTarget,850,6500),12,dt);
 // Steering rack rate and speed-sensitive steering assistance.
 const maxSteer=(.62*.85*.80)/(1+speed*speed/220),target=turn*maxSteer;
 s.delta=approach(s.delta,target,9,dt);
 const driven=!braking&&Math.abs(gas)>0&&(speed<=.03?(gas<0)===s.reverse:gas*sign>0);
 const direction=s.reverse?-1:1;
 const curve=clamp(1-.32*Math.pow((s.rpm-3300)/3600,2),.45,1);
 let force=driven&&!s.shift?Math.min(p.torque*curve*(s.reverse?3.3:p.gears[gear-1])*p.final*.88/p.radius,p.power/Math.max(speed,1))*Math.abs(gas)*(input.boost?1.18:1)*direction:0;
 if(speed>p.max&&Math.sign(force)===sign)force=0;
 const drag=.5*1.225*.65*speed*speed,roll=p.mass*g*.012;
 const resistance=speed>.03?(drag+roll)*sign:0;
 const brakeForce=braking?mu*p.mass*g*.96:0;
 const handForce=hand?Math.min(p.mass*g*.46,speed*p.mass/dt):0;
 const desired=force-resistance-(brakeForce+handForce)*sign;
 const transfer=clamp((s.accel||0)*p.mass*p.height/L,-p.mass*g*.22,p.mass*g*.22);
 const frontLoad=p.mass*g*p.lr/L-transfer,rearLoad=p.mass*g*p.lf/L+transfer;
 const driveFront=force*.52,driveRear=force*.48;
 const fxF=clamp(driveFront-(brakeForce*.70)*sign,-mu*frontLoad,mu*frontLoad);
 const fxR=clamp(driveRear-(brakeForce*.30+handForce)*sign,-mu*rearLoad,mu*rearLoad);
 // Arcade assist: throttle and braking must not remove most of the steering authority.
 const frontGrip=Math.max(mu*frontLoad*.76,Math.sqrt(Math.max(0,(mu*frontLoad)**2-fxF*fxF)));
 const rearLimit=mu*rearLoad*(hand?.38:1);
 const rearGrip=Math.max(rearLimit*.62,Math.sqrt(Math.max(0,rearLimit**2-Math.min(Math.abs(fxR),rearLimit)**2)));
 let w=s.lat||0,r=s.yaw||0,sideAcc=0;
 const kr=u*Math.tan(s.delta)/L,kw=p.lr*kr;
 if(speed>2&&!s.reverse){
  const af=s.delta-Math.atan2(w+p.lf*r,Math.max(u,2));
  const ar=-Math.atan2(w-p.lr*r,Math.max(u,2));
  const ff=frontGrip*Math.tanh(76000*af/Math.max(frontGrip,1));
  const fr=rearGrip*Math.tanh(82000*ar/Math.max(rearGrip,1));
  sideAcc=(ff*Math.cos(s.delta)+fr)/p.mass;
  const rd=(p.lf*ff*Math.cos(s.delta)-p.lr*fr)/p.iz;
  w+=(sideAcc-u*r)*dt;r+=rd*dt;
  const blend=clamp((speed-2)/7,0,.78);
  w=kw+(w-kw)*blend;r=kr+(r-kr)*blend;
 }else{w=approach(w,kw,18,dt);r=approach(r,kr,18,dt);sideAcc=u*r;}
 const limit=clamp(1.65-speed*.006,1.25,1.65);r=clamp(r,-limit,limit);
 const acc=(fxF+fxR-resistance)/p.mass+w*r;
 let next=u+acc*dt;
 if((braking||hand||(!driven&&speed>0))&&Math.sign(next)!==sign)next=0;
 if(speed<.03&&!driven)next=0;
 s.lat=clamp(w,-12,12);s.yaw=r;s.accel=clamp((next-u)/dt,-14,8);s.sideAccel=clamp(sideAcc,-12,12);
 s.travel+=(u+next)*.5*dt;
 [s.pitch,s.pitchRate]=spring(s.pitch,s.pitchRate,-s.accel*.0055,95,15,dt);
 [s.roll,s.rollRate]=spring(s.roll,s.rollRate,s.sideAccel*.008,85,13,dt);
 const bump=(Math.sin(s.travel*2.3)*.0025+Math.sin(s.travel*5.7)*.0012)*Math.min(1,speed/5);
 [s.heave,s.heaveRate]=spring(s.heave,s.heaveRate,bump,130,18,dt);
 return Math.abs(next)<.0001?0:next;
}
const api={profiles,reset,advance};root.YDPhysics=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
