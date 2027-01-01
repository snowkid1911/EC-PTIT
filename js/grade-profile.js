
// ===== grade-profile.js =====
const GP_SCALE = { 'A+': 4, A: 3.7, 'B+': 3.5, B: 3, 'C+': 2.5, C: 2, 'D+': 1.5, D: 1, F: 0 };
let gpStore;
try {
  gpStore = authUser()
    ? EC_BOOT.grades
    : JSON.parse(localStorage.getItem(authStorageKey('ptit-grade-profiles-v1')));
} catch {}
if (!gpStore?.profiles?.length)
  gpStore = {
    active: 0,
    profiles: [{ name: 'Hồ sơ điểm', student: '', created: new Date().toISOString(), target: '', terms: [] }],
  };
const gp = () => gpStore.profiles[gpStore.active];
function gpSave(refresh = true) {
  if (authUser()) ecSave('grades', gpStore);
  else localStorage.setItem(authStorageKey('ptit-grade-profiles-v1'), JSON.stringify(gpStore));
  if (refresh) render();
}
const gpFmt = (n) => (n == null ? '—' : n.toFixed(2));
const gpVal = (c, forecast = false) =>
  forecast && c.improve !== '' && c.improve != null
    ? GP_SCALE[c.improve]
    : c.point != null
      ? c.point
      : GP_SCALE[c.grade];
function gpStats(terms, forecast = false) {
  let all = terms.flatMap((t) => t.courses),
    unique = new Map();
  for (let c of all) {
    let k = c.code || c.name.toLowerCase().trim();
    let old = unique.get(k);
    if (!old || gpVal(c, forecast) != null) unique.set(k, c);
  }
  let a = [...unique.values()],
    graded = a.filter((c) => c.count !== false && Number(c.tc) > 0 && gpVal(c, forecast) != null),
    den = graded.reduce((s, c) => s + Number(c.tc), 0);
  return {
    gpa: den ? graded.reduce((s, c) => s + Number(c.tc) * gpVal(c, forecast), 0) / den : null,
    passed: a
      .filter((c) => Number(c.tc) > 0 && (gpVal(c, forecast) > 0 || c.grade === 'P'))
      .reduce((s, c) => s + Number(c.tc), 0),
    failed: graded.filter((c) => gpVal(c, forecast) === 0).reduce((s, c) => s + Number(c.tc), 0),
    total: a.reduce((s, c) => s + (Number(c.tc) || 0), 0),
    den,
  };
}
const gpRank = (n) =>
  n == null
    ? 'Chưa có điểm'
    : n >= 3.6
      ? 'Xuất sắc'
      : n >= 3.2
        ? 'Giỏi'
        : n >= 2.5
          ? 'Khá'
          : n >= 2
            ? 'Trung bình'
            : 'Yếu';
