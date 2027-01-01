
// ===== lab.js =====
'use strict';
const problems = new Map(CATALOG.map((x) => [x.id, x]));
const courseAliases = { 'd24-24': 'dsa', 'd24-10': 'c', 'extra-34': 'cpp' };
const courses = {
  c: ['Lập trình C', 'C', 'blue'],
  cpp: ['Lập trình C++', 'C++', 'purple'],
  dsa: ['DSA', 'DSA', 'teal'],
};
const sourceRoot = 'https://github.com/NgTienHungg/PTIT-Source/blob/c7b6c744247005b98558279dd1889e4390b2188f/';
const star = (id) => (db.codeStars || []).includes(id);
const checked = (id) => !!db.checkedCode?.[id];
const matches = (t, q) => normEC([t.id, t.title, t.topic, courses[t.course][0]].join(' ')).includes(q);
const starter = (lang) =>
  lang === 'c'
    ? '#include <stdio.h>\n\nint main(void) {\n    // Viết lời giải ở đây\n    \n    return 0;\n}\n'
    : '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    \n    // Viết lời giải ở đây\n    \n    return 0;\n}\n';
const draftKey = (t) => t.id + '_' + (t.course === 'c' ? 'c' : 'cpp');
function courseArt(k) {
  const color = k === 'c' ? '#367af0' : k === 'cpp' ? '#8a5ff0' : '#04ac92';
  const shade = k === 'c' ? '#1246ae' : k === 'cpp' ? '#5731b5' : '#038272';
  if (k === 'dsa')
    return `<svg class="courseArt" viewBox="0 0 110 94" aria-hidden="true"><g fill="none" stroke="#11ac9e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M55 20v11M25 50v-9q0-8 8-8h45q8 0 8 8v9M25 51v15l-11 12m11-12 12 12m49-27v15L74 78m12-12 12 12"/></g>${[
      [55, 16, 15],
      [25, 51, 12],
      [86, 51, 12],
      [13, 80, 9],
      [37, 80, 9],
      [74, 80, 9],
      [98, 80, 9],
    ]
      .map(
        ([x, y, r], i) =>
          `<circle cx="${x}" cy="${y + 3}" r="${r}" fill="#047b79"/><circle cx="${x}" cy="${y}" r="${r}" fill="${i === 0 ? '#047f80' : i < 3 ? '#09b6a3' : '#4ad7bc'}"/><path d="M${x - r / 2} ${y - r / 2}q3 -3 6 -2" stroke="white" stroke-opacity=".6" stroke-linecap="round" stroke-width="2.3" fill="none"/>`,
      )
      .join('')}</svg>`;
  return `<svg class="courseArt" viewBox="0 0 108 100" aria-hidden="true"><path fill="${shade}" d="M55 4 99 28V76L55 99 12 76V28Z"/><path fill="${color}" d="M50 1 94 25V72L50 96 7 72V25Z"/><path fill="white" opacity=".2" d="M7 25 50 1 94 25 50 49 7 72Z"/><path fill="${shade}" d="M94 25V72L50 49Z"/><path fill="none" stroke="white" stroke-width="12" d="M69 37a22 22 0 1 0 0 23"/>${k === 'cpp' ? '<path d="M67 48h11m-5.5 -5.5v11 M81 48h11m-5.5 -5.5v11" stroke="white" stroke-width="3"/>' : ''}</svg>`;
}
function courseCard(k) {
  const [title, , tone] = courses[k],
    ts = CATALOG.filter((x) => x.course === k),
    n = ts.filter((x) => checked(x.id)).length;
  return `<a class="courseCard ${tone}" href="#code/${k}"><div class="artstage">${courseArt(k)}</div><div class="courseInfo"><h3>${title}</h3><small>${ts.length} bài tập</small></div><div class="courseProgress"><div class="track"><i style="width:${(100 * n) / ts.length}%"></i></div><span>${Math.round((100 * n) / ts.length)}%</span></div></a>`;
}
function taskRow(t) {
  return `<div class="taskRow"><a href="#lab/${t.id}"><span class="taskId ${courses[t.course][2]}">${t.id}</span><span><b>${esc(t.title)}</b><small>${courses[t.course][1]} · ${esc(t.topic)}</small></span>${checked(t.id) ? '<span class="passed">' + ico('circle-check') + ' Khớp mẫu</span>' : db.codeDraft[draftKey(t)] != null ? '<span class="editing">Đang làm</span>' : ''}</a>${starBtn(t)}</div>`;
}
function starBtn(t) {
  return `<button data-lab="star" data-id="${t.id}" class="plain star" aria-label="Lưu bài ${t.id}" aria-pressed="${star(t.id)}" title="${star(t.id) ? 'Bỏ lưu' : 'Lưu bài'}">${ico('bookmark')}</button>`;
}
let filterState = {};
function codePage(id) {
  if (id === 'js') return jsPage('js');
  let course = courseAliases[id] || id || 'all';
  if (!Object.hasOwn(courses, course) && !['saved', 'all'].includes(course)) course = 'all';
  const n = CATALOG.filter((x) => checked(x.id)).length;
  return (
    pagehead(
      'Luyện lập trình',
      n + ' / ' + CATALOG.length + ' bài đã khớp mẫu',
      `<div class="actions">${routeLink(ico('square-terminal') + ' Viết code tự do', 'lab/free', 'secondary')}${routeLink(ico('timer') + ' Thi thử DSA', 'mock')}</div>`,
    ) +
    `<div class="catalog panel" data-course="${course}">
 <div class="tabs">${['all', 'c', 'cpp', 'dsa', 'saved'].map((c) => `<a class="${c === course ? 'on' : ''}" href="#code/${c}">${c === 'all' ? 'Tất cả' : c === 'saved' ? ico('bookmark') + ' Đã lưu' : courses[c][0]}<span>${CATALOG.filter((t) => c === 'all' || (c === 'saved' ? star(t.id) : t.course === c)).length}</span></a>`).join('')}</div>
 <div class="filterBox"><label class="codeSearch">${ico('search')}<input type="search" id="findProblem" aria-label="Tìm bài" placeholder="Tìm theo mã, tên bài hoặc chủ đề"></label><select id="findTopic" aria-label="Chủ đề"><option value="">Mọi chủ đề</option>${[...new Set(CATALOG.filter((x) => !courses[course] || x.course === course).map((x) => x.topic))].map((x) => `<option>${esc(x)}</option>`).join('')}</select>
 <select id="findStatus" aria-label="Trạng thái"><option value="">Mọi trạng thái</option><option value="new">Chưa làm</option><option value="draft">Đang làm</option><option value="ok">Khớp mẫu</option></select></div>
 <div class="between listCount"><span id="matches" class="muted"></span><button class="plain textBtn" data-lab="random">${ico('shuffle')} Chọn ngẫu nhiên</button></div>
 <div id="problems" class="list"></div><div id="pager" class="actions"></div></div>
 <p class="sourceNote">Mã tham khảo từ <a target="_blank" rel="noopener" href="https://github.com/NgTienHungg/PTIT-Source">NgTienHungg/PTIT-Source</a>. Đầu ra mẫu được tạo bằng lời giải tham khảo. <a href="#code/js">3 bài JavaScript</a></p>`
  );
}
let filtered = [];
function bindCatalog() {
  if (!$('#problems')) return;
  const c = $('.catalog').dataset.course,
    search = $('#findProblem'),
    topic = $('#findTopic'),
    status = $('#findStatus');
  if (filterState.c !== c) filterState = { c, page: 0 };
  let s = filterState;
  search.value = s.q || '';
  topic.value = s.topic || '';
  status.value = s.status || '';
  if (location.hash.split('/')[2]) {
    try {
      search.value = decodeURIComponent(location.hash.split('/')[2]);
    } catch {}
  }
  const update = (page = 0) => {
    Object.assign(s, { q: search.value, topic: topic.value, status: status.value, page });
    filtered = CATALOG.filter(
      (t) =>
        (c === 'all' || (c === 'saved' ? star(t.id) : t.course === c)) &&
        (!s.topic || s.topic === t.topic) &&
        matches(t, normEC(s.q)) &&
        (!s.status || s.status === (checked(t.id) ? 'ok' : db.codeDraft[draftKey(t)] != null ? 'draft' : 'new')),
    );
    const count = filtered.length,
      pages = Math.ceil(count / 20);
    page = s.page = Math.max(0, Math.min(page, pages - 1));
    $('#matches').textContent = count + ' bài tập';
    $('[data-lab=random]').disabled = !count;
    $('#problems').innerHTML =
      filtered
        .slice(page * 20, page * 20 + 20)
        .map(taskRow)
        .join('') ||
      empty(
        'Chưa có bài phù hợp',
        'Đổi bộ lọc hoặc dùng biểu tượng đánh dấu để lưu bài.',
        `<button class="btn secondary" data-lab="clear">Xem tất cả</button>`,
      );
    $('#pager').innerHTML =
      pages > 1
        ? `<button class="btn secondary" id="pback" ${page ? '' : 'disabled'}>Trang trước</button><span>${page + 1} / ${pages}</span><button class="btn secondary" id="pfwd" ${page + 1 < pages ? '' : 'disabled'}>Trang sau</button>`
        : '';
    if (pages > 1)
      for (let [k, d] of [
        ['pback', -1],
        ['pfwd', 1],
      ])
        $('#' + k).onclick = () => {
          update(page + d);
          window.scrollTo(0, 0);
        };
  };
  for (const x of [search, topic, status]) x.oninput = () => update();
  update(s.page);
}
const sets = [
  ['DSA01001', 'DSA02005', 'DSA06001', 'DSA07001', 'DSA11004'],
  ['DSA01003', 'DSA02031', 'DSA03001', 'DSA05001', 'DSA11001'],
  ['DSA01004', 'DSA02016', 'DSA04001', 'DSA07002', 'DSA08001'],
];
const mockOpen = () => db.mock && !db.mock.end && Date.now() < db.mock.until;
function examRibbon() {
  if (!mockOpen()) return '';
  return `<div class="examRibbon"><a href="#mock">${ico('timer')} Thi thử DSA <b id="mockTimer">${fmtTime(Math.ceil((db.mock.until - Date.now()) / 1000))}</b></a><div class="actions">${db.mock.ids.map((id, i) => `<a class="examIndex ${location.hash === '#lab/' + id ? 'on' : ''} ${db.mock.pass[id] ? 'pass' : ''}" href="#lab/${id}">${i + 1}</a>`).join('')}</div><button class="btn secondary compact" data-lab="finish">Nộp bài</button></div>`;
}
function mockPage() {
  const m = db.mock;
  const report = m
    ? `<section class="panel stack"><h2>Đề ${m.num + 1} · ${Object.keys(m.pass).length} / 5 bài khớp mẫu</h2>${m.ids.map((id, i) => `<a class="rowitem" href="#lab/${id}" ${mockOpen() ? '' : 'data-lab="review" data-id="' + id + '"'}><b>${i + 1}. ${esc(problems.get(id).title)}</b><span>${m.pass[id] ? 'Khớp mẫu' : mockOpen() ? 'Làm bài' : 'Xem lại'}</span></a>`).join('')}</section>`
    : '';
  return (
    pagehead(
      'Thi thử DSA',
      '5 bài thực hành trong 60 phút. Mỗi đề có hai bài sinh hoặc quay lui.',
      routeLink('Kho bài tập', 'code/dsa', 'secondary'),
    ) +
    examRibbon() +
    report +
    (mockOpen()
      ? ''
      : `<div class="stack mockSet"><p>Ba đề tự luyện có lời dẫn và ví dụ. Thời gian vẫn chạy khi bạn chuyển trang. Khi nộp, hệ thống tổng kết những bài đã qua mẫu trong lượt thi và mở lại lời giải. Kết quả này chỉ dùng để tự kiểm tra.</p>${sets.map((ids, i) => `<div class="panel between"><div><h3>Đề ${i + 1}</h3><p class="muted">${ids.map((k) => problems.get(k).topic).join(' · ')}</p></div><button class="btn" data-lab="start" data-index="${i}">Bắt đầu thi</button></div>`).join('')}</div>`)
  );
}
setInterval(() => {
  if (typeof db === 'undefined' || !db.mock || db.mock.end) return;
  if (!mockOpen()) {
    db.mock.end = Date.now();
    persist();
    if (location.hash === '#mock' || location.hash.startsWith('#lab/')) go('mock');
    else $('.examRibbon')?.remove();
    toast('Đã hết 60 phút. Đề DSA đã được nộp.');
  } else if ($('#mockTimer'))
    $('#mockTimer').textContent = fmtTime(Math.ceil((db.mock.until - Date.now()) / 1000));
}, 500);
let editor,
  activeTask,
  worker,
  watchdog,
  running = false,
  refView = false,
  lang = 'cpp',
  localMock = false;
