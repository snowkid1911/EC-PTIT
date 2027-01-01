
// ===== app.js =====
'use strict';
const skillD24 = {id:'d24-skd1111',name:'Kỹ năng đổi mới sáng tạo',code:'SKD1111',icon:'▤',group:'Điện tử',desc:'Đang cập nhật tài liệu.'};
for (const subjects of [SEED_SUBJECTS, EC_BOOT.subjects]) {
  const gt=subjects.find(s=>s.id==='d24-7');if(gt)gt.desc='Đề minh họa PTIT mã 107 · 40 câu · 4 chủ đề';
  if (!subjects.some(s => s.id === skillD24.id)) subjects.push({...skillD24});
  applyCourseCodes(subjects);
}
const $ = (s) => document.querySelector(s),
  esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
const clone = (v) => JSON.parse(JSON.stringify(v));
const KEY = authStorageKey('ptit-study-hub-v1');
const defaults = () => ({
  subjects: clone(EC_BOOT.subjects),
  questions: clone(EC_BOOT.questions),
  history: [],
  wrong: [],
  saved: [],
  essayDraft: {},
  codeDraft: {},
  theme: 'light',
  session: null,
  profile: blankProfile(),
  reports: [],
  grades: [],
  resources: [],
});
let db = defaults();
try {
  const d = authUser() ? EC_BOOT.study : JSON.parse(localStorage.getItem(KEY));
  if (d && Array.isArray(d.questions)) {
    db = { ...db, ...d };
    db.subjects = [...new Map([...EC_BOOT.subjects, ...d.subjects].map((s) => [s.id, s])).values()];
    db.questions = [...new Map([...d.questions, ...EC_BOOT.questions].map((q) => [q.id, q])).values()];
  }
} catch {}
{
  const u = authUser();
  db.profile = { ...blankProfile(), ...db.profile, active: !!u };
  if (u) {
    db.profile.name = db.profile.name || u.name;
    db.profile.email = u.email;
  }
}
applyCourseCodes(db.subjects);
ecAdmin.apply();
const STATIC_QUESTION_IDS = new Set(EC_BOOT.questions.map((q) => q.id));
let session = db.session || null,
  result = null,
  timer = null,
  taskId = 'c1',
  codeWorker = null,
  runToken = 0,
  toastTimeout;
const titles = {
  admin:'Quản trị',
  history: 'Lịch sử',
  lab: 'Luyện lập trình',
  mock: 'Thi thử DSA',
  login: 'Đăng nhập',
  register: 'Đăng ký',
  home: 'Tổng quan',
  subjects: 'Môn học',
  subject: 'Chi tiết môn học',
  exam: 'Thi thử',
  essay: 'Tự luận',
  code: 'Lập trình',
  wrong: 'Ôn lại câu sai',
  saved: 'Đã lưu',
  quiz: 'Làm bài',
  result: 'Kết quả',
  profile: 'Thông tin',
  account: 'Tài khoản',
  report: 'Báo lỗi',
  'grade-profile': 'Hồ sơ điểm',
  grades: 'Tính điểm',
  curriculum: 'Tài liệu học tập',
  azota: 'Ôn tập Azota',
  resources: 'Tài liệu học tập',
  search: 'Tìm kiếm',
};
const HIDDEN_QUIZ_SUBJECT_IDS = new Set(['info','control','digital','program','math','network']);
const HIDDEN_QUIZ_SUBJECT_NAMES = new Set(['Lý thuyết thông tin','Cơ sở điều khiển tự động','Điện tử số','Nhập môn lập trình','Toán rời rạc','Mạng máy tính'].map(normEC));
const quizSubjectHidden = (id) => HIDDEN_QUIZ_SUBJECT_IDS.has(id) || HIDDEN_QUIZ_SUBJECT_NAMES.has(normEC(db.subjects.find(s => s.id === id)?.name));
const subject = (id) => db.subjects.find((s) => s.id === id),
  question = (id) => db.questions.find((q) => q.id === id),
  mcq = (id) => db.questions.filter((q) => q.type === 'mcq' && !quizSubjectHidden(q.subject) && (!id || q.subject === id));
const idgen = () =>
  globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
