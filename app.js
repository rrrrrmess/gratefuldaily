'use strict';
/* 微小慶祝的小事｜感謝日記 PWA
   資料只存在這支裝置的 IndexedDB，沒有後端、沒有帳號、沒有追蹤。 */

const TZ = 'Asia/Taipei';
const DB_NAME = 'gratitude-diary';
const DB_VERSION = 1;
const STORE = 'days';

const MOODS = [
  { id: 'happy', label: '開心' },
  { id: 'calm', label: '平靜' },
  { id: 'ok', label: '普通' },
  { id: 'down', label: '低落' },
  { id: 'tired', label: '疲累' }
];
const WEATHERS = [
  { id: 'sunny', label: '晴天' },
  { id: 'partly', label: '多雲' },
  { id: 'cloudy', label: '陰天' },
  { id: 'rain', label: '下雨' },
  { id: 'thunder', label: '打雷' },
  { id: 'windy', label: '風大' }
];

function iconSvg(kind) {
  const face = (mouth, eyes) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/>${eyes}${mouth}</svg>`;
  const dotEyes = '<circle cx="8.6" cy="10" r="0.6" fill="currentColor"/><circle cx="15.4" cy="10" r="0.6" fill="currentColor"/>';
  switch (kind) {
    case 'happy': return face('<path d="M7.5 14c1.2 1.8 2.8 2.7 4.5 2.7S15.3 15.8 16.5 14"/>', dotEyes);
    case 'calm': return face('<path d="M8.5 15c1 .9 2.2 1.3 3.5 1.3s2.5-.4 3.5-1.3"/>', '<path d="M7.2 10h2.6M14.2 10h2.6"/>');
    case 'ok': return face('<path d="M8.5 15.2h7"/>', dotEyes);
    case 'down': return face('<path d="M7.5 16.5c1.2-1.7 2.8-2.5 4.5-2.5s3.3.8 4.5 2.5"/>', dotEyes);
    case 'tired': return face('<path d="M9 15.6c.8-.7 1.8-1 3-1s2.2.3 3 1"/>', '<path d="M7.2 10.4l2.6-.8M14.2 9.6l2.6.8"/>');
    case 'sunny': return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19"/></svg>';
    case 'partly': return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3.2"/><path d="M8 2v1.6M2.6 8h1.6M4.2 4.2l1.1 1.1"/><path d="M10.5 20h7.2a3.4 3.4 0 0 0 .6-6.7 5 5 0 0 0-9.4 1.2A3.2 3.2 0 0 0 10.5 20z"/></svg>';
    case 'cloudy': return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6.5 19h11a4 4 0 0 0 .8-7.9 5.6 5.6 0 0 0-10.9 1A3.6 3.6 0 0 0 6.5 19z"/></svg>';
    case 'rain': return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6.5 14h11a4 4 0 0 0 .8-7.9 5.6 5.6 0 0 0-10.9 1A3.6 3.6 0 0 0 6.5 14z"/><path d="M8 17.5l-.8 2.4M12.4 17.5l-.8 2.4M16.8 17.5l-.8 2.4"/></svg>';
    case 'thunder': return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 13.5h11a4 4 0 0 0 .8-7.9 5.6 5.6 0 0 0-10.9 1A3.6 3.6 0 0 0 6.5 13.5z"/><path d="M12.6 14.5L10 19h2.2l-1 3 3.6-4.8h-2.3l1.3-2.7z"/></svg>';
    case 'windy': return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 8h9.5a2.8 2.8 0 1 0-2.8-2.8M2.5 12.5H17a2.8 2.8 0 1 1-2.8 2.8M3 17h6"/></svg>';
    default: return '';
  }
}

/* ---------- 日期（台灣時間） ---------- */
function taipeiToday() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
  return parts; // YYYY-MM-DD
}
function parseDateStr(s) {
  const [y, m, d] = s.split('-').map(Number);
  return { y, m, d };
}
function dateStr(y, m, d) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
function weekdayOf(s) {
  const { y, m, d } = parseDateStr(s);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}
function isRecordContent(rec) {
  if (!rec) return false;
  return Boolean(rec.mood || rec.weather || rec.note?.trim() || rec.photo ||
    (rec.items || []).some((t) => t && t.trim()));
}

/* ---------- IndexedDB ---------- */
let dbPromise = null;
function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'date' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}
async function dbTx(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const store = tx.objectStore(STORE);
    let result;
    Promise.resolve(fn(store)).then((r) => { result = r; }).catch(reject);
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
function reqToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function loadAllDays() {
  const rows = await dbTx('readonly', (store) => reqToPromise(store.getAll()));
  const map = new Map();
  for (const r of rows || []) map.set(r.date, normalizeRecord(r));
  return map;
}
async function saveDayRecord(rec) {
  if (!isRecordContent(rec)) {
    await dbTx('readwrite', (store) => reqToPromise(store.delete(rec.date)));
    state.days.delete(rec.date);
  } else {
    const clean = normalizeRecord({ ...rec, quote: rec.quote || quoteForDate(rec.date), updatedAt: new Date().toISOString() });
    await dbTx('readwrite', (store) => reqToPromise(store.put(clean)));
    state.days.set(clean.date, clean);
  }
}
function normalizeRecord(r) {
  const items = Array.isArray(r.items) ? r.items.slice(0, 3) : [];
  while (items.length < 3) items.push('');
  return {
    date: r.date,
    mood: MOODS.some((m) => m.id === r.mood) ? r.mood : null,
    weather: WEATHERS.some((w) => w.id === r.weather) ? r.weather : null,
    items: items.map((t) => (typeof t === 'string' ? t : '')),
    note: typeof r.note === 'string' ? r.note : '',
    photo: typeof r.photo === 'string' && r.photo.startsWith('data:image/') ? r.photo : null,
    quote: (r.quote && typeof r.quote.text === 'string' && typeof r.quote.author === 'string')
      ? { text: r.quote.text, author: r.quote.author, source: r.quote.source || '', original: r.quote.original || '' }
      : null,
    updatedAt: r.updatedAt || null
  };
}
function emptyRecord(date) {
  return { date, mood: null, weather: null, items: ['', '', ''], note: '', photo: null, quote: null, updatedAt: null };
}

const state = {
  today: taipeiToday(),
  days: new Map(),
  calYear: null,
  calMonth: null,
  selectedDate: null
};

/* ---------- 小工具 ---------- */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function highlightedFragment(text, keyword) {
  const frag = document.createDocumentFragment();
  if (!keyword) { frag.append(text); return frag; }
  const re = new RegExp(`(${escapeRegExp(keyword)})`, 'gi');
  let last = 0; let match;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) frag.append(text.slice(last, match.index));
    const mark = el('mark', null, match[0]);
    frag.append(mark);
    last = match.index + match[0].length;
    if (match[0].length === 0) re.lastIndex++;
  }
  if (last < text.length) frag.append(text.slice(last));
  return frag;
}

/* ---------- 卡片模板（填寫與歷史共用） ---------- */
function cardHeader(date, title, subtitleNode) {
  const { y, m, d } = parseDateStr(date);
  const head = el('div', 'card-head');
  const left = el('div');
  left.append(el('h2', 'card-title', title));
  if (subtitleNode) left.append(subtitleNode);
  const right = el('div', 'card-date');
  const big = el('div', 'big');
  big.append(document.createTextNode(String(m)));
  big.append(el('span', 'slash', '/'));
  big.append(document.createTextNode(String(d)));
  right.append(big, el('div', 'small', `星期${weekdayOf(date)}・${y}年`));
  head.append(left, right);
  return head;
}

function moodWeatherBand(record, editable, onChange) {
  const wrap = el('div');
  const band = el('div', 'mood-weather');
  const summary = el('div', 'mw-summary');
  function updateSummary() {
    const mood = MOODS.find((m) => m.id === record.mood);
    const weather = WEATHERS.find((w) => w.id === record.weather);
    summary.textContent = [mood?.label, weather?.label].filter(Boolean).join('・');
  }
  function group(label, options, key) {
    const g = el('div', 'mw-group');
    g.append(el('div', 'mw-label', label));
    const icons = el('div', 'mw-icons');
    icons.setAttribute('role', 'group');
    icons.setAttribute('aria-label', label);
    for (const opt of options) {
      const btn = el('button', 'icon-btn' + (editable ? '' : ' readonly'));
      btn.type = 'button';
      btn.innerHTML = iconSvg(opt.id);
      btn.setAttribute('aria-label', `${label}：${opt.label}`);
      btn.setAttribute('aria-pressed', String(record[key] === opt.id));
      btn.title = opt.label;
      if (!editable) btn.disabled = true;
      if (editable) {
        btn.addEventListener('click', () => {
          record[key] = record[key] === opt.id ? null : opt.id;
          for (const b of icons.children) {
            b.setAttribute('aria-pressed', String(b === btn && record[key] === opt.id));
          }
          updateSummary();
          onChange();
        });
      }
      icons.append(btn);
    }
    g.append(icons);
    return g;
  }
  band.append(group('心情', MOODS, 'mood'), group('天氣', WEATHERS, 'weather'));
  updateSummary();
  wrap.append(band, summary);
  return wrap;
}

function openLightbox(src) {
  const box = document.getElementById('lightbox');
  document.getElementById('lightbox-img').src = src;
  box.hidden = false;
  document.getElementById('lightbox-close').focus();
}
function closeLightbox() {
  const box = document.getElementById('lightbox');
  box.hidden = true;
  document.getElementById('lightbox-img').removeAttribute('src');
}

async function compressPhoto(file) {
  const bitmap = await createImageBitmap(file).catch(() => null);
  let width; let height; let source;
  if (bitmap) { width = bitmap.width; height = bitmap.height; source = bitmap; }
  else {
    source = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
    width = source.naturalWidth; height = source.naturalHeight;
  }
  const MAX = 1280;
  const scale = Math.min(1, MAX / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
  if (bitmap) bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}

function notePhotoArea(record, editable, onChange) {
  const area = el('div', 'note-photo');
  const left = el('div');
  left.append(el('div', 'note-label', '日常小事／心得'));
  if (editable) {
    const ta = el('textarea', 'note-area');
    ta.value = record.note;
    ta.placeholder = '我的心情小語…';
    ta.setAttribute('aria-label', '日常小事／心得');
    ta.addEventListener('input', () => { record.note = ta.value; onChange(); });
    left.append(ta);
  } else {
    left.append(el('div', 'note-readonly', record.note || ''));
  }

  const right = el('div', 'photo-box');
  right.append(el('div', 'photo-label', '照片'));
  const photoSlot = el('div');
  right.append(photoSlot);

  function renderPhoto() {
    photoSlot.replaceChildren();
    if (record.photo) {
      const img = el('img', 'photo-thumb');
      img.src = record.photo;
      img.alt = '這一天的照片，點按放大';
      img.tabIndex = 0;
      img.addEventListener('click', () => openLightbox(record.photo));
      img.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(record.photo); }
      });
      photoSlot.append(img);
    } else if (editable) {
      photoSlot.append(el('div', 'photo-empty', '還沒有照片'));
    }
    if (editable) {
      const actions = el('div', 'photo-actions');
      const mkInput = (capture) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        if (capture) input.setAttribute('capture', 'environment');
        input.hidden = true;
        input.addEventListener('change', async () => {
          const file = input.files && input.files[0];
          if (!file) return;
          try {
            record.photo = await compressPhoto(file);
            renderPhoto();
            onChange();
          } catch {
            alert('這張照片讀不進來，換一張試試。');
          }
        });
        return input;
      };
      const camInput = mkInput(true);
      const albumInput = mkInput(false);
      const camBtn = el('button', 'btn btn-quiet', '拍照');
      camBtn.type = 'button';
      camBtn.setAttribute('aria-label', '用相機拍一張照片');
      camBtn.addEventListener('click', () => camInput.click());
      const albumBtn = el('button', 'btn btn-quiet', '相簿');
      albumBtn.type = 'button';
      albumBtn.setAttribute('aria-label', '從相簿選一張照片');
      albumBtn.addEventListener('click', () => albumInput.click());
      actions.append(camBtn, albumBtn, camInput, albumInput);
      photoSlot.append(actions);
      if (record.photo) {
        const remove = el('button', 'remove-photo', '移除照片');
        remove.type = 'button';
        remove.addEventListener('click', () => {
          record.photo = null;
          renderPhoto();
          onChange();
        });
        photoSlot.append(remove);
      }
    }
  }
  renderPhoto();
  area.append(left, right);
  return area;
}

function gratitudeList(record, editable, onChange) {
  const list = el('ol', 'gratitude');
  record.items.forEach((text, i) => {
    const li = el('li');
    li.append(el('span', 'num', `${i + 1}.`));
    if (editable) {
      const input = document.createElement('input');
      input.type = 'text';
      input.value = text;
      input.placeholder = ['第一件感謝的事…', '第二件感謝的事…', '第三件感謝的事…'][i];
      input.setAttribute('aria-label', `第 ${i + 1} 件感謝的事`);
      input.addEventListener('input', () => { record.items[i] = input.value; onChange(); });
      li.append(input);
    } else {
      li.append(el('span', 'readonly-text', text || ''));
    }
    list.append(li);
  });
  return list;
}

function quoteElement(quote) {
  const box = el('div', 'daily-quote');
  if (quote.original) box.append(el('span', 'quote-original', quote.original));
  box.append(el('span', 'quote-translation', quote.text));
  box.append(el('span', 'quote-source', `— ${quote.author}${quote.source ? `・${quote.source}` : ''}`));
  return box;
}

/* ---------- 編輯器（全頁只有這一處可以編輯） ---------- */
function buildEditor(date, { isToday }) {
  const saved = state.days.get(date);
  const record = saved ? JSON.parse(JSON.stringify(saved)) : emptyRecord(date);
  const card = el('article', 'card');
  const { m, d } = parseDateStr(date);

  const subtitle = quoteElement(record.quote || quoteForDate(date));
  card.append(cardHeader(date, isToday ? '今日感謝' : `${m}月${d}日感謝`, subtitle));

  if (!isToday) {
    const back = el('button', 'btn btn-quiet back-today', '回到今天');
    back.type = 'button';
    back.addEventListener('click', () => {
      closePastEditor();
      document.getElementById('today-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    card.append(back);
  }

  const status = el('span', 'saved-note', '');
  let dirty = false;
  function markDirty() {
    dirty = true;
    status.textContent = '尚未儲存';
    status.className = 'unsaved';
  }
  card.append(moodWeatherBand(record, true, markDirty));
  card.append(gratitudeList(record, true, markDirty));
  card.append(notePhotoArea(record, true, markDirty));

  const saveRow = el('div', 'save-row');
  const saveBtn = el('button', 'btn', isToday ? '儲存今天' : '儲存這天');
  saveBtn.type = 'button';
  saveBtn.addEventListener('click', async () => {
    saveBtn.disabled = true;
    try {
      record.items = record.items.map((t) => t.trim());
      await saveDayRecord(record);
      dirty = false;
      status.textContent = '已儲存 ✓';
      status.className = 'saved-note';
      renderCalendar();
      renderHistory();
      runSearch();
    } catch (err) {
      status.textContent = '儲存失敗，請再試一次';
      status.className = 'unsaved';
      console.error(err);
    } finally {
      saveBtn.disabled = false;
    }
  });
  saveRow.append(status, saveBtn);
  card.append(saveRow);
  card.dataset.dirty = '';
  Object.defineProperty(card, '_isDirty', { get: () => dirty });
  return card;
}

function renderToday() {
  const section = document.getElementById('today-section');
  section.replaceChildren(buildEditor(state.today, { isToday: true }));
}

/* ---------- 月曆 ---------- */
function renderCalendar() {
  const { calYear: y, calMonth: m } = state;
  document.getElementById('cal-title').textContent = `${y} 年 ${m} 月`;
  const grid = document.getElementById('calendar-grid');
  grid.replaceChildren();
  const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const prevDays = new Date(Date.UTC(y, m - 1, 0)).getUTCDate();
  const cells = [];
  for (let i = firstDow - 1; i >= 0; i--) {
    const pm = m === 1 ? 12 : m - 1;
    const py = m === 1 ? y - 1 : y;
    cells.push({ date: dateStr(py, pm, prevDays - i), other: true });
  }
  for (let d = 1; d <= daysInMonth; d++) cells.push({ date: dateStr(y, m, d), other: false });
  while (cells.length % 7 !== 0) {
    const nm = m === 12 ? 1 : m + 1;
    const ny = m === 12 ? y + 1 : y;
    cells.push({ date: dateStr(ny, nm, cells.length - firstDow - daysInMonth + 1), other: true });
  }
  for (const cell of cells) {
    const { d } = parseDateStr(cell.date);
    const btn = el('button', 'cal-day' + (cell.other ? ' other-month' : ''));
    btn.type = 'button';
    btn.textContent = String(d);
    if (cell.date === state.today) btn.classList.add('today');
    if (cell.date === state.selectedDate) btn.classList.add('selected');
    const has = isRecordContent(state.days.get(cell.date));
    if (has) btn.append(el('span', 'dot'));
    btn.setAttribute('aria-label', `${cell.date} 星期${weekdayOf(cell.date)}${has ? '，有紀錄' : ''}`);
    btn.addEventListener('click', () => {
      // 再點一次已開啟的日期就收起編輯區，避免與下方歷史紀錄重複
      if (state.selectedDate === cell.date) closePastEditor();
      else openDayEditor(cell.date, true);
    });
    grid.append(btn);
  }
}

function closePastEditor() {
  state.selectedDate = null;
  document.getElementById('past-editor').replaceChildren();
  renderCalendar();
  renderHistory();
}

function openDayEditor(date, scroll) {
  if (date === state.today) {
    closePastEditor();
    if (scroll) document.getElementById('today-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const { y, m } = parseDateStr(date);
  state.calYear = y;
  state.calMonth = m;
  state.selectedDate = date;
  renderCalendar();
  const holder = document.getElementById('past-editor');
  holder.replaceChildren(buildEditor(date, { isToday: false }));
  renderHistory();
  if (scroll) holder.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- 歷史（純閱讀） ---------- */
function renderHistory() {
  const holder = document.getElementById('history');
  holder.replaceChildren();
  const dates = [...state.days.values()]
    .filter((r) => isRecordContent(r) && r.date !== state.selectedDate)
    .map((r) => r.date)
    .sort()
    .reverse();
  if (dates.length === 0) {
    const anyRecord = [...state.days.values()].some(isRecordContent);
    holder.append(el('p', 'history-empty', anyRecord ? '這天的紀錄正在上方開啟。' : '還沒有紀錄。從今天的第一件小事開始吧。'));
    return;
  }
  for (const date of dates) {
    const record = state.days.get(date);
    const { m, d } = parseDateStr(date);
    const card = el('article', 'card');
    card.append(cardHeader(date, `${m}月${d}日感謝`, quoteElement(record.quote || quoteForDate(date))));
    card.append(moodWeatherBand(record, false, () => {}));
    card.append(gratitudeList(record, false, () => {}));
    card.append(notePhotoArea(record, false, () => {}));
    const row = el('div', 'history-link-row');
    const link = el('button', 'history-link', '到月曆修改這天 →');
    link.type = 'button';
    link.setAttribute('aria-label', `到月曆修改 ${date} 這一天`);
    link.addEventListener('click', () => {
      openDayEditor(date, false);
      document.getElementById('calendar-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        document.getElementById('past-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 450);
    });
    row.append(link);
    card.append(row);
    holder.append(card);
  }
}

/* ---------- 搜尋 ---------- */
function runSearch() {
  const input = document.getElementById('search-input');
  const keyword = input.value.trim();
  const holder = document.getElementById('search-results');
  document.getElementById('search-clear').hidden = !keyword;
  holder.replaceChildren();
  if (!keyword) return;
  const lower = keyword.toLowerCase();
  const results = [];
  for (const record of state.days.values()) {
    if (!isRecordContent(record)) continue;
    const fields = [...record.items, record.note];
    const hit = fields.find((t) => t && t.toLowerCase().includes(lower));
    if (hit) results.push({ record, hit });
  }
  results.sort((a, b) => b.record.date.localeCompare(a.record.date));
  if (results.length === 0) {
    holder.append(el('p', 'no-results', `找不到「${keyword}」。`));
    return;
  }
  for (const { record, hit } of results) {
    const btn = el('button', 'search-result');
    btn.type = 'button';
    if (record.photo) {
      const img = el('img');
      img.src = record.photo;
      img.alt = '';
      btn.append(img);
    }
    btn.append(el('span', 'r-date', record.date));
    const text = el('span', 'r-text');
    text.append(highlightedFragment(hit, keyword));
    btn.append(text);
    btn.setAttribute('aria-label', `跳到 ${record.date} 的紀錄`);
    btn.addEventListener('click', () => openDayEditor(record.date, true));
    holder.append(btn);
  }
}

/* ---------- 備份匯出／匯入 ---------- */
function setFooterStatus(msg) {
  document.getElementById('footer-status').textContent = msg;
}
function exportBackup() {
  const days = [...state.days.values()].filter(isRecordContent)
    .sort((a, b) => a.date.localeCompare(b.date));
  const payload = {
    app: 'gratitude-diary-pwa',
    version: 1,
    exportedAt: new Date().toISOString(),
    days
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `感謝日記備份-${state.today}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  setFooterStatus('備份已下載，請存放在安全的地方。');
}

