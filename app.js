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

const passTitle=$('.passTitle');
const nav=$('.navigator'),indexLink=$('.indexLink'),back=$('.upCase'),forward=$('.downCase');
const deck=scenes.map((node,i)=>{
 const sheet=node.firstElementChild,frame=document.createElement('div');
 frame.className='frame';node.append(frame);frame.append(sheet);
 return {node,sheet,frame,tile:arc[i],name:arc[i].getAttribute('aria-label'),shots:[...sheet.querySelectorAll('.shots img')],charts:[...sheet.querySelectorAll('.compare')]};
});
const ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
let width,height,room,flight,selected=-1,layoutPending=false,lastStop;
const number=n=>String(n).padStart(2,'0');
function measure(){
 layoutPending=false;
 document.body.classList.toggle('running',!stop);
 if(stop){
  $('header').style.opacity='';deck.forEach(({node,sheet,frame,tile,shots})=>{
   node.style.height='';frame.style.cssText='';sheet.style.transform='';frame.inert=false;
   shots.forEach(img=>img.style.cssText='');tile.style.cssText='';
  });
  cover.style.cssText='';nav.hidden=true;line.hidden=true;$('.products>div').style.transform='';return;
 }
 width=document.documentElement.clientWidth;height=innerHeight;room=deck[0].frame.clientHeight;
 flight=Math.max(340,Math.min(800,height*.88));line.hidden=false;
 const lengths=deck.map(d=>Math.max(0,d.sheet.offsetHeight-room));
 deck.forEach((d,i)=>{
  d.extra=lengths[i];
  const hold=({cases:.76,crm:1.55,clinic:1.62,awards:1.12,film:.35,event:.36,performance:.58,shop:.45,media:.42})[d.node.id]||.28;
  d.travel=Math.round(d.extra+height*hold);
  d.node.style.height=(d.travel+(i===deck.length-1?height:flight))+'px';
 });
 deck.forEach(d=>d.start=d.node.offsetTop);
}
function positionCard(tile,x,y,w,h,angle,alpha,index,link){
 tile.style.cssText='width:'+w+'px;height:'+h+'px;transform:translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0) rotate('+angle+'rad);opacity:'+alpha+';z-index:'+index+';pointer-events:'+(link?'auto':'none');
 tile.tabIndex=link?0:-1;
}
const cinema=$('.clinicScreen'),covers=all('.clinicScreen img'),clips=all('.clinicStrip button'),player=$('#clinicPlayer');
let guest=0,chosen=null,chosenAt=0;
function projectGuest(t){
 const phase=Math.min(2,Math.floor(t*3));
 if(chosen!==null && phase!==chosenAt)chosen=null;
 const position=chosen===null?t: (chosen+.5)/3;
 const amount=[1,ease((position-.25)*6),ease((position-.583333)*6)];
 for(let k=1;k<3;k++)covers[k].style.clipPath='inset(0 '+(100-amount[k]*100)+'% 0 0)';
 const next=chosen??phase;
 if(guest===next)return;
 guest=next;
 clips.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===guest)));
 $('.clinicLegend b').textContent=clips[guest].textContent;
 $('.clinicLegend span').textContent='0'+(guest+1)+' / 03';
 cinema.setAttribute('aria-label','Смотреть видео — '+clips[guest].textContent);
}
let clinicTime=0;
clips.forEach((clip,i)=>clip.onclick=()=>{
 chosenAt=Math.min(2,Math.floor(clinicTime*3));chosen=i;
 projectGuest(clinicTime);
});
cinema.onclick=()=>{
 const id=clips[guest].dataset.clip;
 const f=document.createElement('iframe');
 f.title=$('#guestName').textContent=clips[guest].textContent+' · Реформа';
 f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
 f.allowFullscreen=true;
 f.referrerPolicy='strict-origin-when-cross-origin';
 f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0';
 $('.guestFilm').replaceChildren(f);
 player.querySelector('a').href='https://youtu.be/'+id;
 player.showModal();
};
player.querySelector('button').onclick=()=>player.close();
player.onclick=e=>{if(e.target===player)player.close()};
player.onclose=()=>$('.guestFilm').replaceChildren();
function renderStory(){
 pending=false;
 if(lastStop!==stop||layoutPending){lastStop=stop;measure()}
 if(stop)return;
 const y=Math.max(0,scrollY),w=width,h=height,n=deck.length,first=deck[0].start;
 line.style.transform='scaleX('+clamp(y/Math.max(1,document.documentElement.scrollHeight-h))+')';
 let k=0;
 while(k<n-1&&y>=deck[k+1].start)k++;
 const d=deck[k],intro=y<first;
 const t=intro?clamp(y/first):clamp((y-d.start-d.travel)/flight);
 const hero=intro?ease(t/.64):1;
 const swap=intro?ease((t-.18)/.56):ease((t-.18)/.64);
 const focus=intro?mix(5,0,swap):Math.min(n-1,k+swap);
 const i=intro?0:Math.min(n-1,k+Number(t>=.5));
 const active=deck[i],progress=clamp((y-active.start)/active.travel);
 const open=intro?ease((t-.6)/.4):(k===n-1?1:t<.5?1-ease(t/.48):ease((t-.52)/.48));
 const dock=open;
 const labelAlpha=(1-ease(open/.32))*(intro?ease((t-.36)/.2):ease(Math.abs(t-.5)/.08));
 passTitle.style.opacity=labelAlpha;
 passTitle.style.transform='translateY('+((1-labelAlpha)*16)+'px)';
 if(passTitle.textContent!==active.name)passTitle.textContent=active.name;
 cover.style.setProperty('--out',hero);cover.style.opacity=1-hero;
 cover.style.visibility=hero===1?'hidden':'visible';
 $('header').style.opacity=1-hero;
 nav.hidden=dock<.65;nav.style.opacity=ease((dock-.65)/.35);
 if(selected!==i){
  selected=i;
  indexLink.innerHTML='<span>'+number(i+1)+' / '+n+'</span>'+active.name;
  indexLink.title='К началу';back.href=i?'#'+deck[i-1].node.id:'#top';forward.href=i<n-1?'#'+deck[i+1].node.id:'#top';
  forward.setAttribute('aria-label',i<n-1?'Следующий экран':'Наверх');
 }
 const small=w<=760,base=small?w*.257:Math.min(w*.105,h*.18),mini=Math.min(small?62:93,(h-room)*.92);
 const size=mix(base,mini,dock),gap=size*1.065;
 const cy=mix(h*.5+34,room+(h-room)*.44,dock);
 const band=small?85:133;
 deck.forEach((item,j)=>{
  let delta=j-focus;if(delta>n/2)delta-=n;if(delta< -n/2)delta+=n;
  const x=delta*gap+Math.sign(delta)*Math.min(1,Math.abs(delta))*dock*(band-gap*.44);
  const a=x/w;
  const yy=cy+mix((a*a*.46-a*.07-.012)*Math.min(w,h*1.8),a*a*(h-room)*1.25,dock);
  const angle=mix(a*.96-.07,a*.4,dock);
  const flying=j===i&&open>0;
  let reveal=0;
  if(flying){
   const lift=ease(open/.86);
   reveal=ease((open-.46)/.51);
   const cx=mix(w/2+x,w/2,lift),center=mix(yy-h*.28*dock,room/2,lift)-Math.sin(Math.PI*lift)*room*.08;
   const cw=mix(size,w,lift),ch=mix(size*.71,room,lift);
   positionCard(item.tile,cx,center,cw,ch,angle*(1-lift)-.075*Math.sin(lift*Math.PI),1-reveal,5,false);
   if(reveal>0){
    item.frame.style.clipPath=reveal===1?'none':'inset('+(center-ch/2)+'px '+(w-cx-cw/2)+'px '+(room-center-ch/2)+'px '+(cx-cw/2)+'px round '+((1-reveal)*30)+'px)';
    item.frame.style.setProperty('--open',reveal);
    item.frame.style.opacity=clamp(reveal*2);
   }
  }else if(Math.abs(x)<w*.5+size){
   positionCard(item.tile,w/2+x,yy,size,size*.71,angle,1,1,true);
  }else{item.tile.style.display='none';item.tile.tabIndex=-1}
  item.frame.classList.toggle('present',reveal>0);
  item.frame.inert=reveal<.82;
 });
 if(open<=.46)return;
 const {sheet,extra,shots,node}=active;
 const pan=extra?clamp(progress*active.travel/extra):0;
 sheet.style.transform='translate3d(0,'+(-pan*extra)+'px,0)';
 const local=clamp((progress*active.travel-extra)/Math.max(1,active.travel-extra));
 if(i===0){const belt=$('.products>div');belt.style.transform='translateX('+(-Math.max(0,belt.scrollWidth/2-w*.82)*local)+'px)'}
 if(node.id==='crm'){
  if(Math.abs(y-previousY)>35)manualStage=-1;
  selectStage(manualStage!==-1?manualStage:Math.min(3,Math.floor(local*4)));
 }
 if(node.id==='clinic')projectGuest(clinicTime=local);
 if(node.id==='performance')node.style.setProperty('--angle',216*ease((open-.56)*1.6+progress*.85)+'deg');
 shots.forEach((img,j)=>{
  const q=j?ease((local-.06-(j-1)*.42)/.39):1;
  img.style.clipPath='inset('+(100-100*q)+'% 0 0)';img.style.transform='scale('+(1+.09*(1-q))+')';
 });
 active.charts.forEach((el,j)=>el.style.setProperty('--fill',ease((open-.55)*1.6+progress*1.8-j*.09)));
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(renderStory)}}
function resizeStory(){layoutPending=true;schedule()}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',resizeStory);addEventListener('load',resizeStory);
pause.addEventListener('click',resizeStory);reduced.addEventListener('change',resizeStory);
document.addEventListener('toggle',resizeStory,true);
const sizes=new ResizeObserver(resizeStory);deck.forEach(d=>sizes.observe(d.sheet));
renderStory();

let moveFrame;
function cancelTravel(){cancelAnimationFrame(moveFrame)}
for(const event of ['wheel','touchstart','keydown','pointerdown','popstate'])addEventListener(event,cancelTravel,{passive:true});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||stop||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
 const target=deck.findIndex(d=>d.node.id===a.hash.slice(1));
 if(target<0)return;
 const start=scrollY,fromTop=start<deck[0].start;
 if(fromTop?target!==0:Math.abs(target-selected)>1)return;
 e.preventDefault();cancelTravel();
 const duration=fromTop?1050:900;
 let began;
 function advance(now){
  if(!began)began=now;
  const t=clamp((now-began)/duration);
  window.scrollTo(0,mix(start,deck[target].start,ease(t)));
  if(t<1)moveFrame=requestAnimationFrame(advance);
  else if(location.hash!==a.hash)history.pushState(null,'',a.hash);
 }
 moveFrame=requestAnimationFrame(advance);
});