function persist() {
  db.session = session;
  try {
    const state = { ...db, subjects:ecAdmin.localSubjects(), questions: db.questions.filter((q) => !STATIC_QUESTION_IDS.has(q.id) && !ecAdmin.remote(q.id)) };
    if (authUser()) ecSave('study', state);
    else localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    toast('Không lưu được dữ liệu trình duyệt. Hãy xuất bản sao.');
  }
  if ($('#wrongBadge')) $('#wrongBadge').textContent = db.wrong.length || '';
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => t.classList.remove('show'), 3000);
}
function resetPractice() {
  session = null;
  clearInterval(timer);
  timer = null;
}
function go(path) {
  if (location.hash === '#' + path) render();
  else location.hash = path;
}
function pagehead(title, desc, extra = '') {
  return `<div class="pagehead"><div><h1>${title}</h1><p class="muted">${desc}</p></div>${extra}</div>`;
}
function empty(title, desc, link = '') {
  return `<div class="card empty"><h3>${title}</h3><p>${desc}</p>${link}</div>`;
}
function button(label, action, cls = '') {
  return `<button class="btn ${cls}" data-action="${action}">${label}</button>`;
}
function routeLink(label, path, cls = '') {
  return `<a class="btn ${cls}" href="#${esc(path)}">${label}</a>`;
}
const fmtDate = (x) => new Date(x).toLocaleString('vi-VN'),
  fmtTime = (s) =>
    `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, '0')}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;
const subjectsOptions = (all = false) =>
  `${all ? '<option value="">Tất cả môn học</option>' : ''}${db.subjects.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}`;
function subjectCard(s) {
  const qs = db.questions.filter((q) => q.subject === s.id),
    done = new Set(db.history.flatMap((h) => (h.items || []).filter((x) => x.correct).map((x) => x.q.id))),
    n = qs.filter((q) => done.has(q.id)).length,
    pct = qs.length ? Math.round((n / qs.length) * 100) : 0;
  return `<article class="card subject" data-search="${esc((s.name + ' ' + s.code + ' ' + s.group).toLowerCase())}" data-group="${esc(s.group)}"><div class="subject-top"><div class="subject-icon">${esc(s.icon)}</div><span class="tag">${esc(s.group)}</span></div><div><div class="eyebrow">${esc(s.code)}</div><h3>${esc(s.name)}</h3></div><p>${esc(s.desc)}</p><div class="between small muted"><span>${qs.filter((q) => q.type === 'mcq').length} trắc nghiệm · ${qs.filter((q) => q.type === 'essay').length} tự luận</span><b>${pct}%</b></div><div class="bar"><i style="width:${pct}%"></i></div><div class="actions">${routeLink('Vào ôn tập', 'subject/' + s.id)}${button('Thi thử', 'exam-sub:' + s.id, 'secondary')}</div></article>`;
}
function stat(label, val, icon) {
  return `<div class="card stat"><div class="subject-icon">${icon}</div><div><div class="small muted">${label}</div><strong>${val}</strong></div></div>`;
}
const HOME_MCQ = [
  'Triết học Mác - Lênin',
  'Kinh tế chính trị Mác - Lênin',
  'Chủ nghĩa xã hội Khoa học',
  'Tư tưởng Hồ Chí Minh',
  'Pháp luật đại cương',
  'Lịch sử Đảng Cộng sản Việt Nam',
  'Toán kỹ thuật',
];
const HOME_CODE = ['Tin học cơ sở 2', 'Cấu trúc dữ liệu và giải thuật'];
function homeSubject(name) {
  return db.subjects.find((s) => s.name.toLocaleLowerCase('vi') === name.toLocaleLowerCase('vi'));
}
function homeCourseCard(name, programming = false) {
  const s = homeSubject(name),
    n = s ? mcq(s.id).length : 0;
  return `<article class="card home-course"><div class="home-course-top"><div class="subject-icon">${programming ? '&lt;/&gt;' : '▤'}</div><div><div class="eyebrow">${esc(s?.code || '')}</div><h3>${esc(name)}</h3></div></div><p class="small muted">${programming ? 'Bài tập lập trình mẫu' : n ? n + ' câu trắc nghiệm' : 'Chưa có câu hỏi'}</p><div class="actions">${s ? (programming ? routeLink('Luyện lập trình', 'code/' + s.id) : routeLink(n ? 'Luyện trắc nghiệm' : 'Xem môn học', 'subject/' + s.id, 'secondary')) : '<span class="muted small">Đang cập nhật</span>'}</div></article>`;
}
function studyList(title, names, mode) {
  return (
    pagehead(title, 'Chọn môn học để bắt đầu ôn tập.') +
    `<div class="filters"><input type="search" id="subjectSearch" placeholder="Tìm kiếm tên hoặc mã môn học…"><span class="tag">${names.length} môn học</span></div><div class="grid cards" id="subjectGrid">${names.map((n) => (mode === 'essay' ? essayCourseCard(n) : homeCourseCard(n, mode === 'code'))).join('')}</div><p id="noSubjects" class="muted" hidden>Không tìm thấy môn học phù hợp.</p>`
  );
}
function essayCourseCard(name) {
  const s = homeSubject(name),
    n = s ? db.questions.filter((q) => q.subject === s.id && q.type === 'essay').length : 0;
  return `<article class="card home-course"><div class="home-course-top"><div class="subject-icon">✎</div><div><div class="eyebrow">${esc(s?.code || '')}</div><h3>${esc(name)}</h3></div></div><p class="small muted">${n ? n + ' bài tự luận' : 'Chưa có bài tự luận'}</p><div class="actions">${s ? routeLink('Xem tự luận', 'essay/' + s.id, 'secondary') : ''}</div></article>`;
}
function filterSubjects() {
  const q = $('#subjectSearch').value.toLocaleLowerCase('vi').trim();
  let shown = 0;
  for (const c of $('#subjectGrid').children) {
    const ok = c.textContent.toLocaleLowerCase('vi').includes(q);
    c.hidden = !ok;
    if (ok) shown++;
  }
  $('#noSubjects').hidden = !!shown;
}
function subjectPage(id) {
  if (quizSubjectHidden(id)) return empty('Môn học không nằm trong mục trắc nghiệm', 'Bạn vẫn có thể tìm tài liệu môn học trong chương trình đào tạo.', routeLink('Tài liệu học tập', 'curriculum'));
  const s = subject(id);
  if (!s) return empty('Không tìm thấy môn học', '', routeLink('Về môn học', 'subjects'));
  const qs = mcq(id),
    topics = [...new Set(qs.map((q) => q.topic || 'Khác'))];
  return (
    pagehead(esc(s.name), 'Luyện trắc nghiệm', routeLink('Môn học', 'subjects', 'secondary')) +
    `<div class="card stack practice-intro"><div class="subject-icon">?</div><h2>Luyện trắc nghiệm</h2>${id === 'd24-7' ? '<p class="notice">Đề minh họa PTIT · 40 câu theo thứ tự gốc. Khi thi thử, bạn sẽ xem đáp án sau khi nộp bài.</p><button class="btn" data-action="gt107">Thi thử đề 107 · 80 phút</button>' : ''}${id === 'd24-11' ? '<p class="notice">Hai đề gốc PDF · giữ nguyên công thức và phương án A–D. Các câu đề có lỗi được ghi chú và không tính điểm.</p>' : ''}<p class="muted">${qs.length} câu hỏi · Xem đáp án sau mỗi câu.</p>${qs.some((q) => q.id.startsWith('soc-')) ? `<p class="notice">${qs.filter((q) => q.answer !== null).length} câu có đáp án đơn · ${qs.filter((q) => q.answer === null).length} câu không tính điểm. Đáp án theo tài liệu nguồn, chưa kiểm chứng độc lập.</p>` : ''}${id === 'd24-21' ? `<details class="stack"><summary>Ghi nhớ đề thi (tài liệu bổ sung)</summary><pre class="law-notes">${esc(LAW_RECALL_NOTES)}</pre></details>` : ''}<button class="btn" data-action="practice:${id}" ${qs.length ? '' : 'disabled'}>Luyện tất cả</button>${qs.length ? `<div class="actions"><button class="btn secondary" data-ec="quick" data-id="${esc(id)}">Ôn nhanh 10 câu</button>${routeLink('Thi thử', 'exam/' + id, 'secondary')}</div>` : ''}${!qs.length ? '<p class="muted">Đang cập nhật ngân hàng câu hỏi.</p>' : ''}${session?.mode === 'practice' && session.items.every((q) => q.subject === id) ? routeLink('Tiếp tục bài đang làm', 'quiz', 'secondary') : ''}</div>${extraMathReferences(id)}${topics.length ? `<div class="sectionhead"><h2>${id === 'd24-11' ? 'Luyện theo bộ đề' : 'Luyện theo chủ đề'}</h2></div><div class="card">${topics.map((t, i) => `<div class="rowitem"><div><b>${esc(t)}</b><p>${qs.filter((q) => (q.topic || 'Khác') === t).length} câu hỏi</p></div>${button('Luyện tập', 'topic:' + id + ':' + i, 'secondary')}</div>`).join('')}</div>` : ''}`
  );
}

function examPage(id) {
  return (
    pagehead('Tạo đề thi thử', 'Thi như thật, làm bài có giới hạn thời gian.') +
    `<div class="twocol"><form class="card stack" id="examForm"><h2>Cấu hình đề thi</h2><label class="fieldlabel">Môn học<select id="examSubject">${subjectsOptions(true)}</select></label><label class="fieldlabel">Số câu hỏi<input id="examCount" type="number" min="1" value="10" required></label><p class="small muted" id="availableCount"></p><label class="fieldlabel">Thời gian (phút)<input id="examMinutes" type="number" min="1" max="180" value="15" required></label><label><input id="shuffleOptions" type="checkbox" checked> Xáo trộn các đáp án</label><button class="btn" type="submit">Bắt đầu thi thử</button>${session ? routeLink('Tiếp tục bài đang làm', 'quiz', 'secondary') : ''}</form><div class="card stack"><h3>Quy định thi thử</h3><p class="muted small">• Đề thi được chọn ngẫu nhiên từ ngân hàng câu hỏi.<br>• Không hiển thị đáp án trong thời gian thi.<br>• Tự động nộp khi hết giờ.<br>• Có thể xem lại bài làm sau khi nộp.</p></div></div>`
  );
}
function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function start(qs, mode, title, minutes = 0, mix = false) {
  qs = qs.filter(q => q && (q.type !== 'mcq' || !quizSubjectHidden(q.subject)));
  if (minutes && mockOpen()) {
    toast('Hãy nộp đề DSA trước khi thi trắc nghiệm.');
    return;
  }
  if (!qs.length) {
    toast('Chưa có câu hỏi phù hợp.');
    return;
  }
  if (session && !confirm('Bắt đầu bài mới sẽ thay thế bài đang làm. Tiếp tục?')) return;
  let items = clone(qs);
  if (mix)
    items.forEach((q) => {
      if (q.pdfQuestion) return;
      if (q.answer === null) return;
      let order = shuffle(q.options.map((_, i) => i));
      q.options = order.map((i) => q.options[i]);
      q.answer = order.indexOf(q.answer);
    });
  session = {
    items,
    mode,
    title,
    index: 0,
    answers: {},
    checked: {},
    started: Date.now(),
    deadline: minutes ? Date.now() + minutes * 60000 : null,
  };
  persist();
  go('quiz');
}
function mathQuestionImage(q) {
  const src = MATH_IMAGES[q.id];
  return src
    ? `<div class="math-paper"><img decoding="async" loading="lazy" src="${esc(src)}" alt="${esc(q.text)} — đề bài và bốn phương án A, B, C, D theo PDF gốc" draggable="false"></div>`
    : '';
}
function quizPage() {
  if (!session)
    return empty('Không có bài đang làm', 'Hãy chọn môn học để luyện tập.', routeLink('Chọn môn học', 'subjects'));
  const s = session,
    q = s.items[s.index],
    answered = Object.keys(s.answers).length,
    checked = s.checked[q.id],
    selected = s.answers[q.id],
    isExam = s.mode === 'exam',
    marked = (s.flags || []).includes(q.id);
  return (
    pagehead(esc(s.title), '', button('Lưu và thoát', 'leave', 'secondary')) +
    `<div class="twocol practice-layout"><div class="card question practice-question"><div class="between"><div class="inline"><b class="practice-count">Câu ${s.index + 1}<span class="muted">/${s.items.length}</span></b><span class="tag practice-topic">${esc(q.topic || 'Tổng hợp')}</span>${q.source ? `<span class="small muted">${esc(q.source)} · Câu ${esc(q.sourceNumber)}</span>` : ''}</div>${button(marked ? 'Đã đánh dấu' : 'Đánh dấu', 'flag', 'secondary compact' + (marked ? ' flagged' : ''))}</div><div class="practice-report">${button(db.saved.includes(q.id) ? ico('bookmark-check') + ' Đã lưu' : ico('bookmark') + ' Lưu câu', 'save:' + q.id, 'secondary compact')} ${button('⚠ Báo lỗi', 'report-question', 'secondary compact')}</div>${q.pdfQuestion ? mathQuestionImage(q) + '<p class="muted math-choice-label">Chọn phương án theo đề gốc:</p>' : `<h2>${esc(q.text)}</h2>`}<div class="${q.pdfQuestion ? 'math-choices' : ''}">${q.options
      .map((o, i) => {
        let cls =
          checked && !isExam && q.answer !== null
            ? i === q.answer
              ? 'correct'
              : i === selected
                ? 'incorrect'
                : ''
            : i === selected
              ? 'selected'
              : '';
        return `<button class="option ${cls}" data-action="choose:${i}" ${checked && !isExam ? 'disabled' : ''}><span class="letter">${String.fromCharCode(65 + i)}</span><span>${q.pdfQuestion ? 'Chọn ' + esc(o) : esc(o)}</span></button>`;
      })
      .join(
        '',
      )}</div>${checked && !isExam ? `<div class="feedback"><b style="color:var(--${q.answer === null ? 'muted' : selected === q.answer ? 'green' : 'red'})">${q.answer === null ? 'Không chấm điểm câu này' : selected === q.answer ? '✓ Chính xác!' : '✗ Chưa chính xác'}</b><br>${esc(q.explanation || 'Đáp án đúng: ' + q.options[q.answer])}</div>` : ''}<div class="between practice-bottom"><button class="btn secondary" data-action="prev" ${s.index === 0 ? 'disabled' : ''}>Câu trước</button>${s.index < s.items.length - 1 ? button('Câu tiếp', 'next') : button('Nộp bài', 'submit')}</div></div><aside class="practice-side stack"><div class="card stack"><div class="between"><h3>Danh sách câu</h3><span class="muted">${answered}/${s.items.length}</span></div>${isExam ? `<div class="timer" id="timer">${fmtTime(Math.ceil((s.deadline - Date.now()) / 1000))}</div>` : ''}<div class="qnav">${s.items
      .map((x, i) => {
        let c =
          s.checked[x.id] && !isExam && x.answer !== null
            ? s.answers[x.id] === x.answer
              ? 'ok'
              : 'bad'
            : s.answers[x.id] !== undefined
              ? 'done'
              : '';
        return `<button class="${c} ${i === s.index ? 'current' : ''} ${(s.flags || []).includes(x.id) ? 'flagged' : ''}" data-action="jump:${i}">${i + 1}</button>`;
      })
      .join(
        '',
      )}</div><div class="practice-legend"><span><i class="ok"></i>Đúng</span><span><i class="bad"></i>Sai</span><span><i></i>Chưa làm</span><span><i class="flag"></i>Đánh dấu</span></div></div>${button('Nộp bài', 'submit')}</aside></div>`
  );
}

function markWrong(q, correct) {
  if (q.answer === null) return;
  db.wrong = db.wrong.filter((x) => x !== q.id);
  if (!correct) db.wrong.push(q.id);
}
function finish(auto = false) {
  if (!session) return;
  let s = session,
    items = s.items.map((q) => ({ q, selected: s.answers[q.id] ?? null, correct: s.answers[q.id] === q.answer }));
  items.filter((x) => x.selected !== null || s.mode === 'exam').forEach((x) => markWrong(x.q, x.correct));
  let graded = items.filter((x) => x.q.answer !== null),
    correct = graded.filter((x) => x.correct).length;
  result = {
    id: idgen(),
    title: s.title,
    mode: s.mode,
    date: Date.now(),
    elapsed: Math.max(0, Math.floor((Math.min(Date.now(), s.deadline || Infinity) - s.started) / 1000)),
    score: graded.length ? Math.round((correct / graded.length) * 100) / 10 : 0,
    correct,
    total: graded.length,
    ungraded: items.length - graded.length,
    items,
  };
  db.history.unshift(result);
  session = null;
  persist();
  if (auto) toast('Hết giờ! Bài thi đã được nộp.');
  go('result/' + result.id);
}
function resultPage(id) {
  let h = db.history.find((x) => x.id === id) || result;
  if (!h) return empty('Không tìm thấy kết quả', '', routeLink('Ôn tập', 'subjects'));
  return (
    pagehead('Kết quả làm bài', esc(h.title)) +
    `<div class="card resulthead"><div class="eyebrow">Điểm của bạn</div><div class="score">${h.score.toFixed(1)}<span class="muted" style="font-size:25px">/10</span></div><p>${h.correct}/${h.total} câu đúng${h.ungraded ? ` · ${h.ungraded} câu không tính điểm` : ''} · ${fmtTime(h.elapsed)} làm bài</p><div class="actions">${button('Làm lại', 'redo:' + h.id)}${button('Luyện câu sai', 'redo-wrong:' + h.id, 'secondary')}${routeLink('Về tổng quan', 'home', 'secondary')}</div></div><div class="sectionhead"><h2>Xem lại đáp án</h2></div><div class="questionlist">${h.items.map((x, i) => `<details class="card"><summary><span style="color:var(--${x.correct ? 'green' : 'red'})">${x.q.answer === null ? '—' : x.correct ? '✓' : '✗'}</span> Câu ${i + 1}. ${esc(x.q.text)}</summary>${x.q.pdfQuestion ? mathQuestionImage(x.q) : ''}<p>Bạn chọn: ${x.selected === null ? 'Chưa trả lời' : esc(x.q.options[x.selected])}<br><b>Đáp án: ${x.q.answer === null ? 'Không chấm điểm' : esc(x.q.options[x.q.answer])}</b></p><p class="muted">${esc(x.q.explanation)}</p></details>`).join('')}</div>`
  );
}
function historyTable(hs) {
  return `<div class="card tablewrap"><table><thead><tr><th>Bài làm</th><th>Ngày</th><th>Đúng</th><th>Điểm</th><th></th></tr></thead><tbody>${hs.map((h) => `<tr><td><b>${esc(h.title)}</b><br><span class="muted">${h.mode === 'exam' ? 'Thi thử' : 'Luyện tập'}</span></td><td>${fmtDate(h.date)}</td><td>${h.correct}/${h.total}</td><td><b>${h.score.toFixed(1)}/10</b></td><td>${routeLink('Xem lại', 'result/' + h.id, 'secondary compact')}</td></tr>`).join('')}</tbody></table></div>`;
}
function historyPage() {
  return (
    pagehead(
      'Lịch sử làm bài',
      'Theo dõi kết quả và xem lại đáp án.',
      db.history.length ? button('Xóa lịch sử', 'clear-history', 'danger compact') : '',
    ) +
    ecSync.historyHTML() +
    (db.history.length
      ? historyTable(db.history)
      : empty('Chưa có bài làm', 'Hãy hoàn thành bài luyện tập đầu tiên.', routeLink('Ôn tập', 'subjects')))
  );
}
function collectionPage(type) {
  let isWrong = type === 'wrong',
    qs = (isWrong ? db.wrong : db.saved).map(question).filter(q => q && (q.type !== 'mcq' || !quizSubjectHidden(q.subject)));
  return (
    pagehead(
      isWrong ? 'Ôn lại câu sai' : 'Câu hỏi đã lưu',
      isWrong ? 'Củng cố các kiến thức còn nhầm lẫn.' : 'Danh sách câu hỏi được đánh dấu.',
      qs.some((q) => q.type === 'mcq') ? button('Luyện tất cả', 'collection:' + type) : '',
    ) +
    (qs.length
      ? `<div class="questionlist">${qs.map((q) => `<div class="card"><div class="between"><span class="tag">${esc(subject(q.subject)?.name || 'Khác')}</span>${button('Bỏ khỏi danh sách', 'remove-' + type + ':' + q.id, 'secondary compact')}</div><h3 style="margin:12px 0">${esc(q.text)}</h3>${q.type === 'mcq' ? button('Luyện câu này', 'single:' + q.id, 'secondary') : routeLink('Mở tự luận', 'essay/' + q.subject, 'secondary')}</div>`).join('')}</div>`
      : empty('Danh sách đang trống', 'Câu hỏi sẽ được thêm khi bạn luyện tập hoặc lưu câu hỏi.'))
  );
}
function essayPage(id) {
  if (!id) return studyList('Tự luận', HOME_MCQ, 'essay');
  let qs = db.questions.filter((q) => q.type === 'essay' && (!id || q.subject === id));
  return (
    pagehead('Ôn tập tự luận', 'Tự viết lời giải, sau đó đối chiếu đáp án mẫu.') +
    `<div class="filters"><select id="essayFilter">${HOME_MCQ.map(homeSubject)
      .filter(Boolean)
      .map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
      .join(
        '',
      )}</select>${routeLink('Danh sách môn', 'essay', 'secondary')}</div>${qs.length ? `<div class="questionlist">${qs.map((q, i) => `<div class="card stack"><div class="between"><span class="tag">${esc(subject(q.subject)?.name)} · ${esc(q.topic)}</span>${button(db.saved.includes(q.id) ? '★ Đã lưu' : '☆ Lưu câu', 'save:' + q.id, 'secondary compact')}</div><h3>Câu ${i + 1}. ${esc(q.text)}</h3><textarea data-essay="${esc(q.id)}" placeholder="Nhập lời giải của bạn…">${esc(db.essayDraft[q.id] || '')}</textarea><details><summary class="link">Xem đáp án mẫu</summary><div class="feedback">${esc(q.explanation)}</div><p class="muted small">Tự đối chiếu lời giải; hệ thống chưa chấm điểm tự luận tự động.</p></details></div>`).join('')}</div>` : empty('Chưa có bài tự luận', 'Đang cập nhật tài liệu ôn tập.')}`
  );
}
function jsPage(id) {
  let t = CODE_TASKS.find((t) => t.id === taskId) || CODE_TASKS[0];
  return (
    pagehead(
      id && subject(id) ? esc(subject(id).name) : 'Luyện lập trình',
      'Bài mẫu JavaScript',
      routeLink('Danh sách môn', 'code', 'secondary'),
    ) +
    `<div class="twocol codegrid"><div class="card stack"><div class="between"><h2>${esc(t.title)}</h2><span class="tag">${esc(t.level)}</span></div><p>${esc(t.desc)}</p><p class="small muted">Ví dụ: solve(${esc(t.tests[0].args.map((x) => JSON.stringify(x)).join(', '))}) ${esc(JSON.stringify(t.tests[0].expected))}</p><textarea class="codearea" id="codeEditor" spellcheck="false">${esc(db.codeDraft[t.id] ?? t.starter)}</textarea><div class="actions">${button('▶ Chạy bộ test', 'run-code')}${button('Đặt lại', 'reset-code', 'secondary')}</div><pre id="codeOutput" class="output" aria-live="polite">Kết quả chạy code sẽ hiển thị tại đây.</pre><details><summary class="link">Xem lời giải tham khảo</summary><pre class="output">${esc(t.solution)}</pre></details></div><div class="card stack"><h3>Danh sách bài tập</h3>${CODE_TASKS.map((x) => button(esc(x.title), 'code-task:' + x.id, x.id === t.id ? '' : 'secondary')).join('')}<div class="notice">Môi trường demo chạy JavaScript trong Web Worker, tự dừng sau 2 giây. Mở mục Lập trình để luyện C và C++.</div></div></div>`
  );
}
function runCode() {
  const t = CODE_TASKS.find((t) => t.id === taskId),
    out = $('#codeOutput'),
    code = $('#codeEditor').value;
  db.codeDraft[t.id] = code;
  persist();
  if (codeWorker) codeWorker.terminate();
  let token = ++runToken;
  out.textContent = 'Đang chạy…';
  const workerSrc = `self.onmessage=e=>{try{const fn=new Function(e.data.code+'\\n;return typeof solve === "function" ? solve : null;')();if(!fn)throw new Error('Không tìm thấy hàm solve');const results=e.data.tests.map(t=>{const actual=fn(...t.args);return {args:t.args,actual,expected:t.expected,ok:JSON.stringify(actual)===JSON.stringify(t.expected)}});self.postMessage({results});}catch(e){self.postMessage({error:String(e)});}};`;
  try {
    const url = URL.createObjectURL(new Blob([workerSrc], { type: 'text/javascript' }));
    let w = new Worker(url);
    codeWorker = w;
    URL.revokeObjectURL(url);
    let timeout = setTimeout(() => {
      w.terminate();
      if (token === runToken) out.textContent = 'Time limit exceeded (2 giây).';
    }, 2000);
    w.onmessage = (e) => {
      clearTimeout(timeout);
      w.terminate();
      if (token !== runToken) return;
      const d = e.data;
      out.textContent = d.error
        ? d.error
        : d.results
            .map(
              (x, i) =>
                `${x.ok ? '✓ PASS' : '✗ FAIL'} Test ${i + 1}\nInput: ${JSON.stringify(x.args)}\nExpected: ${JSON.stringify(x.expected)}\nActual: ${JSON.stringify(x.actual)}`,
            )
            .join('\n\n') + `\n\nKết quả: ${d.results.filter((x) => x.ok).length}/${d.results.length} test đúng.`;
    };
    w.onerror = (e) => {
      clearTimeout(timeout);
      w.terminate();
      if (token === runToken) out.textContent = 'Lỗi: ' + e.message;
    };
    w.postMessage({ code, tests: t.tests });
  } catch (e) {
    out.textContent = 'Không thể khởi chạy Web Worker: ' + e.message;
  }
}
function bankPage() {
  return (
    pagehead(
      'Ngân hàng câu hỏi',
      'Quản lý môn học và dữ liệu ôn tập của riêng bạn.',
      button('+ Thêm câu hỏi', 'add-question'),
    ) +
    `<div class="card stack"><div class="actions">${button('+ Thêm môn học', 'add-subject', 'secondary')}${button('↓ Xuất dữ liệu JSON', 'export', 'secondary')}${button('↑ Nhập JSON', 'import', 'secondary')}<input type="file" id="importFile" accept=".json,application/json" hidden></div><div class="notice">Dữ liệu mẫu tự biên soạn, không phải ngân hàng chính thức. Dữ liệu được lưu tại trình duyệt này.</div><div class="filters" style="margin:0"><input type="search" id="bankSearch" placeholder="Tìm nội dung câu hỏi…"><select id="bankSubject">${subjectsOptions(true)}</select><select id="bankType"><option value="">Tất cả loại</option><option value="mcq">Trắc nghiệm</option><option value="essay">Tự luận</option></select></div><div id="bankRows"></div></div>`
  );
}
function bankRows() {
  const s = $('#bankSubject').value,
    t = $('#bankType').value,
    k = $('#bankSearch').value.toLowerCase();
  let qs = db.questions.filter(
    (q) => (!s || q.subject === s) && (!t || q.type === t) && q.text.toLowerCase().includes(k),
  );
  $('#bankRows').innerHTML = qs.length
    ? `<div class="tablewrap"><table><thead><tr><th>Câu hỏi (${qs.length})</th><th>Môn</th><th>Loại</th><th>Thao tác</th></tr></thead><tbody>${qs.map((q) => `<tr><td style="white-space:normal;min-width:210px">${esc(q.text)}</td><td>${esc(subject(q.subject)?.code || '')}</td><td>${q.type === 'mcq' ? 'Trắc nghiệm' : 'Tự luận'}</td><td><div class="actions">${button('Sửa', 'edit:' + q.id, 'secondary compact')}${button('Xóa', 'delete:' + q.id, 'danger compact')}</div></td></tr>`).join('')}</tbody></table></div>`
    : '<p class="muted">Không có câu hỏi phù hợp.</p>';
}
function showModal(html) {
  $('#modalBody').innerHTML = html;
  if (!$('#modal').open) $('#modal').showModal();
}
function closeModal() {
  $('#modal').close();
}
function questionModal(q) {
  showModal(
    `<form id="questionForm" class="stack"><div class="between"><h2>${q ? 'Sửa' : 'Thêm'} câu hỏi</h2>${button('✕', 'close-modal', 'secondary compact')}</div><label class="fieldlabel">Môn học<select id="qSubject">${subjectsOptions()}</select></label><label class="fieldlabel">Loại<select id="qType"><option value="mcq">Trắc nghiệm</option><option value="essay">Tự luận</option></select></label><label class="fieldlabel">Chủ đề<input type="text" id="qTopic" value="${esc(q?.topic || '')}" placeholder="VD: Mã nguồn"></label><label class="fieldlabel">Nội dung<textarea required id="qText">${esc(q?.text || '')}</textarea></label><div id="optionFields" class="stack">${[0, 1, 2, 3].map((i) => `<label class="fieldlabel">Đáp án ${String.fromCharCode(65 + i)}<input type="text" id="opt${i}" value="${esc(q?.options?.[i] || '')}"></label>`).join('')}<label class="fieldlabel">Đáp án đúng<select id="qAnswer">${[0, 1, 2, 3].map((i) => `<option value="${i}">${String.fromCharCode(65 + i)}</option>`).join('')}</select></label></div><label class="fieldlabel">Giải thích / lời giải<textarea id="qExplanation">${esc(q?.explanation || '')}</textarea></label><button class="btn" type="submit">Lưu câu hỏi</button></form>`,
  );
  $('#qSubject').value = q?.subject || db.subjects[0].id;
  $('#qType').value = q?.type || 'mcq';
  $('#qAnswer').value = q?.answer ?? 0;
  const toggle = () => {
    $('#optionFields').style.display = $('#qType').value === 'mcq' ? 'grid' : 'none';
    [0, 1, 2, 3].forEach((i) => ($('#opt' + i).required = $('#qType').value === 'mcq'));
  };
  toggle();
  $('#qType').onchange = toggle;
  $('#questionForm').onsubmit = (e) => {
    e.preventDefault();
    let type = $('#qType').value,
      n = {
        id: q?.id || idgen(),
        subject: $('#qSubject').value,
        type,
        topic: $('#qTopic').value.trim() || 'Khác',
        text: $('#qText').value.trim(),
        explanation: $('#qExplanation').value.trim(),
      };
    if (type === 'mcq') {
      n.options = [0, 1, 2, 3].map((i) => $('#opt' + i).value.trim());
      n.answer = Number($('#qAnswer').value);
    }
    if (!n.text || (n.options && n.options.some((x) => !x))) {
      toast('Vui lòng nhập đủ nội dung.');
      return;
    }
    db.questions = q ? db.questions.map((x) => (x.id === q.id ? n : x)) : [...db.questions, n];
    persist();
    closeModal();
    render();
    toast('Đã lưu câu hỏi.');
  };
}
function subjectModal() {
  showModal(
    `<form id="subjectForm" class="stack"><div class="between"><h2>Thêm môn học</h2>${button('✕', 'close-modal', 'secondary compact')}</div><label class="fieldlabel">Tên môn<input id="sName" type="text" required></label><label class="fieldlabel">Mã môn<input id="sCode" type="text" required></label><label class="fieldlabel">Nhóm ngành<input id="sGroup" type="text" value="Khác" required></label><label class="fieldlabel">Mô tả<textarea id="sDesc"></textarea></label><button class="btn" type="submit">Thêm môn học</button></form>`,
  );
  $('#subjectForm').onsubmit = (e) => {
    e.preventDefault();
    let name = $('#sName').value.trim(),
      code = $('#sCode').value.trim();
    if (!name || !code) return;
    db.subjects.push({
      id: idgen(),
      name,
      code,
      group: $('#sGroup').value.trim() || 'Khác',
      icon: '▤',
      desc: $('#sDesc').value.trim(),
    });
    persist();
    closeModal();
    render();
    toast('Đã thêm môn học.');
  };
}
function exportData() {
  let a = document.createElement('a'),
    url = URL.createObjectURL(
      new Blob([JSON.stringify({ subjects: db.subjects, questions: db.questions }, null, 2)], {
        type: 'application/json',
      }),
    );
  a.href = url;
  a.download = 'ngan-hang-cau-hoi.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function importData(file) {
  try {
    let d = JSON.parse(await file.text()),
      qs = Array.isArray(d) ? d : d.questions,
      ss = Array.isArray(d.subjects) ? d.subjects : [];
    if (!Array.isArray(qs)) throw Error('Thiếu mảng questions.');
    let validId = (x) => typeof x === 'string' && /^[a-zA-Z0-9_-]+$/.test(x);
    let subjectsNew = clone(db.subjects);
    for (let s of ss) {
      if (!validId(s.id) || typeof s.name !== 'string' || typeof s.code !== 'string')
        throw Error('Môn học không hợp lệ.');
      if (!subjectsNew.some((x) => x.id === s.id))
        subjectsNew.push({
          id: s.id,
          name: s.name,
          code: s.code,
          group: String(s.group || 'Khác'),
          icon: String(s.icon || '▤'),
          desc: String(s.desc || ''),
        });
    }
    let newQs = qs.map((q, i) => {
      if (
        !q ||
        !subjectsNew.some((s) => s.id === q.subject) ||
        !['mcq', 'essay'].includes(q.type) ||
        typeof q.text !== 'string' ||
        !q.text.trim()
      )
        throw Error('Câu ' + (i + 1) + ' không hợp lệ.');
      let n = {
        id: validId(q.id) ? q.id : idgen(),
        subject: q.subject,
        type: q.type,
        text: q.text,
        topic: String(q.topic || 'Khác'),
        explanation: String(q.explanation || ''),
      };
      if (q.type === 'mcq') {
        if (
          !Array.isArray(q.options) ||
          q.options.length !== 4 ||
          q.options.some((x) => typeof x !== 'string' || !x.trim()) ||
          !Number.isInteger(q.answer) ||
          q.answer < 0 ||
          q.answer >= 4
        )
          throw Error('Đáp án câu ' + (i + 1) + ' không hợp lệ.');
        n.options = q.options;
        n.answer = q.answer;
      }
      return n;
    });
    let map = new Map(db.questions.map((q) => [q.id, q]));
    newQs.forEach((q) => map.set(q.id, q));
    db.subjects = subjectsNew;
    db.questions = [...map.values()];
    persist();
    render();
    toast('Đã nhập ' + newQs.length + ' câu hỏi.');
  } catch (e) {
    toast('Nhập thất bại: ' + e.message);
  }
}
function render() {
  clearInterval(timer);
  let [route = 'home', id] = location.hash.slice(1).split('/');
  if (!Object.hasOwn(titles, route)) route = 'home';
  if(ecPerf.guard(route,id,render))return;
  document.body.dataset.page = route;
  if (route === 'quiz' && session) persist();
  disposeLab();
  document.title = titles[route] + ' · Ôn thi EC';
  $('#breadcrumb').textContent = titles[route];
  document
    .querySelectorAll('[data-nav]')
    .forEach((a) =>
      a.classList.toggle(
        'active',
        a.dataset.nav ===
          (['subject', 'exam', 'quiz', 'result'].includes(route)
            ? 'subjects'
            : ['lab', 'mock'].includes(route)
              ? 'code'
              : route),
      ),
    );
  $('#sidebar').classList.remove('open');
  let html = {
    admin:()=>ecAdmin.page(),
    login: () => authPage(false),
    register: () => authPage(true),
    home: () => home(),
    history: () => historyPage(),
    lab: () => labPage(id),
    mock: () => mockPage(),
    subjects: () => subjectsPage(),
    subject: () => subjectPage(id),
    exam: () => examPage(id),
    quiz: () => quizPage(),
    result: () => resultPage(id),
    wrong: () => collectionPage('wrong'),
    saved: () => collectionPage('saved'),
    essay: () => essayPage(id),
    code: () => codePage(id),
    profile: () => profilePage(),
    account: () => accountPage(),
    report: () => reportPage(),
    'grade-profile': () => gradeProfilePage(),
    grades: () => gradesPage(),
    curriculum: () => curriculumMainPage(),
    azota: () => azotaPage(),
    resources: () => resourcesPage(),
    search: () => searchPage(),
  }[route]();
  $('#main').innerHTML = html;
  if(route==='admin')ecAdmin.mount();
  bindExtra(route);
  bindEC(route, id);
  if (route === 'login' || route === 'register') authBind(route === 'register');
  document.querySelectorAll('.header-menu[open]').forEach((d) => (d.open = false));
  if (route !== 'subjects' && $('#subjectSearch') && $('#subjectGrid'))
    $('#subjectSearch').addEventListener('input', filterSubjects);
  if (route === 'exam') {
    $('#examSubject').innerHTML =
      '<option value="">Tất cả môn học</option>' +
      subjectsWithQuestions()
        .map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
        .join('');
    if (id && subjectsWithQuestions().some(s => s.id === id)) $('#examSubject').value = id;
    const count = () => {
      let n = mcq($('#examSubject').value).filter((q) => q.answer !== null).length;
      $('#examCount').max = n;
      $('#examCount').value = Math.min(Math.max(1, Number($('#examCount').value) || 10), Math.max(n, 1));
      $('#availableCount').textContent = `Có ${n} câu trắc nghiệm trong ngân hàng.`;
    };
    count();
    $('#examSubject').onchange = count;
    $('#examForm').onsubmit = async (e) => {
      e.preventDefault();
      let sub = $('#examSubject').value,
        n = Number($('#examCount').value),
        mins = Number($('#examMinutes').value);
      if (n < 1 || n > mcq(sub).filter((q) => q.answer !== null).length || mins < 1 || mins > 180) return;
      const form=e.currentTarget, mix=$('#shuffleOptions').checked;
      if(form.ariaBusy==='true')return;
      const rows=shuffle(mcq(sub).filter(q=>q.answer!==null)).slice(0,n);
      const inputs=[...form.elements].filter(el=>!el.disabled);
      form.ariaBusy='true';inputs.forEach(el=>el.disabled=true);
      $('#availableCount').textContent='Đang tải câu hỏi…';
      try {await ecPerf.prepare(rows)}
      catch {if(form.isConnected)toast('Chưa tải được đề. Kiểm tra mạng rồi bấm bắt đầu lại.');return}
      finally {if(form.isConnected){form.ariaBusy='false';inputs.forEach(el=>el.disabled=false);count()}}
      if(form.isConnected)start(rows,'exam','Thi thử · '+(subject(sub)?.name || 'Tổng hợp'),mins,mix);
    };
  }
  if (session?.deadline) {
    const tick = () => {
      if (!session) return;
      let sec = Math.ceil((session.deadline - Date.now()) / 1000);
      if (sec <= 0) {
        finish(true);
        return;
      }
      if ($('#timer')) $('#timer').textContent = fmtTime(sec);
    };
    timer = setInterval(tick, 250);
    tick();
  }
  if (route === 'essay' && $('#essayFilter')) {
    $('#essayFilter').value = id || '';
    $('#essayFilter').onchange = (e) => go('essay' + (e.target.value ? '/' + e.target.value : ''));
  }
  if (route === 'bank') {
    bankRows();
    ['bankSearch', 'bankSubject', 'bankType'].forEach((x) => $('#' + x).addEventListener('input', bankRows));
    $('#importFile').onchange = (e) => {
      if (e.target.files[0]) importData(e.target.files[0]);
    };
  }
}
function act(action) {
  if(action==='gt107'){
    start(mcq('d24-7').filter(q=>q.id.startsWith('gt2-107-')).sort((a,b)=>a.id.localeCompare(b.id)), 'exam', 'Giải tích 2 · Mã đề 107', 80, false);
    return;
  }
  let [a, id, ix] = action.split(':');
  switch (a) {
    case 'flag':
      if (session) {
        const q = session.items[session.index];
        session.flags = (session.flags || []).includes(q.id)
          ? session.flags.filter((x) => x !== q.id)
          : [...(session.flags || []), q.id];
        render();
      }
      break;
    case 'report-question':
      if (session) {
        const q = session.items[session.index];
        const msg = prompt('Mô tả lỗi câu hỏi hoặc đáp án:');
        if (msg && msg.trim()) {
          db.reports = [
            { kind: 'Lỗi câu hỏi / đáp án', title: q.text, message: msg.trim(), questionId: q.id, at: Date.now() },
            ...(db.reports || []),
          ];
          persist();
          toast('Đã ghi nhận báo lỗi.');
        }
      }
      break;
    case 'practice':
      start(mcq(id), 'practice', 'Luyện tập · ' + subject(id).name);
      break;
    case 'exam-sub':
      go('exam/' + id);
      break;
    case 'topic': {
      let qs = mcq(id),
        t = [...new Set(qs.map((q) => q.topic || 'Khác'))][Number(ix)];
      start(
        qs.filter((q) => (q.topic || 'Khác') === t),
        'practice',
        subject(id).name + ' · ' + t,
      );
      break;
    }
    case 'choose':
      if (session) {
        let q = session.items[session.index];
        if (!session.checked[q.id]) {
          session.answers[q.id] = Number(id);
          if (session.mode !== 'exam') {
            session.checked[q.id] = true;
          }
        }
        render();
      }
      break;
    case 'check':
      if (session) {
        let q = session.items[session.index];
        if (session.answers[q.id] !== undefined) {
          session.checked[q.id] = true;
          render();
        }
      }
      break;
    case 'prev':
    case 'next':
    case 'jump':
      if (session) {
        session.index =
          a === 'jump'
            ? Number(id)
            : Math.max(0, Math.min(session.items.length - 1, session.index + (a === 'next' ? 1 : -1)));
        render();
      }
      break;
    case 'submit':
      if (session) {
        let left = session.items.length - Object.keys(session.answers).length;
        if (confirm(left ? `Còn ${left} câu chưa trả lời. Nộp bài?` : 'Bạn có muốn nộp bài?')) finish();
      }
      break;
    case 'leave':
      persist();
      go('home');
      toast(session?.deadline ? 'Đã lưu bài. Đồng hồ thi thử vẫn chạy.' : 'Đã lưu tiến độ.');
      break;
    case 'save':
      db.saved = db.saved.includes(id) ? db.saved.filter((x) => x !== id) : [...db.saved, id];
      persist();
      render();
      break;
    case 'remove-wrong':
    case 'remove-saved': {
      let key = a === 'remove-wrong' ? 'wrong' : 'saved';
      db[key] = db[key].filter((x) => x !== id);
      persist();
      render();
      break;
    }
    case 'collection':
      start(
        db[id].map(question).filter((q) => q?.type === 'mcq'),
        'practice',
        id === 'wrong' ? 'Ôn lại câu sai' : 'Câu đã lưu',
      );
      break;
    case 'single':
      start([question(id)].filter(Boolean), 'practice', 'Luyện một câu');
      break;
    case 'redo':
    case 'redo-wrong': {
      let h = db.history.find((x) => x.id === id);
      if (h)
        start(
          h.items.filter((x) => a === 'redo' || (!x.correct && x.q.answer !== null)).map((x) => x.q),
          'practice',
          'Luyện lại · ' + h.title,
        );
      break;
    }
    case 'clear-history':
      if (confirm('Xóa lịch sử trắc nghiệm đang hiển thị trên mọi thiết bị của tài khoản này?')) {
        db.history = [];
        persist();
        render();
      }
      break;
    case 'add-question':
      questionModal();
      break;
    case 'edit':
      questionModal(question(id));
      break;
    case 'delete':
      if (confirm('Xóa câu hỏi này khỏi ngân hàng?')) {
        db.questions = db.questions.filter((x) => x.id !== id);
        db.saved = db.saved.filter((x) => x !== id);
        db.wrong = db.wrong.filter((x) => x !== id);
        persist();
        render();
        toast('Đã xóa câu hỏi.');
      }
      break;
    case 'add-subject':
      subjectModal();
      break;
    case 'close-modal':
      closeModal();
      break;
    case 'export':
      exportData();
      break;
    case 'import':
      $('#importFile').click();
      break;
    case 'code-task':
      taskId = id;
      render();
      break;
    case 'run-code':
      runCode();
      break;
    case 'reset-code':
      delete db.codeDraft[taskId];
      persist();
      render();
      break;
    default:
      extraAction(a, id);
  }
}
document.addEventListener('click', (e) => {
  let b = e.target.closest('[data-action]');
  if (b) {
    e.preventDefault();
    act(b.dataset.action);
  }
  if (e.target === $('#modal')) closeModal();
});
document.addEventListener('input', (e) => {
  if (e.target.dataset.essay) {
    db.essayDraft[e.target.dataset.essay] = e.target.value;
    persist();
  }
  if (e.target.id === 'codeEditor') {
    db.codeDraft[taskId] = e.target.value;
    persist();
  }
});
$('#themeBtn').onclick = () => {
  db.theme = db.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = db.theme;
  persist();
  syncHeader();
};
$('#menuBtn').onclick = () => $('#sidebar').classList.toggle('open');
$('#topSearch').onclick = () => {
  go('subjects');
  setTimeout(() => $('#subjectSearch')?.focus(), 100);
};
$('#globalSearch').onsubmit = (e) => {
  e.preventDefault();
  searchTerm = $('#globalSearchInput').value.trim();
  if (searchTerm) go('search');
};
document.addEventListener('click', (e) => {
  document.querySelectorAll('.header-menu[open]').forEach((d) => {
    if (!d.contains(e.target)) d.open = false;
  });
});
window.addEventListener('hashchange', () => {
  closeModal();
  window.scrollTo(0, 0);
  render();
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) render();
});
document.documentElement.dataset.theme = db.theme;
persist();
if (session?.deadline && session.deadline <= Date.now()) finish(true);
else render();

// V22: mouse hover; native details remains usable by touch and keyboard.
{
  const menu = document.getElementById('studyMenu');
  menu.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') menu.open = true;
  });
  menu.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') menu.open = false;
  });
  menu.querySelector('summary').addEventListener('click', (e) => {
    if (e.detail > 0 && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      e.preventDefault();
      menu.open = true;
    }
  });
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
}

function extraMathReferences(id) {
  if(id==='d24-7')return '';
  const rows = EXTRA_MATH_REFERENCES[id];
  return rows
    ? `<div class="card stack"><h2>Ảnh tài liệu gốc</h2><p class="notice">Ảnh nguồn có độ phân giải thấp, chưa đủ rõ để nhập câu hỏi chính xác. Không dùng để chấm điểm.</p>${rows.map(([name, src]) => `<div class="rowitem"><span>${esc(name)}</span><a class="btn secondary" href="${esc(src)}" target="_blank" rel="noopener">Mở ảnh</a></div>`).join('')}</div>`
    : '';
}
