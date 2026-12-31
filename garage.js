// Avtomobil tanlash va yengil protsedural sedan modellari.
(()=>{
const names=['Malibu 2','Nexia 2','Cobalt'];
const original={body:me.userData.body,wheels:me.userData.wheels};
const cache=[original];let chosen=0;
const mat=(c,r=.4,m=.1)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:THREE.DoubleSide});
const loading=new Map();
function load(i){
 if(cache[i])return Promise.resolve(cache[i]);
 if(loading.has(i))return loading.get(i);
 const file=['','nexia','cobalt'][i];
 const task=new Promise((resolve,reject)=>{
  if(!THREE.GLTFLoader)return reject(Error('GLTFLoader unavailable'));
  new THREE.GLTFLoader().setMeshoptDecoder(globalThis.MeshoptDecoder).load('cars/'+file+'.glb?v=1',g=>{
   const body=new THREE.Group();body.add(g.scene);body.visible=false;
   body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}});const wheels=YDWheelRig(body,i);decorate(body,i);prepareLights(body);
   if(window.YDFeedback)YDFeedback.prepare(body);
   cache[i]={body,wheels};resolve(cache[i]);
  },undefined,reject);
 });
 loading.set(i,task);task.catch(()=>loading.delete(i));return task;
}
function prepareLights(body){
 const tail=[],head=[];body.updateMatrixWorld(true);
 body.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.material.color)return;
  const c=o.material.color,g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  const p=g.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld);
  if(p.z< -1.6&&c.r>.12&&c.r>c.g*3&&c.r>c.b*3){o.material=o.material.clone();o.material.emissive.setHex(0xff1008);o.material.emissiveIntensity=.12;tail.push(o.material)}
  else if(p.z>1.65&&p.y>.45&&p.y<1.1&&Math.min(c.r,c.g,c.b)>.35){o.material=o.material.clone();o.material.emissive.setHex(0xfff0d8);o.material.emissiveIntensity=0;head.push(o.material)}
 });body.ydTail=tail;body.ydHead=head;
}
function decorate(body,i){
 body.updateMatrixWorld(true);
 const ray=new THREE.Raycaster(),black=new THREE.MeshStandardMaterial({color:0x111318,roughness:.55}),rim=new THREE.MeshStandardMaterial({color:0x515964,metalness:.55,roughness:.35});
 function surface(y,side,x=0){
  ray.set(new THREE.Vector3(x,y,side*4),new THREE.Vector3(0,0,-side));
  const hit=ray.intersectObject(body,true)[0];return hit?hit.point.z:side*2.32;
 }
 for(const side of [-1,1]){
  const isNexia=i===1, y=isNexia&&side===-1?.80:.50,z=surface(y,side)+side*.012;
  const frame=new THREE.Mesh(new THREE.BoxGeometry(.53,.135,.025),rim);frame.position.set(0,y,z);if(isNexia&&side===-1)frame.rotation.x=.28;body.add(frame);
  const plate=new THREE.Mesh(new THREE.BoxGeometry(.50,.112,.028),black);plate.position.set(0,y,z+side*.012);if(isNexia&&side===-1)plate.rotation.x=.28;body.add(plate);
 }
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
 const ctx=canvas.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 58px Arial';ctx.fillStyle='#d4dce5';ctx.fillText(names[i].toUpperCase(),256,48);
 const tex=new THREE.CanvasTexture(canvas),badge=new THREE.Mesh(new THREE.PlaneGeometry(.48,.09),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 const y=i===2?.93:.78,x=i===2?.53:0;badge.position.set(x,y,surface(y,-1,x)-.02);if(i===2)badge.scale.set(.8,.8,1);badge.rotation.y=Math.PI;body.add(badge);
 // Project narrow red lens sections onto the supplied rear bodywork.
 const red=new THREE.MeshStandardMaterial({color:0xb51620,emissive:0xff1409,emissiveIntensity:.12,roughness:.27,metalness:.12,side:THREE.DoubleSide});
 for(const sign of [-1,1])for(const level of [0,1]){const P=[],I=[];
  for(let j=0;j<=4;j++){const t=j/4,X=sign*(.55+t*.22),Y=(i===1?.79:.75)+level*.12+t*.035,th=.012+.025*Math.sin(Math.PI*t);
   for(const y of [Y-th,Y+th]){ray.set(new THREE.Vector3(X,y,-4),new THREE.Vector3(0,0,1));const hit=ray.intersectObject(body,true)[0];
    if(!hit||hit.point.z> -1.7){P.length=0;break}P.push(X,y,hit.point.z-.012)}if(!P.length)break;
   if(j){const a=j*2;I.push(a-2,a-1,a,a-1,a+1,a)}}
  if(P.length===30){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();body.add(new THREE.Mesh(g,red))}
 }
}
window.YDModels={create:async i=>{
 if(!Number.isInteger(i)||i<0||i>=names.length)throw Error('Invalid vehicle');
 const data=await load(i),group=new THREE.Group(),body=YDFeedback.cloneBody(data.body);body.visible=true;
 body.position.set(0,0,0);body.rotation.set(0,0,0);group.add(body);
 const wheels=data.wheels.map(w=>{const hub=w.hub.clone(true);hub.visible=true;hub.rotation.y=0;
 const spin=hub.children[0];if(spin)spin.rotation.x=0;group.add(hub);return {hub,spin,front:w.front}});
 return {group,body,wheels};
}};
function select(i){
 if(!Number.isInteger(i)||i<0||i>=names.length)return;
 if(!cache[i])return;
 const old=cache[chosen];old.body.visible=false;for(const w of old.wheels)w.hub.visible=false;
 const next=cache[i];if(!next.body.parent)me.add(next.body);
 for(const w of next.wheels){if(!w.hub.parent)me.add(w.hub);w.hub.visible=true}
 next.body.visible=true;window.YD_CAR_INDEX=i;me.userData.body=next.body;me.userData.wheels=next.wheels;chosen=i;
 try{localStorage.setItem('yd-car-v3',String(i))}catch(_){}
}
let saved=0;try{saved=Number(localStorage.getItem('yd-car-v3')||0)}catch(_){}
if(Number.isInteger(saved)&&saved>0&&saved<names.length)load(saved).then(()=>{if(chosen===0&&!pending)select(saved)}).catch(()=>{});
const overlay=document.createElement('div');overlay.id='garage';overlay.hidden=true;
overlay.innerHTML='<section class="garage-panel" role="dialog" aria-modal="true" aria-label="Mashina tanlash"><header><div><small>YUNUSOBOD DRIVE</small><h2>Mashina tanlash</h2></div><button type="button" class="garage-close" aria-label="Yopish">×</button></header><div class="garage-view"><canvas aria-label="Mashinaning 3D ko‘rinishi"></canvas><button type="button" class="garage-prev" aria-label="Oldingi mashina">‹</button><button type="button" class="garage-next" aria-label="Keyingi mashina">›</button><span class="garage-fallback" hidden>3D ko‘rinish mavjud emas</span></div><div class="garage-options"></div><div class="garage-status" role="status"></div><button type="button" class="garage-confirm">Tanlab o‘ynash</button></section>';
document.body.append(overlay);
const options=overlay.querySelector('.garage-options'),view=overlay.querySelector('.garage-view'),canvas=view.querySelector('canvas');
let pending=null,approved=false,active=chosen,renderer,scene,camera,model,frame=0;
const buttons=names.map((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{active=i;refresh()};options.append(b);return b});
function preview(){
 if(!renderer){try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(35,1,.1,50);scene.add(new THREE.HemisphereLight(0xe7f2ff,0x596579,.95));const l=new THREE.DirectionalLight(0xffffff,1.8);l.position.set(4,7,3);scene.add(l)}catch(_){view.querySelector('span').hidden=false;return}}
 if(model)scene.remove(model);
 const data=cache[active];if(!data)return;model=new THREE.Group();
 const b=data.body.clone(true);b.visible=true;model.add(b);
 for(const w of data.wheels){const h=w.hub.clone(true);h.visible=true;model.add(h)}
 model.position.set(0,0,0);
 scene.add(model);
}
function refresh(){
 buttons.forEach((b,i)=>{b.classList.toggle('selected',i===active);b.setAttribute('aria-pressed',String(i===active))});
 const confirm=overlay.querySelector('.garage-confirm'),hint=overlay.querySelector('.garage-status'),i=active;
 confirm.disabled=!cache[i];hint.textContent=cache[i]?'3D ko‘rinish':'Model yuklanmoqda…';
 if(cache[i])preview();
 else load(i).then(()=>{if(active===i&&!overlay.hidden)refresh()}).catch(()=>{if(active===i){hint.textContent='Model yuklanmadi. Qayta tanlang.';confirm.disabled=true}});
}
function draw(t){if(overlay.hidden)return;frame=requestAnimationFrame(draw);if(!renderer)return;
 const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 const a=.75+t*.00016;const dist=Math.max(7.5,5.5/(2*Math.tan(35*Math.PI/360)*Math.min(1,w/h)));camera.position.set(Math.sin(a)*dist,1.1+dist*.23,Math.cos(a)*dist);camera.lookAt(0,.75,0);renderer.render(scene,camera);
}
function open(b){pending=b;active=chosen;overlay.hidden=false;refresh();cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);buttons[active].focus()}
function close(){overlay.hidden=true;cancelAnimationFrame(frame);if(pending)pending.focus();pending=null}
for(const id of ['mOff','mOn']){const b=document.getElementById(id);b.addEventListener('click',e=>{if(approved)return;e.preventDefault();e.stopImmediatePropagation();open(b)},true)}
overlay.querySelector('.garage-close').onclick=close;
overlay.querySelector('.garage-prev').onclick=()=>{active=(active+names.length-1)%names.length;refresh()};
overlay.querySelector('.garage-next').onclick=()=>{active=(active+1)%names.length;refresh()};
overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
document.addEventListener('keydown',e=>{if(!overlay.hidden&&e.key==='Escape'){e.stopPropagation();close()}},true);
overlay.querySelector('.garage-confirm').onclick=()=>{const b=pending;if(!b||!cache[active])return;select(active);close();approved=true;try{b.click()}finally{approved=false}};
})();
