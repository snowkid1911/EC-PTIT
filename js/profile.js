
// ===== profile.js =====
'use strict';
const PROGRAMS = [
  {
    id: 'uav',
    name: 'Chương trình UAV và Robot di động tự hành',
    url: 'https://daotao.ptit.edu.vn/chuong-trinh-dao-tao/chuong-trinh-uav-va-robot-di-dong-tu-hanh/',
  },
  {
    id: 'electronics',
    name: 'Công nghệ kỹ thuật Điện, Điện tử',
    url: 'https://daotao.ptit.edu.vn/chuong-trinh-dao-tao/nganh-cong-nghe-ky-thuat-dien-dien-tu-2025/',
    tracks: ['Điện tử máy tính', 'Thiết kế vi mạch'],
  },
  {
    id: 'telecom',
    name: 'Kỹ thuật Điện tử viễn thông',
    url: 'https://daotao.ptit.edu.vn/chuong-trinh-dao-tao/nganh-ky-thuat-dien-tu-vien-thong-2025/',
  },
  {
    id: 'semiconductor',
    name: 'Chương trình Công nghệ vi mạch bán dẫn',
    url: 'https://daotao.ptit.edu.vn/chuong-trinh-dao-tao/chuong-trinh-cong-nghe-vi-mach-ban-dan/',
  },
  {
    id: 'automation',
    name: 'Kỹ thuật Điều khiển và Tự động hóa',
    tracks: ['Điều khiển và tự động hóa', 'Robot và Trí tuệ nhân tạo'],
    url: 'https://daotao.ptit.edu.vn/chuong-trinh-dao-tao/nganh-ky-thuat-dieu-khien-va-tu-dong-hoa/',
  },
];
const blankProfile = () => ({
  name: '',
  email: '',
  cohort: '',
  major: '',
  track: '',
  bio: '',
  avatar: '',
  active: true,
});
const COHORT_PROGRAMS = {
  D24: ['electronics', 'telecom', 'automation'],
  D25: ['electronics', 'telecom', 'automation', 'semiconductor'],
  D26: ['electronics', 'telecom', 'automation', 'semiconductor', 'uav'],
};
const programsFor = (c) => PROGRAMS.filter((m) => (COHORT_PROGRAMS[c] || []).includes(m.id));
const profileOf = () => {
  const p = { ...blankProfile(), ...db.profile };
  if (!COHORT_PROGRAMS[p.cohort]) p.cohort = '';
  if (!programsFor(p.cohort).some((m) => m.id === p.major)) {
    p.major = '';
    p.track = '';
  }
  return p;
};
const programOf = (id) => PROGRAMS.find((x) => x.id === id);
const initials = (n) =>
  n
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((x) => x[0] || '')
    .join('')
    .toUpperCase() || 'SV';
