// Online o‘yin, suhbat va kamera boshqaruvi.
(()=>{
const make=(tag,cls,parent=document.body)=>{const e=document.createElement(tag);e.className=cls;parent.append(e);return e};
const icons={
 chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l1.5-4A8.5 8.5 0 1 1 21 11.5Z"/>',
 mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
 horn:'<path d="M3 10h4l9-5v14l-9-5H3zM19 9a4 4 0 0 1 0 6"/>',
 send:'<path d="m3 11 18-8-8 18-2-8-8-2ZM11 13 21 3"/>'
};
const icon=(el,key)=>{el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>'};
const button=(parent,key,label)=>{const b=make('button','yd-icon',parent);b.type='button';icon(b,key);b.title=label;b.setAttribute('aria-label',label);return b};
const bar=make('div','yd-online-bar');bar.hidden=true;
const status=make('span','yd-status',bar);status.setAttribute('role','status');
const retry=make('button','yd-retry',bar);retry.type='button';retry.textContent='Qayta ulash';retry.hidden=true;
const chatBtn=button(bar,'chat','Chatni ochish');
const micBtn=button(bar,'mic','Mikrofonni yoqish');micBtn.setAttribute('aria-pressed','false');
const horn=button(document.body,'horn','Signal (H)');horn.classList.add('yd-horn');horn.hidden=true;
const feed=make('div','yd-feed');feed.setAttribute('role','log');feed.setAttribute('aria-live','polite');
const overlay=make('div','yd-chat');overlay.hidden=true;
const dialog=make('section','yd-chat-dialog',overlay);dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','yd-chat-title');
const header=make('div','yd-chat-header',dialog);
const title=make('h2','',header);title.id='yd-chat-title';title.textContent='O‘yin chati';
const close=make('button','yd-chat-close',header);close.type='button';close.textContent='×';close.setAttribute('aria-label','Chatni yopish');
const hint=make('p','yd-chat-hint',dialog);hint.textContent='Xabar shu onlayn o‘yindagi ishtirokchilarga yuboriladi.';
const history=make('div','yd-history',dialog);history.setAttribute('aria-label','Xabarlar tarixi');
const form=make('form','yd-compose',dialog);
const input=make('input','yd-chat-input',form);input.type='text';input.maxLength=120;input.placeholder='Xabar yozing…';input.setAttribute('aria-label','Xabar matni');input.autocomplete='off';
const sendBtn=button(form,'send','Xabar yuborish');sendBtn.type='submit';
const id=Math.random().toString(36).slice(2,10);
let mode=false,ready=false,host=false,peer=null,epoch=0,retryTimer=0,tick=0,stream=null,chatWas=false,chatOpen=false;
let sound=null;
const conns=new Set(),others=new Map(),calls=new Map(),audios=new Set(),messages=[];
const setStatus=(s,bad=false)=>{if(status.textContent!==s)status.textContent=s;status.classList.toggle('is-error',bad);retry.hidden=!bad};
const beep=()=>{try{sound=sound||new (window.AudioContext||window.webkitAudioContext)();sound.resume();const t=sound.currentTime,g=sound.createGain();g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);g.connect(sound.destination);for(const f of [405,510]){const o=sound.createOscillator();o.type='square';o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+.35)}}catch(_){}};
const broadcast=(m,skip)=>{for(const c of conns)if(c!==skip&&c.open){try{c.send(m)}catch(_){}}};
const addMessage=(who,text)=>{const m={who,text};messages.push(m);if(messages.length>50)messages.shift();
 const line=make('div','yd-message',feed);const label=make('strong','',line);label.textContent=who;const body=make('span','',line);body.textContent=text;
 while(feed.children.length>3)feed.firstElementChild.remove();setTimeout(()=>line.remove(),12000);
 const row=make('div','yd-history-row',history);row.textContent=who+': '+text;while(history.children.length>50)history.firstElementChild.remove();history.scrollTop=history.scrollHeight;
};
const showChat=()=>{if(!mode||chatOpen)return;chatOpen=true;chatWas=on;on=false;keys={};overlay.hidden=false;document.body.classList.add('yd-typing');history.scrollTop=history.scrollHeight;input.focus()};
const hideChat=()=>{if(!chatOpen)return;chatOpen=false;overlay.hidden=true;document.body.classList.remove('yd-typing');keys={};on=chatWas;chatBtn.focus()};
chatBtn.onclick=showChat;close.onclick=hideChat;
overlay.addEventListener('pointerdown',e=>{if(e.target===overlay)hideChat()});
document.addEventListener('keydown',e=>{if(!chatOpen)return;e.stopPropagation();if(e.key==='Escape'){e.preventDefault();hideChat()}},true);
document.addEventListener('keyup',e=>{if(chatOpen)e.stopPropagation()},true);
form.onsubmit=e=>{e.preventDefault();const s=input.value.trim();if(!s)return;if(!ready){hint.textContent='Ulanish tugashini kuting yoki qayta ulaning.';return}
 addMessage('Siz',s);broadcast({t:'chat',i:id,m:s});input.value='';hint.textContent='Xabar yuborildi.';input.focus()};
const viewport=()=>{const v=window.visualViewport;document.documentElement.style.setProperty('--chat-height',(v?v.height:innerHeight)+'px');document.documentElement.style.setProperty('--chat-top',(v?v.offsetTop:0)+'px')};
if(window.visualViewport)visualViewport.addEventListener('resize',viewport);addEventListener('resize',viewport);viewport();
const remoteCar=()=>{const keep=me.userData;const g=new THREE.Group();for(const o of [keep.body,...keep.wheels.map(w=>w.hub)])g.add(o.clone(true));g.traverse(o=>o.castShadow=false);S.add(g);return g};
const receive=(m,from)=>{if(!m||typeof m!=='object'||typeof m.i!=='string'||m.i===id||m.i.length>32)return;
 if(m.t==='chat'){if(typeof m.m!=='string')return;const s=m.m.trim().slice(0,120);if(!s)return;if(host)broadcast({t:'chat',i:m.i,m:s},from);addMessage('O‘yinchi',s);return}
 if(m.t==='horn'){if(host)broadcast(m,from);const o=others.get(m.i);if(o&&Math.hypot(o.x-x,o.z-z)<120)beep();return}
 if(m.t!=='state'||![m.x,m.z,m.a].every(Number.isFinite))return;
 if(host)broadcast(m,from);
 const now=performance.now();let o=others.get(m.i);
 if(!o){if(others.size>=24)return;o={g:remoteCar(),x:m.x,z:m.z,a:m.a,vx:0,vz:0,at:now};o.g.position.set(m.x,0,m.z);others.set(m.i,o)}
 else{const dt=Math.max(.05,(now-o.at)/1000);o.vx=(m.x-o.x)/dt;o.vz=(m.z-o.z)/dt}
 Object.assign(o,{x:m.x,z:m.z,a:m.a,at:now});
};
const micOff=()=>{for(const c of calls.values())try{c.close()}catch(_){}calls.clear();if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;micBtn.setAttribute('aria-pressed','false');micBtn.title='Mikrofonni yoqish';micBtn.setAttribute('aria-label',micBtn.title)};
const ring=()=>{if(!stream||!peer||!peer.open)return;for(const p of peerIds){if(calls.has(p))continue;try{const c=peer.call(p,stream);if(c){calls.set(p,c);c.on('close',()=>calls.delete(p));c.on('error',()=>calls.delete(p))}}catch(_){}}};
const peerIds=new Set();
const hear=p=>p.on('call',c=>{if(!stream){c.close();return}c.answer(stream);c.on('stream',s=>{const a=new Audio();a.srcObject=s;audios.add(a);a.play().catch(()=>{});c.on('close',()=>{a.pause();a.srcObject=null;audios.delete(a)})})});
micBtn.onclick=async()=>{if(stream){micOff();return}if(!ready){setStatus('Ulanish kutilmoqda');return}
 try{if(!navigator.mediaDevices?.getUserMedia)throw Error();stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});micBtn.setAttribute('aria-pressed','true');micBtn.title='Mikrofonni o‘chirish';micBtn.setAttribute('aria-label',micBtn.title);ring()}catch(_){setStatus('Mikrofonga ruxsat berilmadi',true)}};
