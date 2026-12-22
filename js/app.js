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

  // ---------- Icons (inline SVG, stroke style) ----------
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
    dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/><path d="M12 7v6M9 10h6"/>',
    pray: '<path d="M12 3c-1 2-1 4 0 6"/><path d="M12 9 8 13v4l-3 4"/><path d="M12 9l4 4v4l3 4"/><path d="M8 17h8"/>',
    sunset: '<path d="M12 10V3"/><path d="m8 7 4-4 4 4"/><path d="M4.2 13.2l1.4 1.4M2 18h2M20 18h2M18.4 14.6l1.4-1.4M22 22H2"/><path d="M16 18a4 4 0 0 0-8 0"/>',
    family: '<circle cx="8" cy="6" r="2.5"/><circle cx="16" cy="6" r="2.5"/><path d="M4 21v-6a4 4 0 0 1 8 0v6"/><path d="M12 21v-6a4 4 0 0 1 8 0v6"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
    starFill: '<path fill="currentColor" d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 17v3h16v-3"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    textUp: '<path d="M4 18 9 6l5 12M5.7 14h6.6"/><path d="M18 8v6M15 11h6"/>',
    textDown: '<path d="M4 18 9 6l5 12M5.7 14h6.6"/><path d="M15 11h6"/>',
    clipboard: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h3"/>',
    file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cross: '<path d="M12 2.5v19M6.5 8h11"/>',
    bibleOpen: '<path d="M2.5 5.5C5 4.5 8.5 4.5 12 6.5c3.5-2 7-2 9.5-1v13c-2.5-1-6-1-9.5 1-3.5-2-7-2-9.5-1z"/><path d="M12 6.5v13"/><path d="M6.5 8.5v4M5 10h3"/>',
    hands: '<path d="M11.4 3.5C9.9 5 9.3 7.2 9.3 9.6v4.2l-3 3.1V21h5.1z"/><path d="M12.6 3.5c1.5 1.5 2.1 3.7 2.1 6.1v4.2l3 3.1V21h-5.1z"/>',
    church: '<path d="M12 2v5M10 4h4"/><path d="M6 21V11l6-4 6 4v10"/><path d="M3 21h18"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>'
  };
  const ic = (n, cls) => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  const initials = s => { const w = String(s || '').trim().split(/\s+/).filter(Boolean); if (!w.length) return '?'; return (w.length > 1 ? w[w.length - 2][0] + w[w.length - 1][0] : w[0].slice(0, 2)).toUpperCase(); };
  const emptyInner = (icon, title, text, action) => `<div class="ei">${ic(icon)}</div><b>${title}</b>${text ? `<span>${text}</span>` : ''}${action ? '<br>' + action : ''}`;
  const emptyState = (icon, title, text, action) => `<div class="empty">${emptyInner(icon, title, text, action)}</div>`;
  const searchBox = (ph, val, label) => `<div class="search-wrap">${ic('search')}<input class="search" id="q" type="search" placeholder="${ph}" aria-label="${label || ph}" value="${esc(val || '')}" autocomplete="off"></div>`;

  function toast(msg) {
    const t = $('#toast'); t.innerHTML = ic('checkCircle') + '<span></span>'; t.lastChild.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2800);
  }

  // ---------- Dialog (replaces confirm/prompt) ----------
  function ask(title, msg, opts) {
    opts = opts || {};
    const M = $('#modal'), inp = $('#modalInput'), ok = $('#modalOk'), cancel = $('#modalCancel');
    $('#modalTitle').textContent = title; $('#modalMsg').textContent = msg || '';
    inp.hidden = !opts.input; inp.value = ''; inp.placeholder = opts.placeholder || '';
    ok.textContent = opts.ok || 'Đồng ý'; ok.className = 'btn ' + (opts.danger ? 'danger solid' : 'primary');
    const prev = document.activeElement;
    M.hidden = false; setTimeout(() => (opts.input ? inp : (opts.danger ? cancel : ok)).focus(), 30);
    return new Promise(res => {
      const close = v => { M.hidden = true; ok.onclick = cancel.onclick = M.onclick = inp.onkeydown = document.onkeydown = null; if (prev && prev.focus) prev.focus(); res(v); };
      ok.onclick = () => close(opts.input ? inp.value : true);
      cancel.onclick = () => close(opts.input ? null : false);
      M.onclick = e => { if (e.target === M) close(opts.input ? null : false); };
      inp.onkeydown = e => { if (e.key === 'Enter') close(inp.value); };
      document.onkeydown = e => { if (e.key === 'Escape') close(opts.input ? null : false); };
    });
  }

  // ---------- Content merge (base + admin overrides + reviews) ----------
  function buildContent() {
    const c = JSON.parse(JSON.stringify(BASE));
    const ov = I18N.lang === 'en' ? [] : Store.all('overrides');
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

  // ---------- Navigation model ----------
  const NAV = [
    ['', [['dash', '#/', 'dash', 'Tổng quan']]],
    ['Thăm viếng', [
      ['hc', '#/tim', 'compass', 'Hoàn cảnh thăm viếng'],
      ['kt', '#/kinh-thanh', 'book', 'Kinh Thánh an ủi'],
      ['cn', '#/cau-nguyen', 'pray', 'Cầu nguyện cho người bệnh'],
      ['cuoi', '#/tim?g=C', 'sunset', 'Thăm viếng cuối đời'],
      ['gd', '#/tim?g=D', 'family', 'Gia đình & người chăm sóc']]],
    ['Chăm sóc mục vụ', [
      ['nguoi', '#/nguoi', 'users', 'Người được thăm'],
      ['ls', '#/lich-su', 'history', 'Lịch sử thăm viếng'],
      ['nl', '#/nhac-lich', 'calendar', 'Nhắc lịch'],
      ['yt', '#/yeu-thich', 'star', 'Yêu thích']]],
    ['Hệ thống', [
      ['qt', '#/quan-tri', 'shield', 'Quản trị nội dung'],
      ['cd', '#/cai-dat', 'settings', 'Cài đặt & sao lưu'],
      ['gt', '#/gioi-thieu', 'info', 'Nguyên tắc & nguồn']]]
  ];
  const NAVFLAT = {}; NAV.forEach(([, items]) => items.forEach(x => { NAVFLAT[x[0]] = x; }));
  const TABS = [['dash', '#/', 'dash', 'Tổng quan', ['dash']], ['hc', '#/tim', 'compass', 'Hoàn cảnh', ['hc', 'cuoi', 'gd', 'cn']], ['kt', '#/kinh-thanh', 'book', 'Kinh Thánh', ['kt']], ['ls', '#/lich-su', 'history', 'Thăm viếng', ['ls', 'nguoi', 'nl']]];
  function navKey(path, q) {
    if (path === '/') return 'dash';
    if (path === '/tim') return q.get('g') === 'C' ? 'cuoi' : q.get('g') === 'D' ? 'gd' : 'hc';
    let m = path.match(/^\/hc\/(.+)$/); if (m) { const s = sit(m[1]); return s && s.group === 'C' ? 'cuoi' : s && s.group === 'D' ? 'gd' : 'hc'; }
    if (/^\/(kinh-thanh|kt\/)/.test(path)) return 'kt';
    if (path === '/cau-nguyen') return 'cn';
    if (/^\/nguoi/.test(path)) return 'nguoi';
    if (/^\/(lich-su|tham\/)/.test(path)) return 'ls';
    if (path === '/nhac-lich') return 'nl';
    if (path === '/yeu-thich') return 'yt';
    if (/^\/quan-tri/.test(path)) return 'qt';
    if (path === '/cai-dat') return 'cd';
    if (path === '/gioi-thieu') return 'gt';
    return 'dash';
  }
  function dueItems() {
    const vs = Store.all('visits').filter(v => v.nextDate);
    const latest = {}; vs.forEach(v => { const k = v.personId || v.id; if (!latest[k] || latest[k].date < v.date) latest[k] = v; });
    return Object.values(latest).sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  }
  const dueSoon = () => { const lim = addDays(today(), 7); return dueItems().filter(v => v.nextDate <= lim); };
  let curKey = 'dash';
  function drawShell() {
    const due = dueSoon().length;
    $('#nav').innerHTML = NAV.map(([h, items]) => (h ? `<div class="nav-h">${h}</div>` : '') + items.map(([k, href, icon, label]) =>
      `<a href="${href}" data-k="${k}" class="${k === curKey ? 'on' : ''}" ${k === curKey ? 'aria-current="page"' : ''} title="${label}">${ic(icon)}<span class="lbl">${label}</span>${k === 'nl' && due ? `<span class="count">${due}</span>` : ''}</a>`).join('')).join('');
    const tabOn = TABS.find(t => t[4].includes(curKey));
    $('#tabbar').innerHTML = TABS.map(([k, href, icon, label, keys]) => `<a href="${href}" class="${keys.includes(curKey) ? 'on' : ''}">${ic(icon)}<span>${label}</span>${k === 'ls' && due ? `<span class="count">${due}</span>` : ''}</a>`).join('') +
      `<button type="button" id="tabMore" class="${tabOn ? '' : 'on'}" aria-label="Mở menu">${ic('menu')}<span>Thêm</span></button>`;
    $('#tabMore').onclick = openDrawer;
    const s = Store.settings();
    const who = s.visitor || 'Chưa đặt tên';
    const role = s.adminPinHash ? 'Quản trị viên' : 'Người thăm viếng';
    $('#profile').innerHTML = `<span class="av">${esc(initials(s.visitor || 'T V'))}</span><span class="who"><b>${esc(who)}</b><span>${role}</span></span>`;
    $('#profile').title = 'Tài khoản và cài đặt';
    $('#avatar').textContent = initials(s.visitor || 'T V');
    $('#bellDot').hidden = !due; $('#bellDot').textContent = due > 9 ? '9+' : due;
    $('#bellBtn').setAttribute('aria-label', 'Thông báo' + (due ? ` (${due} lịch thăm sắp đến)` : ''));
  }
  const shell = $('#shell');
  const isDesktop = () => window.matchMedia('(min-width:1024px)').matches;
  function openDrawer() { shell.classList.add('drawer'); $('#scrim').hidden = false; const a = $('#nav a.on') || $('#nav a'); if (a) a.focus(); }
  function closeDrawer() { shell.classList.remove('drawer'); $('#scrim').hidden = true; }
  if (localStorage.getItem('tv1:ui-collapsed') !== '0') shell.classList.add('collapsed');
  $('#menuBtn').onclick = () => { if (isDesktop()) { const c = shell.classList.toggle('collapsed'); localStorage.setItem('tv1:ui-collapsed', c ? '1' : '0'); } else openDrawer(); };
  $('#scrim').onclick = closeDrawer;

  // Notification popover
  function closeBell() { $('#bellPop').hidden = true; $('#bellBtn').setAttribute('aria-expanded', 'false'); }
  $('#bellBtn').onclick = e => {
    e.stopPropagation();
    const P = $('#bellPop'); if (!P.hidden) return closeBell();
    const t = today(), items = dueSoon();
    P.innerHTML = `<div class="popover-h"><span>Thông báo</span><span class="small">${items.length ? items.length + ' lịch trong 7 ngày' : ''}</span></div>` +
      (items.length ? `<ul>${items.slice(0, 8).map(v => { const per = Store.get('people', v.personId); const late = v.nextDate < t; return `<li><a href="#/tham/${v.id}">${dateChip(v.nextDate, late)}<span class="body"><b>${esc(per ? per.name : '(không tên)')}</b><br><span class="small">${late ? '<span class="err">Quá hạn</span> · ' : v.nextDate === t ? 'Hôm nay · ' : ''}${esc(v.followUp || 'Hẹn thăm tiếp theo')}</span></span></a></li>`; }).join('')}</ul>`
        : `<div class="empty"><div class="ei">${ic('bell')}</div><b>Không có lịch thăm sắp đến</b><span>Lịch hẹn trong 7 ngày tới sẽ hiện ở đây.</span></div>`) +
      `<div class="popover-f"><a href="#/nhac-lich">Xem tất cả lịch nhắc</a></div>`;
    P.hidden = false; $('#bellBtn').setAttribute('aria-expanded', 'true');
  };
  document.addEventListener('click', e => { if (!$('#bellPop').hidden && !e.target.closest('.pop-wrap')) closeBell(); });

  // Command palette search
  let palSel = 0;
  function openPalette() { $('#palette').hidden = false; $('#palQ').value = ''; drawPalette(); setTimeout(() => $('#palQ').focus(), 20); }
  function closePalette() { $('#palette').hidden = true; }
  function drawPalette() {
    const raw = $('#palQ').value.trim(), t = fold(raw);
    const groups = [];
    const pages = Object.values(NAVFLAT).filter(x => !t || fold(x[3]).includes(t)).slice(0, t ? 4 : 6).map(x => ({ href: x[1], icon: x[2], title: x[3] }));
    if (t) {
      const sits = C.situations.filter(s => fold([s.id, s.title, s.keywords, s.desc].join(' ')).includes(t)).slice(0, 8).map(s => ({ href: '#/hc/' + s.id, icon: 'compass', title: s.id + '. ' + s.title, sub: groupName(s.group) }));
      const pas = Object.values(C.passages).filter(p => fold(p.ref + ' ' + (p.genre || '')).includes(t)).slice(0, 5).map(p => ({ href: '#/kt/' + p.id, icon: 'book', title: p.ref, sub: p.genre }));
      const ppl = Store.all('people').filter(p => fold(p.name).includes(t)).slice(0, 5).map(p => ({ href: '#/nguoi/' + p.id, icon: 'user', title: p.name, sub: 'Người được thăm' }));
      if (sits.length) groups.push(['Hoàn cảnh', sits]);
      if (pas.length) groups.push(['Kinh Thánh', pas]);
      if (ppl.length) groups.push(['Người được thăm', ppl]);
    }
    if (pages.length) groups.push([t ? 'Trang' : 'Đi nhanh đến', pages]);
    let i = 0;
    $('#palRes').innerHTML = groups.map(([h, arr]) => `<li class="ph">${h}</li>` + arr.map(x => `<li><a href="${x.href}" data-i="${i}" class="${i++ === palSel ? 'sel' : ''}" role="option">${ic(x.icon)}<span><span>${esc(x.title)}</span>${x.sub ? `<span class="small">${esc(x.sub)}</span>` : ''}</span></a></li>`).join('')).join('')
      || `<li class="empty"><b>Không tìm thấy kết quả</b><span>Thử từ khóa khác, ví dụ: mổ, ung thư, Thi-thiên 23.</span></li>`;
  }
  $('#palIco').outerHTML = ic('search');
  $('#searchBtn').querySelector('.ico-slot').outerHTML = ic('search');
  $('#searchBtn').onclick = openPalette;
  $('#palClose').onclick = closePalette;
  $('#palette').onclick = e => { if (e.target.id === 'palette') closePalette(); if (e.target.closest('a')) closePalette(); };
  $('#palQ').oninput = () => { palSel = 0; drawPalette(); };
  $('#palQ').onkeydown = e => {
    const links = $$('#palRes a'); if (e.key === 'Escape') return closePalette();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % Math.max(links.length, 1); links.forEach((a, j) => a.classList.toggle('sel', j === palSel)); if (links[palSel]) links[palSel].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && links[palSel]) { e.preventDefault(); location.hash = links[palSel].getAttribute('href'); closePalette(); }
  };
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#palette').hidden ? openPalette() : closePalette(); }
    else if (e.key === 'Escape') { if (!$('#palette').hidden) closePalette(); closeBell(); closeDrawer(); }
  });
  $('#menuBtn').innerHTML = ic('sidebar'); $('#backBtn').innerHTML = ic('back'); $('#bellBtn').insertAdjacentHTML('afterbegin', ic('bell')); $('#gearBtn').innerHTML = ic('settings');
  $('#modalInput').hidden = true;
  function switchLang(l) { if (l === I18N.lang) return; I18N.set(l); location.reload(); }
  $$('#langSw button').forEach(b => { b.classList.toggle('on', b.dataset.l === I18N.lang); b.setAttribute('aria-pressed', b.dataset.l === I18N.lang); b.onclick = () => switchLang(b.dataset.l); });

  // ---------- Router ----------
  const routes = [];
  function route(pattern, fn) { routes.push([pattern, fn]); }
  function go(hash) { location.hash = hash; }
  let curPath = '/';
  function setTitle(t) {
    $('#pageTitle').textContent = t; document.title = t + ' – Thăm Viếng';
    const sec = NAVFLAT[curKey];
    const crumbs = [];
    if (curKey !== 'dash') crumbs.push(`<a href="#/">Tổng quan</a>`);
    if (sec && curKey !== 'dash' && sec[3] !== t) crumbs.push(`<a href="${sec[1]}">${esc(sec[3])}</a>`);
    $('#crumbs').innerHTML = crumbs.join('<span class="sep">/</span>');
    $('#backBtn').hidden = curPath === '/';
  }
  function layout(kind) { view.className = kind || ''; }
  function render() {
    stopSpeak(); closeDrawer(); closeBell();
    const h = decodeURIComponent(location.hash.slice(1) || '/');
    const [path, qs] = h.split('?');
    const q = new URLSearchParams(qs || '');
    curPath = path; curKey = navKey(path, q); drawShell(); layout('');
    for (const [pat, fn] of routes) {
      const m = path.match(pat);
      if (m) { fn(m, q); view.focus({ preventScroll: true }); if (!q.get('s')) window.scrollTo(0, 0); return; }
    }
    go('/');
  }
  $('#backBtn').onclick = () => history.length > 1 ? history.back() : go('/');

  // ---------- Dashboard ----------
  const MONTHS = ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'];
  function dateChip(iso, late) {
    const d = new Date(iso + 'T00:00:00');
    return `<span class="datechip ${late ? 'late' : iso === today() ? 'today' : ''}"><b>${d.getDate()}</b><span>${MONTHS[d.getMonth()]}</span></span>`;
  }
  function visitChart(visits) {
    const now = new Date(); const months = [];
    for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), label: MONTHS[d.getMonth()], n: 0 }); }
    visits.forEach(v => { const m = months.find(x => (v.date || '').startsWith(x.key)); if (m) m.n++; });
    const max = Math.max(4, ...months.map(m => m.n));
    const step = Math.ceil(max / 4); const top = step * 4;
    const narrow = window.innerWidth < 600, W = narrow ? 340 : 560, H = narrow ? 170 : 190, L = 28, B = 24, T = 18, bw = narrow ? 26 : 36, plotW = W - L - 8, slot = plotW / months.length;
    const y = v => T + (H - T - B) * (1 - v / top);
    const grid = [1, 2, 3, 4].map(k => `<line class="grid" x1="${L}" x2="${W - 8}" y1="${y(k * step)}" y2="${y(k * step)}"/><text class="ax" x="${L - 8}" y="${y(k * step) + 4}" text-anchor="end">${k * step}</text>`).join('');
    const bars = months.map((m, i) => {
      const cx = L + slot * i + slot / 2, x = cx - bw / 2, top = y(m.n), h = (H - B) - top;
      const r = Math.min(4, h);
      const path = m.n ? `<path class="bar" d="M${x},${H - B} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${H - B} Z"/>` : '';
      return `<g><title>${m.label}/${m.key.slice(0, 4)}: ${m.n} lần thăm</title><rect class="hit" x="${L + slot * i}" y="${T}" width="${slot}" height="${H - T}"/>${path}${m.n ? `<text class="val" x="${cx}" y="${top - 6}" text-anchor="middle">${m.n}</text>` : ''}<text class="ax" x="${cx}" y="${H - 6}" text-anchor="middle">${m.label}</text></g>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Số lần thăm viếng mỗi tháng trong 6 tháng gần nhất: ${months.map(m => m.label + ' ' + m.n).join(', ')}">${grid}<line class="base" x1="${L}" x2="${W - 8}" y1="${H - B}" y2="${H - B}"/>${bars}</svg>`;
  }
  route(/^\/$/, () => {
    setTitle('Tổng quan');
    const s = Store.settings(), t = today();
    const ppl = Store.all('people'), visits = Store.all('visits').sort((a, b) => b.date.localeCompare(a.date));
    const thisMonth = visits.filter(v => (v.date || '').slice(0, 7) === t.slice(0, 7)).length;
    const due = dueItems(), late = due.filter(v => v.nextDate < t).length, week = due.filter(v => v.nextDate >= t && v.nextDate <= addDays(t, 7)).length;
    const cnt = st => C.situations.filter(x => (x.status || 'cho-duyet') === st).length;
    const approved = cnt('da-duyet'), total = C.situations.length, pct = Math.round(approved / total * 100);
    const dstr = new Date().toLocaleDateString(I18N.lang === 'en' ? 'en-US' : 'vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const upcoming = due.slice(0, 4);
    const notes = [];
    if (!s.visitor) notes.push(['user', `Nhập tên người thăm viếng trong <a href="#/cai-dat">Cài đặt</a> để ghi nhận ai đã thăm khi Ban Thăm Viếng dùng chung dữ liệu.`]);
    if (ppl.length && (!s.lastBackup || s.lastBackup < addDays(t, -30))) notes.push(['download', `${s.lastBackup ? 'Lần sao lưu gần nhất: ' + fmtDate(s.lastBackup) + '.' : 'Chưa sao lưu dữ liệu.'} Nên <a href="#/cai-dat">tạo tệp sao lưu có mật khẩu</a>.`]);
    if (approved < total) notes.push(['shield', `${total - approved} hoàn cảnh chưa được Mục sư phê duyệt. <a href="#/quan-tri?f=cho-duyet">Xem danh sách</a>.`]);
    // Ban Thăm Viếng: người thăm viếng ghi trong các lần thăm (dữ liệu thật)
    const team = {}; visits.forEach(v => { const n = (v.by || '').trim(); if (n) team[n] = (team[n] || 0) + 1; });
    if (s.visitor && !team[s.visitor]) team[s.visitor] = 0;
    const teamArr = Object.entries(team).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const tones = ['#14243a', '#7b2d35', '#a8782a', '#2f5d46', '#2b4c7e', '#5a4632'];
    const tiles = [
      ['main', '#/tim', 'compass', 'THĂM VIẾNG NGƯỜI BỆNH', 'Bắt đầu'],
      ['', '#/tim?focus=1', 'search', 'TÌM THEO HOÀN CẢNH', total + ' hoàn cảnh'],
      ['', '#/kinh-thanh', 'bibleOpen', 'KINH THÁNH AN ỦI', Object.keys(C.passages).length + ' phân đoạn'],
      ['', '#/cau-nguyen', 'hands', 'CẦU NGUYỆN CHO NGƯỜI BỆNH', total + ' lời cầu nguyện'],
      ['', '#/tim?g=C', 'sunset', 'THĂM VIẾNG CUỐI ĐỜI', C.situations.filter(x => x.group === 'C').length + ' hoàn cảnh'],
      ['', '#/tim?g=D', 'family', 'GIA ĐÌNH VÀ NGƯỜI CHĂM SÓC', C.situations.filter(x => x.group === 'D').length + ' hoàn cảnh'],
      ['', '#/lich-su', 'history', 'LỊCH SỬ THĂM VIẾNG', visits.length + ' lần thăm']];
    const favN = Store.all('favorites').length;
    view.innerHTML = `
      <div class="hero">
        <div><h2>Bình an${s.visitor ? ', ' + esc(s.visitor) : ''}!</h2><p><span>${dstr.charAt(0).toUpperCase() + dstr.slice(1)}</span> · <span>Phục vụ người bệnh trong danh Chúa Giê-xu Christ</span></p></div>
        <div class="row"><a class="btn" href="#/tim?focus=1">${ic('search')}Tìm hoàn cảnh</a><a class="btn ok" href="#/tham/moi">${ic('plus')}Ghi lần thăm</a></div>
      </div>
      <div class="dash2">
        <div class="dcol">
          <div class="stat2">
            <a class="half" href="#/nguoi"><div class="lbl">Người được thăm</div><div class="big">${ppl.length}</div><div class="sub">${ppl.filter(p => p.consent).length} người đã đồng ý ghi nhận</div><span class="illus">${ic('users')}</span></a>
            <a class="half" href="#/lich-su"><div class="lbl">Lần thăm tháng này</div><div class="big">${thisMonth}</div><div class="sub">Tổng cộng ${visits.length} lần đã ghi</div><span class="illus">${ic('hands')}</span></a>
          </div>
          <div class="stat2">
            <a class="half" href="#/nhac-lich"><div class="lbl">Lịch hẹn 7 ngày tới</div><div class="big">${week}</div><div class="sub">${late ? `<span class="late">${late} lịch quá hạn</span>` : 'Không có lịch quá hạn'}</div><span class="illus">${ic('calendar')}</span></a>
            <a class="half" href="#/quan-tri"><div class="lbl">Nội dung đã duyệt</div><div class="big">${approved}<small> / ${total}</small></div><div class="slider" role="img" aria-label="${pct}% hoàn cảnh đã duyệt"><span style="left:${Math.max(2, pct)}%"></span></div><div class="sub">${cnt('cho-duyet')} chờ duyệt · ${cnt('can-sua')} cần sửa</div><span class="illus">${ic('shield')}</span></a>
          </div>
          <div class="qtiles">${tiles.map(([c, href, icon, b, pill]) => `<a class="qtile ${c}" href="${href}"><span class="qi">${ic(icon)}</span><b>${b}</b><span class="pill">${pill}</span></a>`).join('')}</div>
          <div class="dcard"><h3>Hoạt động thăm viếng 6 tháng gần nhất <a href="#/lich-su">Xem lịch sử</a></h3>
            ${visits.length ? visitChart(visits) : emptyState('history', 'Chưa có lần thăm nào được ghi', 'Sau mỗi lần thăm, bấm “Đánh dấu đã thăm” để theo dõi việc chăm sóc.', `<a class="btn" href="#/tham/moi">${ic('plus')}Ghi lần thăm đầu tiên</a>`)}</div>
        </div>
        <div class="dpanel">
          <div class="verse"><div class="vi">${ic('bibleOpen')}</div><q>Hãy mang lấy gánh nặng cho nhau, như vậy anh em sẽ làm trọn luật pháp của Đấng Cơ-đốc.</q><cite>Ga-la-ti 6:2</cite></div>
          <div class="dcard"><h3>Ban Thăm Viếng <a href="#/lich-su">Lịch sử</a></h3>
            ${teamArr.length ? `<div class="members">${teamArr.map(([n, k], i) => `<div class="member" title="${esc(n)}: ${k} lần thăm"><span class="mav" style="background:${tones[i % tones.length]}">${esc(initials(n))}</span><b>${esc(n)}</b><span>${k} lần</span></div>`).join('')}</div>`
              : `<p class="mini-empty">Tên người thăm viếng sẽ hiện ở đây sau khi ghi lần thăm. <a href="#/cai-dat">Nhập tên của anh/chị</a>.</p>`}</div>
          <div class="dcard"><h3>Lối tắt</h3>
            <div class="shortcuts">
              <a class="sc g" href="#/tham/moi">${ic('plus')}<b>Ghi lần thăm</b></a>
              <a class="sc" href="#/nhac-lich"><span class="cnt">${due.length}</span>${ic('calendar')}<b>Nhắc lịch</b></a>
              <a class="sc w" href="#/nguoi"><span class="cnt">${ppl.length}</span>${ic('users')}<b>Người được thăm</b></a>
              <a class="sc b" href="#/yeu-thich"><span class="cnt">${favN}</span>${ic('star')}<b>Yêu thích</b></a>
            </div></div>
          <div class="dcard"><h3>Lịch thăm sắp tới <a href="#/nhac-lich">Tất cả</a></h3>
            ${upcoming.length ? `<ul class="mini-list">${upcoming.map(v => { const per = Store.get('people', v.personId); const isLate = v.nextDate < t; return `<li><a class="item" href="#/tham/${v.id}">${dateChip(v.nextDate, isLate)}<span class="body"><b>${esc(per ? per.name : '(không tên)')}</b><span>${isLate ? 'Quá hạn · ' : v.nextDate === t ? 'Hôm nay · ' : ''}${esc(v.followUp || 'Hẹn thăm tiếp theo')}</span></span></a></li>`; }).join('')}</ul>`
              : `<p class="mini-empty">Chưa có lịch hẹn. Khi ghi lần thăm, chọn ngày hẹn tiếp theo để được nhắc.</p>`}</div>
          <div class="dcard"><h3>Thăm viếng gần đây <a href="#/lich-su">Tất cả</a></h3>
            ${visits.length ? `<ul class="mini-list">${visits.slice(0, 4).map(v => { const per = Store.get('people', v.personId); const st = (v.situationIds || []).map(id => sit(id) && sit(id).title).filter(Boolean)[0]; return `<li><a class="item" href="#/tham/${v.id}"><span class="num round">${esc(initials(per ? per.name : '?'))}</span><span class="body"><b>${esc(per ? per.name : '(không tên)')}</b><span>${fmtDate(v.date)}${st ? ' · ' + esc(st) : ''}</span></span></a></li>`; }).join('')}</ul>`
              : `<p class="mini-empty">Chưa có dữ liệu. <a href="#/nguoi/moi">Thêm người được thăm</a>.</p>`}</div>
          ${notes.length ? `<div class="dcard"><h3>Cần lưu ý</h3>${notes.map(([i, h]) => `<div class="notice" style="margin:8px 0">${ic(i)}<span>${h}</span></div>`).join('')}</div>` : ''}
        </div>
      </div>
      <p class="small" style="margin-top:24px">${esc(C.meta.reviewNote)}</p>`;
  });

  // ---------- Situation search ----------
  route(/^\/tim$/, (m, q) => {
    const g = q.get('g') || '';
    setTitle(g ? groupName(g) : 'Hoàn cảnh thăm viếng');
    view.innerHTML = `
      <div class="page-head"><p>Chọn hoàn cảnh của người bệnh để mở hướng dẫn đầy đủ: Kinh Thánh, ý nghĩa bản văn, lời khích lệ, hướng dẫn và mẫu cầu nguyện.</p></div>
      ${searchBox('Gõ từ khóa: mổ, ung thư, sợ chết, chăm sóc…', q.get('q'), 'Tìm hoàn cảnh')}
      <div class="chips" id="chips" role="group" aria-label="Lọc theo nhóm">
        <button class="chip ${!g ? 'on' : ''}" data-g="" aria-pressed="${!g}">Tất cả <span class="n">${C.situations.length}</span></button>
        ${C.groups.map(x => `<button class="chip ${g === x.id ? 'on' : ''}" data-g="${x.id}" aria-pressed="${g === x.id}">${x.id}. ${esc(x.name)} <span class="n">${C.situations.filter(s => s.group === x.id).length}</span></button>`).join('')}
      </div>
      <p class="resultinfo" id="info" aria-live="polite"></p>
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
      $('#info').textContent = list.length + ' hoàn cảnh' + (words.length ? ' phù hợp với “' + $('#q').value.trim() + '”' : '');
      let last = '';
      $('#res').innerHTML = list.map(s => {
        const head = s.group !== last ? `<li class="grp-h">${s.group}. ${esc(groupName(s.group))}</li>` : '';
        last = s.group;
        return head + `<li><a href="#/hc/${s.id}"><span class="num">${esc(s.id)}</span><span class="body"><strong>${esc(s.title)}</strong><span class="small">${esc(s.desc)}</span></span></a></li>`;
      }).join('') || `<li class="empty">${emptyInner('search', 'Không tìm thấy hoàn cảnh phù hợp', 'Thử từ khóa khác hoặc chọn “Tất cả”.')}</li>`;
    };
    $('#q').oninput = draw;
    $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; grp = b.dataset.g; $$('.chip').forEach(c => { c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', c === b); }); setTitle(grp ? groupName(grp) : 'Hoàn cảnh thăm viếng'); draw(); };
    draw();
    if (q.get('focus')) $('#q').focus();
  });
  // ---------- Guide screen ----------
  function passageBlock(pp, why, idx) {
    const p = C.passages[pp];
    if (!p) return `<div class="card"><b>Phân đoạn “${esc(pp)}” không có trong thư viện.</b></div>`;
    const verses = (p.segs || []).map(sg => `<p>${sg.verses.map(v => `<sup>${sg.ch}:${v.v}</sup>${esc(v.t)}`).join(' ')}</p>`).join('');
    return `<div class="card">
      <div class="ref"><span class="idx">${idx}</span>${esc(p.ref)} <span class="small">· ${esc(p.genre || '')}</span></div>
      <div class="scripture" data-speak>${verses || esc(p.text || '')}</div>
      <p class="why"><b>Vì sao phù hợp với hoàn cảnh này:</b> ${esc(why)}</p>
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
      <p class="limits"><b>Giới hạn áp dụng, điều phân đoạn KHÔNG hứa hoặc KHÔNG khẳng định:</b> ${esc(p.limits || NO_BASIS)}</p>
      <p class="small"><b>Mức cơ sở:</b> ${esc(p.basis || '')}</p>
      <p class="small"><b>Nguồn:</b> ${(p.sources || []).map(s => esc((C.sources[s.src] || {}).short || s.src) + (s.loc ? ' (' + esc(s.loc) + ')' : '')).join('; ')}</p>
      </div></details>`;
  }
  const fill = t => personName ? String(t).replace(/\[(tên|name)\]/g, personName) : String(t);

  route(/^\/hc\/([\w-]+)$/, (m, q) => {
    const s = sit(m[1]); if (!s) return go('/tim');
    setTitle(s.title); layout('read');
    const fav = Store.isFav('s:' + s.id);
    const secs = [['hc', 'Hoàn cảnh'], ['kt', 'Kinh Thánh'], ['yn', 'Ý nghĩa bản văn'], ['kl', 'Lời khích lệ'], ['hd', 'Hướng dẫn cầu nguyện'], ['cn', 'Mẫu cầu nguyện'], ['kt2', 'Kết thúc thăm viếng']];
    view.innerHTML = `
      ${I18N.lang === 'en' ? `<div class="notice">${ic('info')}<span>Nội dung tiếng Anh do AI dịch từ bản tiếng Việt, đang chờ Mục sư duyệt. Kinh Thánh: bản King James (KJV).</span></div>` : ''}
      <div class="guide-head">
        <div class="meta"><span class="grp">${s.group}. ${esc(groupName(s.group))} · Hoàn cảnh ${esc(s.id)}</span>${badge(s.status)}</div>
        <div class="gh-row"><div><h2>${esc(s.title)}</h2>
        <p>${esc(s.desc)}</p></div>
        <a class="btn ok noprint" href="#/tham/moi?hc=${s.id}">${ic('check')}Đánh dấu đã thăm</a></div>
      </div>
      <div class="toolbar noprint" role="toolbar" aria-label="Công cụ">
        <button class="btn" id="fsDown" aria-label="Giảm cỡ chữ" title="Giảm cỡ chữ">${ic('textDown')}</button>
        <button class="btn" id="fsUp" aria-label="Tăng cỡ chữ" title="Tăng cỡ chữ">${ic('textUp')}</button>
        <span class="sep"></span>
        <button class="btn" id="speakBtn">${ic('volume')}<span>Đọc</span></button>
        <button class="btn" id="copyPrayer">${ic('copy')}Chép lời cầu nguyện</button>
        <button class="btn ${fav ? 'on' : ''}" id="favBtn" aria-pressed="${fav}">${ic(fav ? 'starFill' : 'star')}<span>${fav ? 'Đã lưu' : 'Yêu thích'}</span></button>
        <button class="btn" id="printBtn">${ic('printer')}In / PDF</button>
        <button class="btn" id="shareBtn">${ic('share')}Chia sẻ</button>
      </div>
      <nav class="toc noprint" aria-label="Các phần">${secs.map((x, i) => `<a href="#/hc/${s.id}?s=${x[0]}" data-s="${x[0]}">${i + 1}. ${x[1]}</a>`).join('')}</nav>
      <div class="nameline noprint"><label for="pn">${ic('user')} Tên người bệnh <span class="opt">(tùy chọn, không lưu)</span></label><input id="pn" type="text" placeholder="vd: chị Lan" value="${esc(personName)}"></div>

      <section class="sec" id="sec-hc"><h2><span class="n">1</span>Hoàn cảnh</h2>
        <div class="card"><dl class="facts">
          <dt>Tên hoàn cảnh</dt><dd><strong>${esc(s.title)}</strong></dd>
          <dt>Mô tả ngắn</dt><dd>${esc(s.desc)}</dd>
          <dt>Nhu cầu thuộc linh chính</dt><dd>${esc(s.need)}</dd>
          <dt>Mục tiêu của lần thăm viếng</dt><dd>${esc(s.goal)}</dd>
        </dl>${s.caution ? `<div class="caution">${ic('alert')}<span><b>Lưu ý cho người thăm viếng:</b> ${esc(s.caution)}</span></div>` : ''}</div>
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
    $('#favBtn').onclick = () => { const on = Store.toggleFav('s:' + s.id, s.title); setFavBtn(on); toast(on ? 'Đã lưu vào Yêu thích.' : 'Đã bỏ khỏi Yêu thích.'); };
    $('#printBtn').onclick = () => { $$('details').forEach(d => d.open = true); window.print(); };
    $('#shareBtn').onclick = () => shareGuide(s);
    const sec = q.get('s'); if (sec) { const el = $('#sec-' + sec); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 30); }
    watchToc();
  });
  function setFavBtn(on) { const b = $('#favBtn'); b.innerHTML = ic(on ? 'starFill' : 'star') + `<span>${on ? 'Đã lưu' : 'Yêu thích'}</span>`; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  let tocObs = null;
  function watchToc() {
    if (tocObs) tocObs.disconnect();
    if (!('IntersectionObserver' in window)) return;
    tocObs = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { const id = e.target.id.replace('sec-', ''); $$('.toc a').forEach(a => a.classList.toggle('on', a.dataset.s === id)); } }); }, { rootMargin: '-35% 0px -60% 0px' });
    $$('.sec[id^=sec-]').forEach(el => tocObs.observe(el));
  }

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
  function applyFont() { document.documentElement.style.setProperty('--fs', (17 * Store.settings().fontScale).toFixed(1) + 'px'); }
  function setFont(d) { const s = Store.settings(); const f = Math.min(1.8, Math.max(0.8, Math.round((s.fontScale + d) * 10) / 10)); Store.saveSettings({ fontScale: f }); applyFont(); toast('Cỡ chữ: ' + Math.round(f * 100) + '%'); }
  let speaking = null;
  function stopSpeak() { if (window.speechSynthesis) speechSynthesis.cancel(); if (speaking) { speaking.innerHTML = ic('volume') + '<span>Đọc</span>'; speaking.classList.remove('on'); speaking = null; } }
  function toggleSpeak(text, btn) {
    if (!('speechSynthesis' in window)) return toast('Thiết bị không hỗ trợ đọc nội dung.');
    if (speaking) return stopSpeak();
    const voices = speechSynthesis.getVoices();
    const EN = I18N.lang === 'en';
    const vi = voices.find(v => EN ? /^en/i.test(v.lang) : /^vi/i.test(v.lang));
    if (!vi && voices.length) toast(EN ? 'Thiết bị chưa cài giọng đọc tiếng Anh; có thể vào Cài đặt hệ thống để thêm.' : 'Thiết bị chưa cài giọng đọc tiếng Việt; có thể vào Cài đặt hệ thống để thêm.');
    // Split long text into chunks: some engines stop after ~200 chars.
    const parts = text.replace(/\s+/g, ' ').match(/[^.!?;:]+[.!?;:]*/g) || [text];
    speaking = btn; btn.innerHTML = ic('stop') + '<span>Dừng đọc</span>'; btn.classList.add('on');
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p.trim()); u.lang = EN ? 'en-US' : 'vi-VN'; if (vi) u.voice = vi; u.rate = 0.92;
      if (i === parts.length - 1) u.onend = () => stopSpeak();
      speechSynthesis.speak(u);
    });
  }

  // ---------- Bible library ----------
  route(/^\/kinh-thanh$/, () => {
    setTitle('Kinh Thánh an ủi', true);
    const ids = Object.keys(C.passages);
    view.innerHTML = `<div class="page-head"><p>Mỗi phân đoạn có bối cảnh, ý nghĩa, chân lý thần học, áp dụng và giới hạn áp dụng, kèm nguồn trong tài liệu nền.</p></div>
      ${searchBox('Tìm sách, câu hoặc chủ đề…', '', 'Tìm phân đoạn')}
      <p class="resultinfo" id="info" style="margin-top:12px" aria-live="polite"></p>
      <ul class="list" id="res"></ul>`;
    const draw = () => {
      const t = fold($('#q').value); 
      const list = ids.map(id => C.passages[id]).filter(p => !t || fold(p.ref + ' ' + p.genre + ' ' + p.meaning + ' ' + passageText(p)).includes(t));
      $('#info').textContent = list.length + ' phân đoạn';
      $('#res').innerHTML = list.map(p => `<li><a href="#/kt/${p.id}"><span class="num">${ic('book')}</span><span class="body"><strong>${esc(p.ref)}</strong> ${p.status ? badge(p.status) : ''}<span class="small">${esc(p.meaning)}</span></span></a></li>`).join('')
        || `<li class="empty"><b>Không tìm thấy phân đoạn phù hợp</b><span>Thử tên sách, ví dụ: Thi-thiên, Gia-cơ.</span></li>`;
    };
    $('#q').oninput = draw; draw();
  });
  route(/^\/kt\/([\w-]+)$/, (m) => {
    const p = C.passages[m[1]]; if (!p) return go('/kinh-thanh');
    setTitle(p.ref); layout('read');
    const used = C.situations.filter(s => s.passages.some(x => x.pid === p.id));
    const fav = Store.isFav('p:' + p.id);
    view.innerHTML = `<div class="toolbar noprint" role="toolbar" aria-label="Công cụ"><button class="btn" id="fsDown" aria-label="Giảm cỡ chữ" title="Giảm cỡ chữ">${ic('textDown')}</button><button class="btn" id="fsUp" aria-label="Tăng cỡ chữ" title="Tăng cỡ chữ">${ic('textUp')}</button><span class="sep"></span><button class="btn" id="speakBtn">${ic('volume')}<span>Đọc</span></button><button class="btn ${fav ? 'on' : ''}" id="favBtn" aria-pressed="${fav}">${ic(fav ? 'starFill' : 'star')}<span>${fav ? 'Đã lưu' : 'Yêu thích'}</span></button><button class="btn" id="printBtn">${ic('printer')}In / PDF</button></div>
      <div class="card"><div class="ref" style="margin-bottom:2px">${esc(p.ref)} ${p.status ? badge(p.status) : ''}</div><div class="small" style="margin-bottom:12px">${esc(p.genre)}</div>
      <div class="scripture" data-speak>${(p.segs || []).map(sg => `<p>${sg.verses.map(v => `<sup>${sg.ch}:${v.v}</sup>${esc(v.t)}`).join(' ')}</p>`).join('') || esc(p.text || '')}</div></div>
      ${meaningBlock(p.id).replace('<details>', '<details open>')}
      <div class="section-title"><h3>Dùng trong các hoàn cảnh</h3><span class="small">${used.length} hoàn cảnh</span></div><ul class="list">${used.map(s => `<li><a href="#/hc/${s.id}"><span class="num">${s.id}</span><span class="body"><strong>${esc(s.title)}</strong><span class="small">${esc(groupName(s.group))}</span></span></a></li>`).join('') || '<li class="empty">Chưa gắn với hoàn cảnh nào.</li>'}</ul>`;
    $('#fsUp').onclick = () => setFont(+0.1); $('#fsDown').onclick = () => setFont(-0.1);
    $('#speakBtn').onclick = () => toggleSpeak($$('[data-speak]').map(e => e.innerText).join('. '), $('#speakBtn'));
    $('#favBtn').onclick = () => { const on = Store.toggleFav('p:' + p.id, p.ref); setFavBtn(on); toast(on ? 'Đã lưu vào Yêu thích.' : 'Đã bỏ khỏi Yêu thích.'); };
    $('#printBtn').onclick = () => { $$('details').forEach(d => d.open = true); window.print(); };
  });

  // ---------- Prayers ----------
  route(/^\/cau-nguyen$/, () => {
    setTitle('Cầu nguyện cho người bệnh');
    view.innerHTML = `<div class="page-head"><p>Mỗi hoàn cảnh có lời cầu nguyện riêng. Chọn một hoàn cảnh để mở thẳng phần Mẫu cầu nguyện.</p></div>
      <div class="card"><div class="card-h"><h3>Nguyên tắc khi cầu nguyện cho người bệnh</h3></div><ul style="margin:0;padding-left:1.2rem">
      <li>Cầu xin sự chữa lành với lòng tin cậy, như Gia-cơ 5 dạy và Tuyên tín C&amp;MA xác nhận, nhưng <b>không tuyên bố chắc chắn</b> người bệnh sẽ lành.</li>
      <li>Không bao giờ nói hoặc ngụ ý người bệnh chưa lành vì thiếu đức tin hay vì tội riêng.</li>
      <li>Cầu nguyện cho bác sĩ và việc điều trị; dùng thuốc men là nhận lấy ơn Chúa ban (Grudem, ch. 53).</li>
      <li>Ngắn gọn, nhẹ nhàng, phù hợp sức của người bệnh; phó thác mọi sự cho ý muốn tốt lành của Chúa.</li></ul></div>
      ${C.groups.map(g => `<div class="section-title"><h3>${g.id}. ${esc(g.name)}</h3><span class="small">${C.situations.filter(s => s.group === g.id).length} hoàn cảnh</span></div><ul class="list">${C.situations.filter(s => s.group === g.id).map(s => `<li><a href="#/hc/${s.id}?s=cn"><span class="num">${s.id}</span><span class="body"><strong>${esc(s.title)}</strong></span></a></li>`).join('')}</ul>`).join('')}`;
  });

  // ---------- People ----------
  function addDays(iso, n) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  route(/^\/nguoi$/, () => {
    setTitle('Người được thăm');
    const ppl = Store.all('people').sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    view.innerHTML = `<div class="page-head"><p>Chỉ ghi những thông tin cần cho việc chăm sóc mục vụ. Dữ liệu lưu trên thiết bị này; xem <a href="#/cai-dat">Cài đặt</a> để sao lưu có mật khẩu.</p><a class="btn primary" href="#/nguoi/moi">${ic('plus')}Thêm người</a></div>
      ${ppl.length ? searchBox('Lọc theo tên…', '', 'Lọc danh sách') + '<div style="height:12px"></div>' : ''}
      <ul class="list" id="res">${ppl.map(p => { const vs = Store.all('visits').filter(v => v.personId === p.id).sort((a, b) => b.date.localeCompare(a.date)); return `<li><a href="#/nguoi/${p.id}"><span class="num round">${esc(initials(p.name))}</span><span class="body"><strong>${esc(p.name)}</strong><span class="small">${vs.length} lần thăm${vs[0] ? ' · gần nhất ' + fmtDate(vs[0].date) : ''}${p.situationId && sit(p.situationId) ? ' · ' + esc(sit(p.situationId).title) : ''}</span></span>${p.consent ? '' : '<span class="badge pending" title="Chưa ghi nhận sự đồng ý">chưa đồng ý</span>'}</a></li>`; }).join('') || `<li class="empty">${emptyInner('users', 'Chưa có ai trong danh sách', 'Thêm người được thăm để theo dõi các lần thăm và lịch hẹn.', `<a class="btn primary" href="#/nguoi/moi">${ic('plus')}Thêm người đầu tiên</a>`)}</li>`}</ul>`;
    if ($('#q')) $('#q').oninput = () => { const t = fold($('#q').value); $$('#res li').forEach(li => { li.hidden = !!t && !fold(li.textContent).includes(t); }); };
  });
  route(/^\/nguoi\/([\w-]+)$/, (m) => {
    const isNew = m[1] === 'moi';
    const p = isNew ? { name: '', phone: '', address: '', situationId: '', notes: '', consent: false } : Store.get('people', m[1]);
    if (!p) return go('/nguoi');
    setTitle(isNew ? 'Thêm người được thăm' : p.name, true); layout('read');
    const vs = isNew ? [] : Store.all('visits').filter(v => v.personId === p.id).sort((a, b) => b.date.localeCompare(a.date));
    view.innerHTML = `<form id="f" class="card" novalidate>
      <div class="card-h"><h3>${isNew ? 'Thông tin người được thăm' : 'Thông tin'}</h3>${!isNew ? (p.consent ? '<span class="badge approved">Đã đồng ý ghi nhận</span>' : '<span class="badge pending">Chưa ghi nhận đồng ý</span>') : ''}</div>
      <div class="form-grid">
      <div><label for="name">Họ tên hoặc tên gọi *</label><input id="name" type="text" required value="${esc(p.name)}" aria-describedby="nameErr"><div class="field-err" id="nameErr" hidden>Vui lòng nhập tên.</div></div>
      <div><label for="phone">Điện thoại liên lạc <span class="opt">(tùy chọn)</span></label><input id="phone" type="tel" value="${esc(p.phone)}"></div>
      <div class="full"><label for="address">Nơi thăm <span class="opt">(nhà, bệnh viện, khoa, phòng – tùy chọn)</span></label><input id="address" type="text" value="${esc(p.address)}"></div>
      <div class="full"><label for="sit">Hoàn cảnh hiện tại</label><select id="sit"><option value="">– Chọn –</option>${C.situations.map(s => `<option value="${s.id}" ${String(p.situationId) === String(s.id) ? 'selected' : ''}>${s.id}. ${esc(s.title)}</option>`).join('')}</select></div>
      <div class="full"><label for="notes">Ghi chú mục vụ <span class="opt">(nhu cầu cầu nguyện, gia đình)</span></label><textarea id="notes" placeholder="Không ghi chi tiết chẩn đoán y khoa nếu không thật cần thiết.">${esc(p.notes)}</textarea></div>
      </div>
      <label class="check" style="margin-top:16px"><input id="consent" type="checkbox" ${p.consent ? 'checked' : ''}> Người này (hoặc gia đình) đã đồng ý cho Hội Thánh ghi nhận thông tin để chăm sóc.</label>
      <div class="form-actions"><button class="btn primary" type="submit">${ic('check')}Lưu</button>${!isNew ? `<a class="btn ok" href="#/tham/moi?p=${p.id}">${ic('plus')}Ghi lần thăm</a><span class="spacer"></span><button class="btn danger" type="button" id="del">${ic('trash')}Xóa</button>` : `<a class="btn ghost" href="#/nguoi">Hủy</a>`}</div>
    </form>
    ${!isNew ? `<div class="section-title"><h3>Lịch sử thăm viếng</h3><span class="small">${vs.length} lần</span></div>${visitList(vs)}` : ''}`;
    $('#name').oninput = () => { $('#name').classList.remove('invalid'); $('#nameErr').hidden = true; };
    $('#f').onsubmit = async e => {
      e.preventDefault();
      if (!$('#name').value.trim()) { $('#name').classList.add('invalid'); $('#nameErr').hidden = false; $('#name').focus(); return; }
      if (!$('#consent').checked && !(await ask('Chưa ghi nhận sự đồng ý', 'Người này (hoặc gia đình) chưa được đánh dấu là đã đồng ý cho Hội Thánh ghi nhận thông tin. Vẫn lưu?', { ok: 'Vẫn lưu' }))) return;
      const rec = Object.assign(isNew ? {} : { id: p.id }, { name: $('#name').value.trim(), phone: $('#phone').value.trim(), address: $('#address').value.trim(), situationId: $('#sit').value, notes: $('#notes').value.trim(), consent: $('#consent').checked });
      const r = Store.put('people', rec); toast('Đã lưu.'); go('/nguoi/' + r.id);
    };
    if (!isNew) $('#del').onclick = async () => { if (await ask('Xóa người này?', 'Thông tin của người này sẽ bị xóa. Các lần thăm vẫn được giữ lại nhưng không còn tên.', { ok: 'Xóa', danger: true })) { Store.remove('people', p.id); toast('Đã xóa.'); go('/nguoi'); } };
  });

  // ---------- Visits ----------
  function visitList(vs, emptyAction) {
    return `<ul class="list">${vs.map(v => { const per = Store.get('people', v.personId); const sts = (v.situationIds || []).map(id => sit(id) ? esc(sit(id).title) : '').filter(Boolean).join(', '); return `<li><a href="#/tham/${v.id}">${dateChip(v.date)}<span class="body"><strong>${esc(per ? per.name : '(không tên)')}</strong><span class="small">${sts || 'Chưa chọn hoàn cảnh'}${v.by ? ' · thăm bởi ' + esc(v.by) : ''}</span></span>${v.nextDate ? `<span class="badge neutral" title="Hẹn thăm tiếp theo">hẹn ${fmtDate(v.nextDate)}</span>` : ''}</a></li>`; }).join('')
      || `<li class="empty">${emptyInner('history', 'Chưa có lần thăm nào', 'Sau mỗi lần thăm, ghi lại để Ban Thăm Viếng tiếp tục chăm sóc.', emptyAction === false ? '' : `<a class="btn primary" href="#/tham/moi">${ic('plus')}Ghi lần thăm</a>`)}</li>`}</ul>`;
  }
  route(/^\/lich-su$/, () => {
    setTitle('Lịch sử thăm viếng');
    const vs = Store.all('visits').sort((a, b) => b.date.localeCompare(a.date));
    view.innerHTML = `<div class="page-head"><p>Mọi lần thăm đã ghi trên thiết bị này, mới nhất ở trên.</p><div class="row"><a class="btn" href="#/nhac-lich">${ic('calendar')}Nhắc lịch</a><a class="btn primary" href="#/tham/moi">${ic('plus')}Ghi lần thăm</a></div></div>
      ${vs.length ? searchBox('Lọc theo tên, hoàn cảnh, người thăm…', '', 'Lọc lần thăm') + '<p class="resultinfo" id="info" style="margin-top:12px"></p>' : ''}<div id="res">${visitList(vs)}</div>`;
    const info = () => { if ($('#info')) $('#info').textContent = $$('#res li:not(.empty)').length + ' lần thăm'; };
    info();
    if ($('#q')) $('#q').oninput = () => { const t = fold($('#q').value); $('#res').innerHTML = visitList(vs.filter(v => { const per = Store.get('people', v.personId); return fold([per && per.name, v.by, (v.situationIds || []).map(id => sit(id) && sit(id).title).join(' '), v.prayerNeeds, v.followUp].join(' ')).includes(t); }), false); info(); };
  });
  route(/^\/tham\/([\w-]+)$/, (m, q) => {
    const isNew = m[1] === 'moi';
    const v = isNew ? { date: today(), personId: q.get('p') || '', situationIds: q.get('hc') ? [q.get('hc')] : [], prayerNeeds: '', shared: '', followUp: '', nextDate: '', by: Store.settings().visitor } : Store.get('visits', m[1]);
    if (!v) return go('/lich-su');
    if (isNew && v.situationIds.length && !v.shared) { const s = sit(v.situationIds[0]); if (s) v.shared = 'Kinh Thánh: ' + s.passages.map(x => (C.passages[x.pid] || {}).ref).join('; ') + '. Đã cầu nguyện theo hướng dẫn hoàn cảnh “' + s.title + '”.'; }
    setTitle(isNew ? 'Ghi lần thăm viếng' : 'Lần thăm ' + fmtDate(v.date)); layout('read');
    const ppl = Store.all('people').sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    view.innerHTML = `<form id="f" novalidate>
      <div class="card"><div class="card-h"><h3>Thông tin lần thăm</h3></div>
      <div class="form-grid">
        <div class="full"><label for="person">Người được thăm *</label>
        <select id="person" aria-describedby="personErr"><option value="">– Chọn –</option>${ppl.map(p => `<option value="${p.id}" ${p.id === v.personId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}<option value="__new">+ Thêm người mới…</option></select>
        <div class="field-err" id="personErr" hidden>Vui lòng chọn người được thăm.</div>
        <div id="newPerson" hidden><label for="np">Tên người mới *</label><input id="np" type="text"><label class="check" style="margin-top:12px"><input id="npc" type="checkbox"> Đã được đồng ý ghi nhận thông tin.</label></div></div>
        <div><label for="date">Ngày thăm *</label><input id="date" type="date" required value="${esc(v.date)}"></div>
        <div><label for="by">Người thăm viếng</label><input id="by" type="text" value="${esc(v.by)}"></div>
      </div></div>
      <div class="card"><div class="card-h"><h3>Hoàn cảnh</h3><span class="small" id="sitCount"></span></div>
        <div class="search-wrap">${ic('search')}<input class="search" id="sitQ" type="search" placeholder="Lọc hoàn cảnh…" aria-label="Lọc hoàn cảnh" autocomplete="off"></div>
        <div class="sel-list" style="margin-top:8px">${C.situations.map(s => `<label class="check"><input type="checkbox" name="sit" value="${s.id}" ${(v.situationIds || []).map(String).includes(String(s.id)) ? 'checked' : ''}> ${s.id}. ${esc(s.title)}</label>`).join('')}</div>
      </div>
      <div class="card"><div class="card-h"><h3>Ghi chú mục vụ</h3></div>
        <label for="needs" style="margin-top:0">Nhu cầu cầu nguyện</label><textarea id="needs">${esc(v.prayerNeeds)}</textarea>
        <label for="shared">Nội dung đã chia sẻ</label><textarea id="shared">${esc(v.shared)}</textarea>
        <label for="fu">Nhu cầu cần tiếp tục chăm sóc</label><textarea id="fu">${esc(v.followUp)}</textarea>
        <p class="small" style="margin-bottom:0">Không ghi chi tiết chẩn đoán y khoa nếu không thật cần thiết.</p>
      </div>
      <div class="card"><div class="card-h"><h3>Hẹn lần thăm tiếp theo</h3></div>
        <div class="row"><input id="next" type="date" value="${esc(v.nextDate)}" style="flex:1;min-width:180px" aria-label="Ngày hẹn thăm tiếp theo"><button type="button" class="btn sm" data-d="7">+1 tuần</button><button type="button" class="btn sm" data-d="14">+2 tuần</button><button type="button" class="btn sm" data-d="30">+1 tháng</button><button type="button" class="btn sm ghost" id="clearNext">Bỏ hẹn</button></div>
      </div>
      <div class="form-actions" style="border:0;margin-top:8px;padding-top:0"><button class="btn primary" type="submit">${ic('check')}Lưu lần thăm</button>${!isNew ? `<button class="btn" type="button" id="ics">${ic('calendar')}Thêm vào lịch</button><span class="spacer"></span><button class="btn danger" type="button" id="del">${ic('trash')}Xóa</button>` : `<a class="btn ghost" href="#/lich-su">Hủy</a>`}</div>
    </form>`;
    const cnt = () => { const n = $$('input[name=sit]:checked').length; $('#sitCount').textContent = n ? 'Đã chọn ' + n : 'Có thể chọn nhiều'; };
    cnt(); $$('input[name=sit]').forEach(i => i.onchange = cnt);
    $('#sitQ').oninput = () => { const t = fold($('#sitQ').value); $$('.sel-list .check').forEach(l => { l.hidden = !!t && !fold(l.textContent).includes(t); }); };
    $('#person').onchange = () => { $('#newPerson').hidden = $('#person').value !== '__new'; $('#person').classList.remove('invalid'); $('#personErr').hidden = true; };
    $$('[data-d]').forEach(b => b.onclick = () => { $('#next').value = addDays($('#date').value || today(), +b.dataset.d); });
    $('#clearNext').onclick = () => { $('#next').value = ''; };
    $('#f').onsubmit = e => {
      e.preventDefault();
      let pid = $('#person').value;
      if (pid === '__new') { const n = $('#np').value.trim(); if (!n) { $('#np').classList.add('invalid'); $('#np').focus(); return toast('Nhập tên người mới.'); } pid = Store.put('people', { name: n, consent: $('#npc').checked, situationId: ($$('input[name=sit]:checked')[0] || {}).value || '' }).id; }
      if (!pid) { $('#person').classList.add('invalid'); $('#personErr').hidden = false; $('#person').focus(); return; }
      if (!$('#date').value) { $('#date').classList.add('invalid'); $('#date').focus(); return toast('Chọn ngày thăm.'); }
      const rec = Object.assign(isNew ? {} : { id: v.id }, { personId: pid, date: $('#date').value, by: $('#by').value.trim(), situationIds: $$('input[name=sit]:checked').map(i => i.value), prayerNeeds: $('#needs').value.trim(), shared: $('#shared').value.trim(), followUp: $('#fu').value.trim(), nextDate: $('#next').value });
      const r = Store.put('visits', rec);
      const per = Store.get('people', pid); if (per && rec.situationIds[0]) Store.put('people', { id: pid, situationId: rec.situationIds[0] });
      toast('Đã lưu lần thăm.'); go('/tham/' + r.id);
    };
    if (!isNew) {
      $('#del').onclick = async () => { if (await ask('Xóa lần thăm này?', 'Lần thăm ngày ' + fmtDate(v.date) + ' sẽ bị xóa khỏi lịch sử.', { ok: 'Xóa', danger: true })) { Store.remove('visits', v.id); toast('Đã xóa lần thăm.'); go('/lich-su'); } };
      $('#ics').onclick = () => { if (!v.nextDate) return toast('Chưa có ngày hẹn thăm tiếp theo.'); downloadICS([v]); };
    }
  });

  // ---------- Reminders ----------
  route(/^\/nhac-lich$/, () => {
    setTitle('Nhắc lịch');
    const t = today();
    const items = dueItems();
    const late = items.filter(v => v.nextDate < t), soon = items.filter(v => v.nextDate >= t && v.nextDate <= addDays(t, 7)), later = items.filter(v => v.nextDate > addDays(t, 7));
    const row = v => { const per = Store.get('people', v.personId); const isLate = v.nextDate < t; return `<li><a href="#/tham/${v.id}">${dateChip(v.nextDate, isLate)}<span class="body"><strong>${esc(per ? per.name : '(không tên)')}</strong><span class="small">${fmtDate(v.nextDate)}${v.followUp ? ' · ' + esc(v.followUp) : ''}</span></span>${isLate ? '<span class="badge fix">quá hạn</span>' : v.nextDate === t ? '<span class="badge approved">hôm nay</span>' : ''}</a></li>`; };
    const block = (title, arr) => arr.length ? `<div class="section-title"><h3>${title}</h3><span class="small">${arr.length}</span></div><ul class="list">${arr.map(row).join('')}</ul>` : '';
    view.innerHTML = `<div class="page-head"><p>Lịch hẹn thăm tiếp theo, lấy từ lần thăm gần nhất của mỗi người. Xuất vào lịch của điện thoại hoặc máy tính (Google Calendar, iPhone, Outlook) để nhận thông báo nhắc.</p>
      <div class="row">${'Notification' in window ? `<button class="btn" id="notif">${ic('bell')}Bật thông báo</button>` : ''}<button class="btn primary" id="ics">${ic('download')}Xuất vào lịch (.ics)</button></div></div>
      ${items.length ? block('Quá hạn', late) + block('Trong 7 ngày tới', soon) + block('Sau đó', later)
        : `<div class="list"><div class="empty">${emptyInner('calendar', 'Chưa có lịch hẹn nào', 'Khi ghi lần thăm, hãy chọn ngày hẹn tiếp theo để được nhắc.', `<a class="btn primary" href="#/tham/moi">${ic('plus')}Ghi lần thăm</a>`)}</div></div>`}`;
    $('#ics').onclick = () => items.length ? downloadICS(items) : toast('Chưa có lịch hẹn để xuất.');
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
    setTitle('Yêu thích');
    const f = Store.all('favorites');
    view.innerHTML = `<div class="page-head"><p>Hoàn cảnh và phân đoạn Kinh Thánh anh/chị đã lưu để mở nhanh.</p></div><ul class="list">${f.map(x => { const [t, id] = x.key.split(':'); const href = t === 's' ? '#/hc/' + id : '#/kt/' + id; return `<li><a href="${href}"><span class="num fav">${ic('starFill')}</span><span class="body"><strong>${esc(x.label)}</strong><span class="small">${t === 's' ? 'Hoàn cảnh' : 'Phân đoạn Kinh Thánh'}</span></span></a></li>`; }).join('') || `<li class="empty">${emptyInner('star', 'Chưa lưu nội dung nào', 'Bấm “Yêu thích” trong trang hướng dẫn hoặc phân đoạn Kinh Thánh.', `<a class="btn" href="#/tim">${ic('compass')}Xem các hoàn cảnh</a>`)}</li>`}</ul>`;
  });

  // ---------- Settings, backup, team ----------
  route(/^\/cai-dat$/, () => {
    setTitle('Cài đặt & sao lưu'); layout('read');
    const s = Store.settings();
    view.innerHTML = `
      <div class="card"><div class="card-h"><h3>Người sử dụng</h3><span class="badge neutral">${s.adminPinHash ? 'Quản trị viên' : 'Người thăm viếng'}</span></div>
        <label for="visitor" style="margin-top:0">Tên người thăm viếng trên thiết bị này</label>
        <div class="row"><input id="visitor" type="text" value="${esc(s.visitor)}" placeholder="vd: MS. Cường, CS. Hoa" style="flex:1;min-width:200px"><button class="btn primary" id="saveV">${ic('check')}Lưu</button></div>
        <label>Cỡ chữ khi đọc</label>
        <div class="row"><button class="btn" id="fsDown" aria-label="Giảm cỡ chữ">${ic('textDown')}</button><span style="min-width:56px;text-align:center;font-weight:600">${Math.round(s.fontScale * 100)}%</span><button class="btn" id="fsUp" aria-label="Tăng cỡ chữ">${ic('textUp')}</button></div></div>

      <div class="card"><div class="card-h"><h3>Khóa ứng dụng bằng mã PIN</h3>${s.lockPinHash ? '<span class="badge approved">Đang bật</span>' : '<span class="badge neutral">Đang tắt</span>'}</div>
        <p class="small">Khi bật, ứng dụng hỏi mã PIN mỗi lần mở, giúp bảo vệ danh sách người bệnh nếu điện thoại bị người khác cầm. Mã PIN chỉ ngăn truy cập qua giao diện; để bảo vệ dữ liệu khi chia sẻ, hãy dùng sao lưu có mật khẩu bên dưới.</p>
        <div class="row"><input id="lockpin" type="password" inputmode="numeric" placeholder="PIN mới (4–8 số)" style="max-width:220px" aria-label="PIN mới"><button class="btn" id="setLock">${ic('lock')}${s.lockPinHash ? 'Đổi PIN' : 'Bật khóa'}</button>${s.lockPinHash ? '<button class="btn danger" id="offLock">Tắt khóa</button>' : ''}</div></div>

      <div class="card"><div class="card-h"><h3>Sao lưu và khôi phục</h3>${s.lastBackup ? `<span class="small">Gần nhất: ${fmtDate(s.lastBackup)}</span>` : '<span class="badge pending">Chưa sao lưu</span>'}</div>
        <p class="small">Dữ liệu (người được thăm, lần thăm, yêu thích, chỉnh sửa nội dung) chỉ lưu trên thiết bị này. Hãy sao lưu định kỳ. Nên đặt mật khẩu: tệp sẽ được mã hóa AES-256.</p>
        <label for="bpass">Mật khẩu sao lưu <span class="opt">(khuyến nghị)</span></label><input id="bpass" type="password" autocomplete="new-password">
        <div class="row" style="margin-top:12px"><button class="btn primary" id="backup">${ic('download')}Tải tệp sao lưu</button><label class="btn" for="restoreFile" style="margin:0">${ic('upload')}Khôi phục hoặc gộp từ tệp</label><input id="restoreFile" type="file" accept=".json,application/json" hidden></div></div>

      <div class="card"><div class="card-h"><h3>Ban Thăm Viếng dùng chung dữ liệu</h3></div>
        <p class="small" style="margin:0">Mỗi thành viên dùng ứng dụng trên thiết bị của mình. Để cập nhật cho nhau: một người tải “tệp sao lưu” (có mật khẩu), gửi cho người khác qua kênh riêng tư; người nhận chọn “Khôi phục hoặc gộp”. Ứng dụng gộp theo thời gian cập nhật, không ghi đè bản mới hơn và giữ lại tên người thăm viếng. Đồng bộ tự động qua Internet cần một máy chủ dữ liệu; tính năng này đã được thiết kế sẵn trong cấu trúc dữ liệu và chờ Mục sư quyết định nơi lưu trữ.</p></div>

      <div class="card"><div class="card-h"><h3>Cài ứng dụng lên thiết bị</h3></div>
        <ul class="small" style="margin:0;padding-left:1.1rem"><li><b>iPhone/iPad (Safari):</b> bấm nút Chia sẻ, chọn “Thêm vào MH chính”.</li><li><b>Android (Chrome):</b> menu ⋮, chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.</li><li><b>Windows/macOS (Chrome, Edge):</b> bấm biểu tượng cài đặt trên thanh địa chỉ, chọn “Cài đặt”.</li></ul>
        <p class="small" style="margin-bottom:0">Sau khi mở một lần có Internet, ứng dụng hoạt động offline (Kinh Thánh và toàn bộ hướng dẫn).</p></div>

      <div class="card" style="border-color:var(--danger-bd)"><div class="card-h"><h3>Xóa dữ liệu</h3></div><p class="small">Xóa người được thăm, lần thăm, yêu thích và mọi chỉnh sửa trên thiết bị này. Không thể hoàn tác nếu chưa sao lưu.</p><button class="btn danger" id="wipe">${ic('trash')}Xóa toàn bộ dữ liệu trên thiết bị này</button></div>`;
    $('#saveV').onclick = () => { Store.saveSettings({ visitor: $('#visitor').value.trim() }); drawShell(); toast('Đã lưu tên người thăm viếng.'); };
    $('#fsUp').onclick = () => { setFont(+0.1); render(); }; $('#fsDown').onclick = () => { setFont(-0.1); render(); };
    $('#setLock').onclick = async () => { const p = $('#lockpin').value.trim(); if (!/^\d{4,8}$/.test(p)) { $('#lockpin').classList.add('invalid'); return toast('PIN gồm 4–8 chữ số.'); } await Store.setPin('lockPinHash', p); toast('Đã bật khóa PIN.'); render(); };
    if ($('#offLock')) $('#offLock').onclick = async () => { if (!(await ask('Tắt khóa PIN?', 'Ứng dụng sẽ mở mà không cần mã PIN.', { ok: 'Tắt khóa' }))) return; await Store.setPin('lockPinHash', ''); toast('Đã tắt khóa.'); render(); };
    $('#backup').onclick = async () => {
      const snap = Store.snapshot(); const pass = $('#bpass').value;
      if (!pass && !(await ask('Sao lưu không có mật khẩu?', 'Tệp không có mật khẩu sẽ chứa thông tin người bệnh ở dạng đọc được. Nên nhập mật khẩu để mã hóa.', { ok: 'Vẫn tải' }))) return;
      const out = pass ? await Store.encrypt(snap, pass) : snap;
      download('thamvieng-saoluu-' + today() + '.json', JSON.stringify(out)); Store.saveSettings({ lastBackup: today() }); toast('Đã tạo tệp sao lưu.');
    };
    $('#restoreFile').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        let pkg = JSON.parse(await f.text());
        if (pkg.enc) { const pass = $('#bpass').value || await ask('Nhập mật khẩu', 'Tệp sao lưu này được mã hóa. Nhập mật khẩu để mở.', { input: true, ok: 'Mở tệp', placeholder: 'Mật khẩu' }); if (pass == null) { e.target.value = ''; return; } pkg = await Store.decrypt(pkg, pass || ''); }
        const st = Store.merge(pkg); buildContent(); drawShell(); toast(`Đã gộp: ${st.added} mới, ${st.updated} cập nhật, ${st.kept} giữ nguyên.`);
      } catch (err) { toast(err && err.name === 'OperationError' ? 'Sai mật khẩu.' : 'Không đọc được tệp: ' + (err.message || err)); }
      e.target.value = '';
    };
    $('#wipe').onclick = async () => { if (await ask('Xóa toàn bộ dữ liệu?', 'Mọi dữ liệu trên thiết bị này sẽ bị xóa. Không thể hoàn tác nếu chưa sao lưu.', { ok: 'Tiếp tục', danger: true }) && await ask('Xác nhận lần cuối', 'Anh/chị chắc chắn muốn xóa toàn bộ dữ liệu?', { ok: 'Xóa toàn bộ', danger: true })) { Store.wipeAll(); buildContent(); toast('Đã xóa.'); go('/'); } };
  });
  // ---------- Admin (content management) ----------
  async function requireAdmin() {
    if (adminSession) return true;
    const s = Store.settings();
    if (!s.adminPinHash) {
      view.innerHTML = `<div class="card" style="max-width:440px;margin:24px auto"><div class="empty" style="padding:8px 0 0"><div class="ei">${ic('shield')}</div><b>Thiết lập quyền quản trị</b><span>Đặt mã PIN quản trị cho thiết bị này. Chỉ người quản trị (Mục sư hoặc người được giao) mới duyệt và sửa nội dung.</span></div>
        <label for="ap">PIN quản trị (4–8 số)</label><input id="ap" type="password" inputmode="numeric" autocomplete="off"><button class="btn primary block" id="go" style="margin-top:16px">Lưu và vào trang quản trị</button></div>`;
      $('#ap').onkeydown = e => { if (e.key === 'Enter') $('#go').click(); };
      return new Promise(res => { $('#go').onclick = async () => { const p = $('#ap').value.trim(); if (!/^\d{4,8}$/.test(p)) return toast('PIN gồm 4–8 chữ số.'); await Store.setPin('adminPinHash', p); Store.saveSettings({ role: 'admin' }); adminSession = true; res(true); }; });
    }
    view.innerHTML = `<div class="card" style="max-width:400px;margin:24px auto"><div class="empty" style="padding:8px 0 0"><div class="ei">${ic('lock')}</div><b>Đăng nhập quản trị</b><span>Nhập mã PIN quản trị để duyệt và chỉnh sửa nội dung.</span></div>
      <label for="ap">PIN quản trị</label><input id="ap" type="password" inputmode="numeric" autocomplete="off"><button class="btn primary block" id="go" style="margin-top:16px">Đăng nhập</button></div>`;
    setTimeout(() => $('#ap') && $('#ap').focus(), 30);
    $('#ap').onkeydown = e => { if (e.key === 'Enter') $('#go').click(); };
    return new Promise(res => { $('#go').onclick = async () => { if (await Store.checkPin('adminPinHash', $('#ap').value.trim())) { adminSession = true; res(true); } else toast('Sai PIN.'); }; });
  }
  route(/^\/quan-tri$/, async (m, q) => {
    setTitle('Quản trị nội dung');
    if (!(await requireAdmin())) return;
    const f = q.get('f') || '';
    const cnt = st => C.situations.filter(s => (s.status || 'cho-duyet') === st).length;
    const total = C.situations.length, ok = cnt('da-duyet');
    view.innerHTML = `<div class="notice">${ic('shield')}<span>Theo nguyên tắc dự án, AI chỉ hỗ trợ soạn và trình bày; Mục sư quản trị là người kiểm tra và phê duyệt. Mỗi hoàn cảnh hiển thị trạng thái duyệt cho người dùng.</span></div>
      <div class="kpis" style="margin-bottom:8px">
        <a class="kpi" href="#/quan-tri?f=da-duyet"><div class="k-h">Đã duyệt</div><div class="k-v">${ok}<small> / ${total}</small></div><div class="meter"><span style="width:${Math.round(ok / total * 100)}%"></span></div></a>
        <a class="kpi" href="#/quan-tri?f=cho-duyet"><div class="k-h">Chờ duyệt</div><div class="k-v">${cnt('cho-duyet')}</div></a>
        <a class="kpi" href="#/quan-tri?f=can-sua"><div class="k-h">Cần sửa</div><div class="k-v">${cnt('can-sua')}</div></a>
        <a class="kpi" href="#/quan-tri/pas"><div class="k-h">Phân đoạn Kinh Thánh</div><div class="k-v">${Object.keys(C.passages).length}</div></a>
      </div>
      <div class="row between" style="margin-top:16px">
        <div class="chips" style="padding:0">${[['', 'Tất cả', total], ['cho-duyet', 'Chờ duyệt', cnt('cho-duyet')], ['can-sua', 'Cần sửa', cnt('can-sua')], ['da-duyet', 'Đã duyệt', ok]].map(([k, l, n]) => `<a class="chip ${f === k ? 'on' : ''}" href="#/quan-tri${k ? '?f=' + k : ''}" style="text-decoration:none">${l} <span class="n">${n}</span></a>`).join('')}</div>
        <div class="row"><a class="btn sm" href="#/quan-tri/pas">${ic('book')}Thư viện phân đoạn</a><a class="btn sm primary" href="#/quan-tri/sua/sit/moi">${ic('plus')}Thêm hoàn cảnh</a></div>
      </div>
      <ul class="list" style="margin-top:12px">${C.situations.filter(s => !f || (s.status || 'cho-duyet') === f).map(s => `<li><a href="#/quan-tri/duyet/${s.id}"><span class="num">${esc(s.id)}</span><span class="body"><strong>${esc(s.title)}</strong> ${badge(s.status)}${s.edited ? ' <span class="badge pending">đã chỉnh</span>' : ''}<span class="small">${s.group}. ${esc(groupName(s.group))}</span></span></a></li>`).join('')}</ul>
      <div class="card"><div class="card-h"><h3>Xuất dữ liệu</h3></div><div class="row"><button class="btn" id="exp">${ic('download')}Xuất nội dung (content.json)</button><button class="btn" id="expRev">${ic('file')}Xuất báo cáo duyệt (CSV)</button></div>
      <p class="small" style="margin-bottom:0">“Xuất nội dung” tạo tệp content.json đã gộp mọi chỉnh sửa và trạng thái duyệt. Đưa tệp này lên nơi lưu trữ ứng dụng để mọi thiết bị nhận bản mới. Có thể gửi tệp sao lưu (Cài đặt) cho quản trị viên khác để gộp các chỉnh sửa.</p></div>`;
    $('#exp').onclick = () => { const out = JSON.parse(JSON.stringify(C)); out.meta.exportedAt = new Date().toISOString(); out.meta.exportedBy = Store.settings().visitor; download('content.json', JSON.stringify(out, null, 1)); };
    $('#expRev').onclick = () => { const rows = [['ID', 'Hoàn cảnh', 'Trạng thái', 'Người duyệt', 'Ngày', 'Ghi chú']].concat(C.situations.map(s => [s.id, s.title, (STATUS[s.status] || STATUS['cho-duyet'])[0], s.review ? s.review.reviewer : '', s.review ? s.review.date : '', s.review ? s.review.note : ''])); download('bao-cao-duyet.csv', '\ufeff' + rows.map(r => r.map(x => '"' + String(x || '').replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv'); };
  });
  route(/^\/quan-tri\/duyet\/([\w-]+)$/, async (m) => {
    if (!(await requireAdmin())) return;
    const s = sit(m[1]); if (!s) return go('/quan-tri');
    setTitle('Duyệt: ' + s.title); layout('read');
    view.innerHTML = `<div class="card"><div class="card-h"><h3>${esc(s.id)}. ${esc(s.title)}</h3>${badge(s.status)}</div>
      <p class="small">Mở <a href="#/hc/${s.id}">trang hướng dẫn</a> để đọc toàn bộ. Kiểm tra: phân đoạn đúng văn mạch, giới hạn áp dụng, không hứa chắc chắn chữa lành, không quy lỗi cho người bệnh, nguồn tham khảo đúng.</p>
      <label for="note">Ghi chú duyệt</label><textarea id="note">${esc(s.review ? s.review.note : '')}</textarea>
      <label for="rv">Người duyệt</label><input id="rv" type="text" value="${esc((s.review && s.review.reviewer) || Store.settings().visitor)}">
      <div class="form-actions"><button class="btn ok" data-st="da-duyet">${ic('check')}Phê duyệt</button><button class="btn" data-st="can-sua">${ic('alert')}Cần sửa</button><button class="btn ghost" data-st="cho-duyet">Đặt lại chờ duyệt</button><span class="spacer"></span><a class="btn" href="#/quan-tri/sua/sit/${s.id}">${ic('edit')}Chỉnh sửa nội dung</a></div></div>
      <div class="section-title"><h3>Phân đoạn dùng trong hoàn cảnh này</h3></div><ul class="list">${s.passages.map(x => `<li><a href="#/quan-tri/sua/pas/${x.pid}"><span class="num">${ic('book')}</span><span class="body"><strong>${esc((C.passages[x.pid] || {}).ref || x.pid)}</strong></span>${badge((C.passages[x.pid] || {}).status)}</a></li>`).join('')}</ul>`;
    $$('[data-st]').forEach(b => b.onclick = () => { const id = 'rev-sit-' + s.id; Store.put('reviews', { id, target: 'sit:' + s.id, status: b.dataset.st, note: $('#note').value.trim(), reviewer: $('#rv').value.trim(), date: today() }); buildContent(); toast('Đã cập nhật trạng thái.'); render(); });
  });
  route(/^\/quan-tri\/pas$/, async () => {
    if (!(await requireAdmin())) return;
    setTitle('Thư viện phân đoạn');
    view.innerHTML = `<div class="page-head"><p>${Object.keys(C.passages).length} phân đoạn. Chọn để xem và chỉnh sửa phần giải nghĩa.</p><a class="btn primary" href="#/quan-tri/sua/pas/moi">${ic('plus')}Thêm phân đoạn</a></div><ul class="list">${Object.values(C.passages).map(p => `<li><a href="#/quan-tri/sua/pas/${p.id}"><span class="num">${ic('book')}</span><span class="body"><strong>${esc(p.ref)}</strong> ${badge(p.status)}${p.edited ? ' <span class="badge pending">đã chỉnh</span>' : ''}<span class="small">${esc(p.basis || '')}</span></span></a></li>`).join('')}</ul>`;
  });
  route(/^\/quan-tri\/sua\/(sit|pas)\/([\w-]+)$/, async (m) => {
    if (!(await requireAdmin())) return;
    if (I18N.lang === 'en') { setTitle(m[1] === 'sit' ? 'Sửa hoàn cảnh' : 'Sửa phân đoạn'); view.innerHTML = `<div class="notice">${ic('info')}<span>Phần quản trị chỉnh sửa bản tiếng Việt. Chuyển sang Tiếng Việt để sửa nội dung.</span></div><button class="btn primary" id="toVi">Tiếng Việt</button>`; $('#toVi').onclick = () => switchLang('vi'); return; }
    const type = m[1], isNew = m[2] === 'moi';
    const id = isNew ? (type === 'sit' ? 'm' + Date.now().toString(36) : 'p' + Date.now().toString(36)) : m[2];
    const cur = type === 'sit' ? (isNew ? { id, group: 'A', title: '', keywords: '', desc: '', need: '', goal: '', passages: [], encouragement: '', prayerTopics: [], prayer: '', memoryVerse: { ref: '', text: '' }, blessing: '', homePrayer: '', followUp: '', caution: '' } : sit(id)) : (isNew ? { id, ref: '', genre: '', context: '', audience: '', meaning: '', purpose: '', truth: '', apply: '', limits: '', basis: '', text: '', sources: [] } : C.passages[id]);
    if (!cur) return go('/quan-tri');
    setTitle((isNew ? 'Thêm ' : 'Sửa ') + (type === 'sit' ? 'hoàn cảnh' : 'phân đoạn')); layout('read');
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
      <div class="form-actions"><button class="btn primary" type="submit">${ic('check')}Lưu (trạng thái về “Chờ duyệt”)</button><a class="btn ghost" href="#/quan-tri">Hủy</a>${!isNew && cur.edited ? '<button class="btn danger" type="button" id="revert">Bỏ chỉnh sửa, về bản gốc</button>' : ''}</div></form>`;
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
    if ($('#revert')) $('#revert').onclick = async () => { if (await ask('Bỏ mọi chỉnh sửa?', 'Mục này sẽ trở về bản gốc.', { ok: 'Về bản gốc', danger: true })) { Store.remove('overrides', 'ov-' + type + '-' + id); buildContent(); go('/quan-tri'); } };
  });

  // ---------- About ----------
  route(/^\/gioi-thieu$/, () => {
    setTitle('Nguyên tắc & nguồn'); layout('read');
    view.innerHTML = `<div class="card"><div class="card-h"><h3>Nguyên tắc thần học của ứng dụng</h3></div><ol>
      <li>Kinh Thánh là thẩm quyền tối cao. Mỗi phân đoạn được giải thích theo văn mạch: bối cảnh, đối tượng, ý nghĩa, mục đích trong sách, chân lý thần học, áp dụng hợp lệ và <b>giới hạn áp dụng</b>.</li>
      <li>Phân biệt rõ: bản văn Kinh Thánh · giải thích của tài liệu nền · giáo lý chính thức C&amp;MA · đề nghị thực hành.</li>
      <li>Theo Tuyên tín C&amp;MA (điều 1.8), sự cứu chuộc của Chúa Giê-xu Christ có sự cung ứng cho sự chữa lành toàn diện; Hội Thánh cầu nguyện và xức dầu cho người bệnh (Gia-cơ 5:13-16).</li>
      <li>Không bao giờ hứa chắc chắn sự chữa lành thể xác; không quy lỗi bệnh tật cho người bệnh là thiếu đức tin hoặc do tội riêng; không khuyên bỏ điều trị y khoa; không dùng Kinh Thánh để gây áp lực.</li>
      <li>Nơi tài liệu nền không đủ căn cứ, ứng dụng ghi: “${NO_BASIS}”</li>
      <li>Toàn bộ nội dung ban đầu do AI soạn từ tài liệu nền và ở trạng thái <b>Chờ duyệt</b> cho đến khi Mục sư quản trị phê duyệt.</li></ol></div>
      <div class="card"><div class="card-h"><h3>Nguồn tham khảo</h3></div><ul class="srcs">${Object.entries(C.sources).map(([k, s]) => `<li><b>${esc(s.short)}</b> <span class="small">[${esc(k)}]</span>${s.inProject === false ? ' <span class="badge pending">ngoài Project</span>' : ''}<br><span class="small">${esc(s.full)}${s.loc ? ' · ' + esc(s.loc) : ''}${s.note ? ' · ' + esc(s.note) : ''}</span></li>`).join('')}</ul>
      <p class="small">Trang “PDF tr.” là số trang của tệp PDF trong Project (không phải số trang in của sách).</p></div>
      <div class="card"><div class="card-h"><h3>Quyền riêng tư</h3></div><p class="small">Thông tin người được thăm chỉ lưu trên thiết bị của người dùng, không gửi lên máy chủ nào. Chỉ ghi những gì cần cho chăm sóc mục vụ, và chỉ khi có sự đồng ý. Khi chia sẻ giữa Ban Thăm Viếng, hãy dùng tệp sao lưu có mật khẩu.</p></div>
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
    I18N.observe(); I18N.apply(document.body);
    const load = async f => (await fetch(f, { cache: 'no-cache' })).json();
    try { BASE = I18N.lang === 'en' ? await load('data/content.en.json').catch(() => load('data/content.json')) : await load('data/content.json'); }
    catch (e) { view.innerHTML = '<p class="empty">Không tải được nội dung. Hãy mở ứng dụng khi có Internet một lần để tải về dùng offline.</p>'; return; }
    buildContent();
    window.addEventListener('hashchange', render);
    window.addEventListener('beforeprint', () => $$('details').forEach(d => d.open = true));
    render(); remindOnOpen();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  boot();
})();