function validateBackup(data) {
  if (!data || typeof data !== 'object') return null;
  if (data.app !== 'gratitude-diary-pwa' || !Array.isArray(data.days)) return null;
  const records = [];
  for (const raw of data.days) {
    if (!raw || typeof raw.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) return null;
    const { y, m, d } = parseDateStr(raw.date);
    const check = new Date(Date.UTC(y, m - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
    records.push(normalizeRecord(raw));
  }
  return records;
}

async function importBackup(file) {
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    setFooterStatus('匯入失敗：這不是有效的備份檔。');
    return;
  }
  const records = validateBackup(data);
  if (!records) {
    setFooterStatus('匯入失敗：備份檔格式不正確，沒有更動任何資料。');
    return;
  }
  const ok = confirm(
    `匯入會用備份檔裡的 ${records.length} 天紀錄，取代這支手機目前的全部日記。\n\n確定要取代嗎？`
  );
  if (!ok) {
    setFooterStatus('已取消匯入，資料沒有更動。');
    return;
  }
  await dbTx('readwrite', async (store) => {
    await reqToPromise(store.clear());
    for (const rec of records) {
      if (isRecordContent(rec)) await reqToPromise(store.put(rec));
    }
  });
  state.days = await loadAllDays();
  closePastEditor();
  renderToday();
  renderCalendar();
  renderHistory();
  runSearch();
  setFooterStatus(`匯入完成，共 ${records.filter(isRecordContent).length} 天紀錄。`);
}

/* ---------- 安裝提示 ---------- */
let deferredInstallPrompt = null;
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}
function applyInstalledState() {
  const details = document.getElementById('footer-details');
  const summary = document.getElementById('footer-summary');
  const help = document.querySelector('.install-help');
  if (isStandalone()) {
    // 已安裝到主畫面：隱藏安裝說明，區塊收合，只留備份
    document.getElementById('install-btn').hidden = true;
    if (help) help.hidden = true;
    if (summary) summary.textContent = '備份';
    if (details) details.open = false;
  } else if (details) {
    // 還沒安裝：預設展開，方便第一次使用的人安裝；可手動收合
    details.open = true;
  }
}
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  applyInstalledState();
});
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  document.getElementById('install-btn').hidden = false;
});

