// Each change is tracked by item, so a stale device never replaces an entire list.
const ecSync = (() => {
 const tables = {
  saved:['favorites','question_id'], wrong:['wrong_answers','question_id'],
  history:['exam_results','id'], runs:['submissions','id']
 };
 const uuid=/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
 let previous=new Map(), pending=new Map(), timer, active, pulling, uid, loaded=false, lastPull=0;
 let status='Đang kết nối…';
 function notify(text){
   status=text;
   document.querySelectorAll('[data-ec-status]').forEach(n=>n.textContent=status);
 }
 function collect(s){
   const m=new Map();
   for(const name of ['saved','wrong'])for(const id of s[name]||[])m.set(name+':'+id,true);
   for(const h of s.history||[])if(uuid.test(h.id)&&h.total>0)m.set('history:'+h.id,h);
   for(const r of s.runs||[])if(uuid.test(r.id))m.set('runs:'+r.id,r);
   return m;
 }
 function mark(s){
   const next=collect(s);
   for(const k of new Set([...previous.keys(),...next.keys()])){
     if(next.has(k)!==previous.has(k))pending.set(k,crypto.randomUUID());
   }
   previous=next;
   s.ecPending=[...pending];
   s.ecOwner=uid;
 }
 function save(s){
   mark(s);
   localStorage.setItem(authStorageKey('ptit-study-hub-v1'),JSON.stringify(s));
   if(pending.size){
     notify('Đang chờ lưu…');clearTimeout(timer);timer=setTimeout(push,550);
   }
 }
 async function request(q){
   const {data,error}=await q.abortSignal(AbortSignal.timeout(12000));
   if(error)throw error;
   return data;
 }
 async function read(name){
   const [table,key]=tables[name], rows=[];
   for(let i=0;;i+=100){
     const batch=await request(ecClient.from(table).select(name==='runs'?'id,problem_id,language,result,created_at':'*').eq('user_id',uid).order(key).range(i,i+99));
     for(const row of batch){
       if(row.user_id && row.user_id!==uid)throw Error('Sai tài khoản');
       if(name==='history'){
         if(Array.isArray(row.answers?.items))rows.push({...row.answers,id:row.id,correct:row.correct,total:row.total});
       }else if(name==='runs'){
         rows.push({id:row.id,problem:row.problem_id,lang:row.language,date:Date.parse(row.created_at),label:row.result?.label||'Đã chạy',passed:!!row.result?.passed});
       }else rows.push(row[key]);
     }
     if(batch.length<100)return rows;
   }
 }
 async function start(){
   uid=authUser().id;
   const s=EC_BOOT.study||{questions:[],subjects:[]};
   if(s.ecOwner===uid){
     pending=new Map(s.ecPending||[]);
     previous=collect(s);
   }
   mark(s);
   try{
     const names=Object.keys(tables);
     const lists=await Promise.all(names.map(read));
     const merged=collect(Object.fromEntries(names.map((n,i)=>[n,lists[i]])));
     for(const key of pending.keys()){
       if(previous.has(key))merged.set(key,previous.get(key));else merged.delete(key);
     }
     for(const name of names)s[name]=[];
     for(const [key,val] of merged){
       const i=key.indexOf(':'),name=key.slice(0,i);
       s[name].push(val===true?key.slice(i+1):val);
     }
     for(const list of [s.history,s.runs])list.sort((a,b)=>b.date-a.date);
     for(const r of s.runs)if(r.passed && /^[\w.-]+$/.test(r.problem)){
       (s.checkedCode??={})[r.problem]=Math.max(s.checkedCode[r.problem]||0,r.date);
       (s.dailyCodes??={})[new Date(r.date).toLocaleDateString('sv-SE')+'|'+r.problem]=true;
     }
     previous=merged;loaded=true;lastPull=Date.now();
     notify('Đã đồng bộ');
   }catch{notify('Chưa tải được · Thử lại khi có mạng')}
   EC_BOOT.study=s;
   try{save(s)}catch{notify('Bộ nhớ trình duyệt đầy')}
 }
 function row(name,id,value){
   if(name==='history')return {user_id:uid,id,subject_id:String(value.items[0]?.q?.subject||'mixed'),correct:value.correct,total:value.total,answers:value,created_at:new Date(value.date).toISOString()};
   if(name==='runs')return {user_id:uid,id,problem_id:value.problem,language:value.lang,source_code:value.src,result:{label:value.label,passed:value.passed},created_at:new Date(value.date).toISOString()};
   return {user_id:uid,question_id:id};
 }
 async function flush(){
   try{
     while(pending.size){
       if(authUser()?.id!==uid)throw Error();
       const group=[...pending.keys()][0].split(':')[0], [table,field]=tables[group];
       const put=previous.has([...pending.keys()][0]);
       const batch=[...pending].filter(([k])=>k.startsWith(group+':')&&previous.has(k)===put).slice(0,group==='history'?4:25);
       const ids=batch.map(([k])=>k.slice(group.length+1));
       if(put){
         const rows=batch.map(([k],i)=>row(group,ids[i],previous.get(k)));
         await request(ecClient.from(table).upsert(rows,{onConflict:field==='id'?'id':'user_id,question_id'}));
       }else await request(ecClient.from(table).delete().eq('user_id',uid).in(field,ids));
       const storageKey=authStorageKey('ptit-study-hub-v1');
       const cached=JSON.parse(localStorage.getItem(storageKey));
       const saved=new Map(cached.ecPending||[]);
       for(const [k,token] of batch){
         if(saved.get(k)===token)saved.delete(k);
         if(pending.get(k)===token){
           pending.delete(k);
           if(group==='runs'&&previous.has(k))delete previous.get(k).src;
         }
       }
       cached.ecPending=[...saved];
       for(const r of cached.runs||[])if(!saved.has('runs:'+r.id))delete r.src;
       localStorage.setItem(storageKey,JSON.stringify(cached));
     }
     if(loaded)notify('Đã đồng bộ');
     else notify('Tải lại để nhận dữ liệu');
     return true;
   }catch{notify('Chưa đồng bộ · Bấm để thử lại');return false}
 }
 function push(){
   clearTimeout(timer);
   if(!active)active=flush().finally(()=>{active=null});
   return active;
 }
 function menu(){
   return authUser()?'<button type="button" data-sync-now><b>Đồng bộ ngay</b><br><small data-ec-status>'+status+'</small></button>':'';
 }
 function log(t,language,src,label,passed){
   if(!authUser())return;
   (db.runs??=[]).unshift({id:crypto.randomUUID(),problem:t.id,lang:language,src,date:Date.now(),label,passed});
   persist();
 }
 function historyHTML(){
   if(!authUser())return '';
   return '<details class="card stack"><summary style="cursor:pointer;font-weight:700">Lịch sử chạy C/C++ ('+(db.runs||[]).length+')</summary>'+
    ((db.runs||[]).map(r=>`<div class="rowitem"><div><b>${esc(r.problem)} · ${r.lang==='cpp'?'C++':'C'}</b><p>${esc(r.label)} · ${new Date(r.date).toLocaleString('vi-VN')}</p></div><button class="btn secondary compact" data-run-src="${esc(r.id)}">Xem mã</button></div>`).join('')||'<p>Chưa có lần chạy nào.</p>')+'</details>';
 }
 document.addEventListener('click',async e=>{
   if(!uid)return;
   const button=e.target.closest('[data-sync-now],[data-run-src]');
   if(!button)return;
   button.disabled=true;
   try{
     if(button.hasAttribute('data-sync-now')){
       if(await push())location.reload();else toast('Chưa gửi được dữ liệu. Hãy kiểm tra mạng.');
     }else{
       const r=db.runs.find(x=>x.id===button.dataset.runSrc);
       const src=r.src??(await request(ecClient.from('submissions').select('source_code').eq('user_id',uid).eq('id',r.id).single())).source_code;
       showModal(`<div class="stack"><h2>${esc(r.problem)}</h2><pre class="reviewCode">${esc(src)}</pre><button class="btn" data-action="close-modal">Đóng</button></div>`);
     }
   }catch{toast('Chưa tải được mã nguồn. Hãy thử lại.')}
   finally{button.disabled=false}
 });
 async function pull(){
   if(!uid||!loaded||pulling||active)return false;
   if(Date.now()-lastPull<30000)return false;
   pulling=true;
   try{
     const s=EC_BOOT.study;if(!s)return false;
     const names=Object.keys(tables);
     const lists=await Promise.all(names.map(read));
     const merged=collect(Object.fromEntries(names.map((n,i)=>[n,lists[i]])));
     for(const key of pending.keys()){
       if(previous.has(key))merged.set(key,previous.get(key));else merged.delete(key);
     }
     let changed=merged.size!==previous.size;
     if(!changed)for(const k of merged.keys())if(!previous.has(k)){changed=true;break}
     for(const name of names)s[name]=[];
     for(const [key,val] of merged){
       const i=key.indexOf(':'),name=key.slice(0,i);
       s[name].push(val===true?key.slice(i+1):val);
     }
     for(const list of [s.history,s.runs])list.sort((a,b)=>b.date-a.date);
     for(const r of s.runs)if(r.passed && /^[\w.-]+$/.test(r.problem)){
       (s.checkedCode??={})[r.problem]=Math.max(s.checkedCode[r.problem]||0,r.date);
       (s.dailyCodes??={})[new Date(r.date).toLocaleDateString('sv-SE')+'|'+r.problem]=true;
     }
     previous=merged;lastPull=Date.now();
     try{localStorage.setItem(authStorageKey('ptit-study-hub-v1'),JSON.stringify(s))}catch{}
     notify(pending.size?'Đang chờ lưu…':'Đã đồng bộ');
     if(changed && typeof render==='function' && !['#quiz','#lab'].includes(location.hash.split('/')[0]))render();
     return true;
   }catch{return false}finally{pulling=false}
 }
 window.addEventListener('online',()=>{if(uid&&pending.size)push();else if(uid)pull()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&uid&&pending.size)push();else if(!document.hidden&&uid)pull()});
 return {start,save,push,pull,menu,log,historyHTML};
})();
