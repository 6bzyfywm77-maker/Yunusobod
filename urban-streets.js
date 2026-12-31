// Road medians, lane markings and tree beds, placed on the mapped street network.
(()=>{
 const T=THREE,tiles=new Map(),tileSize=160,items={},medianGrid=new Map();
 const hash=(x,z)=>{const n=Math.sin(x*12.9898+z*78.233)*43758.5453;return n-Math.floor(n)};
 const box=(x,y,z)=>new T.BoxGeometry(x,y,z);
 const ground=(x,z)=>new T.PlaneGeometry(x,z).rotateX(-Math.PI/2);
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
 ctx.fillStyle='#b2aea5';ctx.fillRect(0,0,128,128);
 for(let i=0;i<14000;i++){const x=hash(i,1)*128,y=hash(i,2)*128,v=145+Math.floor(hash(i,3)*59);
  ctx.fillStyle='rgb('+v+','+(v-3)+','+(v-8)+')';ctx.fillRect(x,y,1,1)}
 const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 const stone=new T.MeshStandardMaterial({map:tex,roughness:.94,color:0xe5e0d6});
 const cap=new T.MeshStandardMaterial({map:tex,roughness:.92,color:0xf1ece1});
 const soil=new T.MeshStandardMaterial({color:0x66553c,roughness:1});
 const paint=new T.MeshStandardMaterial({color:0xd5d0bb,roughness:.97,polygonOffset:true,polygonOffsetFactor:-2});
 // Soft, irregular ambient contact under roadside crowns.
 const sh=document.createElement('canvas');sh.width=sh.height=128;const s=sh.getContext('2d');
 for(let i=0;i<45;i++){const a=hash(i,5)*Math.PI*2,r=hash(i,6)*43,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;
  const g=s.createRadialGradient(x,y,0,x,y,15+hash(i,7)*17);g.addColorStop(0,'rgba(31,35,23,.13)');g.addColorStop(1,'rgba(31,35,23,0)');
  s.fillStyle=g;s.fillRect(0,0,128,128)}
 const shadowTex=new T.CanvasTexture(sh);shadowTex.encoding=T.sRGBEncoding;
 const shade=new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 items.base=[box(1.14,.14,1),stone];items.cap=[box(1.04,.07,1),cap];
 items.line=[ground(.14,4.3),paint];items.edge=[ground(.12,1),paint];
 if(window.URBAN_FOLIAGE)items.hedge=[URBAN_FOLIAGE.shrub,URBAN_FOLIAGE.mat];
 items.bed=[ground(1.52,1.52),soil];items.shade=[ground(8,7),shade];
 function add(kind,x,y,z,a,sx=1,sy=1,sz=1){
  const k=Math.floor(x/tileSize)+','+Math.floor(z/tileSize);
  if(!tiles.has(k))tiles.set(k,{x:(Math.floor(x/tileSize)+.5)*tileSize,z:(Math.floor(z/tileSize)+.5)*tileSize,items:{}});
  const o=tiles.get(k).items;(o[kind]||=[]).push([x,y,z,a,sx,sy,sz]);
 }
 function junction(x,z,ux,uz){
  for(const s of cell.get(Math.floor(x/50)+','+Math.floor(z/50))||[]){
   const dx=s[2]-s[0],dz=s[3]-s[1],l=Math.hypot(dx,dz);if(l<.1||Math.abs((dx*ux+dz*uz)/l)>.93)continue;
   const t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(l*l)));
   if(Math.hypot(x-s[0]-t*dx,z-s[1]-t*dz)<s[4]/2+4)return true;
  }return false;
 }
 for(const [w,n,p] of roads)if(w>=13)for(let i=0;i+3<p.length;i+=2){
  const x=p[i],z=p[i+1],dx=p[i+2]-x,dz=p[i+3]-z,l=Math.hypot(dx,dz);if(l<2)continue;
  const ux=dx/l,uz=dz/l,a=Math.atan2(ux,uz),rw=w*1.5;
  const count=Math.ceil(l/5),step=l/count;
  for(let j=0;j<count;j++){
   const t=(j+.5)*step,X=x+ux*t,Z=z+uz*t;if(junction(X,Z,ux,uz))continue;
   add('base',X,.15,Z,a,1,1,step-.025);add('cap',X,.25,Z,a,1,1,step-.04);
   if(w>=16&&items.hedge)add('hedge',X,.55,Z,a,.42,.55,Math.min(1.5,step*.35));
   const k=Math.floor(X/40)+','+Math.floor(Z/40);
   if(!medianGrid.has(k))medianGrid.set(k,[]);
   medianGrid.get(k).push([X,Z,Math.cos(a),Math.sin(a),step/2]);
  }
  if(rw>=19.5)for(let t=3;t+2<l;t+=11)for(const side of [-1,1]){
   const X=x+ux*t+uz*side*rw*.25,Z=z+uz*t-ux*side*rw*.25;
   if(!junction(X,Z,ux,uz))add('line',X,.145,Z,a);
  }
 }
 window.YD_MEDIAN={blocked(x,z,r=0){
  const X=Math.floor(x/40),Z=Math.floor(z/40);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const [px,pz,c,s,d] of medianGrid.get((X+i)+','+(Z+j))||[]){
   const dx=x-px,dz=z-pz;
   if(Math.abs(dx*c-dz*s)<.57+r&&Math.abs(dx*s+dz*c)<d+r)return true;
  }return false;
 }};
 // Match the trees that were actually instantiated by the street generator.
 const foliage=window.URBAN_FOLIAGE,mat=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3();
 if(foliage)for(const [g] of chunks)for(const o of g.children){
  if(!o.isInstancedMesh||o.geometry!==foliage.geo)continue;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,mat);mat.decompose(v,q,sc);
   const a=hash(v.x,v.z)*Math.PI;
   add('shade',v.x,.155,v.z,a,sc.x,1,sc.z);
   add('bed',v.x,.158,v.z,a);
  }
 }
 const groups=[],dummy=new T.Object3D();
 for(const t of tiles.values()){
  const g=new T.Group();
  for(const [kind,list] of Object.entries(t.items)){
   const [geo,material]=items[kind],o=new T.InstancedMesh(geo,material,list.length);
   list.forEach(([x,y,z,a,sx,sy,sz],i)=>{
    dummy.position.set(x,y,z);dummy.rotation.set(0,a,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);
   });
   o.instanceMatrix.needsUpdate=true;o.frustumCulled=false;o.receiveShadow=true;o.castShadow=kind==='base'||kind==='cap';g.add(o);
  }
  S.add(g);groups.push([g,t.x,t.z]);
 }
 window.YD_STATIC_STREETS=groups.map(([g])=>g);
 function stream(){requestAnimationFrame(stream);const x=C.position.x,z=C.position.z;
  for(const [g,X,Z] of groups)g.visible=Math.hypot(x-X,z-Z)<340;
 }
 requestAnimationFrame(stream);
})();