function avatarHTML(p) {
  if (!p.avatar && authUser()?.photo) return `<img src="${esc(authUser().photo)}" alt="Ảnh Google" referrerpolicy="no-referrer">`;
  return p.avatar && /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(p.avatar)
    ? `<img src="${esc(p.avatar)}" alt="Ảnh đại diện">`
    : esc(initials(p.name));
}
function syncHeader() {
  const p = profileOf(),
    u = authUser();
  $('#topName').textContent = u ? p.name.trim().split(/\s+/).slice(-2).join(' ') || 'Sinh viên' : 'Khách';
  $('#topAvatar').innerHTML = u ? avatarHTML(p) : 'SV';
  $('#accountMenu').innerHTML = u
    ? '<a href="#profile">♙ &nbsp; Thông tin</a><a href="#account">⛨ &nbsp; Tài khoản</a><a href="#report">⚑ &nbsp; Báo lỗi</a><hr><button id="headerSignout" class="signout" data-action="signout">⇥ &nbsp; Đăng xuất</button>'
    : '<a href="#login">Đăng nhập</a><a href="#report">Báo lỗi</a>';
  $('#themeBtn').innerHTML = ico(db.theme === 'dark' ? 'sun' : 'moon');
  if (!u) $('#topAvatar').innerHTML = ico('user-round');
  $('#accountMenu').innerHTML =
    ecAdmin.menu() + ecSync.menu() + (EC_BOOT.local ? '<a href="#report">Báo lỗi</a>' : $('#accountMenu').innerHTML) +
    '<a href="#saved">Câu đã lưu</a><a href="#wrong">Ôn câu sai</a><a href="#history">Lịch sử làm bài</a><button data-ec="backup">Xuất bản sao</button><button data-ec="restore">Khôi phục dữ liệu</button>';
  $('#notifications').innerHTML = '<h3>Thông báo</h3><p class="muted small">Chưa có thông báo mới.</p>';
}
function profileLayout(route, body) {
  const p = profileOf(),
    major = programOf(p.major);
  return `<div class="profile-layout"><aside class="profile-aside"><div class="profile-identity"><div class="avatar large-avatar">${p.active ? avatarHTML(p) : 'SV'}<button class="avatar-add" type="button" data-action="profile-avatar" aria-label="Đổi ảnh đại diện">+</button></div><div class="identity-text"><b>${esc(p.active ? p.name || 'Sinh viên' : 'Khách')}</b><small>${esc(p.active ? p.email || 'Chưa cập nhật email' : 'Hồ sơ đã đóng')}</small>${p.active && (p.cohort || major) ? `<span class="profile-tag">${esc([p.cohort, major?.name, p.track].filter(Boolean).join(' · '))}</span>` : ''}</div></div><nav class="profile-nav">${[
    ['profile', '♙', 'Thông tin'],
    ['account', '⛨', 'Tài khoản'],
    ['report', '⚑', 'Báo lỗi'],
  ]
    .map(([r, i, t]) => `<a href="#${r}" class="${route === r ? 'active' : ''}"><span>${i}</span>${t}</a>`)
    .join(
      '',
    )}<button class="signout" data-action="signout">⇥ ${p.active ? 'Đăng xuất' : 'Mở hồ sơ'}</button></nav></aside><section class="profile-content"><h1>${{ profile: 'Thông tin', account: 'Tài khoản', report: 'Báo lỗi' }[route]}</h1>${body}</section></div>`;
}
function profilePage() {
  const p = profileOf();
  if (!authUser()) return authPage(false);
  return profileLayout(
    'profile',
    `<div class="profile-panel"><h2>Hồ sơ cá nhân</h2><form id="profileForm" class="profile-form"><div class="profile-fields"><label>Họ và tên<input name="name" type="text" maxlength="100" value="${esc(p.name)}" placeholder="Nhập họ và tên" required></label><label>Email (Gmail)<input name="email" type="email" readonly maxlength="150" value="${esc(p.email)}" placeholder="example@gmail.com"></label><label>Khóa đào tạo<select name="cohort" required><option value="">Chọn khóa đào tạo</option>${[26, 25, 24].map((n) => `<option value="D${n}" ${p.cohort === 'D' + n ? 'selected' : ''}>Khóa D${n} (Tuyển sinh 20${n})</option>`).join('')}</select></label><label>Ngành đào tạo<select name="major" id="profileMajor" required><option value="">Chọn ngành đào tạo</option>${programsFor(
      p.cohort,
    )
      .map((m) => `<option value="${m.id}" ${p.major === m.id ? 'selected' : ''}>${esc(m.name)}</option>`)
      .join(
        '',
      )}</select></label><label id="trackField" hidden>Chuyên ngành<select name="track" id="profileTrack"><option value="">Chọn chuyên ngành</option></select></label><label class="full-field">Giới thiệu<textarea name="bio" maxlength="600" placeholder="Giới thiệu ngắn về bản thân...">${esc(p.bio)}</textarea></label></div><div class="between"><p class="small muted">Thông tin được lưu trên trình duyệt này.</p><button class="btn" type="submit">Lưu thay đổi</button></div></form></div>`,
  );
}
function accountPage() {
  const u = authUser();
  if (!u) return authPage(false);
  return profileLayout(
    'account',
    `<div class="profile-panel"><h2>Quản lý tài khoản</h2><div class="profile-form stack"><div class="rowitem"><div><b>Email đăng nhập</b><p>${esc(u.email)}</p></div><span class="tag">Trực tuyến</span></div><div class="rowitem"><div><b>Dữ liệu cá nhân</b><p>Kết quả bài đã nộp, câu đã lưu, câu sai và lịch sử chạy C/C++ được đồng bộ. Bản nháp, bài đang làm và bảng điểm GPA lưu trên máy này.</p></div>${button('Xuất dữ liệu', 'export-profile', 'secondary')}</div><div class="rowitem"><b>Đăng xuất khỏi tài khoản</b>${button('Đăng xuất', 'signout', 'secondary')}</div><div class="notice">Đăng nhập bằng Google qua Supabase.</div></div></div>`,
  );
}
function reportPage() {
  return profileLayout(
    'report',
    `<div class="profile-panel"><h2>Gửi báo lỗi</h2><form id="reportForm" class="profile-form stack"><label class="fieldlabel">Loại vấn đề<select name="kind"><option>Lỗi câu hỏi / đáp án</option><option>Lỗi giao diện</option><option>Lỗi chức năng</option><option>Góp ý tính năng</option></select></label><label class="fieldlabel">Tiêu đề<input type="text" name="title" required maxlength="150" placeholder="Mô tả ngắn vấn đề"></label><label class="fieldlabel">Nội dung<textarea name="message" required maxlength="3000" placeholder="Mô tả lỗi và cách tái hiện..."></textarea></label><div class="between"><p class="small muted">${authUser()?'Gửi tới quản trị viên EC PTIT. Không nhập mật khẩu.':'Đăng nhập để gửi cho quản trị viên.'}</p><button class="btn" type="submit">${authUser()?'Gửi báo lỗi':'Lưu trên máy'}</button></div></form></div><div class="sectionhead"><h2>Báo lỗi đã lưu</h2>${db.reports?.length ? button('Tải báo lỗi', 'export-reports', 'secondary') : ''}</div>${(db.reports || []).map((r) => `<div class="card stack" style="margin-bottom:10px"><div class="between"><b>${esc(r.title)}</b><span class="tag">Lưu cục bộ</span></div><p class="small muted">${esc(r.kind)} · ${fmtDate(r.at)}</p><p style="white-space:pre-wrap">${esc(r.message)}</p></div>`).join('') || empty('Chưa có báo lỗi', 'Báo lỗi lưu trên máy sẽ hiển thị tại đây.')}`,
  );
}
function originalGradesPage() {
  return (
    pagehead('Tính điểm', 'Tính điểm tổng kết môn từ bốn đầu điểm.') +
    `<div class="grid" style="max-width:760px"><form id="courseGrade" class="card stack"><h2>Điểm tổng kết môn</h2>${[
      ['Chuyên cần', 10],
      ['Bài tập', 10],
      ['Giữa kỳ', 20],
      ['Cuối kỳ', 60],
    ]
      .map(
        ([l, w], i) =>
          `<div class="grade-row"><label>${l}<input type="number" min="0" max="10" step="0.01" name="s${i}" placeholder="Điểm /10"></label><label>Trọng số (%)<input type="number" min="0" max="100" step="0.01" name="w${i}" value="${w}" required></label></div>`,
      )
      .join(
        '',
      )}<button class="btn">Tính điểm</button><div class="notice" id="courseResult">Nhập điểm và trọng số; tổng trọng số phải bằng 100%.</div></form></div><p class="muted small" style="margin-top:16px">Kết quả chỉ dùng để tham khảo, không áp dụng quy chế chuyển điểm PTIT tự động.</p>`
  );
}
function resourcesPage() {
  return (
    pagehead('Tài liệu học tập', 'Lưu liên kết tài liệu học tập.') + ecAdmin.links() +
    `<div class="sectionhead"><h2>Tài liệu của tôi</h2></div><form id="resourceForm" class="card stack"><div class="grade-row"><label>Tên tài liệu<input name="name" type="text" maxlength="160" required></label><label>Liên kết (HTTP/HTTPS)<input name="url" type="url" required></label></div><button class="btn">Lưu tài liệu</button>${(db.resources || []).map((r, i) => `<div class="rowitem"><a class="link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)} ↗</a>${button('Xóa', 'remove-resource:' + i, 'secondary compact')}</div>`).join('')}</form>`
  );
}
let searchTerm = '';
function oldSearchPage() {
  const q = searchTerm.toLocaleLowerCase('vi').trim(),
    norm = (s) => String(s || '').toLocaleLowerCase('vi'),
    ss = db.subjects.filter((s) => norm(s.name + ' ' + s.code).includes(q)),
    qs = db.questions.filter((x) => norm(x.text + ' ' + x.topic).includes(q));
  return (
    pagehead('Kết quả tìm kiếm', q ? `Từ khóa: ${esc(searchTerm)}` : 'Nhập từ khóa ở thanh tìm kiếm.') +
    (q
      ? `<div class="sectionhead"><h2>Môn học (${ss.length})</h2></div><div class="grid cards">${ss.map(subjectCard).join('')}</div><div class="sectionhead"><h2>Câu hỏi (${qs.length})</h2></div><div class="card">${qs.map((x) => `<div class="rowitem"><div><b>${esc(x.text)}</b><p>${esc(subject(x.subject)?.name || '')}</p></div>${x.type === 'mcq' ? button('Luyện tập', 'single:' + x.id, 'secondary') : routeLink('Tự luận', 'essay/' + x.subject, 'secondary')}</div>`).join('') || '<p class="muted">Không tìm thấy câu hỏi.</p>'}</div>`
      : '')
  );
}
function downloadJSON(name, obj) {
  const a = document.createElement('a'),
    u = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
function bindExtra(route) {
  syncHeader();
  if (!authUser() && ['profile', 'account'].includes(route)) authBind(false);
  if (route === 'profile' && $('#profileForm')) {
    const f = $('#profileForm'),
      update = (track = '') => {
        const m = programOf(f.major.value),
          field = $('#trackField'),
          sel = $('#profileTrack');
        field.hidden = !m?.tracks;
        sel.required = !!m?.tracks;
        sel.innerHTML =
          '<option value="">Chọn chuyên ngành</option>' +
          (m?.tracks || []).map((t) => `<option>${esc(t)}</option>`).join('');
        sel.value = track;
      };
    update(profileOf().track);
    f.cohort.onchange = () => {
      const old = f.major.value,
        track = f.track.value;
      f.major.innerHTML =
        '<option value="">Chọn ngành đào tạo</option>' +
        programsFor(f.cohort.value)
          .map((m) => `<option value="${m.id}">${esc(m.name)}</option>`)
          .join('');
      if (programsFor(f.cohort.value).some((m) => m.id === old)) f.major.value = old;
      update(f.major.value === old ? track : '');
    };
    f.major.onchange = () => update();
    f.onsubmit = (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f)),
        m = programOf(d.major);
      if (
        !d.name.trim() ||
        !m ||
        !programsFor(d.cohort).some((x) => x.id === d.major) ||
        (m.tracks && !m.tracks.includes(d.track))
      ) {
        toast('Vui lòng hoàn thành các trường bắt buộc.');
        return;
      }
      db.profile = { ...profileOf(), ...d, name: d.name.trim(), track: m.tracks ? d.track : '', active: true };
      persist();
      render();
      toast('Đã lưu thông tin cá nhân.');
    };
  }
  if (route === 'report')
    $('#reportForm').onsubmit = async (e) => {
      e.preventDefault();
      let d = Object.fromEntries(new FormData(e.target));
      if (!d.title.trim() || !d.message.trim()) return;
      if(authUser()){
        const b=e.target.querySelector('button');b.disabled=true;
        try{await ecAdmin.send(d);render();toast('Đã gửi tới quản trị viên.')}catch{b.disabled=false;toast('Chưa gửi được. Vui lòng thử lại.')}
        return;
      }
      db.reports = [{ ...d, at: Date.now() }, ...(db.reports || [])];
      persist();
      render();
      toast('Đã lưu báo lỗi trên thiết bị.');
    };
  if (route === 'grades' && $('#courseGrade')) {
    $('#courseGrade').onsubmit = (e) => {
      e.preventDefault();
      let d = new FormData(e.target),
        idx = [0, 1, 2, 3],
        w = idx.map((i) => Number(d.get('w' + i))),
        s = idx.map((i) => Number(d.get('s' + i)));
      let msg =
        Math.abs(w.reduce((a, b) => a + b, 0) - 100) > 1e-6
          ? 'Tổng trọng số phải bằng 100%.'
          : idx.some((i) => w[i] > 0 && String(d.get('s' + i)).trim() === '')
            ? 'Nhập điểm cho tất cả thành phần có trọng số lớn hơn 0.'
            : `Điểm tổng kết: ${(s.reduce((a, b, i) => a + b * w[i], 0) / 100).toFixed(2)}/10`;
      $('#courseResult').textContent = msg;
    };
  }
  if (route === 'resources')
    $('#resourceForm').onsubmit = (e) => {
      e.preventDefault();
      let d = Object.fromEntries(new FormData(e.target));
      try {
        const u = new URL(d.url);
        if (!['http:', 'https:'].includes(u.protocol)) throw Error();
        db.resources = [...(db.resources || []), { name: d.name.trim(), url: u.href }];
        persist();
        render();
        toast('Đã lưu tài liệu.');
      } catch {
        toast('Liên kết phải là HTTP hoặc HTTPS.');
      }
    };
}
function extraAction(a, id) {
  switch (a) {
    case 'signout':
      authLogout();
      return;
    case 'delete-profile':
      if (confirm('Xóa hồ sơ cá nhân trên trình duyệt?')) {
        db.profile = blankProfile();
        persist();
        render();
        toast('Đã xóa hồ sơ.');
      }
      return;
    case 'export-profile':
      downloadJSON('du-lieu-hoc-tap.json', db);
      return;
    case 'export-reports':
      downloadJSON('bao-loi.json', db.reports || []);
      return;
    case 'remove-resource':
      db.resources.splice(Number(id), 1);
      persist();
      render();
      return;
    case 'profile-avatar': {
      if (!profileOf().active) {
        toast('Mở hồ sơ trước khi đổi ảnh.');
        return;
      }
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/png,image/jpeg,image/webp';
      input.onchange = () => {
        const f = input.files[0];
        if (!f || !['image/png', 'image/jpeg', 'image/webp'].includes(f.type) || f.size > 8 * 1024 * 1024) {
          toast('Chọn ảnh PNG, JPG hoặc WebP dưới 8 MB.');
          return;
        }
        const img = new Image(),
          url = URL.createObjectURL(f);
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = c.height = 192;
          let size = Math.min(img.width, img.height);
          c.getContext('2d').drawImage(
            img,
            (img.width - size) / 2,
            (img.height - size) / 2,
            size,
            size,
            0,
            0,
            192,
            192,
          );
          URL.revokeObjectURL(url);
          db.profile = { ...profileOf(), avatar: c.toDataURL('image/jpeg', 0.85) };
          persist();
          render();
          toast('Đã đổi ảnh đại diện.');
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          toast('Không đọc được ảnh.');
        };
        img.src = url;
      };
      input.click();
      return;
    }
  }
}

