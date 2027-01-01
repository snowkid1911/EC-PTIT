const ecAdmin=(()=>{
 let role='',rows=[],ready=false,base=[],tab='overview',selected='',editing='',search='',token=0;
 let accountPage=0;
 const table='ec_content_v8', owner=()=>role==='super_admin', allowed=()=>owner()||role==='admin';
 const valid=id=>/^[a-zA-Z0-9_.-]{1,120}$/.test(id);
 const mapRows=k=>rows.filter(r=>r.kind===k&&valid(r.id));
 const remote=id=>rows.some(r=>r.kind==='question'&&r.id===id);
 const safeUrl=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 async function query(q){
   const {data,error}=await q.abortSignal(AbortSignal.timeout(12000));
   if(error)throw Error(error.message||'Lỗi kết nối');return data;
 }
 async function load(){
   if(!ecClient)return;
   try{
    const all=[];
    for(let i=0;;i+=300){
     const batch=await query(ecClient.from(table).select('*').order('kind').order('id').range(i,i+299));
     all.push(...batch);if(batch.length<300)break;
    }
    rows=all;ready=true;
    if(authUser())role=(await query(ecClient.from('user_roles').select('role').eq('user_id',authUser().id).maybeSingle()))?.role||'student';
   }catch{role=''}
 }
 function apply(){
   base=db.subjects.map(x=>({...x}));
   const subjects=new Map(db.subjects.map(x=>[x.id,x])),questions=new Map(db.questions.map(x=>[x.id,x]));
   for(const {id,payload:p} of mapRows('subject')){
    if(p.hidden)subjects.delete(id);
    else if(typeof p.name==='string')subjects.set(id,{icon:'▤',desc:'',group:'EC PTIT',...subjects.get(id),id,name:p.name,code:String(p.code||'')});
   }
   for(const {id,payload:p} of mapRows('question')){
    if(p.hidden){questions.delete(id);continue}
    if(!valid(p.subject)||!subjects.has(p.subject)||!Array.isArray(p.options)||p.options.length!==4||![0,1,2,3].includes(p.answer))continue;
    questions.set(id,{id,type:'mcq',subject:p.subject,topic:String(p.topic||'Khác'),text:String(p.text),answer:p.answer,options:p.options.map(String),explanation:String(p.explanation||'')});
   }
   db.subjects=[...subjects.values()];db.questions=[...questions.values()].filter(q=>subjects.has(q.subject));
 }
 const localSubjects=()=>[...base,...db.subjects.filter(s=>!base.some(b=>b.id===s.id)&&!mapRows('subject').some(r=>r.id===s.id))];
 const menu=()=>allowed()?'<a href="#admin"><b>Quản trị</b></a>':'';
 const links=()=>mapRows('link').filter(r=>safeUrl(r.payload.url)).map(({payload:p})=>`<a class="card rowitem" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer">${esc(p.name)} ↗</a>`).join('');
 const send=({kind,title,message})=>query(ecClient.from('ec_reports_v8').insert({kind,title,message}));
 const btn=(label,act,id='',primary=false)=>`<button type="button" class="btn compact ${primary?'':'secondary'}" data-ad="${act}" data-key="${esc(id)}">${esc(label)}</button>`;
 const field=(title,key,value='',max=200,req=true)=>`<label>${title}<input name="${key}" value="${esc(value)}" maxlength="${max}" ${req?'required':''}></label>`;
 const txt=(title,key,value='',req=true)=>`<label>${title}<textarea name="${key}" rows="3" maxlength="8000" ${req?'required':''}>${esc(value)}</textarea></label>`;
 const form=(key,body,label)=>`<form class="card stack" data-form="${key}">${body}<div class="actions"><button class="btn" type="submit">${label}</button>${editing?btn('Hủy sửa','cancel'):''}</div></form>`;
 const item=(title,actions,sub='')=>`<div class="rowitem"><div><b>${esc(title)}</b><div class="muted small">${esc(sub)}</div></div><div class="actions">${actions}</div></div>`;
 function page(){
  if(!allowed())return empty('Chưa có quyền quản trị',ready?'Đăng nhập bằng tài khoản được cấp quyền.':'Không tải được cấu hình V8. Kiểm tra SQL và tải lại trang.',routeLink('Trang chủ','home'));
  return pagehead('Quản trị EC PTIT',owner()?'Super Admin':'Admin')+'<section id="ecPanel" class="stack"><div class="actions" id="ecTabs"></div><p role="status" id="ecAlert" aria-live="polite"></p><div class="stack" id="ecBody"></div></section>';
 }
 const courseList=()=>db.subjects.filter(s=>valid(s.id)&&!quizSubjectHidden(s.id)&&(EC_BOOT.subjects.some(c=>c.id===s.id)||mapRows('subject').some(r=>r.id===s.id)));
 function questions(){
   return mcq(selected).filter(q=>valid(q.id)&&(STATIC_QUESTION_IDS.has(q.id)||remote(q.id))&&(!search||[q.id,q.text,q.topic].join(' ').toLowerCase().includes(search.toLowerCase())));
 }
 function showQuestions(){
   const list=questions();
   $('#ecList').innerHTML=`<p>${list.length} câu · Hiển thị tối đa 60 câu, tìm theo nội dung hoặc mã câu.</p>`+list.slice(0,60).map(q=>item(q.text,(q.options?.length===4?btn('Sửa','edit',q.id):'')+btn('Ẩn','hide',q.id),q.id+' · '+(q.topic||'Khác'))).join('');
 }
 const alertText=msg=>{const el=$('#ecAlert');if(el)el.textContent=msg};
 async function paint(){
  const n=++token,body=$('#ecBody');if(!body)return;
  const tabs={overview:'Tổng quan',accounts:'Tài khoản',subject:'Môn học',question:'Câu hỏi',link:'Tài liệu',reports:'Báo lỗi',...(owner()?{team:'Phân quyền'}:{})};
  $('#ecTabs').innerHTML=Object.entries(tabs).map(([k,v])=>btn(v,'tab',k,k===tab)).join('');
  alertText('');body.textContent='Đang tải…';
  try{
   if(tab==='overview'){
    const s=await query(ecClient.rpc('ec_stats_v8'));if(n!==token)return;
    body.innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px">'+
     [['Tài khoản',s.users],['Bài trắc nghiệm',s.exams],['Lượt chạy code',s.runs],['Câu trắc nghiệm',mcq().length]].map(([label,v])=>`<div class="card"><span class="muted">${label}</span><h2>${esc(v)}</h2></div>`).join('')+'</div><p class="notice">Thay đổi nội dung sẽ hiển thị sau khi người học tải lại trang. Chỉ đăng tài liệu được phép chia sẻ công khai.</p>';
   }
   if(tab==='accounts'){
    const list=await query(ecClient.rpc('ec_accounts_v1',{page_offset:accountPage*50}));
    if(n!==token)return;
    body.innerHTML='<div class="card stack">'+(list.slice(0,50).map(account=>item(
      account.display_name || account.email || 'Sinh viên',
      '',
      [account.email, account.account_role, new Date(account.created_at).toLocaleDateString('vi-VN')].filter(Boolean).join(' · ')
    )).join('')||'Chưa có tài khoản trên trang này.')+'</div>'+
    '<div class="actions">'+(accountPage?btn('Trang trước','account-prev'):'')+
    (list.length>50?btn('Trang sau','account-next'):'')+'</div>';
   }
   if(tab==='team'&&owner()){
    const team=await query(ecClient.rpc('ec_team_v8'));if(n!==token)return;
    body.innerHTML=form('invite','<label>Email của thành viên<input name="email" type="email" required autocomplete="off"></label><p class="muted">Thành viên cần đăng nhập web ít nhất một lần. Admin có thể chỉnh nội dung và xem báo lỗi.</p>','Cấp quyền Admin')+'<div class="card stack">'+team.map(m=>item(m.member_email,m.member_role==='admin'?btn('Thu hồi','revoke',m.member_email):'Super Admin')).join('')+'</div>';
   }
   if(tab==='reports'){
    const list=await query(ecClient.from('ec_reports_v8').select('id,kind,title,message,created_at,resolved').order('resolved').order('created_at',{ascending:false}).limit(100));if(n!==token)return;
    body.innerHTML=list.map(r=>`<div class="card">${item(r.title,btn(r.resolved?'Mở lại':'Đã xử lý',r.resolved?'open':'resolve',r.id),r.kind+' · '+new Date(r.created_at).toLocaleString('vi-VN'))}<p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(r.message)}</p></div>`).join('')||'<div class="card">Chưa có báo lỗi.</div>';
   }
   if(tab==='subject'||tab==='link'){
    const isS=tab==='subject',list=isS?courseList():mapRows('link').map(r=>({...r.payload,id:r.id}));
    const v=list.find(x=>x.id===editing)||{};
    body.innerHTML=form(tab,field(isS?'Tên môn':'Tên tài liệu','name',v.name)+(isS?field('Mã môn','code',v.code,40,false):field('Liên kết HTTPS','url',v.url,1500)),editing?'Lưu thay đổi':isS?'Thêm môn':'Thêm tài liệu')+
    '<div class="card stack">'+(list.map(x=>item(x.name,btn('Sửa','edit',x.id)+btn(isS?'Ẩn':'Xóa','hide',x.id),x.code||x.url)).join('')||'Chưa có tài liệu.')+'</div>';
   }
   if(tab==='question'){
    const courses=courseList();if(!courses.some(c=>c.id===selected))selected=courses[0]?.id;
    if(!selected){body.textContent='Hãy tạo môn học trước.';return}
    const q=editing?question(editing):null;
    body.innerHTML='<label class="card">Môn học<select id="ecCourse">'+courses.map(x=>`<option value="${esc(x.id)}" ${selected===x.id?'selected':''}>${esc(x.name)}</option>`).join('')+'</select></label>'+
    form('question',field('Chương / chủ đề','topic',q?.topic||'Khác')+txt('Câu hỏi','text',q?.text)+['A','B','C','D'].map((x,i)=>field(x,x,q?.options?.[i],3000)).join('')+'<label>Đáp án đúng<select required name="answer"><option value="">Chọn đáp án</option>'+[0,1,2,3].map(i=>`<option value="${i}" ${q?.answer===i?'selected':''}>${'ABCD'[i]}</option>`).join('')+'</select></label>'+txt('Giải thích','explanation',q?.explanation,false),editing?'Lưu câu hỏi':'Thêm câu hỏi')+
    form('excel','<b>Nhập Excel (.xlsx)</b><p>Trang tính đầu, dòng đầu là tiêu đề. Thứ tự cột: Chương, Câu hỏi, A, B, C, D, Đáp án (A–D), Giải thích. Tối đa 200 câu.</p><input type="file" name="sheet" accept=".xlsx" required>','Kiểm tra và nhập')+
    '<div class="card stack"><input id="ecFind" placeholder="Tìm theo chương, mã hoặc câu hỏi" value="'+esc(search)+'"><div id="ecList"></div></div>';
    $('#ecCourse').onchange=e=>{selected=e.target.value;editing=search='';paint()};
    $('#ecFind').oninput=e=>{search=e.target.value;showQuestions()};showQuestions();
   }
   if(['subject','question'].includes(tab)){
    const hidden=mapRows(tab).filter(r=>r.payload.hidden);
    if(hidden.length)body.insertAdjacentHTML('beforeend','<details class="card"><summary>Đã ẩn ('+hidden.length+')</summary>'+hidden.map(r=>item(r.payload.name||r.payload.text||r.id,btn('Khôi phục','restore',r.id))).join('')+'</details>');
   }
  }catch(e){if(n===token)body.textContent='Không tải được dữ liệu. '+e.message}
 }
 function qrow(id,values){
  const [topic,text,...rest]=values.map(v=>String(v??'').trim());
  const options=rest.slice(0,4),answer='ABCD'.indexOf((rest[4]||'').toUpperCase());
  if(!text||options.length!==4||options.some(v=>!v)||rest[4]?.length!==1||answer<0)throw Error('Cần đủ câu hỏi, 4 lựa chọn và đáp án A–D.');
  return {kind:'question',id,payload:{topic:topic||'Khác',text,options,answer,explanation:rest[5]||'',subject:selected}};
 }
 async function put(list){
   const result=await query(ecClient.from(table).upsert(list,{onConflict:'kind,id'}).select('id'));
   if(result.length!==list.length)throw Error('Không lưu đủ dữ liệu.');
   location.reload();
 }
 async function team(email,give){
   if(!owner()||!confirm((give?'Cấp quyền Admin cho ':'Thu hồi quyền Admin của ')+email+'?'))return;
   await query(ecClient.rpc('ec_team_v8',{target_email:email.trim(),give_access:give}));await paint();toast('Đã cập nhật quyền.');
 }
 async function action(act,id){
   if(act==='tab'){tab=id;editing=search='';accountPage=0;return paint()}
   if(act==='account-prev'||act==='account-next'){
    accountPage=Math.max(0,accountPage+(act==='account-next'?1:-1));
    return paint();
   }
   if(act==='edit'||act==='cancel'){editing=id;await paint();$('#ecPanel')?.scrollIntoView();return}
   if(act==='revoke')return team(id,false);
   if(act==='resolve'||act==='open'){
     await query(ecClient.from('ec_reports_v8').update({resolved:act==='resolve'}).eq('id',id).select('id').single());return paint();
   }
   if(act==='hide'||act==='restore'){
    const old=mapRows(tab).find(r=>r.id===id);
    if(act==='hide'&&!confirm(tab==='link'?'Xóa liên kết tài liệu?':'Ẩn nội dung này khỏi trang ôn tập?'))return;
    if(tab==='link'||(act==='restore'&&old?.payload.original)){
      await query(ecClient.from(table).delete().eq('kind',tab).eq('id',id).select('id').single());location.reload();return;
    }
    return put([{kind:tab,id,payload:{...(old?.payload||{original:true,name:tab==='subject'?subject(id)?.name:question(id)?.text}),hidden:act==='hide'}}]);
   }
 }
 async function submit(key,d){
   const id=editing||'ec-'+crypto.randomUUID();
   if(key==='invite')return team(d.email,true);
   if(key==='excel'){
    if(!d.sheet||d.sheet.size>3000000)throw Error('Chọn file .xlsx dưới 3 MB.');
    if(!window.ECExcel)await new Promise((ok,fail)=>{const s=document.createElement('script');s.src='js/vendor/ec-excel.js';s.onload=ok;s.onerror=()=>fail(Error('Chưa tải được trình đọc Excel.'));document.head.append(s)});
    const data=await ECExcel.readSheet(d.sheet);
    if(data.length<2||data.length>201)throw Error('Cần từ 1 đến 200 dòng dữ liệu.');
    const list=data.slice(1).map((v,i)=>{try{return qrow('ec-'+crypto.randomUUID(),v)}catch(e){throw Error('Dòng '+(i+2)+'. '+e.message)}});
    if(confirm('Thêm '+list.length+' câu vào '+subject(selected).name+'?'))return put(list);
    return;
   }
   if(key==='question')return put([qrow(id,[d.topic,d.text,d.A,d.B,d.C,d.D,'ABCD'[Number(d.answer)],d.explanation])]);
   if(!d.name.trim())throw Error('Tên không được để trống.');
   if(key==='link'&&!safeUrl(d.url))throw Error('Hãy dùng liên kết HTTPS hợp lệ.');
   return put([{kind:key,id,payload:key==='link'?{name:d.name.trim(),url:safeUrl(d.url)}:{name:d.name.trim(),code:d.code.trim()}}]);
 }
 function mount(){
   const panel=$('#ecPanel');if(!panel||!allowed())return;
   async function work(fn){
    if(panel.inert)return;panel.inert=true;alertText('Đang xử lý…');
    try{await fn();alertText('')}catch(e){alertText(e.message);toast('Thao tác chưa hoàn tất.');panel.scrollIntoView()}finally{panel.inert=false}
   }
   panel.onclick=e=>{const b=e.target.closest('[data-ad]');if(b)work(()=>action(b.dataset.ad,b.dataset.key))};
   panel.onsubmit=e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));work(()=>submit(f.dataset.form,d))};
   paint();
 }
 return {apply,load,localSubjects,remote,menu,page,mount,links,send};
})();