/* ---------- 啟動 ---------- */
async function init() {
  const { y, m } = parseDateStr(state.today);
  state.calYear = y;
  state.calMonth = m;
  try {
    state.days = await loadAllDays();
  } catch (err) {
    console.error('IndexedDB 讀取失敗', err);
    state.days = new Map();
  }
  renderToday();
  renderCalendar();
  renderHistory();
  applyInstalledState();

  document.getElementById('cal-prev').addEventListener('click', () => {
    state.calMonth -= 1;
    if (state.calMonth < 1) { state.calMonth = 12; state.calYear -= 1; }
    renderCalendar();
  });
  document.getElementById('cal-next').addEventListener('click', () => {
    state.calMonth += 1;
    if (state.calMonth > 12) { state.calMonth = 1; state.calYear += 1; }
    renderCalendar();
  });
  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', runSearch);
  document.getElementById('search-clear').addEventListener('click', () => {
    searchInput.value = '';
    runSearch();
    searchInput.focus();
  });
  document.getElementById('export-btn').addEventListener('click', exportBackup);
  const importInput = document.getElementById('import-input');
  importInput.addEventListener('change', () => {
    const file = importInput.files && importInput.files[0];
    if (file) importBackup(file);
    importInput.value = '';
  });
  document.getElementById('install-btn').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice.catch(() => {});
    deferredInstallPrompt = null;
    document.getElementById('install-btn').hidden = true;
  });
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('lightbox').addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // 跨午夜時自動換到新的一天（台灣時間）
  setInterval(() => {
    const now = taipeiToday();
    if (now !== state.today) {
      state.today = now;
      const p = parseDateStr(now);
      state.calYear = p.y;
      state.calMonth = p.m;
      closePastEditor();
      renderToday();
      renderCalendar();
      renderHistory();
    }
  }, 60000);

  if ('serviceWorker' in navigator) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.update().catch(() => {});
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            worker.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });
    }).catch((err) => console.warn('Service worker 註冊失敗', err));
  }
}

document.addEventListener('DOMContentLoaded', init);