const D24_ROWS = {
  'Giải tích 1': ['BAS1203', 'Giải tích 1', 3, 'Chưa rõ', 'd24-1'],
  'Đại số': ['BAS1201', 'Đại số', 3, 'Chưa rõ', 'd24-2'],
  'Tin học cơ sở 1': ['INT1154', 'Tin học cơ sở 1', 2, 'Chưa rõ', 'd24-3'],
  'Triết học Mác - Lênin': ['BAS1150', 'Triết học Mác - Lênin', 3, 'Chưa rõ', 'd24-4'],
  'Xác suất thống kê': ['BAS1226', 'Xác suất thống kê', 2, 'Chưa rõ', 'd24-5'],
  'Nhập môn kỹ thuật điện tử': ['ELE1386', 'Nhập môn kỹ thuật điện tử', 2, 'Chưa rõ', 'd24-6'],
  'Giải tích 2': ['BAS1204', 'Giải tích 2', 3, 'Chưa rõ', 'd24-7'],
  'Vật lý 1 và thí nghiệm': ['BAS1224', 'Vật lý 1 và thí nghiệm', 4, 'Chưa rõ', 'd24-8'],
  'Kinh tế chính trị Mác - Lênin': ['BAS1151', 'Kinh tế chính trị Mác - Lênin', 2, 'Chưa rõ', 'd24-9'],
  'Tin học cơ sở 2': ['INT1155', 'Tin học cơ sở 2', 2, 'Chưa rõ', 'd24-10'],
  'Toán kỹ thuật': ['BAS1221', 'Toán kỹ thuật', 3, 'Chưa rõ', 'd24-11'],
  'Cơ sở đo lường điện tử': ['ELE1305', 'Cơ sở đo lường điện tử', 2, 'Chưa rõ', 'd24-12'],
  'Cấu kiện điện tử': ['ELE13100', 'Cấu kiện điện tử', 3, 'Chưa rõ', 'd24-13'],
  'Vật lý 2 và thí nghiệm': ['BAS1225', 'Vật lý 2 và thí nghiệm', 4, 'Chưa rõ', 'd24-14'],
  'Chủ nghĩa xã hội Khoa học': ['BAS1152', 'Chủ nghĩa xã hội Khoa học', 2, 'Chưa rõ', 'd24-15'],
  'Xử lý tín hiệu số': ['ELE13101', 'Xử lý tín hiệu số', 3, 'Chưa rõ', 'd24-16'],
  'Lý thuyết mạch': ['ELE1318', 'Lý thuyết mạch', 3, 'Chưa rõ', 'd24-17'],
  'Điện tử số': ['ELE1309', 'Điện tử số', 3, 'Chưa rõ', 'digital'],
  'Điện tử tương tự': ['ELE1310', 'Điện tử tương tự', 3, 'Chưa rõ', 'd24-19'],
  'Tư tưởng Hồ Chí Minh': ['BAS1122', 'Tư tưởng Hồ Chí Minh', 2, 'Chưa rõ', 'd24-20'],
  'Pháp luật đại cương': ['BSA1221', 'Pháp luật đại cương', 2, 'Chưa rõ', 'd24-21'],
  'Lịch sử Đảng Cộng sản Việt Nam': ['BAS1153', 'Lịch sử Đảng Cộng sản Việt Nam', 2, 'MT:BAS1122', 'd24-22'],
  'Lý thuyết thông tin': ['ELE1319', 'Lý thuyết thông tin', 3, '–', 'info'],
  'Cấu trúc dữ liệu và giải thuật': ['INT13185', 'Cấu trúc dữ liệu và giải thuật', 3, '–', 'd24-24'],
  'Cơ sở điều khiển tự động': ['ELE1304', 'Cơ sở điều khiển tự động', 3, 'MT:BAS1221', 'control'],
  'Lý thuyết trường điện từ và siêu cao tần': [
    'ELE1320',
    'Lý thuyết trường điện từ và siêu cao tần',
    3,
    'MT:BAS1225',
    'd24-26',
  ],
  'Kiến trúc máy tính': ['INT13145', 'Kiến trúc máy tính', 3, 'MTQ:INT1155', 'd24-27'],
  'Đồ án thiết kế mạch điện tử': ['ELE1412', 'Đồ án thiết kế mạch điện tử', 2, 'Chưa rõ', 'd24-28'],
  'Truyền thông số': ['ELE1428', 'Truyền thông số', 2, 'Chưa rõ', 'd24-29'],
  'Điện tử công suất': ['ELE1308', 'Điện tử công suất', 3, 'Chưa rõ', 'd24-30'],
  'Kỹ thuật vi xử lý': ['ELE1317', 'Kỹ thuật vi xử lý', 3, 'Chưa rõ', 'd24-31'],
  'Mạng máy tính': ['INT1336', 'Mạng máy tính', 3, 'Chưa rõ', 'network'],
  'Thiết kế logic số': ['ELE1426', 'Thiết kế logic số', 3, 'Chưa rõ', 'd24-33'],
  'Thực hành cơ sở': ['OTC1301', 'Thực hành cơ sở', 3, 'Chưa rõ', 'd24-34'],
  'CAD/CAM': ['ELE1401', 'CAD/CAM', 2, 'Chưa rõ', 'd24-35'],
  'Cơ sở đóng gói và dải mạch': ['ELE14112', 'Cơ sở đóng gói và dải mạch', 2, 'Chưa rõ', 'd24-36'],
  'Đồ án thiết kế hệ thống số': ['ELE1411', 'Đồ án thiết kế hệ thống số', 2, 'Chưa rõ', 'd24-37'],
  'Phương pháp luận nghiên cứu khoa học': [
    'SKD1108',
    'Phương pháp luận nghiên cứu khoa học',
    2,
    'Chưa rõ',
    'd24-38',
  ],
  'Thiết kế hệ thống VLSI': ['ELE1423', 'Thiết kế hệ thống VLSI', 2, 'Chưa rõ', 'd24-39'],
  'Hệ thống nhúng': ['ELE1415', 'Hệ thống nhúng', 3, 'Chưa rõ', 'd24-40'],
  'Thiết kế vi mạch số': ['ELE14107', 'Thiết kế vi mạch số', 3, 'Chưa rõ', 'd24-41'],
  'Chuyên đề công nghệ bán dẫn': ['ELE14108', 'Chuyên đề công nghệ bán dẫn', 2, 'Chưa rõ', 'd24-42'],
  'Thị giác máy tính': ['ELE1422', 'Thị giác máy tính', 2, 'Chưa rõ', 'd24-43'],
  'Hệ điều hành nhúng': ['ELE1487', 'Hệ điều hành nhúng', 3, 'Chưa rõ', 'd24-44'],
  'Mạng cảm biến': ['ELE14102', 'Mạng cảm biến', 3, 'Chưa rõ', 'd24-45'],
  'Thiết kế vi mạch tương tự': ['ELE14109', 'Thiết kế vi mạch tương tự', 3, 'Chưa rõ', 'd24-46'],
  'Thực tập chuyên sâu': ['ELE14116', 'Thực tập chuyên sâu', 3, 'Chưa rõ', 'd24-47'],
  'Thiết bị ngoại vi và kỹ thuật ghép nối': [
    'ELE1427',
    'Thiết bị ngoại vi và kỹ thuật ghép nối',
    2,
    'Chưa rõ',
    'd24-48',
  ],
  'Nhập môn trí tuệ nhân tạo': ['INT1341', 'Nhập môn trí tuệ nhân tạo', 3, 'Chưa rõ', 'd24-49'],
  'Đồ án thiết kế hệ thống nhúng': ['ELE1413', 'Đồ án thiết kế hệ thống nhúng', 2, 'Chưa rõ', 'd24-50'],
  'Tiếng Anh (Course 3 Plus)': ['BAS1160', 'Tiếng Anh (Course 3 Plus)', 2, 'MT:BAS1159', 'd24-51'],
  'Kỹ năng đổi mới sáng tạo': ['SKD1111', 'Kỹ năng đổi mới sáng tạo', 1, 'Chưa rõ', 'd24-skd1111'],
};
const D24_COMMON = [
  'Giải tích 1',
  'Đại số',
  'Tin học cơ sở 1',
  'Triết học Mác - Lênin',
  'Xác suất thống kê',
  'Nhập môn kỹ thuật điện tử',
  'Giải tích 2',
  'Vật lý 1 và thí nghiệm',
  'Kinh tế chính trị Mác - Lênin',
  'Tin học cơ sở 2',
  'Toán kỹ thuật',
  'Cơ sở đo lường điện tử',
  'Cấu kiện điện tử',
  'Vật lý 2 và thí nghiệm',
  'Chủ nghĩa xã hội Khoa học',
  'Xử lý tín hiệu số',
  'Lý thuyết mạch',
  'Điện tử số',
  'Điện tử tương tự',
  'Tư tưởng Hồ Chí Minh',
  'Pháp luật đại cương',
  'Lịch sử Đảng Cộng sản Việt Nam',
  'Lý thuyết thông tin',
  'Cấu trúc dữ liệu và giải thuật',
  'Cơ sở điều khiển tự động',
  'Lý thuyết trường điện từ và siêu cao tần',
  'Kiến trúc máy tính',
  'Đồ án thiết kế mạch điện tử',
  'Truyền thông số',
  'Điện tử công suất',
  'Kỹ thuật vi xử lý',
  'Mạng máy tính',
  'Thiết kế logic số',
  'Thực hành cơ sở',
  'Kỹ năng đổi mới sáng tạo',
];
const D24_TRACKS = {
  'Thiết kế vi mạch': [
    'CAD/CAM',
    'Cơ sở đóng gói và dải mạch',
    'Đồ án thiết kế hệ thống số',
    'Phương pháp luận nghiên cứu khoa học',
    'Thiết kế hệ thống VLSI',
    'Hệ thống nhúng',
    'Thiết kế vi mạch số',
    'Chuyên đề công nghệ bán dẫn',
    'Thị giác máy tính',
    'Hệ điều hành nhúng',
    'Mạng cảm biến',
    'Thiết kế vi mạch tương tự',
    'Thực tập chuyên sâu',
  ],
  'Điện tử máy tính': [
    'CAD/CAM',
    'Đồ án thiết kế hệ thống số',
    'Hệ thống nhúng',
    'Thiết kế hệ thống VLSI',
    'Thiết bị ngoại vi và kỹ thuật ghép nối',
    'Nhập môn trí tuệ nhân tạo',
    'Phương pháp luận nghiên cứu khoa học',
    'Đồ án thiết kế hệ thống nhúng',
    'Mạng cảm biến',
    'Hệ điều hành nhúng',
    'Thực tập chuyên sâu',
    'Thị giác máy tính',
    'Thiết kế vi mạch số',
  ],
};
const D24_PLAN = {
  'Thiết kế vi mạch': [
    ['Giải tích 1', 'Đại số', 'Tin học cơ sở 1', 'Triết học Mác - Lênin'],
    [
      'Xác suất thống kê',
      'Nhập môn kỹ thuật điện tử',
      'Giải tích 2',
      'Vật lý 1 và thí nghiệm',
      'Kinh tế chính trị Mác - Lênin',
      'Tin học cơ sở 2',
    ],
    [
      'Toán kỹ thuật',
      'Cơ sở đo lường điện tử',
      'Cấu kiện điện tử',
      'Vật lý 2 và thí nghiệm',
      'Chủ nghĩa xã hội Khoa học',
    ],
    [
      'Xử lý tín hiệu số',
      'Lý thuyết mạch',
      'Điện tử số',
      'Điện tử tương tự',
      'Tư tưởng Hồ Chí Minh',
      'Pháp luật đại cương',
    ],
    [
      'Lịch sử Đảng Cộng sản Việt Nam',
      'Lý thuyết thông tin',
      'Cấu trúc dữ liệu và giải thuật',
      'Cơ sở điều khiển tự động',
      'Lý thuyết trường điện từ và siêu cao tần',
      'Kiến trúc máy tính',
    ],
    [
      'Đồ án thiết kế mạch điện tử',
      'Truyền thông số',
      'Điện tử công suất',
      'Kỹ thuật vi xử lý',
      'Mạng máy tính',
      'Thiết kế logic số',
      'Thực hành cơ sở',
      'Kỹ năng đổi mới sáng tạo',
    ],
    [
      'CAD/CAM',
      'Cơ sở đóng gói và dải mạch',
      'Đồ án thiết kế hệ thống số',
      'Phương pháp luận nghiên cứu khoa học',
      'Thiết kế hệ thống VLSI',
      'Hệ thống nhúng',
      'Thiết kế vi mạch số',
    ],
    [
      'Chuyên đề công nghệ bán dẫn',
      'Thị giác máy tính',
      'Hệ điều hành nhúng',
      'Mạng cảm biến',
      'Thiết kế vi mạch tương tự',
      'Thực tập chuyên sâu',
    ],
  ],
  'Điện tử máy tính': [
    ['Giải tích 1', 'Đại số', 'Tin học cơ sở 1', 'Triết học Mác - Lênin'],
    [
      'Xác suất thống kê',
      'Nhập môn kỹ thuật điện tử',
      'Giải tích 2',
      'Vật lý 1 và thí nghiệm',
      'Kinh tế chính trị Mác - Lênin',
      'Tin học cơ sở 2',
    ],
    [
      'Toán kỹ thuật',
      'Cơ sở đo lường điện tử',
      'Cấu kiện điện tử',
      'Vật lý 2 và thí nghiệm',
      'Chủ nghĩa xã hội Khoa học',
    ],
    [
      'Xử lý tín hiệu số',
      'Lý thuyết mạch',
      'Điện tử số',
      'Điện tử tương tự',
      'Tư tưởng Hồ Chí Minh',
      'Pháp luật đại cương',
    ],
    [
      'Lịch sử Đảng Cộng sản Việt Nam',
      'Lý thuyết thông tin',
      'Cấu trúc dữ liệu và giải thuật',
      'Cơ sở điều khiển tự động',
      'Lý thuyết trường điện từ và siêu cao tần',
      'Kiến trúc máy tính',
    ],
    [
      'Đồ án thiết kế mạch điện tử',
      'Truyền thông số',
      'Điện tử công suất',
      'Kỹ thuật vi xử lý',
      'Mạng máy tính',
      'Thiết kế logic số',
      'Thực hành cơ sở',
      'Kỹ năng đổi mới sáng tạo',
    ],
    [
      'CAD/CAM',
      'Đồ án thiết kế hệ thống số',
      'Hệ thống nhúng',
      'Thiết kế hệ thống VLSI',
      'Thiết bị ngoại vi và kỹ thuật ghép nối',
      'Nhập môn trí tuệ nhân tạo',
      'Phương pháp luận nghiên cứu khoa học',
    ],
    [
      'Đồ án thiết kế hệ thống nhúng',
      'Mạng cảm biến',
      'Hệ điều hành nhúng',
      'Thực tập chuyên sâu',
      'Thị giác máy tính',
      'Thiết kế vi mạch số',
    ],
  ],
};
function curriculumPlan(cohort, major, track) {
  let plan;
  if (major !== 'electronics') {
    plan = EXTRA_PLANS[major === 'automation' ? track : major];
  } else if (cohort !== 'D24') {
    plan = D25_ELECTRONICS[track];
  } else {
    plan = D24_PLAN[track].map(term => term.map(name => [name, D24_ROWS[name][2], D24_ROWS[name][0]]));
  }
  return plan?.map(term => term.filter(([name]) => !/^Tiếng Anh\s*\(?Course\s+[23]\)?(?:\s*\*|\s*\(\*\))?$/i.test(name.trim())));
}
let gradeTab = 'total',
  curriculumCohort = '',
  curriculumMajor = '',
  curriculumTrack = '';
