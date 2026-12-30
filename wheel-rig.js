// Wheel groups are baked from the bundled GLBs. No runtime mesh analysis.
window.YDWheelRig=function(body,index){
 const scale=index===1?[.93,.95,.967]:[.94,.95,.962],name=index===1?'cobalt':'nexia';
 body.children[0].scale.multiply(new THREE.Vector3(...scale));body.updateMatrixWorld(true);
 const centers=index===1?[[.77,.33,1.43],[.77,.33,-1.39]]:[[.74,.31,1.36],[.74,.31,-1.22]];
 const wheels=[];for(const [X,Y,Z] of centers)for(const side of [-1,1]){
  const hub=new THREE.Group(),spin=new THREE.Group();hub.position.set(side*X*scale[0],Y*scale[1],Z*scale[2]);hub.add(spin);wheels.push({hub,spin,front:Z>0});
 }
 const meshes=[];body.traverse(o=>{if(o.isMesh)meshes.push(o)});
 for(const mesh of meshes){const geo=mesh.geometry,pos=geo.attributes.position,idx=geo.index;if(!pos||!idx)continue;
  const runs=window.YD_WHEEL_MAP?.[name]?.[pos.count+':'+idx.count];if(!runs)continue;
  const lists=Array.from({length:5},()=>[]);let offset=0;
  for(let k=0;k<runs.length;k+=2){const dest=lists[runs[k]],end=offset+runs[k+1]*3;
   for(;offset<end;offset++)dest.push(idx.getX(offset));}
  if(offset!==idx.count)continue;
  function subset(indices){const g=new THREE.BufferGeometry();for(const key in geo.attributes)g.setAttribute(key,geo.attributes[key]);g.setIndex(indices);
   const b=new THREE.Box3(),p=new THREE.Vector3();for(const j of indices)b.expandByPoint(p.fromBufferAttribute(pos,j));
   g.boundingBox=b;g.boundingSphere=new THREE.Sphere(b.getCenter(new THREE.Vector3()),b.getSize(new THREE.Vector3()).length()/2);return g}
  for(let i=0;i<4;i++)if(lists[i].length){const part=mesh.clone(false);part.geometry=subset(lists[i]);
   const h=wheels[i].hub,inv=new THREE.Matrix4().makeTranslation(-h.position.x,-h.position.y,-h.position.z);
   part.matrixAutoUpdate=false;part.matrix.multiplyMatrices(inv,mesh.matrixWorld);part.matrixWorldNeedsUpdate=true;wheels[i].spin.add(part);
  }
  if(lists[4].length)mesh.geometry=subset(lists[4]);else mesh.visible=false;
 }
 return wheels;
};
