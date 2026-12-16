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
const all=s=>[...document.querySelectorAll(s)],reduced=matchMedia('(prefers-reduced-motion: reduce)');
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
let moving=all('.loop,video:not(.userClip)');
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
 moving.forEach(sync);
}
motion();
document.addEventListener('visibilitychange',motion);
reduced.addEventListener('change',e=>{stop=e.matches;motion()});
all('.thumb img').forEach((img,i)=>{const backup=()=>{img.onerror=null;img.remove();};if(img.complete&&!img.naturalWidth)backup();else img.onerror=backup});

const scenes=all('.chapter'),arc=all('.arc a'),opening=$('.opening'),cover=$('.coverAB'),steps=all('.steps button'),viz=$('.pipeline');
const states=[["≈100 000","клиентов B2B и B2C в базе",["Данные клиента из 1С","История заказов","Сумма покупок"]],["Воронка","Как менялся статус заказа",["Обращение","Оформление заказа","Покупка"]],["Сегменты","Что учитывали при выборе аудитории",["Активность клиента","Оборот","История покупок"]],["Возврат","Как связывались с покупателями",["Email-рассылка","Сообщение в мессенджере","Push-уведомление"]]];
const clamp=n=>Math.min(1,Math.max(0,n)),line=document.createElement('div');
line.id='readline';document.body.append(line);
let activeStep=-1,pending=false,manualStage=-1,previousY=0;
function selectStage(i){
 if(activeStep===i)return;
 activeStep=i;steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 viz.dataset.step=i;viz.querySelector('b').textContent=states[i][0];viz.querySelector('span').textContent=states[i][1];viz.querySelector('ol').innerHTML=states[i][2].map((v,n)=>'<li><small>0'+(n+1)+'</small>'+v+'</li>').join('')
}
steps.forEach((b,i)=>b.onclick=()=>{manualStage=i;previousY=scrollY;selectStage(i)});