function gradesPage() {
  return `<div class="small muted"><a class="link" href="#home">Trang chủ</a> / Công cụ tính điểm PTIT</div><div class="pagehead"><h1>Công cụ tính điểm PTIT</h1></div><div class="grade-tabs" role="tablist">${[
    ['total', 'Tính điểm tổng kết'],
    ['convert', 'Quy đổi điểm hệ 10 ↔ hệ 4'],
  ]
    .map(
      ([k, t]) =>
        `<button type="button" role="tab" aria-selected="${gradeTab === k}" class="${gradeTab === k ? 'active' : ''}" onclick="gradeTab='${k}';render()">${t}</button>`,
    )
    .join('')}</div>${gradeTab === 'total' ? originalGradesPage() : conversionPage()}`;
}
function curriculumMainPage() {
  return `<div class="small muted"><a class="link" href="#home">Trang chủ</a> / Tài liệu học tập</div><div class="pagehead"><h1>Tài liệu học tập</h1><p class="muted">Tra cứu học phần theo khóa, ngành, chuyên ngành và học kỳ.</p></div>${curriculumPage()}`;
}
// Elective browser: same interface for every curriculum and cohort.
let electiveMemory = {};
function electiveStorageKey() { return authStorageKey('ec-elective-shortlist-v1'); }
function electiveRead() {
  try { return JSON.parse(localStorage.getItem(electiveStorageKey()) || '{}') || {}; }
  catch { return electiveMemory[electiveStorageKey()] || {}; }
}
function electiveWrite(value) {
  electiveMemory[electiveStorageKey()] = value;
  try { localStorage.setItem(electiveStorageKey(), JSON.stringify(value)); } catch {}
}
function electiveGroupHTML(name, tc, options, key, mismatch) {
  const selection = electiveRead()[key] || [];
  const entries = options.map(([n, credits], i) => {
    const code = courseCode(n) || db.subjects.find(s => s.name.toLowerCase() === n.toLowerCase())?.code || '';
    const url = COURSE_DRIVE_LINKS[driveKey(n)] ?? COURSE_DRIVE_LINKS[n] ?? '';
    return {n, credits, code, url, i, available: validDriveLink(url)};
  });
  const available = entries.filter(x=>x.available).length;
  if (!entries.length) return `<tr class="elective-table-row"><td colspan="4"><div class="elective-empty-group"><div><span class="elective-kicker">TỰ CHỌN</span><h3>${esc(name)}</h3><p>Chưa có danh sách môn lựa chọn cho nhóm này.</p></div><span class="elective-credit">${tc ?? '—'} TC nhóm</span></div></td></tr>`;
  return `<tr class="elective-table-row"><td colspan="4"><details class="elective-group" data-elective-key="${esc(key)}"><summary><div class="elective-group-main"><span class="elective-kicker">TỰ CHỌN</span><h3>${esc(name)}</h3><span class="elective-group-meta">${entries.length} môn lựa chọn · ${available} có tài liệu</span></div><div class="elective-summary-side"><span class="elective-credit">${tc ?? '—'} TC nhóm</span><span class="elective-selected-count">${selection.length} đã đánh dấu</span><span class="elective-chevron" aria-hidden="true">⌄</span></div></summary><div class="elective-content"><div class="elective-controls"><input type="search" placeholder="Tìm tên môn hoặc mã học phần…" aria-label="Tìm môn tự chọn" oninput="electiveFilter(this)"><select aria-label="Lọc môn tự chọn" onchange="electiveFilter(this)"><option value="all">Tất cả môn</option><option value="drive">Có tài liệu</option><option value="selected">Đã đánh dấu</option><option value="missing">Chưa có tài liệu</option></select></div><p class="elective-hint">Đánh dấu các môn bạn quan tâm để dễ so sánh. Danh sách lưu trên trình duyệt, không phải đăng ký học phần.</p>${mismatch ? '<p class="elective-warning">Tín chỉ nhóm và từng môn chưa thống nhất theo dữ liệu gốc; cần đối chiếu chương trình đào tạo.</p>' : ''}<div class="elective-grid">${entries.map(({n,credits,code,url,i,available})=>`<article class="elective-course${selection.includes(n) ? ' is-selected' : ''}" data-search="${esc(normEC(n+' '+code))}" data-available="${available?'1':'0'}"><div class="elective-course-top"><span class="elective-code">${esc(code || 'Chưa có mã')}</span><span class="elective-credit">${credits ?? '—'} TC</span></div><h4>${esc(n)}</h4><div class="elective-course-footer"><span class="elective-resource ${available?'has-drive':''}">${available?'● Có tài liệu':'○ Chưa có tài liệu'}</span>${available?`<a class="elective-drive" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Mở Drive ↗</a>`:''}</div><label class="elective-choice"><input type="checkbox" value="${esc(n)}" ${selection.includes(n)?'checked':''} onchange="electiveChoose(this)"><span>Đánh dấu quan tâm</span></label></article>`).join('')}</div><p class="elective-no-results" hidden>Không tìm thấy môn phù hợp với bộ lọc.</p></div></details></td></tr>`;
}
function electiveFilter(control) {
  const group = control.closest('.elective-group');
  const q = normEC(group.querySelector('input[type=search]').value);
  const mode = group.querySelector('select').value;
  let visible = 0;
  group.querySelectorAll('.elective-course').forEach(card=>{
    const selected = card.querySelector('input[type=checkbox]').checked;
    const match = card.dataset.search.includes(q) && (mode === 'all' || (mode === 'drive' && card.dataset.available === '1') || (mode === 'missing' && card.dataset.available === '0') || (mode === 'selected' && selected));
    card.hidden = !match; if(match) visible++;
  });
  group.querySelector('.elective-no-results').hidden = visible !== 0;
}
function electiveChoose(input) {
  const group = input.closest('.elective-group'), key = group.dataset.electiveKey;
  const data = electiveRead(), selected = new Set(data[key] || []);
  if(input.checked) selected.add(input.value); else selected.delete(input.value);
  data[key] = [...selected]; electiveWrite(data);
  input.closest('.elective-course').classList.toggle('is-selected',input.checked);
  group.querySelector('.elective-selected-count').textContent = selected.size + ' đã đánh dấu';
  electiveFilter(input);
}

