// Conservative per-instance culling for static street objects.
// Preserve the original geometry, materials and shadow casters.
(()=>{
 const T=THREE, groups=[], byMatrix=new Map();
 const sphere=new T.Sphere(), view=new T.Frustum(), vp=new T.Matrix4();
 const lastPos=new T.Vector3(Infinity,Infinity,Infinity),lastSun=new T.Vector3(),lastTarget=new T.Vector3(),lastQ=new T.Quaternion();
 let ready=false,shadowOn=null,disabled=false;
 function register(root){
  for(const m of root.children){
   if(!m.isInstancedMesh||m.count<12||m.morphTexture)continue;
   const attrs=Object.values(m.geometry.attributes);
   if(attrs.some(a=>a.isInstancedBufferAttribute))continue;
   const key=m.instanceMatrix;
   let g=byMatrix.get(key);
   if(!g){
    const n=m.count,src=key.array.slice(0,n*16),bounds=new Float32Array(n*4);
    g={root,n,src,key,meshes:[],bounds,r:0,indices:null,attached:null};
    byMatrix.set(key,g);groups.push(g);
   }
   if(m.count!==g.n||g.root!==root)continue;
   if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();
   const b=m.geometry.boundingSphere;
   if(!b||!Number.isFinite(b.radius))continue;
   g.r=Math.max(g.r,b.radius+b.center.length());
   g.meshes.push({m,colors:m.instanceColor?m.instanceColor.array.slice():null});
  }
 }
 for(const [g] of chunks)register(g);
 for(const g of window.YD_STATIC_STREETS||[])register(g);
 for(const g of groups){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let i=0;i<g.n;i++){
   const k=i*16,a=g.src,x=a[k+12],y=a[k+13],z=a[k+14];
   const scale=Math.sqrt(Math.max(a[k]**2+a[k+1]**2+a[k+2]**2,a[k+4]**2+a[k+5]**2+a[k+6]**2,a[k+8]**2+a[k+9]**2+a[k+10]**2));
   const r=g.r*scale,j=i*4;g.bounds[j]=x;g.bounds[j+1]=y;g.bounds[j+2]=z;g.bounds[j+3]=r;
   x0=Math.min(x0,x-r);x1=Math.max(x1,x+r);y0=Math.min(y0,y-r);y1=Math.max(y1,y+r);z0=Math.min(z0,z-r);z1=Math.max(z1,z+r);
  }
  g.center=new T.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  g.radius=Math.hypot(x1-x0,y1-y0,z1-z0)/2;
  g.casts=g.meshes.some(({m})=>m.castShadow);
 }
 function write(g,ids){
  const old=g.indices;
  if(old&&old.length===ids.length&&ids.every((v,i)=>v===old[i]))return;
  const dst=g.key.array;
  for(let j=0;j<ids.length;j++){const i=ids[j];dst.set(g.src.subarray(i*16,i*16+16),j*16)}
  g.key.needsUpdate=true;
  for(const {m,colors} of g.meshes){
   m.count=ids.length;
   if(colors&&m.instanceColor){const a=m.instanceColor.array;for(let j=0;j<ids.length;j++){const i=ids[j];a.set(colors.subarray(i*3,i*3+3),j*3)}m.instanceColor.needsUpdate=true}
  }
  g.indices=ids;
 }
 function restore(){for(const g of groups){write(g,Array.from({length:g.n},(_,i)=>i))}disabled=true}
 function update(){
  if(disabled)return;
  try{
   const shadows=R.shadowMap.enabled&&sun.castShadow;
   const moved=!ready||lastPos.distanceToSquared(C.position)>4||1-Math.abs(lastQ.dot(C.quaternion))>0.00004||
    lastSun.distanceToSquared(sun.position)>4||lastTarget.distanceToSquared(sun.target.position)>4||shadowOn!==shadows;
   if(!moved)return;
   C.updateMatrixWorld();vp.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);view.setFromProjectionMatrix(vp);
   let shadow=null;
   if(shadows){sun.updateMatrixWorld(true);sun.target.updateMatrixWorld(true);sun.shadow.updateMatrices(sun);shadow=sun.shadow.getFrustum()}
   for(const g of groups){
    if(!g.root.parent){g.attached=false;continue}
    const ids=[];
    // Extra margin covers camera motion between updates.
    const dist=g.center.distanceTo(C.position),pad=5+dist*.018;
    sphere.center.copy(g.center);sphere.radius=g.radius+pad;
    const inView=view.intersectsSphere(sphere);
    sphere.radius=g.radius+7;
    const inShadow=!!(shadow&&g.casts&&shadow.intersectsSphere(sphere));
    if(inView||inShadow){
     for(let i=0;i<g.n;i++){
      const k=i*4,b=g.bounds;sphere.center.set(b[k],b[k+1],b[k+2]);
      sphere.radius=b[k+3]+5+Math.hypot(b[k]-C.position.x,b[k+2]-C.position.z)*.018;
      if(view.intersectsSphere(sphere)){ids.push(i);continue}
      if(shadow&&g.casts){sphere.radius=b[k+3]+7;if(shadow.intersectsSphere(sphere))ids.push(i)}
     }
    }
    write(g,ids);g.attached=true;
   }
   lastPos.copy(C.position);lastQ.copy(C.quaternion);lastSun.copy(sun.position);lastTarget.copy(sun.target.position);shadowOn=shadows;ready=true;
  }catch(e){restore();console.warn('Street culling disabled',e)}
 }
 window.YDInstanceCull={update,restore,stats:()=>({groups:groups.length,original:groups.reduce((a,g)=>a+g.n,0),selected:groups.reduce((a,g)=>a+(g.indices?g.indices.length:g.n),0),disabled})};
})();

 // Batch identical pedestrian meshes without changing their materials or models.
 (()=>{
  const T=THREE, buckets=[], originals=[], byGeo=new Map();let active=false;
  function undo(){
   for(const b of buckets)S.remove(b.mesh);
   for(const {o,visible} of originals)o.visible=visible;
   active=false;
  }
  try{
   for(const {g} of peds)g.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||!o.visible)return;
    let list=byGeo.get(o.geometry);if(!list){list=[];byGeo.set(o.geometry,list)}
    let b=list.find(v=>v.mat===o.material&&v.cast===o.castShadow&&v.receive===o.receiveShadow);
    if(!b){b={geo:o.geometry,mat:o.material,cast:o.castShadow,receive:o.receiveShadow,objects:[]};list.push(b);buckets.push(b)}
    b.objects.push({o,root:g});originals.push({o,visible:o.visible});
   });
   for(const b of buckets){
    b.mesh=new T.InstancedMesh(b.geo,b.mat,b.objects.length);
    b.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    b.mesh.castShadow=b.cast;b.mesh.receiveShadow=b.receive;
    b.mesh.frustumCulled=false;b.mesh.count=0;S.add(b.mesh);
   }
   for(const {o} of originals)o.visible=false;
   active=true;
  }catch(e){for(const b of buckets)if(b.mesh)S.remove(b.mesh);for(const {o,visible} of originals)o.visible=visible;console.warn('Pedestrian batching unavailable',e)}
  function update(){
   if(!active)return;
   try{
    for(const {g} of peds)if(g.visible)g.updateMatrixWorld(true);
    for(const b of buckets){
     let n=0;const a=b.mesh.instanceMatrix.array;
     for(const {o,root} of b.objects)if(root.visible){a.set(o.matrixWorld.elements,n*16);n++}
     b.mesh.count=n;b.mesh.instanceMatrix.needsUpdate=true;
    }
   }catch(e){undo();console.warn('Pedestrian batching disabled',e)}
  }
  window.YDPedBatch={update,restore:undo};
 })();
