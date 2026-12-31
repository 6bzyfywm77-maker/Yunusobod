// Adapted Poly Haven CC0 facade modules by James Ray Cock.
(()=>{
 if(!window.YD_FACADE_DATA||!window.CITY||typeof THREE==='undefined')return;
 const T=THREE,D=window.YD_FACADE_DATA,loader=new T.TextureLoader();
 const materials=D.textures.map(d=>{
  const map=d.image?loader.load(d.image):null;
  if(map){map.flipY=false;map.encoding=T.sRGBEncoding;map.anisotropy=2}
  const m=new T.MeshStandardMaterial({map,roughness:Math.max(.25,d.roughness),metalness:Math.min(.45,d.metalness),side:T.DoubleSide});
  m.color.setRGB(d.color[0],d.color[1],d.color[2]);return m
 });
 function bytes(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
 const group=new T.Group(),capacity=matchMedia('(pointer:coarse)').matches?28:72;
 const modules=D.modules.map(d=>({name:d.name,width:d.width,parts:d.parts.map(p=>{
  const v=new Float32Array(bytes(p.v)),geo=new T.BufferGeometry(),attr=new T.InterleavedBuffer(v,8);
  geo.setAttribute('position',new T.InterleavedBufferAttribute(attr,3,0));
  geo.setAttribute('normal',new T.InterleavedBufferAttribute(attr,3,3));
  geo.setAttribute('uv',new T.InterleavedBufferAttribute(attr,2,6));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(p.i)),1));
  const m=new T.InstancedMesh(geo,materials[p.mat],capacity);m.count=0;m.frustumCulled=false;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m);return m
 })}));
 const grid=new Map(),cell=80,key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 for(const b of window.CITY.buildings){
  const a=b[4],c=a.reduce((v,p)=>[v[0]+p[0]/a.length,v[1]+p[1]/a.length],[0,0]);
  const k=key(...c);if(!grid.has(k))grid.set(k,[]);grid.get(k).push({b,c})
 }
 const matrices=modules.map(()=>[]),mat=new T.Matrix4(),right=new T.Vector3(),up=new T.Vector3(0,1,0),inward=new T.Vector3(),pos=new T.Vector3(),scale=new T.Vector3();
 function update(x,z){
  matrices.forEach(a=>a.length=0);let list=[];
  for(let X=Math.floor((x-105)/cell);X<=Math.floor((x+105)/cell);X++)
   for(let Z=Math.floor((z-105)/cell);Z<=Math.floor((z+105)/cell);Z++)
    for(const o of grid.get(X+','+Z)||[]){let d=Math.hypot(o.c[0]-x,o.c[1]-z);if(d<95)list.push({...o,d})}
  list.sort((a,b)=>a.d-b.d);
  let total=0;
  for(const {b,d} of list.slice(0,12)){
   const a=b[4],winding=a.reduce((v,p,i)=>{const q=a[(i+1)%a.length];return v+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1;
   let edge=-1,best=Infinity;
   for(let i=0;i<a.length;i++){
    const p=a[i],q=a[(i+1)%a.length],dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);
    if(len<2.7)continue;
    const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,nx=dz/len*winding,nz=-dx/len*winding;
    if((x-mx)*nx+(z-mz)*nz<=0)continue;
    const t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(len*len)));
    const dist=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t);if(dist<best){best=dist;edge=i}
   }
   if(edge<0||best>48)continue;
   let p=a[edge],q=a[(edge+1)%a.length];if(winding<0)[p,q]=[q,p];
   const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len;
   const h=b[6]?.height||b[0],floors=b[6]?.floors||Math.max(1,Math.round(h/3.1)),fh=h/floors;
   const industrial=b[1]===2&&Math.abs(Math.floor(b[4][0][0]))%3===0;
   for(let f=0;f<Math.min(floors,4)&&total<capacity;f++){
    const bays=Math.max(1,Math.floor(len/(industrial&&f===0?6:3))),bw=len/bays;
    for(let j=0;j<bays&&total<capacity;j++){
    if(bays>12&&Math.abs(j-bays/2)>6)continue;
    let door=f===0&&j===Math.floor(bays/2)&&(!industrial||bw>=5.8);
    const id=industrial?(door?3:2):(door?1:0),width=modules[id].width;
    const span=door&&industrial?Math.min(6,bw):bw;
    const t=(j+.5)/bays;
    pos.set(p[0]+dx*t+nx*.075,f*fh+.07,p[1]+dz*t+nz*.075);
    right.set(dx/len,0,dz/len);inward.set(-nx,0,-nz);
    mat.makeBasis(right,up,inward);scale.set(span/width,fh/3,1);mat.scale(scale);mat.setPosition(pos);
    matrices[id].push(mat.clone());total++;
    }
   }
  }
  modules.forEach((m,i)=>m.parts.forEach(mesh=>{
   const a=matrices[i];mesh.count=a.length;for(let j=0;j<a.length;j++)mesh.setMatrixAt(j,a[j]);mesh.instanceMatrix.needsUpdate=true;
  }));
 }
 // The modules are shared by nearby facades and refreshed as the player moves.
 let lx=Infinity,lz=Infinity;function tick(){
  const x=C.position.x,z=C.position.z;if(Math.hypot(x-lx,z-lz)>8||!Number.isFinite(lx)){lx=x;lz=z;update(x,z)}
 }
 S.add(group);tick();setInterval(tick,650);
})();
