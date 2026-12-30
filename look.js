// ---- Toshkent qish ko'rinishi: kam o't, oqlangan daraxtlar, bulutli osmon
(()=>{
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c},R_=Math.random;
const tx=(c,r)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t};
const soil=cv(512,512,g=>{g.fillStyle='#77716a';g.fillRect(0,0,512,512);for(let i=0;i<26000;i++){g.fillStyle=`hsla(${25+R_()*25},${8+R_()*10}%,${28+R_()*34}%,.7)`;g.fillRect(R_()*512,R_()*512,3,3)}for(let i=0;i<900;i++){g.strokeStyle=`hsl(${50+R_()*30},22%,${28+R_()*18}%)`;const x=R_()*512,y=R_()*512;g.beginPath();g.moveTo(x,y);g.lineTo(x+R_()*8-4,y-4-R_()*5);g.stroke()}});
const sky=cv(1024,512,g=>{g.fillStyle='#c9ced3';g.fillRect(0,0,1024,512);for(let i=0;i<500;i++){const x=R_()*1024,y=R_()*300,r=20+R_()*70,q=g.createRadialGradient(x,y,0,x,y,r),v=R_()<.5?'255,255,255':'150,158,168';q.addColorStop(0,`rgba(${v},.22)`);q.addColorStop(1,`rgba(${v},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}});
// daraxt: tana (oqlangan pasti) + shoxlar
const parts=[[],[]],up=new THREE.Vector3(0,1,0),branch=(k,a,d,len,r0,r1)=>{const b=a.clone().addScaledVector(d,len),g=new THREE.CylinderGeometry(r1,r0,len,5,1,true).toNonIndexed();g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d)));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);parts[k].push(g);return b};
const grow=(a,d,len,r,n)=>{const b=branch(1,a,d,len,r,r*.6);if(n)for(let i=0;i<3;i++){const e=d.clone().add(new THREE.Vector3(R_()-.5,R_()*.5-.1,R_()-.5).multiplyScalar(1.6)).normalize();grow(b,e,len*.72,r*.55,n-1)}};
const base=new THREE.Vector3(0,-1.5,0);branch(0,base,up,1.3,.27,.24);const top=branch(1,new THREE.Vector3(0,-.2,0),up,2.4,.24,.17);
for(let i=0;i<4;i++)grow(top,new THREE.Vector3(Math.cos(i*1.6),1.1,Math.sin(i*1.6)).normalize(),1.9,.12,3);
const P=[],N=[],U=[],tree=new THREE.BufferGeometry();let at=0;parts.forEach((l,k)=>{const s=at;for(const g of l){P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array);at+=g.attributes.position.count}tree.addGroup(s,at-s,k)});
tree.setAttribute('position',new THREE.Float32BufferAttribute(P,3));tree.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));tree.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
const mats=[new THREE.MeshLambertMaterial({color:0xcfccc4}),new THREE.MeshLambertMaterial({color:0x5c5248})];
S.traverse(o=>{if(!o.isInstancedMesh)return;if(o.geometry===trunkG){o.geometry=tree;o.material=mats}else if(o.geometry===crown.geo)o.visible=false});
setTimeout(()=>{ground.material.map=tx(soil,2500);ground.material.color.set(0xa6a8a6);ground.material.needsUpdate=true;
 dome.material.map=tx(sky,1);dome.material.needsUpdate=true;dayFog.set(0xaeb4ba);for(const m of [roadM[1],roadM[2]]){m.color.set(0x77777a);m.normalScale.set(.25,.25);m.roughness=1;m.envMapIntensity=.15}R.toneMappingExposure=.8;R.domElement.style.filter='saturate(.85)';document.getElementById('haze').hidden=true},1500);
})();
