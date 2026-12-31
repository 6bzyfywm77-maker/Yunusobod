// ---- erkin kamera, signal, onlayn, chat, mikrofon
(()=>{
// barmoq bilan atrofga qarash; qo'yib yuborilgach 2.5 s da orqaga qaytadi
const look=window.look={a:0,h:0};let drag=null,freeAt=0;const cv=R.domElement;cv.style.touchAction='none';
cv.addEventListener('pointerdown',e=>{if(!drag){drag={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;look.a-=(e.clientX-drag.x)*.008;look.h=Math.max(-1.2,Math.min(5,look.h+(e.clientY-drag.y)*.02));drag.x=e.clientX;drag.y=e.clientY});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(drag&&e.pointerId===drag.id){drag=null;freeAt=Date.now()+2500}});
// signal
let ac;const beep=vol=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();const g=ac.createGain(),t=ac.currentTime;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+.4);g.gain.linearRampToValueAtTime(0,t+.5);g.connect(ac.destination);for(const f of[405,510]){const o=ac.createOscillator();o.type='square';o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+.5)}};
const $_=q=>document.querySelector(q);
const I={home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',chat:'M4 4h16v12H9l-5 4zM8 9h8M8 12h5',mic:'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3',micOff:'M9 6a3 3 0 016 0v5M9 10v1a3 3 0 004.500 2.600M5 11a7 7 0 0011 5.700M19 11a7 7 0 01-.600 2.800M12 18v3M4 4l16 16',horn:'M4 10v4h4l7 5V5l-7 5zM18 9a4 4 0 010 6',ppl:'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM2.500 20a6.500 6.500 0 0113 0M16 4.500a3.500 3.500 0 010 6.500M18 14.500a6.500 6.500 0 013.500 5.500'};
const svg=k=>'<svg viewBox="0 0 24 24"><path d="'+I[k]+'"/></svg>';
const btn=(id,label,html,top,cls='')=>{const b=document.createElement('button');b.id=id;b.className='ic '+cls;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=html;if(top)b.style.top='calc('+top+'px + env(safe-area-inset-top))';document.body.append(b);return b};
const homeB=btn('home','Bosh sahifa',svg('home'));
const countB=btn('count','O‘yinchilar soni',svg('ppl')+'<span>…</span>');
const chatB=btn('chatB','Chat',svg('chat')+'<b></b>',0);
const micB=btn('micB','Mikrofon',svg('micOff'),0,'off');
const hornB=btn('hornB','Signal',svg('horn'),0);
for(const b of[countB,chatB,micB])b.hidden=true;
document.body.insertAdjacentHTML('beforeend','<div id="log"></div><div id="chat" hidden><header>Umumiy chat<button type="button" id="cx" aria-label="Chatni yopish">✕</button></header><div id="msgs"></div><div id="quick"></div><form><input maxlength="120" placeholder="Xabar yozing…" autocomplete="off" enterkeyhint="send"><button>Yuborish</button></form></div>');
const chat=$_('#chat'),inp=$_('#chat input'),msgs=$_('#msgs'),log=$_('#log');let unread=0;
const note=s=>{const d=document.createElement('div');d.textContent=s;log.append(d);if(log.children.length>3)log.firstChild.remove();setTimeout(()=>d.remove(),5000)};
const msg_=(s,mine)=>{const p=document.createElement('p');p.textContent=s;if(mine)p.className='me';msgs.append(p);if(msgs.children.length>60)msgs.firstChild.remove();msgs.scrollTop=1e6;if(chat.hidden&&!mine){note(s);$_('#chatB b').textContent=++unread}};
const id=Math.random().toString(36).slice(2,6),others=new Map(),conns=new Set(),calls=new Map(),audios=new Map();
let peer,room,stream,timer;
const send=(m,skip)=>{for(const c of conns)if(c!==skip&&c.open)c.send(m)};
const say=text=>{text=text.trim();if(!text)return;if(!conns.size)msg_('Hozircha chatda boshqa o‘yinchi yo‘q',false);msg_(text,true);send({t:'c',i:id,m:text})};
const openChat=v=>{chat.hidden=!v;for(const k in keys)keys[k]=false;if(v){unread=0;$_('#chatB b').textContent='';log.innerHTML='';msgs.scrollTop=1e6}else inp.blur()};
chatB.onclick=()=>openChat(chat.hidden);$_('#cx').onclick=()=>openChat(false);
$_('#chat form').onsubmit=e=>{e.preventDefault();say(inp.value);inp.value=''};
for(const n of['keydown','keyup'])chat.addEventListener(n,e=>{e.stopPropagation();if(e.key==='Escape')openChat(false)});
for(const q of['Salom!','Orqamdan yur','Qayerdasan?','Ketdik!','Rahmat']){const b=document.createElement('button');b.textContent=q;b.onclick=()=>say(q);$_('#quick').append(b)}
const horn=()=>{beep(.12);send({t:'h',i:id})};
hornB.onpointerdown=e=>{e.preventDefault();horn()};
addEventListener('keydown',e=>{if(document.getElementById('start')||e.repeat)return;if(e.code==='KeyH')horn();if(e.code==='Enter'&&room){e.preventDefault();openChat(true);inp.focus()}});
homeB.onclick=()=>{if(peer)peer.destroy();location.reload()};
// boshqa o'yinchilar mashinasi (soyasiz, yengil)
function model(o,i){if(o.want===i)return;o.want=i;
 if(!window.YDModels){o.want=-1;return}
 YDModels.create(i).then(v=>{if(o.want!==i||!o.g.parent)return;
  if(o.car)o.g.remove(o.car.group);o.car=v;o.model=i;o.g.add(v.group);v.group.traverse(q=>q.castShadow=false);
  YDFeedback.lights(v.body,o.state);}).catch(()=>{if(o.want===i)o.want=-1});
}
const got=(m,from,host)=>{if(!m||m.i===id)return;if(host)send(m,from);
 if(m.t==='c')return msg_('Mehmon '+String(m.i).slice(0,4)+': '+String(m.m).slice(0,120));
 let o=others.get(m.i);
 if(m.t==='h'){if(o&&Math.hypot(o.x-x,o.z-z)<120)beep(.06);return}
 if(m.t!=='s'||![m.x,m.z,m.a].every(Number.isFinite))return;const now=performance.now();
 if(!o){if(others.size>=24)return;const g=new THREE.Group();S.add(g);o={g,car:null,want:-1,x:m.x,z:m.z,vx:0,vz:0,at:now};o.g.position.set(m.x,0,m.z);others.set(m.i,o)}
 else{const dt=Math.max(.05,(now-o.at)/1000);o.vx=(m.x-o.x)/dt;o.vz=(m.z-o.z)/dt}
 Object.assign(o,{x:m.x,z:m.z,a:m.a,p:m.p,at:now,state:{brake:m.b===true,reverse:m.r===true,lights:m.l===true}});
 model(o,Number.isInteger(m.c)&&m.c>=0&&m.c<3?m.c:0);if(o.car)YDFeedback.lights(o.car.body,o.state)};
let last=performance.now();
(function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;
 if(!drag&&Date.now()>freeAt){const k=Math.max(0,1-dt*3);look.a=Math.atan2(Math.sin(look.a),Math.cos(look.a))*k;look.h*=k}
 for(const [i,o] of others){const age=(now-o.at)/1000;if(age>5){S.remove(o.g);others.delete(i);continue}
  const p=o.g.position,oldX=p.x,oldZ=p.z,lead=Math.min(age,.25),k=1-Math.exp(-dt*12),tx=o.x+o.vx*lead,tz=o.z+o.vz*lead;
  if(Math.hypot(tx-p.x,tz-p.z)>30)p.set(tx,0,tz);else{p.x+=(tx-p.x)*k;p.z+=(tz-p.z)*k}
  o.g.rotation.y+=Math.atan2(Math.sin(o.a-o.g.rotation.y),Math.cos(o.a-o.g.rotation.y))*k;
  if(o.car){const dist=(p.x-oldX)*Math.sin(o.g.rotation.y)+(p.z-oldZ)*Math.cos(o.g.rotation.y);
   if(Math.abs(dist)<5)for(const w of o.car.wheels)if(w.spin)w.spin.rotation.x+=dist/(YDPhysics.profiles[o.model??o.want]?.radius||.32)} }
 requestAnimationFrame(frame)})(last);
