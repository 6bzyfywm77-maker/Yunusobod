// Avtomobil tanlash va yengil protsedural sedan modellari.
(()=>{
const names=['Oq Malibu 2','Gentra','Cobalt','Nexia 2'];
const profiles=[
 null,
 {len:4.55,width:1.76,height:1.48,roof:1.05,front:1.0,back:1.0,light:0xc8e6ff},
 {len:4.48,width:1.72,height:1.53,roof:.87,front:.96,back:1.08,light:0xe4efff},
 {len:4.48,width:1.69,height:1.40,roof:1.0,front:.94,back:1.03,light:0xffe9c8}
];
const original={body:me.userData.body,wheels:me.userData.wheels};
const cache=[original];let chosen=0;
const mat=(c,r=.4,m=.1)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:THREE.DoubleSide});
function build(i){
 const p=profiles[i],body=new THREE.Group(),paint=mat(i===2?0xd6dbe2:0xf0f2f5,.32,.22),glass=mat(0x172638,.14,.4),trim=mat(0x242931),chrome=mat(0xb8c1cc,.25,.75),rubber=mat(0x141519,.9),lamp=mat(p.light,.22),red=mat(0x9d1118,.27);
 red.emissive.setHex(0x550507);
 const add=(parent,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o};
 const box=(g,m,x,y,z,w,h,d)=>add(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const poly=(pts,faces,m)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));geo.setIndex(faces.flat());geo.computeVertexNormals();return add(body,geo,m,0,0,0)};
 const L=p.len/2,W=p.width/2;
 // Kesimlardan kuzov yuzasi.
 const sections=[[-L,.72,.66],[-L*.87,.96,.82],[-L*.50,1, .91],[L*.42,1,.90],[L*.83,.94,.78],[L,.78,.65]];
 const pts=[],faces=[];
 for(const [z,w,h] of sections){const a=W*w;pts.push([-a*.85,.29,z],[-a,.49,z],[-a*.97,h,z],[-a*.72,h+.04,z],[a*.72,h+.04,z],[a*.97,h,z],[a,.49,z],[a*.85,.29,z])}
 for(let s=0;s<sections.length-1;s++)for(let k=0;k<7;k++){let a=s*8+k,b=a+8;faces.push([a,b,a+1],[a+1,b,b+1])}
 faces.push([0,1,2],[0,2,3],[0,3,4],[0,4,5],[0,5,6],[0,6,7]);let e=40;faces.push([e,e+2,e+1],[e,e+3,e+2],[e,e+4,e+3],[e,e+5,e+4],[e,e+6,e+5],[e,e+7,e+6]);poly(pts,faces,paint);
 const zb=-L*.59*p.back,zf=L*.48*p.front,rb=-L*.29*p.roof,rf=L*.19*p.roof,h=p.height;
 const cab=[[-W*.85,.91,zb],[W*.85,.91,zb],[-W*.85,.91,zf],[W*.85,.91,zf],[-W*.70,h,rb],[W*.70,h,rb],[-W*.70,h,rf],[W*.70,h,rf]];
 poly(cab,[[0,1,4],[1,5,4],[2,6,3],[3,6,7],[0,4,2],[2,4,6],[1,3,5],[3,7,5]],glass);
 poly(cab,[[4,5,6],[5,7,6]],paint);
 for(const s of [-1,1]){
  const pillar=box(body,trim,s*W*.78,(h+.91)/2,(rb+rf)/2,.055,h-.91,.075);
  box(body,paint,s*(W+.055),1.01,zf*.77,.22,.12,.25);
  for(const z of [zb*.55,zf*.48])box(body,chrome,s*W*.985,.79,z,.035,.045,.22);
  box(body,lamp,s*W*.55,.69,L*.993,.39,.13,.06);
  const t=box(body,red,s*W*.61,.71,-L*.993,.30,.15,.06);t.name='stop';
 }
 box(body,trim,0,.52,L*.997,W*.95,.20,.06);
 for(let k=0;k<3;k++)box(body,chrome,0,.47+k*.055,L*1.014,W*.72,.012,.025);
 box(body,mat(0xe6e8eb),0,.40,-L*1.005,.43,.11,.025);
 const wheels=[];
 for(const z of [L*.60,-L*.59])for(const s of [-1,1]){
  const hub=new THREE.Group(),spin=new THREE.Group();hub.position.set(s*(W-.11),.32,z);hub.add(spin);
  let tire=add(spin,new THREE.CylinderGeometry(.32,.32,.20,20),rubber,0,0,0);tire.rotation.z=Math.PI/2;
  let rim=add(spin,new THREE.CylinderGeometry(.205,.205,.215,16),chrome,0,0,0);rim.rotation.z=Math.PI/2;
  let cap=add(spin,new THREE.CylinderGeometry(.07,.07,.224,12),trim,0,0,0);cap.rotation.z=Math.PI/2;
  for(let k=0;k<5;k++){let a=k*Math.PI*2/5;let spoke=box(spin,trim,s*.111,Math.cos(a)*.135,Math.sin(a)*.135,.012,.085,.035);spoke.rotation.x=a}
  wheels.push({hub,spin,front:z>0});
 }
 return {body,wheels};
}
function select(i){
 if(!Number.isInteger(i)||i<0||i>=names.length)return;
 if(!cache[i])cache[i]=build(i);
 const old=cache[chosen];old.body.visible=false;for(const w of old.wheels)w.hub.visible=false;
 const next=cache[i];if(!next.body.parent)me.add(next.body);
 for(const w of next.wheels){if(!w.hub.parent)me.add(w.hub);w.hub.visible=true}
 next.body.visible=true;me.userData.body=next.body;me.userData.wheels=next.wheels;chosen=i;
 try{localStorage.setItem('yd-car',String(i))}catch(_){}
}
let saved=0;try{saved=Number(localStorage.getItem('yd-car')||0)}catch(_){}select(saved);
const overlay=document.createElement('div');overlay.id='garage';overlay.hidden=true;
overlay.innerHTML='<section class="garage-panel" role="dialog" aria-modal="true" aria-label="Mashina tanlash"><header><div><small>YUNUSOBOD DRIVE</small><h2>Mashina tanlash</h2></div><button type="button" class="garage-close" aria-label="Yopish">×</button></header><div class="garage-view"><canvas aria-label="Mashinaning 3D ko‘rinishi"></canvas><span class="garage-fallback" hidden>3D ko‘rinish mavjud emas</span></div><div class="garage-options"></div><button type="button" class="garage-confirm">Tanlab o‘ynash</button></section>';
document.body.append(overlay);
const options=overlay.querySelector('.garage-options'),view=overlay.querySelector('.garage-view'),canvas=view.querySelector('canvas');
let pending=null,approved=false,active=chosen,renderer,scene,camera,model,frame=0;
const buttons=names.map((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{active=i;refresh()};options.append(b);return b});
function preview(){
 if(!renderer){try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(35,1,.1,50);scene.add(new THREE.HemisphereLight(0xe7f2ff,0x596579,2.1));const l=new THREE.DirectionalLight(0xffffff,2.5);l.position.set(4,7,3);scene.add(l)}catch(_){view.querySelector('span').hidden=false;return}}
 if(model)scene.remove(model);
 const data=cache[active]||(cache[active]=build(active));model=new THREE.Group();
 const b=data.body.clone(true);b.visible=true;model.add(b);
 for(const w of data.wheels){const h=w.hub.clone(true);h.visible=true;model.add(h)}
 scene.add(model);
}
function refresh(){buttons.forEach((b,i)=>{b.classList.toggle('selected',i===active);b.setAttribute('aria-pressed',String(i===active))});preview()}
function draw(t){if(overlay.hidden)return;frame=requestAnimationFrame(draw);if(!renderer)return;
 const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 const a=.75+t*.00016;camera.position.set(Math.sin(a)*6,2.6,Math.cos(a)*6);camera.lookAt(0,.8,0);renderer.render(scene,camera);
}
function open(b){pending=b;active=chosen;overlay.hidden=false;refresh();cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);buttons[active].focus()}
function close(){overlay.hidden=true;cancelAnimationFrame(frame);if(pending)pending.focus();pending=null}
for(const id of ['mOff','mOn']){const b=document.getElementById(id);b.addEventListener('click',e=>{if(approved)return;e.preventDefault();e.stopImmediatePropagation();open(b)},true)}
overlay.querySelector('.garage-close').onclick=close;
overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
document.addEventListener('keydown',e=>{if(!overlay.hidden&&e.key==='Escape'){e.stopPropagation();close()}},true);
overlay.querySelector('.garage-confirm').onclick=()=>{const b=pending;if(!b)return;select(active);close();approved=true;try{b.click()}finally{approved=false}};
})();
