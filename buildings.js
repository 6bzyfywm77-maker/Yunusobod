// ---- 3D fasad: derazalar, konditsionerlar, do'konlar, tom suv idishlari
function buildings3D(extra,types){
const mrg=L=>{const P=[],N=[],U=[];for(let g of L){g=g.index?g.toNonIndexed():g;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return o};
const std=o=>new THREE.MeshStandardMaterial(o);
const names=['MARKET','CHOYXONA','DORIXONA','NON','KITOBLAR','KAFE'],sc=document.createElement('canvas');sc.width=512;sc.height=384;
{const g=sc.getContext('2d');names.forEach((t,i)=>{g.fillStyle=['#1f5c3a','#6b2b1e','#14508a','#8a5a12','#2d2d33','#4a2a50'][i];g.fillRect(0,i*64,512,64);g.fillStyle='#fff4dc';g.font='bold 42px sans-serif';g.textAlign='center';g.fillText(t,256,i*64+47)})}
const st=new THREE.CanvasTexture(sc);st.encoding=THREE.sRGBEncoding;
const M={b0:std({color:0x7a3f2a,roughness:.7}),b1:std({color:0xe6e3da,roughness:.7}),b2:std({color:0x3f7a5c,roughness:.7}),glass:std({color:0x26333f,roughness:.06,metalness:.9,envMapIntensity:1.6}),frame:std({color:0xd9d4c8,roughness:.6}),
 ac:std({color:0xc9cbc8,roughness:.5,metalness:.3}),dark:std({color:0x1b1c1e,roughness:.8}),
 shop:std({color:0x1c2226,roughness:.08,metalness:.6,emissive:0xffb866,emissiveIntensity:.06}),
 sign:std({map:st,emissiveMap:st,emissive:0xffffff,emissiveIntensity:.3}),
 awn:std({color:0x7a2e24,roughness:.9,side:THREE.DoubleSide}),tank:std({color:0x8b9298,roughness:.4,metalness:.7})};
let seed=11;const r=()=>(seed=seed*16807%2147483647)/2147483647;
types.forEach((ty,n)=>{const {width:w,height:h,depth:d}=ty.geo.parameters,[fl,co]=[[2,3],[4,5],[5,5],[9,6],[12,8]][n],FH=h/fl,L={};for(const k in M)L[k]=[];
 for(let side=0;side<4;side++){const W=side%2?d:w,D=side%2?w:d,cw=W/co,rot=side*Math.PI/2;
  const add=(k,g,x,y,o)=>L[k].push(g.translate(x,y,D/2+o).rotateY(rot));
  const P=(k,a,b,x,y,o)=>add(k,new THREE.PlaneGeometry(a,b),x,y,o),B=(k,a,b,c,x,y,o)=>add(k,new THREE.BoxGeometry(a,b,c),x,y,o);
  for(let f=0;f<fl;f++)for(let c=0;c<co;c++){const x=-W/2+(c+.5)*cw,top=h/2-f*FH,ground=f===fl-1,door=ground&&c===co>>1;
   if(ground&&n){if(door)continue;const y=-h/2+FH*.36;
    P('frame',cw*.9,FH*.7,x,y,.04);P('shop',cw*.82,FH*.62,x,y,.06);B('dark',.07,FH*.62,.08,x,y,.1);
    {const i=(c+side+n)%6,s=new THREE.PlaneGeometry(cw*.86,FH*.17),uv=s.attributes.uv;for(let q=0;q<uv.count;q++)uv.setY(q,1-(i+1-uv.getY(q))/6);add('sign',s,x,-h/2+FH*.84,.42);B('dark',cw*.9,FH*.2,.3,x,-h/2+FH*.84,.24);
     add('awn',new THREE.PlaneGeometry(cw*.88,1.1).rotateX(-1.15),x,-h/2+FH*.68,.55)}
    continue}
   if(door)continue;
   if(n&&side%2===0&&c%2===1){const bw=cw*.9,y0=top-FH,k='b'+(r()*3|0);B(k,bw,FH*.4,.7,x,y0+FH*.22,.3);P('glass',bw-.1,FH*.5,x,y0+FH*.67,.62);B('b1',bw,.1,.8,x,top-.06,.35);
    for(let q=0;q<5;q++)B(q%4?'frame':k,.07,FH*.52,.07,x-bw/2+q*bw/4,y0+FH*.67,.64);for(const e of[-1,1])B(k,.08,FH*.9,.66,x+e*bw/2,y0+FH*.48,.3);continue}
   const wh=(f?64:52)/96*FH,ww=cw*.52,y=top-20/96*FH-wh/2;
   P('frame',ww+.16,wh+.16,x,y,.03);P('glass',ww,wh,x,y,.05);
   B('frame',.06,wh,.05,x,y,.07);B('frame',ww,.06,.05,x,y+wh*.12,.07);B('frame',ww+.3,.09,.24,x,y-wh/2-.08,.1);
   if(n&&r()<.28){const ax=x+ww*.2,ay=y-wh/2-.42;B('ac',.82,.52,.32,ax,ay,.22);add('dark',new THREE.CircleGeometry(.19,10),ax-.12,ay,.385)}
   // Subtle projecting sills and occasional Uzbek apartment balconies.
   if(n&&f<fl-1&&r()<.34){const by=y-wh/2-.18,bw=ww*1.22;B('b1',bw,.12,.42,x,by,.24);B('dark',bw,.055,.055,x,by+.48,.46);B('frame',.055,.52,.055,x-bw/2,by+.24,.46);B('frame',.055,.52,.055,x+bw/2,by+.24,.46);for(let rail=1;rail<5;rail++)B('frame',.025,.43,.025,x-bw/2+bw*rail/5,by+.22,.46)}
  }}
 if(n)for(const [tx,tz] of [[-w*.3,d*.22],[w*.28,-d*.2]]){L.tank.push(new THREE.CylinderGeometry(1,1,1.9,14).translate(tx,h/2+2.1,tz),new THREE.ConeGeometry(1.05,.5,14).translate(tx,h/2+3.3,tz));for(const i of[-.7,.7])L.dark.push(new THREE.BoxGeometry(.12,1.2,1.4).translate(tx+i,h/2+.6,tz))}
 const parts=extra.get(ty.geo);for(const k in M)if(L[k].length)parts.push([mrg(L[k]),M[k]])});
}
