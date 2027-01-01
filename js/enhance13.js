// ===== enhance13.js: Stats & Streak, Shareable Quiz Links, Leaderboard, GPA Sync & Backup =====
const ec13 = (() => {
  const escH = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Seeded PRNG (mulberry32) so shared exam links produce the exact same question order on every device
  function seededShuffle(arr, seed) {
    let a = [...arr], t = seed >>> 0;
    const rand = () => {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Compute study streak (consecutive days with >= 1 submitted quiz or passed code run)
  function computeStreak() {
    const days = new Set();
    for (const h of db.history || []) {
      if (h.date) days.add(new Date(h.date).toLocaleDateString('sv-SE'));
    }
    for (const r of db.runs || []) {
      if (r.date && r.passed) days.add(new Date(r.date).toLocaleDateString('sv-SE'));
    }
    let streak = 0;
    const d = new Date();
    const today = d.toLocaleDateString('sv-SE');
    if (!days.has(today)) d.setDate(d.getDate() - 1);
    while (days.has(d.toLocaleDateString('sv-SE'))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return { streak, totalDays: days.size };
  }

  // Compute per-subject accuracy from submitted history
  function computeSubjectStats() {
    const map = new Map();
    for (const h of db.history || []) {
      for (const it of h.items || []) {
        const sub = it?.q?.subject || 'mixed';
        if (it?.q?.answer === null) continue;
        const cur = map.get(sub) || { sub, correct: 0, total: 0 };
        cur.total++;
        if (it.correct) cur.correct++;
        map.set(sub, cur);
      }
    }
    return [...map.values()]
      .map(s => ({ ...s, pct: s.total ? Math.round((s.correct / s.total) * 100) : 0 }))
      .sort((a, b) => a.pct - b.pct || b.total - a.total);
  }

  function renderHistoryStats() {
    const main = document.getElementById('main');
    if (!main || document.getElementById('ec13Stats')) return;
    const hs = db.history || [];
    const totalQ = hs.reduce((s, h) => s + (h.total || 0), 0);
    const totalC = hs.reduce((s, h) => s + (h.correct || 0), 0);
    const avg = totalQ ? ((totalC / totalQ) * 10).toFixed(1) : '—';
    const { streak, totalDays } = computeStreak();
    const subs = computeSubjectStats();
    const box = document.createElement('section');
    box.id = 'ec13Stats';
    box.className = 'ec13-stats';
    box.innerHTML =
      `<div class="ec13-kpis">
        <div class="ec13-kpi"><span>Chuỗi ngày học</span><b>🔥 ${streak} ngày</b></div>
        <div class="ec13-kpi"><span>Số ngày hoạt động</span><b>${totalDays}</b></div>
        <div class="ec13-kpi"><span>Câu đã làm</span><b>${totalC}/${totalQ}</b></div>
        <div class="ec13-kpi"><span>Điểm trung bình</span><b>${avg}</b></div>
      </div>` +
      `<div class="card stack"><div class="between"><h3>Tỉ lệ đúng theo môn</h3><a class="btn secondary compact" href="#rank">🏆 Bảng xếp hạng CLB</a></div>` +
      (subs.length
        ? `<div class="ec13-bars">${subs.map(s => {
            const name = subject(s.sub)?.name || s.sub;
            const cls = s.pct < 50 ? 'low' : s.pct < 75 ? 'mid' : 'high';
            return `<div class="ec13-bar"><div class="ec13-bar-head"><span><b>${escH(name)}</b> <span class="muted">(${s.correct}/${s.total})</span></span><b>${s.pct}%</b></div><div class="ec13-track"><div class="ec13-fill ${cls}" style="width:${s.pct}%"></div></div></div>`;
          }).join('')}</div>`
        : `<p class="muted small">Hoàn thành 1 bài trắc nghiệm để xem môn mạnh / môn yếu cần ôn thêm.</p>`) +
      `</div>`;
    const head = main.querySelector('.pagehead');
    if (head) head.insertAdjacentElement('afterend', box);
    else main.prepend(box);
  }

  // Shareable exam link button on #exam
  function injectShareButton() {
    const form = document.getElementById('examForm');
    if (!form || document.getElementById('ec13ShareBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ec13ShareBtn';
    btn.className = 'btn secondary';
    btn.textContent = 'Tạo link chia sẻ đề thi';
    const out = document.createElement('div');
    out.id = 'ec13ShareOut';
    out.hidden = true;
    out.className = 'ec13-share-box';
    btn.onclick = () => {
      const sub = document.getElementById('examSubject')?.value || 'all';
      const n = Math.max(1, Math.min(200, Number(document.getElementById('examCount')?.value) || 10));
      const mins = Math.max(1, Math.min(180, Number(document.getElementById('examMinutes')?.value) || 15));
      const seed = Math.floor(Math.random() * 999999) + 1;
      const url = `${location.origin}${location.pathname}#share/${encodeURIComponent(sub)}/${n}/${mins}/${seed}`;
      out.hidden = false;
      out.innerHTML = `Link đề thi (cùng bộ câu hỏi cho mọi người mở link):<br><a href="${escH(url)}">${escH(url)}</a>`;
      navigator.clipboard?.writeText(url).then(() => toast('Đã sao chép link chia sẻ đề thi!')).catch(() => toast('Đã tạo link chia sẻ bên dưới.'));
    };
    form.append(btn, out);
  }

  // Open shared exam link: #share/<subject|all>/<count>/<mins>/<seed>
  async function handleShareRoute() {
    const m = location.hash.match(/^#share\/([^/]+)\/(\d+)\/(\d+)\/(\d+)$/);
    if (!m) return false;
    const [, rawSub, rawN, rawMins, rawSeed] = m;
    const sub = decodeURIComponent(rawSub);
    const n = Math.max(1, Math.min(200, Number(rawN) || 10));
    const mins = Math.max(1, Math.min(180, Number(rawMins) || 15));
    const seed = Number(rawSeed) || 1;
    const main = document.getElementById('main');
    if (main) main.innerHTML = '<div class="loading" role="status">Đang chuẩn bị đề thi chia sẻ…</div>';
    try {
      await ecPerf.loadSubjects(sub === 'all' ? [] : [sub]);
      const pool = mcq(sub === 'all' ? '' : sub).filter(q => q.answer !== null);
      if (!pool.length) {
        if (main) main.innerHTML = empty('Không tìm thấy câu hỏi', 'Môn học này hiện chưa có câu trắc nghiệm.', routeLink('Tạo đề khác', 'exam'));
        return true;
      }
      const chosen = seededShuffle(pool, seed).slice(0, Math.min(n, pool.length));
      const title = `${sub === 'all' ? 'Tổng hợp' : (subject(sub)?.name || sub)} · Đề chia sẻ #${seed}`;
      if (main) {
        main.innerHTML = pagehead('Đề thi được chia sẻ', escH(title)) +
          `<div class="card stack"><p><b>Số câu:</b> ${chosen.length} câu · <b>Thời gian:</b> ${mins} phút · <b>Mã đề:</b> #${seed}</p>` +
          `<p class="muted small">Mọi sinh viên mở đường link này đều nhận cùng một bộ câu hỏi để luyện tập hoặc thi đua cùng nhóm.</p>` +
          `<div class="actions"><button class="btn" id="ec13StartShared">Bắt đầu làm bài</button><a class="btn secondary" href="#exam">Về tạo đề</a></div></div>`;
        document.getElementById('ec13StartShared').onclick = () => start(chosen, 'exam', title, mins, false);
      }
    } catch {
      if (main) main.innerHTML = '<div class="card stack">Chưa tải được đề thi. Hãy kiểm tra mạng và thử lại.</div>';
    }
    return true;
  }

  // Leaderboard page: #rank (requires EC-PTIT-V13.sql RPC get_leaderboard)
  let rankDays = 7;
  async function handleRankRoute() {
    if (location.hash !== '#rank') return false;
    const main = document.getElementById('main');
    if (!main) return true;
    document.title = 'Bảng xếp hạng CLB · Ôn thi EC';
    main.innerHTML = pagehead('Bảng xếp hạng CLB', 'Thi đua ôn tập cùng thành viên CLB Điện tử PTIT.') +
      `<div class="ec13-tabs" style="margin-bottom:14px">
        <button class="btn ${rankDays === 7 ? '' : 'secondary'} compact" data-rank-days="7">7 ngày qua</button>
        <button class="btn ${rankDays === 30 ? '' : 'secondary'} compact" data-rank-days="30">30 ngày qua</button>
        <button class="btn ${rankDays === 3650 ? '' : 'secondary'} compact" data-rank-days="3650">Toàn thời gian</button>
      </div><div class="card" id="ec13RankBody"><div class="loading">Đang tải bảng xếp hạng…</div></div>`;
    main.querySelectorAll('[data-rank-days]').forEach(b => {
      b.onclick = () => { rankDays = Number(b.dataset.rankDays); handleRankRoute(); };
    });
    const body = document.getElementById('ec13RankBody');
    try {
      if (!ecClient) throw new Error('no-client');
      const { data, error } = await ecClient.rpc('get_leaderboard', { p_days: rankDays });
      if (error) throw error;
      if (!data?.length) {
        body.innerHTML = '<p class="muted">Chưa có bài nộp nào trong khoảng thời gian này. Hãy là người đầu tiên lên bảng!</p>';
        return true;
      }
      body.innerHTML = data.map((u, i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + (i + 1);
        const av = u.avatar_url && /^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(u.avatar_url)
          ? `<img class="ec13-avatar" src="${escH(u.avatar_url)}" alt="">`
          : `<span class="ec13-avatar">${escH((u.display_name || 'S')[0].toUpperCase())}</span>`;
        return `<div class="ec13-rank-row"><span class="ec13-medal">${medal}</span>${av}<div class="ec13-rank-info"><b>${escH(u.display_name || 'Sinh viên')}</b><span class="small muted">${u.attempts} bài · ${u.total_correct}/${u.total_questions} câu đúng</span></div><div class="ec13-rank-score"><b>${Number(u.avg_score || 0).toFixed(1)}/10</b><div class="small muted">Điểm TB</div></div></div>`;
      }).join('');
    } catch {
      body.innerHTML = '<p class="muted">Bảng xếp hạng chưa được kích hoạt trên Supabase. Quản trị viên cần chạy file <code>EC-PTIT-V13.sql</code> trong Supabase SQL Editor một lần.</p>';
    }
    return true;
  }

  // GPA JSON Export / Import + optional Supabase cloud sync (table: grade_profiles)
  let gpaSyncTimer;
  async function pushGPA() {
    if (!authUser() || !ecClient || typeof gpStore === 'undefined') return;
    try {
      await ecClient.from('grade_profiles').upsert(
        { user_id: authUser().id, payload: gpStore, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      );
    } catch {}
  }
  async function pullGPA() {
    if (!authUser() || !ecClient) return;
    try {
      const { data, error } = await ecClient.from('grade_profiles').select('payload').eq('user_id', authUser().id).maybeSingle();
      if (error || !data?.payload?.profiles?.length) return;
      gpStore = data.payload;
      EC_BOOT.grades = gpStore;
      localStorage.setItem(authStorageKey('ptit-grade-profiles-v1'), JSON.stringify(gpStore));
      if (location.hash === '#grade-profile' && typeof render === 'function') render();
    } catch {}
  }
  function injectGPATools() {
    const page = document.querySelector('#main .pagehead .actions');
    if (!page || document.getElementById('ec13GpaExport')) return;
    const exp = document.createElement('button');
    exp.id = 'ec13GpaExport';
    exp.type = 'button';
    exp.className = 'btn secondary compact';
    exp.textContent = 'Xuất JSON';
    exp.onclick = () => {
      const blob = new Blob([JSON.stringify(gpStore, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ec-ptit-gpa-backup.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    const imp = document.createElement('button');
    imp.type = 'button';
    imp.className = 'btn secondary compact';
    imp.textContent = 'Nhập JSON';
    const file = document.createElement('input');
    file.type = 'file';
    file.accept = '.json,application/json';
    file.hidden = true;
    imp.onclick = () => file.click();
    file.onchange = async () => {
      const f = file.files?.[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        if (!Array.isArray(parsed?.profiles) || !parsed.profiles.length) throw Error('invalid');
        gpStore = parsed;
        gpSave();
        pushGPA();
        toast('Đã nhập hồ sơ điểm JSON!');
      } catch {
        toast('File JSON không hợp lệ.');
      }
      file.value = '';
    };
    page.append(exp, imp, file);
  }

  // Wrap gpSave once available to sync GPA changes to Supabase (debounced)
  function hookGPASave() {
    if (typeof window.gpSave !== 'function' || window.gpSave._ec13) return;
    const orig = window.gpSave;
    const wrapped = function (...args) {
      orig.apply(this, args);
      clearTimeout(gpaSyncTimer);
      gpaSyncTimer = setTimeout(pushGPA, 900);
    };
    wrapped._ec13 = true;
    window.gpSave = wrapped;
  }

  // Add Bảng xếp hạng link to footer once
  function injectRankLink() {
    const col = document.querySelector('.footer-grid section:nth-child(2)');
    if (!col || col.querySelector('a[href="#rank"]')) return;
    const a = document.createElement('a');
    a.href = '#rank';
    a.textContent = 'Bảng xếp hạng CLB';
    col.append(a);
  }

  function onRoute() {
    hookGPASave();
    injectRankLink();
    const h = location.hash.split('/')[0];
    if (h === '#share') { handleShareRoute(); return; }
    if (h === '#rank') { handleRankRoute(); return; }
    if (h === '#history') setTimeout(renderHistoryStats, 0);
    if (h === '#exam') setTimeout(injectShareButton, 0);
    if (h === '#grade-profile') setTimeout(injectGPATools, 0);
  }

  window.addEventListener('hashchange', onRoute);
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => { onRoute(); if (authUser()) pullGPA(); }, 300);
  });
  // Run shortly after dynamic app9.js finishes initial render
  setTimeout(() => { onRoute(); if (authUser()) pullGPA(); }, 1200);

  return { computeStreak, computeSubjectStats, onRoute, pushGPA, pullGPA };
})();
