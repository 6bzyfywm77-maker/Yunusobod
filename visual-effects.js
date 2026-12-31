// Procedural PBR surfaces and atmosphere. All textures are generated locally.
(() => {
  'use strict';
  const T = THREE, clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => x*x*(3-2*x);
  function hash(x,y,s) {
    let n = Math.imul(x|0,374761393) + Math.imul(y|0,668265263) + Math.imul(s|0,1442695041);
    n = Math.imul(n ^ n>>>13,1274126177);
    return ((n ^ n>>>16)>>>0)/4294967295;
  }
  function noise(x,y,p,s) {
    const ix=Math.floor(x), iy=Math.floor(y), u=smooth(x-ix), v=smooth(y-iy);
    const wrap=n=>((n%p)+p)%p;
    const a=hash(wrap(ix),wrap(iy),s), b=hash(wrap(ix+1),wrap(iy),s);
    const c=hash(wrap(ix),wrap(iy+1),s), d=hash(wrap(ix+1),wrap(iy+1),s);
    return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
  }
  function dataTex(data,w,h) {
    const t=new T.DataTexture(data,w,h,T.RGBAFormat);
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.magFilter=T.LinearFilter; t.minFilter=T.LinearMipMapLinearFilter;
    t.generateMipmaps=true; t.needsUpdate=true;
    return t;
  }
  function surface(seed,kind) {
    const n=256, h=new Float32Array(n*n), rough=new Uint8Array(n*n*4);
    const normal=new Uint8Array(n*n*4), ao=new Uint8Array(n*n*4);
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const u=x/n,v=y/n;
      h[y*n+x]=.40*noise(u*16,v*16,16,seed)+.30*noise(u*48,v*48,48,seed+1)
        +.20*noise(u*96,v*96,96,seed+2)+.10*hash(x,y,seed+3);
    }
    const at=(x,y)=>h[((y+n)%n)*n+(x+n)%n];
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
      const i=(y*n+x)*4, z=at(x,y), dx=(at(x+1,y)-at(x-1,y))*3.2;
      const dy=(at(x,y+1)-at(x,y-1))*3.2, inv=1/Math.hypot(dx,dy,1);
      normal.set([Math.round(127.5-127.5*dx*inv),Math.round(127.5-127.5*dy*inv),Math.round(127.5+127.5*inv),255],i);
      const r=Math.round(255*clamp((kind==='road'?.70:.76)+(z-.5)*.48));
      const cavity=(at(x+1,y)+at(x-1,y)+at(x,y+1)+at(x,y-1))*.25-z;
      const a=Math.round(255*clamp(.97-Math.max(0,cavity)*1.7));
      rough.set([r,r,r,255],i); ao.set([a,a,a,255],i);
    }
    return {normal:dataTex(normal,n,n),rough:dataTex(rough,n,n),ao:dataTex(ao,n,n)};
  }
  const road=surface(17,'road'), stone=surface(81,'stone'), used=new WeakSet();
  function apply(m,g,set,scale) {
    if(!m || !m.isMeshStandardMaterial || !g || !g.getAttribute('uv')) return;
    if(!g.getAttribute('uv2')) g.setAttribute('uv2',g.getAttribute('uv'));
    if(used.has(m)) return;
    used.add(m);
    m.normalMap=set.normal; m.normalScale.set(scale,scale);
    if(!m.roughnessMap) m.roughnessMap=set.rough;
    m.aoMap=set.ao; m.aoMapIntensity=.65;
    m.bumpMap=null; m.needsUpdate=true;
  }
  window.YDVisual={apply:(m,g)=>apply(m,g,stone,.18)};
  S.traverse(o=>{
    if(o.isMesh && roadM.includes(o.material)) apply(o.material,o.geometry,road,.26);
  });
  if(ground.geometry.getAttribute('uv')) {
    const old=ground.material;
    ground.material=new T.MeshStandardMaterial({
      color:old.color,map:old.map,depthWrite:old.depthWrite,
      roughness:1,metalness:0,envMapIntensity:.12
    });
    ground.material.onBeforeCompile=old.onBeforeCompile;
    ground.geometry.setAttribute('uv2',ground.geometry.getAttribute('uv'));
    const normal=stone.normal.clone(), ao=stone.ao.clone();
    normal.repeat.set(2500,2500);ao.repeat.set(2500,2500);
    ground.material.normalMap=normal;ground.material.normalScale.set(.12,.12);
    ground.material.aoMap=ao;ground.material.aoMapIntensity=.5;ground.material.needsUpdate=true;
  }
  // Make a UV-matched procedural HDR environment and a display sky.
  function skyRGB(x,y,z,hour,wet) {
    const sunH=(hour-6)*Math.PI/12;
    const sx=Math.cos(sunH)*.938, sy=Math.sin(sunH)*.938, sz=.346;
    const daylight=clamp(Math.sin(sunH)*3+.12);
    const horizon=Math.exp(-Math.abs(y)*5);
    const warm=clamp(1-Math.abs(Math.sin(sunH))*2.4)*daylight;
    let r=(.045+.25*horizon+.05*(1-y))*daylight+.008*(1-daylight);
    let g=(.16+.34*horizon+.05*(1-y))*daylight+.014*(1-daylight);
    let b=(.36+.37*horizon)*daylight+.035*(1-daylight);
    r+=warm*horizon*.65; g+=warm*horizon*.16;
    if(y<0) {
      const q=clamp(-y*5);
      r=r*(1-q)+(.095*daylight+.008)*q;
      g=g*(1-q)+(.087*daylight+.009)*q;
      b=b*(1-q)+(.07*daylight+.012)*q;
    } else {
      const den=Math.max(.16,y), u=x/den*2.2+20, v=z/den*2.2+20;
      let cloud=0,amp=.52,f=1;
      for(let k=0;k<4;k++){cloud+=amp*noise(u*f,v*f,128,31+k);amp*=.5;f*=2;}
      const c=clamp((cloud-(wet?.42:.56))*4)*clamp(y*10)*daylight*.63;
      const light=.48+.22*horizon;
      r=r*(1-c)+light*c; g=g*(1-c)+(light+.03)*c; b=b*(1-c)+(light+.07)*c;
    }
    const dot=x*sx+y*sy+z*sz;
    if(sy>0) {
      const glow=Math.pow(Math.max(0,dot),180)*.7+clamp((dot-.9995)*4000)*16;
      r+=glow;g+=glow*.79;b+=glow*.52;
    }
    return [r,g,b];
  }
  const byte = v => Math.round(255*Math.pow(clamp(v/(1+v)),1/2.2));
  function makeSky(hour,wet,display) {
    const w=256,h=128, half=new Uint16Array(w*h*4), rgba=new Uint8Array(w*h*4);
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const lat=((j+.5)/h-.5)*Math.PI, a=((i+.5)/w-.5)*Math.PI*2;
      const cy=Math.cos(lat), x=Math.cos(a)*cy,y=Math.sin(lat),z=Math.sin(a)*cy;
      const rgb=skyRGB(x,y,z,hour,wet), k=(j*w+i)*4;
      for(let c=0;c<3;c++) half[k+c]=T.DataUtils.toHalfFloat(rgb[c]);
      half[k+3]=T.DataUtils.toHalfFloat(1);
      if(display) {
        // SphereGeometry's UV longitude runs opposite to equirectangular longitude.
        const si=(w-1-i), l=(j*w+si)*4;
        rgba[l]=byte(rgb[0]*2.2);rgba[l+1]=byte(rgb[1]*2.2);rgba[l+2]=byte(rgb[2]*2.2);rgba[l+3]=255;
      }
    }
    const hdr=new T.DataTexture(half,w,h,T.RGBAFormat,T.HalfFloatType);
    hdr.mapping=T.EquirectangularReflectionMapping;hdr.magFilter=hdr.minFilter=T.LinearFilter;hdr.needsUpdate=true;
    const sky=display?dataTex(rgba,w,h):null;
    if(sky){sky.encoding=T.sRGBEncoding;sky.wrapT=T.ClampToEdgeWrapping;}
    return {hdr,sky};
  }
  let envTarget=null, envKey='', skyMap=null, pm=null, nextUpdate=0;
  try { pm=new T.PMREMGenerator(R); } catch(e) { console.warn('HDR environment unavailable',e); }
  function updateSky(hour,wet,now) {
    const key=Math.floor(hour/2)+':'+Number(wet);
    if(key===envKey || now<nextUpdate) return;
    const maps=makeSky(hour,wet,!dome.material.isShaderMaterial);
    if(maps.sky && !dome.material.isShaderMaterial){
      const previous=skyMap;skyMap=maps.sky;dome.material.map=skyMap;dome.material.needsUpdate=true;
      if(previous)previous.dispose();
    }
    if(pm) {
      try {
        const next=pm.fromEquirectangular(maps.hdr);
        S.environment=next.texture;
        if(envTarget) envTarget.dispose();
        envTarget=next;
      } catch(e) { console.warn('HDR environment update failed',e); }
    }
    maps.hdr.dispose(); envKey=key; nextUpdate=now+15000;
  }
  // Sparse, softly lit airborne dust. Points stay in world space as the camera moves.
  const count=320, pos=new Float32Array(count*3), phase=new Float32Array(count);
  const dustG=new T.BufferGeometry();
  dustG.setAttribute('position',new T.BufferAttribute(pos,3));
  for(let i=0;i<count;i++) phase[i]=hash(i,19,9);
  const dustM=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{strength:{value:0},clock:{value:0}},
    vertexShader:`attribute float seed; uniform float clock; varying float alpha;
      void main(){vec3 p=position;p.x+=sin(clock*.38+seed*30.)*.45;p.y+=sin(clock*.5+seed*40.)*.20;
      vec4 mv=modelViewMatrix*vec4(p,1.);float d=-mv.z;
      alpha=smoothstep(1.5,4.,d)*(1.-smoothstep(18.,42.,d));
      gl_PointSize=clamp(24./max(d,1.),1.,5.);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float strength;varying float alpha;
      void main(){float a=1.-smoothstep(.05,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(1.,.84,.60,a*alpha*strength);}`
  });
  dustG.setAttribute('seed',new T.BufferAttribute(phase,1));
  const dust=new T.Points(dustG,dustM);dust.frustumCulled=false;S.add(dust);
  let cellX=Infinity,cellZ=Infinity;
  function particles(x,z) {
    const cx=Math.floor(x/20)*20,cz=Math.floor(z/20)*20;
    if(cx===cellX&&cz===cellZ)return;
    cellX=cx;cellZ=cz;
    for(let i=0;i<count;i++){
      pos[i*3]=cx+(hash(i,cx,3)-.5)*85;
      pos[i*3+1]=.4+hash(i,cz,4)*13;
      pos[i*3+2]=cz+(hash(i,cz,5)-.5)*85;
    }
    dustG.attributes.position.needsUpdate=true;
  }
  // A few faint daylight shafts, using soft radial falloff and animated density.
  const shaftG=new T.PlaneGeometry(1,1);
  const shaftM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{strength:{value:0},clock:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float strength;uniform float clock;
      void main(){float x=abs(v.x-.5);float edge=1.-smoothstep(.08,.5,x);
      float ends=smoothstep(0.,.22,v.y)*(1.-smoothstep(.68,1.,v.y));
      float n=.72+.18*sin(v.x*43.+v.y*7.+clock*.13)+.1*sin(v.x*91.-v.y*9.);
      gl_FragColor=vec4(1.,.85,.64,edge*ends*n*strength);}`});
  const shafts=[];
  for(let i=0;i<5;i++){const o=new T.Mesh(shaftG,shaftM);o.frustumCulled=false;S.add(o);shafts.push(o);}
  sun.shadow.normalBias=.035;
  sun.shadow.bias=-.00025;
  sun.shadow.camera.updateProjectionMatrix();
  const gradeBase=R.domElement.style.filter;
  window.YDVisual.tick=(hour,wet,x,z,now,enabled=true)=>{
    updateSky(hour,wet,now);
    const day=clamp(Math.sin((hour-6)*Math.PI/12)*2+.12);
    particles(x,z);dust.visible=enabled;dustM.uniforms.clock.value=now*.001;
    dustM.uniforms.strength.value=day*(wet?.025:.065);
    shaftM.uniforms.clock.value=now*.001;shaftM.uniforms.strength.value=enabled&&!wet?day*.018:0;
    shafts.forEach((o,i)=>{
      o.visible=enabled&&!wet&&day>.1;
      const bx=Math.floor(x/30)*30+(i%2?1:-1)*(8+i*2);
      const bz=Math.floor(z/30)*30-22-i*9;
      o.position.set(bx,6,bz);o.rotation.set(0,0,-.38);
      o.scale.set(1.3+i*.3,15,1);
    });
    if(enabled && cfg.cg) R.domElement.style.filter=(gradeBase?gradeBase+' ':'')+'contrast(1.035) saturate(1.045)';
  };
})();
