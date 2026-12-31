// Residential street frontages, streamed with the mapped city.
(()=>{
if(!window.CITY)return;
const city=window.CITY,grid=new Map(),tiles=new Map(),key=(x,z,s)=>Math.floor(x/s)+','+Math.floor(z/s);
let seed=197;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
function tile(x,z){const k=key(x,z,160);if(!tiles.has(k))tiles.set(k,{x:(Math.floor(x/160)+.5)*160,z:(Math.floor(z/160)+.5)*160,w:[],g:null});return tiles.get(k)}
function dist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
function blocked(x,z,r=0){const X=Math.floor(x/40),Z=Math.floor(z/40),n=Math.ceil((r+.3)/40);
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const w of grid.get((X+i)+','+(Z+j))||[])if(dist(x,z,w.a,w.b)<r+.16)return true;return false}
window.STREET_WALLS={blocked};
for(const [h,k,c,name,a] of city.buildings){
 if(k!==0||h>6.5)continue;
 const sign=a.reduce((s,p,i)=>{const q=a[(i+1)%a.length];return s+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1;
 let best=null,score=Infinity;
 for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);if(len<5)continue;
  const nx=sign*dz/len,nz=-sign*dx/len,x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,[d,s]=near(x,z);if(!s||d<3.8||d>30)continue;
  const ux=s[2]-s[0],uz=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*ux+(z-s[1])*uz)/(ux*ux+uz*uz||1))),rx=s[0]+t*ux-x,rz=s[1]+t*uz-z,L=Math.hypot(rx,rz);
  if((nx*rx+nz*rz)/(L||1)<.5)continue;
  if(d<score){score=d;best={p,q,x,z,nx,nz,len,dx:dx/len,dz:dz/len}}
 }
 if(!best)continue;
 const {x,z,nx,nz,dx,dz,len}=best,off=1.5+rand()*1.1,half=Math.min(len/2,10.5),mx=x+nx*off,mz=z+nz*off;
 const A=[mx-dx*half,mz-dz*half],B=[mx+dx*half,mz+dz*half];
 let ok=true;for(let j=0;j<=8;j++){const X=A[0]+(B[0]-A[0])*j/8,Z=A[1]+(B[1]-A[1])*j/8;
  if(city.blocked(X,Z,.38)||near(X,Z)[0]<1.7||blocked(X,Z,.35)){ok=false;break}}
 if(!ok)continue;
 const w={a:A,b:B,nx,nz,h:2.13+rand()*.35,c:c%7,gate:.39+rand()*.22};
 tile(mx,mz).w.push(w);
 for(let X=Math.floor((Math.min(A[0],B[0])-1)/40);X<=Math.floor((Math.max(A[0],B[0])+1)/40);X++)
  for(let Z=Math.floor((Math.min(A[1],B[1])-1)/40);Z<=Math.floor((Math.max(A[1],B[1])+1)/40);Z++){const K=X+','+Z;if(!grid.has(K))grid.set(K,[]);grid.get(K).push(w)}
}
if(!tiles.size)return;
const loader=new THREE.TextureLoader(),tex=n=>{const t=loader.load('scene/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
const plaster=tex('yellow_plaster'),brick=tex('sandstone_brick_wall_01'),wood=tex('rough_pine_door');
const wallM=new THREE.MeshStandardMaterial({map:plaster,bumpMap:plaster,bumpScale:.018,vertexColors:true,roughness:.94,side:THREE.DoubleSide});
const baseM=new THREE.MeshStandardMaterial({map:brick,bumpMap:brick,bumpScale:.022,vertexColors:true,roughness:.95,side:THREE.DoubleSide});
const capM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide});
const gateC=document.createElement('canvas');gateC.width=gateC.height=512;const ctx=gateC.getContext('2d'),gateT=new THREE.CanvasTexture(gateC);
gateT.encoding=THREE.sRGBEncoding;ctx.fillStyle='#694020';ctx.fillRect(0,0,512,512);
function decorate(){if(wood.image)ctx.drawImage(wood.image,0,0,512,512);ctx.fillStyle='rgba(75,35,8,.18)';ctx.fillRect(0,0,512,512);
 ctx.strokeStyle='#b08b4f';ctx.lineWidth=3;ctx.strokeRect(15,15,482,482);ctx.strokeRect(25,25,462,462);ctx.fillStyle='#4e321e';ctx.fillRect(253,12,6,488);
 for(const x of [134,378]){ctx.strokeRect(x-99,43,198,426);ctx.strokeStyle='#b89454';ctx.lineWidth=2;
  for(const y of [145,360]){ctx.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?34:67;const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(i)ctx.lineTo(X,Y);else ctx.moveTo(X,Y)}ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(x,y,19,0,Math.PI*2);ctx.stroke()}}
 gateT.needsUpdate=true}