selectStage(0);
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const cinema=$('.clinicScreen'),covers=all('.clinicScreen img'),clips=all('.clinicStrip button'),player=$('#clinicPlayer');
let guest=0;
clips.forEach((clip,i)=>clip.onclick=()=>{guest=i;covers[1].style.clipPath=i?'none':'inset(0 100% 0 0)';clips.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));$('.clinicLegend b').textContent=clip.textContent;$('.clinicLegend span').textContent='0'+(i+1)+' / 02';cinema.setAttribute('aria-label','Смотреть видео — '+clip.textContent)});
cinema.onclick=()=>showGuest(guest);
$('.dayPlay').onclick=()=>showGuest(2);
function showGuest(n){
 const id=n===2?'CSJedwBuBf8':clips[n].dataset.clip;
 const f=document.createElement('iframe');
 f.title=$('#guestName').textContent=(n===2?'День красоты':clips[n].textContent)+' · Реформа';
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
const meta=["MARTINEX · Digital-дирекция","Фильм MARTINEX","SHOP.MARTINEX · Онлайн-продажи","MARTINEX · Воронки в CRM","MARTINEX · Привлечение клиентов","«Реформа» · Продвижение клиник","ENTERESTET · Премия","ENTERESTET · Видео конгресса","MARTINEX Shenzhen Company","MARTINEX Georgia","OMRON × CS Medica","MARTINEX · Рост сообществ","Врачи и лидеры мнений","MARTINEX · Короткие видео","Stop Beauty Bullying","Каналы и сообщества","Опыт работы","Контакты","SHOP.MARTINEX · Чек и заказы","MARTINEX · Битрикс24","MESALTERA · Aqua Expert","GERnétic · Работа с блогерами","MARTINEX · Новогодняя кампания","HYALREPAIR · Интервью","Наталья Михайлова · Рост каналов","GLORIA · Поисковый трафик","GLORIA · ВКонтакте и рассылки","GLORIA · Выставки","iGenica Lab · RecomboColl","SHOP.MARTINEX · Лояльность","SHOP.MARTINEX · Карусель призов","ENTERESTET · Конгресс","«Реформа» · Дни красоты","MARTINEX · Публикации","SHOP.MARTINEX · Интеграции"];
meta.push(...["Вальтен · Упаковка и продвижение","MARTINEX · Репутация в поиске","MARTINEX · Контекстная реклама","«Реформа» · Конкурентный анализ","ENTERESTET · Исследование рынка","Клиника доктора Михайловой · Стратегия"]);
const order=[10,28,35,2,18,29,0,31,11,12,24,8,7,22,13,33,21,20,9,30,6,36,5,14,3,25,26,27,34,4,19,32,23,37,38,39,40];
const videos=[7,12,24,13,14,5,32,31,20,21,23];
$('#projectCount').textContent='Все проекты · '+order.length;
const parentOf=i=>i===1?0:i===15?11:i;
const lookup=hash=>hash==='#design'?2:arc.findIndex(t=>t.hash===hash);
const headlines={"35":"Как связали печатный буклет «Вальтена» с четырьмя каналами продаж","36":"Что видят покупатели MARTINEX в поиске и о чём говорят в соцсетях","37":"Как разделили цели рекламы для академии, издательства и магазина MARTINEX","38":"Почему «Реформе» было важно проверить и цены соседних клиник, и первый звонок","39":"Как объяснить врачу, зачем ехать на ENTERESTET, когда в календаре десятки событий","40":"Как перевести экспертность клиники доктора Михайловой на язык пациентов","0":"Как собрали digital-дирекцию для восьми брендов MARTINEX","2":"SHOP.MARTINEX — увеличили месячный оборот с 2 до 50 млн ₽","3":"Как превратили клиентскую базу из 1С в инструмент для работы с заказами","4":"MARTINEX — получали 3–4 тысячи обращений в месяц в сезон продвижения ENTERESTET","5":"«Реформа» — увеличили оборот клиники с 1,5 до 6 млн ₽ в месяц за полтора года","6":"Премия ENTERESTET — собрали более 2 тысяч работ специалистов","7":"Как показали конгресс ENTERESTET в репортаже и коротком ролике","8":"Как открыли представительство MARTINEX в Китае и вышли на Kaola","9":"Как запустили интернет-магазин MARTINEX в Грузии и вышли на 1 млн ₽ в месяц","10":"Как спроектировали путь покупателя для OMRON и CS Medica","11":"Как управляли более чем 70 аккаунтами и сообществами MARTINEX","12":"Как выбирали врачей для профессионального сообщества и широкой аудитории","13":"Врач-блогер: уход за кожей в отпуске","14":"Как кампания против травли из-за внешности получила более 600 тысяч показов","18":"SHOP.MARTINEX — средний чек вырос с 5 до 16–18 тысяч ₽","19":"Как объединили более 500 сотрудников MARTINEX в Битрикс24","20":"MESALTERA — объяснили действие крема через вопрос пациента","21":"Как познакомили блогеров с GERnétic на встрече с врачом","22":"Новогодняя кампания MARTINEX — отдельный праздничный проект","23":"HYALREPAIR — записали разговор двух врачей о гиалуроновой кислоте","24":"Как с нуля привлекли почти 7 тысяч подписчиков на YouTube-канал Натальи Михайловой","25":"GLORIA — увеличили трафик из поиска почти на 200%","26":"GLORIA — привлекли 30 тысяч подписчиков в соцсетях с упором на ВКонтакте","27":"Как привлекали посетителей на стенд GLORIA на выставке InterCHARM","28":"iGenica Lab — разработали стратегию продвижения RecomboColl на три года","29":"SHOP.MARTINEX — связали четыре уровня лояльности с оборотом за квартал","30":"Как «Карусель призов» помогла увеличить онлайн-продажи более чем на 30%","31":"ENTERESTET — увеличили аудиторию конгресса в 20 раз","32":"Как помогали пациентам выбрать процедуру на «Днях красоты»","33":"Публикации MARTINEX — как работали с врачами и редакциями","34":"Как подключили к SHOP.MARTINEX 25 филиалов с отдельными складами и оплатой"},dates={"35":"2026 · Продуктовый маркетинг","36":"17 июня — 17 июля 2024","37":"Медиаплан на один месяц · Россия","38":"Москва · Маркетинговый аудит","39":"Сравнение российских конгрессов","40":"Позиционирование клиники","0":"2018–2026","2":"2020 — лето 2026","3":"2019–2020","4":"Сентябрь — февраль · Сезон продвижения","5":"Старт в 2018 году · полтора года до результата","6":"2025 год","7":"Май 2026","8":"Ноябрь 2025 — май 2026","9":"Январь 2026","10":"Декабрь 2026 · План на 2027","11":"2018–2026","12":"MARTINEX · 2018–2026","13":"Декабрь 2025 — май 2026","14":"Около 2020 года","18":"2020 — лето 2026","19":"В период работы в MARTINEX · 2018–2026","20":"13 февраля 2026","21":"Февраль — март 2026","22":"5 мая 2026","23":"Статистика на 15 декабря 2026 года","24":"Активное продвижение с 2020 года","25":"Октябрь 2016 — февраль 2018","26":"Октябрь 2016 — февраль 2018","27":"Октябрь 2016 — февраль 2018","28":"Декабрь 2026 · План на 2027–2029","29":"Лето 2026","30":"Декабрь 2025","31":"2018–2026","32":"«Реформа» · с 2018 года","33":"Декабрь 2025 — май 2026","34":"SHOP.MARTINEX · 2020–2026"};
const names=meta;
const profiles={"walten":["2026 · Продуктовый маркетинг","4","канала покупки в одном буклете","Показать продукт в знакомой покупателю ситуации и объяснить, где его найти.","Руководил подготовкой материалов, работал над позиционированием и текстом буклета.","Двусторонний буклет в два сгиба, шесть полос и единый промокод.","Формат"],"reputation":["17 июня — 17 июля 2024","281","упоминание MARTINEX за месяц мониторинга","Понять, где покупатель встречает отзывы и какие площадки требуют внимания команды.","Отвечал за разработку стратегии управления репутацией со стороны MARTINEX.","Вместе с агентством «Ашманов и партнёры» рассматривали поиск, соцсети, сайты отзывов и карты.","Участники и источники"],"paid-strategy":["Медиаплан на один месяц · Россия","5","сайтов в плане продвижения","Связать расходы на контекстную рекламу с действиями посетителей на каждом сайте.","В мою зону ответственности входила разработка стратегии контекстной рекламы группы.","Со стороны MARTINEX я определял задачи направлений. Агентство «Ашманов и партнёры» подготовило предложение и прогноз.","Работа с агентством"],"clinic-audit":["Москва · Маркетинговый аудит","8","локальных конкурентов в сравнении","Выяснить, по каким признакам пациент выбирает клинику рядом с домом или работой.","Руководил аудитом московской клиники и подготовкой предложений по привлечению пациентов.","Сравнение клиник, мониторинг цен, проверка сайта и разбор входящих звонков.","Состав работы"],"congress-study":["Сравнение российских конгрессов","7","критериев сравнения мероприятий","Найти особенности конгресса, которые помогают специалисту выбрать мероприятие.","Отвечал за продвижение ENTERESTET и руководил подготовкой сравнительного анализа.","Научные симпозиумы, профильные конгрессы и авторские курсы.","Форматы"],"clinic-position":["Позиционирование клиники","3","группы аудитории в стратегии","Связать имя основателя, работу врачей и ожидания людей перед первым визитом.","Руководил подготовкой стратегии и работал над формулировками для разных аудиторий.","Позиционирование, сегментация аудитории и сценарий первого контакта.","Состав стратегии"],
 "cases": [
  "2018–2026",
  "2 → 30",
  "человек в команде · оценка к лету 2026",
  "Создать digital-дирекцию для восьми брендов группы.",
  "Сформировал команду, определял стратегию и распределял бюджет до 40 млн ₽ в год.",
  "Около 15 штатных сотрудников и 15 подрядчиков. На старте мне подчинялись контент-специалист и специалист по SEO."
 ],
 "shop": [
  "2020 — лето 2026",
  "≈25 раз",
  "рост месячного оборота с 2 до 50 млн ₽",
  "Дать клиникам, специалистам и розничным покупателям возможность заказывать напрямую.",
  "Рассчитал экономику, защитил проект и руководил запуском магазина.",
  "Руководитель электронной коммерции отвечал за план продаж. Остальные восемь специалистов вели клиентские коммуникации, дизайн, разработку, интеграции и оплату.",
  "Команда · 9 человек"
 ],
 "crm": [
  "2019–2020",
  "≈100 тыс.",
  "клиентов в базе, включая данные из 1С",
  "Увидеть, на каком этапе теряются заказы.",
  "Определил этапы воронки и разделил клиентов по истории покупок.",
  "Менеджеры отслеживали статусы заказов. Маркетологи подбирали сегменты для рекламы и рассылок."
 ],
 "performance": [
  "Сентябрь — февраль · Сезон продвижения",
  "≈3–4 тыс.",
  "обращений в месяц с сентября по февраль",
  "Привлечь частных клиентов и бизнес в сезон активного продвижения конгресса.",
  "Определял стратегию продвижения и распределял бюджет между каналами.",
  "Специалисты по SEO, соцсетям и рекламе привлекали клиентов. Качество обращений отслеживали в CRM."
 ],
 "clinic": [
  "Старт в 2018 году · 1,5 года до результата",
  "1,5 → 6 млн ₽",
  "месячный оборот клиники",
  "Увеличить поток первичных пациентов в Москве и Екатеринбурге.",
  "Отвечал за привлечение пациентов и предложил развивать аппаратные процедуры.",
  "Два специалиста вели проект постоянно. Под задачи по продвижению, SEO и разработке подключали подрядчиков.",
  "Команда · 2 человека + подрядчики"
 ],
 "awards": [
  "2025 год",
  "2 000+",
  "работ участников премии",
  "Дать специалистам возможность представить свои работы профессиональному сообществу.",
  "Вместе с командой запустил премию и организовал её продвижение.",
  "Экспертная комиссия отбирала лучшие работы. Команда конгресса проводила награждение и рассказывала о победителях в соцсетях."
 ],
 "event": [
  "Май 2026",
  "2 формата",
  "репортаж и короткое видео для соцсетей",
  "Показать программу и атмосферу конгресса тем, кто не попал в зал.",
  "Руководил продвижением конгресса, в том числе в социальных сетях.",
  "Операторы снимали событие, монтажёры готовили ролики, команда соцсетей выпускала их в каналах MARTINEX."
 ],
 "world": [
  "Ноябрь 2025 — май 2026",
  "≈6 месяцев",
  "от старта проекта до завершения регистраций",
  "Открыть представительство в Шэньчжэне и начать продажи на Kaola.",
  "Создал проект, собрал местную команду и координировал регистрацию компании и продукции.",
  "Вместе с местной командой готовили документы, прорабатывали логистику и размещали карточки товаров."
 ],
 "georgia": [
  "Январь 2026",
  ">1 млн ₽",
  "оборот онлайн-продаж в месяц",
  "Адаптировать магазин и приложение под работу грузинского филиала.",
  "Руководил локализацией и запуском продаж на базе SHOP.MARTINEX.",
  "Разработчики адаптировали сайт и приложение. С филиалом согласовали ассортимент, складские остатки и цены в лари."
 ],
 "research": [
  "Декабрь 2026 · План на 2027",
  "2 продукта",
  "в концепции Health Loop",
  "Помочь покупателю выбрать прибор и оставаться на связи после покупки.",
  "Составил карту пути покупателя для тонометра и детской зубной щётки.",
  "В стратегии предусмотрел участие экспертов на этапе выбора и работу с отзывами после покупки.",
  "Роли в концепции"
 ],
 "media": [
  "2018–2026",
  "70+",
  "аккаунтов и сообществ в управлении",
  "Развивать собственную аудиторию брендов на пяти площадках.",
  "Управлял портфелем сообществ и участвовал в партнёрской программе Одноклассников.",
  "Редакторы готовили публикации, дизайнеры и видеокоманда создавали материалы, специалисты по соцсетям вели площадки."
 ],
 "speakers": [
  "MARTINEX · 2018–2026",
  "2 критерия",
  "профессиональный авторитет и доступ к новой аудитории",
  "Выбрать экспертов, которым доверяют коллеги, и авторов, которых смотрят пациенты.",
  "Подбирал врачей под задачу и выстраивал регулярное сотрудничество от публикаций до докладов.",
  "Врачи готовили доклады и давали интервью. Редакторы и видеокоманда адаптировали материалы для разных аудиторий."
 ],
 "reels": [
  "12 мая 2026",
  "2 915",
  "просмотров выпуска к 16 декабря 2026 года",
  "Раскрыть сезонную тему ухода за кожей через доверие к врачу-блогеру.",
  "Определял формат и коммуникационную задачу публикации.",
  "Врач-блогер выступил главным экспертом выпуска. Команда подготовила вертикальный ролик для канала MARTINEX."
 ],
 "stop-beauty-bullying": [
  "Около 2020 года",
  "600 тыс.+",
  "показов в 22 публикациях",
  "Показать, как комментарии о внешности превращаются в травлю.",
  "Координировал кампанию MARTINEX совместно с Здоровье Mail и VK.",
  "Команда показала историю героини в видеоролике и поддержала кампанию публикациями в соцсетях."
 ],
 "basket": [
  "2020 — лето 2026",
  "≈7–8 раз",
  "рост числа заказов по расчёту из оборота и среднего чека",
  "Упростить повторные покупки для частных клиентов и клиник.",
  "Разделил сценарии заказа и оплаты для трёх групп покупателей.",
  "Разработчики реализовали повтор заказа и оплату по счёту для компаний."
 ],
 "bitrix": [
  "В период работы в MARTINEX · 2018–2026",
  "500+",
  "сотрудников в общей рабочей среде",
  "Объединить задачи и коммуникации подразделений.",
  "Руководил развитием корпоративных цифровых сервисов.",
  "Сотрудники подразделений ставили задачи и обсуждали их в Битрикс24.",
  "Пользователи"
 ],
 "mesaltera": [
  "13 февраля 2026",
  "1 931",
  "просмотр выпуска Aqua Expert к 16 декабря",
  "Объяснить особенности ламеллярного крема через вопрос пациента.",
  "Вместе с командой подготовил выпуск для аккаунта MARTINEX.",
  "Команда видео сняла и смонтировала ролик, специалисты по соцсетям опубликовали его."
 ],
 "gernetic": [
  "Февраль — март 2026",
  "2 выпуска",
  "обзор сыворотки и встреча с врачом",
  "Познакомить аудиторию с продуктами через консультацию врача.",
  "Организовал с командой продвижение бренда в двух форматах.",
  "Блогеры участвовали во встрече с врачом. Команда сняла репортаж и отдельный ролик о сыворотке."
 ],
 "new-year": [
  "Декабрь 2025",
  "Новогодняя кампания",
  "самостоятельная сезонная коммуникация MARTINEX",
  "Создать эмоциональный контакт с аудиторией в праздничный период.",
  "Определял коммуникационную задачу и курировал подготовку кампании.",
  "Команда разработала праздничную визуальную подачу и подготовила материалы для каналов бренда."
 ],
 "hyalrepair": [
  "Статистика на 15 декабря 2026 года",
  "465",
  "отметок «Нравится» под интервью",
  "Ответить на вопросы о гиалуроновой кислоте в формате интервью.",
  "Вместе с командой подготовил выпуск для канала бренда.",
  "Светлана Губарева и Наталья Михайлова выступили экспертами. Видеокоманда записала и смонтировала разговор."
 ],
 "mikhailova": [
  "Активное продвижение с 2020 года",
  "С нуля до 16 тыс.+",
  "подписчиков в Instagram",
  "Вырастить собственную аудиторию врача в YouTube, Instagram, ВКонтакте и Telegram.",
  "Координировал развитие каналов и выпускал с командой интервью и короткие ролики.",
  "Наталья Михайлова беседовала с гостями. Специалисты по видео готовили полные выпуски и Shorts."
 ],
 "gloria-search": [
  "Октябрь 2016 — февраль 2018",
  "Почти +200%",
  "рост органического трафика",
  "Увеличить число переходов из поисковых систем.",
  "Руководил интернет-маркетингом и отслеживал позиции запросов.",
  "В команде интернет-маркетинга сопоставляли изменения позиций с переходами на сайт."
 ],
 "gloria-social": [
  "Октябрь 2016 — февраль 2018",
  "+30 тыс.",
  "подписчиков в соцсетях, основной канал — ВКонтакте",
  "Собрать аудиторию для продвижения трёх новых направлений.",
  "Отвечал за контент, продвижение ВКонтакте и рассылки по клиентской базе.",
  "Команда развивала сообщества и приглашала клиентов на выставки через соцсети и email."
 ],
 "gloria-events": [
  "Октябрь 2016 — февраль 2018",
  "Дважды в год",
  "участвовали в InterCHARM",
  "Привлечь на стенд GLORIA клиентов из собственной базы и подписчиков ВКонтакте.",
  "Руководил продвижением выставок и событий в интернете.",
  "Команда готовила публикации для ВКонтакте и отправляла приглашения по клиентской базе."
 ],
 "igenica": [
  "Декабрь 2026 · План на 2027–2029",
  "3 года",
  "горизонт планирования",
  "Определить, как развивать RecomboColl на российском рынке.",
  "Изучил конкурентов, критерии выбора врачей и потенциал регионов.",
  "В стратегии связал обучение врачей с работой региональных дистрибьюторов.",
  "Роли в стратегии"
 ],
 "loyalty": [
  "Лето 2026",
  "4 уровня",
  "по объёму покупок за квартал",
  "Перейти от сезонных акций к постоянной программе поощрения.",
  "Разработал модель перехода между уровнями по квартальному обороту.",
  "Вместе с командой магазина прорабатывал условия скидок, накоплений и бонусов."
 ],
 "carousel": [
  "Декабрь 2025",
  ">30%",
  "рост онлайн-продаж во время акции",
  "Связать новогодний розыгрыш с покупками в приложении.",
  "Придумал механику, подготовил паспорт проекта и проверял каждую версию.",
  "Разработчики встроили накопление бонусов и выбор подарков в процесс заказа. Маркетологи продвигали акцию."
 ],
 "congress": [
  "2018–2026",
  "150 → 3 000",
  "участников конгресса · рост в 20 раз",
  "Расширить аудиторию конгресса и запустить онлайн-формат.",
  "Руководил продвижением и связал продажи билетов с CRM.",
  "Я руководил продвижением. Два врача работали над медицинским содержанием, специалисты по контенту и видео готовили материалы, маркетологи привлекали участников.",
  "Команда продвижения"
 ],
 "beauty-days": [
  "«Реформа» · с 2018 года",
  "Несколько встреч",
  "в год с приглашёнными врачами",
  "Помочь пациентам разобраться в новых процедурах.",
  "Продвигал встречи в рамках привлечения новых пациентов.",
  "Врачи представляли программы и отвечали на вопросы. Команда клиники приглашала гостей."
 ],
 "press": [
  "Декабрь 2025 — май 2026",
  "4 материала",
  "из архива новостей MARTINEX",
  "Рассказывать о работе компании врачам и пациентам.",
  "Вместе с PR-службой работал с профильными и массовыми изданиями.",
  "PR-служба взаимодействовала с редакциями. Врачи комментировали процедуры и делились опытом обучения."
 ],
 "integrations": [
  "SHOP.MARTINEX · 2020–2026",
  "25 филиалов",
  "25 юридических лиц и 25 подключений эквайринга",
  "Связать интернет-магазин со складами и платёжными системами каждого филиала.",
  "Координировал работу команды магазина и специалистов по интеграциям.",
  "За обмен данными отвечали специалист по 1С, менеджер и разработчик интеграций. Отдельный специалист проверял платежи.",
  "В составе команды из 9 человек"
 ]
};
const rosters={
 "shop": [
  [
   "Руководитель электронной коммерции",
   "Отвечал за выполнение плана продаж магазина."
  ],
  [
   "Менеджер по коммуникациям",
   "Помогал с регистрацией и выбором товаров, собирал обратную связь. Анализировал покупки ключевых клиентов, возвращал ушедших покупателей и работал с брошенными корзинами."
  ],
  [
   "Веб-дизайнер",
   "Проектировал интерфейс магазина и оформление заказа."
  ],
  [
   "Фронтенд-разработчик",
   "Реализовывал интерфейс, корзину и формы заказа."
  ],
  [
   "Бэкенд-разработчик",
   "Отвечал за серверную логику магазина и обработку заказов."
  ],
  [
   "Специалист по 1С",
   "Работал с учётными данными и обменом информацией между 1С и магазином."
  ],
  [
   "Менеджер по интеграциям",
   "Координировал подключение филиалов с разными складами, ассортиментом и ценами."
  ],
  [
   "Разработчик интеграций",
   "Настраивал обмен данными о товарах, остатках, ценах и статусах заказов."
  ],
  [
   "Специалист по эквайрингу",
   "Проверял прохождение платежей по каждому из 25 юридических лиц."
  ]
 ],
 "congress": [
  [
   "Руководитель продвижения",
   "Я координировал работу команды, продвижение конгресса и продажи билетов."
  ],
  [
   "Два врача",
   "Отвечали за медицинскую часть материалов."
  ],
  [
   "Видеограф и продакшен",
   "Снимали выступления, интервью и отзывы участников."
  ],
  [
   "Специалист по контенту",
   "Готовил материалы о программе и спикерах."
  ],
  [
   "SMM-менеджер",
   "Вёл социальные сети конгресса."
  ],
  [
   "Интернет-маркетолог",
   "Работал с каналами привлечения и воронкой регистрации."
  ],
  [
   "Таргетолог",
   "Настраивал рекламу в социальных сетях."
  ],
  [
   "Специалист по Яндекс Директу",
   "Вёл кампании контекстной рекламы."
  ],
  [
   "PR-менеджер",
   "Отвечал за публикации в медиа."
  ],
  [
   "Менеджер по работе с блогерами и врачами",
   "Договаривался с экспертами о сотрудничестве и размещениях."
  ]
 ]
};
for(const [idx,i] of order.entries()){
 const scene=scenes[i], key=scene.id;
 const [period,number,unit,task,role,team,teamLabel='Команда']=profiles[key];
 const head=document.createElement('section');
 head.className='projectBrief';
 head.setAttribute('aria-label','О проекте');
 const metric=number.length>16?'longValue':'';
 const scope=key==='cases'?'<dl class="deptRoles">'+[
 ['Маркетинг','Реклама, поисковое продвижение и соцсети'],
 ['Арт-дирекция','Визуальный стиль брендов и макеты'],
 ['Разработка','Фронтенд и бэкенд сайтов и приложений'],
 ['Контент','Тексты, публикации и карточки товаров'],
 ['Фото и видео','Съёмки, обработка фотографий и монтаж']
 ].map(([name,value])=>'<div><dt>'+name+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>':'';
 head.innerHTML='<div class="briefDate"><span>'+String(idx+1).padStart(2,'0')+' / '+order.length+'</span>'+period+'</div><h2 class="projectHeadline">'+headlines[i]+'</h2>'+
 '<div class="briefFacts"><div class="briefMetric"><strong class="'+metric+'">'+number+'</strong><span>'+unit+'</span></div>'+
 [['Задача',task],['Моя роль',role],[teamLabel,team]].map(([label,copy])=>'<div><h4>'+label+'</h4><p>'+copy+'</p></div>').join('')+'</div>'+scope;
 if(rosters[key]){
 const more=document.createElement('details');
 more.className='teamRoles';
 more.innerHTML='<summary>Кто за что отвечал</summary><dl class="deptRoles">'+rosters[key].map(([job,work])=>'<div><dt>'+job+'</dt><dd>'+work+'</dd></div>').join('')+'</dl>';
 head.append(more)
 }
 scene.prepend(head);
}
let list=order,fan=false,index=0,current=-1,from=null;
const wrap=(k,n)=>(k%n+n)%n;
const cards=arc.map((a,i)=>{
 const art=a.innerHTML;
 a.className='tile';a.title=headlines[i]||names[i];a.setAttribute('aria-label',a.title);
 a.innerHTML='<div class="art">'+art+(videos.includes(i)?'<span class="watch">▶</span>':'')+'</div><div class="tileName">'+(headlines[i]||names[i])+' ↗</div><div class="info">'+(dates[i]||'')+'</div>';
 const media=a.querySelector('img');
 if([0,7].includes(i)){
 const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.poster=media.src;v.dataset.video=i===0?'martinex.mp4':'event.mp4';v.preload='none';media.replaceWith(v);moving.push(v);view.observe(v)
 }else if([12,23].includes(i)){
 media.dataset.anim='motion'+({12:1,23:3})[i]+'.png';media.dataset.still=media.src;moving.push(media);view.observe(media);
 }
 a.style.order=order.indexOf(i);
 a.draggable=false;return {a,art}
});
cards.forEach(({a},i)=>{a.hidden=!order.includes(i)});order.forEach(i=>grid.append(cards[i].a));
$('.arc').remove();

const caseRange=$('#caseRange'),caseRangeLabel=$('#caseRangeLabel'),openSelected=$('#openSelectedCase');
function syncCaseScrubber(){
 const max=Math.max(0,list.length-1);
 caseRange.max=String(max);
 index=Math.min(index,max);
 caseRange.value=String(index);
 caseRangeLabel.textContent=list.length?(index+1)+' / '+list.length:'0 / 0';
 cards.forEach(({a})=>a.classList.remove('scrubSelected'));
 if(list.length)cards[list[index]]?.a.classList.add('scrubSelected');
 const name=headlines[list[index]]||names[list[index]]||'';
 $('#caseChoice').textContent=name;
 caseRange.setAttribute('aria-valuetext',(index+1)+' из '+list.length+' — '+name);
 caseRange.disabled=list.length<2;
 openSelected.disabled=!list.length;
}
caseRange.addEventListener('input',()=>{
 index=Number(caseRange.value);syncCaseScrubber();paint();
});
openSelected.addEventListener('click',()=>{
 const selected=list[index];
 if(selected!==undefined)openCase(selected,openSelected);
});
syncCaseScrubber();

function mini(){const pool=list.includes(current)?list:order,pos=pool.indexOf(current);spread.textContent=pos<0?'Проекты':(pos+1)+' / '+pool.length}
function openCase(i,source,route=true){

 pauseClips();const first=!reader.open;
 if(first)from=source;
 if(route)history[first?'pushState':'replaceState']({project:first||!!history.state?.project},'',arc[i].hash);
 current=parentOf(i);if(list.includes(current)){index=list.indexOf(current);syncCaseScrubber()}
 scenes.forEach((s,k)=>s.hidden=parentOf(k)!==current);
 $('#caseTitle').textContent=names[current];mini();
 if(first)reader.showModal();
 reader.scrollTop=0;
 const target=location.hash==='#design'?$('#design'):scenes[i];
  pages.scrollTop=0;
 const align=()=>{if(reader.open&&current===parentOf(i)&&!target.hidden)pages.scrollTop+=target.getBoundingClientRect().top-pages.getBoundingClientRect().top};
 align();
 if(i===current&&location.hash!=='#design')pages.scrollTop=0;
 if(i!==current||location.hash==='#design')document.fonts.ready.then(align);
  moving.filter(t=>t.closest('.tiles')).forEach(sync);
 if(!stop&&first){
 reader.animate([{transform:'translateY(12px) scale(.985)',opacity:0},{transform:'none',opacity:1}],{duration:240,easing:'cubic-bezier(.15,.83,.21,1)'});
 }
}
function shut(){
 if(!reader.open)return;
 if($('#igView').open)$('#igView').close();if($('#artView').open)$('#artView').close();if(player.open)player.close();if(dialog.open)dialog.close();
 pauseClips();reader.close();scenes.forEach(s=>s.hidden=true);
 moving.filter(t=>t.closest('.tiles')).forEach(sync);
 from?.focus({preventScroll:true});current=-1
}
function showCatalog(){
 const i=current;
 shut();
 history.replaceState(null,'','#catalog');
 if(list.includes(i)){index=list.indexOf(i);if(!fan)arc[i].scrollIntoView({block:'center',behavior:'instant'})}
 if(fan||!list.includes(i)||scrollY<catalog.offsetTop)catalog.scrollIntoView({behavior:'instant'});
 paint()
}
function exitCase(){if(history.state?.project)history.back();else showCatalog()}
$('#closeCase').onclick=exitCase;
$('#leave').onclick=showCatalog;
reader.oncancel=e=>{e.preventDefault();exitCase()};
function route(){
 const i=lookup(location.hash);
 if(i>=0)openCase(i,null,false);
 else{shut();if(/^#(folder-|all-projects|videos)/.test(location.hash))showCatalog();else if(location.hash==='#top')scrollTo(0,0)}
}
addEventListener('popstate',route);
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 const i=lookup(a.hash);
 if(i>=0){e.preventDefault();if(a.hash==='#design'){history.replaceState(history.state,'','#design');openCase(i,a,false)}else openCase(i,a)}
 else if(['#catalog','#top'].includes(a.hash)){
 e.preventDefault();if(a.hash==='#catalog'){showCatalog();return}shut();history.replaceState(null,'',a.hash);$(a.hash).scrollIntoView({behavior:stop?'instant':'smooth'})
 }
});
function step(dir){
 if(reader.open){
 const pool=list.includes(current)?list:order;
 openCase(pool[wrap(pool.includes(current)?pool.indexOf(current)+dir:dir>0?0:-1,pool.length)],$('.mini'),true)
 }else{index=wrap(index+dir,list.length);syncCaseScrubber();paint()}
}
for(const bar of all('.mini,.flip')){
 bar.firstElementChild.onclick=()=>step(-1);bar.lastElementChild.onclick=()=>step(1)
}
$('.pick').onclick=e=>openCase(list[index],e.currentTarget);
document.addEventListener('keydown',e=>{
 if($("#igView").open||$("#artView").open||dialog.open||player.open||e.target.matches('video,input')||(!reader.open&&!fan))return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
});
for(const el of [grid,spread,pages]){
 let touch;
 el.addEventListener('touchstart',e=>{touch=e.touches.length===1&&!e.target.closest("video,iframe,input,textarea,.clinicStrip")&&e.touches[0].clientX>22&&e.touches[0].clientX<innerWidth-22?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
 if(!touch||(!fan&&el===grid)||e.touches.length)return;
 const dx=e.changedTouches[0].clientX-touch.clientX;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.clientY)*1.5)step(dx<0?1:-1)
 },{passive:true})
}
$('#mode').onclick=()=>{fan=!fan;refresh()};
function refresh(){
 catalog.classList.toggle('stack',fan);$('.flip').hidden=!fan;$('#mode').textContent=fan?'Сетка':'Веер';
 cards.forEach(({a},i)=>{a.hidden=!list.includes(i);a.style.order=list.indexOf(i)});
 catalog.scrollIntoView({behavior:'instant'});paint();
 syncCaseScrubber()
}
function paint(){
 line.style.transform='scaleX('+clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';
 grid.classList.add('landed');
 list.forEach((i,j)=>{
 const a=arc[i],size=a.offsetWidth;
 let dx=0,dy=0,s=1,angle=0,z=1,alpha=1;
 if(fan){
 const k=wrap(j-index+Math.floor(list.length/2),list.length)-Math.floor(list.length/2);if(Math.abs(k)>2){a.style.transform='scale(.1)';a.style.opacity='0';a.inert=true;return}
 dx=k*size*.61;dy=Math.abs(k)*size*.103;angle=k*9;s=1-Math.abs(k)*.11;z=10-Math.abs(k);alpha=Math.abs(k)>2?0:1;
 }
 a.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotate('+angle+'deg) scale('+Math.max(.05,s)+')';
 a.style.zIndex=Math.round(z);a.style.opacity=alpha;a.inert=alpha<.05;
 });
 grid.style.setProperty('--label',fan?0:1);
 if(fan)$('.pick').textContent=names[list[index]]+' ↗';
}
let queued=false;
function requestPaint(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paint()})}}
addEventListener('scroll',requestPaint,{passive:true});addEventListener('resize',requestPaint);
reduced.addEventListener('change',requestPaint);
new ResizeObserver(requestPaint).observe(grid);
scenes.forEach(s=>s.hidden=true);
paint();route();
if(location.hash==='#catalog')catalog.scrollIntoView();