function labPage(id) {
  const t =
    id === 'free'
      ? { id: 'free', title: 'Viết code tự do', course: 'cpp', input: '', free: true }
      : problems.get(id);
  if (!t) return empty('Không có bài này', 'Chọn bài từ kho lập trình.', routeLink('Xem kho bài', 'code'));
  activeTask = t;
  lang = t.free ? db.freeLang || 'cpp' : t.course === 'c' ? 'c' : 'cpp';
  localMock = mockOpen() && db.mock.ids.includes(id);
  const link = t.free ? 'code' : 'code/' + t.course;
  let intro = t.free
    ? `<p>Viết chương trình có hàm <code>main</code> và nhập dữ liệu bên dưới. Dùng Ctrl + Enter để chạy.</p>`
    : `<div class="between"><span class="tag">${esc(t.topic)}</span>${starBtn(t)}</div><h2>${esc(t.title)}</h2>
 <p>${esc(t.desc)}</p>
 ${!t.id.startsWith('TH') ? `<a class="textBtn" href="https://code.ptit.edu.vn/student/question/${id}" target="_blank" rel="noopener">${ico('book-open-text')} Mở đề trên CodePTIT</a>` : '<p class="muted small">Mã TH dùng để tra cứu trong thư mục Thực Hành của kho nguồn.</p>'}
 <div class="examples"><div><b>Đầu vào mẫu</b><pre>${esc(t.input.trim() || '(trống)')}</pre></div><div><b>Đầu ra mẫu</b><pre>${esc(t.output)}</pre></div></div>
 <p class="muted small">Mô tả và ví dụ tự luyện dựa trên mã tham khảo. Khi so kết quả, web bỏ qua khoảng trắng thừa. Khớp mẫu chưa đảm bảo qua bộ test của CodePTIT.</p>
 ${
   localMock
     ? '<p class="notice">Lời giải sẽ mở sau khi nộp bài.</p>'
     : `<button data-lab="ref" class="btn secondary">${ico('lightbulb')} Xem lời giải tham khảo</button>
 <p class="sourceNote">${t.changed ? 'Bản đã điều chỉnh. ' : ''}<a href="${sourceRoot + t.path.split('/').map(encodeURIComponent).join('/')}" target="_blank" rel="noopener noreferrer">Mã gốc · NgTienHungg</a></p>`
 }
 <label class="notes">Ghi chú của bạn<textarea id="note" placeholder="Ý tưởng, trường hợp biên hoặc lỗi dễ mắc…" maxlength="5000">${esc(db.notes?.[id])}</textarea></label>`;
  return (
    examRibbon() +
    `<div class="breadcrumbs"><a href="#${link}">${t.free ? 'Lập trình' : courses[t.course][0]}</a> ${ico('chevron-right')} ${t.free ? 'Trình biên dịch' : t.id}</div>
 <div class="ide"><section class="panel stack taskIntro">${intro}</section><section class="panel bench">
 <div class="between codeTop"><div class="actions">${t.free ? `<select id="language" aria-label="Ngôn ngữ"><option value="c" ${lang === 'c' ? 'selected' : ''}>C17</option><option value="cpp" ${lang === 'cpp' ? 'selected' : ''}>C++17</option></select>` : `<b>${lang === 'c' ? 'C17' : 'C++17'}</b>`}<span id="savestate" class="muted small">Bài làm của bạn</span></div>
 <div class="actions">${[
   ['copy', 'copy', 'Sao chép'],
   ['download', 'download', 'Tải mã nguồn'],
   ['reset', 'rotate-ccw', 'Đặt lại mã'],
   ['wide', 'expand', 'Phóng to trình soạn thảo'],
 ]
   .map(([k, i, n]) => `<button class="plain" data-lab="${k}" title="${n}" aria-label="${n}">${ico(i)}</button>`)
   .join('')}</div></div>
 <div id="editBox"></div>
 <div class="runner between"><div class="actions"><button class="btn" id="runBtn" data-lab="run">${ico('play')} Chạy code</button>${t.free ? '' : `<button class="btn secondary" data-lab="sample">Kiểm tra mẫu</button>`}</div><span class="muted small">Ctrl + Enter</span></div>
 <div class="consoleGrid"><section><div class="between"><b>Đầu vào</b>${!t.free ? '<button class="plain textBtn" data-lab="input">Dùng mẫu</button>' : ''}</div><textarea id="stdin" aria-label="Dữ liệu đầu vào" spellcheck="false" placeholder="Nhập dữ liệu tại đây">${esc(db.inputs?.[id] ?? t.input.trim())}</textarea></section>
 <section><div class="between"><b>Kết quả</b><span id="status" class="small"></span></div><pre id="stdout" role="status">Kết quả chạy sẽ hiện ở đây.</pre></section></div>
 <div class="runInfo">${!t.free && !localMock ? '<button class="plain textBtn" data-lab="compare">So với lời giải trên đầu vào này</button>' : ''}
 <span>Clang 22 · WebAssembly · Tải khoảng 28 MB lần đầu</span></div></section></div>`
  );
}
function keyForDraft() {
  return activeTask.id + '_' + lang + (localMock ? '_' + db.mock.started : '');
}
function blank() {
  return starter(lang);
}
function ownCode() {
  return db.codeDraft[keyForDraft()] ?? blank();
}
function bindLab() {
  if (!activeTask || !$('#editBox')) return;
  const t = activeTask;
  if (!t.free && !localMock) {
    db.lastCode = t.id;
    persist();
  }
  editor = CodeMirror($('#editBox'), {
    value: ownCode(),
    theme: 'material-palenight',
    mode: lang === 'c' ? 'text/x-csrc' : 'text/x-c++src',
    lineNumbers: true,
    indentUnit: 4,
    tabSize: 4,
    matchBrackets: true,
    autoCloseBrackets: true,
    lineWrapping: true,
    extraKeys: {
      'Ctrl-Enter': () => execute('run'),
      'Cmd-Enter': () => execute('run'),
      Tab: (cm) => (cm.somethingSelected() ? cm.indentSelection('add') : cm.replaceSelection('    ')),
    },
  });
  editor.on('change', (_cm, change) => {
    if (refView || change.origin === 'setValue') return;
    db.codeDraft[keyForDraft()] = editor.getValue();
    persist();
    $('#savestate').textContent = 'Đã lưu nháp';
    if (localMock) {
      delete db.mock.pass[t.id];
      document.querySelector('.examIndex.on')?.classList.remove('pass');
      persist();
    }
  });
  $('#stdin').oninput = (e) => {
    (db.inputs ??= {})[t.id] = e.target.value;
    persist();
  };
  if ($('#note'))
    $('#note').oninput = (e) => {
      (db.notes ??= {})[t.id] = e.target.value;
      persist();
    };
  if ($('#language'))
    $('#language').onchange = (e) => {
      db.freeLang = e.target.value;
      persist();
      render();
    };
}
function disposeLab() {
  if (editor) {
    editor.getWrapperElement().remove();
    editor = null;
  }
  if (running) kill();
  activeTask = null;
  refView = false;
  document.body.classList.remove('wide');
  if (!location.hash.startsWith('#lab/') && worker) {
    worker.terminate();
    worker = null;
  }
}
function kill() {
  clearTimeout(watchdog);
  worker?.terminate();
  worker = null;
  busy(false);
}
function busy(on) {
  running = on;
  if (!$('#runBtn')) return;
  $('#runBtn').innerHTML = on ? ico('square') + ' Dừng' : ico('play') + ' Chạy code';
  document
    .querySelectorAll('.ide [data-lab]:not([data-lab="run"]):not([data-lab="wide"]),#language,#stdin')
    .forEach((b) => (b.disabled = on));
  if (editor) editor.setOption('readOnly', on || refView);
}
const normalized = (s) => s.trim().replace(/\s+/g, ' ');
function execute(kind) {
  if (!activeTask || !editor) return;
  const t = activeTask,
    src = editor.getValue(),
    out = $('#stdout'),
    st = $('#status');
  if (running) {
    kill();
    out.textContent = 'Đã dừng.';
    st.textContent = '';
    return;
  }
  if (src.length > 100000 || $('#stdin').value.length > 100000)
    return toast('Mã nguồn hoặc đầu vào vượt 100.000 ký tự.');
  if (kind === 'sample') {
    $('#stdin').value = t.input.trim();
    $('#stdin').oninput({ target: $('#stdin') });
  }
  const stdin = $('#stdin').value,
    isSample = !t.free && stdin.trim() === t.input.trim(),
    compare = kind === 'compare' && !isSample && !refView;
  if (!src.trim()) return toast('Hãy viết chương trình trước khi chạy.');
  if (!refView) {
    db.codeDraft[keyForDraft()] = src;
    persist();
  }
  const runLang=lang, recordRun=!refView;
  const fail = (msg) => {
    kill();
    st.textContent = 'Lỗi';
    st.className = 'failed';
    out.textContent = msg;
  };
  st.textContent = '';
  st.className = 'small';
  out.textContent = 'Đang khởi động trình biên dịch…';
  busy(true);
  const arm = (ms) => {
    clearTimeout(watchdog);
    watchdog = setTimeout(() => fail('Quá thời gian. Kiểm tra dữ liệu, vòng lặp hoặc tải lại Clang.'), ms);
  };
  try {
    worker ??= ecWorker();
    arm(120000);
    worker.onerror = (e) =>
      fail(e.message || 'Không tải được trình biên dịch. Hãy mở trang qua localhost hoặc HTTPS.');
    worker.onmessage = ({ data: r }) => {
      if (r.phase) {
        out.textContent = r.phase;
        arm(r.phase.startsWith('Đang tải') ? 120000 : 30000);
        return;
      }
      clearTimeout(watchdog);
      busy(false);
      if (r.err) {
        st.textContent = 'Lỗi';
        st.className = 'failed';
        if(recordRun)ecSync.log(t,runLang,src,'Lỗi chạy hoặc biên dịch',false);
        out.textContent = r.err;
        return;
      }
      const expect = isSample ? t.output : r.expected,
        ok = expect != null && normalized(r.out) === normalized(expect);
      st.className = expect == null ? 'small' : ok ? 'passed' : 'failed';
      st.textContent =
        expect == null ? 'Đã chạy' : ok ? (isSample ? 'Khớp mẫu' : 'Trùng kết quả') : 'Khác kết quả';
      out.textContent =
        (r.out || '(Không có đầu ra)') +
        (r.stderr ? '\n' + r.stderr : '') +
        (expect != null && !ok ? '\n\nMong đợi\n' + expect : '') +
        (r.compareError ? '\n' + r.compareError : '') +
        '\n\nBiên dịch ' +
        r.compile +
        ' ms · Chạy ' +
        r.ms +
        ' ms';
      if(recordRun)ecSync.log(t,runLang,src,st.textContent,isSample && ok && !localMock);
      if (isSample && !refView) {
        if (ok) {
          if (localMock) {
            db.mock.pass[t.id] = true;
            document.querySelector('.examIndex.on')?.classList.add('pass');
          } else {
            (db.checkedCode ??= {})[t.id] = Date.now();
            (db.dailyCodes ??= {})[day(Date.now()) + '|' + t.id] = true;
          }
        } else if (localMock) delete db.mock.pass[t.id];
        persist();
      }
    };
    worker.postMessage({ lang, src, stdin, ref: compare ? t.src : null });
  } catch (e) {
    fail(e.message);
  }
}
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-lab]');
  if (!el) return;
  const k = el.dataset.lab,
    id = el.dataset.id,
    t = activeTask;
  if (k === 'star') {
    db.codeStars = star(id) ? db.codeStars.filter((x) => x !== id) : [...(db.codeStars || []), id];
    persist();
    el.setAttribute('aria-pressed', String(star(id)));
    el.title = star(id) ? 'Bỏ lưu' : 'Lưu bài';
    if ($('.catalog')) render();
    return;
  }
  if (k === 'clear') {
    filterState = {};
    go('code');
    return;
  }
  if (k === 'random' && filtered.length) {
    go('lab/' + filtered[Math.floor(Math.random() * filtered.length)].id);
    return;
  }
  if (k === 'start') {
    if (mockOpen()) return;
    const num = Number(el.dataset.index);
    if (session?.deadline) {
      toast('Hãy nộp bài trắc nghiệm đang thi trước.');
      return;
    }
    if (db.mock && db.mock.end) {
      if (!confirm('Lượt thi mới sẽ thay kết quả và mã nộp của lượt trước. Bắt đầu?')) return;
      for (const id of db.mock.ids) delete db.codeDraft[id + '_cpp_' + db.mock.started];
    }
    db.mock = { ids: sets[num], num, started: Date.now(), until: Date.now() + 3600000, pass: {} };
    persist();
    go('lab/' + sets[num][0]);
    return;
  }
  if (k === 'finish' && mockOpen() && confirm('Kết thúc lượt thi và xem kết quả?')) {
    db.mock.end = Date.now();
    persist();
    go('mock');
    return;
  }
  if (k === 'review') {
    e.preventDefault();
    const m = db.mock;
    if (!m || mockOpen() || !m.ids.includes(id)) return;
    const code = db.codeDraft[id + '_cpp_' + m.started];
    showModal(
      `<div class="stack"><div class="between"><h2>${esc(id)} · Bài đã nộp</h2>${button('Đóng', 'close-modal', 'secondary')}</div><pre class="reviewCode">${esc(code || 'Bạn chưa viết lời giải cho bài này.')}</pre><button data-lab="practice" data-id="${id}" class="btn">${code ? 'Luyện tiếp với mã này' : 'Mở bài luyện'}</button></div>`,
    );
    return;
  }
  if (k === 'practice' && db.mock?.ids.includes(id) && !mockOpen()) {
    const key = id + '_cpp',
      submitted = db.codeDraft[key + '_' + db.mock.started];
    if (
      submitted &&
      db.codeDraft[key] &&
      db.codeDraft[key] !== submitted &&
      !confirm('Thay bản nháp đang luyện bằng mã đã nộp?')
    )
      return;
    if (submitted) db.codeDraft[key] = submitted;
    persist();
    closeModal();
    go('lab/' + id);
    return;
  }
  if (!t || !editor) return;
  if (['run', 'sample', 'compare'].includes(k)) {
    execute(k);
    return;
  }
  if (k === 'input') {
    $('#stdin').value = t.input.trim();
    $('#stdin').dispatchEvent(new Event('input'));
  }
  if (k === 'copy') {
    try {
      await navigator.clipboard.writeText(editor.getValue());
      toast('Đã sao chép mã.');
    } catch {
      editor.focus();
      editor.execCommand('selectAll');
      toast('Nhấn Ctrl + C để sao chép.');
    }
  }
  if (k === 'download') {
    let a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([editor.getValue()], { type: 'text/plain' }));
    a.download = t.id + '.' + lang;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  if (k === 'ref' && !localMock) {
    refView = !refView;
    editor.setOption('readOnly', refView);
    editor.setValue(refView ? t.src : ownCode());
    editor.clearHistory();
    $('#savestate').textContent = refView ? 'Tham khảo · Chỉ đọc' : 'Bài làm của bạn';
    el.innerHTML =
      ico(refView ? 'code-xml' : 'lightbulb') + (refView ? ' Về bài làm của tôi' : ' Xem lời giải tham khảo');
    $('#stdout').textContent = 'Kết quả chạy sẽ hiện ở đây.';
    $('#status').textContent = '';
    $('#editBox').scrollIntoView({ block: 'nearest' });
  }
  if (k === 'reset' && !refView && confirm('Xóa bản nháp của bài này và mở lại khung ban đầu?')) {
    delete db.codeDraft[keyForDraft()];
    if (localMock) delete db.mock.pass[t.id];
    persist();
    render();
  }
  if (k === 'wide') {
    const wide = document.body.classList.toggle('wide');
    el.innerHTML = ico(wide ? 'shrink' : 'expand');
    editor.refresh();
  }
});

