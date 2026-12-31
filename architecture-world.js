// Blender-authored buildings and Tashkent TV tower. Coordinates follow build-city.cjs.
(() => {
  if(!window.CITY || !THREE.GLTFLoader)return;
  const T=THREE, TX=(69.28467-69.29)*111320*Math.cos(41.35*Math.PI/180)-417.8;
  const TZ=(41.35-41.34557)*111320+1113.2, city=window.CITY;
  const sizes=[[12,10,9.5],[18,12,15.6],[24,14,21.7]];
  const names=['courtyard','residential','urban'],sites=[],grid=new Map(),landGrid=new Map();
  const key=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40);
  const hash=(x,z)=>{const n=Math.sin(x*12.9898+z*78.233)*43758.5453;return n-Math.floor(n)};
  function inPoly(x,z,a) {
    let inside=false;for(let i=0,j=a.length-1;i<a.length;j=i++){
      const p=a[i],q=a[j];
      if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])inside=!inside;
    }return inside;
  }
  function landBlocked(x,z,r) {
    for(let X=Math.floor((x-r)/40);X<=Math.floor((x+r)/40);X++)
      for(let Z=Math.floor((z-r)/40);Z<=Math.floor((z+r)/40);Z++)
        for(const a of landGrid.get(X+','+Z)||[]){
          if(inPoly(x,z,a))return true;
          for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],dx=q[0]-p[0],dz=q[1]-p[1];
            const t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1)));
            if(Math.hypot(x-p[0]-t*dx,z-p[1]-t*dz)<r)return true;
          }
        }
    return false;
  }
  for(const [,a] of city.land){
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
    for(const [x,z] of a){x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z)}
    for(let X=Math.floor(x0/40);X<=Math.floor(x1/40);X++)for(let Z=Math.floor(z0/40);Z<=Math.floor(z1/40);Z++){
      const k=X+','+Z;if(!landGrid.has(k))landGrid.set(k,[]);landGrid.get(k).push(a);
    }
  }
  function nearby(x,z,r,fn) {
    for(let X=Math.floor((x-r)/40);X<=Math.floor((x+r)/40);X++)
      for(let Z=Math.floor((z-r)/40);Z<=Math.floor((z+r)/40);Z++)
        for(const p of grid.get(X+','+Z)||[])if(fn(p))return true;
    return false;
  }
  const candidates=[];
  for(const [w,,p] of roads)if(w>=8)for(let i=0;i+3<p.length;i+=2){
    const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],len=Math.hypot(dx,dz);if(len<15)continue;
    const ux=dx/len,uz=dz/len;
    for(let t=9;t<len-5;t+=27)for(const side of [-1,1])for(const row of [0,1]){
      const bx=p[i]+ux*t,bz=p[i+1]+uz*t,h=hash(bx,bz);
      if(h>(row ? .38 : .72))continue;
      const type=h<.12?2:h<.34?1:0,scale=.92+hash(bz,bx)*.16;
      const r=Math.hypot(sizes[type][0],sizes[type][1])*.5*scale+1;
      const off=side*(w*.75+r+5+hash(bx+9,bz)*6+row*32);
      const x=bx+uz*off,z=bz-ux*off;
      if(!city.district(x,z)||Math.hypot(x+1313,z-1704)<55||Math.hypot(x-TX,z-TZ)<65)continue;
      if(city.blocked(x,z,r+2)||near(x,z)[0]<r+2||landBlocked(x,z,r+1))continue;
      candidates.push({x,z,r,type,scale,a:Math.atan2(-uz*side,ux*side)});
    }
  }
  // Prioritize the playable school area, then distribute across the district.
  candidates.sort((a,b)=>Math.hypot(a.x+1313,a.z-1704)-Math.hypot(b.x+1313,b.z-1704));
  for(const p of candidates){
    if(nearby(p.x,p.z,p.r+18,q=>Math.hypot(p.x-q.x,p.z-q.z)<p.r+q.r+3))continue;
    sites.push(p);const k=key(p.x,p.z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(p);
  }
  window.YD_ARCH={sites,blocked:(x,z,r=0)=>nearby(x,z,r+20,p=>Math.hypot(x-p.x,z-p.z)<p.r+r)};
  const loader=new T.GLTFLoader(),sets=[[],[],[]],dummy=new T.Object3D(),matrix=new T.Matrix4();
  const mobile=matchMedia('(pointer: coarse)').matches, max=mobile?65:150, range=mobile?175:275;
  for(let i=0;i<3;i++)loader.load('architecture/'+names[i]+'.glb',g=>{
    g.scene.updateMatrixWorld(true);
    g.scene.traverse(o=>{if(!o.isMesh)return;
      const m=new T.InstancedMesh(o.geometry,o.material,max);m.frustumCulled=false;m.count=0;
      m.receiveShadow=true;m.castShadow=false;S.add(m);
      sets[i].push({mesh:m,local:o.matrixWorld.clone()});
    });
    lastX=Infinity;
  },undefined,e=>console.warn('Architecture model unavailable',names[i],e));
  let lastX=Infinity,lastZ=Infinity;
  loader.load('architecture/tashkent-tower.glb',g=>{
    const root=g.scene;root.position.set(TX,0,TZ);
    root.traverse(o=>{if(!o.isMesh)return;
      o.material=o.material.clone();o.material.fog=false;
      o.material.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
          'outgoingLight=mix(outgoingLight,vec3(.56,.66,.73),smoothstep(500.,2200.,length(vViewPosition))*.68);\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );');
      };
    });S.add(root);
  },undefined,e=>console.warn('Tower model unavailable',e));
  function update(){
    requestAnimationFrame(update);
    const x=C.position.x,z=C.position.z;
    if(Math.hypot(x-lastX,z-lastZ)<65)return;
    lastX=x;lastZ=z;
    const close=[[],[],[]];
    for(const p of sites)if(Math.hypot(x-p.x,z-p.z)<range)close[p.type].push(p);
    for(let i=0;i<3;i++){
      close[i].sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z));
      const list=close[i].slice(0,max);
      for(const {mesh,local} of sets[i]){
        mesh.count=list.length;
        list.forEach((p,j)=>{
          dummy.position.set(p.x,0,p.z);dummy.rotation.set(0,p.a,0);dummy.scale.setScalar(p.scale);dummy.updateMatrix();
          matrix.multiplyMatrices(dummy.matrix,local);mesh.setMatrixAt(j,matrix);
        });mesh.instanceMatrix.needsUpdate=true;
      }
    }
  }
  requestAnimationFrame(update);
})();
