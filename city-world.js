// Mapped Yunusobod buildings and landscape. © OpenStreetMap contributors, ODbL.
(()=>{
if(!window.CITY)return;
const city=window.CITY,tiles=new Map(),size=160,key=(x,z)=>Math.floor(x/size)+','+Math.floor(z/size);
function tile(x,z){const k=key(x,z);if(!tiles.has(k))tiles.set(k,{x:(Math.floor(x/size)+.5)*size,z:(Math.floor(z/size)+.5)*size,b:[],l:[],group:null});return tiles.get(k)}
const center=a=>a.reduce((v,p)=>[v[0]+p[0]/a.length,v[1]+p[1]/a.length],[0,0]);
for(const b of city.buildings){const [x,z]=center(b[4]);tile(x,z).b.push(b)}
for(const l of city.land){const [x,z]=center(l[1]);tile(x,z).l.push(l)}
let seed=3407;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c}
function texture(c){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function facade(kind){return texture(canvas(256,256,g=>{
 g.fillStyle='#e8e5df';g.fillRect(0,0,256,256);
 for(let i=0;i<6500;i++){g.fillStyle=rand()<.5?'#0000000a':'#ffffff19';g.fillRect(rand()*256,rand()*256,2,2)}
 g.fillStyle='#c8c4bc';g.fillRect(0,248,256,8);
 if(kind===2){g.fillStyle='#aaa8a3';g.fillRect(10,48,236,190);g.fillStyle='#303e46';g.fillRect(17,56,222,173);
  let q=g.createLinearGradient(0,56,200,229);q.addColorStop(0,'#788e98');q.addColorStop(.5,'#394b57');q.addColorStop(1,'#233039');g.fillStyle=q;g.fillRect(22,61,212,163);
  g.fillStyle='#c4c6c4';for(const x of [16,82,173,234])g.fillRect(x,56,5,174);
  g.fillStyle='#a7a39a';g.fillRect(9,230,238,8);g.fillStyle='#c5b7a1';g.fillRect(8,28,240,17);
 }else{
  const x=kind?60:70,y=kind?36:48,w=256-2*x,h=kind?170:150;
  g.fillStyle='#b0aaa0';g.fillRect(x-9,y-7,w+18,h+17);
  g.fillStyle='#f4f1e9';g.fillRect(x-7,y-7,w+14,h+12);
  let q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,'#82949d');q.addColorStop(.35,'#475b68');q.addColorStop(1,'#26343e');g.fillStyle=q;g.fillRect(x,y,w,h);
  g.fillStyle='#d6d4cb';g.fillRect(126,y,5,h);g.fillRect(x,y+h*.42,w,4);
  g.fillStyle='#b6afa4';g.fillRect(x-13,y+h+5,w+26,7);
  if(kind){g.fillStyle='#aaa8a1';g.fillRect(x-13,222,w+26,5)}
 }
}))}
const walls=[0,1,2].map(k=>new THREE.MeshStandardMaterial({map:facade(k),vertexColors:true,roughness:.88,side:THREE.DoubleSide}));
const roof=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,side:THREE.DoubleSide});
const groundTex=texture(canvas(256,256,g=>{g.fillStyle='#a5a38d';g.fillRect(0,0,256,256);for(let i=0;i<16000;i++){g.fillStyle=['#6f7957','#899465','#b2a888','#777858'][i%4];g.fillRect(rand()*256,rand()*256,1+rand()*2,2+rand()*3)}}));
const landM=[new THREE.MeshStandardMaterial({map:groundTex,roughness:1,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:0x577d89,roughness:.32,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:0x898471,roughness:1,side:THREE.DoubleSide})];
const labels=[...new Set(city.buildings.map(b=>b[3]).filter(Boolean))],labelId=new Map(labels.map((v,i)=>[v,i]));
const atlas=canvas(2048,2048,g=>{g.fillStyle='#23453e';g.fillRect(0,0,2048,2048);labels.slice(0,512).forEach((n,i)=>{
 const x=i%8*256,y=Math.floor(i/8)*32;g.fillStyle=['#254e43','#315675','#79513b','#403e38'][i%4];g.fillRect(x,y,256,32);g.fillStyle='#f7ead4';g.textAlign='center';g.textBaseline='middle';g.font='bold 19px sans-serif';g.fillText(n,x+128,y+16,244)
})});
const signM=new THREE.MeshStandardMaterial({map:texture(atlas),roughness:.8,side:THREE.DoubleSide});
const colors=[0xd4c3a4,0xc4ad8e,0xd9d1be,0xbab9ad,0xd1b497,0xc9c7b7,0xb4b7b0,0xd4c5b6],roofs=[0x805b49,0x777b77,0x8d5e4d,0x686e69,0x668078];
function batch(){return {p:[],uv:[],c:[]}}
function tri(b,a,c,d,uv,col){b.p.push(...a,...c,...d);b.uv.push(...uv);for(let i=0;i<3;i++)b.c.push(col.r,col.g,col.b)}
function quad(b,a,c,d,e,u,v,col,uv=[0,0,u,0,u,v,0,v]){tri(b,a,c,d,[...uv.slice(0,4),...uv.slice(4,6)],col);tri(b,a,d,e,[...uv.slice(0,2),...uv.slice(4,8)],col)}
function mesh(b,mat,g){if(!b.p.length)return;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));geo.computeVertexNormals();geo.computeBoundingSphere();const m=new THREE.Mesh(geo,mat);m.receiveShadow=true;m.castShadow=walls.includes(mat)||mat===roof;g.add(m)}
function flat(b,a,y,col,scale=5){const v=a.map(p=>new THREE.Vector2(...p));for(const t of THREE.ShapeUtils.triangulateShape(v,[])){const p=t.map(i=>[a[i][0],y,a[i][1]]),uv=t.flatMap(i=>[a[i][0]/scale,a[i][1]/scale]);tri(b,...p,uv,col)}}
function build(t){const g=new THREE.Group(),w=[batch(),batch(),batch()],r=batch(),s=batch(),l=[batch(),batch(),batch()],white=new THREE.Color(0xffffff);
 for(const [h,k,c,name,a] of t.b){
  const color=new THREE.Color(colors[c]),rc=new THREE.Color(roofs[c%roofs.length]),floors=Math.max(1,Math.round(h/3.1)),fh=h/floors;
  let face=0,score=Infinity;const winding=a.reduce((v,p,i)=>{const q=a[(i+1)%a.length];return v+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1;
  for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,d=near(x,z)[0];if(d<score){score=d;face=i}}
  for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],len=Math.hypot(q[0]-p[0],q[1]-p[1]);if(len<.1)continue;
   const bays=Math.max(1,Math.round(len/3.2));
   for(let f=0;f<floors;f++){const y=f*fh+.05,Y=(f+1)*fh+.05,kind=k===2&&f===0?2:k===0?0:1;
    quad(w[kind],[p[0],y,p[1]],[q[0],y,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]],bays,1,color)}
   if(i===face&&name&&len>2.4&&labelId.get(name)<512){const id=labelId.get(name),row=Math.floor(id/8),cx=id%8,dx=q[0]-p[0],dz=q[1]-p[1],nx=dz/len*.06*winding,nz=-dx/len*.06*winding;
    const A=[p[0]+dx*.08+nx,p[1]+dz*.08+nz],B=[q[0]-dx*.08+nx,q[1]-dz*.08+nz],y=Math.min(h-.65,2.55),Y=y+.55,u=cx/8,U=(cx+1)/8,v=1-(row+1)/64,V=1-row/64;
    quad(s,[A[0],y,A[1]],[B[0],y,B[1]],[B[0],Y,B[1]],[A[0],Y,A[1]],1,1,white,winding>0?[U,v,u,v,u,V,U,V]:[u,v,U,v,U,V,u,V])}
  }
  if(k===0&&a.length===4&&h<6.5){
   let j=0;for(let i=1;i<4;i++)if(Math.hypot(a[(i+1)%4][0]-a[i][0],a[(i+1)%4][1]-a[i][1])>Math.hypot(a[(j+1)%4][0]-a[j][0],a[(j+1)%4][1]-a[j][1]))j=i;
   const p=[0,1,2,3].map(i=>a[(i+j)%4]),mid=(u,v,f)=>[u[0]*(1-f)+v[0]*f,u[1]*(1-f)+v[1]*f],A=mid(p[0],p[3],.5),B=mid(p[1],p[2],.5),aa=mid(A,B,.23),bb=mid(A,B,.77),H=h+Math.min(2.1,Math.hypot(p[0][0]-p[3][0],p[0][1]-p[3][1])*.19);
   const P=p.map(v=>[v[0],h+.05,v[1]]),A3=[aa[0],H,aa[1]],B3=[bb[0],H,bb[1]];
   quad(r,P[0],P[1],B3,A3,1,1,rc);tri(r,P[1],P[2],B3,[0,0,1,0,.5,1],rc);quad(r,P[2],P[3],A3,B3,1,1,rc);tri(r,P[3],P[0],A3,[0,0,1,0,.5,1],rc);
  }else{flat(r,a,h+.06,rc);if(h>8)for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length];quad(r,[p[0],h,p[1]],[q[0],h,q[1]],[q[0],h+.42,q[1]],[p[0],h+.42,p[1]],1,1,color)}}
 }
 for(const [k,a] of t.l)flat(l[k],a,.025,white,8);
 w.forEach((b,i)=>mesh(b,walls[i],g));mesh(r,roof,g);mesh(s,signM,g);l.forEach((b,i)=>mesh(b,landM[i],g));return g
}
const all=[...tiles.values()];
function stream(){requestAnimationFrame(stream);const x=C.position.x,z=C.position.z;let todo=[];
 for(const t of all){const d=Math.hypot(t.x-x,t.z-z);if(d<360){if(!t.group)todo.push([d,t]);else if(!t.group.parent)S.add(t.group)}
 else if(t.group&&d>430){if(t.group.parent)S.remove(t.group);if(d>750){t.group.traverse(o=>o.geometry?.dispose());t.group=null}}}
 todo.sort((a,b)=>a[0]-b[0]);for(const [,t] of todo.slice(0,3)){t.group=build(t);S.add(t.group)}
}
requestAnimationFrame(stream);
})();
