const $=s=>document.querySelector(s),menu=$('#menu'),burger=$('.burger'),dialog=$('dialog');
function toggle(open){
 menu.classList.toggle('show',open);
 burger.setAttribute('aria-expanded',String(open));
 burger.textContent=open?'Закрыть':'Меню';
}
document.addEventListener('click',e=>toggle(burger.contains(e.target)&&!menu.classList.contains('show')));
let project,frame;
function show(i){
 frame=(i+3)%3;
 const picture=dialog.querySelector('img');
 picture.src=project+(frame?'-'+(frame-1):'')+'.png';
 picture.alt=$('#caption').textContent+' — кадр '+(frame+1);
 $('#pos').textContent=(frame+1)+' / 3';
}
document.querySelectorAll('.still').forEach(button=>button.onclick=()=>{
 project=button.dataset.id;
 $('#caption').textContent=button.textContent.trim();
 show(project==='2'?2:0);
 dialog.showModal();
});
$('#prev').onclick=()=>show(frame-1);
$('#next').onclick=()=>show(frame+1);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')toggle(false);
 if(dialog.open&&['ArrowLeft','ArrowRight'].includes(e.key))show(frame+(e.key==='ArrowRight'?1:-1));
});
const all=s=>[...document.querySelectorAll(s)],pause=$('#motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stop=reduced.matches;
const change=new IntersectionObserver(items=>items.forEach(({target:t,isIntersecting:on})=>{
 if(on){t.classList.add('entered');change.unobserve(t)}
}),{threshold:.12});
all('.sbbStage,.compare,.kicker,.design a,.examples a,.jobs>div').forEach(t=>change.observe(t));
async function start(v){
 if(v.dataset.busy)return;
 if(!v.getAttribute('src')){
  v.dataset.busy='1';
  if(v===film){
   loadingFilm=loadBeauty();await loadingFilm;
  }else if(v.dataset.video==='event.mp4'){
   try{
    const data=await Promise.all([0,1,2].map(async n=>{let r=await fetch('event'+n+'.bin');if(!r.ok)throw Error();return r.arrayBuffer()}));
    v.src=URL.createObjectURL(new Blob(data,{type:'video/mp4'}));
   }catch{v.src='https://www.enterestet.com/upload/video/ee2026_short_2.mp4'}
  }else v.src=v.dataset.video;
  delete v.dataset.busy;
 }
 if(!stop&&v.dataset.on==='1'&&!document.hidden&&!v.dataset.manual)v.play().catch(()=>{});
}
function sync(t){
 let active=!stop&&t.dataset.on==='1'&&!document.hidden;
 if(t.tagName==='IMG'){
  let src=active?t.dataset.anim:t.dataset.still;
  if(t.getAttribute('src')!==src)t.src=src;
 }else if(active)start(t);else t.pause();
}
const film=$('.sbb video'),sound=$('.sbbPlay');
let loadingFilm;
async function loadBeauty(fallback=false){
 try{
  if(!fallback&&'serviceWorker' in navigator){
   try{
    await navigator.serviceWorker.register('./film-worker.js');
    await Promise.race([navigator.serviceWorker.ready,new Promise(resolve=>setTimeout(resolve,3000))]);
    if(navigator.serviceWorker.controller){
     film.onerror=()=>{film.onerror=null;loadBeauty(true)};
     film.src='beauty.mp4';return;
    }
   }catch{}
  }
  const bytes=await Promise.all(Array.from({length:8},async(_,i)=>{
   const r=await fetch('beauty'+i+'.bin');if(!r.ok)throw Error();return r.arrayBuffer();
  }));
  film.src=URL.createObjectURL(new Blob(bytes,{type:'video/mp4'}));
  if(fallback&&!stop&&film.dataset.on==='1'&&!film.dataset.manual)film.play().catch(()=>{});
 }catch{sound.textContent='Повторить загрузку'}
}
sound.onclick=async()=>{

 if(!film.getAttribute('src')){
  sound.textContent='Загрузка…';
  await (loadingFilm&&film.dataset.busy?loadingFilm:start(film));
  if(!film.getAttribute('src'))return;
 }
 film.muted=!film.muted&&!film.paused;
 if(!film.muted&&film.currentTime>0&&!film.dataset.heard)film.currentTime=0;
 if(!film.muted)film.dataset.heard='1';
 film.play().catch(()=>{sound.textContent='▶ Продолжить со звуком'});
};
function soundLabel(){sound.textContent=film.paused||film.muted?'▶ Смотреть со звуком · 01:35':'Выключить звук'}
for(const event of ['play','pause','volumechange'])film.addEventListener(event,soundLabel);
let moving=all('.loop,video');
let view=new IntersectionObserver(items=>items.forEach(({target:t,isIntersecting:on})=>{
 t.dataset.on=on?'1':'0';sync(t);
}),{threshold:.1});
moving.forEach(t=>{if(t.tagName==='VIDEO'){
 t.autoplay=false;t.muted=true;
 t.addEventListener('pause',()=>{if(!stop&&t.dataset.on==='1'&&!document.hidden&&t.controls)t.dataset.manual='1'});
 t.addEventListener('play',()=>delete t.dataset.manual);
 if(t.controls&&reduced.matches&&t.dataset.video==='martinex.mp4')t.src=t.dataset.video;
 if(t.controls&&t!==film)t.addEventListener('pointerdown',()=>{if(!t.getAttribute('src'))start(t)});
}view.observe(t)});
function motion(){
 document.body.classList.toggle('stopped',stop);
 pause.textContent=stop?'▶':'Ⅱ';
 pause.title=stop?'Включить движение':'Остановить движение';
 pause.setAttribute('aria-label',pause.title);
 moving.forEach(sync);
}
motion();pause.onclick=()=>{stop=!stop;motion()};
document.addEventListener('visibilitychange',motion);
reduced.addEventListener('change',e=>{stop=e.matches;motion()});
all('.thumb img').forEach((img,i)=>{const backup=()=>{img.onerror=null;img.remove();};if(img.complete&&!img.naturalWidth)backup();else img.onerror=backup});
