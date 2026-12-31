// ---- tezlik: hududlarni oqim bilan ulash, soya siyrakroq, avtomatik FPS
(()=>{
sun.shadow.mapSize.set(TOUCH?512:1024,TOUCH?512:1024);R.shadowMap.autoUpdate=false;
// qimirlamaydigan obyektlar matritsasi qayta hisoblanmaydi
for(const [g] of chunks){g.updateMatrix();g.matrixAutoUpdate=false;for(const m of g.children){m.updateMatrix();m.matrixAutoUpdate=false}}
window.STREAM=true;window.LOAD=0;
let f=0,n=0,t0=performance.now(),slow=0,fast=0,scale=1;
(function tick(t){requestAnimationFrame(tick);
 if(++f%(window.LOAD?3:2)===0)R.shadowMap.needsUpdate=true;
 n++;if(t-t0<2000)return;const fps=n*1000/(t-t0),gap=t-t0;n=0;t0=t;
 if(gap>4000||document.hidden)return;
 slow=fps<40?slow+1:0;fast=fps>54?fast+1:0;
 // hisob-kitob doim avtomatik kamayadi; aniqlik faqat foydalanuvchi yoqsa
 if(slow>=2){slow=0;if(!window.LOAD)window.LOAD=1;else if(cfg.res)scale=Math.max(.7,scale-.1)}
 if(fast>=3){fast=0;if(scale<1)scale=Math.min(1,scale+.1);else window.LOAD=0}
 if(!cfg.res)scale=1;
 const p=Math.min(devicePixelRatio,cfg.q?1.5:1.1)*scale;
 if(Math.abs(R.getPixelRatio()-p)>.01){R.setPixelRatio(p);R.setSize(innerWidth,viewH())}
})(t0);
})();