// mikrofon: har bir o'yinchiga to'g'ridan-to'g'ri ovoz
const mic_=v=>{micB.innerHTML=svg(v?'mic':'micOff');micB.classList.toggle('on',v);micB.classList.toggle('off',!v)};
const ring=()=>{if(!stream||!peer||!peer.open)return;for(const o of others.values())if(o.p&&!calls.has(o.p)){const c=peer.call(o.p,stream);if(c){calls.set(o.p,c);c.on('close',()=>calls.delete(o.p))}}};
const micOff=()=>{for(const c of calls.values())c.close();calls.clear();if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;mic_(false)};
micB.onclick=async()=>{if(!room)return;if(stream)return micOff();
 try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});mic_(true);ring()}catch(e){note('Mikrofonga ruxsat berilmadi')}};
const hear=p=>p.on('call',c=>{c.answer();c.on('stream',s=>{let a=audios.get(c.peer);if(!a){a=new Audio();audios.set(c.peer,a)}a.srcObject=s;a.play().catch(()=>addEventListener('pointerdown',()=>a.play(),{once:true}))})});
const wire=(c,host)=>{c.on('open',()=>conns.add(c));c.on('data',m=>got(m,c,host));c.on('close',()=>conns.delete(c))};
const count=s=>{$_('#count span').textContent=s};
// hamma bitta umumiy xonaga kiradi: birinchi kirgan mezbon bo'ladi
let again,n=0;const retry=()=>{count('…');clearTimeout(again);clearInterval(timer);again=setTimeout(()=>{if(peer)peer.destroy();join()},1500+Math.random()*2500)};
const start=()=>{clearInterval(timer);count('1');timer=setInterval(()=>{if(conns.size)send({t:'s',i:id,p:peer.id,x:+x.toFixed(2),z:+z.toFixed(2),a:+a.toFixed(3),c:window.YD_CAR_INDEX||0,b:!!window.YD_DRIVE_LIGHTS?.brake,r:!!window.YD_DRIVE_LIGHTS?.reverse,l:!!window.YD_DRIVE_LIGHTS?.lights});if(++n%12===0){count(others.size+1);ring()}},90)};
function join(){const hid='yunusobod-drive-hamma';conns.clear();calls.clear();count('…');
 peer=new Peer(hid);hear(peer);peer.on('connection',c=>wire(c,true));peer.on('open',start);
 peer.on('error',e=>{if(e.type==='peer-unavailable')return;if(e.type!=='unavailable-id')return retry();
  peer.destroy();const p=peer=new Peer();hear(p);p.on('error',e=>{if(e.type!=='peer-unavailable'||!conns.size)retry()});
  p.on('open',()=>{const c=p.connect(hid);wire(c);c.on('open',start);c.on('close',retry)})})}
const enter=()=>{const g=document.getElementById('go');if(g)g.click()};
$_('#mOff').onclick=enter;
$_('#mOn').onclick=()=>{if(typeof Peer==='undefined')return alert('Online uchun internet kerak');room='hamma';for(const b of[countB,chatB,micB])b.hidden=false;enter();join()};
$_('#mSet').onclick=()=>document.getElementById('gear').click();
})();
