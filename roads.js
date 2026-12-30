// ---- 1-bosqich: yo'l detallari (game.js'dan keyin yuklanadi)
(()=>{
const cv=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return c};
const texOf=(c,r)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t};
const rnd=Math.random;
// trotuar plitkalari
const pave=cv(512,(g,n)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){const c=150+rnd()*35|0;g.fillStyle=`rgb(${c+8},${c+2},${c-6})`;g.fillRect(i*64,j*64,64,64);g.strokeStyle='#6d6a64';g.lineWidth=3;g.strokeRect(i*64,j*64,64,64)}for(let i=0;i<7000;i++){g.fillStyle=rnd()<.5?'#0002':'#fff2';g.fillRect(rnd()*n,rnd()*n,2,2)}});
const w0=roadM[0];w0.map=texOf(pave,2);w0.bumpMap=texOf(pave,2);w0.color.set(0xbdb9b2);w0.needsUpdate=true;
// asfalt: yoriqlar va yamoqlar
const img=new Image();img.onload=()=>setTimeout(()=>{
 const a=cv(1024,(g,n)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)g.drawImage(img,i*342,j*342,342,342);
  for(let i=0;i<6;i++){g.fillStyle='rgba(20,20,22,.28)';g.fillRect(rnd()*800,rnd()*800,60+rnd()*150,40+rnd()*110)}
  g.strokeStyle='rgba(8,8,10,.75)';for(let i=0;i<14;i++){let x=100+rnd()*800,y=100+rnd()*800,d=rnd()*6.3;g.lineWidth=1+rnd()*1.5;g.beginPath();g.moveTo(x,y);for(let k=0;k<12;k++){d+=rnd()-.5;x+=Math.cos(d)*9;y+=Math.sin(d)*9;g.lineTo(x,y)}g.stroke()}});
 const map=texOf(a,.5),nm=normalFrom(a,2.5),rm=roughFrom(a);nm.repeat.set(.5,.5);rm.repeat.set(.5,.5);
 for(const m of [roadM[1],roadM[2]]){m.map=map;m.normalMap=nm;m.roughnessMap=rm;m.color.set(0xd0cecb);m.needsUpdate=true}},300);
img.src=GAME_DATA.tex1;
// bordyur, lyuk, piyoda o'tish joyi, chet chiziqlari
const cells=new Map(),add=(t,x,z,a)=>{const k=Math.floor(x/300)+','+Math.floor(z/300);let c=cells.get(k);if(!c)cells.set(k,c={x:(Math.floor(x/300)+.5)*300,z:(Math.floor(z/300)+.5)*300,curb:[],hole:[],zebra:[],edge:[]});c[t].push([x,z,a])};
const node=new Map();
for(const [w,n,p] of roads)for(let i=0;i+3<p.length;i+=2){
 const x1=p[i],z1=p[i+1],x2=p[i+2],z2=p[i+3],l=Math.hypot(x2-x1,z2-z1);if(!l)continue;
 const ux=(x2-x1)/l,uz=(z2-z1)/l,a=Math.atan2(ux,uz);
 for(const [x,z,dx,dz] of [[x1,z1,ux,uz],[x2,z2,-ux,-uz]]){const k=Math.round(x)+','+Math.round(z);let q=node.get(k);if(!q)node.set(k,q={x,z,arms:[]});q.arms.push({dx,dz,w,l})}
 if(w<8)continue;
 for(let t=1.5;t<l;t+=3)for(const s of [-1,1]){const o=s*(w/2+.12),x=x1+ux*t+uz*o,z=z1+uz*t-ux*o;if(near(x,z)[0]>.05)add('curb',x,z,a);
  if(w>=10){const e=s*(w/2-.45),ex=x1+ux*t+uz*e,ez=z1+uz*t-ux*e;if(near(ex,ez)[0]<-.3)add('edge',ex,ez,a)}}
 for(let t=20;t<l;t+=45){const o=(rnd()-.5)*w*.6;add('hole',x1+ux*t+uz*o,z1+uz*t-ux*o,0)}
}
for(const q of node.values()){if(q.arms.length<3)continue;const W=Math.max(...q.arms.map(m=>m.w));if(W<10)continue;
 for(const m of q.arms){const d=W/2+3;if(m.w<8||m.l<d+3)continue;for(let o=-m.w/2+.8;o<m.w/2-.5;o+=1.1)add('zebra',q.x+m.dx*d+m.dz*o,q.z+m.dz*d-m.dx*o,Math.atan2(m.dx,m.dz))}}
const flat=(w,l)=>new THREE.PlaneGeometry(w,l).rotateX(-Math.PI/2);
const lid=cv(128,(g)=>{g.fillStyle='#3b3936';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='#17161a';g.lineWidth=5;for(const r of [58,44,28,12]){g.beginPath();g.arc(64,64,r,0,7);g.stroke()}});
const std=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.8},o));
const kinds={curb:[new THREE.BoxGeometry(.24,.2,3).translate(0,.1,0),std({color:0x8d8a83})],
 edge:[flat(.16,3).translate(0,.115,0),std({color:0xbdbdb6})],
 zebra:[flat(.55,3).translate(0,.13,0),std({color:0xe4e4de})],
 hole:[flat(.85,.85).translate(0,.105,0),std({map:texOf(lid,1),transparent:true,alphaTest:.5,roughness:.5,metalness:.6})]};
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),ONE=new THREE.Vector3(1,1,1);
const groups=[];for(const c of cells.values()){const g=new THREE.Group();for(const k in kinds){if(!c[k].length)continue;const m=new THREE.InstancedMesh(kinds[k][0],kinds[k][1],c[k].length);c[k].forEach(([x,z,a],i)=>m.setMatrixAt(i,M.compose(P.set(x,0,z),Q.setFromAxisAngle(Y,a),ONE)));m.frustumCulled=false;m.receiveShadow=true;g.add(m)}g.visible=false;S.add(g);groups.push([g,c.x,c.z])}
(function lod(){for(const [g,x,z] of groups)g.visible=Math.hypot(x-C.position.x,z-C.position.z)<420;setTimeout(lod,400)})();
})();
