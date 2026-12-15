const $=s=>document.querySelector(s),menu=$('#menu'),burger=$('.burger'),dialog=$('dialog[aria-labelledby=caption]');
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
 $('#fullReel').href={"1":"https://www.instagram.com/reel/DYWn8wex9Ht/","2":"https://www.instagram.com/reel/DS4Y93fjSDP/","3":"https://www.instagram.com/reel/DTTSyWfDD86/","4":"https://www.instagram.com/reel/DQjBHqPDOp6/"}[project];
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
 if((!v.closest('.tiles')||!$('#reader').open)&&!stop&&v.dataset.on==='1'&&!document.hidden&&!v.dataset.manual)v.play().catch(()=>{});
}
function sync(t){
 let active=(!t.closest('.tiles')||!$('#reader').open)&&!stop&&t.dataset.on==='1'&&!document.hidden;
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
steps.forEach((b,i)=>b.onclick=()=>{manualStage=i;previousY=scrollY;selectStage(i)});


selectStage(0);
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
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

const reader=$('#reader'),grid=$('.tiles'),catalog=$('#catalog'),spread=$('.spread'),pages=$('.pages');
const meta=[["MARTINEX · Digital-дирекция","8 брендов · команда 30+","2024–2026"],["Фильм MARTINEX","Фильм о компании",""],["SHOP.MARTINEX · Запуск магазина","2 → 34 млн ₽ в месяц","Пик до 50 млн ₽"],["MARTINEX · Клиентская база","≈100 тыс. клиентов","B2B и B2C"],["MARTINEX · Привлечение клиентов","≈60% обращений квалифицированы","До 3 тыс. B2B и 1 тыс. B2C в месяц"],["«Реформа» · Продвижение клиник","Москва и Екатеринбург","2 города"],["ENTERESTET · Конгресс и премия","2 368 просмотров ролика о конгрессе","1 мая — 16 декабря 2026"],["ENTERESTET · Видео конгресса","2 368 просмотров Reels","1 мая — 16 декабря 2026"],["MARTINEX Shenzhen Company","Открытие представительства","Шэньчжэнь · Продажи на Kaola"],["MARTINEX Georgia","Запуск интернет-магазина","Грузинский язык · Цены в лари"],["OMRON × CS Medica","2 продукта · Health Loop","Стратегия на 2027 год"],["MARTINEX · Рост сообществ","70+ аккаунтов и сообществ","2018–2026"],["Врачи и лидеры мнений","70 252 просмотра Shorts","На 15 декабря 2026"],["MARTINEX · Короткие видео","2 915 просмотров выпуска об уходе","12 мая — 16 декабря 2026"],["Stop Beauty Bullying","600 тыс.+ показов","22 публикации · 14 тыс.+ взаимодействий"],["Каналы и сообщества","",""],["Опыт работы","",""],["Контакты","",""],["SHOP.MARTINEX · Средний чек","5 → 16–18 тыс. ₽","Торговый маркетинг"],["MARTINEX · Битрикс24","500+ сотрудников","Корпоративные сервисы"],["MESALTERA · Aqua Expert","1 931 просмотр","13 февраля 2026"],["GERnétic · Работа с блогерами","2 017 просмотров встречи","Февраль — март 2026"],["SKINASIL · Конкурс для врачей","1 833 просмотра","5 мая 2026"],["HYALREPAIR · Интервью","465 отметок «Нравится»","Данные на 15 декабря 2026"],["Доктор Михайлова · Интервью","91 249 просмотров выпуска","Данные на 15 декабря 2026"],["GLORIA · Поисковый трафик","Почти +200% трафика","Октябрь 2016 — февраль 2018"],["GLORIA · Соцсети и рассылки","+30 тыс. подписчиков","Октябрь 2016 — февраль 2018"],["GLORIA · Выставки","20 выставок и 12 мероприятий","Октябрь 2016 — февраль 2018"],["iGenica Lab · RecomboColl","План на 3 года","Стратегия на 2027–2029 годы"],["MARTINEX · Лояльность","4 уровня программы","SHOP.MARTINEX"]],folders=[["martinex","MARTINEX","Дирекция, CRM и привлечение клиентов",[0,19,3,4],0],["ecommerce","SHOP.MARTINEX","Оборот, средний чек и лояльность",[2,18,29],2],["brands","Бренды MARTINEX","MESALTERA, GERnétic, SKINASIL и HYALREPAIR",[20,21,22,23],21],["enterestet","ENTERESTET","Конгресс, премия и публикации",[6,7],6],["experts","Врачи и клиника","Личные бренды, интервью и «Реформа»",[12,24,5],5],["markets","Китай и Грузия","Представительство и интернет-магазин",[8,9],8],["social","Медиа MARTINEX","Сообщества, Reels и Stop Beauty Bullying",[11,13,14],14],["gloria","Gloria Sugaring & SPA","Поиск, аудитория и мероприятия",[25,26,27],25],["plans","OMRON и iGenica Lab","Стратегии медицинских брендов",[10,28],10]];
const projects=folders.flatMap(f=>f[3]),rootIndex=arc.length;
const order=folders.map(([id,title,sub,ids,pic],k)=>{
 const a=document.createElement('a');a.href='#folder-'+id;
 a.setAttribute('aria-label',title);a.innerHTML=arc[pic].innerHTML;
 if(k===7)a.innerHTML=a.innerHTML.replace('≈ +200%','GLORIA');
 arc.push(a);meta.push([title,sub,'']);return rootIndex+k
});
const groups={'Папки':order,'Все проекты':projects,'Видео':[7,12,24,13,14,5]};
const parentOf=i=>i===1?0:i===15?11:i;
const lookup=hash=>hash==='#design'?2:arc.findIndex(t=>t.hash===hash);
const names=meta.map(m=>m[0]),info=meta.map(m=>m[1]);
const family=i=>folders.find(f=>f[3].includes(parentOf(i)));
for(const i of projects){
 const group=family(i),head=document.createElement('div');
 head.className='briefBar';
 head.innerHTML='<a href="#folder-'+group[0]+'">← '+group[1]+'</a><div><b>'+info[i]+'</b><span>'+meta[i][2]+'</span></div>';
 scenes[i].prepend(head);
}
let list=order,fan=false,index=0,current=-1,from=null;
const wrap=(k,n)=>(k%n+n)%n;
const cards=arc.map((a,i)=>{
 const art=a.innerHTML;
 a.className='tile';a.title=names[i];a.setAttribute('aria-label',names[i]);
 a.innerHTML='<div class="art">'+art+(groups['Видео'].includes(i)?'<span class="watch">▶</span>':'')+'</div><div class="tileName">'+names[i]+' ↗</div><div class="info">'+info[i]+'</div>';
 if(i>=rootIndex){
 const label=document.createElement('span');label.className='folderCount';label.textContent=folders[i-rootIndex][3].length+' проекта';a.querySelector('.art').append(label);a.classList.add('folderTile');
}
const media=a.querySelector('img');
 if([0,6,rootIndex,rootIndex+3].includes(i)){
 const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.poster=media.src;v.dataset.video=i===0||i===rootIndex?'martinex.mp4':'event.mp4';v.preload='none';media.replaceWith(v);moving.push(v);view.observe(v)
 }else if([12,13,15].includes(i)){
 media.dataset.anim='motion'+({12:1,13:3,15:4})[i]+'.png';media.dataset.still=media.src;moving.push(media);view.observe(media);
 }
 a.style.order=order.indexOf(i);
 a.draggable=false;return {a,art}
});
cards.forEach(({a},i)=>{a.hidden=!order.includes(i);grid.append(a)});
$('.arc').remove();
const miniArt=i=>cards[i].art.replace(/id="([^"]+)"/g,'id="mini-$1"').replaceAll('url(#','url(#mini-');
function mini(){
 const pool=list.includes(current)?list:(family(current)?.[3]||projects);
 const pos=Math.max(0,pool.indexOf(current));
 spread.replaceChildren();
 const len=Math.min(pool.length,5),left=Math.floor((len-1)/2);
 for(let k=-left;k<len-left;k++){
 const i=pool[wrap(pos+k,pool.length)],b=document.createElement('button');
 b.innerHTML=miniArt(i);b.title=names[i];b.setAttribute('aria-label',names[i]);b.style.setProperty('--k',k);b.style.zIndex=5-Math.abs(k);
 if(i===current)b.setAttribute('aria-current','true');
 b.onclick=()=>openCase(i,b);spread.append(b)
 }
}
function openCase(i,source,route=true){
 if(i>=rootIndex){showFolder(i,route);return}
 const first=!reader.open;
 if(first)from=source;
 if(route)history[first?'pushState':'replaceState']({project:first||!!history.state?.project},'',arc[i].hash);
 current=parentOf(i);
 scenes.forEach((s,k)=>s.hidden=parentOf(k)!==current);
 $('#caseTitle').textContent=names[current];mini();$('#leave').textContent=family(current)?'← Папка':'← Каталог';
 if(first)reader.showModal();
 reader.scrollTop=0;
 const target=location.hash==='#design'?$('#design'):scenes[i];
  pages.scrollTop=0;
 const align=()=>{if(reader.open&&current===parentOf(i)&&!target.hidden)pages.scrollTop+=target.getBoundingClientRect().top-pages.getBoundingClientRect().top};
 align();
 if(i===current&&location.hash!=='#design')pages.scrollTop=0;
 if(i!==current||location.hash==='#design')document.fonts.ready.then(align);
 if(!projects.includes(current))spread.querySelector('[aria-current]')?.removeAttribute('aria-current');
 moving.filter(t=>t.closest('.tiles')).forEach(sync);
 if(!stop&&first){
 const r=source?.getBoundingClientRect();
 const x=r?r.left+r.width/2:innerWidth/2,y=r?r.top+r.height/2:innerHeight;
 scenes[i].animate([{transformOrigin:x+'px '+(y-54)+'px',transform:'scale(.33) rotate(-4deg)',opacity:.25,borderRadius:'40px'},{transform:'scale(1)',opacity:1,borderRadius:'0'}],{duration:460,easing:'cubic-bezier(.15,.83,.21,1)'});
 }
}
function shut(){
 if(!reader.open)return;
 if($('#igView').open)$('#igView').close();if($('#artView').open)$('#artView').close();if(player.open)player.close();if(dialog.open)dialog.close();
 reader.close();scenes.forEach(s=>s.hidden=true);
 moving.filter(t=>t.closest('.tiles')).forEach(sync);
 from?.focus({preventScroll:true});current=-1
}
function exitCase(){
 if(history.state?.project)history.back();
 else{const f=family(current);showFolder(f?rootIndex+folders.indexOf(f):-1,true,true)}
}
$('#closeCase').onclick=exitCase;
$('#leave').onclick=()=>{const f=family(current);showFolder(f?rootIndex+folders.indexOf(f):-1,true,true)};
reader.oncancel=e=>{e.preventDefault();exitCase()};
function route(){
 const i=lookup(location.hash);
 if(i>=0)openCase(i,null,false);else if(location.hash==='#catalog'||location.hash==='#all-projects'||location.hash==='#videos')showFolder(location.hash==='#all-projects'?-2:location.hash==='#videos'?-3:-1,false);else{shut();if(list!==order)showFolder(-1,false);if(location.hash==='#top')scrollTo(0,0)}
}
addEventListener('popstate',route);
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 const i=lookup(a.hash);
 if(i>=0){e.preventDefault();if(a.hash==='#design'){history.replaceState(history.state,'','#design');openCase(i,a,false)}else openCase(i,a)}
 else if(['#catalog','#top'].includes(a.hash)){
 e.preventDefault();if(a.hash==='#catalog'){showFolder(-1,true);return}shut();history.replaceState(null,'',a.hash);$(a.hash).scrollIntoView({behavior:stop?'instant':'smooth'})
 }
});
function step(dir){
 if(reader.open){
 const pool=list.includes(current)?list:(family(current)?.[3]||projects);
 openCase(pool[wrap(pool.includes(current)?pool.indexOf(current)+dir:dir>0?0:-1,pool.length)],$('.mini'),true)
 }else{index=wrap(index+dir,list.length);paint()}
}
for(const bar of all('.mini,.flip')){
 bar.firstElementChild.onclick=()=>step(-1);bar.lastElementChild.onclick=()=>step(1)
}
$('.pick').onclick=e=>openCase(list[index],e.currentTarget);
document.addEventListener('keydown',e=>{
 if($("#igView").open||$("#artView").open||dialog.open||player.open||e.target.matches('video,input')||(!reader.open&&!fan))return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
});
for(const el of [grid,spread]){
 let touch;
 el.addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
 el.addEventListener('touchend',e=>{
 if(!touch||(!fan&&el===grid))return;
 const dx=e.changedTouches[0].clientX-touch.clientX;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.clientY)*1.5)step(dx<0?1:-1)
 },{passive:true})
}
const filterBtns=Object.entries(groups).map(([label,ids])=>{
 const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(ids===order));$('.filters').append(b);
 b.onclick=()=>showFolder(ids===order?-1:ids===projects?-2:-3,true);
 return b
});
function showFolder(i,write,replace=false){
 const f=folders[i-rootIndex],hash=f?'#folder-'+f[0]:i===-2?'#all-projects':i===-3?'#videos':'#catalog';
 if(write&&hash!==location.hash)history[replace?'replaceState':'pushState'](null,'',hash);
 shut();list=f?f[3]:i===-2?projects:i===-3?groups['Видео']:order;
 index=0;fan=false;
 const bar=$('.folderLine');bar.hidden=!f;bar.querySelector('h2').textContent=f?f[1]:'';
 filterBtns.forEach((b,k)=>b.setAttribute('aria-pressed',String(!f&&list===Object.values(groups)[k])));
 refresh()
}
$('.folderLine button').onclick=()=>showFolder(-1,true);
$('#mode').onclick=()=>{fan=!fan;refresh()};
function refresh(){
 catalog.classList.toggle('stack',fan);$('.flip').hidden=!fan;$('#mode').textContent=fan?'Сетка':'Веер';
 cards.forEach(({a},i)=>{a.hidden=!list.includes(i);a.style.order=list.indexOf(i)});
 catalog.scrollIntoView({behavior:'instant'});paint()
}
function paint(){
 line.style.transform='scaleX('+clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
 const top=catalog.offsetTop,p=clamp(scrollY/top),w=document.documentElement.clientWidth;
 const q=top-scrollY<2?1:stop?(p>.45?1:0):ease((p-.12)/.77),mobile=w<=760;
 cover.querySelector('h1').style.opacity=stop?1:1-ease(p*1.9);
 cover.style.setProperty('--out',stop?0:p);
 const mid=cover.offsetHeight/2+opening.offsetTop;
 grid.classList.toggle('landed',q===1);const count=Math.min(list.length,mobile?5:9);
 const rect=grid.getBoundingClientRect();
 const positions=list.map(i=>{const a=arc[i];return [a.offsetLeft+a.offsetWidth/2,a.offsetTop+a.firstElementChild.offsetHeight/2,a.offsetWidth]});
 list.forEach((i,j)=>{
 const a=arc[i],d=j-(count-1)/2,[x,y,size]=positions[j];
 let dx=0,dy=0,s=1,angle=0,z=1,alpha=1;
 if(fan){
 const k=wrap(j-index+Math.floor(list.length/2),list.length)-Math.floor(list.length/2);
 dx=k*size*.61;dy=Math.abs(k)*size*.103;angle=k*9;s=1-Math.abs(k)*.11;z=10-Math.abs(k);alpha=Math.abs(k)>2?0:1;
 }
 if(q<1&&j<count){
 const width=Math.min(w*(mobile?.313:.153),cover.offsetHeight*.29);
 const dest=rect.left+x,baseline=rect.top+y;
 dx=dx*q+(w/2+d*w*(mobile?.167:.099)*(1+.15*Math.sin(Math.PI*q))-dest)*(1-q);
 dy=dy*q+(mid-scrollY*(stop?1:.25)+width*(.022*d*d-.12)-baseline)*(1-q);
 s=s*q+width/size*(1-q);angle=angle*q+d*(mobile?9:4)*(1-q);z=10-Math.abs(d);alpha=1
 }else if(q<1)alpha*=q;
 a.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotate('+angle+'deg) scale('+Math.max(.05,s)+')';
 a.style.zIndex=Math.round(z);a.style.opacity=alpha;a.inert=alpha<.05;
 });
 grid.style.setProperty('--label',fan?0:ease((q-.7)/.3));
 if(fan)$('.pick').textContent=names[list[index]]+' ↗';
}
let queued=false;
function requestPaint(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paint()})}}
addEventListener('scroll',requestPaint,{passive:true});addEventListener('resize',requestPaint);
pause.addEventListener('click',requestPaint);reduced.addEventListener('change',requestPaint);
new ResizeObserver(requestPaint).observe(grid);
scenes.forEach(s=>s.hidden=true);
paint();route();
if(location.hash==='#catalog')catalog.scrollIntoView();
if(!reader.open&&!stop&&scrollY===0&&!location.hash)list.slice(0,9).forEach((i,j)=>{
 const a=arc[i],r=a.getBoundingClientRect();
 a.animate([{transform:'translate('+(innerWidth/2-a.offsetWidth/2-grid.getBoundingClientRect().left-a.offsetLeft)+'px,'+(midpoint()-a.offsetTop-grid.getBoundingClientRect().top-a.firstElementChild.offsetHeight/2)+'px) scale(.16)',opacity:0},{transform:a.style.transform,opacity:a.style.opacity}],{duration:760,delay:Math.abs(j-4)*55,fill:'backwards',easing:'cubic-bezier(.22,.85,.25,1)'})
});
function midpoint(){return opening.offsetTop+cover.offsetHeight/2}

