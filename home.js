// Bosh sahifa va rejimlar.
document.getElementById('home-settings').addEventListener('click',()=>document.getElementById('gear').click());
document.getElementById('home-online').addEventListener('click',()=>{
  document.getElementById('go').click();
  if(window.startOnline)window.startOnline();
});
const homeReturn=document.createElement('button');
homeReturn.type='button';homeReturn.id='yd-home-return';homeReturn.className='act';homeReturn.textContent='Bosh sahifaga qaytish';
document.querySelector('#set > div').append(homeReturn);
homeReturn.onclick=()=>location.reload();

for(const b of document.querySelectorAll('[data-home]'))b.onclick=()=>document.getElementById(b.dataset.home)?.click();
