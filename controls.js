// Telefon uchun qo‘shimcha boshqaruv.
(()=>{
const group=document.createElement('div');group.className='yd-touch-actions';group.setAttribute('aria-label','Qo‘shimcha boshqaruv');document.body.append(group);
const hold=(label,code)=>{const b=document.createElement('button');b.type='button';b.textContent=label;group.append(b);const release=()=>{keys[code]=false;b.classList.remove('active')};
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[code]=true;b.classList.add('active')};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=release;addEventListener('blur',release);
 b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();keys[code]=true;b.classList.add('active')}};
 b.onkeyup=release;
};
const tap=(label,code)=>{const b=document.createElement('button');b.type='button';b.textContent=label;group.append(b);
 b.onclick=()=>{if(!on)return;dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}));b.blur()};
};
hold('Nitro','ShiftLeft');hold('Tormoz','Space');tap('Eshik / fara','KeyE');tap('Piyoda','KeyF');
})();
