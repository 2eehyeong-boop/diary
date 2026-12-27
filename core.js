// =========================================================================
// 1. REAL-TIME DATE, ACADEMIC YEAR & CONNECTION CONSTANTS
// =========================================================================
const CONN_STORAGE_KEY = 'teacher_diary_gas_conn_v1';
const LIVE_CACHE_KEY = 'teacher_diary_live_cache_v1';
const DEMO_STORAGE_KEY = 'teacher_diary_demo_state_v2';

function formatLocalYmd(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getSundayOfWeek(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - dt.getDay());
  return formatLocalYmd(dt);
}

function getAcademicYearFromYmd(ymdStr) {
  const [y, m] = String(ymdStr).split('-').map(Number);
  return (m >= 3 ? y : y - 1) + '학년도';
}

function addMinutesToTimeStr(timeStr, mins) {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return '';
  const [hh, mm] = timeStr.split(':').map(Number);
  const total = Math.min(23 * 60 + 59, hh * 60 + mm + mins);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

// Dynamic Real Today (Local System Time / KST)
const NOW_DATE = new Date();
const TODAY_STR = formatLocalYmd(NOW_DATE);
const TODAY_YEAR = NOW_DATE.getFullYear();
const TODAY_MONTH = NOW_DATE.getMonth(); // 0-indexed
const TODAY_DAY = NOW_DATE.getDate();
const CURRENT_WEEK_SUNDAY = getSundayOfWeek(TODAY_STR);
const CURRENT_ACADEMIC_YEAR = getAcademicYearFromYmd(TODAY_STR);

// Google Calendar Name Mapping (Updated to exact calendar names)
const CATEGORY_TO_GCAL = {
  '학사일정': '학사일정',
  '수업·면학': '수업·면학',
  '근무': '근무',
  '업무': '업무',
  '개인': '기본',
  '공휴일': '대한민국의 휴일',
  '생일': '생일-기념일',
};
const WRITABLE_CAL_CATEGORIES = ['학사일정', '수업·면학', '근무', '업무', '개인'];
const READONLY_CAL_CATEGORIES = ['공휴일', '생일'];

// Unified 15-Color Palette (3x5) & Single RGB Token Calculation Formula
const DEFAULT_COLOR_HEX = '#7B766E';
const CREAM_PAPER_RGB = [252, 251, 247];

const NAMED_COLOR_HEX = {
  default: '#7B766E',
  gray: '#7B766E',
  brown: '#8A5E43',
  orange: '#CF6A36',
  yellow: '#C69524',
  green: '#377A48',
  blue: '#3872A8',
  purple: '#7F55B2',
  pink: '#C95880',
  red: '#C44D4D',
  olive: '#73803B',
  mint: '#3F968A',
  sky: '#4EA3C4',
  slate: '#5A6B7C',
  navy: '#253B6B',
  indigo: '#5554A6',
};

const COLOR_PRESETS = [
  { id: '#C44D4D', label: '빨강', hex: '#C44D4D' },
  { id: '#CF6A36', label: '주황', hex: '#CF6A36' },
  { id: '#C69524', label: '노랑', hex: '#C69524' },
  { id: '#8A5E43', label: '갈색', hex: '#8A5E43' },
  { id: '#7B766E', label: '회색', hex: '#7B766E' },
  { id: '#73803B', label: '올리브', hex: '#73803B' },
  { id: '#377A48', label: '초록', hex: '#377A48' },
  { id: '#3F968A', label: '민트', hex: '#3F968A' },
  { id: '#4EA3C4', label: '하늘', hex: '#4EA3C4' },
  { id: '#3872A8', label: '파랑', hex: '#3872A8' },
  { id: '#5A6B7C', label: '슬레이트', hex: '#5A6B7C' },
  { id: '#253B6B', label: '네이비', hex: '#253B6B' },
  { id: '#5554A6', label: '인디고', hex: '#5554A6' },
  { id: '#7F55B2', label: '보라', hex: '#7F55B2' },
  { id: '#C95880', label: '핑크', hex: '#C95880' },
];

function isHexColor(val) {
  return /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(String(val || '').trim());
}

function normalizeHexColor(hex, fallback = DEFAULT_COLOR_HEX) {
  const s = String(hex || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toUpperCase();
  }
  return fallback;
}

function resolveColorHex(colorVal, fallback = DEFAULT_COLOR_HEX) {
  const s = String(colorVal || '').trim();
  if (!s) return fallback;
  if (isHexColor(s)) return normalizeHexColor(s, fallback);
  if (Object.prototype.hasOwnProperty.call(NAMED_COLOR_HEX, s)) return NAMED_COLOR_HEX[s];
  return fallback;
}

function isSameColorVal(a, b) {
  return resolveColorHex(a) === resolveColorHex(b);
}

function getColorDotHex(colorVal, fallback = DEFAULT_COLOR_HEX) {
  return resolveColorHex(colorVal, fallback);
}

function hexToRgbTuple(hex) {
  const h = normalizeHexColor(hex).slice(1);
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgbTupleToHex(rgb) {
  return '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function mixRgbTuples(rgbA, rgbB, weightA) {
  return [
    Math.round(rgbA[0] * weightA + rgbB[0] * (1 - weightA)),
    Math.round(rgbA[1] * weightA + rgbB[1] * (1 - weightA)),
    Math.round(rgbA[2] * weightA + rgbB[2] * (1 - weightA)),
  ];
}

function getRelativeLuminance(rgb) {
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
}

function getContrastRatio(rgbA, rgbB) {
  const l1 = getRelativeLuminance(rgbA);
  const l2 = getRelativeLuminance(rgbB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

const _colorTokenCache = {};
function computeColorTokens(colorVal, fallback = DEFAULT_COLOR_HEX) {
  const baseHex = resolveColorHex(colorVal, fallback);
  if (_colorTokenCache[baseHex]) return _colorTokenCache[baseHex];
  const rgb = hexToRgbTuple(baseHex);
  const bgRgb = mixRgbTuples(rgb, CREAM_PAPER_RGB, 0.13);
  const bgStrongRgb = mixRgbTuples(rgb, CREAM_PAPER_RGB, 0.21);
  const borderRgb = mixRgbTuples(rgb, CREAM_PAPER_RGB, 0.35);
  const borderStrongRgb = mixRgbTuples(rgb, CREAM_PAPER_RGB, 0.56);

  let textRgb = rgb;
  for (let step = 1; step <= 20; step++) {
    if (getContrastRatio(textRgb, bgRgb) >= 5.4) break;
    const f = Math.max(0.15, 1 - step * 0.045);
    textRgb = [Math.round(rgb[0] * f), Math.round(rgb[1] * f), Math.round(rgb[2] * f)];
  }

  const tokens = {
    base: baseHex,
    bg: rgbTupleToHex(bgRgb),
    bgStrong: rgbTupleToHex(bgStrongRgb),
    border: rgbTupleToHex(borderRgb),
    borderStrong: rgbTupleToHex(borderStrongRgb),
    text: rgbTupleToHex(textRgb),
  };
  _colorTokenCache[baseHex] = tokens;
  return tokens;
}

function getColorBadgeAttrs(colorVal, fallback = DEFAULT_COLOR_HEX) {
  const tk = computeColorTokens(colorVal, fallback);
  const style = `background-color:${tk.bg};color:${tk.text};border:1px solid ${tk.border};`;
  return { cls: 'wcat-custom', style, dotHex: tk.base, tokens: tk };
}

function getCategoryBadgeAttrs(catList, catName) {
  const found = (catList || []).find(c => c.name === catName);
  return getColorBadgeAttrs(found ? found.color : DEFAULT_COLOR_HEX);
}

// Shared JPEG image compression helper for Lifestyle & Research photo uploads
function compressImageFileToJpeg(file, maxDim = 1280, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('이미지 파일을 읽지 못했습니다.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('지원하지 않는 이미지 형식입니다.'));
      img.onload = () => {
        try {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (!w || !h) throw new Error('이미지 크기를 확인할 수 없습니다.');

          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          const outMime = 'image/jpeg';
          const dataUrl = canvas.toDataURL(outMime, quality);
          const base64 = dataUrl.split(',')[1] || '';
          const origBase = String(file.name || 'photo').replace(/\.[^.]+$/, '').replace(/[^\w가-힣\-_.]/g, '_').slice(0, 40) || 'photo';
          resolve({
            dataUrl,
            base64,
            mimeType: outMime,
            fileName: `${origBase}.jpg`,
          });
        } catch (err) {
          reject(err);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function formatBytesHuman(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

// Configurable Period Slots (1~8교시 + 야간 1~3교시, editable start/end in 24h HH:MM)
const DEFAULT_PERIOD_SLOTS = [
  { id: 'p1', period: '1교시', start: '08:40', end: '09:30' },
  { id: 'p2', period: '2교시', start: '09:40', end: '10:30' },
  { id: 'p3', period: '3교시', start: '10:40', end: '11:30' },
  { id: 'p4', period: '4교시', start: '11:40', end: '12:30' },
  { id: 'p5', period: '5교시', start: '13:30', end: '14:20' },
  { id: 'p6', period: '6교시', start: '14:30', end: '15:20' },
  { id: 'p7', period: '7교시', start: '15:30', end: '16:20' },
  { id: 'p8', period: '8교시', start: '16:30', end: '17:20' },
  { id: 'n1', period: '야간 1교시', start: '18:30', end: '19:30' },
  { id: 'n2', period: '야간 2교시', start: '19:40', end: '20:40' },
  { id: 'n3', period: '야간 3교시', start: '20:50', end: '21:50' },
];

// 5 Index Tabs: 달력(파랑), 수업(초록), 연구(민트), 업무(빨강), 일상(노랑)
const TABS = [
  { id: 'monthly', label: '달력', bg: '#DCE6F0', accent: '#A4BEDA', text: '#1E2D5A' },
  { id: 'lesson', label: '수업', bg: '#DCE8E0', accent: '#A8C7B4', text: '#264D36' },
  { id: 'research', label: '연구', bg: '#D5EFEA', accent: '#8BC6BC', text: '#1D544C' },
  { id: 'work', label: '업무', bg: '#EFE0E2', accent: '#D8B3B8', text: '#633339' },
  { id: 'lifestyle', label: '일상', bg: '#F4EBD5', accent: '#DFC78C', text: '#5A471E' },
];

// Connection & Sync Runtime State
let connConfig = loadConnConfig();
let syncMeta = {
  status: 'idle',
  pendingCount: 0,
  lastSyncedAt: null,
  lastError: '',
  academicYear: CURRENT_ACADEMIC_YEAR,
  loadedStartDate: '',
  loadedEndDate: '',
  loadedMonths: new Set(),
};
const debounceTimers = {};
let deferredInstallPrompt = null;

// Long-press trackers & Scroll preservation runtime state
let linkPressTimer = null;
let linkLongPressTriggered = false;
let slotPressTimer = null;
let slotLongPressTriggered = false;
let scrollToSelectedSession = false;
let shouldAutoScrollCurriculum = true;
let lastRenderedTab = null;
let scrollResetKeys = new Set();

// Drag-and-drop runtime state (Calendar, Timetable, Work Roadmap)
let draggedCalEventId = null;
let draggedTimetableInfo = null; // { eventId, span }
let draggedWorkProjectId = null;
let workProjectDropPos = 'before'; // 'before' | 'after'

// Calendar quick-add recurrence weekday state (defaults to today's weekday)
let dockRecWeekdays = new Set([NOW_DATE.getDay()]);

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

function loadConnConfig() {
  try {
    const raw = localStorage.getItem(CONN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.apiUrl === 'string') {
        return { apiUrl: parsed.apiUrl.trim(), pin: String(parsed.pin || '').trim() };
      }
    }
  } catch (e) {}
  return { apiUrl: '', pin: '' };
}

function saveConnConfig(apiUrl, pin) {
  connConfig = { apiUrl: String(apiUrl || '').trim(), pin: String(pin || '').trim() };
  try {
    localStorage.setItem(CONN_STORAGE_KEY, JSON.stringify(connConfig));
  } catch (e) {}
}

function isLiveMode() {
  return Boolean(connConfig.apiUrl && connConfig.pin);
}

// =========================================================================
// 2. GAS BACKEND API CLIENT & SYNC QUEUE
// =========================================================================
function updateSyncIndicator() {
  const dot = document.getElementById('sync-status-dot');
  const icon = document.getElementById('sync-icon-svg');
  const btn = document.getElementById('btn-sync-flag');
  if (!dot || !icon || !btn) return;

  if (!isLiveMode()) {
    dot.className = 'w-1.5 h-1.5 rounded-full bg-[#99948B]';
    icon.classList.remove('spin-sync');
    btn.title = '미연결 (데모 모드) — 클릭하여 연결 설정';
    return;
  }

  if (syncMeta.pendingCount > 0 || syncMeta.status === 'syncing') {
    dot.className = 'w-1.5 h-1.5 rounded-full bg-amber-500';
    icon.classList.add('spin-sync');
    btn.title = '구글 드라이브 · 캘린더 동기화 중...';
  } else if (syncMeta.status === 'error') {
    dot.className = 'w-1.5 h-1.5 rounded-full bg-[#C85A53]';
    icon.classList.remove('spin-sync');
    btn.title = '동기화 오류: ' + (syncMeta.lastError || '네트워크 확인') + ' (클릭해 재시도)';
  } else {
    dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-500';
    icon.classList.remove('spin-sync');
    const t = syncMeta.lastSyncedAt ? new Date(syncMeta.lastSyncedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '';
    btn.title = `실시간 연동됨 (${syncMeta.academicYear}${t ? ' · ' + t : ''}) — 클릭하여 새로고침`;
  }
}

async function callGasApi(action, payload = {}, overrideConn = null) {
  const cfg = overrideConn || connConfig;
  if (!cfg.apiUrl || !cfg.pin) {
    throw new Error('서버 URL과 PIN을 먼저 설정해 주세요.');
  }

  syncMeta.pendingCount++;
  syncMeta.status = 'syncing';
  updateSyncIndicator();

  try {
    const res = await fetch(cfg.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ pin: cfg.pin, action, payload }),
      redirect: 'follow',
    });

    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch (parseErr) {
      throw new Error('GAS 응답을 해석할 수 없습니다. 웹 앱 액세스 권한이 [모든 사용자]인지 확인하세요.');
    }

    if (!json.ok) {
      throw new Error(json.error || '서버 처리 중 오류가 발생했습니다.');
    }

    syncMeta.lastSyncedAt = json.syncedAt || new Date().toISOString();
    syncMeta.lastError = '';
    return json.data;
  } catch (err) {
    syncMeta.lastError = err.message || String(err);
    syncMeta.status = 'error';
    throw err;
  } finally {
    syncMeta.pendingCount = Math.max(0, syncMeta.pendingCount - 1);
    if (syncMeta.pendingCount === 0 && syncMeta.status !== 'error') {
      syncMeta.status = 'synced';
    }
    updateSyncIndicator();
  }
}

function scheduleDebouncedSync(key, fn, delayMs = 1100) {
  if (!isLiveMode()) return;
  if (debounceTimers[key]) clearTimeout(debounceTimers[key]);
  debounceTimers[key] = setTimeout(() => {
    delete debounceTimers[key];
    Promise.resolve(fn()).catch(err => {
      console.error(`동기화 오류 [${key}]:`, err);
      showToast('동기화 실패: ' + err.message, true);
    });
  }, delayMs);
}

function syncAuxStateDebounced() {
  if (!isLiveMode()) return;
  scheduleDebouncedSync('auxState', async () => {
    await callGasApi('saveAuxState', {
      freePeriodMemo: state.freePeriodMemo,
      lessonScratchpad: state.lessonScratchpad,
      lessonLinks: state.lessonLinks,
      subjectColors: state.subjectColors,
      periodSlots: state.periodSlots,
      workProjects: state.workProjects,
      workLinks: state.workLinks,
      lifeScratchpad: state.lifeScratchpad,
      weeklyGoalTags: state.weeklyGoalTags,
      lifeTrackers: state.lifeTrackers,
      dailyLogs: normalizeDailyLogs(state.dailyLogs),
      lifeProjects: normalizeLifeProjects(state.lifeProjects),
      lifeNoteProjectMap: normalizeLifeNoteProjectMap(state.lifeNoteProjectMap),
      researchAreas: normalizeResearchAreas(state.researchAreas),
      researchSortOrder: normalizeResearchSortOrder(state.researchSortOrder),
    });
  }, 1000);
}

async function bootstrapFromServer(silent = false) {
  if (!isLiveMode()) return;
  try {
    if (!silent) showToast('구글 드라이브 · 캘린더 데이터를 불러오는 중...');
    const data = await callGasApi('bootstrap', {
      academicYear: CURRENT_ACADEMIC_YEAR,
    });
    applyBootstrapData(data);
    saveState();
    renderAll();
    if (!silent) showToast(`${data.academicYear || CURRENT_ACADEMIC_YEAR} 동기화 완료`);
  } catch (err) {
    console.error('Bootstrap 실패:', err);
    showToast('불러오기 실패: ' + err.message, true);
  }
}

function applyBootstrapData(data) {
  if (!data) return;
  syncMeta.academicYear = data.academicYear || CURRENT_ACADEMIC_YEAR;
  syncMeta.loadedStartDate = data.academicRange?.startDate || '';
  syncMeta.loadedEndDate = data.academicRange?.endDate || '';
  syncMeta.loadedMonths.clear();

  state.events = Array.isArray(data.events) ? data.events : [];
  state.curriculumTopics = (data.curriculumTopics && typeof data.curriculumTopics === 'object') ? data.curriculumTopics : {};
  state.sessionReflections = (data.sessionReflections && typeof data.sessionReflections === 'object') ? data.sessionReflections : {};
  state.lessonPageMap = (data.lessonPageMap && typeof data.lessonPageMap === 'object') ? data.lessonPageMap : {};

  state.workCategories = (Array.isArray(data.workCategories) && data.workCategories.length > 0)
    ? data.workCategories
    : getDefaultWorkCategories();
  state.workTasks = (Array.isArray(data.workTasks) ? data.workTasks : []).map(t => ({
    ...t,
    syncCalendar: Boolean(t.syncCalendar || t.gcalEventId),
  }));
  const workByGcal = {};
  state.workTasks.forEach(t => {
    if (t.gcalEventId) workByGcal[t.gcalEventId] = t.id;
  });
  state.events.forEach(ev => {
    if (ev.gcalEventId && workByGcal[ev.gcalEventId]) {
      ev.workTaskId = workByGcal[ev.gcalEventId];
    }
  });

  state.lifeCategories = mergeLifeCategoriesWithPresets(data.lifeCategories);
  state.lifeNotes = (Array.isArray(data.lifeNotes) ? data.lifeNotes : [])
    .filter(n => !isRemovedLifeTag(n?.tag))
    .map(n => ({
      ...n,
      tag: normalizeLifeTagName(n.tag),
      project: String(n.project || '').trim(),
      photos: Array.isArray(n.photos) ? n.photos : (n.photoUrl ? [{ url: n.photoUrl, resolvedUrl: n.resolvedPhotoUrl || n.photoUrl }] : []),
    }));

  let auxLifeProjects = [];
  let auxLifeMap = {};
  if (data.auxState && typeof data.auxState === 'object') {
    if (typeof data.auxState.freePeriodMemo === 'string') state.freePeriodMemo = data.auxState.freePeriodMemo;
    if (typeof data.auxState.lessonScratchpad === 'string') state.lessonScratchpad = data.auxState.lessonScratchpad;
    if (Array.isArray(data.auxState.lessonLinks)) state.lessonLinks = data.auxState.lessonLinks;
    if (Array.isArray(data.auxState.periodSlots) && data.auxState.periodSlots.length === DEFAULT_PERIOD_SLOTS.length) {
      state.periodSlots = data.auxState.periodSlots;
    }
    if (Array.isArray(data.auxState.workLinks)) state.workLinks = data.auxState.workLinks;
    if (typeof data.auxState.lifeScratchpad === 'string') state.lifeScratchpad = data.auxState.lifeScratchpad;
    if (Array.isArray(data.auxState.weeklyGoalTags)) state.weeklyGoalTags = data.auxState.weeklyGoalTags;
    if (Array.isArray(data.auxState.lifeTrackers)) {
      state.lifeTrackers = data.auxState.lifeTrackers.map(tr => ({
        name: String(tr?.name || '루틴'),
        days: normalizeTrackerDays(tr?.days)
      }));
    }
    if (Array.isArray(data.auxState.dailyLogs)) {
      state.dailyLogs = normalizeDailyLogs(data.auxState.dailyLogs);
    }
    if (Array.isArray(data.auxState.lifeProjects)) {
      auxLifeProjects = normalizeLifeProjects(data.auxState.lifeProjects);
    }
    if (typeof data.auxState.researchSortOrder === 'string') {
      state.researchSortOrder = normalizeResearchSortOrder(data.auxState.researchSortOrder);
    }
    if (data.auxState.lifeNoteProjectMap && typeof data.auxState.lifeNoteProjectMap === 'object') {
      auxLifeMap = normalizeLifeNoteProjectMap(data.auxState.lifeNoteProjectMap);
    }
  }

  // 일상 프로젝트 병합: 구글 드라이브(life.json)의 프로젝트 목록을 기준 소스로 사용하되 드래그 순서(auxState) 유지
  const hasServerLifeProjects = Array.isArray(data.lifeProjects);
  const serverLifeProjects = hasServerLifeProjects ? normalizeLifeProjects(data.lifeProjects) : [];
  state.lifeProjects = mergeLifeProjects(serverLifeProjects, auxLifeProjects, state.lifeNotes, hasServerLifeProjects);
  state.lifeNoteProjectMap = auxLifeMap;

  // 프로젝트명이 있는 기록을 기준으로 맵 정합화 (구버전 auxState 매핑이 남아있을 때 보조 복원)
  const auxProjNameById = new Map(auxLifeProjects.map(p => [p.id, p.name]));
  const currentProjByName = new Map(state.lifeProjects.map(p => [p.name, p]));
  state.lifeNotes.forEach(n => {
    if (!n.project) {
      const legacyPid = auxLifeMap[n.id] || (n.notionPageId ? auxLifeMap[n.notionPageId] : '');
      const legacyName = legacyPid ? (auxProjNameById.get(legacyPid) || '') : '';
      if (legacyName && currentProjByName.has(legacyName)) {
        n.project = legacyName;
      }
    }
    if (n.project && currentProjByName.has(n.project)) {
      const pid = currentProjByName.get(n.project).id;
      state.lifeNoteProjectMap[n.id] = pid;
      if (n.notionPageId) state.lifeNoteProjectMap[n.notionPageId] = pid;
    }
  });

  // 프로젝트(행사 + 기존 분류 통합) 병합: 드라이브 work.json 프로젝트 + 보조 저장소 + 업무 분류
  const serverProjects = Array.isArray(data.workProjects) ? data.workProjects : [];
  const auxProjects = (data.auxState && Array.isArray(data.auxState.workProjects)) ? data.auxState.workProjects : [];
  const driveWorkCats = Array.isArray(data.workCategories) ? data.workCategories : [];
  state.workProjects = mergeUnifiedWorkProjects(serverProjects, auxProjects, driveWorkCats);

  // 과목 색상 병합 (보조 저장소 + 드라이브 lesson.json 과목 색상 동기화)
  const mergedSubjectColors = { ...(state.subjectColors || {}) };
  if (data.auxState && data.auxState.subjectColors && typeof data.auxState.subjectColors === 'object') {
    Object.assign(mergedSubjectColors, data.auxState.subjectColors);
  }
  if (data.lessonSubjectColors && typeof data.lessonSubjectColors === 'object') {
    Object.assign(mergedSubjectColors, data.lessonSubjectColors);
  }
  state.subjectColors = mergedSubjectColors;

  if (state.selectedWorkTaskId && !state.workTasks.some(t => t.id === state.selectedWorkTaskId)) {
    state.selectedWorkTaskId = null;
  }
  if (state.selectedLifeNoteId && !state.lifeNotes.some(n => n.id === state.selectedLifeNoteId)) {
    state.selectedLifeNoteId = null;
  }

  // 연구 챕터(드라이브 research.json + 보조 저장소 영역·템플릿·색상·순서 병합)
  state.researchNotes = (Array.isArray(data.researchNotes) ? data.researchNotes : []).map(n => ({
    ...n,
    area: String(n.area || '').trim(),
    template: normalizeResearchTemplateName(n.template),
    photos: Array.isArray(n.photos) ? n.photos : [],
  }));
  const hasServerResAreas = Array.isArray(data.researchAreas);
  const serverResAreas = hasServerResAreas ? normalizeResearchAreas(data.researchAreas) : [];
  const auxResAreas = (data.auxState && Array.isArray(data.auxState.researchAreas))
    ? normalizeResearchAreas(data.auxState.researchAreas)
    : [];
  state.researchAreas = mergeResearchAreas(serverResAreas, auxResAreas, state.researchNotes, hasServerResAreas);
  if (state.selectedResearchNoteId && !state.researchNotes.some(n => n.id === state.selectedResearchNoteId)) {
    state.selectedResearchNoteId = null;
  }

  const subjects = getAllAvailableSubjects();
  if (subjects.length > 0 && !subjects.includes(state.selectedCurriculumSubject)) {
    state.selectedCurriculumSubject = subjects[0];
  }
}

async function ensureCalendarMonthLoaded(year, month) {
  if (!isLiveMode()) return;
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const startStr = `${monthKey}-01`;
  const endDt = new Date(year, month + 1, 0);
  const endStr = formatLocalYmd(endDt);

  if (
    syncMeta.loadedStartDate && syncMeta.loadedEndDate &&
    startStr >= syncMeta.loadedStartDate && endStr <= syncMeta.loadedEndDate
  ) {
    return;
  }
  if (syncMeta.loadedMonths.has(monthKey)) return;

  try {
    const res = await callGasApi('getCalendarEvents', { startDate: startStr, endDate: endStr });
    syncMeta.loadedMonths.add(monthKey);
    const fetched = Array.isArray(res?.events) ? res.events : [];
    state.events = state.events.filter(ev => !(ev.date >= startStr && ev.date <= endStr));
    const workByGcal = {};
    state.workTasks.forEach(t => { if (t.gcalEventId) workByGcal[t.gcalEventId] = t.id; });
    fetched.forEach(ev => {
      if (ev.gcalEventId && workByGcal[ev.gcalEventId]) ev.workTaskId = workByGcal[ev.gcalEventId];
      state.events.push(ev);
    });
    saveState();
    renderAll();
  } catch (err) {
    showToast('해당 월 일정 로드 실패: ' + err.message, true);
  }
}

async function manualCloudSync() {
  if (!isLiveMode()) {
    openConnectionModal();
    return;
  }
  await flushPendingDeletes();
  bootstrapFromServer(false);
}

// =========================================================================
// 3. STATE INITIALIZATION (Live Cache or Clean Demo Fallback)
// =========================================================================
function getDefaultWorkCategories() {
  return [
    { id: 'wc-1', name: '방과후(토요)', color: '#7B766E' },
    { id: 'wc-2', name: '방과후(평일)', color: '#C69524' },
    { id: 'wc-3', name: '기초', color: '#377A48' },
    { id: 'wc-4', name: '확대강사', color: '#3872A8' },
    { id: 'wc-5', name: '기타', color: '#C95880' },
  ];
}

const REMOVED_LIFE_TAGS = new Set(['탐구', '아이디어·스크랩', '아이디어스크랩']);

const LEGACY_LIFE_TAG_MAP = {
  '일상': '자유기록',
  '일상 회고': '자유기록',
  '일상회고': '자유기록',
  '독서·기록': '독서',
  '독서기록': '독서',
  '주간 결산': '주간결산',
};

function isRemovedLifeTag(tag) {
  return REMOVED_LIFE_TAGS.has(String(tag || '').trim());
}

function normalizeLifeTagName(tag) {
  const raw = String(tag || '').trim();
  if (!raw) return '자유기록';
  return LEGACY_LIFE_TAG_MAP[raw] || raw;
}

function getDefaultLifeCategories() {
  return [
    { id: 'lc-1', name: '자유기록', color: '#C44D4D' },
    { id: 'lc-2', name: '독서', color: '#CF6A36' },
    { id: 'lc-3', name: '문화', color: '#C69524' },
    { id: 'lc-4', name: '여행', color: '#377A48' },
    { id: 'lc-5', name: '소비', color: '#3872A8' },
    { id: 'lc-6', name: '주간결산', color: '#7F55B2' },
  ];
}

function mergeLifeCategoriesWithPresets(rawCats) {
  const presets = getDefaultLifeCategories();
  const rawList = Array.isArray(rawCats) ? rawCats : [];
  const rawByName = new Map();
  rawList.forEach(c => {
    if (isRemovedLifeTag(c?.name)) return;
    const mappedName = normalizeLifeTagName(c?.name);
    if (mappedName && !rawByName.has(mappedName)) {
      rawByName.set(mappedName, { id: c.id || ('lc-' + mappedName), name: mappedName, color: c.color || DEFAULT_COLOR_HEX });
    }
  });

  const merged = presets.map(p => {
    const existing = rawByName.get(p.name);
    const keepColor = (existing && isHexColor(existing.color)) ? normalizeHexColor(existing.color) : p.color;
    return {
      id: existing?.id || p.id,
      name: p.name,
      color: keepColor,
    };
  });

  const presetNames = new Set(presets.map(p => p.name));
  rawByName.forEach((c, name) => {
    if (!presetNames.has(name)) {
      merged.push(c);
    }
  });
  return merged;
}

function getDefaultLessonLinks() {
  return [
    { id: 'lnk-1', name: '나이스(NEIS)', url: 'https://www.neis.go.kr' },
    { id: 'lnk-2', name: '구글 드라이브', url: 'https://drive.google.com' },
    { id: 'lnk-3', name: '구글 문서', url: 'https://docs.google.com' },
    { id: 'lnk-4', name: '수업 자료실', url: 'https://classroom.google.com' },
  ];
}

function getDefaultWorkLinks() {
  return [
    { id: 'wlnk-1', name: '업무 드라이브', url: 'https://drive.google.com' },
    { id: 'wlnk-2', name: '기안서 양식', url: 'https://docs.google.com' },
    { id: 'wlnk-3', name: '구글 시트', url: 'https://sheets.google.com' },
    { id: 'wlnk-4', name: '구글 캘린더', url: 'https://calendar.google.com' },
  ];
}

function getDefaultPeriodSlots() {
  return DEFAULT_PERIOD_SLOTS.map(s => ({ ...s }));
}

function getDefaultWorkProjects() {
  return getDefaultWorkCategories().map(c => ({
    id: 'wp-' + c.id,
    notionPageId: '',
    name: c.name,
    color: c.color || 'default',
    targetDate: '',
    memo: '',
    gcalEventId: '',
  }));
}

function mergeUnifiedWorkProjects(serverProjects, auxProjects, driveWorkCats) {
  const byName = new Map();
  const upsert = (item, priority = 0) => {
    const name = String(item?.name || '').trim();
    if (!name) return;
    const prev = byName.get(name);
    if (!prev) {
      byName.set(name, {
        id: item.id || ('wp-' + Date.now() + '-' + Math.floor(Math.random() * 1000)),
        notionPageId: item.notionPageId || '',
        name,
        color: item.color || 'default',
        targetDate: item.targetDate || '',
        memo: item.memo || item.retrospective || '',
        gcalEventId: item.gcalEventId || '',
      });
    } else if (priority >= 1) {
      if (item.notionPageId) {
        prev.notionPageId = item.notionPageId;
        prev.id = item.notionPageId;
      }
      if (item.color && item.color !== 'default') prev.color = item.color;
      if (item.targetDate) prev.targetDate = item.targetDate;
      if (item.memo || item.retrospective) prev.memo = item.memo || item.retrospective;
      if (item.gcalEventId) prev.gcalEventId = item.gcalEventId;
    }
  };

  (driveWorkCats || []).forEach(c => upsert({ id: 'wp-' + (c.id || c.name), name: c.name, color: c.color }, 0));
  (auxProjects || []).forEach(p => upsert(p, 1));
  (serverProjects || []).forEach(p => upsert(p, 2));

  // 업무 분류 색상이 변경된 경우 최신 색상 반영
  (driveWorkCats || []).forEach(c => {
    const found = byName.get(String(c.name || '').trim());
    if (found && c.color) found.color = c.color;
  });

  // 사용자가 드래그로 지정한 auxProjects 순서를 최우선으로 복원하고, 신규 프로젝트는 뒤에 배치
  const ordered = [];
  const usedNames = new Set();
  (auxProjects || []).forEach(p => {
    const name = String(p?.name || '').trim();
    if (name && byName.has(name) && !usedNames.has(name)) {
      ordered.push(byName.get(name));
      usedNames.add(name);
    }
  });
  byName.forEach((proj, name) => {
    if (!usedNames.has(name)) {
      ordered.push(proj);
      usedNames.add(name);
    }
  });

  return ordered.length > 0 ? ordered : getDefaultWorkProjects();
}

function getDefaultSubjectColors() {
  return {
    '세계사': '#377A48',
    '통합사회': '#3872A8',
    '논술': '#7F55B2',
  };
}

function getEmptyLiveState() {
  return {
    activeTab: 'monthly',
    calendarYear: TODAY_YEAR,
    calendarMonth: TODAY_MONTH,
    selectedCalendarDate: TODAY_STR,
    editingCalendarEventId: null,
    hiddenCalendarCategories: [],

    lessonWeekStart: CURRENT_WEEK_SUNDAY,
    selectedCurriculumSubject: '논술',
    selectedSessionNum: 1,
    selectedLessonEventId: null,
    lessonRightMode: 'empty',
    freePeriodMemo: '',
    lessonScratchpad: '',
    lessonLinks: getDefaultLessonLinks(),
    subjectColors: getDefaultSubjectColors(),
    periodSlots: getDefaultPeriodSlots(),
    lessonSlotAddTarget: null,

    workStatusFilter: '1개월 이내',
    selectedWorkTaskId: null,
    selectedWorkProjectId: '', // '' = 전체 업무, '__UNASSIGNED__' = 미배정 업무, else project.id
    workProjects: getDefaultWorkProjects(),
    workLinks: getDefaultWorkLinks(),
    workMiniCalYear: TODAY_YEAR,
    workMiniCalMonth: TODAY_MONTH,

    lifeNoteFilter: '전체',
    lifeMonthFilter: '전체',
    selectedLifeNoteId: null,
    selectedLifeProjectId: '', // '' = 전체, '__UNASSIGNED__' = 미배정, else project.id
    lifeScratchpad: '',

    events: [],
    curriculumTopics: {},
    sessionReflections: {},
    lessonPageMap: {},
    workCategories: getDefaultWorkCategories(),
    workTasks: [],
    weeklyGoalTags: [],
    lifeTrackers: [
      { name: '루틴 1', days: [false, false, false, false, false, false, false] },
      { name: '루틴 2', days: [false, false, false, false, false, false, false] },
      { name: '루틴 3', days: [false, false, false, false, false, false, false] },
    ],
    dailyLogs: ['', '', '', '', '', '', ''],
    lifeProjects: [],
    lifeNoteProjectMap: {},
    lifeCategories: getDefaultLifeCategories(),
    lifeNotes: [],

    selectedResearchAreaId: '',
    selectedResearchNoteId: null,
    researchSearchQuery: '',
    researchSortOrder: 'title_asc',
    researchAreas: [],
    researchNotes: [],
  };
}

function getDemoState() {
  const base = getEmptyLiveState();
  const week = getWeekDatesFromSunday(CURRENT_WEEK_SUNDAY);
  const monDate = week[1].date;
  const tueDate = week[2].date;
  const wedDate = week[3].date;
  const thuDate = week[4].date;
  const friDate = week[5].date;

  base.events = [
    { id: 'demo-1', date: monDate, startTime: '08:40', endTime: '09:30', title: '세계사 (3-1)', description: '교과서 p.142 사료 학습지 배부', category: '수업·면학', gcal: '수업·면학', subject: '세계사', className: '3-1', isStudyHall: false, isExam: false, done: false },
    { id: 'demo-1b', date: monDate, startTime: '10:40', endTime: '11:30', title: '세계사 (3-2)', description: '', category: '수업·면학', gcal: '수업·면학', subject: '세계사', className: '3-2', isStudyHall: false, isExam: false, done: false },
    { id: 'demo-2', date: tueDate, startTime: '09:40', endTime: '10:30', title: '통합사회 (1-3)', description: '모둠 토의 활동지 지참', category: '수업·면학', gcal: '수업·면학', subject: '통합사회', className: '1-3', isStudyHall: false, isExam: false, done: false },
    { id: 'demo-3', date: wedDate, startTime: '10:40', endTime: '11:30', title: '공강', description: '', category: '수업·면학', gcal: '수업·면학', subject: '공강', className: '', isStudyHall: false, isExam: false, done: false },
    { id: 'demo-4', date: thuDate, startTime: '14:30', endTime: '15:20', title: '논술 (2-선)', description: '개별 첨삭 피드백 진행', category: '수업·면학', gcal: '수업·면학', subject: '논술', className: '2-선', isStudyHall: false, isExam: false, done: false },
    { id: 'demo-5', date: thuDate, startTime: '18:30', endTime: '21:50', title: '야간 면학 근무', description: '야간 1~3교시 연강 근무 (별도 근무 캘린더)', category: '근무', gcal: '근무', done: false },
    { id: 'demo-5b', date: friDate, startTime: '08:40', endTime: '09:30', title: '세계사 시험 감독', description: '기말고사 시험 감독 (시수 제외)', category: '수업·면학', gcal: '수업·면학', subject: '세계사 시험 감독', className: '', isStudyHall: false, isExam: true, done: false },
    { id: 'demo-6', date: TODAY_STR, startTime: '15:30', endTime: '16:30', title: '교직원 협의회', description: '본관 2층 대회의실 · 기말고사 일정 안내', category: '학사일정', gcal: '학사일정', done: false },
    { id: 'demo-7', date: thuDate, startTime: '', endTime: '', title: '수업 공개의 날 (단축수업)', description: '1~4교시 40분 단축 운영', category: '학사일정', gcal: '학사일정', done: false },
    { id: 'demo-8', date: friDate, startTime: '', endTime: '', title: '방과후학교 수요조사 마감', description: '', category: '학사일정', gcal: '학사일정', done: false },
    { id: 'demo-p-ev-1', date: friDate, startTime: '', endTime: '', title: '2026 교내 학술제 운영', description: '발표장 음향 점검 및 진행 총괄', category: '업무', gcal: '업무', workProjectId: 'demo-wp-1', done: false },
  ];
  base.curriculumTopics = {
    '세계사': { 1: '냉전의 완화와 탈냉전 국제 질서' },
    '통합사회': { 1: '지속가능한 발전과 생태 전환' },
    '논술': { 1: '제시문 비교 분석 및 반론 구성' },
  };
  base.workProjects = [
    {
      id: 'demo-wp-1',
      notionPageId: '',
      name: '2026 교내 학술제 운영',
      color: 'blue',
      targetDate: friDate,
      memo: '• 시행착오: 계획서 제출 안내를 최소 1주일 전 공지\n• 협조 부서: 교육과정부, 방송부\n• 내년 참고: 발표장 음향 점검은 전날 방과후 완료',
      gcalEventId: ''
    },
    ...getDefaultWorkProjects()
  ];
  base.workTasks = [
    {
      id: 'demo-wt-1',
      category: '2026 교내 학술제 운영',
      title: '구글 드라이브 · 캘린더 실시간 연동 시작하기',
      dueDate: TODAY_STR,
      status: '진행 중',
      syncCalendar: false,
      memo: '우측 하단 설정(⚙) 버튼에서 웹 앱 URL과 PIN을 입력하세요.',
      specialNote: '연결 즉시 내 구글 캘린더 7종과 구글 드라이브 JSON 데이터가 자동으로 불러와집니다.',
      nextYearNote: '크롬·엣지 주소창의 앱 설치 아이콘을 누르면 작업표시줄에 독립 프로그램처럼 고정됩니다.'
    },
    {
      id: 'demo-wt-2',
      category: '2026 교내 학술제 운영',
      title: '학술제 탐구계획서 양식 공지 완료',
      dueDate: monDate,
      status: '완료',
      syncCalendar: false,
      memo: '학생용 안내문 배포 끝',
      specialNote: '',
      nextYearNote: ''
    },
    {
      id: 'demo-wt-3',
      category: '',
      title: '미배정 단순 행정 확인 건',
      dueDate: thuDate,
      status: '시작 전',
      syncCalendar: false,
      memo: '프로젝트에 아직 배정하지 않은 일반 업무 예시',
      specialNote: '',
      nextYearNote: ''
    }
  ];
  base.selectedWorkTaskId = null;
  base.weeklyGoalTags = [{ id: 'dwg1', text: '다이어리 실제 연동 완료하기' }];
  base.lifeProjects = [
    { id: 'lp-demo-1', name: '겨울 러닝' },
    { id: 'lp-demo-2', name: `${TODAY_YEAR} 맛집탐방` },
  ];
  base.researchAreas = [
    { id: 'ra-demo-1', name: '세계사_수업설계', template: '수업설계', color: '#7B766E' },
    { id: 'ra-demo-2', name: '세계사_도서', template: '도서', color: '#7B766E' },
    { id: 'ra-demo-3', name: '교과_탐구', template: '탐구', color: '#7B766E' },
  ];
  base.researchNotes = [
    {
      id: 'rn-demo-1',
      date: TODAY_STR,
      area: '세계사_수업설계',
      template: '수업설계',
      title: '냉전 체제의 형성과 변화',
      photos: [],
      body: '[대단원] 현대 세계의 전개와 과제\n\n[성취기준]\n[12세사05-01] 제2차 세계 대전 이후 냉전 체제의 형성과 전개 과정을 파악하고, 탈냉전 이후 세계 질서의 변화를 탐구한다.\n\n[성취기준 해설 및 고려사항]\n• 미국과 소련 중심의 진영 대립뿐 아니라 제3세계의 비동맹 운동을 균형 있게 다룬다.\n\n[학습목표]\n1. 냉전 체제가 형성된 배경과 주요 사건을 인과적으로 설명할 수 있다.\n2. 제3세계의 등장과 데탕트가 국제 질서에 미친 영향을 분석할 수 있다.\n\n[교과서 활동]\n• 교과서별 사료(마셜 플랜 vs 코민포름) 비교 분석 활동\n\n[교과서 자료]\n• 냉전 시기 유럽 세력권 지도 및 트루먼 독트린 발췌문\n\n[키워드] #냉전 체제 #트루먼 독트린 #반둥 회의 #데탕트\n\n[학습내용]\n• 제2차 세계 대전 이후 미·소 양극 체제 형성 과정과 제3세계 비동맹 운동의 전개\n\n[관련자료]\n• 1955년 반둥 회의 평화 10원칙 원문 발췌\n\n[발문]\n• 왜 신생 독립국들은 미국과 소련 어느 쪽에도 속하지 않으려 했을까?',
    },
    {
      id: 'rn-demo-2',
      date: TODAY_STR,
      area: '세계사_도서',
      template: '도서',
      title: '돈의 흐름으로 읽는 세계사',
      photos: [],
      fields: {
        '저자': '홍익희',
        '출판사': '한스미디어',
        '출간일': '2026-12-25',
        '별점': '4',
        '키워드': '#세계사 #화폐 #금융',
        '핵심요약': '화폐와 금융의 이동 경로를 중심으로 제국의 흥망과 근대 자본주의 형성 과정을 풀어낸 경제사 입문서.',
        '목차': '1부 고대 화폐의 탄생\n2부 대항해시대와 은의 세계화\n3부 근대 금융 제국의 등장',
        '읽은 이유': '세계사 신항로 개척 단원 수업 도입 자료를 찾기 위해 읽음.',
        '독서감상1': '스페인 은이 명나라의 일조편법으로 이어지는 대목이 학생들에게 세계사의 연결성을 보여주기에 매우 효과적이다.',
        '독서감상2': '포토시 은광과 동아시아 은 유입 경로 지도 탐구 활동으로 재구성해 볼 수 있겠다.',
      },
      body: '',
    },
    {
      id: 'rn-demo-3',
      date: TODAY_STR,
      area: '교과_탐구',
      template: '탐구',
      title: '대중음악으로 읽는 냉전기 미국 사회',
      photos: [null, null, null],
      fields: {
        '키워드': '#대중음악 #냉전 #미국사',
        '탐구동기': '학생들이 역사적 맥락을 음악 가사와 연결해 탐구할 수 있는 주제 발굴.',
        '출처': '대중음악 히치하이킹 하기, 팝 경제를 노래하다',
        '탐구내용': '1960~70년대 반전·민권 운동과 소울·포크 음악의 상호작용 정리.',
        '후속계획': '세계사 현대사 단원 4차시 프로젝트 활동지로 제작.',
      },
      body: '',
    }
  ];
  base.selectedResearchNoteId = null;
  return base;
}

function normalizeTrackerDays(days) {
  return Array.from({ length: 7 }, (_, i) => Boolean(days && days[i]));
}

function normalizeDailyLogs(logs) {
  return Array.from({ length: 7 }, (_, i) => String((logs && logs[i]) ?? ''));
}

function normalizeLifeProjects(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  list.forEach((p, idx) => {
    const name = String(p?.name || '').trim();
    if (!name) return;
    const id = String(p?.id || `lp-${idx}-${name}`);
    if (seen.has(id)) return;
    seen.add(id);
    out.push({ id, name });
  });
  return out;
}

function normalizeLifeNoteProjectMap(mapObj) {
  if (!mapObj || typeof mapObj !== 'object' || Array.isArray(mapObj)) return {};
  const out = {};
  Object.entries(mapObj).forEach(([k, v]) => {
    if (k && typeof v === 'string' && v.trim()) {
      out[k] = v.trim();
    }
  });
  return out;
}

function mergeLifeProjects(serverProjects, auxProjects, notes, hasServerLifeProjects) {
  const byName = new Map();
  // 1) 드라이브 life.json 프로젝트 목록이 최우선 기준
  (serverProjects || []).forEach(p => {
    const name = String(p?.name || '').trim();
    if (!name) return;
    byName.set(name, { id: String(p.id || ('lp-' + name)), name });
  });
  // 2) 일상 기록의 '프로젝트' 값에 존재하지만 목록에서 누락된 항목 보강
  (notes || []).forEach(n => {
    const pName = String(n?.project || '').trim();
    if (pName && !byName.has(pName)) {
      byName.set(pName, { id: 'lp-' + pName, name: pName });
    }
  });
  // 3) 구버전 Code.gs(lifeProjects 미반환)이거나 서버 목록이 아직 비어 있을 때만 auxProjects 폴백
  if (!hasServerLifeProjects || byName.size === 0) {
    (auxProjects || []).forEach(p => {
      const name = String(p?.name || '').trim();
      if (name && !byName.has(name)) {
        byName.set(name, { id: String(p.id || ('lp-' + name)), name });
      }
    });
  }

  // 드래그 순서(auxProjects)를 우선 적용하고 새 프로젝트는 뒤에 추가
  const ordered = [];
  const used = new Set();
  (auxProjects || []).forEach(p => {
    const name = String(p?.name || '').trim();
    if (name && byName.has(name) && !used.has(name)) {
      ordered.push(byName.get(name));
      used.add(name);
    }
  });
  byName.forEach((proj, name) => {
    if (!used.has(name)) {
      ordered.push(proj);
      used.add(name);
    }
  });
  return ordered;
}

function normalizeResearchTemplateName(tpl) {
  const raw = String(tpl || '').trim();
  if (raw === '도서' || raw === '독서') return '도서';
  if (raw === '탐구') return '탐구';
  return '수업설계';
}

function normalizeResearchSortOrder(order) {
  const raw = String(order || '').trim();
  if (raw === 'title_desc' || raw === 'date_desc' || raw === 'title_asc') return raw;
  return 'title_asc';
}

function inferResearchTemplateFromAreaName(name) {
  const s = String(name || '').trim();
  if (s.includes('도서') || s.includes('독서')) return '도서';
  if (s.includes('탐구')) return '탐구';
  return '수업설계';
}

function normalizeResearchAreas(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  list.forEach((a, idx) => {
    const name = String(a?.name || '').trim();
    if (!name) return;
    const id = String(a?.id || `ra-${idx}-${name}`);
    if (seen.has(name)) return;
    seen.add(name);
    const tpl = a?.template ? normalizeResearchTemplateName(a.template) : inferResearchTemplateFromAreaName(name);
    const rawCol = String(a?.color || '').trim();
    const color = (isHexColor(rawCol) || Object.prototype.hasOwnProperty.call(NAMED_COLOR_HEX, rawCol)) ? rawCol : DEFAULT_COLOR_HEX;
    out.push({ id, name, template: tpl, color });
  });
  return out;
}

function mergeResearchAreas(serverAreas, auxAreas, notes, hasServerAreas) {
  const auxByName = new Map((auxAreas || []).map(a => [a.name, a]));
  const noteTplByArea = new Map();
  (notes || []).forEach(n => {
    const aName = String(n?.area || '').trim();
    if (aName && !noteTplByArea.has(aName) && n.template) {
      noteTplByArea.set(aName, normalizeResearchTemplateName(n.template));
    }
  });

  const byName = new Map();
  const resolveTpl = (name, srvTpl) => {
    if (srvTpl) return normalizeResearchTemplateName(srvTpl);
    if (auxByName.has(name) && auxByName.get(name).template) return normalizeResearchTemplateName(auxByName.get(name).template);
    if (noteTplByArea.has(name)) return noteTplByArea.get(name);
    return inferResearchTemplateFromAreaName(name);
  };
  const resolveColor = (name, srvColor) => {
    if (srvColor && (isHexColor(srvColor) || Object.prototype.hasOwnProperty.call(NAMED_COLOR_HEX, srvColor))) return srvColor;
    const auxCol = auxByName.get(name)?.color;
    if (auxCol && (isHexColor(auxCol) || Object.prototype.hasOwnProperty.call(NAMED_COLOR_HEX, auxCol))) return auxCol;
    return DEFAULT_COLOR_HEX;
  };

  (serverAreas || []).forEach(a => {
    const name = String(a?.name || '').trim();
    if (!name) return;
    const tpl = resolveTpl(name, a.template);
    byName.set(name, {
      id: String(a.id || ('ra-' + name)),
      name,
      template: tpl,
      color: resolveColor(name, a.color, tpl),
    });
  });

  (notes || []).forEach(n => {
    const aName = String(n?.area || '').trim();
    if (aName && !byName.has(aName)) {
      const tpl = resolveTpl(aName, n.template);
      byName.set(aName, {
        id: 'ra-' + aName,
        name: aName,
        template: tpl,
        color: resolveColor(aName, '', tpl),
      });
    }
  });

  if (!hasServerAreas || byName.size === 0) {
    (auxAreas || []).forEach(a => {
      const name = String(a?.name || '').trim();
      if (name && !byName.has(name)) {
        const tpl = normalizeResearchTemplateName(a.template);
        byName.set(name, {
          id: String(a.id || ('ra-' + name)),
          name,
          template: tpl,
          color: resolveColor(name, a.color, tpl),
        });
      }
    });
  }

  const ordered = [];
  const used = new Set();
  (auxAreas || []).forEach(a => {
    const name = String(a?.name || '').trim();
    if (name && byName.has(name) && !used.has(name)) {
      ordered.push(byName.get(name));
      used.add(name);
    }
  });
  byName.forEach((area, name) => {
    if (!used.has(name)) {
      ordered.push(area);
      used.add(name);
    }
  });
  return ordered;
}

function loadState() {
  const storageKey = isLiveMode() ? LIVE_CACHE_KEY : DEMO_STORAGE_KEY;
  const defaults = isLiveMode() ? getEmptyLiveState() : getDemoState();
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;

    const merged = { ...defaults, ...parsed };
    if (!TABS.some(t => t.id === merged.activeTab)) merged.activeTab = 'monthly';
    if (!Array.isArray(merged.events)) merged.events = defaults.events;
    if (!Array.isArray(merged.hiddenCalendarCategories)) merged.hiddenCalendarCategories = [];
    if (!Array.isArray(merged.workCategories) || merged.workCategories.length === 0) merged.workCategories = defaults.workCategories;
    if (!Array.isArray(merged.workTasks)) merged.workTasks = defaults.workTasks;
    if (!Array.isArray(merged.workProjects) || merged.workProjects.length === 0) {
      merged.workProjects = mergeUnifiedWorkProjects([], [], merged.workCategories);
    } else {
      merged.workProjects = mergeUnifiedWorkProjects([], merged.workProjects, merged.workCategories);
    }
    if (!Array.isArray(merged.workLinks)) merged.workLinks = defaults.workLinks;
    merged.lifeCategories = mergeLifeCategoriesWithPresets(merged.lifeCategories);
    if (!Array.isArray(merged.lifeNotes)) merged.lifeNotes = defaults.lifeNotes;
    else merged.lifeNotes = merged.lifeNotes
      .filter(n => !isRemovedLifeTag(n?.tag))
      .map(n => ({ ...n, tag: normalizeLifeTagName(n.tag) }));
    if (!Array.isArray(merged.weeklyGoalTags)) merged.weeklyGoalTags = defaults.weeklyGoalTags;
    if (!Array.isArray(merged.lifeTrackers)) merged.lifeTrackers = defaults.lifeTrackers;
    if (!Array.isArray(merged.lessonLinks)) merged.lessonLinks = defaults.lessonLinks;
    if (!merged.subjectColors || typeof merged.subjectColors !== 'object') merged.subjectColors = defaults.subjectColors;
    if (!Array.isArray(merged.periodSlots) || merged.periodSlots.length !== DEFAULT_PERIOD_SLOTS.length) {
      merged.periodSlots = getDefaultPeriodSlots();
    }
    if (!merged.curriculumTopics || typeof merged.curriculumTopics !== 'object') merged.curriculumTopics = defaults.curriculumTopics;
    if (!merged.sessionReflections || typeof merged.sessionReflections !== 'object') merged.sessionReflections = defaults.sessionReflections;
    if (!merged.lessonPageMap || typeof merged.lessonPageMap !== 'object') merged.lessonPageMap = {};
    if (!merged.lifeMonthFilter) merged.lifeMonthFilter = '전체';

    merged.calendarYear = TODAY_YEAR;
    merged.calendarMonth = TODAY_MONTH;
    merged.selectedCalendarDate = TODAY_STR;
    merged.lessonWeekStart = CURRENT_WEEK_SUNDAY;
    merged.workMiniCalYear = TODAY_YEAR;
    merged.workMiniCalMonth = TODAY_MONTH;
    merged.editingCalendarEventId = null;
    merged.lessonSlotAddTarget = null;
    merged.lessonRightMode = 'empty';
    merged.selectedLessonEventId = null;
    merged.selectedWorkTaskId = null;
    merged.selectedLifeNoteId = null;
    merged.selectedResearchNoteId = null;

    merged.lifeTrackers = merged.lifeTrackers.map(tr => ({
      name: String(tr?.name || '새 루틴'),
      days: normalizeTrackerDays(tr?.days)
    }));
    merged.dailyLogs = normalizeDailyLogs(merged.dailyLogs);
    merged.lifeProjects = normalizeLifeProjects(merged.lifeProjects);
    merged.lifeNoteProjectMap = normalizeLifeNoteProjectMap(merged.lifeNoteProjectMap);
    if (typeof merged.selectedLifeProjectId !== 'string') merged.selectedLifeProjectId = '';
    merged.researchAreas = normalizeResearchAreas(merged.researchAreas);
    if (!Array.isArray(merged.researchNotes)) merged.researchNotes = defaults.researchNotes;
    else merged.researchNotes = merged.researchNotes.map(n => ({
      ...n,
      area: String(n?.area || '').trim(),
      template: normalizeResearchTemplateName(n?.template),
      photos: Array.isArray(n?.photos) ? n.photos : [],
    }));
    if (typeof merged.selectedResearchAreaId !== 'string') merged.selectedResearchAreaId = '';
    if (typeof merged.researchSearchQuery !== 'string') merged.researchSearchQuery = '';
    merged.researchSortOrder = normalizeResearchSortOrder(merged.researchSortOrder);
    return merged;
  } catch (e) {
    return defaults;
  }
}

let state = loadState();

function saveState(toastMsg = null) {
  try {
    const storageKey = isLiveMode() ? LIVE_CACHE_KEY : DEMO_STORAGE_KEY;
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch (e) {
    console.warn('로컬 캐시 저장 실패:', e);
  }
  if (toastMsg) showToast(toastMsg);
}

// =========================================================================
// 4. SHARED UTILITIES & ACADEMIC-YEAR LESSON SESSION CALCULATOR
// =========================================================================
function showToast(msg, isErrorOrOpts = false) {
  const box = document.getElementById('toast-container');
  if (!box) return;
  const opts = (typeof isErrorOrOpts === 'object' && isErrorOrOpts !== null)
    ? isErrorOrOpts
    : { isError: Boolean(isErrorOrOpts) };
  const isError = Boolean(opts.isError);
  const duration = typeof opts.duration === 'number'
    ? opts.duration
    : (opts.actionLabel ? 5200 : (isError ? 3200 : 1800));

  const el = document.createElement('div');
  el.className = `pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-lg ${isError ? 'bg-[#9E2E27]' : 'bg-[#1E2D5A]'} text-[#FCFBF8] text-xs font-medium shadow-lg fade-quick`;
  el.innerHTML = `<span class="w-1.5 h-1.5 rounded-full shrink-0 ${isError ? 'bg-rose-300' : 'bg-emerald-400'}"></span><span>${esc(msg)}</span>`;

  let removed = false;
  const dismiss = () => {
    if (removed) return;
    removed = true;
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.2s';
    setTimeout(() => el.remove(), 220);
  };

  if (opts.actionLabel && typeof opts.onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = opts.actionLabel;
    btn.className = 'ml-1 px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[#FBF4E4] text-[11px] font-bold cursor-pointer transition-colors shrink-0';
    btn.onclick = (e) => {
      e.stopPropagation();
      dismiss();
      opts.onAction();
    };
    el.appendChild(btn);
  }

  box.appendChild(el);
  setTimeout(dismiss, duration);
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escJs(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updateStateText(key, val) {
  const prevVal = state[key] ?? '';
  if (prevVal === val) return;
  const labels = {
    freePeriodMemo: '공강·면학 메모',
    lessonScratchpad: '수업 자유메모',
    lifeScratchpad: '일상 자유메모',
  };
  state[key] = val;
  saveState();
  syncAuxStateDebounced();
  pushUndoEntry({
    label: `${labels[key] || '메모'} 수정`,
    coalesceKey: `aux-text::${key}`,
    undo: () => {
      state[key] = prevVal;
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state[key] = val;
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

// 통합 수업 제목 파서: '과목명 (교실명)' 형식일 때만 괄호 안을 교실로 분리, 나머지는 제목 원문 그대로 유지
function parseLessonTitle(rawTitle) {
  const title = String(rawTitle || '').trim();
  const isStudyHall = title.includes('면학') || title.includes('자습');
  const isExam = title.includes('시험');
  const isFreePeriod = title.includes('공강');
  const isDuty = title.includes('근무');
  const isExcluded = isStudyHall || isExam || isFreePeriod || isDuty;

  let subject = title;
  let className = '';

  const parenMatch = title.match(/^(.+?)\s*\(([^()]+)\)\s*$/);
  if (parenMatch) {
    const inside = parenMatch[2].trim();
    if (!isExcluded && inside !== '면학' && inside !== '자습' && inside !== '시험' && inside !== '근무') {
      subject = parenMatch[1].trim();
      className = inside;
    }
  }

  return { subject, className, isStudyHall, isExam, isFreePeriod, isDuty, isExcluded };
}

function getSubjectCellAttrs(cell, exactSubject = '', category = '') {
  const parsed = parseLessonTitle(cell);
  const subjKey = (exactSubject || parsed.subject || '').trim();
  const customColor = subjKey && state.subjectColors ? state.subjectColors[subjKey] : '';
  if (customColor) return getColorBadgeAttrs(customColor);
  if (category === '근무' || parsed.isDuty) return getColorBadgeAttrs('#C95880');
  if (!cell) return getColorBadgeAttrs(DEFAULT_COLOR_HEX);
  if (parsed.isFreePeriod) return { cls: 'subj-공강', style: '' };
  if (subjKey === '세계사') return getColorBadgeAttrs('#377A48');
  if (subjKey === '통합사회') return getColorBadgeAttrs('#3872A8');
  if (subjKey === '논술') return getColorBadgeAttrs('#7F55B2');
  return getColorBadgeAttrs(DEFAULT_COLOR_HEX);
}

function subjectClass(cell, exactSubject = '', category = '') {
  return getSubjectCellAttrs(cell, exactSubject, category).cls;
}

function getCategoryBadgeClass(catList, catName) {
  return getCategoryBadgeAttrs(catList, catName).cls;
}

function getWorkStatusBadgeClass(status) {
  const compact = String(status || '').replace(/\s+/g, '');
  if (compact === '완료') return 'st-완료';
  if (compact === '진행중') return 'st-진행중';
  return 'st-시작전';
}

function formatDdayLabel(dueDateStr) {
  if (!dueDateStr) return '';
  const [dy, dm, dd] = dueDateStr.split('-').map(Number);
  const todayUtc = Date.UTC(TODAY_YEAR, TODAY_MONTH, TODAY_DAY);
  const dueUtc = Date.UTC(dy, dm - 1, dd);
  const diffDays = Math.round((dueUtc - todayUtc) / 86400000);
  if (diffDays === 0) return 'D-Day';
  if (diffDays > 0) return `D-${diffDays}`;
  return `D+${Math.abs(diffDays)}`;
}

// 24-hour HH:MM direct numeric parser (e.g. '930' -> '09:30', '1430' -> '14:30', '8:5' -> '08:05')
function normalizeTimeInput(raw, fallback = '') {
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  let hh = NaN, mm = NaN;
  if (s.includes(':')) {
    const parts = s.split(':');
    hh = parseInt(parts[0], 10);
    mm = parts[1] === '' ? 0 : parseInt(parts[1], 10);
  } else {
    const digits = s.replace(/\D/g, '');
    if (digits.length === 1 || digits.length === 2) {
      hh = parseInt(digits, 10);
      mm = 0;
    } else if (digits.length === 3) {
      hh = parseInt(digits.slice(0, 1), 10);
      mm = parseInt(digits.slice(1, 3), 10);
    } else if (digits.length >= 4) {
      hh = parseInt(digits.slice(0, 2), 10);
      mm = parseInt(digits.slice(2, 4), 10);
    }
  }
  if (isNaN(hh) || isNaN(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    return fallback;
  }
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function timeToMinutes(tStr) {
  const norm = normalizeTimeInput(tStr, '');
  if (!norm) return null;
  const [h, m] = norm.split(':').map(Number);
  return h * 60 + m;
}

function getPeriodSlots() {
  if (Array.isArray(state.periodSlots) && state.periodSlots.length === DEFAULT_PERIOD_SLOTS.length) {
    return state.periodSlots;
  }
  return DEFAULT_PERIOD_SLOTS;
}

// Find overlapping period slot range (for 연강 / consecutive period merging)
function getEventPeriodRange(ev, slots = null) {
  const list = slots || getPeriodSlots();
  const evStart = timeToMinutes(ev.startTime || '');
  if (evStart === null) return null;
  let evEnd = timeToMinutes(ev.endTime || '');
  if (evEnd === null || evEnd <= evStart) evEnd = evStart + 50;

  const matched = [];
  list.forEach((slot, idx) => {
    const sStart = timeToMinutes(slot.start);
    const sEnd = timeToMinutes(slot.end);
    if (sStart !== null && sEnd !== null && evStart < sEnd && evEnd > sStart) {
      matched.push(idx);
    }
  });

  if (matched.length > 0) {
    return { startIdx: matched[0], endIdx: matched[matched.length - 1], span: matched[matched.length - 1] - matched[0] + 1 };
  }

  // Fallback: closest period start within 60 minutes
  let bestIdx = -1;
  let bestDiff = 61;
  list.forEach((slot, idx) => {
    const sStart = timeToMinutes(slot.start);
    if (sStart !== null) {
      const diff = Math.abs(evStart - sStart);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = idx;
      }
    }
  });
  if (bestIdx !== -1) return { startIdx: bestIdx, endIdx: bestIdx, span: 1 };
  return null;
}

function getPeriodFromTime(timeStr) {
  const range = getEventPeriodRange({ startTime: timeStr });
  if (!range) return null;
  const slots = getPeriodSlots();
  return slots[range.startIdx]?.period || null;
}

function normalizeLessonMeta(ev) {
  const parsed = parseLessonTitle(ev.title || '');
  const isStudyHall = Boolean(ev.isStudyHall) || parsed.isStudyHall;
  const isExam = Boolean(ev.isExam) || parsed.isExam;
  const isFreePeriod = parsed.isFreePeriod;
  const isDuty = parsed.isDuty;
  const isExcluded = isFreePeriod || isStudyHall || isExam || isDuty;
  return {
    subject: parsed.subject,
    className: isExcluded ? '' : parsed.className,
    isStudyHall,
    isExam,
    isFreePeriod,
    isDuty,
    isExcluded,
  };
}

function computeLessonSessions() {
  const lessonEvents = (state.events || [])
    .filter(e => e.category === '수업·면학' && e.date)
    .slice()
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.startTime || '08:40').localeCompare(b.startTime || '08:40');
    });

  const counters = {};
  const sessionMap = {};

  lessonEvents.forEach(ev => {
    const acYear = getAcademicYearFromYmd(ev.date);
    const meta = normalizeLessonMeta(ev);
    const period = getPeriodFromTime(ev.startTime || '08:40');

    let session = null;
    if (!meta.isExcluded && meta.subject && meta.className) {
      const key = `${acYear}::${meta.subject}::${meta.className}`;
      counters[key] = (counters[key] || 0) + 1;
      session = counters[key];
    }

    sessionMap[ev.id] = { ...meta, session, period };
  });

  return sessionMap;
}

function getAllAvailableSubjects(sessionMap = null) {
  const sMap = sessionMap || computeLessonSessions();
  const subjectSet = new Set(Object.keys(state.curriculumTopics || {}));
  Object.values(sMap).forEach(m => {
    if (m.subject && !m.isExcluded) subjectSet.add(m.subject);
  });
  if (subjectSet.size === 0) {
    ['논술', '세계사', '통합사회'].forEach(s => subjectSet.add(s));
  }
  return Array.from(subjectSet).sort((a, b) => a.localeCompare(b, 'ko'));
}

function getWeekDatesFromSunday(sundayStr) {
  const [y, m, d] = sundayStr.split('-').map(Number);
  const base = new Date(y, m - 1, d);
  const dows = ['일', '월', '화', '수', '목', '금', '토'];
  const list = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(base);
    cur.setDate(base.getDate() + i);
    const dateStr = formatLocalYmd(cur);
    list.push({
      date: dateStr,
      label: `${cur.getMonth() + 1}/${cur.getDate()}`,
      dow: dows[i],
      isSun: i === 0,
      isSat: i === 6,
      isToday: dateStr === TODAY_STR
    });
  }
  return list;
}

// Client-side recurrence date generator (matches Code.gs)
function generateRecurrenceDatesLocal(startDateStr, recurrence) {
  if (!recurrence || !recurrence.freq || recurrence.freq === 'none' || !recurrence.until) {
    return [startDateStr];
  }
  const untilStr = String(recurrence.until).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(untilStr) || untilStr < startDateStr) {
    return [startDateStr];
  }
  const [sy, sm, sd] = startDateStr.split('-').map(Number);
  const [uy, um, ud] = untilStr.split('-').map(Number);
  const startDt = new Date(sy, sm - 1, sd);
  const untilDt = new Date(uy, um - 1, ud, 23, 59, 59);
  const dates = [];
  const MAX = 100;

  if (recurrence.freq === 'daily') {
    const cur = new Date(startDt);
    while (cur <= untilDt && dates.length < MAX) {
      dates.push(formatLocalYmd(cur));
      cur.setDate(cur.getDate() + 1);
    }
  } else if (recurrence.freq === 'weekly') {
    const wds = (Array.isArray(recurrence.weekdays) && recurrence.weekdays.length > 0)
      ? recurrence.weekdays
      : [startDt.getDay()];
    const cur = new Date(startDt);
    while (cur <= untilDt && dates.length < MAX) {
      if (wds.includes(cur.getDay())) dates.push(formatLocalYmd(cur));
      cur.setDate(cur.getDate() + 1);
    }
  } else if (recurrence.freq === 'monthly') {
    for (let offset = 0; offset < MAX; offset++) {
      const lastDay = new Date(sy, sm - 1 + offset + 1, 0).getDate();
      const cur = new Date(sy, sm - 1 + offset, Math.min(sd, lastDay));
      if (cur > untilDt) break;
      dates.push(formatLocalYmd(cur));
    }
  }
  return dates.length > 0 ? dates : [startDateStr];
}

function syncWorkProjectCalendarEventLocal(project, serverCalEv = null) {
  if (!project) return;
  const existing = state.events.find(e => e.workProjectId === project.id || (project.gcalEventId && e.gcalEventId === project.gcalEventId));
  if (project.targetDate) {
    if (serverCalEv) {
      state.events = state.events.filter(e => e.workProjectId !== project.id && e.gcalEventId !== serverCalEv.gcalEventId);
      state.events.push({ ...serverCalEv, workProjectId: project.id });
    } else if (existing) {
      existing.title = project.name;
      existing.date = project.targetDate;
      existing.description = project.memo || '';
      existing.workProjectId = project.id;
    } else {
      state.events.push({
        id: 'ev-wp-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        date: project.targetDate,
        startTime: '',
        endTime: '',
        title: project.name,
        description: project.memo || '',
        category: '업무',
        gcal: CATEGORY_TO_GCAL['업무'],
        workProjectId: project.id,
        gcalEventId: project.gcalEventId || '',
        done: false
      });
    }
  } else if (existing) {
    state.events = state.events.filter(e => e.id !== existing.id);
  }
}

function syncWorkTaskCalendarEventLocal(task, serverCalEv = null) {
  if (!task) return;
  const existing = state.events.find(e => e.workTaskId === task.id || (task.gcalEventId && e.gcalEventId === task.gcalEventId));
  if (task.syncCalendar && task.dueDate) {
    if (serverCalEv) {
      state.events = state.events.filter(e => e.workTaskId !== task.id && (!serverCalEv.gcalEventId || e.gcalEventId !== serverCalEv.gcalEventId));
      state.events.push({ ...serverCalEv, workTaskId: task.id, done: task.status === '완료' });
      if (serverCalEv.gcalEventId) task.gcalEventId = serverCalEv.gcalEventId;
    } else if (existing) {
      existing.title = task.title;
      existing.date = task.dueDate;
      existing.description = task.memo || '';
      existing.done = task.status === '완료';
      existing.workTaskId = task.id;
    } else {
      state.events.push({
        id: 'ev-wt-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        date: task.dueDate,
        startTime: '',
        endTime: '',
        title: task.title,
        description: task.memo || '',
        category: '업무',
        gcal: CATEGORY_TO_GCAL['업무'],
        workTaskId: task.id,
        gcalEventId: task.gcalEventId || '',
        done: task.status === '완료',
      });
    }
  } else {
    state.events = state.events.filter(e => e.workTaskId !== task.id && (!task.gcalEventId || e.gcalEventId !== task.gcalEventId));
  }
}

// =========================================================================
// 5. CORE SHELL & 4-TAB INDEX RENDERING (SCROLL & CURSOR PRESERVED)
// =========================================================================
function renderIndexTabs() {
  const nav = document.getElementById('index-tabs');
  if (!nav) return;
  nav.innerHTML = TABS.map(t => {
    const isActive = state.activeTab === t.id;
    return `
      <button type="button" onclick="switchTab('${t.id}')"
        style="${isActive ? `--flag-accent:${t.accent};` : `background-color:${t.bg}; color:${t.text};`}"
        class="index-tab-btn ${isActive ? 'index-flag-active text-[#1E2D5A] font-extrabold' : 'index-flag-inactive font-semibold opacity-90 hover:opacity-100'} sm:py-3 rounded-t-lg sm:rounded-t-none sm:rounded-r-lg border sm:border-l-0 border-[#D8D3C8] flex items-center justify-center cursor-pointer select-none">
        <span class="index-flag-label">${t.label}</span>
      </button>
    `;
  }).join('');
}

function scrollToMobileEditor(anchorId) {
  if (window.innerWidth >= 640 || !anchorId) return;
  requestAnimationFrame(() => {
    const el = document.getElementById(anchorId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function scrollToMobileList(anchorId) {
  const el = anchorId ? document.getElementById(anchorId) : null;
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    const root = document.querySelector('#pages-root [data-scroll-key$="-root"]');
    if (root) root.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function switchTab(tabId) {
  state.activeTab = tabId;
  if (tabId === 'lesson') {
    state.lessonRightMode = 'empty';
    state.selectedLessonEventId = null;
    shouldAutoScrollCurriculum = false;
  } else if (tabId === 'research') {
    state.selectedResearchNoteId = null;
  } else if (tabId === 'work') {
    state.selectedWorkTaskId = null;
  } else if (tabId === 'lifestyle') {
    state.selectedLifeNoteId = null;
  }
  saveState();
  renderAll();
}

function renderAll(options = {}) {
  const root = document.getElementById('pages-root');
  if (!root) return;

  const isSameTab = lastRenderedTab === state.activeTab && !options.resetScroll;
  const savedScrolls = new Map();
  let savedFocus = null;

  if (isSameTab) {
    const scrollEls = root.querySelectorAll('.paper-scroll, textarea');
    scrollEls.forEach((el, idx) => {
      const key = el.dataset.scrollKey || el.id || `auto-scroll-${idx}`;
      if (!scrollResetKeys.has(key)) {
        savedScrolls.set(key, { top: el.scrollTop, left: el.scrollLeft });
      }
    });

    const active = document.activeElement;
    if (active && root.contains(active) && active.id && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
      savedFocus = {
        id: active.id,
        start: typeof active.selectionStart === 'number' ? active.selectionStart : null,
        end: typeof active.selectionEnd === 'number' ? active.selectionEnd : null,
        scrollTop: active.scrollTop,
      };
    }
  }
  scrollResetKeys.clear();

  try {
    renderIndexTabs();
    updateSyncIndicator();
    updateUndoButtonUI();

    const animCls = isSameTab ? '' : 'fade-quick';

    if (state.activeTab === 'monthly') {
      root.innerHTML = `
        <div class="flex-1 flex flex-col min-w-0 h-full p-2.5 sm:p-3.5 lg:p-4 overflow-hidden ${animCls} relative">
          ${renderMonthlySeamless()}
        </div>
      `;
    } else {
      let contentHtml = '';
      if (state.activeTab === 'lesson') contentHtml = renderLesson();
      else if (state.activeTab === 'research') contentHtml = renderResearch();
      else if (state.activeTab === 'work') contentHtml = renderWork();
      else if (state.activeTab === 'lifestyle') contentHtml = renderLifestyle();

      root.innerHTML = `
        <div class="flex-1 flex min-w-0 h-full overflow-hidden ${animCls}">
          ${contentHtml}
        </div>
      `;
    }

    lastRenderedTab = state.activeTab;

    if (isSameTab && savedScrolls.size > 0) {
      const nextScrollEls = root.querySelectorAll('.paper-scroll, textarea');
      nextScrollEls.forEach((el, idx) => {
        const key = el.dataset.scrollKey || el.id || `auto-scroll-${idx}`;
        const pos = savedScrolls.get(key);
        if (pos) {
          el.scrollTop = pos.top;
          el.scrollLeft = pos.left;
        }
      });
    }

    if (savedFocus) {
      const targetEl = document.getElementById(savedFocus.id);
      if (targetEl) {
        targetEl.focus({ preventScroll: true });
        if (savedFocus.start !== null && typeof targetEl.setSelectionRange === 'function') {
          try {
            targetEl.setSelectionRange(savedFocus.start, savedFocus.end ?? savedFocus.start);
          } catch (e) {}
        }
        targetEl.scrollTop = savedFocus.scrollTop;
      }
    }

    if (state.activeTab === 'lesson' && state.lessonRightMode === 'curriculum' && shouldAutoScrollCurriculum) {
      shouldAutoScrollCurriculum = false;
      requestAnimationFrame(() => scrollCurriculumToCurrentWeek());
    } else {
      shouldAutoScrollCurriculum = false;
    }
  } catch (err) {
    console.error('화면 렌더링 오류:', err);
    root.innerHTML = `
      <div class="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
        <div class="text-sm font-bold text-[#C85A53]">화면을 표시하는 중 오류가 발생했습니다.</div>
        <div class="text-[11px] text-[#6B6760] max-w-md break-words bg-[#F6F4EE] border border-[#E5E0D5] rounded-lg px-3 py-1.5">${esc(err?.message || String(err))}</div>
        <button type="button" onclick="openConnectionModal()" class="px-4 py-2 rounded-lg bg-[#1E2D5A] text-white text-xs font-semibold cursor-pointer">연결 설정 열기</button>
      </div>
    `;
  }
}

// =========================================================================
// 6. SHARED MODALS — UNIFIED LINK / MEMO / PHOTO HUB (수업 & 업무 공용)
// =========================================================================
let linkModalDraft = null; // { scope, linkId, type, name, url, memo, photos, uploading }

function getLinkListKey(scope) {
  return scope === 'work' ? 'workLinks' : 'lessonLinks';
}

function getLinkItemType(lnk) {
  const t = String(lnk?.type || '').trim();
  if (t === 'memo' || t === 'photo') return t;
  return 'link';
}

function getLinkItemPhotos(lnk) {
  if (!lnk) return [];
  const raw = Array.isArray(lnk.photos) ? lnk.photos : [];
  const clean = [];
  const seen = new Set();
  raw.forEach(item => {
    const url = typeof item === 'string' ? item.trim() : String(item?.url || '').trim();
    if (!url || seen.has(url)) return;
    seen.add(url);
    const resolvedUrl = (item && typeof item === 'object' && item.resolvedUrl)
      ? String(item.resolvedUrl).trim()
      : url;
    clean.push({ url, resolvedUrl: resolvedUrl || url });
  });
  if (clean.length === 0 && typeof lnk.photoUrl === 'string' && lnk.photoUrl.trim()) {
    const u = lnk.photoUrl.trim();
    clean.push({ url: u, resolvedUrl: String(lnk.resolvedPhotoUrl || u).trim() || u });
  }
  return clean;
}

function renderLinkHubItemBtn(scope, lnk) {
  const type = getLinkItemType(lnk);
  const photos = type === 'photo' ? getLinkItemPhotos(lnk) : [];
  let iconHtml = '';
  let tooltip = '';

  if (type === 'memo') {
    iconHtml = `<svg class="w-3 h-3 text-[#8C867C] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>`;
    tooltip = `${lnk.name} [메모] — 클릭: 메모 열기 / 꾹 누르기(우클릭): 편집`;
  } else if (type === 'photo') {
    iconHtml = `<svg class="w-3 h-3 text-[#8C867C] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>`;
    tooltip = `${lnk.name} [사진${photos.length > 0 ? ' ' + photos.length + '장' : ''}] — 클릭: 사진 보기 / 꾹 누르기(우클릭): 편집`;
  } else {
    iconHtml = `<span class="${scope === 'work' ? 'text-[9px]' : 'text-[9.5px]'} text-[#8C867C] shrink-0">↗</span>`;
    tooltip = `${lnk.name}${lnk.url ? ' (' + lnk.url + ')' : ''} — 클릭: 이동 / 꾹 누르기(우클릭): 편집`;
  }

  const sizeCls = scope === 'work'
    ? 'w-full px-2 py-1 text-[10.5px]'
    : 'px-2 py-1.5 text-[11px]';

  return `
    <button type="button"
      onpointerdown="handleLinkPointerDown(event, '${scope}', '${escJs(lnk.id)}')"
      onpointerup="handleLinkPointerEnd()"
      onpointerleave="handleLinkPointerEnd()"
      onpointercancel="handleLinkPointerEnd()"
      onclick="handleLinkClick(event, '${scope}', '${escJs(lnk.id)}')"
      oncontextmenu="event.preventDefault(); openLinkModal('${scope}', '${escJs(lnk.id)}')"
      title="${esc(tooltip)}"
      class="link-box-btn ${sizeCls} rounded-lg border border-[#E5E0D5] bg-[#FCFBF7] hover:bg-[#EEF3FA] hover:border-[#1E2D5A]/45 font-semibold text-[#1E2D5A] transition-colors cursor-pointer flex items-center justify-between gap-1 min-w-0">
      <span class="truncate">${esc(lnk.name)}</span>
      ${iconHtml}
    </button>
  `;
}

function handleLinkPointerDown(e, scope, linkId) {
  if (e.button === 2) return;
  linkLongPressTriggered = false;
  if (linkPressTimer) clearTimeout(linkPressTimer);
  linkPressTimer = setTimeout(() => {
    linkLongPressTriggered = true;
    openLinkModal(scope, linkId);
  }, 480);
}

function handleLinkPointerEnd() {
  if (linkPressTimer) {
    clearTimeout(linkPressTimer);
    linkPressTimer = null;
  }
}

function handleLinkClick(e, scope, linkId) {
  if (linkLongPressTriggered) {
    linkLongPressTriggered = false;
    e.preventDefault();
    return;
  }
  const listKey = getLinkListKey(scope);
  const lnk = (state[listKey] || []).find(x => x.id === linkId);
  if (!lnk) return;

  const type = getLinkItemType(lnk);
  if (type === 'memo') {
    openLinkMemoModal(scope, linkId);
    return;
  }
  if (type === 'photo') {
    const photos = getLinkItemPhotos(lnk);
    if (photos.length === 0) {
      openLinkModal(scope, linkId);
      return;
    }
    openLinkPhotoLightbox(scope, linkId, 0);
    return;
  }

  if (!lnk.url || !lnk.url.trim()) {
    openLinkModal(scope, linkId);
    return;
  }
  let targetUrl = lnk.url.trim();
  if (!/^https?:\/\//i.test(targetUrl)) targetUrl = 'https://' + targetUrl;
  window.open(targetUrl, '_blank', 'noopener,noreferrer');
}

function openLinkMemoModal(scope, linkId) {
  const listKey = getLinkListKey(scope);
  const lnk = (state[listKey] || []).find(x => x.id === linkId);
  if (!lnk) return;
  linkModalDraft = null;

  const scopeLabel = scope === 'work' ? '행정 링크' : '관련 링크';
  document.getElementById('modal-subtitle').textContent = `${scopeLabel} · 메모 (바로 편집·저장 가능 · 꾹 누르기/우클릭: 이름·유형 편집)`;
  document.getElementById('modal-title').textContent = lnk.name || '메모';

  document.getElementById('modal-body').innerHTML = `
    <textarea id="lnk-view-memo" rows="18"
      placeholder="자주 참고할 내용, 코드, 절차, 연락처 등을 자유롭게 기록하세요..."
      class="w-full min-h-[58vh] sm:min-h-[62vh] resize-y text-xs leading-relaxed bg-white border border-[#E5E0D5] rounded-lg p-3.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A] paper-scroll">${esc(lnk.memo || '')}</textarea>
  `;

  document.getElementById('modal-footer').innerHTML = `
    <div class="flex items-center gap-1.5">
      <button type="button" onclick="copyLinkMemoPopup()" class="px-2.5 py-1.5 rounded-lg border border-[#E5E0D5] bg-white hover:bg-[#F2EFE8] text-xs font-semibold text-[#4E4A43] cursor-pointer">복사</button>
      <button type="button" onclick="openLinkModal('${scope}', '${escJs(lnk.id)}')" class="px-2.5 py-1.5 rounded-lg border border-[#E5E0D5] bg-white hover:bg-[#F2EFE8] text-xs font-semibold text-[#1E2D5A] cursor-pointer">편집</button>
    </div>
    <div class="flex items-center gap-1.5">
      <button type="button" onclick="closeModal()" class="px-3 py-1.5 rounded-lg text-xs text-[#6B6760] hover:bg-[#EAE6DC] cursor-pointer">닫기</button>
      <button type="button" onclick="saveLinkMemoPopup('${scope}', '${escJs(lnk.id)}')" class="px-3.5 py-1.5 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-xs font-semibold cursor-pointer">저장</button>
    </div>
  `;

  showModal('memo');
  setTimeout(() => document.getElementById('lnk-view-memo')?.focus(), 40);
}

function copyLinkMemoPopup() {
  const el = document.getElementById('lnk-view-memo');
  const txt = el ? el.value : '';
  if (!txt) {
    showToast('복사할 내용이 없습니다');
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt)
      .then(() => showToast('메모가 복사되었습니다'))
      .catch(() => showToast('클립보드 복사에 실패했습니다', true));
  } else if (el) {
    el.select();
    document.execCommand('copy');
    showToast('메모가 복사되었습니다');
  }
}

function saveLinkMemoPopup(scope, linkId) {
  const listKey = getLinkListKey(scope);
  const target = (state[listKey] || []).find(x => x.id === linkId);
  const el = document.getElementById('lnk-view-memo');
  if (!target || !el) return;

  const nextMemo = el.value;
  if ((target.memo || '') === nextMemo) {
    closeModal();
    return;
  }
  const prevLinks = deepClone(state[listKey]);
  target.memo = nextMemo;
  const nextLinks = deepClone(state[listKey]);

  closeModal();
  saveState('메모가 저장되었습니다');
  syncAuxStateDebounced();
  renderAll();

  pushUndoEntry({
    label: `메모 [${target.name}] 수정`,
    undo: () => {
      state[listKey] = deepClone(prevLinks);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state[listKey] = deepClone(nextLinks);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

function openLinkPhotoLightbox(scope, linkId, startIdx = 0) {
  const listKey = getLinkListKey(scope);
  const lnk = (state[listKey] || []).find(x => x.id === linkId);
  if (!lnk) return;
  const photos = getLinkItemPhotos(lnk);
  if (photos.length === 0) {
    openLinkModal(scope, linkId);
    return;
  }
  linkModalDraft = null;

  const scopeLabel = scope === 'work' ? '행정 링크' : '관련 링크';
  let curIdx = Math.max(0, Math.min(startIdx, photos.length - 1));

  const renderLightbox = () => {
    const item = photos[curIdx];
    const src = item.resolvedUrl || item.url;
    document.getElementById('modal-subtitle').textContent = `${scopeLabel} · 사진 ${curIdx + 1} / ${photos.length}`;
    document.getElementById('modal-title').textContent = lnk.name || '첨부 사진';
    document.getElementById('modal-body').innerHTML = `
      <div class="relative flex items-center justify-center bg-[#F2EFE8] rounded-xl overflow-hidden min-h-[320px] max-h-[68vh]">
        <img src="${esc(src)}" alt="${esc(lnk.name)}" class="max-h-[68vh] max-w-full object-contain" />
        ${photos.length > 1 ? `
          <button type="button" onclick="window._lnkLbStep(-1)" class="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white text-base font-bold flex items-center justify-center cursor-pointer">‹</button>
          <button type="button" onclick="window._lnkLbStep(1)" class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white text-base font-bold flex items-center justify-center cursor-pointer">›</button>
        ` : ''}
      </div>
      ${photos.length > 1 ? `
        <div class="flex items-center gap-1.5 overflow-x-auto paper-scroll pt-1">
          ${photos.map((p, i) => `
            <button type="button" onclick="window._lnkLbJump(${i})"
              class="w-12 h-12 rounded-lg overflow-hidden border shrink-0 cursor-pointer transition-all ${i === curIdx ? 'border-[#1E2D5A] ring-2 ring-[#1E2D5A]/50' : 'border-[#E5E0D5] opacity-70 hover:opacity-100'}">
              <img src="${esc(p.resolvedUrl || p.url)}" class="w-full h-full object-cover" />
            </button>
          `).join('')}
        </div>
      ` : ''}
    `;
    document.getElementById('modal-footer').innerHTML = `
      <div class="flex items-center gap-1.5">
        ${!item.url.startsWith('data:') ? `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg border border-[#E5E0D5] bg-white hover:bg-[#F2EFE8] text-[11px] font-semibold text-[#1E2D5A]">원본 열기 ↗</a>` : ''}
        <button type="button" onclick="openLinkModal('${scope}', '${escJs(lnk.id)}')" class="px-2.5 py-1 rounded-lg border border-[#E5E0D5] bg-white hover:bg-[#F2EFE8] text-[11px] font-semibold text-[#4E4A43] cursor-pointer">편집</button>
      </div>
      <button type="button" onclick="closeModal()" class="px-3.5 py-1.5 rounded-lg bg-[#1E2D5A] text-white text-xs font-semibold cursor-pointer">닫기</button>
    `;
  };

  window._lnkLbStep = (delta) => {
    curIdx = (curIdx + delta + photos.length) % photos.length;
    renderLightbox();
  };
  window._lnkLbJump = (i) => {
    curIdx = i;
    renderLightbox();
  };

  renderLightbox();
  showModal('photo');
}

function captureLinkModalInputs() {
  if (!linkModalDraft) return;
  const nameEl = document.getElementById('lnk-modal-name');
  if (nameEl) linkModalDraft.name = nameEl.value;
  const urlEl = document.getElementById('lnk-modal-url');
  if (urlEl) linkModalDraft.url = urlEl.value;
  const memoEl = document.getElementById('lnk-modal-memo');
  if (memoEl) linkModalDraft.memo = memoEl.value;
}

function switchLinkModalType(nextType) {
  if (!linkModalDraft) return;
  captureLinkModalInputs();
  linkModalDraft.type = (nextType === 'memo' || nextType === 'photo') ? nextType : 'link';
  renderLinkModalBody();
}

function renderLinkModalBody() {
  if (!linkModalDraft) return;
  const { scope, linkId, type, name, url, memo, photos, uploading } = linkModalDraft;
  const scopeLabel = scope === 'work' ? '행정 링크' : '관련 링크';
  const typeMeta = [
    { id: 'link', label: '링크' },
    { id: 'memo', label: '메모' },
    { id: 'photo', label: '사진' },
  ];

  setModalSize(type === 'memo' ? 'memo-edit' : type === 'photo' ? 'photo-edit' : 'default');
  document.getElementById('modal-subtitle').textContent = '링크 · 메모 · 사진 중 하나를 선택하세요 (클릭: 열기 / 꾹 누르기·우클릭: 편집)';
  document.getElementById('modal-title').textContent = linkId ? `${scopeLabel} 수정` : `새 ${scopeLabel} 추가`;

  let typeFieldsHtml = '';
  if (type === 'link') {
    typeFieldsHtml = `
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1">이동할 URL</label>
        <input id="lnk-modal-url" type="text" required value="${esc(url)}"
          placeholder="https://..."
          class="w-full text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#1E2D5A]" />
      </div>
    `;
  } else if (type === 'memo') {
    typeFieldsHtml = `
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1">메모 내용 (클릭 시 팝업으로 열립니다)</label>
        <textarea id="lnk-modal-memo" rows="13"
          placeholder="자주 확인하는 학교 코드, 비밀번호, 업무 절차, 수업 안내 문구 등을 적어두세요..."
          class="w-full min-h-[38vh] sm:min-h-[42vh] resize-y text-xs leading-relaxed bg-white border border-[#E5E0D5] rounded-lg p-3 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A] paper-scroll">${esc(memo)}</textarea>
      </div>
    `;
  } else {
    typeFieldsHtml = `
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <label class="text-[11px] font-bold text-[#6B6760]">첨부 사진 (${photos.length}장 · 클릭 시 팝업으로 표시)</label>
          <span class="text-[10px] text-[#99948B]">드래그 · Ctrl+V 지원</span>
        </div>

        <div class="flex items-center gap-1.5">
          <input id="lnk-photo-file-input" type="file" accept="image/*" multiple class="hidden"
            onchange="handleLinkModalPhotoFileChange(event)" />
          <button type="button" onclick="triggerLinkModalPhotoPicker()"
            class="px-2.5 py-1.5 rounded-lg border border-[#1E2D5A]/30 bg-[#EEF3FA] hover:bg-[#DCE6F5] text-[11px] font-bold text-[#1E2D5A] shrink-0 cursor-pointer transition-colors">
            + 사진 첨부
          </button>
          <input id="lnk-modal-photo-url" type="text" value=""
            onkeydown="if (event.key === 'Enter') { event.preventDefault(); addLinkModalPhotoUrl(); }"
            placeholder="사진 URL 붙여넣고 Enter..."
            class="flex-1 min-w-0 text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
          <button type="button" onclick="addLinkModalPhotoUrl()"
            class="px-2.5 py-1.5 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[11px] font-bold text-[#1E2D5A] shrink-0 cursor-pointer">추가</button>
        </div>

        <div ondragover="handleLinkModalPhotoDragOver(event)"
          ondragleave="handleLinkModalPhotoDragLeave(event)"
          ondrop="handleLinkModalPhotoDrop(event)"
          class="relative min-h-[120px] rounded-xl border border-dashed border-[#D8D3C8] bg-[#FAF9F5] p-2 transition-all">
          ${photos.length === 0 ? `
            <button type="button" onclick="triggerLinkModalPhotoPicker()"
              class="w-full h-[108px] flex flex-col items-center justify-center text-center text-[#99948B] hover:text-[#1E2D5A] cursor-pointer gap-1">
              <span class="text-xl opacity-75">📷</span>
              <span class="text-[11px] font-semibold">시간표·배치도·안내문 등 사진을 첨부하세요</span>
              <span class="text-[9.5px] opacity-80">클릭 · 파일 드래그 · Ctrl+V 붙여넣기</span>
            </button>
          ` : `
            <div class="grid grid-cols-3 gap-2">
              ${photos.map((p, idx) => `
                <div class="aspect-square rounded-lg overflow-hidden border border-[#E5E0D5] bg-white relative group">
                  <img src="${esc(p.resolvedUrl || p.url)}" alt="첨부 ${idx + 1}" class="w-full h-full object-cover" />
                  <span class="absolute top-1 left-1 px-1.5 py-[1px] rounded bg-black/60 text-white text-[9px] font-bold">${idx + 1}</span>
                  <button type="button" onclick="removeLinkModalPhotoAt(${idx})" title="사진 제거"
                    class="absolute top-1 right-1 px-1.5 py-[1px] rounded bg-[#A8322B]/85 hover:bg-[#A8322B] text-white text-[9.5px] font-bold cursor-pointer">✕</button>
                </div>
              `).join('')}
            </div>
          `}
          ${uploading ? `
            <div class="absolute inset-0 z-10 rounded-xl bg-[#1E2D5A]/55 backdrop-blur-[1px] flex flex-col items-center justify-center gap-1.5 text-white">
              <svg class="w-5 h-5 spin-sync" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span class="text-[10.5px] font-bold">드라이브 업로드 중...</span>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  document.getElementById('modal-body').innerHTML = `
    <form id="shared-link-form" onsubmit="saveLinkModal(event, '${scope}', '${linkId ? escJs(linkId) : ''}')" class="space-y-3">
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1.5">유형 선택</label>
        <div class="grid grid-cols-3 gap-1.5">
          ${typeMeta.map(tm => `
            <button type="button" onclick="switchLinkModalType('${tm.id}')"
              class="py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${type === tm.id ? 'bg-[#1E2D5A] text-white border-[#1E2D5A]' : 'bg-white text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
              ${tm.label}
            </button>
          `).join('')}
        </div>
      </div>
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1">표시 이름</label>
        <input id="lnk-modal-name" type="text" required value="${esc(name)}"
          placeholder="${type === 'memo' ? '예: 학교 기본정보, 교실 와이파이, 기안 양식 메모' : type === 'photo' ? '예: 좌석 배치도, 학사일정표, 교내 배치도' : (scope === 'work' ? '예: 업무 드라이브, 기안서 양식, 부서 매뉴얼' : '예: 나이스(NEIS), 구글 드라이브, 수업 자료실')}"
          class="w-full text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#1E2D5A]" />
      </div>
      ${typeFieldsHtml}
    </form>
  `;

  document.getElementById('modal-footer').innerHTML = `
    <div>
      ${linkId ? `<button type="button" onclick="deleteLinkModal('${scope}', '${escJs(linkId)}')" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>` : ''}
    </div>
    <div class="flex items-center gap-1.5">
      <button type="button" onclick="closeModal()" class="px-3 py-1.5 rounded-lg text-xs text-[#6B6760] hover:bg-[#EAE6DC] cursor-pointer">취소</button>
      <button type="button" onclick="document.getElementById('shared-link-form')?.requestSubmit()" ${uploading ? 'disabled' : ''}
        class="px-3.5 py-1.5 rounded-lg bg-[#1E2D5A] text-white text-xs font-semibold cursor-pointer disabled:opacity-50">저장</button>
    </div>
  `;
}

function openLinkModal(scope, linkId) {
  const listKey = getLinkListKey(scope);
  const existing = linkId ? (state[listKey] || []).find(x => x.id === linkId) : null;
  linkModalDraft = {
    scope,
    linkId: existing ? existing.id : '',
    type: existing ? getLinkItemType(existing) : 'link',
    name: existing?.name || '',
    url: existing?.url || '',
    memo: existing?.memo || '',
    photos: existing ? deepClone(getLinkItemPhotos(existing)) : [],
    uploading: false,
  };
  renderLinkModalBody();
  const initSize = linkModalDraft.type === 'memo' ? 'memo-edit' : linkModalDraft.type === 'photo' ? 'photo-edit' : 'default';
  showModal(initSize);
  setTimeout(() => document.getElementById('lnk-modal-name')?.focus(), 40);
}

function triggerLinkModalPhotoPicker() {
  const inp = document.getElementById('lnk-photo-file-input');
  if (inp) {
    inp.value = '';
    inp.click();
  }
}

function handleLinkModalPhotoFileChange(e) {
  const files = Array.from(e.target?.files || []).filter(f => String(f.type || '').startsWith('image/'));
  if (files.length === 0) return;
  attachLinkModalPhotoFiles(files);
}

function handleLinkModalPhotoDragOver(e) {
  if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  e.currentTarget.classList.add('ring-2', 'ring-[#1E2D5A]', 'bg-[#EEF3FA]');
}

function handleLinkModalPhotoDragLeave(e) {
  e.currentTarget.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#EEF3FA]');
}

function handleLinkModalPhotoDrop(e) {
  e.preventDefault();
  e.currentTarget.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#EEF3FA]');
  const files = Array.from(e.dataTransfer?.files || []).filter(f => String(f.type || '').startsWith('image/'));
  if (files.length === 0) {
    showToast('이미지 파일(JPG, PNG, WEBP 등)만 첨부할 수 있습니다', true);
    return;
  }
  attachLinkModalPhotoFiles(files);
}

async function attachLinkModalPhotoFiles(files) {
  if (!linkModalDraft || !Array.isArray(files) || files.length === 0) return;
  if (linkModalDraft.uploading) {
    showToast('이전 사진을 업로드하는 중입니다. 잠시만 기다려 주세요.');
    return;
  }
  captureLinkModalInputs();
  const isLive = isLiveMode();

  try {
    linkModalDraft.uploading = true;
    renderLinkModalBody();

    for (let i = 0; i < files.length; i++) {
      const compressed = await compressImageFileToJpeg(files[i], isLive ? 1440 : 840, isLive ? 0.84 : 0.72);
      if (!isLive) {
        linkModalDraft.photos.push({ url: compressed.dataUrl, resolvedUrl: compressed.dataUrl });
      } else {
        const res = await callGasApi('uploadAuxPhoto', {
          fileName: compressed.fileName,
          mimeType: compressed.mimeType,
          base64: compressed.base64,
          noteTitle: linkModalDraft.name || '링크사진',
          noteDate: TODAY_STR,
        });
        const uploadedUrl = String(res?.photoUrl || res?.url || '').trim();
        if (!uploadedUrl) throw new Error('드라이브에서 사진 URL을 받지 못했습니다.');
        linkModalDraft.photos.push({ url: uploadedUrl, resolvedUrl: uploadedUrl });
      }
    }

    if (linkModalDraft) {
      linkModalDraft.uploading = false;
      renderLinkModalBody();
      showToast(`사진 ${files.length}장이 첨부되었습니다 (저장을 눌러 확정하세요)`);
    }
  } catch (err) {
    console.error('링크 사진 업로드 실패:', err);
    if (linkModalDraft) {
      linkModalDraft.uploading = false;
      renderLinkModalBody();
    }
    showToast('사진 첨부 실패: ' + String(err?.message || err), true);
  }
}

function addLinkModalPhotoUrl() {
  if (!linkModalDraft) return;
  captureLinkModalInputs();
  const inp = document.getElementById('lnk-modal-photo-url');
  const rawUrl = (inp?.value || '').trim();
  if (!rawUrl) return;
  if (linkModalDraft.photos.some(p => p.url === rawUrl)) {
    showToast('이미 추가된 사진 URL입니다');
    if (inp) inp.value = '';
    return;
  }
  linkModalDraft.photos.push({ url: rawUrl, resolvedUrl: rawUrl });
  renderLinkModalBody();
}

function removeLinkModalPhotoAt(idx) {
  if (!linkModalDraft) return;
  captureLinkModalInputs();
  if (idx < 0 || idx >= linkModalDraft.photos.length) return;
  linkModalDraft.photos.splice(idx, 1);
  renderLinkModalBody();
}

function saveLinkModal(e, scope, linkId) {
  e.preventDefault();
  if (!linkModalDraft) return;
  captureLinkModalInputs();

  const type = linkModalDraft.type || 'link';
  const name = String(linkModalDraft.name || '').trim();
  if (!name) return;

  let url = '';
  let memo = '';
  let photos = [];

  if (type === 'link') {
    url = String(linkModalDraft.url || '').trim();
    if (!url) {
      showToast('이동할 URL을 입력해 주세요', true);
      return;
    }
  } else if (type === 'memo') {
    memo = String(linkModalDraft.memo || '');
  } else if (type === 'photo') {
    const typedUrl = (document.getElementById('lnk-modal-photo-url')?.value || '').trim();
    photos = deepClone(linkModalDraft.photos || []);
    if (typedUrl && !photos.some(p => p.url === typedUrl)) {
      photos.push({ url: typedUrl, resolvedUrl: typedUrl });
    }
    if (photos.length === 0) {
      showToast('사진을 1장 이상 첨부하거나 URL을 입력해 주세요', true);
      return;
    }
  }

  const listKey = getLinkListKey(scope);
  if (!Array.isArray(state[listKey])) state[listKey] = [];
  const prevLinks = deepClone(state[listKey]);

  const itemData = {
    id: linkId || ((scope === 'work' ? 'wlnk-' : 'lnk-') + Date.now()),
    type,
    name,
    url,
    memo,
    photos,
  };

  if (linkId) {
    const idx = state[listKey].findIndex(x => x.id === linkId);
    if (idx !== -1) state[listKey][idx] = itemData;
    else state[listKey].push(itemData);
  } else {
    state[listKey].push(itemData);
  }
  const nextLinks = deepClone(state[listKey]);
  const typeLabel = type === 'memo' ? '메모' : type === 'photo' ? '사진' : '링크';

  closeModal();
  saveState(`${typeLabel} [${name}] 저장되었습니다`);
  syncAuxStateDebounced();
  renderAll();

  pushUndoEntry({
    label: linkId ? `${typeLabel} [${name}] 수정` : `${typeLabel} [${name}] 추가`,
    undo: () => {
      state[listKey] = deepClone(prevLinks);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state[listKey] = deepClone(nextLinks);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

function deleteLinkModal(scope, linkId) {
  const listKey = getLinkListKey(scope);
  const prevLinks = deepClone(state[listKey] || []);
  const target = prevLinks.find(x => x.id === linkId);
  state[listKey] = (state[listKey] || []).filter(x => x.id !== linkId);
  const nextLinks = deepClone(state[listKey]);

  closeModal();
  saveState();
  syncAuxStateDebounced();
  renderAll();

  const entryId = pushUndoEntry({
    label: `항목 [${target?.name || ''}] 삭제`,
    undo: () => {
      state[listKey] = deepClone(prevLinks);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state[listKey] = deepClone(nextLinks);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
  showToast('항목이 삭제되었습니다', { actionLabel: '실행 취소', onAction: () => undoByEntryId(entryId) });
}

// Ctrl+V clipboard image paste support while Link Photo Modal is open
document.addEventListener('paste', (e) => {
  const backdrop = document.getElementById('modal-backdrop');
  if (!backdrop || backdrop.classList.contains('hidden')) return;
  if (!linkModalDraft || linkModalDraft.type !== 'photo') return;
  const items = Array.from(e.clipboardData?.items || []);
  const imgFiles = items
    .filter(it => String(it.type || '').startsWith('image/'))
    .map(it => it.getAsFile())
    .filter(Boolean);
  if (imgFiles.length === 0) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  attachLinkModalPhotoFiles(imgFiles);
});

// =========================================================================
// 7. UNIFIED CATEGORY MANAGER MODAL (Free HEX Color + Drive JSON Sync)
// =========================================================================
const CATEGORY_CONFIG = {
  life: {
    title: '일상 기록 분류 · 색상 관리',
    placeholder: '새 분류 이름 (예: 독서, 영화, 여행)...',
    footerHint: '구글 드라이브(life.json)에 자유 색상으로 저장됩니다.',
    itemLabel: '기록',
    listKey: 'lifeCategories',
    itemsKey: 'lifeNotes',
    itemField: 'tag',
    filterKey: 'lifeNoteFilter',
    idPrefix: 'lc-',
  }
};

function syncCategoriesToDrive(type) {
  if (!isLiveMode()) return;
  const cfg = CATEGORY_CONFIG[type];
  if (!cfg) return;
  scheduleDebouncedSync(`cats::${type}`, async () => {
    await callGasApi('updateCategoryOptions', {
      type,
      categories: state[cfg.listKey].map(c => ({ id: c.id, name: c.name, color: c.color }))
    });
  }, 400);
}

function openManageCategoriesModal(type) {
  const cfg = CATEGORY_CONFIG[type];
  if (!cfg) return;

  const renderCatBody = () => {
    const categories = state[cfg.listKey];
    document.getElementById('modal-subtitle').textContent = '프리셋 색상이나 컬러 피커로 원하는 색을 자유롭게 지정하세요.';
    document.getElementById('modal-title').textContent = cfg.title;
    document.getElementById('modal-body').innerHTML = `
      <form onsubmit="addManagedCategory(event, '${type}')" class="flex items-center gap-1.5 pb-3 border-b border-[#E5E0D5]">
        <input id="new-cat-color" type="color" value="#3872A8" title="새 분류 색상 자유 선택"
          class="diary-color-input w-8 h-8 shrink-0" />
        <input id="new-cat-name" type="text" placeholder="${cfg.placeholder}" class="flex-1 text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
        <button type="submit" class="px-3 py-1.5 rounded-lg bg-[#1E2D5A] text-white text-xs font-semibold cursor-pointer">추가</button>
      </form>

      <div class="space-y-2 max-h-[280px] overflow-y-auto paper-scroll pr-1">
        ${categories.map(c => {
          const badge = getColorBadgeAttrs(c.color);
          const hexVal = getColorDotHex(c.color);
          return `
            <div class="flex items-center justify-between gap-2 p-2.5 bg-white border border-[#E5E0D5] rounded-lg">
              <div class="flex items-center gap-2 min-w-0">
                <span class="text-[11px] font-bold px-2 py-0.5 rounded ${badge.cls}" style="${badge.style}">${esc(c.name)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <input type="color" value="${hexVal}"
                  onchange="changeManagedCategoryColor('${type}', '${escJs(c.id)}', this.value)"
                  title="원하는 HEX 색상 직접 선택"
                  class="diary-color-input w-6 h-6 shrink-0" />
                <select onchange="changeManagedCategoryColor('${type}', '${escJs(c.id)}', this.value)" class="text-[11px] bg-[#F6F4EE] border border-[#E5E0D5] rounded px-1.5 py-0.5">
                  ${!COLOR_PRESETS.some(p => isSameColorVal(c.color, p.id)) ? `<option value="${esc(hexVal)}" selected>커스텀 (${esc(hexVal)})</option>` : ''}
                  ${COLOR_PRESETS.map(col => `<option value="${col.id}" ${isSameColorVal(c.color, col.id) ? 'selected' : ''}>${col.label}</option>`).join('')}
                </select>
                ${categories.length > 1 ? `
                  <button type="button" onclick="deleteManagedCategory('${type}', '${escJs(c.id)}')" class="text-[11px] text-[#C85A53] hover:bg-[#FCEAE8] px-2 py-0.5 rounded font-semibold cursor-pointer">삭제</button>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    document.getElementById('modal-footer').innerHTML = `
      <div class="flex items-center gap-2">
        ${type === 'life' ? `<button type="button" onclick="resetLifeCategoriesToPreset()" class="px-2.5 py-1 rounded-lg border border-[#E5E0D5] bg-white hover:bg-[#F2EFE8] text-[11px] font-semibold text-[#1E2D5A] cursor-pointer">기본 6분류 복원</button>` : `<span class="text-[11px] text-[#8C867C]">${cfg.footerHint}</span>`}
      </div>
      <button type="button" onclick="closeModal()" class="px-3.5 py-1.5 rounded-lg bg-[#1E2D5A] text-white text-xs font-semibold cursor-pointer">완료</button>
    `;
  };

  window._refreshActiveCatModal = renderCatBody;
  renderCatBody();
  showModal();
}

function addManagedCategory(e, type) {
  e.preventDefault();
  const cfg = CATEGORY_CONFIG[type];
  const name = document.getElementById('new-cat-name').value.trim();
  const color = document.getElementById('new-cat-color').value;
  if (!name) return;
  if (state[cfg.listKey].some(c => c.name === name)) {
    showToast('이미 존재하는 분류 이름입니다');
    return;
  }
  const prevCats = deepClone(state[cfg.listKey]);
  state[cfg.listKey].push({ id: cfg.idPrefix + Date.now(), name, color });
  const nextCats = deepClone(state[cfg.listKey]);
  saveState(`분류 [${name}]가 추가됨`);
  syncCategoriesToDrive(type);
  renderAll();
  window._refreshActiveCatModal?.();

  pushUndoEntry({
    label: `분류 [${name}] 추가`,
    undo: () => {
      state[cfg.listKey] = deepClone(prevCats);
      saveState();
      syncCategoriesToDrive(type);
      renderAll();
    },
    redo: () => {
      state[cfg.listKey] = deepClone(nextCats);
      saveState();
      syncCategoriesToDrive(type);
      renderAll();
    },
  });
}

function changeManagedCategoryColor(type, catId, newColor) {
  const cfg = CATEGORY_CONFIG[type];
  const cat = state[cfg.listKey].find(c => c.id === catId);
  if (!cat) return;
  const prevCats = deepClone(state[cfg.listKey]);
  cat.color = newColor;
  const nextCats = deepClone(state[cfg.listKey]);
  saveState();
  syncCategoriesToDrive(type);
  renderAll();
  window._refreshActiveCatModal?.();

  pushUndoEntry({
    label: `분류 [${cat.name}] 색상 변경`,
    undo: () => {
      state[cfg.listKey] = deepClone(prevCats);
      saveState();
      syncCategoriesToDrive(type);
      renderAll();
    },
    redo: () => {
      state[cfg.listKey] = deepClone(nextCats);
      saveState();
      syncCategoriesToDrive(type);
      renderAll();
    },
  });
}

function deleteManagedCategory(type, catId) {
  const cfg = CATEGORY_CONFIG[type];
  if (state[cfg.listKey].length <= 1) return;
  const target = state[cfg.listKey].find(c => c.id === catId);
  if (!target) return;

  const prevCats = deepClone(state[cfg.listKey]);
  const prevItemTags = state[cfg.itemsKey].map(item => ({ id: item.id, val: item[cfg.itemField] }));
  const prevFilter = state[cfg.filterKey];

  state[cfg.listKey] = state[cfg.listKey].filter(c => c.id !== catId);
  const fallbackName = state[cfg.listKey][0].name;
  state[cfg.itemsKey].forEach(item => {
    if (item[cfg.itemField] === target.name) item[cfg.itemField] = fallbackName;
  });
  if (state[cfg.filterKey] === target.name) state[cfg.filterKey] = '전체';

  const nextCats = deepClone(state[cfg.listKey]);
  saveState();
  syncCategoriesToDrive(type);
  renderAll();
  window._refreshActiveCatModal?.();

  const entryId = pushUndoEntry({
    label: `분류 [${target.name}] 삭제`,
    undo: () => {
      state[cfg.listKey] = deepClone(prevCats);
      const map = new Map(prevItemTags.map(x => [x.id, x.val]));
      state[cfg.itemsKey].forEach(item => {
        if (map.has(item.id)) item[cfg.itemField] = map.get(item.id);
      });
      state[cfg.filterKey] = prevFilter;
      saveState();
      syncCategoriesToDrive(type);
      renderAll();
    },
    redo: () => {
      state[cfg.listKey] = deepClone(nextCats);
      state[cfg.itemsKey].forEach(item => {
        if (item[cfg.itemField] === target.name) item[cfg.itemField] = fallbackName;
      });
      if (state[cfg.filterKey] === target.name) state[cfg.filterKey] = '전체';
      saveState();
      syncCategoriesToDrive(type);
      renderAll();
    },
  });
  showToast(`분류 [${target.name}] 삭제됨`, { actionLabel: '실행 취소', onAction: () => undoByEntryId(entryId) });
}

function resetLifeCategoriesToPreset() {
  const prevCats = deepClone(state.lifeCategories);
  state.lifeCategories = getDefaultLifeCategories();
  const nextCats = deepClone(state.lifeCategories);
  saveState('일상 6개 분류(빨·주·노·초·파·보)가 적용되었습니다');
  syncCategoriesToDrive('life');
  renderAll();
  window._refreshActiveCatModal?.();

  pushUndoEntry({
    label: '일상 6분류 프리셋 적용',
    undo: () => {
      state.lifeCategories = deepClone(prevCats);
      saveState();
      syncCategoriesToDrive('life');
      renderAll();
    },
    redo: () => {
      state.lifeCategories = deepClone(nextCats);
      saveState();
      syncCategoriesToDrive('life');
      renderAll();
    },
  });
}

// =========================================================================
// 8. CONNECTION SETUP, DRIVE STORAGE MONITOR & ONE-CLICK BACKUP MODAL
// =========================================================================
function openConnectionModal() {
  const connected = isLiveMode();
  document.getElementById('modal-subtitle').textContent = 'Google Drive JSON · Google Calendar · Apps Script';
  document.getElementById('modal-title').textContent = '구글 드라이브 연동 · 백업 & 앱 설치';

  document.getElementById('modal-body').innerHTML = `
    <form id="conn-setup-form" onsubmit="submitConnectionSetup(event)" class="space-y-3">
      <div class="p-3 rounded-lg bg-white border border-[#E5E0D5] space-y-2.5">
        <div>
          <label class="block text-[11px] font-bold text-[#6B6760] mb-1">Google Apps Script 웹 앱 URL</label>
          <input id="conn-api-url" type="url" required value="${esc(connConfig.apiUrl)}"
            placeholder="https://script.google.com/macros/s/.../exec"
            class="w-full text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 py-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
        </div>
        <div>
          <label class="block text-[11px] font-bold text-[#6B6760] mb-1">개인 접속 비밀번호 (APP_PIN)</label>
          <input id="conn-api-pin" type="password" required value="${esc(connConfig.pin)}"
            placeholder="Code.gs에 설정한 PIN 입력"
            class="w-full text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 py-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
        </div>
        <div class="flex items-center justify-between gap-2 pt-1 flex-wrap">
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="testConnectionFromModal()"
              class="px-3 py-1.5 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-xs font-semibold text-[#1E2D5A] cursor-pointer">
              연결 · 용량 확인
            </button>
            ${connected ? `
              <button type="button" id="btn-drive-backup" onclick="triggerDriveJsonBackup()"
                class="px-3 py-1.5 rounded-lg border border-[#C6E0D0] bg-[#E7F2EC] hover:bg-[#D7EADD] text-xs font-semibold text-[#225438] cursor-pointer">
                지금 백업
              </button>
            ` : ''}
          </div>
          <button type="submit"
            class="px-4 py-1.5 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-xs font-semibold cursor-pointer">
            저장 후 동기화
          </button>
        </div>
      </div>

      <div id="conn-test-result" class="hidden p-3 rounded-lg bg-[#F6F4EE] border border-[#E5E0D5] text-[11px] space-y-1.5"></div>
    </form>

    <div class="p-3 rounded-lg bg-[#EEF3FA]/70 border border-[#CFDDF4] space-y-1.5">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-[#1E2D5A]">작업표시줄 독립 프로그램(PWA)으로 설치</span>
        ${deferredInstallPrompt ? `<button type="button" onclick="triggerPwaInstall()" class="px-2.5 py-1 rounded-md bg-[#1E2D5A] text-white text-[11px] font-semibold cursor-pointer">지금 앱 설치</button>` : ''}
      </div>
      <p class="text-[11px] text-[#4E4A43] leading-relaxed">
        크롬 또는 엣지 브라우저에서 주소창 오른쪽의 <strong>[앱 설치]</strong> 아이콘(또는 메뉴 → <em>전송, 저장 및 공유 → 앱으로 페이지 설치</em>)을 클릭하면 전용 아이콘으로 작업표시줄에 고정해 독립 프로그램처럼 쓸 수 있습니다.
      </p>
    </div>

    <div class="flex items-center justify-between text-[11px] text-[#6B6760] pt-1">
      <span>현재 모드: <strong class="${connected ? 'text-[#225438]' : 'text-[#8C4718]'}">${connected ? `Google Drive JSON 연동 (${syncMeta.academicYear})` : '데모 미리보기'}</strong></span>
      ${connected ? `<button type="button" onclick="disconnectLiveMode()" class="text-[#C85A53] hover:underline font-semibold cursor-pointer">연결 해제</button>` : ''}
    </div>
  `;

  document.getElementById('modal-footer').innerHTML = `
    <span class="text-[11px] text-[#8C867C]">연결 정보는 이 PC 브라우저에만 안전하게 저장됩니다.</span>
    <button type="button" onclick="closeModal()" class="px-3.5 py-1.5 rounded-lg bg-[#EAE6DC] hover:bg-[#DFD9CC] text-xs font-semibold text-[#2C2B28] cursor-pointer">닫기</button>
  `;

  showModal();
}

async function testConnectionFromModal() {
  const apiUrl = document.getElementById('conn-api-url')?.value.trim();
  const pin = document.getElementById('conn-api-pin')?.value.trim();
  const box = document.getElementById('conn-test-result');
  if (!apiUrl || !pin || !box) {
    showToast('웹 앱 URL과 PIN을 모두 입력하세요', true);
    return;
  }

  box.classList.remove('hidden');
  box.innerHTML = `<div class="text-[#6B6760]">구글 드라이브 JSON 및 캘린더 연결 상태를 확인하는 중...</div>`;

  try {
    const res = await callGasApi('ping', {}, { apiUrl, pin });
    const dbBadge = (ok, label) => { const _b = getColorBadgeAttrs(ok ? '#377A48' : '#C44D4D'); return `<span style="${_b.style}" class="px-1.5 py-0.5 rounded text-[10.5px] font-semibold ${_b.cls}">${ok ? '✓' : '✕'} ${label}</span>`; };
    const calsHtml = (res.calendars || []).map(c => dbBadge(c.found, c.category)).join(' ');

    let filesHtml = '';
    if (Array.isArray(res.files) && res.files.length > 0) {
      filesHtml = `
        <div class="pt-1 space-y-1">
          <div class="flex items-center justify-between text-[10.5px] text-[#4E4A43]">
            <span>드라이브 JSON 저장소 (합계 <strong>${formatBytesHuman(res.totalBytes || 0)}</strong>)</span>
            ${res.dataFolderUrl ? `<a href="${esc(res.dataFolderUrl)}" target="_blank" rel="noopener noreferrer" class="text-[#1E2D5A] font-bold hover:underline">폴더 열기 ↗</a>` : ''}
          </div>
          <div class="flex flex-wrap gap-1">
            ${res.files.map(f => dbBadge(!f.error, `${f.name} · ${formatBytesHuman(f.sizeBytes)}`)).join('')}
          </div>
        </div>
      `;
    } else {
      filesHtml = `
        <div class="flex flex-wrap gap-1 pt-1">
          ${dbBadge(res.hasLessonDb, 'lesson.json')}
          ${dbBadge(res.hasResearchDb, 'research.json')}
          ${dbBadge(res.hasWorkDb, 'work.json')}
          ${dbBadge(res.hasLifeDb, 'life.json')}
        </div>
      `;
    }

    box.innerHTML = `
      <div class="font-bold text-[#225438]">✅ 연결 성공! (${esc(res.academicYear || CURRENT_ACADEMIC_YEAR)})</div>
      ${filesHtml}
      <div class="flex flex-wrap gap-1 pt-1">${calsHtml}</div>
    `;
  } catch (err) {
    box.innerHTML = `<div class="font-bold text-[#A8322B]">❌ 연결 실패: ${esc(err.message)}</div>`;
  }
}

async function triggerDriveJsonBackup() {
  const btn = document.getElementById('btn-drive-backup');
  const box = document.getElementById('conn-test-result');
  if (btn) { btn.disabled = true; btn.textContent = '백업 중...'; }
  try {
    const res = await callGasApi('createBackup', {});
    const p = res?.backupPath || '다이어리_데이터 > _백업';
    showToast('드라이브 JSON 백업 완료');
    if (box) {
      box.classList.remove('hidden');
      box.innerHTML = `<div class="font-bold text-[#225438]">✅ 스냅샷 백업 완료</div><div class="text-[#4E4A43] break-all">${esc(p)}</div>`;
    }
  } catch (err) {
    showToast('백업 실패: ' + err.message, true);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '지금 백업'; }
  }
}

async function submitConnectionSetup(e) {
  e.preventDefault();
  const apiUrl = document.getElementById('conn-api-url')?.value.trim();
  const pin = document.getElementById('conn-api-pin')?.value.trim();
  if (!apiUrl || !pin) return;

  saveConnConfig(apiUrl, pin);
  state = getEmptyLiveState();
  closeModal();
  renderAll();
  await bootstrapFromServer(false);
}

function disconnectLiveMode() {
  try {
    localStorage.removeItem(CONN_STORAGE_KEY);
    localStorage.removeItem(LIVE_CACHE_KEY);
  } catch (e) {}
  connConfig = { apiUrl: '', pin: '' };
  syncMeta.status = 'demo';
  state = loadState();
  closeModal();
  renderAll();
  showToast('연결이 해제되었습니다');
}

async function triggerPwaInstall() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  closeModal();
}

const MODAL_SIZE_CLASSES = ['modal-size-default', 'modal-size-photo', 'modal-size-photo-edit', 'modal-size-memo', 'modal-size-memo-edit'];

function setModalSize(size = 'default') {
  const dlg = document.getElementById('modal-dialog');
  if (!dlg) return;
  MODAL_SIZE_CLASSES.forEach(c => dlg.classList.remove(c));
  const targetCls = `modal-size-${size}`;
  dlg.classList.add(MODAL_SIZE_CLASSES.includes(targetCls) ? targetCls : 'modal-size-default');
}

function showModal(size = 'default') {
  setModalSize(size);
  const m = document.getElementById('modal-backdrop');
  if (!m) return;
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function closeModal() {
  linkModalDraft = null;
  const m = document.getElementById('modal-backdrop');
  if (!m) return;
  m.classList.add('hidden');
  m.classList.remove('flex');
}

// =========================================================================
// 8.5. UNDO / REDO HISTORY STACK (30 STEPS) & 5-SEC DELAYED DELETE QUEUE
// =========================================================================
const UNDO_MAX_STEPS = 30;
const DELETE_GRACE_MS = 5000;
const undoStack = [];
const redoStack = [];
const pendingDeletes = new Map(); // key -> { timerId, commitFn, committed }
let isUndoRedoExecuting = false;
let undoSeqCounter = 1;

function deepClone(obj) {
  if (obj === undefined || obj === null) return obj;
  return JSON.parse(JSON.stringify(obj));
}

function updateUndoButtonUI() {
  const btn = document.getElementById('btn-undo-flag');
  const badge = document.getElementById('undo-count-badge');
  if (!btn) return;
  const count = undoStack.length;
  if (count > 0) {
    const topLabel = undoStack[count - 1]?.label || '';
    btn.classList.remove('opacity-45');
    btn.title = `실행 취소: ${topLabel} (Ctrl+Z · ${count}단계)`;
    if (badge) {
      badge.textContent = count > 9 ? '9+' : String(count);
      badge.classList.remove('hidden');
      badge.classList.add('flex');
    }
  } else {
    btn.classList.add('opacity-45');
    btn.title = '실행 취소할 작업 없음 (Ctrl+Z)';
    if (badge) {
      badge.textContent = '';
      badge.classList.add('hidden');
      badge.classList.remove('flex');
    }
  }
}

function pushUndoEntry(entry) {
  if (isUndoRedoExecuting || !entry || typeof entry.undo !== 'function') return null;
  const now = Date.now();
  if (entry.coalesceKey && undoStack.length > 0) {
    const top = undoStack[undoStack.length - 1];
    if (top.coalesceKey === entry.coalesceKey && (now - top.timestamp) < 4000) {
      top.timestamp = now;
      top.label = entry.label || top.label;
      if (typeof entry.redo === 'function') top.redo = entry.redo;
      updateUndoButtonUI();
      return top.id;
    }
  }

  const id = `undo-${now}-${undoSeqCounter++}`;
  undoStack.push({
    id,
    label: entry.label || '최근 작업',
    undo: entry.undo,
    redo: entry.redo || null,
    coalesceKey: entry.coalesceKey || null,
    timestamp: now,
  });
  if (undoStack.length > UNDO_MAX_STEPS) {
    undoStack.shift();
  }
  redoStack.length = 0;
  updateUndoButtonUI();
  return id;
}

async function performUndo() {
  if (isUndoRedoExecuting) return;
  if (undoStack.length === 0) {
    showToast('되돌릴 작업이 없습니다');
    return;
  }
  const entry = undoStack.pop();
  isUndoRedoExecuting = true;
  updateUndoButtonUI();
  try {
    await Promise.resolve(entry.undo());
    if (typeof entry.redo === 'function') {
      redoStack.push(entry);
      if (redoStack.length > UNDO_MAX_STEPS) redoStack.shift();
    }
    showToast(`실행 취소: ${entry.label}`);
  } catch (err) {
    console.error('실행 취소 오류:', err);
    showToast('실행 취소 실패: ' + (err?.message || err), true);
  } finally {
    isUndoRedoExecuting = false;
    updateUndoButtonUI();
  }
}

async function performRedo() {
  if (isUndoRedoExecuting) return;
  if (redoStack.length === 0) {
    showToast('다시 실행할 작업이 없습니다');
    return;
  }
  const entry = redoStack.pop();
  isUndoRedoExecuting = true;
  updateUndoButtonUI();
  try {
    await Promise.resolve(entry.redo());
    undoStack.push(entry);
    if (undoStack.length > UNDO_MAX_STEPS) undoStack.shift();
    showToast(`다시 실행: ${entry.label}`);
  } catch (err) {
    console.error('다시 실행 오류:', err);
    showToast('다시 실행 실패: ' + (err?.message || err), true);
  } finally {
    isUndoRedoExecuting = false;
    updateUndoButtonUI();
  }
}

async function undoByEntryId(entryId) {
  if (!entryId || isUndoRedoExecuting) return;
  const idx = undoStack.findIndex(x => x.id === entryId);
  if (idx === -1) {
    showToast('이미 취소되었거나 만료된 작업입니다');
    return;
  }
  const [entry] = undoStack.splice(idx, 1);
  isUndoRedoExecuting = true;
  updateUndoButtonUI();
  try {
    await Promise.resolve(entry.undo());
    if (typeof entry.redo === 'function') {
      redoStack.push(entry);
      if (redoStack.length > UNDO_MAX_STEPS) redoStack.shift();
    }
    showToast(`복원됨: ${entry.label}`);
  } catch (err) {
    console.error('복원 오류:', err);
    showToast('복원 실패: ' + (err?.message || err), true);
  } finally {
    isUndoRedoExecuting = false;
    updateUndoButtonUI();
  }
}

function scheduleDelayedDelete(key, commitFn, delayMs = DELETE_GRACE_MS) {
  if (pendingDeletes.has(key)) {
    clearTimeout(pendingDeletes.get(key).timerId);
    pendingDeletes.delete(key);
  }
  const rec = {
    timerId: null,
    commitFn,
    committed: false,
  };
  rec.timerId = setTimeout(async () => {
    pendingDeletes.delete(key);
    rec.committed = true;
    try {
      await Promise.resolve(commitFn());
    } catch (err) {
      console.error(`지연 삭제 동기화 오류 [${key}]:`, err);
      showToast('삭제 동기화 실패: ' + (err?.message || err), true);
    }
  }, delayMs);
  pendingDeletes.set(key, rec);
  return rec;
}

function cancelDelayedDelete(key) {
  const rec = pendingDeletes.get(key);
  if (!rec) return false;
  clearTimeout(rec.timerId);
  pendingDeletes.delete(key);
  return true;
}

async function flushPendingDeletes() {
  if (pendingDeletes.size === 0) return;
  const entries = Array.from(pendingDeletes.entries());
  pendingDeletes.clear();
  for (const [key, rec] of entries) {
    clearTimeout(rec.timerId);
    if (!rec.committed) {
      rec.committed = true;
      try {
        await Promise.resolve(rec.commitFn());
      } catch (err) {
        console.error(`삭제 즉시 반영 오류 [${key}]:`, err);
      }
    }
  }
}

function isTextInputElement(el) {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'TEXTAREA') return true;
  if (tag === 'INPUT') {
    const t = String(el.type || 'text').toLowerCase();
    return !['checkbox', 'radio', 'button', 'submit', 'reset'].includes(t);
  }
  return Boolean(el.isContentEditable);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    return;
  }

  // Global Undo (Ctrl+Z / Cmd+Z) & Redo (Ctrl+Y / Ctrl+Shift+Z / Cmd+Shift+Z)
  // Uses e.code so shortcuts work identically in Korean IME mode.
  if ((e.ctrlKey || e.metaKey) && !e.altKey) {
    if (isTextInputElement(document.activeElement)) return;
    if (e.code === 'KeyZ' && !e.shiftKey) {
      e.preventDefault();
      performUndo();
    } else if (e.code === 'KeyY' || (e.code === 'KeyZ' && e.shiftKey)) {
      e.preventDefault();
      performRedo();
    }
  }
});

window.addEventListener('beforeunload', (e) => {
  if (pendingDeletes.size > 0 || syncMeta.pendingCount > 0) {
    e.preventDefault();
    e.returnValue = '';
  }
});

// =========================================================================
// 9. APPLICATION BOOT
// =========================================================================
window.onload = () => {
  renderAll();
  if (isLiveMode()) {
    bootstrapFromServer(true);
  } else if (window.self === window.top && location.protocol.startsWith('http')) {
    openConnectionModal();
  }
};
