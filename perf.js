// ---- tezlik: oddiy materiallar, soyasiz, moslashuvchan aniqlik
(()=>{
dome.scale.setScalar(.38);
setTimeout(()=>{
 const done=new Map(),car=new Set();
 me.traverse(o=>{if(o.material)for(const m of [].concat(o.material))car.add(m)});
 const light=m=>{if(!m||!m.isMeshStandardMaterial||car.has(m))return m;
  let n=done.get(m);
  if(!n){n=new THREE.MeshLambertMaterial();
   for(const k of ['map','emissiveMap','emissiveIntensity','transparent','opacity','alphaTest','side','depthWrite','vertexColors','polygonOffset','polygonOffsetFactor','polygonOffsetUnits','visible'])n[k]=m[k];
   n.color.copy(m.color);n.emissive.copy(m.emissive);done.set(m,n)}
  return n};
 S.traverse(o=>{if(o.material)o.material=Array.isArray(o.material)?o.material.map(light):light(o.material)});
 for(let i=0;i<roadM.length;i++)roadM[i]=light(roadM[i]);
 for(const t of types)t.mat=t.mat.map(light);
},2500);
let n=0,t0=performance.now(),pr=1;
(function res(t){n++;if(t-t0>3000){const fps=n*1000/(t-t0);
 if(fps<45)pr=Math.max(.6,pr-.15);else if(fps>58)pr=Math.min(1,pr+.05);
 if(Math.abs(R.getPixelRatio()-pr)>.01){R.setPixelRatio(pr);R.setSize(innerWidth,viewH())}
 n=0;t0=t}requestAnimationFrame(res)})(t0);
})();
