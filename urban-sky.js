// Directional sky and clouds. The environment map still supplies material lighting.
(()=>{
 const T=THREE,old=dome.material;
 const material=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,
  uniforms:{sunDir:{value:new T.Vector3()},day:{value:1},wet:{value:0},warm:{value:0}},
  vertexShader: 'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 
  'varying vec3 ray; uniform vec3 sunDir; uniform float day; uniform float wet; uniform float warm;\n'+
  'float ydHash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}\n'+
  'float ydNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ydHash(i),ydHash(i+vec2(1.,0.)),f.x),mix(ydHash(i+vec2(0.,1.)),ydHash(i+1.),f.x),f.y);}\n'+
  'float ydFbm(vec2 p){float v=0.,a=.54;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*ydNoise(p);p=r*p*2.03+vec2(17.1,8.3);a*=.48;}return v;}\n'+
  'void main(){vec3 d=normalize(ray);float h=max(d.y,0.);float horizon=exp(-h*4.5);'+
  'vec3 sky=mix(vec3(.25,.48,.72),vec3(.76,.84,.88),horizon);'+
  'sky=mix(vec3(.035,.061,.13)+horizon*vec3(.025,.035,.05),sky,day);'+
  'float sd=max(dot(d,sunDir),0.);sky+=day*warm*horizon*vec3(.19,.08,.015);'+
  'sky+=day*vec3(1.,.80,.52)*(pow(sd,160.)*.20+smoothstep(.99955,.99985,sd)*.72);'+
  'vec2 p=d.xz/max(.055,h)*1.28+vec2(6.2,12.4);float n=ydFbm(p);'+
  'float cloud=smoothstep(mix(.49,.40,wet),mix(.68,.60,wet),n)*smoothstep(.045,.16,h);'+
  'float light=clamp(.72+(n-ydFbm(p+sunDir.xz*.15))*2.6,0.,1.);'+
  'vec3 cloudColor=mix(vec3(.61,.67,.72),vec3(.97,.98,.98),light);'+
  'cloudColor=mix(vec3(.11,.14,.20),cloudColor,day);cloudColor*=1.-wet*.24;'+
  'sky=mix(sky,cloudColor,cloud*.88);'+
  'gl_FragColor=vec4(pow(max(sky,vec3(0.)),vec3(2.2)),1.);\n#include <encodings_fragment>\n}'
 });
 dome.material=material;old.dispose();
 dome.onBeforeRender=()=>{
  const e=Math.sin((tod-6)*Math.PI/12);
  material.uniforms.sunDir.value.copy(sun.position).sub(sun.target.position).normalize();
  material.uniforms.day.value=Math.max(0,Math.min(1,e*2.5+.25));
  material.uniforms.wet.value=rain?1:0;
  material.uniforms.warm.value=Math.max(0,1-Math.abs(e)*3);
 };
})();