function gpChart(p) {
  let w = 640,
    h = 250,
    n = p.terms.length,
    x = (i) => 45 + (w - 65) * (n === 1 ? 0.5 : i / Math.max(1, n - 1)),
    y = (v) => 210 - v * 47;
  let actual = [],
    forecast = [];
  p.terms.forEach((t, i) => {
    let a = gpStats(p.terms.slice(0, i + 1)).gpa,
      b = gpStats([t]).gpa;
    if (a != null) actual.push([x(i), y(a)]);
    if (b != null) forecast.push([x(i), y(b), i]);
  });
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto" role="img" aria-label="Biểu đồ GPA và CPA">${[0, 1, 2, 3, 4].map((v) => `<line x1="40" x2="630" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="24" y="${y(v) + 4}" fill="var(--muted)" font-size="12">${v}</text>`).join('')}${p.terms.map((t, i) => `<text x="${x(i)}" y="235" text-anchor="middle" fill="var(--muted)" font-size="11">HK${i + 1}</text>`).join('')}<polyline fill="none" stroke="var(--brand)" stroke-width="3" points="${actual.map((a) => a.join(',')).join(' ')}"/>${actual.map((a) => `<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="var(--panel)" stroke="var(--brand)" stroke-width="2"/>`).join('')}${forecast.map((a, i) => `${i && forecast[i - 1][2] === a[2] - 1 ? `<line x1="${forecast[i - 1][0]}" y1="${forecast[i - 1][1]}" x2="${a[0]}" y2="${a[1]}" stroke="#e39b30" stroke-width="2"/>` : ''}<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="var(--panel)" stroke="#e39b30" stroke-width="2"/>`).join('')}</svg>`;
}
function gpOptions(v, improve = false) {
  return `<option value="">${improve ? 'Không đổi' : 'Chưa có điểm'}</option>${[...Object.keys(GP_SCALE), ...(!improve ? ['P'] : [])].map((g) => `<option ${g === v ? 'selected' : ''}>${g}</option>`).join('')}`;
}
function gradeProfilePage() {
  let p = gp(),
    s = gpStats(p.terms),
    f = gpStats(p.terms, true);
  return `<div class="pagehead"><div><h1>Hồ sơ điểm</h1><p class="muted">Quản lý GPA, CPA và dự kiến điểm</p></div><div class="actions"><button class="btn secondary" onclick="gpNew()">+ Thêm hồ sơ</button><button class="btn" onclick="gpImport()">Import Excel</button><input id="gpFile" hidden type="file" accept=".xlsx" onchange="gpRead(this.files[0])"></div></div><div class="card actions" style="margin-bottom:16px"><select onchange="gpStore.active=+this.value;gpSave()">${gpStore.profiles.map((a, i) => `<option value="${i}" ${i === gpStore.active ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select><button class="btn secondary compact" onclick="gpRename()">Sửa hồ sơ</button><button class="btn secondary compact" onclick="gpClone()">Nhân bản</button><button class="btn secondary compact" onclick="gpQuick()">Nhập nhanh theo ngành</button><button class="btn danger compact" onclick="gpReset()">Reset hồ sơ</button><button class="btn danger compact" onclick="gpDeleteProfile()">Xóa hồ sơ</button></div><div class="gp-top"><div class="stack"><div class="card"><h2>${esc(p.name)}</h2><p class="muted small">${esc(p.student)} · Tạo lúc ${new Date(p.created).toLocaleString('vi-VN')}</p><p class="muted" style="margin-top:22px">ĐIỂM TRUNG BÌNH TÍCH LŨY (CPA)</p><div class="between"><div class="score">${gpFmt(s.gpa)}</div><span class="tag">${gpRank(s.gpa)}</span></div><div class="gp-metrics">${[
    ['Tín chỉ tích lũy', s.passed],
    ['Tín chỉ trượt', s.failed],
    ['Tổng tín chỉ', s.total],
  ]
    .map(([a, b]) => `<div><span class="muted small">${a}</span><h2>${b}</h2></div>`)
    .join(
      '',
    )}</div></div><div class="card stack"><div class="between"><b>Thang điểm</b><span>A+ A B+ B C+ C D+ D F</span></div><label class="fieldlabel">Mục tiêu CPA<select onchange="gp().target=this.value;gpSave()"><option value="">Đặt mục tiêu</option>${[2, 2.5, 3.2, 3.6, 4].map((v) => `<option value="${v}" ${String(v) === String(p.target) ? 'selected' : ''}>${v.toFixed(2)}</option>`).join('')}</select></label><div class="actions"><button class="btn secondary" onclick="gpSuggest()">Gợi ý điểm mục tiêu</button><button class="btn secondary" onclick="gpClearForecast()">Xóa dự kiến</button></div><p>Dự kiến CPA: <b>${gpFmt(f.gpa)}</b></p><p class="muted small">Điểm cải thiện thay thế điểm hiện tại trong dự kiến, không thay đổi CPA thực tế.</p></div></div><div class="card"><div class="between"><h2>Tiến độ qua các học kỳ</h2><span class="small"><span style="color:var(--brand)">━</span> CPA tích lũy　<span style="color:#e39b30">━</span> GPA học kỳ</span></div>${gpChart(p)}</div></div><div class="sectionhead"><h2>Học kỳ</h2><span class="muted">${p.terms.length} học kỳ</span></div><div class="gp-terms">${p.terms
    .map((t, i) => {
      let a = gpStats([t]),
        b = gpStats(p.terms.slice(0, i + 1));
      return `<section class="card stack"><div class="between"><h3>${esc(t.name)}</h3><span class="tag">GPA ${gpFmt(a.gpa)}</span></div><div class="actions"><button class="btn secondary compact" onclick="gpEditTerm(${i})">Sửa kỳ</button><button class="btn secondary compact" onclick="gpCourse(${i})">+ Môn học</button><button class="btn danger compact" onclick="gpDeleteTerm(${i})">Xóa kỳ</button></div>${t.courses.map((c, j) => `<div class="gp-course"><div class="between"><div><b>${esc(c.name)}</b><p class="small muted">${c.tc ?? 'Chưa rõ'} tín chỉ ${c.count === false ? '· Không tính GPA' : ''}</p></div><div><button class="btn secondary compact" onclick="gpCourse(${i},${j})">Sửa</button> <button class="btn secondary compact" onclick="gpDeleteCourse(${i},${j})">×</button></div></div><div class="gp-selects"><label>Điểm hiện tại<select onchange="gpSet(${i},${j},this.value,false)">${gpOptions(c.grade)}</select></label>${c.grade !== 'A+' ? `<label>Cải thiện / dự kiến<select onchange="gpSet(${i},${j},this.value,true)">${gpOptions(c.improve, true)}</select></label>` : ''}</div></div>`).join('')}<div class="gp-metrics">${[
        ['GPA học kỳ', gpFmt(a.gpa)],
        ['CPA tích lũy', gpFmt(b.gpa)],
        ['TC đạt', a.passed],
        ['TC tích lũy', b.passed],
      ]
        .map(([k, v]) => `<div><span class="muted small">${k}</span><b>${v}</b></div>`)
        .join('')}</div></section>`;
    })
    .join(
      '',
    )}<button class="card gp-add" onclick="gpAddTerm()">＋ Thêm học kỳ</button></div><div class="card between" style="margin-top:20px"><b>CPA tích lũy: ${gpFmt(s.gpa)} · ${gpRank(s.gpa)}</b><span>${s.passed} tín chỉ</span><a href="#grades" class="link">Tính điểm tổng kết →</a></div>`;
}
function gpNew() {
  let n = prompt('Tên hồ sơ mới', 'Hồ sơ điểm');
  if (!n?.trim()) return;
  gpStore.profiles.push({ name: n.trim(), student: '', created: new Date().toISOString(), target: '', terms: [] });
  gpStore.active = gpStore.profiles.length - 1;
  gpSave();
}
function gpRename() {
  let p = gp(),
    n = prompt('Tên hồ sơ', p.name);
  if (n === null || !n.trim()) return;
  let m = prompt('Mã sinh viên', p.student);
  if (m === null) return;
  p.name = n.trim();
  p.student = m;
  gpSave();
}
function gpClone() {
  let p = JSON.parse(JSON.stringify(gp()));
  p.name += ' (1)';
  p.created = new Date().toISOString();
  gpStore.profiles.push(p);
  gpStore.active = gpStore.profiles.length - 1;
  gpSave();
}
function gpDeleteProfile() {
  const p = gp();
  if (!confirm('Xóa hồ sơ điểm "' + p.name + '" cùng toàn bộ học kỳ, điểm và mục tiêu? Không thể hoàn tác.'))
    return;
  gpStore.profiles.splice(gpStore.active, 1);
  if (!gpStore.profiles.length)
    gpStore.profiles.push({
      name: 'Hồ sơ điểm',
      student: '',
      created: new Date().toISOString(),
      target: '',
      terms: [],
    });
  gpStore.active = Math.min(gpStore.active, gpStore.profiles.length - 1);
  gpSave();
  toast('Đã xóa hồ sơ điểm.');
}
function gpReset() {
  if (confirm('Xóa toàn bộ học kỳ, điểm và mục tiêu trong hồ sơ này? Không thể hoàn tác.')) {
    gp().terms = [];
    gp().target = '';
    gpSave();
  }
}
function gpAddTerm() {
  let n = prompt('Tên học kỳ', 'Học kỳ ' + (gp().terms.length + 1));
  if (n?.trim()) {
    gp().terms.push({ name: n.trim(), courses: [] });
    gpSave();
  }
}
function gpEditTerm(i) {
  let n = prompt('Tên học kỳ', gp().terms[i].name);
  if (n?.trim()) {
    gp().terms[i].name = n.trim();
    gpSave();
  }
}
function gpDeleteTerm(i) {
  if (confirm('Xóa học kỳ và toàn bộ điểm trong kỳ?')) {
    gp().terms.splice(i, 1);
    gpSave();
  }
}
function gpDeleteCourse(i, j) {
  if (confirm('Xóa môn học?')) {
    gp().terms[i].courses.splice(j, 1);
    gpSave();
  }
}
function gpCourse(i, j) {
  let t = gp().terms[i],
    c = t.courses[j] || { name: '', tc: 3, grade: '', improve: '', count: true };
  let n = prompt('Tên môn học', c.name);
  if (!n?.trim()) return;
  let v = prompt('Số tín chỉ (để trống nếu chưa biết)', c.tc ?? '');
  if (v === null) return;
  if (v !== '' && (!Number.isInteger(+v) || +v < 0 || +v > 100)) {
    alert('Số tín chỉ không hợp lệ');
    return;
  }
  let item = {
    ...c,
    name: n.trim(),
    tc: v === '' ? null : +v,
    count: confirm('Môn này có tính vào GPA không? OK = Có; Cancel = Không'),
  };
  if (j === undefined) t.courses.push(item);
  else t.courses[j] = item;
  gpSave();
}
function gpSet(i, j, v, forecast) {
  let c = gp().terms[i].courses[j];
  if (forecast) c.improve = v;
  else {
    c.grade = v;
    delete c.point;
    if (v === 'A+') c.improve = '';
    if (v === 'P') c.count = false;
    else c.count = true;
  }
  gpSave();
}
function gpClearForecast() {
  gp()
    .terms.flatMap((t) => t.courses)
    .forEach((c) => (c.improve = ''));
  gpSave();
}
function gpSuggest() {
  let p = gp(),
    target = +p.target;
  if (!target) return alert('Chọn mục tiêu CPA trước.');
  let all = p.terms.flatMap((t) => t.courses).filter((c) => c.count !== false && c.tc > 0 && c.grade !== 'P');
  all.forEach((c) => (c.improve = ''));
  let candidates = all.filter((c) => gpVal(c) == null || gpVal(c) < 4);
  for (let c of candidates.filter((c) => gpVal(c) == null)) c.improve = 'B';
  let ranked = [...candidates].sort(
    (a, b) => b.tc * (4 - (gpVal(b, true) || 0)) - a.tc * (4 - (gpVal(a, true) || 0)),
  );
  for (let c of ranked) {
    if ((gpStats(p.terms, true).gpa ?? 0) >= target) break;
    c.improve = 'A+';
  }
  let result = gpStats(p.terms, true).gpa;
  gpSave();
  toast(
    result != null && result >= target
      ? 'Đã tạo gợi ý điểm (không phải phương án tối ưu).'
      : 'Chưa đạt mục tiêu với các môn có tín chỉ đã biết.',
  );
}
function gpQuick() {
  let p = profileOf();
  $('#modalBody').innerHTML =
    `<h2>Nhập nhanh chương trình đào tạo</h2><p class="muted small">Thêm các học kỳ và môn học chưa có, không ghi đè điểm hiện tại. Dữ liệu tham khảo như trang Tài liệu học tập.</p><div class="stack" style="margin-top:15px"><label>Khóa<select id="gpYear" onchange="gpQuickMajors()">${['D24', 'D25', 'D26'].map((y) => `<option ${y === p.cohort ? 'selected' : ''}>${y}</option>`).join('')}</select></label><label>Ngành<select id="gpMajor" onchange="gpQuickTracks()"></select></label><label>Chuyên ngành<select id="gpTrack"></select></label><button class="btn" onclick="gpLoadPlan()">Nhập danh sách môn</button><button class="btn secondary" onclick="closeModal()">Hủy</button></div>`;
  gpQuickMajors();
  if (programsFor($('#gpYear').value).some((m) => m.id === p.major)) $('#gpMajor').value = p.major;
  gpQuickTracks();
  if ([...$('#gpTrack').options].some((o) => o.value === p.track)) $('#gpTrack').value = p.track;
  $('#modal').showModal();
}
function gpQuickMajors() {
  $('#gpMajor').innerHTML = programsFor($('#gpYear').value)
    .map((m) => `<option value="${m.id}">${esc(m.name)}</option>`)
    .join('');
  gpQuickTracks();
}
function gpQuickTracks() {
  let m = PROGRAMS.find((m) => m.id === $('#gpMajor').value);
  $('#gpTrack').innerHTML = (m.tracks || [''])
    .map((t) => `<option value="${esc(t)}">${esc(t || 'Không phân chuyên ngành')}</option>`)
    .join('');
}
function gpLoadPlan() {
  let m = $('#gpMajor').value,
    t = $('#gpTrack').value,
    y = $('#gpYear').value,
    plan = curriculumPlan(y, m, t);
  if (!plan) return;
  let p = gp(),
    seen = new Set(p.terms.flatMap((t) => t.courses).map((c) => c.name.toLowerCase()));
  plan.forEach((rows, i) => {
    let term = p.terms.find((t) => t.planIndex === i);
    if (term && m === 'electronics' && y === 'D24') {
      for (const [name, tc, code] of rows) {
        const existing = term.courses.find(c => c.name === name);
        if (!existing) continue;
        if (existing.tc == null || existing.tc === '') existing.tc = tc;
        if (!existing.code && code) existing.code = code;
      }
    }
    let additions = rows
      .filter(([n]) =>
        /^Học phần tự chọn/.test(n)
          ? !p.terms.some((t) => t.planIndex === i && t.courses.some((c) => c.name === n))
          : !seen.has(n.toLowerCase()),
      )
      .map(([name, tc, code]) => ({ name, tc, code: code || courseCode(name) || (m === 'electronics' ? D24_ROWS[name]?.[0] : '') || '', grade: '', improve: '', count: true }));
    if (!additions.length) return;
    if (!term) {
      term = { name: `Học kỳ ${i + 1} · Năm ${Math.floor(i / 2) + 1}`, planIndex: i, courses: [] };
      p.terms.push(term);
    }
    term.courses.push(...additions);
    additions.forEach((c) => seen.add(c.name.toLowerCase()));
  });
  closeModal();
  gpSave();
}
function gpImport() {
  $('#gpFile').click();
}
// XLSX reader: ZIP central directory + XML, no external library or upload.
async function gpZip(file) {
  let b = await file.arrayBuffer(),
    v = new DataView(b),
    end = b.byteLength - 22;
  while (end >= Math.max(0, b.byteLength - 65557) && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0 || v.getUint32(end, true) !== 0x06054b50) throw Error('Không phải tệp XLSX hợp lệ');
  let count = v.getUint16(end + 10, true),
    off = v.getUint32(end + 16, true),
    out = {};
  for (let i = 0; i < count; i++) {
    if (v.getUint32(off, true) !== 0x02014b50) throw Error('ZIP lỗi');
    let method = v.getUint16(off + 10, true),
      size = v.getUint32(off + 20, true),
      nl = v.getUint16(off + 28, true),
      el = v.getUint16(off + 30, true),
      cl = v.getUint16(off + 32, true),
      loc = v.getUint32(off + 42, true),
      name = new TextDecoder().decode(new Uint8Array(b, off + 46, nl));
    off += 46 + nl + el + cl;
    if (!/^xl\/(sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(name)) continue;
    let start = loc + 30 + v.getUint16(loc + 26, true) + v.getUint16(loc + 28, true),
      bytes = new Uint8Array(b, start, size);
    if (method === 8)
      bytes = new Uint8Array(
        await new Response(
          new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')),
        ).arrayBuffer(),
      );
    else if (method !== 0) throw Error('Kiểu nén không hỗ trợ');
    out[name] = new TextDecoder().decode(bytes);
  }
  return out;
}
function gpXMLRows(xml, strings = []) {
  let doc = new DOMParser().parseFromString(xml, 'application/xml');
  return [...doc.getElementsByTagName('row')].map((r) => {
    let a = [];
    for (let c of r.getElementsByTagName('c')) {
      let col = c.getAttribute('r').match(/^[A-Z]+/)[0],
        i = 0;
      for (let ch of col) i = i * 26 + ch.charCodeAt(0) - 64;
      let v = c.getElementsByTagName('v')[0]?.textContent ?? '',
        type = c.getAttribute('t');
      a[i - 1] =
        type === 's'
          ? strings[+v]
          : type === 'inlineStr'
            ? [...c.getElementsByTagName('t')].map((t) => t.textContent).join('')
            : v;
    }
    return a;
  });
}
function gpParseRows(rows) {
  let terms = [],
    term,
    header;
  for (let r of rows) {
    if (r.includes('Tên môn học') && r.includes('Điểm TK (4)')) {
      header = r;
      continue;
    }
    if (!header) continue;
    let name = String(r[0] || '').trim(),
      match = name.match(/^Học kỳ\s*(\d+)\s*-\s*Năm học\s*(\d{4})/i);
    if (match) {
      term = { name, sort: +match[2] * 10 + +match[1], courses: [] };
      terms.push(term);
      continue;
    }
    if (!term || !/^\d+$/.test(name)) continue;
    let get = (k) => r[header.indexOf(k)],
      n = get('Tên môn học'),
      tc = get('Số tín chỉ'),
      g = String(get('Điểm TK (C)') || '')
        .trim()
        .toUpperCase(),
      raw = get('Điểm TK (4)');
    if (!n || tc == null || tc === '' || !Number.isFinite(+tc) || +tc <= 0) continue;
    // Exclude non-GPA courses, even when Excel contains a numeric point.
    if (
      ['P', 'M', 'Đ', 'PASS', 'NP', 'N', 'K', 'EX', 'W', 'I', 'X', 'R'].includes(g) ||
      /^(giáo dục (thể chất|quốc phòng)|kỹ năng (thuyết trình|làm việc nhóm|tạo lập văn bản))/i.test(
        String(n).trim(),
      )
    )
      continue;
    if (g && !Object.prototype.hasOwnProperty.call(GP_SCALE, g)) continue;
    let point = raw !== '' && raw != null && Number.isFinite(+raw) && +raw >= 0 && +raw <= 4 ? +raw : null;
    term.courses.push({
      name: String(n),
      code: String(get('Mã MH') || ''),
      tc: +tc,
      grade: g,
      point,
      improve: '',
      count: g !== 'P' && g !== 'M' && g !== 'Đ',
    });
  }
  return terms.filter((t) => t.courses.length).sort((a, b) => a.sort - b.sort);
}
let gpPending = [];
async function gpRead(file) {
  if (!file) return;
  try {
    let z = await gpZip(file),
      strings = z['xl/sharedStrings.xml']
        ? [
            ...new DOMParser()
              .parseFromString(z['xl/sharedStrings.xml'], 'application/xml')
              .getElementsByTagName('si'),
          ].map((s) => [...s.getElementsByTagName('t')].map((t) => t.textContent).join(''))
        : [];
    gpPending = Object.entries(z)
      .filter(([k]) => k.includes('worksheets/'))
      .flatMap(([k, x]) => gpParseRows(gpXMLRows(x, strings)));
    if (!gpPending.length) throw Error('Không tìm thấy bảng điểm theo mẫu PTIT');
    $('#modalBody').innerHTML =
      `<h2>Xem trước bảng điểm</h2><p>${gpPending.length} học kỳ · ${gpPending.flatMap((t) => t.courses).length} dòng môn học</p><p class="notice">Import sẽ thay danh sách học kỳ của hồ sơ hiện tại. Chỉ nhập học phần tính GPA; bỏ qua môn đạt/miễn và môn không tính GPA. Môn tính GPA chưa có điểm vẫn được giữ để nhập sau. Điểm hệ 4 lấy trực tiếp từ Excel.</p><div style="max-height:45vh;overflow:auto">${gpPending.map((t) => `<h3>${esc(t.name)}</h3>${t.courses.map((c) => `<div class="between small" style="padding:5px 0"><span>${esc(c.name)} (${c.tc} TC)</span><b>${esc(c.grade || '—')} / ${c.point ?? '—'}</b></div>`).join('')}`).join('')}</div><div class="actions"><button class="btn" onclick="gpConfirmImport()">Import điểm</button><button class="btn secondary" onclick="closeModal()">Hủy</button></div>`;
    $('#modal').showModal();
  } catch (e) {
    alert('Không đọc được Excel: ' + e.message);
  } finally {
    if ($('#gpFile')) $('#gpFile').value = '';
  }
}
function gpConfirmImport() {
  if (gp().terms.length && !confirm('Thay toàn bộ học kỳ trong hồ sơ hiện tại?')) return;
  gp().terms = gpPending;
  gpPending = [];
  closeModal();
  gpSave();
}