function curriculumPage() {
  const p = profileOf(),
    c = COHORT_PROGRAMS[curriculumCohort] ? curriculumCohort : p.cohort || 'D24',
    available = programsFor(c),
    m = [curriculumMajor, p.major].find((id) => available.some((x) => x.id === id)) || 'electronics',
    prog = programOf(m),
    tracks = prog.tracks || [],
    track =
      [curriculumTrack, p.track].find((t) => tracks.includes(t)) ||
      (m === 'electronics' ? 'Thiết kế vi mạch' : tracks[0]),
    year = 2000 + Number(c.slice(1));
  const plan = curriculumPlan(c, m, track);
  const all = plan.flat();
  const link = (n, id) => driveCourseCell(n, id);
  const table = (ns, semester) =>
    `<div class="curriculum-scroll elective-curriculum-scroll"><table class="curriculum-table elective-curriculum-table"><thead><tr>${['Mã MH', 'Tên học phần', 'Số TC', 'Tài liệu Google Drive'].map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${ns
      .map(([n, tc, code], rowIndex) => {
        const r = m === 'electronics' ? D24_ROWS[n] : null;
        const isElective = /^(Học phần tự chọn|Tự chọn)\s*\d+/i.test(n);
        if (isElective) {
          const options = curriculumOptions(m, track, n);
          // Keep saved choices keyed to the original positions before removing the duplicate course.
          const savedIndex = m === 'telecom' && semester === 8 ? rowIndex + 1 : rowIndex;
          return electiveGroupHTML(n, tc, options, JSON.stringify([c,m,track,semester,savedIndex,n]), options.some(([, credits]) => credits > tc));
        }
        return `<tr class="regular-course-row"><td><code>${esc(code || courseCode(n) || r?.[0] || '—')}</code></td><td><b>${esc(n)}</b></td><td>${tc ?? '—'}</td><td>${link(n, r?.[4])}</td></tr>`;
      })
      .join('')}</tbody></table></div>`;
  return `<div class="card curriculum-filters"><label>Chọn khóa<select onchange="curriculumCohort=this.value;curriculumTrack='';if(!programsFor(this.value).some(x=>x.id===curriculumMajor))curriculumMajor='';render()">${[26, 25, 24].map((n) => `<option value="D${n}" ${c === 'D' + n ? 'selected' : ''}>Khóa D${n} (Tuyển sinh 20${n})</option>`).join('')}</select></label><label>Chọn ngành<select onchange="curriculumMajor=this.value;curriculumTrack='';render()">${available.map((x) => `<option value="${x.id}" ${m === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>${tracks.length ? `<label>Chuyên ngành<select onchange="curriculumTrack=this.value;render()">${tracks.map((t) => `<option ${track === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>` : ''}</div><h2>${esc(prog.name)}</h2><p class="muted">${c} · ${esc(track || 'Đại trà')} · ${all.length} học phần</p>${Array.from(
    { length: plan.length },
    (_, i) => {
      const y = year + Math.floor(i / 2),
        ns = plan[i] || [],
        tc = ns.reduce((s, r) => s + (r[1] ?? 0), 0),
        miss = ns.some((r) => r[1] == null);
      return `<section class="card semester-card"><div class="between"><div><h2>Học kỳ ${i + 1} · Năm ${Math.floor(i / 2) + 1}</h2><p class="muted small">Học kỳ ${(i % 2) + 1} · Năm học ${y} – ${y + 1}</p></div><span class="tag">${ns.length ? `${ns.length} học phần · ${miss ? (tc ? tc + ' tín chỉ đã biết' : 'Chưa có số tín chỉ') : tc + ' tín chỉ'}` : 'Chưa có dữ liệu'}</span></div>${ns.length ? table(ns, i + 1) : '<p class="muted">Chưa có dữ liệu phân kỳ.</p>'}</section>`;
    },
  ).join('')}`;
}
const conversionBands = [
  [9, 10, 'A+', 4],
  [8.5, 9, 'A', 3.7],
  [8, 8.5, 'B+', 3.5],
  [7, 8, 'B', 3],
  [6.5, 7, 'C+', 2.5],
  [5.5, 6.5, 'C', 2],
  [5, 5.5, 'D+', 1.5],
  [4, 5, 'D', 1],
  [0, 4, 'F', 0],
];
function conversionPage() {
  return `<div class="card stack"><h2>Quy đổi điểm hệ 10 ↔ hệ 4</h2><p class="notice">Bảng minh họa có thể khác quy chế PTIT áp dụng cho từng khóa. Quy đổi ngược trả về khoảng điểm, không phải một điểm duy nhất.</p><div class="grade-row"><label>Chiều quy đổi<select id="convertDirection" onchange="convertScore()"><option value="10">Hệ 10 → hệ 4</option><option value="4">Hệ 4 → hệ 10</option></select></label><label>Điểm<input id="convertInput" type="number" min="0" max="10" step="0.01" oninput="convertScore()" placeholder="Nhập điểm"></label></div><div id="convertResult" class="notice">Nhập điểm để quy đổi.</div><div class="curriculum-scroll"><table class="curriculum-table"><thead><tr><th>Hệ 10</th><th>Điểm chữ</th><th>Hệ 4</th></tr></thead><tbody>${conversionBands.map(([a, b, l, v]) => `<tr><td>${a} – ${b}${b === 10 ? '' : ' (không gồm ' + b + ')'}</td><td>${l}</td><td>${v}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function convertScore() {
  let d = $('#convertDirection').value,
    i = $('#convertInput'),
    v = Number(i.value);
  i.max = d;
  let r =
    d === '10'
      ? conversionBands.find(([a, b]) => v >= a && (v < b || (b === 10 && v === 10)))
      : conversionBands.find((x) => Math.abs(x[3] - v) < 1e-8);
  $('#convertResult').textContent = !i.value
    ? 'Nhập điểm để quy đổi.'
    : v < 0 || v > Number(d)
      ? 'Điểm nằm ngoài thang điểm.'
      : !r
        ? 'Điểm hệ 4 không trùng mức quy đổi trong bảng.'
        : d === '10'
          ? `${r[2]} · ${r[3]}/4`
          : `${r[2]} · từ ${r[0]} đến ${r[1]}${r[1] === 10 ? ' (bao gồm 10)' : ' (không gồm cận trên)'}`;
}

// Shared default links for deployment: keys are exact course names or IDs.
function driveKey(n, id) {
  const sub = db.subjects.find((x) => (id ? x.id === id : x.name.toLowerCase() === n.toLowerCase()));
  return sub?.id || n.normalize('NFC').trim().toLowerCase();
}
function validDriveLink(v) {
  try {
    const u = new URL(v);
    return (
      u.protocol === 'https:' &&
      ['drive.google.com', 'docs.google.com'].includes(u.hostname) &&
      !u.username &&
      !u.password
    );
  } catch {
    return false;
  }
}
let azotaSubjectIndex = 0;
function azotaPage() {
  const subjects = Object.entries(COURSE_AZOTA_EXAMS);
  const [, exams] = subjects[azotaSubjectIndex];
  const rows = exams.map(({ label, url }) =>
    `<div class="rowitem"><b>${esc(label)}</b>${azotaExamLink(url)}</div>`
  ).join('');
  return `<div class="pagehead"><h1>Ôn tập Azota</h1></div>
    <div class="card stack">
      <label>Chọn môn<select onchange="azotaSubjectIndex=this.selectedIndex;render()">
        ${subjects.map(([name], i) => `<option ${i === azotaSubjectIndex ? 'selected' : ''}>${esc(name)}</option>`).join('')}
      </select></label>
      ${rows}
    </div>`;
}

function azotaExamLink(link) {
  try {
    const url = new URL(link);
    if (url.protocol === 'https:' && !url.username && !url.password &&
        (url.hostname === 'azota.vn' || url.hostname.endsWith('.azota.vn'))) {
      return `<a class="link" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">Làm đề Azota ↗</a>`;
    }
  } catch {}
  return '<span class="muted small">Chưa có đề</span>';
}

function driveCourseCell(n, id) {
  const k = driveKey(n, id),
    v = COURSE_DRIVE_LINKS[k] ?? COURSE_DRIVE_LINKS[n] ?? '';
  return `<div class="drive-cell">${validDriveLink(v) ? `<a class="link" href="${esc(v)}" target="_blank" rel="noopener noreferrer">Mở tài liệu Drive ↗</a>` : '<span class="muted small">Chưa có tài liệu</span>'}</div>`;
}

