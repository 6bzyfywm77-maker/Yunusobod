// Street vegetation, ground and sky. Surface photographs are Poly Haven CC0.
(()=>{
const loader=new THREE.TextureLoader(),load=(name,repeat=1)=>loader.load('scene/'+name+'.jpg',t=>{
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat);t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true
});
let seed=8913;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const grass=load('grass_ground',1800);ground.material.map=grass;ground.material.color.setHex(0xc8cbb3).convertSRGBToLinear();ground.material.needsUpdate=true;
ground.material.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec2 terrainXZ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n terrainXZ=(modelMatrix*vec4(position,1.0)).xz;');
 sh.fragmentShader='varying vec2 terrainXZ;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float patchA=sin(terrainXZ.x*.067+sin(terrainXZ.y*.043)*2.)*cos(terrainXZ.y*.079+sin(terrainXZ.x*.029));
 float patchB=sin(terrainXZ.x*.21+terrainXZ.y*.13)*cos(terrainXZ.y*.19);
 diffuseColor.rgb*=mix(vec3(.79,.82,.68),vec3(1.12,1.13,.98),clamp(.5+patchA*.38+patchB*.12,0.,1.));`);
};
const asphalt=load('clean_asphalt',1);
for(const m of [roadM[1],roadM[2]]){m.onBeforeCompile=()=>{};m.customProgramCacheKey=()=>'';m.map=asphalt;m.color.set(0xe2dfdb);m.normalMap=null;m.roughnessMap=null;m.bumpMap=asphalt;m.bumpScale=.018;m.normalScale.set(.12,.12);m.roughness=.94;m.envMapIntensity=.12;m.needsUpdate=true}
const barkMap=load('bark_platanus',1),barkMat=new THREE.MeshLambertMaterial({map:barkMap,color:0xb1a38d});
// The trunk and forks share one geometry across all tree instances.
const pieces=[],Y=new THREE.Vector3(0,1,0);
function branch(a,b,r0,r1){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A),len=v.length(),q=new THREE.Quaternion().setFromUnitVectors(Y,v.normalize());
 const g=new THREE.CylinderGeometry(r1,r0,len,7,1,true).toNonIndexed();g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);pieces.push(g)}
branch([0,-1.5,0],[.05,.5,0],.29,.21);branch([.05,.5,0],[.13,2.2,.05],.21,.13);
for(let i=0;i<7;i++){let a=i*2.39996,b=[Math.cos(a)*(.9+rand()*.55),1.8+rand()*1.25,Math.sin(a)*(.9+rand()*.55)];
 branch([.09,.25+i*.22,0],b,.12,.047);
 for(let j=0;j<2;j++){const t=a+(j?1:-1)*.65;branch(b,[b[0]+Math.cos(t)*.65,b[1]+.65+rand()*.5,b[2]+Math.sin(t)*.65],.047,.018)}}
function combine(gs){const p=[],n=[],u=[];for(const g of gs){p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);u.push(...g.attributes.uv.array)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g}
// Original plane-tree leaf sprays, painted at leaf scale.
const spray=canvas(512,512),sprayCtx=spray.getContext('2d'),leafPositions=[];
function twig(x,y,angle,length,depth,width){
 const ex=x+Math.cos(angle)*length,ey=y+Math.sin(angle)*length;
 sprayCtx.strokeStyle=depth>1?'#66563a':'#78804b';sprayCtx.lineWidth=width;
 sprayCtx.beginPath();sprayCtx.moveTo(x,y);sprayCtx.quadraticCurveTo((x+ex)/2+4,(y+ey)/2,ex,ey);sprayCtx.stroke();
 const count=depth===0?7:5;
 for(let j=1;j<=count;j++){
  const t=j/(count+1),X=x+(ex-x)*t,Y=y+(ey-y)*t,side=j%2?1:-1;
  leafPositions.push([X,Y,angle+side*(.72+rand()*.55),19+rand()*15]);
 }
 if(depth>0)for(const side of [-1,1])
  twig(ex,ey,angle+side*(.43+rand()*.22),length*(.67+rand()*.10),depth-1,width*.62);
}
twig(253,495,-Math.PI/2,132,2,5);
for(const side of [-1,1])twig(253,435,-Math.PI/2+side*.92,110,2,3);
for(const [x,y,a,size] of leafPositions){
 sprayCtx.save();sprayCtx.translate(x,y);sprayCtx.rotate(a+Math.PI/2);sprayCtx.scale(size,size);
 const hue=76+rand()*26,lit=25+rand()*17;
 const g=sprayCtx.createLinearGradient(-.55,-.8,.55,0);
 g.addColorStop(0,'hsl('+(hue-5)+',42%,'+(lit+7)+'%)');
 g.addColorStop(1,'hsl('+hue+',45%,'+(lit-5)+'%)');
 sprayCtx.fillStyle=g;sprayCtx.beginPath();sprayCtx.moveTo(0,0);
 for(const [X,Y] of [[-.18,-.13],[-.52,-.22],[-.40,-.40],[-.63,-.63],[-.28,-.58],[-.24,-.82],[0,-1.03],[.24,-.82],[.28,-.58],[.63,-.63],[.40,-.40],[.52,-.22],[.18,-.13],[0,0]])sprayCtx.lineTo(X,Y);
 sprayCtx.closePath();sprayCtx.fill();sprayCtx.strokeStyle='rgba(191,194,111,.46)';sprayCtx.lineWidth=.025;
 sprayCtx.beginPath();sprayCtx.moveTo(0,0);sprayCtx.lineTo(0,-.9);sprayCtx.moveTo(0,-.34);sprayCtx.lineTo(-.43,-.58);sprayCtx.moveTo(0,-.34);sprayCtx.lineTo(.43,-.58);sprayCtx.stroke();sprayCtx.restore();
}
const leafTex=new THREE.CanvasTexture(spray);leafTex.encoding=THREE.sRGBEncoding;leafTex.anisotropy=4;
const trunk=combine(pieces),cards=[],base=new THREE.PlaneGeometry(1,1).toNonIndexed(),obj=new THREE.Object3D();
for(let i=0;i<135;i++){
 const a=i*2.39996,r=Math.sqrt(rand())*2.15,y=(rand()-.5)*3.1*(1-r/3.7);
 obj.position.set(Math.cos(a)*r,y,Math.sin(a)*r);
 obj.rotation.set((rand()-.5)*1.8,rand()*Math.PI*2,(rand()-.5)*2.1);
 const sz=1.1+rand()*.85;obj.scale.set(sz,sz,1);obj.updateMatrix();
 const g=base.clone().applyMatrix4(obj.matrix),n=obj.position.clone().add(new THREE.Vector3(0,1.7,0)).normalize();
 for(let j=0;j<g.attributes.normal.count;j++)g.attributes.normal.setXYZ(j,n.x,n.y,n.z);
 cards.push(g);
}
const canopy=combine(cards),leafMat=new THREE.MeshLambertMaterial({
 map:leafTex,color:0xffffff,alphaTest:.28,side:THREE.DoubleSide
});
const shrub=combine(cards.slice(0,24));shrub.scale(.34,.34,.34);


window.URBAN_FOLIAGE={geo:canopy,shrub,mat:leafMat};
const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),col=new THREE.Color();
S.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry===crown.geo){o.geometry=shrub;o.material=leafMat;o.scale.set(1,1,1);o.position.y=.72;return}
 if(!o.isInstancedMesh)return;const isTrunk=o.geometry===trunkG,isCrown=o.geometry===crown.geo;if(!isTrunk&&!isCrown)return;
 o.geometry=isTrunk?trunk:canopy;o.material=isTrunk?barkMat:leafMat;o.visible=true;
 for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.decompose(p,q,sc);
  const f=1.07+(.5+.5*Math.sin(p.x*1.37+p.z*.73))*.45;p.y*=f;sc.multiplyScalar(f);o.setMatrixAt(i,M.compose(p,q,sc));
  }
 o.instanceMatrix.needsUpdate=true;if(isCrown)o.instanceColor=null;
});
// A continuous sky gradient with soft clouds, free of tiled patterns.
const sky=canvas(2048,1024),sg=sky.getContext('2d'),gr=sg.createLinearGradient(0,0,0,1024);
for(const [v,c] of [[0,'#244d84'],[.26,'#5188bd'],[.44,'#91b6d2'],[.5,'#c3d4dd'],[.58,'#c9d3d5'],[1,'#788c9d']])gr.addColorStop(v,c);
sg.fillStyle=gr;sg.fillRect(0,0,2048,1024);
for(let i=0;i<180;i++){const x=rand()*2048,y=175+rand()*290,rx=20+rand()*120,ry=3+rand()*15;
 for(const X of [x-2048,x,x+2048]){sg.save();sg.translate(X,y);sg.scale(rx,ry);const g=sg.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(245,247,245,.24)');g.addColorStop(1,'rgba(245,247,245,0)');sg.fillStyle=g;sg.fillRect(-1,-1,2,2);sg.restore()}}
const st=new THREE.CanvasTexture(sky);st.encoding=THREE.sRGBEncoding;dome.material.map=st;dome.material.needsUpdate=true;
const starPos=[];for(let i=0;i<1800;i++){const a=rand()*Math.PI*2,y=.06+rand()*.94,r=Math.sqrt(1-y*y);starPos.push(610*r*Math.cos(a),610*y,610*r*Math.sin(a))}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xdce8ff,size:1.35,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));dome.add(stars);stars.frustumCulled=false;window.SCENE_STARS=stars;
// Uzbekistan flags on selected street lamps.
const flag=canvas(256,144),fg=flag.getContext('2d');fg.fillStyle='#1eb5d9';fg.fillRect(0,0,256,48);
fg.fillStyle='#fff';fg.fillRect(0,48,256,48);fg.fillStyle='#1eb53a';fg.fillRect(0,96,256,48);
fg.fillStyle='#ce1126';fg.fillRect(0,46,256,3);fg.fillRect(0,94,256,3);
fg.fillStyle='#fff';fg.beginPath();fg.arc(27,24,15,0,Math.PI*2);fg.fill();fg.fillStyle='#1eb5d9';fg.beginPath();fg.arc(33,20,13,0,Math.PI*2);fg.fill();
fg.fillStyle='#fff';for(let row=0;row<3;row++)for(let j=0;j<3+row;j++){const x=52+j*10-row*3,y=9+row*11;fg.beginPath();fg.arc(x,y,2.1,0,Math.PI*2);fg.fill()}
const ft=new THREE.CanvasTexture(flag);ft.encoding=THREE.sRGBEncoding;
const flagM=new THREE.MeshStandardMaterial({map:ft,side:THREE.DoubleSide,roughness:1}),flagG=new THREE.PlaneGeometry(1.25,.70,5,2);
{const a=flagG.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin((a.getX(i)+.625)*4)*.055);flagG.computeVertexNormals()}
const rodG=new THREE.CylinderGeometry(.028,.028,1.35,6).rotateZ(Math.PI/2),rodM=new THREE.MeshLambertMaterial({color:0x62625b});
const V=new THREE.Vector3(),Q=new THREE.Quaternion(),SC=new THREE.Vector3(),O=new THREE.Object3D();
for(const [g] of chunks){const pole=g.children.find(o=>o.isInstancedMesh&&o.geometry===poleG);if(!pole)continue;const arr=[];
 for(let i=0;i<pole.count;i++){pole.getMatrixAt(i,M);M.decompose(V,Q,SC);
  if(!window.CITY?.district(V.x,V.z)||Math.abs(Math.floor(V.x*3+V.z*7))%4!==0)continue;
  const s=near(V.x,V.z)[1];if(!s)continue;let dx=s[2]-s[0],dz=s[3]-s[1],l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;arr.push([V.x,V.z,dx,dz])}
 if(!arr.length)continue;const f=new THREE.InstancedMesh(flagG,flagM,arr.length),r=new THREE.InstancedMesh(rodG,rodM,arr.length);
 arr.forEach(([x,z,dx,dz],i)=>{O.rotation.set(0,Math.atan2(-dz,dx),0);O.position.set(x+dx*.68,4.95,z+dz*.68);O.updateMatrix();f.setMatrixAt(i,O.matrix);
  O.position.y=5.32;O.updateMatrix();r.setMatrixAt(i,O.matrix)});f.castShadow=true;g.add(f,r)
}
})();