const artView=$('#artView'),artFrame=$('#artView .artFrame');
let works=[],artIndex=0;
function selectWork(n){
 artIndex=wrap(n,works.length);
 const source=works[artIndex],img=source.querySelector('img').cloneNode();
 img.loading='eager';
 artFrame.style.setProperty('--ratio',source.offsetWidth/source.offsetHeight);
 artFrame.replaceChildren(img);
 $('#artName').textContent=img.alt;
 $('#artView small').textContent=(artIndex+1)+' / '+works.length;
 all('#artView .row:last-child button').forEach(b=>b.hidden=works.length===1)
}
all('.cut').forEach(b=>b.onclick=()=>{
 works=[...b.closest('.chapter').querySelectorAll('.cut')];
 selectWork(works.indexOf(b));artView.showModal()
});
const [closeArt,prevArt,nextArt]=all('#artView button');
closeArt.onclick=()=>artView.close();prevArt.onclick=()=>selectWork(artIndex-1);nextArt.onclick=()=>selectWork(artIndex+1);
artView.onclick=e=>{if(e.target===artView)artView.close()};
artView.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();selectWork(artIndex+(e.key==='ArrowRight'?1:-1))}};
artView.addEventListener('cancel',e=>e.stopPropagation());
window.addEventListener('popstate',()=>{if(artView.open)artView.close()});

const igView=$('#igView'),igBody=igView.querySelector('section');
for(const btn of all('.igCard'))btn.onclick=()=>{
 const id=btn.dataset.clip,iframe=document.createElement('iframe');
 iframe.title=$('#igName').textContent=btn.querySelector('strong').textContent;
 igView.querySelector('a').href='https://www.instagram.com/martinex_official/reel/'+id+'/';
 iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
 iframe.src='https://www.instagram.com/reel/'+id+'/embed/';
 igBody.replaceChildren(iframe);
 igView.showModal();
};
igView.querySelector('button').onclick=()=>igView.close();
igView.onclick=e=>{if(e.target===igView)igView.close()};
igView.onclose=()=>igBody.replaceChildren();
window.addEventListener('popstate',()=>{if(igView.open)igView.close()});