const cleanup=()=>{epoch++;ready=false;clearInterval(tick);tick=0;clearTimeout(retryTimer);micOff();
 for(const c of conns)try{c.close()}catch(_){}conns.clear();peerIds.clear();
 if(peer){try{peer.destroy()}catch(_){}peer=null}
 for(const a of audios){a.pause();a.srcObject=null}audios.clear();
 for(const o of others.values())S.remove(o.g);others.clear();
};
const schedule=(s)=>{cleanup();if(!mode)return;setStatus(s,true);retryTimer=setTimeout(connect,3500+Math.random()*2000)};
const wire=(c,isHost,g)=>{c.on('open',()=>{if(g!==epoch)return;c._hostLink=!isHost;conns.add(c);peerIds.add(c.peer);if(!isHost)activate();ring()});
 c.on('data',m=>{if(g===epoch)receive(m,c)});
 c.on('close',()=>{conns.delete(c);peerIds.delete(c.peer);if(g!==epoch)return;if(!isHost)schedule('Qayta ulanmoqda…');else if(ready)setStatus('Onlayn · '+(conns.size+1)+' kishi')});
 c.on('error',()=>{if(g===epoch&&!isHost)schedule('Ulanish uzildi')});
};
const activate=()=>{ready=true;setStatus('Onlayn');clearInterval(tick);tick=setInterval(()=>{
 broadcast({t:'state',i:id,x:+x.toFixed(2),z:+z.toFixed(2),a:+a.toFixed(3)});
 setStatus('Onlayn · '+(host?conns.size+1:others.size+1)+' kishi');
},100)};
const connect=()=>{cleanup();if(!mode)return;const g=epoch;host=true;setStatus('Ulanmoqda…');
 const fail=()=>{if(g===epoch)schedule('Ulanib bo‘lmadi')};
 const setup=(p,isHost)=>{peer=p;hear(p);
  p.on('connection',c=>{if(g!==epoch){c.close();return}if(isHost)wire(c,true,g);else c.close()});
  p.on('open',()=>{if(g!==epoch)return;if(isHost)activate();else{const c=p.connect('yunusobod-drive-shared-v2',{reliable:true});wire(c,false,g);setTimeout(()=>{if(g===epoch&&!ready)fail()},12000)}});
  p.on('error',e=>{if(g!==epoch)return;if(isHost&&e.type==='unavailable-id'){
    p.destroy();host=false;try{setup(new Peer(),false)}catch(_){fail()}
   }else fail()});
  p.on('disconnected',()=>{if(g!==epoch)return;try{if(!p.destroyed)p.reconnect()}catch(_){}setTimeout(()=>{if(g===epoch&&p.disconnected)fail()},8000)});
 };
 try{setup(new Peer('yunusobod-drive-shared-v2'),true)}catch(_){fail()}
};
const loadPeer=()=>new Promise((resolve,reject)=>{if(window.Peer)return resolve();const s=document.createElement('script');s.src='vendor/peerjs.min.js';s.onload=()=>window.Peer?resolve():reject();s.onerror=reject;document.head.append(s)});
window.startOnline=()=>{if(mode)return;mode=true;bar.hidden=false;setStatus('Ulanmoqda…');loadPeer().then(()=>{if(mode)connect()}).catch(()=>setStatus('Internetni tekshiring',true))};
retry.onclick=()=>{if(window.Peer)connect();else{mode=false;window.startOnline()}};
let hornUntil=0;const honk=()=>{const t=performance.now();if(t<hornUntil)return;hornUntil=t+400;beep();if(ready)broadcast({t:'horn',i:id})};
horn.onclick=honk;addEventListener('keydown',e=>{if(on&&!chatOpen&&e.code==='KeyH'&&!e.repeat)honk()});
document.getElementById('go').addEventListener('click',()=>{horn.hidden=false});
addEventListener('pagehide',()=>{mode=false;cleanup()});
let last=performance.now();
(function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;
 for(const [i,o] of others){const age=(now-o.at)/1000;if(age>5){S.remove(o.g);others.delete(i);continue}
 const p=o.g.position,k=1-Math.exp(-dt*12),lead=Math.min(age,.25),tx=o.x+o.vx*lead,tz=o.z+o.vz*lead;
 if(Math.hypot(tx-p.x,tz-p.z)>30)p.set(tx,0,tz);else{p.x+=(tx-p.x)*k;p.z+=(tz-p.z)*k}
 o.g.rotation.y+=Math.atan2(Math.sin(o.a-o.g.rotation.y),Math.cos(o.a-o.g.rotation.y))*k;
 }requestAnimationFrame(frame)})(last);
})();