decorate();if(wood.image)decorate();else{const im=new Image();im.onload=()=>{ctx.drawImage(im,0,0,512,512);decorate()};im.src='scene/rough_pine_door.jpg'}
const gateM=new THREE.MeshStandardMaterial({map:gateT,roughness:.78,side:THREE.DoubleSide,vertexColors:true});
const palette=[0xdbc19e,0xcba879,0xe3c7a1,0xc9b18c,0xd8b38a,0xc4a37b,0xd0b795],white=new THREE.Color(0xffffff);
const color=n=>new THREE.Color(n).convertSRGBToLinear();
function batch(){return {p:[],u:[],c:[]}}
function quad(b,a,c,d,e,col,U=1,V=1){b.p.push(...a,...c,...d,...a,...d,...e);b.u.push(0,0,U,0,U,V,0,0,U,V,0,V);for(let i=0;i<6;i++)b.c.push(col.r,col.g,col.b)}
function box(b,A,B,n,y,Y,th,col,scale=3){const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),ox=n[0]*th/2,oz=n[1]*th/2;
 const a=[A[0]-ox,y,A[1]-oz],c=[B[0]-ox,y,B[1]-oz],d=[B[0]+ox,y,B[1]+oz],e=[A[0]+ox,y,A[1]+oz],up=p=>[p[0],Y,p[2]],aa=up(a),cc=up(c),dd=up(d),ee=up(e);
 quad(b,a,c,cc,aa,col,len/scale,(Y-y)/scale);quad(b,d,e,ee,dd,col,len/scale,(Y-y)/scale);
 quad(b,c,d,dd,cc,col,th/scale,(Y-y)/scale);quad(b,e,a,aa,ee,col,th/scale,(Y-y)/scale);
 quad(b,aa,cc,dd,ee,col,len/scale,th/scale);quad(b,e,d,c,a,col,len/scale,th/scale)}
function make(b,mat,g){if(!b.p.length)return;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));geo.computeVertexNormals();if(window.YDVisual)YDVisual.apply(mat,geo);const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;g.add(m)}
function build(t){const g=new THREE.Group(),w=batch(),b=batch(),cap=batch(),gate=batch(),shrubs=[];
 for(const q of t.w){const {a,A,nx,nz,h}=q,B=q.b,n=[nx,nz],dx=B[0]-a[0],dz=B[1]-a[1],len=Math.hypot(dx,dz),at=f=>[a[0]+dx*f,a[1]+dz*f],gc=q.gate,half=Math.min(1.5/len,.23),L=gc-half,R=gc+half,col=color(palette[q.c]),base=color(0xab9478),capa=color(0x9d805d);
  for(const [f,F] of [[0,L],[R,1]]){box(b,at(f),at(F),n,.015,.34,.32,base,2);
   box(w,at(f),at(F),n,.34,h,.26,col,3);box(cap,at(f),at(F),n,h,h+.13,.38,capa,3)}
  box(gate,at(L),at(R),n,.04,h+.06,.18,white,Math.max(.01,len*(R-L)));
  // Front gate uses one complete image on each broad face.
  box(cap,at(L),at(R),n,h+.06,h+.18,.28,capa);
  const piers=[0,L,R,1];for(const f of piers){const P=at(f),u=[dx/len*.19,dz/len*.19],A=[P[0]-u[0],P[1]-u[1]],B=[P[0]+u[0],P[1]+u[1]];
   box(w,A,B,n,.02,h+.23,.48,col,2);box(cap,A,B,n,h+.23,h+.35,.56,capa)}
  // Small planted clusters stand clear of the carriageway and gate.
  for(const f of [.12,.22,.78,.88]){const p=at(f),X=p[0]+nx*.8,Z=p[1]+nz*.8;
   if(near(X,Z)[0]>1.3&&!city.blocked(X,Z,.4))shrubs.push([X,Z,.75+rand()*.35])}
 }
 make(w,wallM,g);make(b,baseM,g);make(cap,capM,g);make(gate,gateM,g);
 if(shrubs.length&&window.URBAN_FOLIAGE){const F=window.URBAN_FOLIAGE,m=new THREE.InstancedMesh(F.shrub,F.mat,shrubs.length),o=new THREE.Object3D();
  shrubs.forEach(([x,z,s],i)=>{o.position.set(x,.59*s,z);o.rotation.y=rand()*Math.PI*2;o.scale.set(s,s*.85,s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=true;m.receiveShadow=true;g.add(m)}
 return g}
const all=[...tiles.values()];
function stream(){requestAnimationFrame(stream);let todo=[];for(const t of all){const d=Math.hypot(t.x-C.position.x,t.z-C.position.z);
 if(d<260){if(!t.g)todo.push([d,t]);else if(!t.g.parent)S.add(t.g)}
 else if(t.g&&d>320){if(t.g.parent)S.remove(t.g);if(d>550){t.g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)o.geometry.dispose()});t.g=null}}}
 todo.sort((a,b)=>a[0]-b[0]);for(const [,t] of todo.slice(0,2)){t.g=build(t);S.add(t.g)}}
requestAnimationFrame(stream);
})();
