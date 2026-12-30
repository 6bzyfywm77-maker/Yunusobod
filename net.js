// ---- onlayn: bir xil xona nomi = bitta shahar (PeerJS)
(()=>{
const btn=document.createElement('button');btn.textContent='🌐 Onlayn';btn.style.cssText='position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:50;padding:8px 14px;border:0;border-radius:20px;background:#000a;color:#fff;font:600 14px sans-serif';document.body.append(btn);
const me_id=Math.random().toString(36).slice(2,8),others=new Map(),conns=new Set();let timer;
const car=()=>{const keep=me.userData;me.userData={};const g=new THREE.Group();for(const o of [keep.body,...keep.wheels.map(w=>w.hub)])g.add(o.clone(true));me.userData=keep;S.add(g);return g};
const show=m=>{if(m.i===me_id||![m.x,m.z,m.a].every(Number.isFinite))return;let o=others.get(m.i);if(!o){if(others.size>=8)return;o={g:car()};o.g.position.set(m.x,0,m.z);others.set(m.i,o)}Object.assign(o,m,{t:Date.now()})};
(function move(){for(const [i,o] of others){if(Date.now()-o.t>4000){S.remove(o.g);others.delete(i);continue}o.g.position.x+=(o.x-o.g.position.x)*.2;o.g.position.z+=(o.z-o.g.position.z)*.2;o.g.rotation.y+=Math.atan2(Math.sin(o.a-o.g.rotation.y),Math.cos(o.a-o.g.rotation.y))*.2}requestAnimationFrame(move)})();
const wire=(c,host)=>{c.on('open',()=>conns.add(c));c.on('data',m=>{show(m);if(host)for(const k of conns)if(k!==c)k.send(m)});c.on('close',()=>conns.delete(c))};
function join(room){const id='yunusobod-drive-'+room,status=s=>btn.textContent='🌐 '+room+' · '+s;
 clearInterval(timer);conns.clear();status('ulanmoqda');
 let p=new Peer(id);
 p.on('open',()=>status('siz xona egasi'));p.on('connection',c=>wire(c,true));
 p.on('error',e=>{if(e.type!=='unavailable-id')return status('xato');p.destroy();p=new Peer();p.on('open',()=>{const c=p.connect(id);wire(c);c.on('open',()=>status('ulandi'));c.on('close',()=>setTimeout(()=>{p.destroy();join(room)},1000+Math.random()*2000))});p.on('error',()=>status('xato'))});
 timer=setInterval(()=>{for(const c of conns)if(c.open)c.send({i:me_id,x,z,a});btn.textContent='🌐 '+room+' · '+(others.size+1)+' kishi'},100)}
btn.onclick=()=>{if(typeof Peer==='undefined')return alert('Internet kerak');if(timer)return;const r=(prompt('Xona nomi (do‘stingiz bilan bir xil yozing):','toshkent')||'').toLowerCase().replace(/[^a-z0-9]/g,'');if(r)join(r)};
})();
