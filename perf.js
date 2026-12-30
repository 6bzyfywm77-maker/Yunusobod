// ---- tezlik: uzoqdagini chizmaslik, soya 2 kadrda bir, moslashuvchan aniqlik
(()=>{
sun.shadow.mapSize.set(1024,1024);R.shadowMap.autoUpdate=false;let f=0;
(function sh(){if(++f%2===0)R.shadowMap.needsUpdate=true;requestAnimationFrame(sh)})();
const dir=new THREE.Vector3();
setInterval(()=>{C.getWorldDirection(dir);for(const [q] of fine){const c=q.parent&&q.parent.userData.c;if(c)q.visible=Math.hypot(c[0]-C.position.x,c[1]-C.position.z)<170}},150);
let n=0,t0=performance.now(),pr=Math.min(devicePixelRatio,1.25);
(function res(t){n++;if(t-t0>2000){const fps=n*1000/(t-t0),max=Math.min(devicePixelRatio,cfg.q?1.5:1.1);let p=pr;if(fps<40)p-=.15;else if(fps>55)p+=.1;p=Math.max(.65,Math.min(max,p));if(Math.abs(p-pr)>.01){pr=p;R.setPixelRatio(p);R.setSize(innerWidth,viewH())}n=0;t0=t}requestAnimationFrame(res)})(t0);
})();
