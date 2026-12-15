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