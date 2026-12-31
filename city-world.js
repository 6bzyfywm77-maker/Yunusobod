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
const plaster=new Image();plaster.src='scene/plastered_wall_02.jpg';
function facade(kind){const c=canvas(512,512,()=>{}),g=c.getContext('2d'),t=texture(c);
 function paint(){g.setTransform(2,0,0,2,0,0);g.fillStyle='#d7cbbb';g.fillRect(0,0,256,256);
 if(plaster.complete&&plaster.naturalWidth)g.drawImage(plaster,0,0,256,256);
 g.fillStyle='#a89a87';g.fillRect(0,249,256,7);
 if(kind===2){g.fillStyle='#aaa8a3';g.fillRect(10,48,236,190);g.fillStyle='#303e46';g.fillRect(17,56,222,173);
  let q=g.createLinearGradient(0,56,200,229);q.addColorStop(0,'#788e98');q.addColorStop(.5,'#394b57');q.addColorStop(1,'#233039');g.fillStyle=q;g.fillRect(22,61,212,163);
  g.fillStyle='#c4c6c4';for(const x of [16,82,173,234])g.fillRect(x,56,5,174);
  g.fillStyle='#a7a39a';g.fillRect(9,230,238,8);g.fillStyle='#c5b7a1';g.fillRect(8,28,240,17);
 }else if(kind===0){
  const arch=(x,y,w,h)=>{g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+w*.35);g.quadraticCurveTo(x+w/2,y-w*.32,x+w,y+w*.35);g.lineTo(x+w,y+h);g.closePath()};
  g.fillStyle='#a08a71';arch(59,38,138,177);g.fill();
  g.fillStyle='#e1d1b5';arch(63,40,130,170);g.fill();
  const q=g.createLinearGradient(70,55,175,205);q.addColorStop(0,'#667580');q.addColorStop(.5,'#343e44');q.addColorStop(1,'#222b30');g.fillStyle=q;arch(71,49,114,153);g.fill();
  g.fillStyle='#927558';g.fillRect(124,53,7,149);g.fillRect(73,123,110,5);
  g.strokeStyle='#655848';g.lineWidth=2;for(let x=80;x<182;x+=16){g.beginPath();g.moveTo(x,75);g.lineTo(x,200);g.stroke()}
  g.fillStyle='#b9a48a';g.fillRect(55,208,146,8);
 }else{
  const x=kind?60:70,y=kind?36:48,w=256-2*x,h=kind?170:150;
  g.fillStyle='#b0aaa0';g.fillRect(x-9,y-7,w+18,h+17);
  g.fillStyle='#f4f1e9';g.fillRect(x-7,y-7,w+14,h+12);
  let q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,'#82949d');q.addColorStop(.35,'#475b68');q.addColorStop(1,'#26343e');g.fillStyle=q;g.fillRect(x,y,w,h);
  g.fillStyle='#d6d4cb';g.fillRect(126,y,5,h);g.fillRect(x,y+h*.42,w,4);
  g.fillStyle='#b6afa4';g.fillRect(x-13,y+h+5,w+26,7);
  if(kind){g.fillStyle='#aaa8a1';g.fillRect(x-13,222,w+26,5)}
 }
 if(kind!==2){
  // Fine plaster variation, floor seams, deep window reveals and sun-faded sill edges.
  for(let y=18;y<245;y+=58){g.fillStyle='rgba(65,57,48,.10)';g.fillRect(0,y,256,2);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y+2,256,2)}
  for(let x=8;x<256;x+=64){g.fillStyle='rgba(55,48,42,.08)';g.fillRect(x,8,2,232)}
  for(let i=0;i<420;i++){const x=rand()*256,y=rand()*256,a=.018+rand()*.035;g.fillStyle=`rgba(55,48,40,${a})`;g.fillRect(x,y,1+rand()*3,1+rand()*5)}
  // A narrow balcony rail and projecting concrete sill add real depth cues.
  g.fillStyle='#a9a69e';g.fillRect(42,211,172,7);g.fillStyle='#3b4144';g.fillRect(44,199,168,3);g.fillRect(44,199,3,13);g.fillRect(209,199,3,13);
  g.fillStyle='#d4d0c7';for(let x=52;x<210;x+=13)g.fillRect(x,199,2,12);
 }
 t.needsUpdate=true}
 paint();if(!plaster.complete)plaster.addEventListener('load',paint,{once:true});return t}
