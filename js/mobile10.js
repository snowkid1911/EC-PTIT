(()=>{
 const one=s=>document.querySelector(s),main=one('#main'),menu=one('#accountMenu'),viewer=one('#viewer10');
 const small=matchMedia('(max-width:760px)');
 let installEvent,folded=false,scale=1;
 function button(label,action,cls=''){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=action;return b;
 }
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./ec-sw.js').catch(()=>{});
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
 window.addEventListener('appinstalled',()=>{installEvent=null;one('#install10')?.remove()});
 async function install(){
  menu.closest('details').open=false;
  if(installEvent){
   const event=installEvent;installEvent=null;
   try{await event.prompt();return}catch{}
  }
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  showModal('<div class="stack"><h2>Cài Ôn thi EC</h2><p>'+(apple?'Mở trang trong Safari, nhấn Chia sẻ, chọn Thêm vào Màn hình chính rồi nhấn Thêm.':'Mở trang trong Chrome hoặc Edge. Trong menu trình duyệt, tìm Cài đặt ứng dụng hoặc Thêm vào màn hình chính. Nếu không có, hãy dùng dấu trang.')+'</p><p class="muted">Cần kết nối mạng để học và đồng bộ.</p><button class="btn" data-action="close-modal">Đóng</button></div>');
 }
 function account(){
  if(!menu.children.length||one('#install10')||navigator.standalone||matchMedia('(display-mode:standalone)').matches)return;
  const b=button('Cài Ôn thi EC',install);b.id='install10';menu.append(b);
 }
 new MutationObserver(account).observe(menu,{childList:true});
 window.addEventListener("keydown",e=>{if(viewer.open)e.stopPropagation()},true);
 const picture=viewer.querySelector('img'),pane=viewer.querySelector('section');
 function zoom(n){scale=Math.max(1,Math.min(6,n));picture.style.width=scale*100+'%'}
 const controls=viewer.querySelectorAll('button');
 controls[0].onclick=()=>zoom(scale-1);controls[1].onclick=()=>zoom(scale+1);controls[2].onclick=()=>viewer.close();
 function openPicture(img){
  picture.src=img.src;zoom(2);viewer.showModal();pane.scrollTo(0,0);
 }
 function enhance(){
  const route=document.body.dataset.page;
  const section=({subject:'subjects',exam:'subjects',quiz:'subjects',essay:'subjects',lab:'code',mock:'code',resources:'curriculum',result:'history',saved:'history',wrong:'history'})[route]||route;
  for(const a of document.querySelectorAll('#dock10 a')){
   if(a.hash==='#'+section)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  const aside=main.querySelector('.practice-side');
  if(aside&&!aside.querySelector('.qToggle10')){
   const list=aside.querySelector('.qnav');
   const toggle=button('',()=>{folded=!folded;update()},'qToggle10');
   function update(){aside.classList.toggle('fold10',folded);toggle.textContent=folded?'Hiện danh sách câu':'Thu gọn danh sách';toggle.setAttribute('aria-expanded',String(!folded))}
   list.before(toggle);update();
   const cur=list.querySelector('.current');if(cur&&!folded&&small.matches)list.scrollTop=cur.offsetTop-list.offsetTop-40;
  }
  if(!aside)folded=false;
  for(const img of main.querySelectorAll('.math-paper img')){
   if(img.dataset.zoom)continue;
   img.dataset.zoom='true';img.onclick=()=>{if(small.matches)openPicture(img)};
   img.after(button('Phóng to đề',()=>openPicture(img),'zoom10'));
  }
  const box=one('#editBox');
  if(box&&!one('.keybar10')){
   const bar=document.createElement('div');bar.className='keybar10';bar.setAttribute('aria-label','Phím lập trình');
   for(const k of ['Tab',';','{','}','(',')','[',']','<','>','=','+','-','*','/','&','|','"','#']){
    const b=button(k,()=>{const cm=box.querySelector('.CodeMirror')?.CodeMirror;if(!cm||cm.getOption('readOnly'))return;cm.focus();cm.replaceSelection(k==='Tab'?'    ':k,'end','+input')});
    b.onmousedown=e=>e.preventDefault();bar.append(b);
   }
   box.before(bar);
  }
 }
 new MutationObserver(enhance).observe(main,{childList:true});
 document.addEventListener('focusin',e=>document.body.classList.toggle('keyboard10',e.target.matches('input,textarea,[contenteditable=true]')));
 document.addEventListener('focusout',()=>document.body.classList.remove('keyboard10'));
 document.addEventListener('click',e=>{
  if(small.matches&&e.target.closest('[data-action="next"],[data-action="prev"],[data-action^="jump:"]'))requestAnimationFrame(()=>window.scrollTo(0,0));
 });
})();
