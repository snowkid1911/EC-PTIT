
// ===== study.js =====
'use strict';
const ico = (k) => `<svg class="ic" aria-hidden="true"><use href="#i-${k}"></use></svg>`;
const normEC = (t) =>
  String(t ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
const day = (d) => new Date(d).toLocaleDateString('sv-SE');
const sheetURL =
  'https://docs.google.com/spreadsheets/d/1aGNiNvKff1xrkm5Pi4V0_aBt4jjcDF4bgKChdi0Pb48/edit?gid=1216709917#gid=1216709917';
const subMeta = {
  'd24-7':['sigma','teal'],
  'd24-4': ['brain', 'purple'],
  'd24-9': ['chart-no-axes-combined', 'teal'],
  'd24-15': ['users', 'blue'],
  'd24-20': ['book-open', 'orange'],
  'd24-21': ['scale', 'purple'],
  'd24-22': ['landmark', 'red'],
  'd24-11': ['sigma', 'blue'],
  'd24-5': ['chart-pie', 'teal'],
  digital: ['binary', 'teal'],
  info: ['network', 'purple'],
  control: ['cog', 'blue'],
  program: ['braces', 'orange'],
  math: ['sigma', 'blue'],
  network: ['network', 'red'],
};
function subjectsWithQuestions() {
  const ids = new Set(mcq().map((q) => q.subject));
  return [...new Set(['d24-7', 'd24-22', 'd24-11', 'd24-4', 'd24-9', 'd24-15', 'd24-20', 'd24-21', 'd24-5', ...ids])]
    .filter((x) => ids.has(x))
    .map(subject)
    .filter(Boolean);
}
function subRow(s) {
  const [i, t] = subMeta[s.id] || ['book-text', 'blue'],
    qs = mcq(s.id);
  const right = new Set(
    db.history.flatMap((h) => h.items?.filter((x) => x.correct && x.q.subject === s.id).map((x) => x.q.id) || []),
  );
  return `<a class="subRow" href="#subject/${esc(s.id)}"><span class="tint ${t}">${ico(i)}</span><span><b>${esc(s.name)}</b><small>${s.code ? esc(s.code) + ' · ' : ''}${qs.length} câu hỏi${right.size ? ' · Đúng ' + right.size + ' câu' : ''}</small></span>${ico('chevron-right')}</a>`;
}
function resLine() {
  return `<a class="resLine" href="${sheetURL}" target="_blank" rel="noopener noreferrer">${ico('file-spreadsheet')} Tài liệu trắc nghiệm của CLB Điện tử PTIT</a>`;
}
function subjectsPage() {
  let list = subjectsWithQuestions();
  return (
    pagehead(
      'Trắc nghiệm',
      'Chọn môn để luyện theo chủ đề hoặc làm đề có giới hạn thời gian.',
      routeLink(ico('timer') + ' Tạo đề thi thử', 'exam'),
    ) +
    `<div class="filters"><input id="subjectSearch" type="search" placeholder="Tìm môn học…" aria-label="Tên môn"><span class="tag">${list.length} môn học</span></div><div id="subjectGrid" class="subGrid">${list.map(subRow).join('')}</div><p hidden id="noSubjects">Không tìm thấy môn học phù hợp.</p>${resLine()}`
  );
}
function todayPanel() {
  const today = day(Date.now()),
    daily = db.history.filter((x) => day(x.date) === today);
  const answers = daily.reduce((n, h) => n + h.items.filter((x) => x.selected != null).length, 0);
  const codes = Object.keys(db.dailyCodes || {}).filter((x) => x.startsWith(today + '|')).length;
  const goal = db.goal || 20,
    done = answers + codes,
    pct = Math.min(100, Math.floor((done * 100) / goal));
  return `<section class="panel daily"><div class="between"><h3>Mục tiêu hôm nay</h3><button class="plain" title="Đổi mục tiêu" aria-label="Đổi mục tiêu" data-ec="goal">${ico('pencil-line')}</button></div>
 <div class="dayGrid"><div class="ring" style="--pct:${pct}%"><b>${pct}%</b></div><div><strong>${done}<span> / ${goal}</span></strong><p>${pct === 100 ? 'Đã đạt mục tiêu' : 'Bài đã hoàn thành'}</p></div></div>
 <div class="dayCounts"><span>${ico('book-open-check')} ${answers} câu hỏi</span><span>${ico('code-xml')} ${codes} bài code</span></div></section>`;
}
function quickLinks() {
  const items = [
    ['wrong', 'rotate-ccw', 'Ôn câu sai', db.wrong.length, 'red'],
    ['saved', 'bookmark', 'Câu hỏi đã lưu', db.saved.length, 'orange'],
    ['code/saved', 'file-code-2', 'Bài code đã lưu', (db.codeStars || []).length, 'teal'],
    ['history', 'history', 'Lịch sử làm bài', db.history.length, 'blue'],
  ];
  return `<section class="panel links"><h3>Góc ôn tập</h3>${items.map(([url, ic, text, n, t]) => `<a href="#${url}"><span class="tint ${t}">${ico(ic)}</span>${text}<b>${n}</b>${ico('chevron-right')}</a>`).join('')}</section>`;
}
function home() {
  const name = authUser() ? profileOf().name.trim().split(/\s+/).pop() : '';
  let last = problems.get(db.lastCode),
    resume = session
      ? ['quiz', 'Tiếp tục làm bài']
      : last
        ? ['lab/' + last.id, 'Tiếp tục ' + last.id]
        : ['subjects', 'Luyện trắc nghiệm'];
  return `<section class="hero clubHero">
 <div class="heroCopy"><svg class="ecHeroCircuit" viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><pattern id="ecHeroDots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#b9e8ff" opacity=".34"/></pattern><linearGradient id="ecChipFill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1c76c9"/><stop offset="1" stop-color="#091c59"/></linearGradient><radialGradient id="ecGlow"><stop stop-color="#62d9ff" stop-opacity=".40"/><stop offset="1" stop-color="#62d9ff" stop-opacity="0"/></radialGradient></defs>
<rect width="640" height="480" fill="url(#ecHeroDots)" opacity=".34"/><circle cx="510" cy="88" r="190" fill="url(#ecGlow)"/>
<g fill="none" stroke="#9cdeff" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" opacity=".48">
<path d="M0 48H88L123 83H223L252 54H416M0 72H68L108 112H195M0 14H145L168 37H313L343 7H420M640 32H588L563 57H547M640 86H551M640 124H588L566 146H551M640 178H604L572 146M640 211H568L531 174V146M510 147V207L550 247H640M485 147V180L455 210H420M462 147V179L429 212H364M439 147V168L400 207H328M0 365H81L119 403H214L248 369H327M0 391H62L108 437H200M0 449H77L104 476H255M640 340H581L546 375H425L395 405H327M640 387H575L537 425H461M640 443H581L545 479H351"/>
<g fill="#a7e6ff" stroke="none"><circle cx="195" cy="112" r="3.2"/><circle cx="223" cy="83" r="3.2"/><circle cx="313" cy="37" r="3.2"/><circle cx="420" cy="7" r="3.2"/><circle cx="420" cy="210" r="3.2"/><circle cx="364" cy="212" r="3.2"/><circle cx="328" cy="207" r="3.2"/><circle cx="327" cy="369" r="3.2"/><circle cx="200" cy="437" r="3.2"/><circle cx="255" cy="476" r="3.2"/><circle cx="327" cy="405" r="3.2"/><circle cx="461" cy="425" r="3.2"/><circle cx="351" cy="479" r="3.2"/><circle cx="252" cy="54" r="3.2"/><circle cx="550" cy="247" r="3.2"/></g></g><g transform="translate(484 85) rotate(-10)" opacity=".84">
<rect x="-68" y="-68" width="136" height="136" rx="17" fill="none" stroke="#a8e9ff" stroke-width="1.3" opacity=".35"/>
<g stroke="#c0efff" stroke-width="3" stroke-linecap="round"><path d="M-36 -49V-61 M-36 49V61 M-49 -36H-61 M49 -36H61"/><path d="M-24 -49V-61 M-24 49V61 M-49 -24H-61 M49 -24H61"/><path d="M-12 -49V-61 M-12 49V61 M-49 -12H-61 M49 -12H61"/><path d="M0 -49V-61 M0 49V61 M-49 0H-61 M49 0H61"/><path d="M12 -49V-61 M12 49V61 M-49 12H-61 M49 12H61"/><path d="M24 -49V-61 M24 49V61 M-49 24H-61 M49 24H61"/><path d="M36 -49V-61 M36 49V61 M-49 36H-61 M49 36H61"/></g><rect x="-49" y="-49" width="98" height="98" rx="10" fill="url(#ecChipFill)" stroke="#a0e8ff" stroke-width="2"/><rect x="-36" y="-36" width="72" height="72" rx="5" fill="none" stroke="#78cfff" stroke-width="1" opacity=".8"/><circle cx="-40" cy="-40" r="2" fill="#d5f7ff"/><path d="M-22 4h10l7-17 12 30 8-13h9" fill="none" stroke="#e0fbff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g></svg><div class="heroMark">${ico('graduation-cap')} CLB Điện tử PTIT</div>
 <h1>${name ? 'Chào ' + esc(name) + '!' : 'Ôn thi cùng EC'}</h1>
 <p>${session ? esc(session.title) + ' · ' + Object.keys(session.answers).length + '/' + session.items.length + ' câu' : 'Luyện trắc nghiệm, viết code và theo dõi tiến độ học tập của bạn.'}</p>
 <div class="actions">${routeLink(ico(session ? 'circle-play' : 'book-open') + ' ' + resume[1], resume[0])}${routeLink(ico('timer') + ' Thi thử', 'exam', 'ghost')}${routeLink(ico('library') + ' Tài liệu', 'curriculum', 'ghost')}</div></div>
 <figure class="clubHeroPhoto"><img src="assets/q9/c4dad6a60f495e9937dc.webp" alt="Ảnh tập thể CLB Điện tử PTIT" width="1536" height="1024"><figcaption><a href="https://www.facebook.com/CLBDienTuPTIT" target="_blank" rel="noopener noreferrer">CLB Điện tử PTIT ${ico('chevron-right')}</a></figcaption></figure>
 </section>
 <div class="dashboard"><div class="leftPane">
 <div class="sectionTitle"><h2>Luyện lập trình</h2><a href="#mock">${ico('timer')} Thi thử DSA</a></div>
 <div class="courses">${['c', 'cpp', 'dsa'].map(courseCard).join('')}</div>
 <div class="sectionTitle"><h2>Trắc nghiệm</h2><a href="#subjects">Xem tất cả ${ico('chevron-right')}</a></div>
 <div class="subGrid">${subjectsWithQuestions().slice(0, 10).map(subRow).join('')}</div>${resLine()}
 </div><aside class="rightPane">${todayPanel()}${quickLinks()}
</aside></div>`;
}
function searchPage() {
  const q = normEC(searchTerm);
  if (!q) return pagehead('Tìm kiếm', 'Nhập từ khóa trên thanh tìm kiếm.');
  const pr = CATALOG.filter((x) => matches(x, q)),
    ss = db.subjects.filter((s) => normEC(s.name + ' ' + s.code + ' ' + (COURSE_CODE_ALIASES[s.name] || '')).includes(q)),
    qs = mcq().filter((x) => normEC(x.topic + ' ' + x.text).includes(q));
  let out = pagehead('Kết quả tìm kiếm', 'Từ khóa “' + esc(searchTerm) + '”');
  if (pr.length)
    out += `<div class="sectionTitle"><h2>Lập trình (${pr.length})</h2><a href="#code/all/${encodeURIComponent(q)}">Mở danh sách</a></div><div class="panel list">${pr.slice(0, 6).map(taskRow).join('')}</div>`;
  if (ss.length)
    out += `<div class="sectionTitle"><h2>Môn học (${ss.length})</h2></div><div class="subGrid">${ss.map((s) => (mcq(s.id).length ? subRow(s) : `<a class="subRow" href="#${courseAliases[s.id] ? 'code/' + courseAliases[s.id] : 'curriculum'}">${ico('library')} <span><b>${esc(s.name)}</b><small>${esc(s.code || '')}</small></span> ${ico('chevron-right')}</a>`)).join('')}</div>`;
  if (qs.length)
    out += `<div class="sectionTitle"><h2>Câu hỏi (${qs.length})</h2></div><div class="card">${qs
      .slice(0, 80)
      .map(
        (x) =>
          `<div class="rowitem"><div><b>${esc(x.text)}</b><p>${esc(subject(x.subject)?.name)}</p></div>${button('Luyện tập', 'single:' + x.id, 'secondary')}</div>`,
      )
      .join(
        '',
      )}${qs.length > 80 ? '<p>Đang hiện 80 kết quả đầu. Thêm từ khóa để thu hẹp kết quả.</p>' : ''}</div>`;
  return (
    out +
    (qs.length + ss.length + pr.length
      ? ''
      : empty('Không tìm thấy kết quả', 'Thử nhập tên môn hoặc mã bài, ví dụ DSA01003.'))
  );
}
function bindEC(route, id) {
  if (!['lab', 'mock'].includes(route) && mockOpen()) $('#main').insertAdjacentHTML('afterbegin', examRibbon());
  if (route === 'code') bindCatalog(id);
  if (route === 'lab') bindLab(id);
  if (route === 'subjects')
    $('#subjectSearch').oninput = () => {
      const search = normEC($('#subjectSearch').value);
      let n = 0;
      Array.from($('#subjectGrid').children).forEach((r, i) => {
        r.hidden = !normEC(r.textContent + ' ' + subjectsWithQuestions()[i].code).includes(search);
        if (!r.hidden) n++;
      });
      $('#noSubjects').hidden = !!n;
    };
  if (route === 'quiz') {
    const nav = $('.qnav'),
      current = $('.qnav .current');
    if (current && nav.scrollHeight > nav.clientHeight) {
      const rect = current.getBoundingClientRect(),
        viewport = nav.getBoundingClientRect();
      if (rect.bottom > viewport.bottom || rect.top < viewport.top)
        nav.scrollTop += rect.top - viewport.top - (nav.clientHeight - rect.height) / 2;
    }
    const img = $('.math-paper img');
    if (img) {
      img.tabIndex = 0;
      img.title = 'Phóng to đề';
      img.onclick = () =>
        showModal(
          `<div class="between"><h3>Đề gốc</h3>${button('Đóng', 'close-modal', 'secondary')}</div><img class="paperZoom" src="${esc(img.src)}" alt="Đề gốc">`,
        );
      img.onkeydown = (e) => {
        if (e.key === 'Enter') img.click();
      };
    }
  }
  if (EC_BOOT.local) {
    document.querySelectorAll('footer a[href="#profile"]').forEach((a) => {
      a.href = '#history';
      a.textContent = 'Lịch sử làm bài';
    });
    if (['profile', 'account', 'register', 'login'].includes(route))
      $('#main').innerHTML = empty(
        'Hồ sơ trên thiết bị',
        'Bản web riêng lưu tiến độ trong trình duyệt này. Bản chạy bằng Python hỗ trợ tài khoản SQLite.',
        routeLink('Lịch sử làm bài', 'history'),
      );
  }
}
document.addEventListener('keydown', (e) => {
  if (
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    $('#modal').open ||
    e.target.matches('textarea,input,select,[contenteditable]')
  )
    return;
  if (e.key === '/') {
    e.preventDefault();
    $('#globalSearchInput').focus();
  }
  if (e.key === 'Escape') $('#sidebar').classList.remove('open');
  if (location.hash === '#quiz' && session) {
    let i = 'abcd'.indexOf(e.key.toLowerCase());
    if (/^[1-4]$/.test(e.key)) i = +e.key - 1;
    if (i >= 0 && !e.repeat) act('choose:' + i);
    if (e.key === 'ArrowRight') act('next');
    if (e.key === 'ArrowLeft') act('prev');
  }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ec]');
  if (!b) return;
  const k = b.dataset.ec;
  if (k === 'quick') {
    if(ecPerf.guard('subject',b.dataset.id,()=>b.click()))return;
    let s = subject(b.dataset.id);
    start(shuffle(mcq(s.id).filter((q) => q.answer != null)).slice(0, 10), 'practice', s.name + ' · Ôn nhanh');
  }
  if (k === 'goal') {
    showModal(
      `<form class="stack" id="goalForm"><div class="between"><h2>Mục tiêu mỗi ngày</h2><button type="button" class="plain" data-action="close-modal" aria-label="Đóng">${ico('x')}</button></div><p>Mỗi câu đã trả lời trong bài đã nộp tính một lượt. Mỗi bài code khớp mẫu ở chế độ luyện tập được tính một lần trong ngày. Chạy bản tham khảo không được tính.</p><label>Số lượt cần đạt<input name="goal" type="number" required min="1" max="999" value="${db.goal || 20}"></label><button class="btn">Lưu mục tiêu</button></form>`,
    );
    $('#goalForm').onsubmit = (e) => {
      e.preventDefault();
      db.goal = Number(e.target.goal.value);
      persist();
      closeModal();
      render();
    };
  }
  if (k === 'backup')
    downloadJSON('on-thi-ec.json', {
      version: 36,
      study: { ...db, questions: db.questions.filter((q) => !STATIC_QUESTION_IDS.has(q.id)) },
      grades: gpStore,
    });
  if (k === 'restore') {
    let f = document.createElement('input');
    f.type = 'file';
    f.accept = '.json';
    f.onchange = async () => {
      try {
        let o = JSON.parse(await f.files[0].text());
        if (
          o.version !== 36 ||
          !o.grades?.profiles?.length ||
          !['subjects', 'questions', 'history', 'saved', 'wrong'].every((x) => Array.isArray(o.study?.[x]))
        )
          throw Error();
        if (!confirm('Chỉ nhập bản sao do bạn xuất từ Ôn thi EC. Thay thế dữ liệu ôn tập và điểm hiện tại?'))
          return;
        const profile = db.profile;
        db = { ...defaults(), ...o.study, profile, questions: [...EC_BOOT.questions, ...o.study.questions] };
        db.subjects = [...new Map([...EC_BOOT.subjects, ...db.subjects].map(s => [s.id,s])).values()];
        applyCourseCodes(db.subjects);
        session = db.session;
        gpStore = o.grades;
        gpSave(false);
        persist();
        document.documentElement.dataset.theme = db.theme;
        go('home');
        toast('Đã khôi phục bản sao.');
      } catch {
        toast('Không đọc được bản sao EC V36.');
      }
    };
    f.click();
  }
});