function portfolioMotion(){
 const track=$('.sequence'),intro=$('.workIntro'),key=$('.workIndex'),title=cover.querySelector('h1'),job=$('.profession'),cue=$('.scrollCue'),horizon=$('.horizon');
 const projects=[31,12,20,7,5,21,0,2,8,6,14,24,30,13,22,23];
 const strip=projects.map(i=>{
   const a=document.createElement('a');a.href=arc[i].hash;a.tabIndex=-1;a.innerHTML=cards[i].art;
   track.append(a);return a
 });
 ['Реформа','GERnétic','MARTINEX','Shop.MARTINEX','Китай','Премия ENTERESTET'].forEach((label,k)=>{
 const a=document.createElement('a');a.textContent=label+' ↗';a.href=strip[k+4].hash;key.append(a)
 });
 const gate=$('.catalogGate'), bioText=$('.aboutPanelBody p');
 const words=bioText.textContent.split(' ').map(word=>{const el=document.createElement('span');el.textContent=word+' ';return el});
 bioText.replaceChildren(...words);
 const path=[[-.42,.68,.18,-72,-47],[-.37,.43,.22,-62,-40],[-.30,.27,.25,-53,-31],[-.21,.14,.29,-41,-21],[-.10,.067,.34,-26,-11],[.04,.02,.43,-10,-4],[.2,0,.54,16,2],[.4,.007,.68,36,6],[.6,.035,.78,56,8],[.87,.05,.92,77,5],[.66,.044,1,55,2],[.35,.043,.94,25,0],[.025,.04,1,0,0],[-.31,.04,.96,-25,0],[-.6,.04,.83,-50,0],[-.85,.04,.7,-70,0]];
 function ribbon(f){
  const u=Math.min(14.999,Math.max(0,f)),i=Math.floor(u),a=u-i;
  return path[i].map((v,k)=>{
   const b=path[i+1][k],l=path[Math.max(0,i-1)][k],r=path[Math.min(15,i+2)][k];
   return v+.5*a*(b-l+a*(2*l-5*v+4*b-r+a*(3*(v-b)+r-l)))
  })
 }
 const start=performance.now(),mix=(a,b,t)=>a+(b-a)*t;
 let raf=0,progress=0,clock=0,before=start,hover=false;
 track.onpointerover=()=>hover=true;track.onpointerout=()=>hover=false;
 function frame(now){
 raf=0;
 const h=cover.offsetHeight,w=cover.clientWidth,small=w<=760,base=strip[0].offsetWidth||1;
 const target=clamp(scrollY/Math.max(1,opening.offsetHeight-h));
 const dt=Math.min(60,now-before);before=now;
 if(!hover||target>.65||clock<6)clock+=dt*.001;
 progress+= (target-progress)*(1-Math.exp(-dt/68));
 if(Math.abs(target-progress)<.0005||scrollY>=opening.offsetHeight-h)progress=target;
 const p=progress, ramp=(a,b)=>ease((p-a)/(b-a)),diag=ramp(.12,.32),focus=ramp(.32,.44),row=ramp(.46,.61),dark=ramp(.65,.82),tunnel=ramp(.67,.95);
 const t=stop?0:clock;
 const caption=diag*(1-row);
 key.inert=caption<.8;key.style.opacity=intro.style.opacity=caption;
 horizon.style.opacity=gate.style.opacity=row*(1-dark);
 gate.inert=row*(1-dark)<.6;
 const active=Math.min(5,Math.floor(clamp((p-.25)/.29)*6));
 for(let k=0;k<key.children.length;k++)key.children[k].classList.toggle('hot',k===active);
 words.forEach((word,k)=>word.style.opacity=stop?1:.41+.59*ease((p-.77)*5.7-k/words.length+.075));
 document.body.classList.toggle('night',p>.735);
 title.style.opacity=job.style.opacity=1-ramp(.06,.22);
 title.style.filter='blur('+(Math.sin(Math.PI*ramp(.06,.22))*10)+'px)';
 cover.style.setProperty('--out',ramp(.06,.22));
 cue.style.opacity=1-ramp(0,.08);
 const reveal=stop?1:ramp(.75,.99);
 const bio=$('.aboutPanelBody');
 bio.style.opacity=.15+.85*reveal;
 bio.style.transform='translateY('+((1-reveal)*52)+'px)';
 $('.aboutStats').style.transform='translateY('+((1-reveal)*55)+'px)';
 cover.style.backgroundColor='rgb('+[246-237*dark,243-232*dark,235-217*dark].join(',')+')';
 track.style.background='radial-gradient(circle at 54% 50%,rgba(75,121,255,'+dark*.87+'),transparent 45%)';
 strip.forEach((a,i)=>{
   const d=i-7.5,n=Math.abs(d),side=Math.sign(d);
   const phase=clock*4.85-i,rest=ease((clock-4.9)/1.3);
   const [px,py,ps,pr,pt]=ribbon(phase);
   const phi=d*Math.PI/8+t*.28+p*12,depth=(1+Math.cos(phi))*.5;
   const enter=mix(mix(ease(phase*1.6)*(1-ease(phase-14)),1,rest),1,diag);
   const lift=ramp(0,.115);
   let x=w*mix(px,Math.sin(phi)*(small?.65:.55),rest);
   let y=h*mix(py,(small?.24:.308)-.082*(1-depth)+.012*Math.sin(2*phi)-lift*.28,rest);
   let s=mix(ps,(.2+.22*depth)*(1+lift),rest),ry=mix(pr,-Math.sin(phi)*54,rest),rz=mix(pt,-7*(1-depth),rest),z=mix(phase*4,depth*80,rest);
   const center=n<2;
   let gap=.067+(n-.5)*.063;
   let X=side*gap*w,Y=-side*gap*h*(small?.66:1);
   let S=small?.46:.55,R=-side*56,Z=side*10;
   if(center){
    X=mix(X,(i%2?1:-1)*w*(small?.21:.109),focus);
    Y=mix(Y,(i<8?-1:1)*w*(small?.135:.071),focus);
    S=mix(S,w*(small?.394:.21)/base,focus);R*=1-focus;Z*=1-focus;
   }else{X+=side*focus*w*.08;Y-=side*focus*h*.07}
   const blend=(v,b,c,f)=>mix(mix(mix(v,b,diag),c,row),f,tunnel);
   const k=n/7.5,theta=i*Math.PI/4+t*.25+4*p+(i>=8?.4:0),radius=Math.min(w,h)*((i>=8?.48:.272)+.065*Math.cos(t*.56+i*.05)+.24*(1-tunnel));
   x=blend(x,X,side*w*(.023*k+.54*Math.pow(k,1.66)),Math.cos(theta)*radius+w*.04);
   y=blend(y,Y,h*.026*Math.sin(k*3+t*.6),Math.sin(theta)*radius);
   s=blend(s,S,w/base*(.018+.12*k),radius*.64/base);
   ry=blend(ry,R,side*18,0);rz=blend(rz,Z,0,((i*Math.PI/4+3.8+(i>=8?.4:0))*180/Math.PI+90)%360+(theta-i*Math.PI/4-3.8-(i>=8?.4:0))*180/Math.PI);
   z=mix(z,center?100:30-n,diag);
   a.style.zIndex=Math.round(z);
   a.style.opacity=enter*(1-tunnel*.36);
   a.style.pointerEvents=dark>.12||enter<.8||clock<5.9&&p<.12?'none':'auto';
   a.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,0) perspective(850px) rotateZ('+rz+'deg) rotateY('+ry+'deg) scale('+s+')';
 });
 if(!stop&&!document.hidden&&!reader.open&&scrollY<opening.offsetHeight)wake()
 }
 function wake(){if(!raf)raf=requestAnimationFrame(frame)}
 addEventListener('scroll',wake,{passive:true});addEventListener('resize',wake);reader.addEventListener('close',wake);document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);
 wake()
}
portfolioMotion();
const riseObserver=new IntersectionObserver(entries=>{
 entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting||fan||stop)return;
 riseObserver.unobserve(target);
 target.firstElementChild.animate([{transform:'translateY(38px) scale(.93)',opacity:.1},{transform:'none',opacity:1}],{duration:570,delay:(list.indexOf(arc.indexOf(target))% (innerWidth>=1200?4:2))*55,fill:'backwards',easing:'cubic-bezier(.18,.76,.32,1)'})
 })
},{threshold:.03});
arc.forEach(a=>riseObserver.observe(a));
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

