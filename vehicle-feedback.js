// Per-vehicle lamps, tire marks and tire sound. Geometry and audio are shared.
(() => {
  const T=THREE, prepared=new WeakMap();
  function prepare(body) {
    if(prepared.has(body))return;
    const lamps=[],tail=new Set(body.ydTail||[]),head=new Set(body.ydHead||[]);
    body.traverse(o=>{
      if(!o.isMesh||Array.isArray(o.material))return;
      const role=o.userData.ydLamp||(o.name==='stop'||tail.has(o.material)?'brake':head.has(o.material)?'head':'');
      if(role){o.userData.ydLamp=role;lamps.push([o.material,role]);}
    });
    // Reverse lenses follow the rear surface of the supplied body.
    body.updateWorldMatrix(true,true);
    const ray=new T.Raycaster(), lens=new T.MeshStandardMaterial({
      color:0x493d3e,emissive:0xe1efff,emissiveIntensity:0,roughness:.22,metalness:.15,side:T.DoubleSide
    });
    for(const x of [-.65,.65]){
      const origin=body.localToWorld(new T.Vector3(x,.88,-5));
      const dir=new T.Vector3(0,0,1).transformDirection(body.matrixWorld);
      ray.set(origin,dir);
      const hit=ray.intersectObject(body,true)[0];if(!hit)continue;
      const p=body.worldToLocal(hit.point.clone());
      const o=new T.Mesh(new T.PlaneGeometry(.085,.032),lens);
      o.position.set(p.x,p.y,p.z-.018);o.rotation.y=Math.PI;o.userData.ydLamp='reverse';
      body.add(o);lamps.push([lens,'reverse']);
    }
    prepared.set(body,lamps);
  }
  function lights(body,state={}) {
    if(!body)return;
    if(!prepared.has(body))prepare(body);
    for(const [m,role] of prepared.get(body)){
      if(role==='brake')m.emissiveIntensity=state.brake?4:state.lights?1.25:.15;
      if(role==='head')m.emissiveIntensity=state.lights?2.4:0;
      if(role==='reverse')m.emissiveIntensity=state.reverse?3.5:0;
    }
  }
  function cloneBody(body){
    prepare(body);
    const b=body.clone(true),mats=new Map(),lamps=[];
    b.traverse(o=>{if(!o.isMesh||!o.userData.ydLamp)return;
      const old=o.material;if(!mats.has(old))mats.set(old,old.clone());
      o.material=mats.get(old);lamps.push([o.material,o.userData.ydLamp]);
    });
    prepared.set(b,lamps);return b;
  }
  let sound=null;
  function audio(ctx) {
    if(sound)return;
    const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    src.buffer=buf;src.loop=true;filter.type='bandpass';filter.Q.value=2.4;filter.frequency.value=1100;
    gain.gain.value=0;src.connect(filter).connect(gain).connect(ctx.destination);src.start();
    sound={ctx,filter,gain};
  }
  const size=900,positions=new Float32Array(size*18),uv=new Float32Array(size*12),fade=new Float32Array(size*6);
  const ages=new Float64Array(size);let cursor=0,previous=null,lastFade=0;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setAttribute('markFade',new T.BufferAttribute(fade,1));
  geo.setDrawRange(0,0);
  const canvas=document.createElement('canvas');canvas.width=64;canvas.height=128;
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(64,128);
  for(let y=0;y<128;y++)for(let x=0;x<64;x++){
    const k=(y*64+x)*4,edge=Math.max(0,1-Math.pow(Math.abs(x-31.5)/31.5,4));
    const tread=.48+.22*Math.sin(x*2.7)+.16*Math.sin(x*.81+y*.38)+.14*Math.random();
    im.data.set([27,25,23,255*edge*tread],k);
  }
  ctx.putImageData(im,0,0);const tex=new T.CanvasTexture(canvas);
  tex.wrapT=T.RepeatWrapping;tex.encoding=T.sRGBEncoding;
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute float markFade; varying float vMarkFade;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMarkFade=markFade;');
    s.fragmentShader='varying float vMarkFade;\n'+s.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\n diffuseColor.a *= vMarkFade;');
  };
  const marks=new T.Mesh(geo,mat);marks.frustumCulled=false;marks.renderOrder=2;S.add(marks);
  function wheel(x,z,a,side,along) {
    return [x+Math.cos(a)*side+Math.sin(a)*along,z-Math.sin(a)*side+Math.cos(a)*along];
  }
  function segment(A,B,angle,width,strength,now) {
    const j=cursor%size,px=Math.cos(angle)*width/2,pz=-Math.sin(angle)*width/2;
    const p=[[A[0]-px,A[1]-pz],[A[0]+px,A[1]+pz],[B[0]+px,B[1]+pz],[B[0]-px,B[1]-pz]];
    const order=[0,1,2,0,2,3],U=[[0,0],[1,0],[1,1],[0,1]];
    for(let k=0;k<6;k++){const n=j*18+k*3,q=p[order[k]];
      positions.set([q[0],.105,q[1]],n);uv.set(U[order[k]],j*12+k*2);fade[j*6+k]=strength;
    }
    ages[j]=now;cursor++;geo.setDrawRange(0,Math.min(cursor,size)*6);
  }
  function update(d,s) {
    const speed=Math.abs(s.speed),slip=Math.abs(s.slip||0);
    const hard=Math.max(0,Math.min(1,(-s.decel-3.1)/5));
    const skid=s.active&&speed>3?Math.max(hard,s.hand?.85:0,Math.min(1,slip*.22)):0;
    const now=performance.now()*.001;
    if(sound){
      const t=sound.ctx.currentTime,level=s.active&&s.sound?skid*Math.min(1,speed/12)*.11:0;
      sound.gain.gain.setTargetAtTime(level,t,.08);
      sound.filter.frequency.setTargetAtTime(650+Math.min(speed,35)*28,t,.1);
    }
    if(now-lastFade>1){lastFade=now;
      for(let j=0;j<Math.min(cursor,size);j++){
        const age=now-ages[j],f=Math.max(0,Math.min(1,(45-age)/12));
        if(f<1){for(let k=0;k<6;k++)fade[j*6+k]*=f;geo.attributes.markFade.needsUpdate=true;}
      }
    }
    if(!s.active||skid<.10){previous=null;return}
    if(previous){
      const dist=Math.hypot(s.x-previous.x,s.z-previous.z);
      if(dist<.23)return;
      if(dist<2.5)for(const side of [-s.track/2,s.track/2]){
        const A=wheel(previous.x,previous.z,previous.a,side,-s.rear);
        const B=wheel(s.x,s.z,s.a,side,-s.rear);
        segment(A,B,s.a,.20,skid*(s.wet?.62:1),now);
      }
    }
    previous={x:s.x,z:s.z,a:s.a};
    geo.attributes.position.needsUpdate=true;geo.attributes.uv.needsUpdate=true;geo.attributes.markFade.needsUpdate=true;
  }
  window.YDFeedback={prepare,lights,cloneBody,audio,update};
  prepare(me.userData.body);
})();
