
// ===== auth.js =====
const authUser = () => EC_BOOT.user;
const authStorageKey = (key) => (authUser() ? key + ':' + authUser().id : key);
function authPage(register = false) {
  return `<div class="card auth-card stack"><h1>${register ? 'Tạo tài khoản' : 'Đăng nhập'}</h1><p class="muted">Ôn thi EC · Tài khoản trên máy này</p><form id="authForm" class="stack">${register ? '<label>Họ và tên<input name="fullname" autocomplete="name" required maxlength="100"></label>' : ''}<label>Email<input name="email" type="email" autocomplete="email" maxlength="150" required></label><label>Mật khẩu<input name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" required minlength="8" maxlength="128"></label>${register ? '<label>Nhập lại mật khẩu<input name="confirmPassword" type="password" autocomplete="new-password" required minlength="8" maxlength="128"></label>' : ''}<p id="authError" role="alert" class="muted"></p><button class="btn" type="submit">${register ? 'Tạo tài khoản' : 'Đăng nhập'}</button></form><a href="#${register ? 'login' : 'register'}">${register ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'}</a><a href="#home">Tiếp tục với tư cách khách</a><p class="notice small">Dữ liệu học tập được lưu theo tài khoản trên máy chủ. Không sử dụng lại mật khẩu Gmail hoặc PTIT.</p></div>`;
}
function authBind(register) {
  const f = document.getElementById('authForm');
  if (!f) return;
  f.onsubmit = async (e) => {
    e.preventDefault();
    const b = f.querySelector('button'),
      err = document.getElementById('authError');
    b.disabled = true;
    try {
      await ecApi(register ? 'register' : 'login', 'POST', Object.fromEntries(new FormData(f)));
      location.replace(location.pathname + '#profile');
      location.reload();
    } catch (ex) {
      err.textContent = ex.message;
      b.disabled = false;
    }
  };
}
async function authLogout() {
  if (!authUser()) {
    go('login');
    return;
  }
  try {
    for (const k of Object.keys(ecQueues)) {
      await ecFlush(k);
      if (ecQueues[k].pending || ecQueues[k].busy) throw Error('Dữ liệu đang chờ đồng bộ. Thử lại sau.');
    }
    await ecApi('logout', 'POST', {});
    location.replace(location.pathname + '#home');
    location.reload();
  } catch (e) {
    toast(e.message);
  }
}

