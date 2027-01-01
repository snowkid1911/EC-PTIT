const authUser = () => EC_BOOT.user;
const authStorageKey = key => authUser() ? key + ':' + authUser().id : key;
const ecHome = location.hostname.endsWith('.pages.dev') ? location.origin + '/' : 'https://snowkid1911.github.io/EC-PTIT/';
let ecClient, ecMessage = '', ecLeaving = false;
function authPage(register = false) {
  if (authUser()) return '<div class="card auth-card stack"><h1>Đã đăng nhập</h1><a class="btn" href="#profile">Mở hồ sơ</a></div>';
  return `<div class="card auth-card stack">
    <h1>${register ? 'Đăng ký' : 'Đăng nhập'}</h1>
    <form id="ecEmailAuth" method="post" class="stack">
      ${register ? '<label>Tên hiển thị<input name="displayName" autocomplete="name" maxlength="80" required></label>' : ''}
      <label>Email<input name="email" type="email" autocomplete="username" required></label>
      <label>Mật khẩu<input name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" ${register ? 'minlength="8"' : ''} required></label>
      <button class="btn" type="submit">${register ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
    </form>
    <p id="ecAuthMsg" role="status"></p>
    <a href="${register ? '#login' : '#register'}">${register ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'}</a>
    <button type="button" class="btn secondary" id="ecGoogle">Tiếp tục với Google</button>
    <a href="#home">Tiếp tục với tư cách khách</a>
  </div>`;
}
function authBind(register = false) {
  const b=document.getElementById('ecGoogle'), msg=document.getElementById('ecAuthMsg');
  if(!b) return;
  msg.textContent=ecMessage;
  const form = document.getElementById('ecEmailAuth');
  form.onsubmit = async event => {
    event.preventDefault();
    const submit = form.querySelector('button[type="submit"]');
    if (submit.disabled) return;
    const fields = new FormData(form);
    const email = String(fields.get('email')).trim();
    const password = String(fields.get('password'));
    const displayName = String(fields.get('displayName') || '').trim();
    if (register && !displayName) {
      msg.textContent = 'Nhập tên hiển thị để tạo tài khoản.';
      return;
    }
    submit.disabled = b.disabled = true;
    msg.textContent = 'Đang xử lý…';
    try {
      const {data, error} = register
        ? await ecClient.auth.signUp({email, password, options: {data: {full_name: displayName}, emailRedirectTo: ecHome}})
        : await ecClient.auth.signInWithPassword({email, password});
      if (error) {
        msg.textContent = ({
          invalid_credentials: 'Email hoặc mật khẩu chưa đúng.',
          email_not_confirmed: 'Hãy xác nhận địa chỉ email trước khi đăng nhập.',
          weak_password: 'Mật khẩu chưa đáp ứng yêu cầu bảo mật.',
          over_email_send_rate_limit: 'Bạn đã yêu cầu quá nhiều email. Hãy thử lại sau.'
        })[error.code] || (register ? 'Chưa tạo được tài khoản. Hãy kiểm tra thông tin và thử lại.' : 'Chưa đăng nhập được. Hãy thử lại.');
        return;
      }
      if (data.session) {
        if (!ecLeaving) ecReturnHome();
      } else if (register) {
        form.reset();
        msg.textContent = 'Hãy kiểm tra hộp thư để xác nhận tài khoản, rồi quay lại đăng nhập.';
      }
    } catch {
      msg.textContent = 'Không kết nối được. Hãy tải lại trang và thử lại.';
    } finally {
      submit.disabled = b.disabled = false;
    }
  };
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
    ecMessage='Chưa xác nhận được đăng nhập. Kiểm tra mạng rồi thử lại.';
    if(callback)history.replaceState(null,'',location.pathname+'#login');
  }
  await (loadingAdmin||ecAdmin.load());
  const scripts=['js/grade-profile.js?v=13','js/app12.js?v=11'];
  const results=await Promise.all(scripts.map(src=>new Promise(resolve=>{
    const tag=document.createElement('script');tag.src=src;tag.async=false;
    tag.onload=()=>resolve(true);tag.onerror=()=>resolve(false);document.body.append(tag);
  })));
  if(results.some(ok=>!ok))document.getElementById('main').textContent='Chưa tải được ứng dụng. Hãy tải lại trang.';
}
