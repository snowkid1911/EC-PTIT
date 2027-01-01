const ecPerf=(()=>{
 const ready=new Set(),requests=new Map(),subjects=new Set(EC_BOOT.questions.map(q=>q.subject));
 const modules=['codemirror','clike','matchbrackets','closebrackets'].map(k=>'js/vendor/'+k+'.js');
 const labStyles=['css/codemirror.css','css/material-palenight.css'];
 const load=src=>{
   if(!requests.has(src)){
    const isCss=src.endsWith('.css');
    const item=document.createElement(isCss?'link':'script');
    if(isCss){item.rel='stylesheet';item.href=src;}else{item.src=src;item.async=false;}
    requests.set(src,new Promise((ok,fail)=>{
      item.onload=()=>{ready.add(src);ok()};
      item.onerror=()=>{requests.delete(src);item.remove();fail(Error(src))};
      document.head.append(item);
    }));
   }
   return requests.get(src);
 };
 const loadSubjects=ids=>{
   const list=(ids&&ids.length?ids:[...subjects]).filter(k=>subjects.has(k)).map(k=>'js/bank9/'+k+'.js');
   const missing=list.filter(k=>!ready.has(k));
   return missing.length?Promise.all(missing.map(load)):Promise.resolve();
 };
 const hasSubject=id=>!id||ready.has('js/bank9/'+id+'.js');
 let seq=0;
 function guard(route,id,again){
   const n=++seq, needs=[];
   let ids=[];
   if(route==='subject'||route==='essay')ids=[id];

   else if(['search'].includes(route)||(route==='admin'&&ecAdmin.menu()))ids=[...subjects];
   else if(['wrong','saved'].includes(route)){
     const set=new Set(db[route]);ids=[...new Set(db.questions.filter(q=>set.has(q.id)).map(q=>q.subject))];
   }
   for(const k of ids)if(subjects.has(k))needs.push('js/bank9/'+k+'.js');
   if(['mock','lab'].includes(route))needs.push('js/bank9/tasks.js');
   if(route==='lab')needs.push(...labStyles,...modules);
   const missing=needs.filter(k=>!ready.has(k));if(!missing.length)return false;
   const main=document.getElementById('main');
   main.innerHTML='<div class="loading" role="status">Đang tải nội dung…</div>';
   Promise.all(missing.map(load)).then(()=>{if(n===seq)again()},()=>{
     if(n!==seq)return;
     main.innerHTML='<div class="card stack">Chưa tải được nội dung. Hãy kiểm tra mạng.<button class="btn">Thử lại</button></div>';
     main.querySelector('button').onclick=again;
   });
   return true;
 }
 function fill(rows){
   const map=new Map(rows.map(q=>[q.id,q]));
   for(const list of [EC_BOOT.questions,db.questions])for(const q of list){
     if(map.has(q.id)&&!Object.hasOwn(q,'text'))Object.assign(q,map.get(q.id));
   }
 }
 function tasks(rows){for(const t of rows)Object.assign(problems.get(t.id),t)}

 async function prepare(rows){
 const keys=new Set(rows.filter(q=>subjects.has(q.subject)&&!Object.hasOwn(q,'text')).map(q=>q.subject));
 await Promise.all([...keys].map(k=>load('js/bank9/'+k+'.js')));
 if(rows.some(q=>!Object.hasOwn(q,'text')))throw Error('missing question');
 }
 return {guard,fill,tasks,loadSubjects,hasSubject,prepare};
})();
