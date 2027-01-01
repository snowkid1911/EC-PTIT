const authUser = () => EC_BOOT.user;
const authStorageKey = key => authUser() ? key + ':' + authUser().id : key;
const ecHome = location.hostname.endsWith('.pages.dev') ? location.origin + '/' : 'https://snowkid1911.github.io/EC-PTIT/';
let ecClient, ecMessage = '', ecLeaving = false;
function authPage() {
  return '<div class="card auth-card stack"><h1>Đăng nhập</h1><p class="muted">Ôn thi EC PTIT</p><button type="button" class="btn" id="ecGoogle">Tiếp tục với Google</button><p id="ecAuthMsg" role="status"></p><a href="#home">Tiếp tục với tư cách khách</a><p class="notice small">Tên và ảnh Google được lưu vào hồ sơ Supabase. Kết quả ôn tập, câu đã lưu, câu sai và mã C/C++ bạn chạy được đồng bộ theo tài khoản.</p></div>';
}
function authBind() {
  const b=document.getElementById('ecGoogle'), msg=document.getElementById('ecAuthMsg');
  if(!b) return;
  msg.textContent=ecMessage;
  if(authUser()){b.textContent='Mở hồ sơ'; b.onclick=()=>go('profile');return}
  b.onclick=async()=>{
    if(location.origin+location.pathname!==ecHome){location.assign(ecHome+'#login');return}
    b.disabled=true;
    try {
      const {error}=await ecClient.auth.signInWithOAuth({provider:'google',options:{redirectTo:ecHome,queryParams:{prompt:'select_account'}}});
      if(error)throw error;
    } catch {msg.textContent='Không mở được Google. Hãy kiểm tra mạng và tải lại trang.';b.disabled=false}
  };
}
function ecReturnHome(){
  ecLeaving=true;
  history.replaceState(null,'',location.pathname+'#home');
  location.reload();
}
async function authLogout(){
  if(!authUser())return go('login');
  if(!await ecSync.push() && !confirm("Còn dữ liệu chưa gửi. Vẫn đăng xuất và lưu tạm trên máy này?"))return;
  ecLeaving=true;
  try{
    const {error}=await ecClient.auth.signOut({scope:'local'});
    if(error)throw error;
    ecReturnHome();
  }catch{ecLeaving=false;toast('Chưa đăng xuất được. Kiểm tra mạng rồi thử lại.')}
}
function ecStore(key){
  try{return JSON.parse(localStorage.getItem(authStorageKey(key)))}catch{return null}
}
async function ecStartGoogle(){
  EC_BOOT.local=false;
  let loadingAdmin;
  ecSave=(key,value)=>{
    const k={study:'ptit-study-hub-v1',grades:'ptit-grade-profiles-v1'}[key];
    if(key==="study" && authUser())return ecSync.save(value);
    if(k && authUser()) localStorage.setItem(authStorageKey(k),JSON.stringify(value));
  };
  const params=new URLSearchParams(location.search);
  const callback=params.has('code')||params.has('error')||location.hash.includes('error_description=');
  try{
    ecClient=window.supabase.createClient('https://tziaszqpzeotuhiptfpv.supabase.co','sb_publishable__c3PMk2HntrGjPrOSmCuxQ_ubjljKF0',
      {auth:{flowType:'pkce',storageKey:'ec-ptit-auth-v1',detectSessionInUrl:false}});
    if(callback){
      const code=params.get('code');
      history.replaceState(null,'',location.pathname+'#login');
      if(!code)throw Error();
      const {error}=await ecClient.auth.exchangeCodeForSession(code);
      if(error)throw error;
    }
    const {data,error}=await ecClient.auth.getSession();
    if(error)throw error;
    if(data.session){
      const {data:{user},error}=await ecClient.auth.getUser();
      if(error||!user)throw Error();
      const m=user.user_metadata||{}, photo=String(m.avatar_url||m.picture||'');
      const u=EC_BOOT.user={id:user.id,email:user.email||'',name:String(m.full_name||m.name||'Sinh viên'),photo:/^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(photo)?photo:''};
      EC_BOOT.study=ecStore('ptit-study-hub-v1');
      loadingAdmin=ecAdmin.load();
      await ecSync.start();
      EC_BOOT.grades=ecStore('ptit-grade-profiles-v1');
      if(callback||['#login','#register'].includes(location.hash))history.replaceState(null,'',location.pathname+'#profile');
      ecClient.from('profiles').upsert({user_id:u.id,display_name:u.name,avatar_url:u.photo||null},{onConflict:'user_id'}).then(({error})=>{
        if(error)document.getElementById('main').insertAdjacentHTML('afterbegin','<p role="alert">Đã đăng nhập nhưng chưa lưu được hồ sơ. Hãy tải lại trang để thử lại.</p>');
      });
    }
    ecClient.auth.onAuthStateChange((event,session)=>{
      if(!ecLeaving && ['SIGNED_OUT','SIGNED_IN'].includes(event) && (session?.user.id||null)!==(authUser()?.id||null))ecReturnHome();
    });
  }catch{
    ecMessage='Chưa xác nhận được đăng nhập. Kiểm tra mạng hoặc thử lại với Google.';
    if(callback)history.replaceState(null,'',location.pathname+'#login');
  }
  await (loadingAdmin||ecAdmin.load());
  const scripts=['js/grade-profile.js','js/app12.js?v=11'];
  const results=await Promise.all(scripts.map(src=>new Promise(resolve=>{
    const tag=document.createElement('script');tag.src=src;tag.async=false;
    tag.onload=()=>resolve(true);tag.onerror=()=>resolve(false);document.body.append(tag);
  })));
  if(results.some(ok=>!ok))document.getElementById('main').textContent='Chưa tải được ứng dụng. Hãy tải lại trang.';
}
