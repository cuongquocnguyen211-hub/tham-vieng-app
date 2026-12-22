/* Thăm Viếng Người Bệnh – ứng dụng PWA chạy offline */
(function () {
  'use strict';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const view = $('#view');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const fmtDate = iso => { if (!iso) return ''; const d = new Date(iso.length <= 10 ? iso + 'T00:00:00' : iso); return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }); };
  const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const STATUS = { 'cho-duyet': ['Chờ duyệt', 'pending'], 'da-duyet': ['Đã duyệt', 'approved'], 'can-sua': ['Cần sửa', 'fix'] };
  const NO_BASIS = 'CHƯA ĐỦ CƠ SỞ TỪ TÀI LIỆU NỀN ĐỂ ĐƯA RA KẾT LUẬN.';

  let BASE = null, C = null; // base content, merged content
  let adminSession = false;
  let personName = '';

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  // ---------- Content merge (base + admin overrides + reviews) ----------
  function buildContent() {
    const c = JSON.parse(JSON.stringify(BASE));
    const ov = Store.all('overrides');
    ov.forEach(o => {
      if (o.type === 'sit') {
        const i = c.situations.findIndex(s => s.id === o.target);
        if (i >= 0) c.situations[i] = Object.assign(c.situations[i], o.data, { edited: true });
        else c.situations.push(Object.assign({ status: 'cho-duyet', sources: [], passages: [], prayerTopics: [] }, o.data, { id: o.target, custom: true, edited: true }));
      } else if (o.type === 'pas') {
        if (c.passages[o.target]) c.passages[o.target] = Object.assign(c.passages[o.target], o.data, { edited: true });
        else c.passages[o.target] = Object.assign({ id: o.target, sources: [], segs: [] }, o.data, { custom: true, edited: true });
      }
    });
    Store.all('reviews').forEach(r => {
      const [type, id] = r.target.split(':');
      if (type === 'sit') { const s = c.situations.find(x => String(x.id) === id); if (s) { s.status = r.status; s.review = r; } }
      if (type === 'pas' && c.passages[id]) { c.passages[id].status = r.status; c.passages[id].review = r; }
    });
    c.situations.sort((a, b) => (a.group + String(a.id).padStart(4, '0')).localeCompare(b.group + String(b.id).padStart(4, '0')));
    C = c;
  }
  const sit = id => C.situations.find(s => String(s.id) === String(id));
  const groupName = g => (C.groups.find(x => x.id === g) || {}).name || g;
  const badge = st => { const s = STATUS[st] || STATUS['cho-duyet']; return `<span class="badge ${s[1]}">${s[0]}</span>`; };
  const passageText = p => (p.segs || []).map(sg => sg.verses.map(v => v.t).join(' ')).join(' … ');

  // ---------- Router ----------
  const routes = [];
  function route(pattern, fn) { routes.push([pattern, fn]); }
  function go(hash) { location.hash = hash; }
  function setTitle(t, back) { $('#pageTitle').textContent = t; $('#backBtn').hidden = !back; document.title = t + ' – Thăm Viếng'; }
  function render() {
    stopSpeak();
    const h = decodeURIComponent(location.hash.slice(1) || '/');
    const [path, qs] = h.split('?');
    const q = new URLSearchParams(qs || '');
    for (const [pat, fn] of routes) {
      const m = path.match(pat);
      if (m) { fn(m, q); view.focus({ preventScroll: true }); if (!q.get('s')) window.scrollTo(0, 0); return; }
    }
    go('/');
  }
  $('#backBtn').onclick = () => history.length > 1 ? history.back() : go('/');
  $('#homeBtn').onclick = () => go('/');

  // ---------- Home ----------
  route(/^\/$/, () => {
    setTitle('Thăm Viếng Người Bệnh', false);
    const s = Store.settings();
    const due = Store.all('visits').filter(v => v.nextDate && v.nextDate <= addDays(today(), 7)).length;
    view.innerHTML = `
      <p class="muted" style="margin-top:.2rem">Chọn hoàn cảnh của người bệnh để nhận hướng dẫn thăm viếng: Kinh Thánh, ý nghĩa bản văn, lời khích lệ và lời cầu nguyện.</p>
      <div class="grid">
        <a class="tile main" href="#/tim"><b>THĂM VIẾNG NGƯỜI BỆNH</b><span>Bắt đầu một lần thăm viếng</span></a>
        <a class="tile" href="#/tim?focus=1"><b>TÌM THEO HOÀN CẢNH</b><span>56 hoàn cảnh, tìm bằng từ khóa</span></a>
        <a class="tile" href="#/kinh-thanh"><b>KINH THÁNH AN ỦI</b><span>${Object.keys(C.passages).length} phân đoạn có giải nghĩa theo văn mạch</span></a>
        <a class="tile" href="#/cau-nguyen"><b>CẦU NGUYỆN CHO NGƯỜI BỆNH</b><span>Lời cầu nguyện riêng cho từng hoàn cảnh</span></a>
        <a class="tile" href="#/tim?g=C"><b>THĂM VIẾNG CUỐI ĐỜI</b><span>Bệnh nặng, Hospice, những ngày cuối</span></a>
        <a class="tile" href="#/tim?g=D"><b>GIA ĐÌNH VÀ NGƯỜI CHĂM SÓC</b><span>Cha mẹ, vợ chồng, con cái, người chăm sóc</span></a>
        <a class="tile" href="#/lich-su"><b>LỊCH SỬ THĂM VIẾNG</b><span>${Store.all('visits').length} lần thăm đã ghi${due ? ` · <strong>${due} lịch sắp đến</strong>` : ''}</span></a>
      </div>
      <div class="row noprint" style="margin-top:1rem">
        <a class="btn" href="#/nguoi">Người được thăm</a>
        <a class="btn" href="#/nhac-lich">Nhắc lịch${due ? ' (' + due + ')' : ''}</a>
        <a class="btn" href="#/yeu-thich">Yêu thích</a>
        <a class="btn" href="#/cai-dat">Cài đặt và sao lưu</a>
        <a class="btn" href="#/quan-tri">Quản trị nội dung</a>
        <a class="btn" href="#/gioi-thieu">Nguyên tắc và nguồn</a>
      </div>
      ${!s.visitor ? `<p class="notice" style="margin-top:1rem">Hãy vào <a href="#/cai-dat">Cài đặt</a> để nhập tên người thăm viếng, giúp ghi nhận ai đã thăm khi Ban Thăm Viếng dùng chung dữ liệu.</p>` : ''}
      <p class="small" style="margin-top:1.2rem">${esc(C.meta.reviewNote)}</p>`;
  });

  // ---------- Situation search ----------
  route(/^\/tim$/, (m, q) => {
    const g = q.get('g') || '';
    setTitle(g ? groupName(g) : 'Tìm theo hoàn cảnh', true);
    view.innerHTML = `
      <input class="search" id="q" type="search" placeholder="Gõ từ khóa: mổ, ung thư, sợ chết, chăm sóc…" aria-label="Tìm hoàn cảnh" value="${esc(q.get('q') || '')}">
      <div class="chips" id="chips">
        <button class="chip ${!g ? 'on' : ''}" data-g="">Tất cả</button>
        ${C.groups.map(x => `<button class="chip ${g === x.id ? 'on' : ''}" data-g="${x.id}">${x.id}. ${esc(x.name)}</button>`).join('')}
      </div>
      <ul class="list" id="res"></ul>`;
    let grp = g;
    const draw = () => {
      const t = fold($('#q').value.trim());
      const words = t.split(/\s+/).filter(Boolean);
      let list = C.situations.filter(s => !grp || s.group === grp);
      if (words.length) {
        const hay = s => fold([s.id, s.title, s.keywords, s.desc, s.need].join(' '));
        const phrase = list.filter(s => hay(s).includes(t));
        list = phrase.length ? phrase : list.filter(s => { const h = hay(s); return words.every(w => new RegExp('(^|[^a-z0-9])' + w.replace(/[^a-z0-9]/g, '')).test(h)); });
      }
      let last = '';
      $('#res').innerHTML = list.map(s => {
        const head = s.group !== last ? `<li><div class="grp" style="padding:.9rem 0 .2rem">${s.group}. ${esc(groupName(s.group))}</div></li>` : '';
        last = s.group;
        return head + `<li><a href="#/hc/${s.id}"><span class="num">${esc(s.id)}</span><span><strong>${esc(s.title)}</strong><br><span class="small">${esc(s.desc)}</span></span></a></li>`;
      }).join('') || `<li class="empty">Không tìm thấy hoàn cảnh phù hợp. Thử từ khóa khác.</li>`;
    };
    $('#q').oninput = draw;
    $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; grp = b.dataset.g; $$('.chip').forEach(c => c.classList.toggle('on', c === b)); setTitle(grp ? groupName(grp) : 'Tìm theo hoàn cảnh', true); draw(); };
    draw();
    if (q.get('focus')) $('#q').focus();
  });

  // ---------- Guide screen ----------
  function passageBlock(pp, why, idx) {
    const p = C.passages[pp];
    if (!p) return `<div class="card"><b>Phân đoạn “${esc(pp)}” không có trong thư viện.</b></div>`;
    const verses = (p.segs || []).map(sg => `<p>${sg.verses.map(v => `<sup>${sg.ch}:${v.v}</sup>${esc(v.t)}`).join(' ')}</p>`).join('');
    return `<div class="card">
      <div class="ref">${idx}. ${esc(p.ref)} <span class="small">· ${esc(p.genre || '')}</span></div>
      <div class="scripture" data-speak>${verses || esc(p.text || '')}</div>
      <p class="why" style="margin-top:.7rem"><b>Vì sao phù hợp với hoàn cảnh này:</b> ${esc(why)}</p>
    </div>`;
  }
  function meaningBlock(pid) {
    const p = C.passages[pid]; if (!p) return '';
    const f = (k, label) => `<dt>${label}</dt><dd>${esc(p[k] || NO_BASIS)}</dd>`;
    return `<details>
      <summary>${esc(p.ref)}</summary>
      <div><dl class="facts">
        ${f('context', 'Bối cảnh lịch sử và văn học')}
        ${f('audience', 'Đối tượng trước giả đang nói đến')}
        ${f('meaning', 'Ý nghĩa chính của phân đoạn')}
        ${f('purpose', 'Mục đích của phân đoạn trong toàn sách')}
        ${f('truth', 'Chân lý thần học')}
        ${f('apply', 'Áp dụng hợp lệ cho người bệnh')}
      </dl>
      <p class="limits" style="margin-top:.7rem"><b>Giới hạn áp dụng, điều phân đoạn KHÔNG hứa hoặc KHÔNG khẳng định:</b> ${esc(p.limits || NO_BASIS)}</p>
      <p class="small"><b>Mức cơ sở:</b> ${esc(p.basis || '')}</p>
      <p class="small"><b>Nguồn:</b> ${(p.sources || []).map(s => esc((C.sources[s.src] || {}).short || s.src) + (s.loc ? ' (' + esc(s.loc) + ')' : '')).join('; ')}</p>
      </div></details>`;
  }
  const fill = t => personName ? String(t).replace(/\[tên\]/g, personName) : String(t);

  route(/^\/hc\/([\w-]+)$/, (m, q) => {
    const s = sit(m[1]); if (!s) return go('/tim');
    setTitle(s.title, true);
    const fav = Store.isFav('s:' + s.id);
    const secs = [['hc', 'Hoàn cảnh'], ['kt', 'Kinh Thánh'], ['yn', 'Ý nghĩa bản văn'], ['kl', 'Lời khích lệ'], ['hd', 'Hướng dẫn cầu nguyện'], ['cn', 'Mẫu cầu nguyện'], ['kt2', 'Kết thúc thăm viếng']];
    view.innerHTML = `
      <div class="toolbar noprint" role="toolbar" aria-label="Công cụ">
        <button class="btn" id="fsDown" aria-label="Giảm cỡ chữ">A−</button>
        <button class="btn" id="fsUp" aria-label="Tăng cỡ chữ">A+</button>
        <button class="btn" id="speakBtn">🔊 Đọc</button>
        <button class="btn" id="copyPrayer">📋 Chép lời cầu nguyện</button>
        <button class="btn ${fav ? 'on' : ''}" id="favBtn">${fav ? '★ Đã lưu' : '☆ Yêu thích'}</button>
        <button class="btn" id="printBtn">🖨 In / PDF</button>
        <button class="btn" id="shareBtn">↗ Chia sẻ</button>
        <a class="btn ok" href="#/tham/moi?hc=${s.id}">✓ Đánh dấu đã thăm</a>
      </div>
      <div class="toc noprint">${secs.map((x, i) => `<a href="#/hc/${s.id}?s=${x[0]}">${i + 1}. ${x[1]}</a>`).join('')}</div>
      <div class="row small" style="justify-content:space-between"><span class="grp">${s.group}. ${esc(groupName(s.group))} · Hoàn cảnh ${esc(s.id)}</span>${badge(s.status)}</div>
      <div class="nameline noprint" style="margin:.5rem 0"><label for="pn" style="margin:0">Tên người bệnh (tùy chọn, không lưu):</label><input id="pn" type="text" placeholder="vd: chị Lan" value="${esc(personName)}"></div>

      <section class="sec" id="sec-hc"><h2><span class="n">1</span>Hoàn cảnh</h2>
        <div class="card"><dl class="facts">
          <dt>Tên hoàn cảnh</dt><dd><strong>${esc(s.title)}</strong></dd>
          <dt>Mô tả ngắn</dt><dd>${esc(s.desc)}</dd>
          <dt>Nhu cầu thuộc linh chính</dt><dd>${esc(s.need)}</dd>
          <dt>Mục tiêu của lần thăm viếng</dt><dd>${esc(s.goal)}</dd>
        </dl>${s.caution ? `<p class="caution" style="margin-top:.8rem"><b>Lưu ý cho người thăm viếng:</b> ${esc(s.caution)}</p>` : ''}</div>
      </section>

      <section class="sec" id="sec-kt"><h2><span class="n">2</span>Kinh Thánh</h2>
        ${s.passages.map((x, i) => passageBlock(x.pid, x.why, i + 1)).join('')}
        <p class="small">Bản văn: ${esc(C.meta.bible)}.</p>
      </section>

      <section class="sec" id="sec-yn"><h2><span class="n">3</span>Ý nghĩa bản văn</h2>
        <p class="small">Mở từng phân đoạn để xem bối cảnh, ý nghĩa, chân lý thần học, áp dụng và giới hạn áp dụng.</p>
        ${s.passages.map(x => meaningBlock(x.pid)).join('')}
      </section>

      <section class="sec" id="sec-kl"><h2><span class="n">4</span>Lời khích lệ</h2>
        <div class="card speak" data-speak id="encText">${esc(fill(s.encouragement))}</div>
      </section>

      <section class="sec" id="sec-hd"><h2><span class="n">5</span>Hướng dẫn cầu nguyện</h2>
        <div class="card"><ol>${s.prayerTopics.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
      </section>

      <section class="sec" id="sec-cn"><h2><span class="n">6</span>Mẫu cầu nguyện</h2>
        <div class="card prayer" data-speak id="prayerText">${esc(fill(s.prayer))}</div>
        <p class="small">Có thể đọc nguyên văn hoặc dùng làm khung để cầu nguyện bằng lời của mình. Chỗ [tên] sẽ đổi thành tên người bệnh nếu anh/chị nhập ở trên.</p>
      </section>

      <section class="sec" id="sec-kt2"><h2><span class="n">7</span>Kết thúc thăm viếng</h2>
        <div class="card">
          <h3>Câu Kinh Thánh để ghi nhớ</h3>
          <div class="memory" data-speak>“${esc(s.memoryVerse.text)}”<br><span class="small">${esc(s.memoryVerse.ref)}</span></div>
          <h3>Lời chúc bình an</h3><p data-speak>${esc(s.blessing)}</p>
          <h3>Gợi ý cầu nguyện tiếp tục tại nhà</h3><p>${esc(s.homePrayer)}</p>
          <h3>Đề nghị Hội Thánh tiếp tục đồng hành</h3><p>${esc(s.followUp)}</p>
        </div>
      </section>

      <section class="sec" id="sec-src"><h2>Nguồn tham khảo để kiểm tra</h2>
        <div class="card"><ul class="srcs">${(s.sources || []).map(x => { const src = C.sources[x.src] || {}; return `<li><b>${esc(src.short || x.src)}</b>${x.loc ? ' – ' + esc(x.loc) : ''}${src.inProject === false ? ' <span class="badge pending">ngoài Project</span>' : ''}</li>`; }).join('')}</ul>
        <p class="small">Trạng thái: ${badge(s.status)} ${s.review ? '· ' + esc(s.review.reviewer || '') + ' ' + fmtDate(s.review.date) + (s.review.note ? ' – ' + esc(s.review.note) : '') : ''}</p></div>
      </section>`;

    $('#pn').oninput = e => { personName = e.target.value.trim(); $('#encText').textContent = fill(s.encouragement); $('#prayerText').textContent = fill(s.prayer); };
    $('#fsUp').onclick = () => setFont(+0.1); $('#fsDown').onclick = () => setFont(-0.1);
    $('#speakBtn').onclick = () => toggleSpeak($$('[data-speak]').map(e => e.innerText).join('. '), $('#speakBtn'));
    $('#copyPrayer').onclick = () => copyText(fill(s.prayer), 'Đã chép lời cầu nguyện.');
    $('#favBtn').onclick = () => { const on = Store.toggleFav('s:' + s.id, s.title); $('#favBtn').textContent = on ? '★ Đã lưu' : '☆ Yêu thích'; $('#favBtn').classList.toggle('on', on); toast(on ? 'Đã lưu vào Yêu thích.' : 'Đã bỏ khỏi Yêu thích.'); };
    $('#printBtn').onclick = () => { $$('details').forEach(d => d.open = true); window.print(); };
    $('#shareBtn').onclick = () => shareGuide(s);
    const sec = q.get('s'); if (sec) { const el = $('#sec-' + sec); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 30); }
  });

  function shareGuide(s) {
    const lines = [s.title.toUpperCase(), '', 'KINH THÁNH: ' + s.passages.map(x => (C.passages[x.pid] || {}).ref).join('; '), '', 'LỜI KHÍCH LỆ:', fill(s.encouragement), '', 'LỜI CẦU NGUYỆN:', fill(s.prayer), '', 'GHI NHỚ: “' + s.memoryVerse.text + '” (' + s.memoryVerse.ref + ')'];
    const text = lines.join('\n');
    if (navigator.share) navigator.share({ title: s.title, text }).catch(() => {});
    else copyText(text, 'Thiết bị không hỗ trợ chia sẻ trực tiếp. Đã chép nội dung để dán vào tin nhắn.');
  }
  function copyText(t, msg) {
    const done = () => toast(msg);
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, () => fallbackCopy(t, done));
    else fallbackCopy(t, done);
  }
  function fallbackCopy(t, done) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Không chép được.'); } ta.remove(); }

  // ---------- Font + speech ----------
  function applyFont() { document.documentElement.style.setProperty('--fs', (18 * Store.settings().fontScale).toFixed(1) + 'px'); }
  function setFont(d) { const s = Store.settings(); const f = Math.min(1.8, Math.max(0.8, Math.round((s.fontScale + d) * 10) / 10)); Store.saveSettings({ fontScale: f }); applyFont(); toast('Cỡ chữ: ' + Math.round(f * 100) + '%'); }
  let speaking = null;
  function stopSpeak() { if (window.speechSynthesis) speechSynthesis.cancel(); if (speaking) { speaking.textContent = '🔊 Đọc'; speaking = null; } }
  function toggleSpeak(text, btn) {
    if (!('speechSynthesis' in window)) return toast('Thiết bị không hỗ trợ đọc nội dung.');
    if (speaking) return stopSpeak();
    const voices = speechSynthesis.getVoices();
    const vi = voices.find(v => /^vi/i.test(v.lang));
    if (!vi && voices.length) toast('Thiết bị chưa cài giọng đọc tiếng Việt; có thể vào Cài đặt hệ thống để thêm.');
    // Split long text into chunks: some engines stop after ~200 chars.
    const parts = text.replace(/\s+/g, ' ').match(/[^.!?;:]+[.!?;:]*/g) || [text];
    speaking = btn; btn.textContent = '⏹ Dừng';
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p.trim()); u.lang = 'vi-VN'; if (vi) u.voice = vi; u.rate = 0.92;
      if (i === parts.length - 1) u.onend = () => stopSpeak();
      speechSynthesis.speak(u);
    });
  }

  // ---------- Bible library ----------
  route(/^\/kinh-thanh$/, () => {
    setTitle('Kinh Thánh an ủi', true);
    const ids = Object.keys(C.passages);
    view.innerHTML = `<input class="search" id="q" type="search" placeholder="Tìm sách, câu hoặc chủ đề…" aria-label="Tìm phân đoạn">
      <p class="small">Mỗi phân đoạn có bối cảnh, ý nghĩa, chân lý thần học, áp dụng và giới hạn áp dụng, kèm nguồn trong tài liệu nền.</p>
      <ul class="list" id="res"></ul>`;
    const draw = () => {
      const t = fold($('#q').value); 
      $('#res').innerHTML = ids.map(id => C.passages[id]).filter(p => !t || fold(p.ref + ' ' + p.genre + ' ' + p.meaning + ' ' + passageText(p)).includes(t))
        .map(p => `<li><a href="#/kt/${p.id}"><span><strong>${esc(p.ref)}</strong> ${p.status ? badge(p.status) : ''}<br><span class="small">${esc(p.meaning)}</span></span></a></li>`).join('');
    };
    $('#q').oninput = draw; draw();
  });
  route(/^\/kt\/([\w-]+)$/, (m) => {
    const p = C.passages[m[1]]; if (!p) return go('/kinh-thanh');
    setTitle(p.ref, true);
    const used = C.situations.filter(s => s.passages.some(x => x.pid === p.id));
    view.innerHTML = `<div class="toolbar noprint"><button class="btn" id="fsDown">A−</button><button class="btn" id="fsUp">A+</button><button class="btn" id="speakBtn">🔊 Đọc</button><button class="btn" id="favBtn">${Store.isFav('p:' + p.id) ? '★ Đã lưu' : '☆ Yêu thích'}</button><button class="btn" id="printBtn">🖨 In / PDF</button></div>
      <div class="card"><div class="ref">${esc(p.ref)}</div><div class="small">${esc(p.genre)}</div>
      <div class="scripture" data-speak style="margin-top:.6rem">${(p.segs || []).map(sg => `<p>${sg.verses.map(v => `<sup>${sg.ch}:${v.v}</sup>${esc(v.t)}`).join(' ')}</p>`).join('') || esc(p.text || '')}</div></div>
      ${meaningBlock(p.id).replace('<details>', '<details open>')}
      <h3>Dùng trong các hoàn cảnh</h3><ul class="list">${used.map(s => `<li><a href="#/hc/${s.id}"><span class="num">${s.id}</span>${esc(s.title)}</a></li>`).join('') || '<li class="empty">Chưa gắn với hoàn cảnh nào.</li>'}</ul>`;
    $('#fsUp').onclick = () => setFont(+0.1); $('#fsDown').onclick = () => setFont(-0.1);
    $('#speakBtn').onclick = () => toggleSpeak($$('[data-speak]').map(e => e.innerText).join('. '), $('#speakBtn'));
    $('#favBtn').onclick = () => { const on = Store.toggleFav('p:' + p.id, p.ref); $('#favBtn').textContent = on ? '★ Đã lưu' : '☆ Yêu thích'; };
    $('#printBtn').onclick = () => { $$('details').forEach(d => d.open = true); window.print(); };
  });

  // ---------- Prayers ----------
  route(/^\/cau-nguyen$/, () => {
    setTitle('Cầu nguyện cho người bệnh', true);
    view.innerHTML = `<p class="small">Mỗi hoàn cảnh có lời cầu nguyện riêng. Chọn để mở thẳng phần Mẫu cầu nguyện.</p>
      <div class="card"><h3 style="margin-top:0">Nguyên tắc khi cầu nguyện cho người bệnh</h3><ul>
      <li>Cầu xin sự chữa lành với lòng tin cậy, như Gia-cơ 5 dạy và Tuyên tín C&amp;MA xác nhận, nhưng <b>không tuyên bố chắc chắn</b> người bệnh sẽ lành.</li>
      <li>Không bao giờ nói hoặc ngụ ý người bệnh chưa lành vì thiếu đức tin hay vì tội riêng.</li>
      <li>Cầu nguyện cho bác sĩ và việc điều trị; dùng thuốc men là nhận lấy ơn Chúa ban (Grudem, ch. 53).</li>
      <li>Ngắn gọn, nhẹ nhàng, phù hợp sức của người bệnh; phó thác mọi sự cho ý muốn tốt lành của Chúa.</li></ul></div>
      ${C.groups.map(g => `<h3>${g.id}. ${esc(g.name)}</h3><ul class="list">${C.situations.filter(s => s.group === g.id).map(s => `<li><a href="#/hc/${s.id}?s=cn"><span class="num">${s.id}</span>${esc(s.title)}</a></li>`).join('')}</ul>`).join('')}`;
  });

  // ---------- People ----------
  function addDays(iso, n) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  route(/^\/nguoi$/, () => {
    setTitle('Người được thăm viếng', true);
    const ppl = Store.all('people').sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    view.innerHTML = `<div class="row"><a class="btn primary" href="#/nguoi/moi">+ Thêm người</a></div>
      <p class="small">Chỉ ghi những thông tin cần cho việc chăm sóc mục vụ. Dữ liệu lưu trên thiết bị này; xem <a href="#/cai-dat">Cài đặt</a> để sao lưu có mật khẩu.</p>
      <ul class="list">${ppl.map(p => { const vs = Store.all('visits').filter(v => v.personId === p.id).sort((a, b) => b.date.localeCompare(a.date)); return `<li><a href="#/nguoi/${p.id}"><span class="num">${esc((p.name || '?').trim().split(' ').pop()[0] || '?')}</span><span><strong>${esc(p.name)}</strong><br><span class="small">${vs.length} lần thăm${vs[0] ? ' · gần nhất ' + fmtDate(vs[0].date) : ''}${p.situationId && sit(p.situationId) ? ' · ' + esc(sit(p.situationId).title) : ''}</span></span></a></li>`; }).join('') || '<li class="empty">Chưa có ai trong danh sách.</li>'}</ul>`;
  });
  route(/^\/nguoi\/([\w-]+)$/, (m) => {
    const isNew = m[1] === 'moi';
    const p = isNew ? { name: '', phone: '', address: '', situationId: '', notes: '', consent: false } : Store.get('people', m[1]);
    if (!p) return go('/nguoi');
    setTitle(isNew ? 'Thêm người được thăm' : p.name, true);
    const vs = isNew ? [] : Store.all('visits').filter(v => v.personId === p.id).sort((a, b) => b.date.localeCompare(a.date));
    view.innerHTML = `<form id="f" class="card">
      <label for="name">Họ tên hoặc tên gọi *</label><input id="name" type="text" required value="${esc(p.name)}">
      <label for="phone">Điện thoại liên lạc (tùy chọn)</label><input id="phone" type="tel" value="${esc(p.phone)}">
      <label for="address">Nơi thăm (nhà, bệnh viện, khoa, phòng) – tùy chọn</label><input id="address" type="text" value="${esc(p.address)}">
      <label for="sit">Hoàn cảnh hiện tại</label><select id="sit"><option value="">– Chọn –</option>${C.situations.map(s => `<option value="${s.id}" ${String(p.situationId) === String(s.id) ? 'selected' : ''}>${s.id}. ${esc(s.title)}</option>`).join('')}</select>
      <label for="notes">Ghi chú mục vụ (nhu cầu cầu nguyện, gia đình)</label><textarea id="notes" placeholder="Không ghi chi tiết chẩn đoán y khoa nếu không thật cần thiết.">${esc(p.notes)}</textarea>
      <label class="check"><input id="consent" type="checkbox" ${p.consent ? 'checked' : ''}> Người này (hoặc gia đình) đã đồng ý cho Hội Thánh ghi nhận thông tin để chăm sóc.</label>
      <div class="row" style="margin-top:1rem"><button class="btn primary" type="submit">Lưu</button>${!isNew ? `<a class="btn ok" href="#/tham/moi?p=${p.id}">+ Ghi lần thăm</a><button class="btn danger" type="button" id="del">Xóa</button>` : ''}</div>
    </form>
    ${!isNew ? `<h3>Lịch sử thăm viếng</h3>${visitList(vs)}` : ''}`;
    $('#f').onsubmit = e => {
      e.preventDefault();
      if (!$('#consent').checked && !confirm('Chưa đánh dấu sự đồng ý lưu thông tin. Vẫn lưu?')) return;
      const rec = Object.assign(isNew ? {} : { id: p.id }, { name: $('#name').value.trim(), phone: $('#phone').value.trim(), address: $('#address').value.trim(), situationId: $('#sit').value, notes: $('#notes').value.trim(), consent: $('#consent').checked });
      const r = Store.put('people', rec); toast('Đã lưu.'); go('/nguoi/' + r.id);
    };
    if (!isNew) $('#del').onclick = () => { if (confirm('Xóa người này và giữ lại các lần thăm (không có tên)?')) { Store.remove('people', p.id); toast('Đã xóa.'); go('/nguoi'); } };
  });

  // ---------- Visits ----------
  function visitList(vs) {
    return `<ul class="list">${vs.map(v => { const per = Store.get('people', v.personId); return `<li><a href="#/tham/${v.id}"><span class="num">✓</span><span><strong>${fmtDate(v.date)}</strong> · ${esc(per ? per.name : '(không tên)')}<br><span class="small">${(v.situationIds || []).map(id => sit(id) ? esc(sit(id).title) : '').filter(Boolean).join(', ')}${v.by ? ' · thăm bởi ' + esc(v.by) : ''}${v.nextDate ? ' · hẹn ' + fmtDate(v.nextDate) : ''}</span></span></a></li>`; }).join('') || '<li class="empty">Chưa có lần thăm nào.</li>'}</ul>`;
  }
  route(/^\/lich-su$/, () => {
    setTitle('Lịch sử thăm viếng', true);
    const vs = Store.all('visits').sort((a, b) => b.date.localeCompare(a.date));
    view.innerHTML = `<div class="row"><a class="btn primary" href="#/tham/moi">+ Ghi lần thăm mới</a><a class="btn" href="#/nhac-lich">Nhắc lịch</a></div>
      <input class="search" id="q" type="search" placeholder="Lọc theo tên, hoàn cảnh, người thăm…" style="margin-top:.8rem"><div id="res">${visitList(vs)}</div>`;
    $('#q').oninput = () => { const t = fold($('#q').value); $('#res').innerHTML = visitList(vs.filter(v => { const per = Store.get('people', v.personId); return fold([per && per.name, v.by, (v.situationIds || []).map(id => sit(id) && sit(id).title).join(' '), v.prayerNeeds, v.followUp].join(' ')).includes(t); })); };
  });
  route(/^\/tham\/([\w-]+)$/, (m, q) => {
    const isNew = m[1] === 'moi';
    const v = isNew ? { date: today(), personId: q.get('p') || '', situationIds: q.get('hc') ? [q.get('hc')] : [], prayerNeeds: '', shared: '', followUp: '', nextDate: '', by: Store.settings().visitor } : Store.get('visits', m[1]);
    if (!v) return go('/lich-su');
    if (isNew && v.situationIds.length && !v.shared) { const s = sit(v.situationIds[0]); if (s) v.shared = 'Kinh Thánh: ' + s.passages.map(x => (C.passages[x.pid] || {}).ref).join('; ') + '. Đã cầu nguyện theo hướng dẫn hoàn cảnh “' + s.title + '”.'; }
    if (isNew && !v.personId && v.situationIds.length) { /* keep */ }
    setTitle(isNew ? 'Ghi lần thăm viếng' : 'Lần thăm ' + fmtDate(v.date), true);
    const ppl = Store.all('people').sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    view.innerHTML = `<form id="f" class="card">
      <label for="person">Người được thăm *</label>
      <select id="person"><option value="">– Chọn –</option>${ppl.map(p => `<option value="${p.id}" ${p.id === v.personId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}<option value="__new">+ Thêm người mới…</option></select>
      <div id="newPerson" hidden><label for="np">Tên người mới</label><input id="np" type="text"><label class="check"><input id="npc" type="checkbox"> Đã được đồng ý ghi nhận thông tin.</label></div>
      <label for="date">Ngày thăm *</label><input id="date" type="date" required value="${esc(v.date)}">
      <label for="by">Người thăm viếng</label><input id="by" type="text" value="${esc(v.by)}">
      <label>Hoàn cảnh (có thể chọn nhiều)</label>
      <div class="sel-list">${C.situations.map(s => `<label class="check"><input type="checkbox" name="sit" value="${s.id}" ${(v.situationIds || []).map(String).includes(String(s.id)) ? 'checked' : ''}> ${s.id}. ${esc(s.title)}</label>`).join('')}</div>
      <label for="needs">Nhu cầu cầu nguyện</label><textarea id="needs">${esc(v.prayerNeeds)}</textarea>
      <label for="shared">Nội dung đã chia sẻ</label><textarea id="shared">${esc(v.shared)}</textarea>
      <label for="fu">Nhu cầu cần tiếp tục chăm sóc</label><textarea id="fu">${esc(v.followUp)}</textarea>
      <label for="next">Hẹn lần thăm tiếp theo</label>
      <div class="row"><input id="next" type="date" value="${esc(v.nextDate)}" style="flex:1"><button type="button" class="btn sm" data-d="7">+1 tuần</button><button type="button" class="btn sm" data-d="14">+2 tuần</button><button type="button" class="btn sm" data-d="30">+1 tháng</button></div>
      <p class="small">Không ghi chi tiết chẩn đoán y khoa nếu không thật cần thiết.</p>
      <div class="row" style="margin-top:1rem"><button class="btn primary" type="submit">Lưu lần thăm</button>${!isNew ? `<button class="btn" type="button" id="ics">📅 Thêm vào lịch</button><button class="btn danger" type="button" id="del">Xóa</button>` : ''}</div>
    </form>`;
    $('#person').onchange = () => { $('#newPerson').hidden = $('#person').value !== '__new'; };
    $$('[data-d]').forEach(b => b.onclick = () => { $('#next').value = addDays($('#date').value || today(), +b.dataset.d); });
    $('#f').onsubmit = e => {
      e.preventDefault();
      let pid = $('#person').value;
      if (pid === '__new') { const n = $('#np').value.trim(); if (!n) return toast('Nhập tên người mới.'); pid = Store.put('people', { name: n, consent: $('#npc').checked, situationId: ($$('input[name=sit]:checked')[0] || {}).value || '' }).id; }
      if (!pid) return toast('Hãy chọn người được thăm.');
      const rec = Object.assign(isNew ? {} : { id: v.id }, { personId: pid, date: $('#date').value, by: $('#by').value.trim(), situationIds: $$('input[name=sit]:checked').map(i => i.value), prayerNeeds: $('#needs').value.trim(), shared: $('#shared').value.trim(), followUp: $('#fu').value.trim(), nextDate: $('#next').value });
      const r = Store.put('visits', rec);
      const per = Store.get('people', pid); if (per && rec.situationIds[0]) Store.put('people', { id: pid, situationId: rec.situationIds[0] });
      toast('Đã lưu lần thăm.'); go('/tham/' + r.id);
    };
    if (!isNew) {
      $('#del').onclick = () => { if (confirm('Xóa lần thăm này?')) { Store.remove('visits', v.id); go('/lich-su'); } };
      $('#ics').onclick = () => { if (!v.nextDate) return toast('Chưa có ngày hẹn thăm tiếp theo.'); downloadICS([v]); };
    }
  });

  // ---------- Reminders ----------
  route(/^\/nhac-lich$/, () => {
    setTitle('Nhắc lịch thăm viếng', true);
    const t = today();
    const vs = Store.all('visits').filter(v => v.nextDate);
    // keep only the latest visit per person (a later visit supersedes an older appointment)
    const latest = {}; vs.forEach(v => { const k = v.personId || v.id; if (!latest[k] || latest[k].date < v.date) latest[k] = v; });
    const items = Object.values(latest).sort((a, b) => a.nextDate.localeCompare(b.nextDate));
    const row = v => { const per = Store.get('people', v.personId); const late = v.nextDate < t; return `<li><a href="#/tham/${v.id}"><span class="num" style="${late ? 'background:#fbe3e3;color:#9b2f2f' : ''}">${late ? '!' : '⏰'}</span><span><strong>${fmtDate(v.nextDate)}</strong> · ${esc(per ? per.name : '(không tên)')}${late ? ' <span class="badge fix">quá hạn</span>' : ''}<br><span class="small">${esc(v.followUp || '')}</span></span></a></li>`; };
    view.innerHTML = `<p class="small">Danh sách lịch hẹn thăm tiếp theo (lấy từ lần thăm gần nhất của mỗi người). Bấm “Xuất lịch” để thêm vào lịch của điện thoại hoặc máy tính (Google Calendar, iPhone, Outlook) và nhận thông báo nhắc.</p>
      <div class="row"><button class="btn primary" id="ics">📅 Xuất tất cả vào lịch (.ics)</button>${'Notification' in window ? '<button class="btn" id="notif">🔔 Bật thông báo khi mở ứng dụng</button>' : ''}</div>
      <ul class="list" style="margin-top:.8rem">${items.map(row).join('') || '<li class="empty">Chưa có lịch hẹn nào. Khi ghi lần thăm, hãy chọn ngày hẹn tiếp theo.</li>'}</ul>`;
    $('#ics').onclick = () => items.length ? downloadICS(items) : toast('Chưa có lịch hẹn.');
    if ($('#notif')) $('#notif').onclick = () => Notification.requestPermission().then(p => toast(p === 'granted' ? 'Đã bật. Ứng dụng sẽ nhắc khi mở.' : 'Thông báo chưa được cho phép.'));
  });
  function downloadICS(vs) {
    const pad = n => String(n).padStart(2, '0');
    const d = s => s.replace(/-/g, '');
    const stamp = new Date(); const ds = stamp.getUTCFullYear() + pad(stamp.getUTCMonth() + 1) + pad(stamp.getUTCDate()) + 'T' + pad(stamp.getUTCHours()) + pad(stamp.getUTCMinutes()) + '00Z';
    const escI = s => String(s || '').replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const ev = vs.map(v => { const per = Store.get('people', v.personId); const name = per ? per.name : ''; return ['BEGIN:VEVENT', 'UID:' + v.id + '@thamvieng', 'DTSTAMP:' + ds, 'DTSTART;VALUE=DATE:' + d(v.nextDate), 'DTEND;VALUE=DATE:' + d(addDays(v.nextDate, 1)), 'SUMMARY:' + escI('Thăm viếng: ' + name), 'DESCRIPTION:' + escI(v.followUp || ''), 'BEGIN:VALARM', 'TRIGGER:-PT15H', 'ACTION:DISPLAY', 'DESCRIPTION:' + escI('Nhắc thăm viếng ' + name), 'END:VALARM', 'END:VEVENT'].join('\r\n'); });
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ThamVieng//VI', 'CALSCALE:GREGORIAN'].concat(ev, ['END:VCALENDAR']).join('\r\n');
    download('lich-tham-vieng.ics', ics, 'text/calendar');
  }
  function download(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function remindOnOpen() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const t = today(), soon = addDays(t, 1);
    const due = Store.all('visits').filter(v => v.nextDate && v.nextDate <= soon);
    const k = 'tv1:notified'; if (localStorage.getItem(k) === t || !due.length) return;
    localStorage.setItem(k, t);
    try { new Notification('Thăm Viếng', { body: due.length + ' lịch thăm viếng đến hạn hoặc vào ngày mai.', icon: 'icons/icon-192.png' }); } catch (e) {}
  }

  // ---------- Favorites ----------
  route(/^\/yeu-thich$/, () => {
    setTitle('Nội dung yêu thích', true);
    const f = Store.all('favorites');
    view.innerHTML = `<ul class="list">${f.map(x => { const [t, id] = x.key.split(':'); const href = t === 's' ? '#/hc/' + id : '#/kt/' + id; return `<li><a href="${href}"><span class="num">★</span>${esc(x.label)}</a></li>`; }).join('') || '<li class="empty">Chưa lưu nội dung nào. Bấm “☆ Yêu thích” trong trang hướng dẫn.</li>'}</ul>`;
  });

  // ---------- Settings, backup, team ----------
  route(/^\/cai-dat$/, () => {
    setTitle('Cài đặt và sao lưu', true);
    const s = Store.settings();
    view.innerHTML = `
      <div class="card"><h3 style="margin-top:0">Người sử dụng</h3>
        <label for="visitor">Tên người thăm viếng trên thiết bị này</label><input id="visitor" type="text" value="${esc(s.visitor)}" placeholder="vd: MS. Cường, CS. Hoa">
        <div class="row" style="margin-top:.6rem"><button class="btn primary" id="saveV">Lưu</button><button class="btn" id="fsDown">A−</button><button class="btn" id="fsUp">A+</button><span class="small">Cỡ chữ: ${Math.round(s.fontScale * 100)}%</span></div></div>

      <div class="card"><h3 style="margin-top:0">Khóa ứng dụng bằng mã PIN</h3>
        <p class="small">Khi bật, ứng dụng hỏi mã PIN mỗi lần mở, giúp bảo vệ danh sách người bệnh nếu điện thoại bị người khác cầm. Mã PIN chỉ ngăn truy cập qua giao diện; để bảo vệ dữ liệu khi chia sẻ, hãy dùng sao lưu có mật khẩu bên dưới.</p>
        <div class="row"><input id="lockpin" type="password" inputmode="numeric" placeholder="PIN mới (4–8 số)" style="max-width:220px"><button class="btn" id="setLock">${s.lockPinHash ? 'Đổi PIN' : 'Bật khóa'}</button>${s.lockPinHash ? '<button class="btn danger" id="offLock">Tắt khóa</button>' : ''}</div></div>

      <div class="card"><h3 style="margin-top:0">Sao lưu và khôi phục</h3>
        <p class="small">Dữ liệu (người được thăm, lần thăm, yêu thích, chỉnh sửa nội dung) chỉ lưu trên thiết bị này. Hãy sao lưu định kỳ. Nên đặt mật khẩu: tệp sẽ được mã hóa AES-256.${s.lastBackup ? ' Lần sao lưu gần nhất: ' + fmtDate(s.lastBackup) + '.' : ''}</p>
        <label for="bpass">Mật khẩu sao lưu (khuyến nghị)</label><input id="bpass" type="password" autocomplete="new-password">
        <div class="row" style="margin-top:.6rem"><button class="btn primary" id="backup">⬇ Tải tệp sao lưu</button><label class="btn" for="restoreFile" style="margin:0;font-weight:400;color:inherit">⬆ Khôi phục hoặc gộp từ tệp</label><input id="restoreFile" type="file" accept=".json,application/json" hidden></div></div>

      <div class="card"><h3 style="margin-top:0">Ban Thăm Viếng dùng chung dữ liệu</h3>
        <p class="small">Mỗi thành viên dùng ứng dụng trên thiết bị của mình. Để cập nhật cho nhau: một người tải “tệp sao lưu” (có mật khẩu), gửi cho người khác qua kênh riêng tư; người nhận chọn “Khôi phục hoặc gộp”. Ứng dụng gộp theo thời gian cập nhật, không ghi đè bản mới hơn và giữ lại tên người thăm viếng. Đồng bộ tự động qua Internet cần một máy chủ dữ liệu; tính năng này đã được thiết kế sẵn trong cấu trúc dữ liệu và chờ Mục sư quyết định nơi lưu trữ.</p></div>

      <div class="card"><h3 style="margin-top:0">Cài ứng dụng lên thiết bị</h3>
        <ul class="small"><li><b>iPhone/iPad (Safari):</b> bấm nút Chia sẻ → “Thêm vào MH chính”.</li><li><b>Android (Chrome):</b> menu ⋮ → “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.</li><li><b>Windows/macOS (Chrome, Edge):</b> biểu tượng cài đặt trên thanh địa chỉ → “Cài đặt”.</li></ul>
        <p class="small">Sau khi mở một lần có Internet, ứng dụng hoạt động offline (Kinh Thánh và toàn bộ hướng dẫn).</p></div>

      <div class="card"><h3 style="margin-top:0">Xóa dữ liệu</h3><button class="btn danger" id="wipe">Xóa toàn bộ dữ liệu trên thiết bị này</button></div>`;
    $('#saveV').onclick = () => { Store.saveSettings({ visitor: $('#visitor').value.trim() }); toast('Đã lưu.'); };
    $('#fsUp').onclick = () => { setFont(+0.1); render(); }; $('#fsDown').onclick = () => { setFont(-0.1); render(); };
    $('#setLock').onclick = async () => { const p = $('#lockpin').value.trim(); if (!/^\d{4,8}$/.test(p)) return toast('PIN gồm 4–8 chữ số.'); await Store.setPin('lockPinHash', p); toast('Đã bật khóa PIN.'); render(); };
    if ($('#offLock')) $('#offLock').onclick = async () => { await Store.setPin('lockPinHash', ''); toast('Đã tắt khóa.'); render(); };
    $('#backup').onclick = async () => {
      const snap = Store.snapshot(); const pass = $('#bpass').value;
      const out = pass ? await Store.encrypt(snap, pass) : snap;
      if (!pass && !confirm('Tệp không có mật khẩu sẽ chứa thông tin người bệnh ở dạng đọc được. Tiếp tục?')) return;
      download('thamvieng-saoluu-' + today() + '.json', JSON.stringify(out)); Store.saveSettings({ lastBackup: today() }); toast('Đã tạo tệp sao lưu.');
    };
    $('#restoreFile').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        let pkg = JSON.parse(await f.text());
        if (pkg.enc) { const pass = $('#bpass').value || prompt('Nhập mật khẩu của tệp sao lưu:'); pkg = await Store.decrypt(pkg, pass || ''); }
        const st = Store.merge(pkg); buildContent(); toast(`Đã gộp: ${st.added} mới, ${st.updated} cập nhật, ${st.kept} giữ nguyên.`);
      } catch (err) { toast(err && err.name === 'OperationError' ? 'Sai mật khẩu.' : 'Không đọc được tệp: ' + (err.message || err)); }
      e.target.value = '';
    };
    $('#wipe').onclick = () => { if (confirm('Xóa TẤT CẢ dữ liệu trên thiết bị này? Không thể hoàn tác nếu chưa sao lưu.') && confirm('Xác nhận lần nữa: xóa toàn bộ?')) { Store.wipeAll(); buildContent(); toast('Đã xóa.'); go('/'); } };
  });

  // ---------- Admin (content management) ----------
  async function requireAdmin() {
    if (adminSession) return true;
    const s = Store.settings();
    if (!s.adminPinHash) {
      view.innerHTML = `<div class="card"><h3 style="margin-top:0">Thiết lập quyền quản trị</h3><p>Đặt mã PIN quản trị cho thiết bị này. Chỉ người quản trị (Mục sư hoặc người được giao) mới duyệt và sửa nội dung.</p>
        <input id="ap" type="password" inputmode="numeric" placeholder="PIN quản trị (4–8 số)"><div class="row" style="margin-top:.6rem"><button class="btn primary" id="go">Lưu và vào trang quản trị</button></div></div>`;
      return new Promise(res => { $('#go').onclick = async () => { const p = $('#ap').value.trim(); if (!/^\d{4,8}$/.test(p)) return toast('PIN gồm 4–8 chữ số.'); await Store.setPin('adminPinHash', p); Store.saveSettings({ role: 'admin' }); adminSession = true; res(true); }; });
    }
    view.innerHTML = `<div class="card"><h3 style="margin-top:0">Đăng nhập quản trị</h3><input id="ap" type="password" inputmode="numeric" placeholder="PIN quản trị"><div class="row" style="margin-top:.6rem"><button class="btn primary" id="go">Vào</button></div></div>`;
    return new Promise(res => { $('#go').onclick = async () => { if (await Store.checkPin('adminPinHash', $('#ap').value.trim())) { adminSession = true; res(true); } else toast('Sai PIN.'); }; });
  }
  route(/^\/quan-tri$/, async (m, q) => {
    setTitle('Quản trị nội dung', true);
    if (!(await requireAdmin())) return;
    const f = q.get('f') || '';
    const cnt = st => C.situations.filter(s => (s.status || 'cho-duyet') === st).length;
    view.innerHTML = `<p class="notice">Theo nguyên tắc dự án, AI chỉ hỗ trợ soạn và trình bày; Mục sư quản trị là người kiểm tra và phê duyệt. Mỗi hoàn cảnh hiển thị trạng thái duyệt cho người dùng.</p>
      <div class="row"><a class="btn ${!f ? 'primary' : ''}" href="#/quan-tri">Tất cả (${C.situations.length})</a><a class="btn ${f === 'cho-duyet' ? 'primary' : ''}" href="#/quan-tri?f=cho-duyet">Chờ duyệt (${cnt('cho-duyet')})</a><a class="btn ${f === 'can-sua' ? 'primary' : ''}" href="#/quan-tri?f=can-sua">Cần sửa (${cnt('can-sua')})</a><a class="btn ${f === 'da-duyet' ? 'primary' : ''}" href="#/quan-tri?f=da-duyet">Đã duyệt (${cnt('da-duyet')})</a></div>
      <div class="row" style="margin-top:.6rem"><a class="btn" href="#/quan-tri/sua/sit/moi">+ Thêm hoàn cảnh mới</a><a class="btn" href="#/quan-tri/pas">Thư viện phân đoạn</a><button class="btn" id="exp">⬇ Xuất nội dung đã duyệt/chỉnh (content.json)</button><button class="btn" id="expRev">⬇ Xuất báo cáo duyệt (CSV)</button></div>
      <ul class="list" style="margin-top:.6rem">${C.situations.filter(s => !f || (s.status || 'cho-duyet') === f).map(s => `<li><a href="#/quan-tri/duyet/${s.id}"><span class="num">${esc(s.id)}</span><span><strong>${esc(s.title)}</strong> ${badge(s.status)}${s.edited ? ' <span class="badge pending">đã chỉnh</span>' : ''}<br><span class="small">${s.group}. ${esc(groupName(s.group))}</span></span></a></li>`).join('')}</ul>
      <p class="small">“Xuất nội dung” tạo tệp content.json đã gộp mọi chỉnh sửa và trạng thái duyệt. Đưa tệp này lên nơi lưu trữ ứng dụng để mọi thiết bị nhận bản mới. Có thể gửi tệp sao lưu (Cài đặt) cho quản trị viên khác để gộp các chỉnh sửa.</p>`;
    $('#exp').onclick = () => { const out = JSON.parse(JSON.stringify(C)); out.meta.exportedAt = new Date().toISOString(); out.meta.exportedBy = Store.settings().visitor; download('content.json', JSON.stringify(out, null, 1)); };
    $('#expRev').onclick = () => { const rows = [['ID', 'Hoàn cảnh', 'Trạng thái', 'Người duyệt', 'Ngày', 'Ghi chú']].concat(C.situations.map(s => [s.id, s.title, (STATUS[s.status] || STATUS['cho-duyet'])[0], s.review ? s.review.reviewer : '', s.review ? s.review.date : '', s.review ? s.review.note : ''])); download('bao-cao-duyet.csv', '\ufeff' + rows.map(r => r.map(x => '"' + String(x || '').replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv'); };
  });
  route(/^\/quan-tri\/duyet\/([\w-]+)$/, async (m) => {
    if (!(await requireAdmin())) return;
    const s = sit(m[1]); if (!s) return go('/quan-tri');
    setTitle('Duyệt: ' + s.title, true);
    view.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><strong>${esc(s.id)}. ${esc(s.title)}</strong>${badge(s.status)}</div>
      <p class="small">Mở <a href="#/hc/${s.id}">trang hướng dẫn</a> để đọc toàn bộ. Kiểm tra: phân đoạn đúng văn mạch, giới hạn áp dụng, không hứa chắc chắn chữa lành, không quy lỗi cho người bệnh, nguồn tham khảo đúng.</p>
      <label for="note">Ghi chú duyệt</label><textarea id="note">${esc(s.review ? s.review.note : '')}</textarea>
      <label for="rv">Người duyệt</label><input id="rv" type="text" value="${esc((s.review && s.review.reviewer) || Store.settings().visitor)}">
      <div class="row" style="margin-top:.8rem"><button class="btn ok" data-st="da-duyet">✓ Phê duyệt</button><button class="btn" data-st="can-sua">Cần sửa</button><button class="btn" data-st="cho-duyet">Đặt lại chờ duyệt</button><a class="btn primary" href="#/quan-tri/sua/sit/${s.id}">✎ Chỉnh sửa nội dung</a></div></div>
      <h3>Phân đoạn dùng trong hoàn cảnh này</h3><ul class="list">${s.passages.map(x => `<li><a href="#/quan-tri/sua/pas/${x.pid}">${esc((C.passages[x.pid] || {}).ref || x.pid)} ${badge((C.passages[x.pid] || {}).status)}</a></li>`).join('')}</ul>`;
    $$('[data-st]').forEach(b => b.onclick = () => { const id = 'rev-sit-' + s.id; Store.put('reviews', { id, target: 'sit:' + s.id, status: b.dataset.st, note: $('#note').value.trim(), reviewer: $('#rv').value.trim(), date: today() }); buildContent(); toast('Đã cập nhật trạng thái.'); render(); });
  });
  route(/^\/quan-tri\/pas$/, async () => {
    if (!(await requireAdmin())) return;
    setTitle('Thư viện phân đoạn', true);
    view.innerHTML = `<div class="row"><a class="btn" href="#/quan-tri/sua/pas/moi">+ Thêm phân đoạn mới</a></div><ul class="list">${Object.values(C.passages).map(p => `<li><a href="#/quan-tri/sua/pas/${p.id}"><span><strong>${esc(p.ref)}</strong> ${badge(p.status)}${p.edited ? ' <span class="badge pending">đã chỉnh</span>' : ''}<br><span class="small">${esc(p.basis || '')}</span></span></a></li>`).join('')}</ul>`;
  });
  route(/^\/quan-tri\/sua\/(sit|pas)\/([\w-]+)$/, async (m) => {
    if (!(await requireAdmin())) return;
    const type = m[1], isNew = m[2] === 'moi';
    const id = isNew ? (type === 'sit' ? 'm' + Date.now().toString(36) : 'p' + Date.now().toString(36)) : m[2];
    const cur = type === 'sit' ? (isNew ? { id, group: 'A', title: '', keywords: '', desc: '', need: '', goal: '', passages: [], encouragement: '', prayerTopics: [], prayer: '', memoryVerse: { ref: '', text: '' }, blessing: '', homePrayer: '', followUp: '', caution: '' } : sit(id)) : (isNew ? { id, ref: '', genre: '', context: '', audience: '', meaning: '', purpose: '', truth: '', apply: '', limits: '', basis: '', text: '', sources: [] } : C.passages[id]);
    if (!cur) return go('/quan-tri');
    setTitle((isNew ? 'Thêm ' : 'Sửa ') + (type === 'sit' ? 'hoàn cảnh' : 'phân đoạn'), true);
    const ta = (k, label, val, rows) => `<label for="f_${k}">${label}</label><textarea id="f_${k}" rows="${rows || 3}">${esc(val)}</textarea>`;
    const inp = (k, label, val) => `<label for="f_${k}">${label}</label><input id="f_${k}" type="text" value="${esc(val)}">`;
    let html = '';
    if (type === 'sit') {
      html = `<label for="f_group">Nhóm</label><select id="f_group">${C.groups.map(g => `<option value="${g.id}" ${cur.group === g.id ? 'selected' : ''}>${g.id}. ${esc(g.name)}</option>`).join('')}</select>` +
        inp('title', 'Tên hoàn cảnh', cur.title) + inp('keywords', 'Từ khóa tìm kiếm (phân cách bằng dấu phẩy)', cur.keywords) + ta('desc', 'Mô tả ngắn', cur.desc) + ta('need', 'Nhu cầu thuộc linh chính', cur.need) + ta('goal', 'Mục tiêu lần thăm', cur.goal) +
        ta('passages', 'Phân đoạn Kinh Thánh – mỗi dòng: mã phân đoạn | lý do phù hợp (mã xem trong Thư viện phân đoạn)', cur.passages.map(x => x.pid + ' | ' + x.why).join('\n'), 4) +
        ta('encouragement', 'Lời khích lệ', cur.encouragement, 6) + ta('prayerTopics', 'Hướng dẫn cầu nguyện – mỗi dòng một chủ đề', cur.prayerTopics.join('\n'), 5) + ta('prayer', 'Mẫu cầu nguyện (dùng [tên] cho tên người bệnh)', cur.prayer, 10) +
        inp('mvref', 'Câu ghi nhớ – tham chiếu', cur.memoryVerse.ref) + ta('mvtext', 'Câu ghi nhớ – nội dung (chép đúng bản Kinh Thánh)', cur.memoryVerse.text, 2) + ta('blessing', 'Lời chúc bình an', cur.blessing, 2) + ta('homePrayer', 'Gợi ý cầu nguyện tại nhà', cur.homePrayer, 2) + ta('followUp', 'Đề nghị Hội Thánh đồng hành', cur.followUp, 2) + ta('caution', 'Lưu ý cho người thăm viếng', cur.caution, 2);
    } else {
      html = inp('ref', 'Tham chiếu (vd: Thi-thiên 23:1-6)', cur.ref) + inp('genre', 'Thể loại', cur.genre) + (cur.segs && cur.segs.length ? `<p class="small">Bản văn Kinh Thánh được lấy tự động từ Bản Truyền Thống và không sửa tại đây.</p>` : ta('text', 'Bản văn Kinh Thánh (chép đúng bản dịch được phép)', cur.text, 5)) +
        ta('context', 'Bối cảnh lịch sử và văn học', cur.context, 4) + ta('audience', 'Đối tượng trước giả nói đến', cur.audience) + ta('meaning', 'Ý nghĩa chính', cur.meaning) + ta('purpose', 'Mục đích trong toàn sách', cur.purpose) + ta('truth', 'Chân lý thần học', cur.truth, 4) + ta('apply', 'Áp dụng hợp lệ', cur.apply) + ta('limits', 'Giới hạn áp dụng (điều không hứa/không khẳng định)', cur.limits, 4) +
        inp('basis', 'Mức cơ sở trong tài liệu nền', cur.basis) + ta('sources', 'Nguồn – mỗi dòng: mã nguồn | vị trí (mã: ' + Object.keys(C.sources).join(', ') + ')', (cur.sources || []).map(s => s.src + ' | ' + (s.loc || '')).join('\n'), 3);
    }
    view.innerHTML = `<form id="f" class="card"><p class="small">Mã: <code>${esc(id)}</code>. Để trống một ô giải nghĩa nếu không có cơ sở; ứng dụng sẽ hiển thị: “${NO_BASIS}”</p>${html}
      <div class="row" style="margin-top:1rem"><button class="btn primary" type="submit">Lưu (trạng thái về “Chờ duyệt”)</button>${!isNew && cur.edited ? '<button class="btn danger" type="button" id="revert">Bỏ chỉnh sửa, về bản gốc</button>' : ''}</div></form>`;
    const val = k => ($('#f_' + k) || { value: '' }).value.trim();
    $('#f').onsubmit = e => {
      e.preventDefault();
      let data;
      if (type === 'sit') {
        const ps = val('passages').split('\n').map(l => l.split('|')).filter(a => a[0] && a[0].trim()).map(a => ({ pid: a[0].trim(), why: (a.slice(1).join('|') || '').trim() }));
        const bad = ps.filter(x => !C.passages[x.pid]); if (bad.length) return toast('Không có mã phân đoạn: ' + bad.map(x => x.pid).join(', '));
        if (!val('title')) return toast('Nhập tên hoàn cảnh.');
        const srcs = []; ps.forEach(x => (C.passages[x.pid].sources || []).forEach(s => { if (!srcs.some(y => y.src === s.src && y.loc === s.loc)) srcs.push(s); }));
        data = { group: val('group'), title: val('title'), keywords: val('keywords'), desc: val('desc'), need: val('need'), goal: val('goal'), passages: ps, encouragement: val('encouragement'), prayerTopics: val('prayerTopics').split('\n').map(x => x.trim()).filter(Boolean), prayer: val('prayer'), memoryVerse: { ref: val('mvref'), text: val('mvtext') }, blessing: val('blessing'), homePrayer: val('homePrayer'), followUp: val('followUp'), caution: val('caution'), sources: srcs.concat([{ src: 'bible', loc: 'Văn bản các phân đoạn' }]) };
      } else {
        if (!val('ref')) return toast('Nhập tham chiếu.');
        data = { ref: val('ref'), genre: val('genre'), context: val('context'), audience: val('audience'), meaning: val('meaning'), purpose: val('purpose'), truth: val('truth'), apply: val('apply'), limits: val('limits'), basis: val('basis'), sources: val('sources').split('\n').map(l => l.split('|')).filter(a => a[0] && a[0].trim()).map(a => ({ src: a[0].trim(), loc: (a.slice(1).join('|') || '').trim() })) };
        if ($('#f_text')) data.text = val('text');
      }
      Store.put('overrides', { id: 'ov-' + type + '-' + id, type, target: type === 'sit' && !isNaN(+id) ? +id : id, data });
      Store.put('reviews', { id: 'rev-' + type + '-' + id, target: type + ':' + id, status: 'cho-duyet', note: 'Đã chỉnh sửa, chờ duyệt lại', reviewer: Store.settings().visitor, date: today() });
      buildContent(); toast('Đã lưu.'); go(type === 'sit' ? '/quan-tri/duyet/' + id : '/quan-tri/pas');
    };
    if ($('#revert')) $('#revert').onclick = () => { if (confirm('Bỏ mọi chỉnh sửa của mục này?')) { Store.remove('overrides', 'ov-' + type + '-' + id); buildContent(); go('/quan-tri'); } };
  });

  // ---------- About ----------
  route(/^\/gioi-thieu$/, () => {
    setTitle('Nguyên tắc và nguồn tham khảo', true);
    view.innerHTML = `<div class="card"><h3 style="margin-top:0">Nguyên tắc thần học của ứng dụng</h3><ol>
      <li>Kinh Thánh là thẩm quyền tối cao. Mỗi phân đoạn được giải thích theo văn mạch: bối cảnh, đối tượng, ý nghĩa, mục đích trong sách, chân lý thần học, áp dụng hợp lệ và <b>giới hạn áp dụng</b>.</li>
      <li>Phân biệt rõ: bản văn Kinh Thánh · giải thích của tài liệu nền · giáo lý chính thức C&amp;MA · đề nghị thực hành.</li>
      <li>Theo Tuyên tín C&amp;MA (điều 1.8), sự cứu chuộc của Chúa Giê-xu Christ có sự cung ứng cho sự chữa lành toàn diện; Hội Thánh cầu nguyện và xức dầu cho người bệnh (Gia-cơ 5:13-16).</li>
      <li>Không bao giờ hứa chắc chắn sự chữa lành thể xác; không quy lỗi bệnh tật cho người bệnh là thiếu đức tin hoặc do tội riêng; không khuyên bỏ điều trị y khoa; không dùng Kinh Thánh để gây áp lực.</li>
      <li>Nơi tài liệu nền không đủ căn cứ, ứng dụng ghi: “${NO_BASIS}”</li>
      <li>Toàn bộ nội dung ban đầu do AI soạn từ tài liệu nền và ở trạng thái <b>Chờ duyệt</b> cho đến khi Mục sư quản trị phê duyệt.</li></ol></div>
      <div class="card"><h3 style="margin-top:0">Nguồn tham khảo</h3><ul class="srcs">${Object.entries(C.sources).map(([k, s]) => `<li><b>${esc(s.short)}</b> <span class="small">[${esc(k)}]</span>${s.inProject === false ? ' <span class="badge pending">ngoài Project</span>' : ''}<br><span class="small">${esc(s.full)}${s.loc ? ' · ' + esc(s.loc) : ''}${s.note ? ' · ' + esc(s.note) : ''}</span></li>`).join('')}</ul>
      <p class="small">Trang “PDF tr.” là số trang của tệp PDF trong Project (không phải số trang in của sách).</p></div>
      <div class="card"><h3 style="margin-top:0">Quyền riêng tư</h3><p class="small">Thông tin người được thăm chỉ lưu trên thiết bị của người dùng, không gửi lên máy chủ nào. Chỉ ghi những gì cần cho chăm sóc mục vụ, và chỉ khi có sự đồng ý. Khi chia sẻ giữa Ban Thăm Viếng, hãy dùng tệp sao lưu có mật khẩu.</p></div>
      <p class="small">Phiên bản nội dung ${esc(C.meta.contentVersion)} · ${esc(C.meta.generated)}</p>`;
  });

  // ---------- Lock ----------
  async function lockIfNeeded() {
    const s = Store.settings(); if (!s.lockPinHash) return;
    const L = $('#lock'); L.hidden = false; $('#lockPin').value = ''; setTimeout(() => $('#lockPin').focus(), 50);
    await new Promise(res => {
      const tryIt = async () => { if (await Store.checkPin('lockPinHash', $('#lockPin').value.trim())) { L.hidden = true; res(); } else $('#lockMsg').textContent = 'Sai mã PIN.'; };
      $('#lockGo').onclick = tryIt; $('#lockPin').onkeydown = e => { if (e.key === 'Enter') tryIt(); };
    });
  }

  // ---------- Boot ----------
  async function boot() {
    applyFont();
    await lockIfNeeded();
    try { BASE = await (await fetch('data/content.json', { cache: 'no-cache' })).json(); }
    catch (e) { view.innerHTML = '<p class="empty">Không tải được nội dung. Hãy mở ứng dụng khi có Internet một lần để tải về dùng offline.</p>'; return; }
    buildContent();
    window.addEventListener('hashchange', render);
    window.addEventListener('beforeprint', () => $$('details').forEach(d => d.open = true));
    render(); remindOnOpen();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  boot();
})();
