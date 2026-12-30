// Small roadside fittings, batched by district to keep draw calls bounded.
(()=>{
'use strict';
let seed=38167;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
const tiles=new Map(),tileSize=180;
function add(kind,x,z,angle=0,scale=1){const X=Math.floor(x/tileSize),Z=Math.floor(z/tileSize),k=X+','+Z;
 if(!tiles.has(k))tiles.set(k,{x:(X+.5)*tileSize,z:(Z+.5)*tileSize,items:{}});
 const a=tiles.get(k).items;(a[kind]||=[]).push([x,z,angle,scale]);}
const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const iron=mat(0x4b4842,.72,.65),concrete=mat(0xa6a298),signBack=mat(0x777e83,.5,.65);
const box=(x,y,z,X,Y,Z)=>new THREE.BoxGeometry(x,y,z).translate(X,Y,Z);
const lidParts=[new THREE.CylinderGeometry(.39,.39,.025,28).translate(0,.105,0),
 new THREE.TorusGeometry(.34,.012,5,28).rotateX(Math.PI/2).translate(0,.12,0)];
for(let x=-.25;x<=.25;x+=.09)lidParts.push(box(.018,.012,2*Math.sqrt(.29**2-x*x),x,.122,0));
const drainParts=[box(.51,.025,1.05,0,.105,0)];
for(let z=-.44;z<=.44;z+=.11)drainParts.push(box(.47,.025,.025,0,.12,z));
const bollardParts=[new THREE.CylinderGeometry(.065,.09,.73,8).translate(0,.43,0),
 new THREE.SphereGeometry(.066,8,5).translate(0,.8,0)];
const patch=new THREE.PlaneGeometry(1,1,1,1).rotateX(-Math.PI/2).translate(0,.101,0);
const patchTex=new THREE.TextureLoader().load('scene/clean_asphalt.jpg');patchTex.encoding=THREE.sRGBEncoding;
const patchMat=new THREE.MeshStandardMaterial({map:patchTex,color:0xaaa6a1,roughness:.96,polygonOffset:true,polygonOffsetFactor:-1});
const kinds={lid:[merge(lidParts),iron],drain:[merge(drainParts),iron],bollard:[merge(bollardParts),signBack],patch:[patch,patchMat]};
const junctions=new Map();
for(const [w,n,p] of roads)for(let i=0;i+3<p.length;i+=2){const x=p[i],z=p[i+1],dx=p[i+2]-x,dz=p[i+3]-z,l=Math.hypot(dx,dz);if(l<8)continue;
 const ux=dx/l,uz=dz/l,a=Math.atan2(ux,uz);
 if(w>=8){for(let t=12+rand()*15;t<l-5;t+=37+rand()*23){const side=rand()<.5?-1:1,o=side*(w/2-.45),X=x+ux*t+uz*o,Z=z+uz*t-ux*o;
   if(near(X,Z)[0]<-.2)add('drain',X,Z,a);}
  for(let t=20+rand()*25;t<l-5;t+=75+rand()*55){const o=(rand()-.5)*w*.55,X=x+ux*t+uz*o,Z=z+uz*t-ux*o;
   if(near(X,Z)[0]<-1){add('lid',X,Z,a);if(rand()<.55)add('patch',X,Z,a,1.1+rand()*.7)}}
 }
 for(const [X,Z] of [[x,z],[x+dx,z+dz]]){const k=Math.round(X)+','+Math.round(Z);let q=junctions.get(k);if(!q)junctions.set(k,q={x:X,z:Z,n:0,w:0});q.n++;q.w=Math.max(q.w,w)}
}
for(const q of junctions.values())if(q.n>=3&&q.w>=10&&rand()<.35){
 // Only place on the sidewalk, away from road intersections.
 for(let i=0;i<3;i++){const X=q.x+q.w/2+2+i*1.2,Z=q.z+q.w/2+2;
  if(near(X,Z)[0]>1&&near(X,Z)[0]<3&&!window.CITY?.blocked(X,Z,.4))add('bollard',X,Z)}
}
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),Scl=new THREE.Vector3(),groups=[];
for(const t of tiles.values()){const group=new THREE.Group();for(const [kind,list] of Object.entries(t.items)){
 const [geo,material]=kinds[kind],m=new THREE.InstancedMesh(geo,material,list.length);
 list.forEach(([x,z,a,s],i)=>{Q.setFromAxisAngle(Y,a);P.set(x,0,z);Scl.set(kind==='patch'?s*1.2:1,1,kind==='patch'?s*1.8:1);m.setMatrixAt(i,M.compose(P,Q,Scl))});
 m.receiveShadow=true;group.add(m)}group.visible=false;S.add(group);groups.push([group,t.x,t.z]);}
let lastX=Infinity,lastZ=Infinity;
function update(){const x=C.position.x,z=C.position.z;if(Math.hypot(x-lastX,z-lastZ)>18){lastX=x;lastZ=z;
 for(const [g,X,Z] of groups)g.visible=Math.hypot(X-x,Z-z)<230;}requestAnimationFrame(update)}requestAnimationFrame(update);
})();
