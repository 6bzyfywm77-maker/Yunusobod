// ---- erkin kamera, signal, onlayn, chat, mikrofon
(()=>{
const el=(tag,css,text,to=document.body)=>{const e=document.createElement(tag);e.style.cssText=css;e.textContent=text;to.append(e);return e};
const B='border:0;border-radius:20px;background:#000a;color:#fff;font:600 14px sans-serif;padding:8px 14px;touch-action:none;';
// barmoq bilan atrofga qarash; qo'yib yuborilgach 2.5 s da orqaga qaytadi
const look=window.look={a:0,h:0};let drag=null,freeAt=0;const cv=R.domElement;cv.style.touchAction='none';
cv.addEventListener('pointerdown',e=>{if(!drag){drag={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;look.a-=(e.clientX-drag.x)*.008;look.h=Math.max(-1.2,Math.min(5,look.h+(e.clientY-drag.y)*.02));drag.x=e.clientX;drag.y=e.clientY});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(drag&&e.pointerId===drag.id){drag=null;freeAt=Date.now()+2500}});
// signal
let ac;const beep=vol=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();const g=ac.createGain(),t=ac.currentTime;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+.4);g.gain.linearRampToValueAtTime(0,t+.5);g.connect(ac.destination);for(const f of[405,510]){const o=ac.createOscillator();o.type='square';o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+.5)}};
const bar=el('div','position:fixed;left:50%;top:calc(62px + env(safe-area-inset-top));transform:translateX(-50%);z-index:50;display:none;gap:6px;white-space:nowrap','');
const online=el('button',B,'🌐 Onlayn',bar),chatB=el('button',B,'💬',bar),hornB=el('button',B,'📢',bar),micB=el('button',B,'🎤✕',bar);
const panel=el('div','position:fixed;left:50%;top:106px;transform:translateX(-50%);z-index:51;display:none;flex-wrap:wrap;gap:6px;justify-content:center;width:300px','');
const log=el('div','position:fixed;left:50%;top:40%;transform:translateX(-50%);z-index:49;pointer-events:none;text-align:center;color:#fff;font:600 14px sans-serif;text-shadow:0 1px 4px #000;max-width:60%','');
const note=s=>{const d=el('div','',s,log);if(log.children.length>4)log.firstChild.remove();setTimeout(()=>d.remove(),7000)};
const id=Math.random().toString(36).slice(2,6),name='Mehmon '+id,others=new Map(),conns=new Set(),calls=new Map(),audios=new Map();
let peer,room,stream,timer;
const send=(m,skip)=>{for(const c of conns)if(c!==skip&&c.open)c.send(m)};
const say=text=>{if(!room)return note('Avval 🌐 Onlayn tugmasini bosing');note('Siz: '+text);send({t:'c',i:id,m:text})};
for(const q of['Salom!','Orqamdan yur','Qayerdasan?','Ketdik!','Rahmat','✏️ Yozish'])el('button',B,q,panel).onclick=()=>{panel.style.display='none';const s=q[0]==='✏'?(prompt('Xabar:')||'').trim().slice(0,80):q;if(s)say(s)};
chatB.onclick=()=>panel.style.display=panel.style.display==='none'?'flex':'none';
hornB.onpointerdown=e=>{e.preventDefault();beep(.12);send({t:'h',i:id})};
// boshqa o'yinchilar mashinasi (soyasiz, yengil)
const car=()=>{const keep=me.userData;me.userData={};const g=new THREE.Group();for(const o of[keep.body,...keep.wheels.map(w=>w.hub)])g.add(o.clone(true));me.userData=keep;g.traverse(o=>o.castShadow=false);S.add(g);return g};
const got=(m,from,host)=>{if(!m||m.i===id)return;if(host)send(m,from);
 if(m.t==='c')return note('Mehmon '+String(m.i).slice(0,4)+': '+String(m.m).slice(0,80));
 let o=others.get(m.i);
 if(m.t==='h'){if(o&&Math.hypot(o.x-x,o.z-z)<120)beep(.06);return}
 if(![m.x,m.z,m.a].every(Number.isFinite))return;const now=performance.now();
 if(!o){if(others.size>=8)return;o={g:car(),x:m.x,z:m.z,vx:0,vz:0,at:now};o.g.position.set(m.x,0,m.z);others.set(m.i,o)}
 else{const dt=Math.max(.05,(now-o.at)/1000);o.vx=(m.x-o.x)/dt;o.vz=(m.z-o.z)/dt}
 Object.assign(o,{x:m.x,z:m.z,a:m.a,p:m.p,at:now})};