const walls=[0,1,2].map(k=>new THREE.MeshStandardMaterial({map:facade(k),vertexColors:true,roughness:.88,side:THREE.DoubleSide}));
const masks=[0,1,2].map(k=>{const c=canvas(256,256,g=>{g.fillStyle='#000';g.fillRect(0,0,256,256);g.fillStyle='#ffc47d';
 if(k===0){g.fillRect(73,77,46,120);g.fillRect(133,77,48,120)}
 else if(k===1){g.fillRect(62,39,58,164);g.fillRect(133,39,60,164)}
 else{g.fillRect(22,61,212,163)}});
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t});
walls.forEach((m,i)=>{m.emissive.set(0xffffff);m.emissiveMap=masks[i];m.emissiveIntensity=0;
 m.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 cityPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cityPos=(modelMatrix*vec4(position,1.)).xyz;');
 sh.fragmentShader='varying vec3 cityPos;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 vec3 cell=floor(cityPos*vec3(.29,.32,.29));
 float litWindow=fract(sin(dot(cell,vec3(12.9898,78.233,37.719)))*43758.5453);
 totalEmissiveRadiance*=mix(.025,1.,step(.72,litWindow));`)};});

  const candidates=city.buildings.map(b=>{
    const [x,z]=center(b[4]);return {b,x,z,d:Math.hypot(x+1313,z-1704)};
  }).filter(q=>!q.b[6]&&q.b[1]!==0&&q.b[0]>=10&&q.d>75&&q.d<850).sort((a,b)=>a.d-b.d);
  const modernSet=new Set(),sites=[];
  for(const q of candidates){if(sites.every(p=>Math.hypot(p.x-q.x,p.z-q.z)>45)){
    modernSet.add(q.b);sites.push(q);if(sites.length===12)break;
  }}
  const modernMap=texture(canvas(256,256,g=>{
    g.fillStyle='#bfc4c5';g.fillRect(0,0,256,256);
    g.fillStyle='#858e91';g.fillRect(0,232,256,8);
    g.fillStyle='#e1e3e0';g.fillRect(0,225,256,5);
    g.fillStyle='#555f65';g.fillRect(14,19,228,199);
    const q=g.createLinearGradient(0,25,230,215);
    q.addColorStop(0,'#7698ab');q.addColorStop(.48,'#3d5666');q.addColorStop(1,'#293c49');
    g.fillStyle=q;g.fillRect(20,25,216,186);
    g.fillStyle='#a5b1b7';g.fillRect(92,25,4,186);g.fillRect(170,25,4,186);
    g.fillStyle='rgba(202,222,233,.25)';g.fillRect(20,32,216,3);
    g.fillStyle='#d1d4d2';g.fillRect(9,0,5,225);g.fillRect(242,0,5,225);
  }));
  const modernEmit=texture(canvas(256,256,g=>{
    g.fillStyle='#000';g.fillRect(0,0,256,256);
    g.fillStyle='#e8b77d';g.fillRect(21,27,69,182);g.fillRect(98,27,70,182);
  }));
  const modernWall=new THREE.MeshStandardMaterial({map:modernMap,emissiveMap:modernEmit,
    emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.34,metalness:.20,side:THREE.DoubleSide});
  walls.push(modernWall);

window.CITY_LIGHTS=walls;
const roof=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,side:THREE.DoubleSide});
const roofTiles=new THREE.MeshStandardMaterial({map:new THREE.TextureLoader().load('scene/clay_roof_tiles.jpg',t=>{t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping}),vertexColors:true,roughness:.88,side:THREE.DoubleSide});
const groundTex=texture(canvas(256,256,g=>{g.fillStyle='#a5a38d';g.fillRect(0,0,256,256);for(let i=0;i<16000;i++){g.fillStyle=['#6f7957','#899465','#b2a888','#777858'][i%4];g.fillRect(rand()*256,rand()*256,1+rand()*2,2+rand()*3)}}));
const landM=[new THREE.MeshStandardMaterial({map:groundTex,roughness:1,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:0x577d89,roughness:.32,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:0x898471,roughness:1,side:THREE.DoubleSide})];
const labels=[...new Set(city.buildings.map(b=>b[3]).filter(Boolean))],labelId=new Map(labels.map((v,i)=>[v,i]));
const atlas=canvas(2048,2048,g=>{g.fillStyle='#23453e';g.fillRect(0,0,2048,2048);labels.slice(0,512).forEach((n,i)=>{
 const x=i%8*256,y=Math.floor(i/8)*32;g.fillStyle=['#254e43','#315675','#79513b','#403e38'][i%4];g.fillRect(x,y,256,32);g.fillStyle='#f7ead4';g.textAlign='center';g.textBaseline='middle';g.font='bold 19px sans-serif';g.fillText(n,x+128,y+16,244)
})});
const signM=new THREE.MeshStandardMaterial({map:texture(atlas),roughness:.8,side:THREE.DoubleSide});
signM.emissive.set(0xffffff);signM.emissiveMap=signM.map;window.CITY_SIGN_LIGHT=signM;
const colors=[0xc5a276,0xb89469,0xd3b58c,0xb5a38b,0xc29a73,0xcbb79a,0xa99b85,0xc5aa8a],roofs=[0x805b49,0x777b77,0x8d5e4d,0x686e69,0x668078];
const srgb=n=>new THREE.Color(n).convertSRGBToLinear();
function batch(){return {p:[],uv:[],c:[]}}
function tri(b,a,c,d,uv,col){b.p.push(...a,...c,...d);b.uv.push(...uv);for(let i=0;i<3;i++)b.c.push(col.r,col.g,col.b)}
function quad(b,a,c,d,e,u,v,col,uv=[0,0,u,0,u,v,0,v]){tri(b,a,c,d,[...uv.slice(0,4),...uv.slice(4,6)],col);tri(b,a,d,e,[...uv.slice(0,2),...uv.slice(4,8)],col)}
function mesh(b,mat,g){if(!b.p.length)return;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));geo.computeVertexNormals();geo.computeBoundingSphere();if(window.YDVisual)YDVisual.apply(mat,geo);const m=new THREE.Mesh(geo,mat);m.receiveShadow=true;m.castShadow=walls.includes(mat)||mat===roof||mat===roofTiles;g.add(m)}
function flat(b,a,y,col,scale=5){const v=a.map(p=>new THREE.Vector2(...p));for(const t of THREE.ShapeUtils.triangulateShape(v,[])){const p=t.map(i=>[a[i][0],y,a[i][1]]),uv=t.flatMap(i=>[a[i][0]/scale,a[i][1]/scale]);tri(b,...p,uv,col)}}
function build(t){const g=new THREE.Group(),w=[batch(),batch(),batch(),batch()],r=batch(),rt=batch(),s=batch(),l=[batch(),batch(),batch()],white=new THREE.Color(0xffffff);
 for(const entry of t.b){
  const [rawH,k,c,name,a]=entry,style=entry[6]||{},modern=modernSet.has(entry);
  // Replace the mapped tower footprint with the full-height model.
  if(a.length>3&&Math.min(...a.map(p=>p[0]))< -863.2&&Math.max(...a.map(p=>p[0]))> -863.2&&Math.min(...a.map(p=>p[1]))<1606.35&&Math.max(...a.map(p=>p[1]))>1606.35&&Math.max(...a.map(p=>p[0]))-Math.min(...a.map(p=>p[0]))>65)continue;
  const h=style.height||style.floors?rawH:modern?Math.max(rawH*1.12,11):k===0?Math.max(rawH*1.16,5.2):rawH*1.04;
  const color=srgb(style.facade?parseInt(style.facade.slice(1),16):modern?[0xd7dfe3,0xe1dcd0,0xd0d9dc,0xd2d8d6][c%4]:colors[c]),rc=srgb(style.roofColor?parseInt(style.roofColor.slice(1),16):roofs[c%roofs.length]),floors=style.floors||Math.max(1,Math.round(rawH/3.1)),fh=h/floors;
  let face=0,score=Infinity;const winding=a.reduce((v,p,i)=>{const q=a[(i+1)%a.length];return v+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1;
  for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,d=near(x,z)[0];if(d<score){score=d;face=i}}
  for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],len=Math.hypot(q[0]-p[0],q[1]-p[1]);if(len<.1)continue;
   const bays=Math.max(1,Math.round(len/3.2));
   for(let f=0;f<floors;f++){const y=f*fh+.05,Y=(f+1)*fh+.05,kind=modern?3:k===2&&f===0?2:k===0?(Math.abs(Math.floor(a[0][0]*7+a[0][1]*3))%5<3?1:0):1;
    quad(w[kind],[p[0],y,p[1]],[q[0],y,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]],bays,1,color)}
   if(i===face&&name&&len>2.4&&labelId.get(name)<512){const id=labelId.get(name),row=Math.floor(id/8),cx=id%8,dx=q[0]-p[0],dz=q[1]-p[1],nx=dz/len*.06*winding,nz=-dx/len*.06*winding;
    const A=[p[0]+dx*.08+nx,p[1]+dz*.08+nz],B=[q[0]-dx*.08+nx,q[1]-dz*.08+nz],y=Math.min(h-.65,2.55),Y=y+.55,u=cx/8,U=(cx+1)/8,v=1-(row+1)/64,V=1-row/64;
    quad(s,[A[0],y,A[1]],[B[0],y,B[1]],[B[0],Y,B[1]],[A[0],Y,A[1]],1,1,white,winding>0?[U,v,u,v,u,V,U,V]:[u,v,U,v,U,V,u,V])}
  }
  
  if(modern||(k===1&&h>=6)){
    const p=a[face],q=a[(face+1)%a.length],dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz)||1;
    const nx=dz/len*winding,nz=-dx/len*winding,trim=srgb(modern?0x9da5a8:colors[c]);
    for(let f=1;f<=floors;f++){
      const y=f*fh+.05,A=[p[0],y,p[1]],B=[q[0],y,q[1]];
      const C=[q[0]+nx*(modern ? .38 : .22),y,q[1]+nz*(modern ? .38 : .22)],D=[p[0]+nx*.38,y,p[1]+nz*.38];
      quad(r,A,B,C,D,len/3,1,trim);
      quad(r,D,C,[C[0],y-.13,C[2]],[D[0],y-.13,D[2]],len/3,1,trim);
    }
  }

  // Projecting sills, balcony slabs and rails on the street-facing elevations.
  if(!modern&&h>=4.5){
   const p=a[face],q=a[(face+1)%a.length],dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);
   if(len>4){
    const nx=dz/len*winding,nz=-dx/len*winding,bays=Math.max(1,Math.round(len/3.2));
    const at=(u,y,d)=>[p[0]+dx*u+nx*d,y,p[1]+dz*u+nz*d];
    const trim=srgb(0xc5b69e),rail=srgb(0x555c5a),slab=srgb(0xb0a99a);
    for(let f=0;f<Math.min(floors,7);f++)for(let j=0;j<bays;j++){
     if(bays>9&&j%2)continue;
     const u=(j+.24)/bays,U=(j+.76)/bays,y=f*fh+.05+fh*.18;
     quad(r,at(u-.03/bays,y,0),at(U+.03/bays,y,0),at(U+.03/bays,y,.24),at(u-.03/bays,y,.24),1,1,trim);
     quad(r,at(u-.03/bays,y,.24),at(U+.03/bays,y,.24),at(U+.03/bays,y-.10,.24),at(u-.03/bays,y-.10,.24),1,1,trim);
     if(k===1&&f>0&&(j+f)%3===0&&len/bays>2.3){
      const A=(j+.12)/bays,B=(j+.88)/bays,Y=y-.07,D=.82;
      quad(r,at(A,Y,0),at(B,Y,0),at(B,Y,D),at(A,Y,D),1,1,slab);
      quad(r,at(A,Y,D),at(B,Y,D),at(B,Y-.14,D),at(A,Y-.14,D),1,1,slab);
      quad(r,at(A,Y+.82,D),at(B,Y+.82,D),at(B,Y+.87,D),at(A,Y+.87,D),1,1,rail);
      for(let v=0;v<=4;v++){
       const t=A+(B-A)*v/4,e=.025/len;
       quad(r,at(t-e,Y,D),at(t+e,Y,D),at(t+e,Y+.85,D),at(t-e,Y+.85,D),1,1,rail);
      }
      quad(r,at(A,Y+.82,0),at(A,Y+.82,D),at(A,Y+.87,D),at(A,Y+.87,0),1,1,rail);
      quad(r,at(B,Y+.82,0),at(B,Y+.82,D),at(B,Y+.87,D),at(B,Y+.87,0),1,1,rail);
     }
    }
   }
  }

  if(!modern&&a.length===4&&(style.roof==='hipped'||style.roof==='gabled'||(!style.roof&&k===0&&h<6.5))){
   let j=0;for(let i=1;i<4;i++)if(Math.hypot(a[(i+1)%4][0]-a[i][0],a[(i+1)%4][1]-a[i][1])>Math.hypot(a[(j+1)%4][0]-a[j][0],a[(j+1)%4][1]-a[j][1]))j=i;
   const p=[0,1,2,3].map(i=>a[(i+j)%4]),mid=(u,v,f)=>[u[0]*(1-f)+v[0]*f,u[1]*(1-f)+v[1]*f],A=mid(p[0],p[3],.5),B=mid(p[1],p[2],.5),aa=style.roof==='gabled'?A:mid(A,B,.23),bb=style.roof==='gabled'?B:mid(A,B,.77),H=h+(style.roofHeight||Math.min(2.1,Math.hypot(p[0][0]-p[3][0],p[0][1]-p[3][1])*.19));
   const ctr=center(p),P=p.map(v=>[ctr[0]+(v[0]-ctr[0])*1.035,h+.05,ctr[1]+(v[1]-ctr[1])*1.035]),A3=[aa[0],H,aa[1]],B3=[bb[0],H,bb[1]];
   const tw=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])/3,td=Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1])/3,tc=new THREE.Color().setRGB(.78+c*.025,.76+c*.023,.72+c*.022);
   quad(rt,P[0],P[1],B3,A3,tw,td/2,tc);tri(rt,P[1],P[2],B3,[0,0,td,0,td/2,tw/3],tc);quad(rt,P[2],P[3],A3,B3,tw,td/2,tc);tri(rt,P[3],P[0],A3,[0,0,td,0,td/2,tw/3],tc);
  }else{flat(r,a,h+.06,rc);if(h>8)for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length];quad(r,[p[0],h,p[1]],[q[0],h,q[1]],[q[0],h+.42,q[1]],[p[0],h+.42,p[1]],1,1,color)}}
 }
 for(const [k,a] of t.l)flat(l[k],a,.025,white,8);
 w.forEach((b,i)=>mesh(b,walls[i],g));mesh(r,roof,g);mesh(rt,roofTiles,g);mesh(s,signM,g);l.forEach((b,i)=>mesh(b,landM[i],g));return g
}
const all=[...tiles.values()];
function stream(){requestAnimationFrame(stream);const x=C.position.x,z=C.position.z;let todo=[];
 for(const t of all){const d=Math.hypot(t.x-x,t.z-z);if(d<360){if(!t.group)todo.push([d,t]);else if(!t.group.parent)S.add(t.group)}
 else if(t.group&&d>430){if(t.group.parent)S.remove(t.group);if(d>750){t.group.traverse(o=>o.geometry?.dispose());t.group=null}}}
 todo.sort((a,b)=>a[0]-b[0]);for(const [,t] of todo.slice(0,3)){t.group=build(t);S.add(t.group)}
}
requestAnimationFrame(stream);
})();
