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

const scenes=all('.chapter'),arc=all('.arc a'),opening=$('.opening'),cover=$('.coverAB'),steps=all('.steps button'),viz=$('.viz');
const states=[['≈100 000','клиентов B2B и B2C'],['3 критерия','активность, оборот, покупки'],['4 уровня','накопительной программы'],['Повторный заказ','персональные сообщения']];
const clamp=n=>Math.min(1,Math.max(0,n)),line=document.createElement('div');
line.id='readline';document.body.append(line);
let activeStep=-1,pending=false,manualStage=-1,previousY=0;
function selectStage(i){
 if(activeStep===i)return;
 activeStep=i;steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 viz.dataset.step=i;viz.querySelector('b').textContent=states[i][0];viz.querySelector('span').textContent=states[i][1]
}
steps.forEach((b,i)=>b.onclick=()=>{manualStage=i;previousY=scrollY;selectStage(i);schedule()});
const flow=all('#design .canvas img,#research article,#media .growth article,.examples a,.gallery button,.jobs>div,.sbbLead,.international,.event,#contact h2');
function renderStory(){
 pending=false;
 document.body.classList.toggle('running',!stop);
 const w=innerWidth,h=innerHeight;
 line.style.transform='scaleX('+clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-h))+')';
 const o=opening.getBoundingClientRect(),p=stop?0:clamp(-o.top/Math.max(1,o.height-cover.offsetHeight));
 if(o.bottom>-100||stop){
  cover.style.setProperty('--out',p);
  const gap=arc[0].offsetWidth*1.04;
  arc.forEach((a,i)=>{
   let d=(i-5-p*6),x=d*gap,r=x/w,y=(r*r*0.44-r*.07-.012)*w;
   const lift=clamp((p-.64)/.36),focus=i===11?lift:0;
   a.style.transform='translate(-50%,-50%) translate('+x*(1-focus)+'px,'+(y*(1-focus)+lift*(i===11?0:230))+'px) rotate('+((r*.98-.09)*(1-focus))+'rad) scale('+(1+focus*2.7)+')';
   a.style.zIndex=focus?4:'';a.tabIndex=Math.abs(x)>w*.49?-1:0;
  });
 }
 scenes.forEach((s,i)=>{
  const box=s.getBoundingClientRect(),sheet=s.firstElementChild,sh=sheet.offsetHeight;
  const pin=Math.min(0,h-sh);
  sheet.style.setProperty('--pin',pin+'px');
  if(!stop&&(box.bottom<-10||box.top>h+10))return;
  const distance=box.height-sh,progress=stop?0:clamp((pin-box.top)/Math.max(1,distance));
  sheet.style.setProperty('--exit',stop?0:clamp((progress-.71)/.29));
  sheet.style.setProperty('--in',stop?0:clamp(box.top/h));
  if(i===0){const belt=s.querySelector('.products>div');belt.style.transform='translateX('+(-Math.max(0,belt.scrollWidth/2-w*.82)*clamp(progress*1.42))+'px)'}
  if(s.id==='crm'){
   if(Math.abs(scrollY-previousY)>35&&!stop)manualStage=-1;
   selectStage(manualStage!==-1?manualStage:Math.min(3,Math.floor(progress*4.85)));
  }
  if(s.id==='performance')s.style.setProperty('--angle',216*(stop?1:clamp((h*.74-box.top)/(h*.74)))+'deg');
  s.querySelectorAll('.shots img').forEach((img,j)=>{
   const q=j?clamp((progress-.05-(j-1)*.34)*3.1):1;
   img.style.clipPath='inset('+(100-100*q)+'% 0 0)';
   img.style.transform='scale('+(1+.09*(1-q))+')'
  });
 });
 all('.compare').forEach(el=>el.style.setProperty('--fill',stop?1:clamp((h-el.getBoundingClientRect().top)/(h*.44))));
 flow.forEach((el,i)=>{
  const rect=el.getBoundingClientRect(),t=stop?0:clamp((rect.top-h*.57)/(h*.46));
  if(el.matches('.canvas img')){el.style.translate='0 '+(-clamp((h-rect.top)/h)*5)+'%';return}
  el.style.translate=((i%2?1:-1)*t*3)+'vw '+(t*32)+'px';
  el.style.scale=1-.09*t;
  el.style.opacity=1-.65*t;
 });
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(renderStory)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('load',schedule);
pause.addEventListener('click',schedule);reduced.addEventListener('change',schedule);
document.addEventListener('toggle',schedule,true);renderStory();
