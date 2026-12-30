// Avtomobil tanlash va yengil protsedural sedan modellari.
(()=>{
const names=['Malibu 2','Gentra','Cobalt','Nexia 2'];
const profiles=[
 null,
 {len:4.55,width:1.76,height:1.48,roof:1.05,front:1.0,back:1.0,light:0xc8e6ff},
 {len:4.48,width:1.72,height:1.53,roof:.87,front:.96,back:1.08,light:0xe4efff},
 {len:4.48,width:1.69,height:1.40,roof:1.0,front:.94,back:1.03,light:0xffe9c8}
];
const original={body:me.userData.body,wheels:me.userData.wheels};
const cache=[original];let chosen=0;
const mat=(c,r=.4,m=.1)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:THREE.DoubleSide});
const loading=new Map();
function load(i){
 if(cache[i])return Promise.resolve(cache[i]);
 if(loading.has(i))return loading.get(i);
 const file=['','gentra','cobalt','nexia'][i];
 const task=new Promise((resolve,reject)=>{
  if(!THREE.GLTFLoader)return reject(Error('GLTFLoader unavailable'));
  new THREE.GLTFLoader().setMeshoptDecoder(globalThis.MeshoptDecoder).load('cars/'+file+'.glb?v=1',g=>{
   const body=new THREE.Group();body.add(g.scene);body.visible=false;
   body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}});decorate(body,i);
   cache[i]={body,wheels:[]};resolve(cache[i]);
  },undefined,reject);
 });
 loading.set(i,task);task.catch(()=>loading.delete(i));return task;
}
function decorate(body,i){
 body.updateMatrixWorld(true);
 const ray=new THREE.Raycaster(),black=new THREE.MeshStandardMaterial({color:0x111318,roughness:.55}),rim=new THREE.MeshStandardMaterial({color:0x515964,metalness:.55,roughness:.35});
 function surface(y,side){
  ray.set(new THREE.Vector3(0,y,side*4),new THREE.Vector3(0,0,-side));
  const hit=ray.intersectObject(body,true)[0];return hit?hit.point.z:side*2.32;
 }
 for(const side of [-1,1]){
  const y=.50,z=surface(y,side)+side*.018;
  const frame=new THREE.Mesh(new THREE.BoxGeometry(.53,.135,.025),rim);frame.position.set(0,y,z);body.add(frame);
  const plate=new THREE.Mesh(new THREE.BoxGeometry(.50,.112,.028),black);plate.position.set(0,y,z+side*.008);body.add(plate);
 }
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
 const ctx=canvas.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 58px Arial';ctx.fillStyle='#d4dce5';ctx.fillText(names[i].toUpperCase(),256,48);
 const tex=new THREE.CanvasTexture(canvas),badge=new THREE.Mesh(new THREE.PlaneGeometry(.48,.09),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 const y=.78;badge.position.set(0,y,surface(y,-1)-.025);badge.rotation.y=Math.PI;body.add(badge);
}
function select(i){
 if(!Number.isInteger(i)||i<0||i>=names.length)return;
 if(!cache[i])return;
 const old=cache[chosen];old.body.visible=false;for(const w of old.wheels)w.hub.visible=false;
 const next=cache[i];if(!next.body.parent)me.add(next.body);
 for(const w of next.wheels){if(!w.hub.parent)me.add(w.hub);w.hub.visible=true}
 next.body.visible=true;me.userData.body=next.body;me.userData.wheels=next.wheels;chosen=i;
 try{localStorage.setItem('yd-car',String(i))}catch(_){}
}
let saved=0;try{saved=Number(localStorage.getItem('yd-car')||0)}catch(_){}
if(Number.isInteger(saved)&&saved>0&&saved<names.length)load(saved).then(()=>{if(chosen===0&&!pending)select(saved)}).catch(()=>{});
const overlay=document.createElement('div');overlay.id='garage';overlay.hidden=true;
overlay.innerHTML='<section class="garage-panel" role="dialog" aria-modal="true" aria-label="Mashina tanlash"><header><div><small>YUNUSOBOD DRIVE</small><h2>Mashina tanlash</h2></div><button type="button" class="garage-close" aria-label="Yopish">×</button></header><div class="garage-view"><canvas aria-label="Mashinaning 3D ko‘rinishi"></canvas><span class="garage-fallback" hidden>3D ko‘rinish mavjud emas</span></div><div class="garage-options"></div><div class="garage-status" role="status"></div><button type="button" class="garage-confirm">Tanlab o‘ynash</button></section>';
document.body.append(overlay);
const options=overlay.querySelector('.garage-options'),view=overlay.querySelector('.garage-view'),canvas=view.querySelector('canvas');
let pending=null,approved=false,active=chosen,renderer,scene,camera,model,frame=0;
const buttons=names.map((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{active=i;refresh()};options.append(b);return b});
function preview(){
 if(!renderer){try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(35,1,.1,50);scene.add(new THREE.HemisphereLight(0xe7f2ff,0x596579,2.1));const l=new THREE.DirectionalLight(0xffffff,2.5);l.position.set(4,7,3);scene.add(l)}catch(_){view.querySelector('span').hidden=false;return}}
 if(model)scene.remove(model);
 const data=cache[active];if(!data)return;model=new THREE.Group();
 const b=data.body.clone(true);b.visible=true;model.add(b);
 for(const w of data.wheels){const h=w.hub.clone(true);h.visible=true;model.add(h)}
 model.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(model),center=bounds.getCenter(new THREE.Vector3());model.position.set(-center.x,-bounds.min.y,-center.z);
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
overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
document.addEventListener('keydown',e=>{if(!overlay.hidden&&e.key==='Escape'){e.stopPropagation();close()}},true);
overlay.querySelector('.garage-confirm').onclick=()=>{const b=pending;if(!b||!cache[active])return;select(active);close();approved=true;try{b.click()}finally{approved=false}};
})();