document.getElementById('go').addEventListener('click',()=>bar.style.display='flex');
let last=performance.now();
(function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;
 if(!drag&&Date.now()>freeAt){const k=Math.max(0,1-dt*3);look.a=Math.atan2(Math.sin(look.a),Math.cos(look.a))*k;look.h*=k}
 for(const [i,o] of others){const age=(now-o.at)/1000;if(age>5){S.remove(o.g);others.delete(i);continue}
  const p=o.g.position,lead=Math.min(age,.25),k=1-Math.exp(-dt*12),tx=o.x+o.vx*lead,tz=o.z+o.vz*lead;
  if(Math.hypot(tx-p.x,tz-p.z)>30)p.set(tx,0,tz);else{p.x+=(tx-p.x)*k;p.z+=(tz-p.z)*k}
  o.g.rotation.y+=Math.atan2(Math.sin(o.a-o.g.rotation.y),Math.cos(o.a-o.g.rotation.y))*k}
 requestAnimationFrame(frame)})(last);
// mikrofon: har bir o'yinchiga to'g'ridan-to'g'ri ovoz
const ring=()=>{if(!stream||!peer||!peer.open)return;for(const o of others.values())if(o.p&&!calls.has(o.p)){const c=peer.call(o.p,stream);if(c){calls.set(o.p,c);c.on('close',()=>calls.delete(o.p))}}};
const micOff=()=>{for(const c of calls.values())c.close();calls.clear();if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;micB.textContent='🎤✕'};
micB.onclick=async()=>{if(!room)return note('Avval 🌐 Onlayn tugmasini bosing');if(stream)return micOff();
 try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});micB.textContent='🎤 yoniq';ring()}catch(e){note('Mikrofonga ruxsat berilmadi')}};
const hear=p=>p.on('call',c=>{c.answer();c.on('stream',s=>{let a=audios.get(c.peer);if(!a){a=new Audio();audios.set(c.peer,a)}a.srcObject=s;a.play().catch(()=>addEventListener('pointerdown',()=>a.play(),{once:true}))})});
const wire=(c,host)=>{c.on('open',()=>conns.add(c));c.on('data',m=>got(m,c,host));c.on('close',()=>conns.delete(c))};
let shown='';const status=s=>{const t='🌐 '+room+' · '+s;if(t!==shown)online.textContent=shown=t};
function join(){const hid='yunusobod-drive-'+room;clearInterval(timer);conns.clear();micOff();status('ulanmoqda');
 peer=new Peer(hid);hear(peer);peer.on('connection',c=>wire(c,true));
 peer.on('open',()=>start());
 peer.on('error',e=>{if(e.type==='peer-unavailable')return;if(e.type!=='unavailable-id')return status('xato');peer.destroy();peer=new Peer();hear(peer);peer.on('open',()=>{const c=peer.connect(hid);wire(c);c.on('open',start);c.on('close',()=>setTimeout(()=>{peer.destroy();join()},1000+Math.random()*2000))});peer.on('error',e=>{if(e.type!=='peer-unavailable')status('xato')})})}
let n=0;const start=()=>{clearInterval(timer);status('1 kishi');timer=setInterval(()=>{if(conns.size){send({t:'s',i:id,p:peer.id,x:+x.toFixed(2),z:+z.toFixed(2),a:+a.toFixed(3)})}if(++n%12===0){status((others.size+1)+' kishi');ring()}},90)};
online.onclick=()=>{if(typeof Peer==='undefined')return note('Internet kerak');if(room)return;room=(prompt('Xona nomi (do‘stingiz bilan bir xil):','toshkent')||'').toLowerCase().replace(/[^a-z0-9]/g,'');if(room)join()};
})();