function pauseClips(except){for(const v of all('.userClip'))if(v!==except)v.pause()}
document.addEventListener('play',e=>{if(e.target instanceof HTMLVideoElement&&!e.target.muted)pauseClips(e.target)},true);
const talkBtn=$('#loadTalk');
talkBtn.onclick=async()=>{
 const v=talkBtn.previousElementSibling;
 talkBtn.disabled=true;talkBtn.textContent='Загружаем видео…';
 try{
 const parts=await Promise.all([0,1].map(async n=>{const r=await fetch('media/clip-04.'+n+'.bin');if(!r.ok)throw Error();return r.arrayBuffer()}));
 v.src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));v.controls=true;talkBtn.hidden=true;
 if(reader.open&&!v.closest('.chapter').hidden)v.play().catch(()=>{});
 }catch{talkBtn.disabled=false;talkBtn.textContent='Загрузить ещё раз'}
};
const topics=["Маркетинговые исследования","SMM, блогеры и PR","Фото- и видеопродакшн","Привлечение и реклама","Управление клиентами","E-com"];
const byProject={"walten":[5,3],"reputation":[0,1],"paid-strategy":[3,5],"clinic-audit":[0,4],"congress-study":[0,1],"clinic-position":[0,4],
 "cases": [
  1,
  2,
  3
 ],
 "shop": [
  5
 ],
 "crm": [
  4
 ],
 "performance": [
  3,
  1
 ],
 "clinic": [
  3
 ],
 "awards": [
  1
 ],
 "event": [
  2,
  1
 ],
 "world": [
  5
 ],
 "georgia": [
  5
 ],
 "research": [
  0
 ],
 "media": [
  1,
  2
 ],
 "speakers": [
  1,
  2
 ],
 "reels": [
  2,
  1
 ],
 "stop-beauty-bullying": [
  1,
  2
 ],
 "basket": [
  5
 ],
 "bitrix": [],
 "mesaltera": [
  2,
  1
 ],
 "gernetic": [
  1,
  2
 ],
 "new-year": [
  1
 ],
 "hyalrepair": [
  2,
  1
 ],
 "mikhailova": [
  1,
  2
 ],
 "gloria-search": [
  3
 ],
 "gloria-social": [
  1,
  3
 ],
 "gloria-events": [
  3,
  1
 ],
 "igenica": [
  0
 ],
 "loyalty": [
  4,
  5
 ],
 "carousel": [
  4,
  5
 ],
 "congress": [
  3,
  4
 ],
 "beauty-days": [
  3
 ],
 "press": [
  1
 ],
 "integrations": [
  5
 ]
};
const chosen=new Set(),tagsFor=i=>byProject[scenes[i].id];
const filters=$('.topics');
const totalLabel=$('#projectCount');totalLabel.setAttribute('aria-live','polite');
for(const i of order){
 if(!tagsFor(i).length)continue;
 const chips=document.createElement('div');chips.className='topicLabels';
 for(const id of tagsFor(i)){const tag=document.createElement('span');tag.textContent=topics[id];chips.append(tag)}
 arc[i].append(chips);scenes[i].querySelector('.projectBrief').append(chips.cloneNode(true));
}
['Все',...topics].forEach((name,n)=>{
 const btn=document.createElement('button');btn.type='button';btn.textContent=name;btn.setAttribute('aria-pressed',String(!n));filters.append(btn);
 btn.onclick=()=>{
 if(!n)chosen.clear();else if(chosen.has(n-1))chosen.delete(n-1);else chosen.add(n-1);
 list=chosen.size?order.filter(i=>tagsFor(i).some(t=>chosen.has(t))):order;
 index=0;totalLabel.textContent=chosen.size?'Выбрано '+list.length+' из '+order.length:'Все проекты · '+order.length;
 [...filters.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k?chosen.has(k-1):!chosen.size)));
 refresh()
 }
});
paint();
