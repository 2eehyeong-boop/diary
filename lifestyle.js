// =========================================================================
// TAB 4: 일상 — 비대칭 3등분 (24% 주간 컨트롤 : 43% 버튼 필터 + 5열 아카이브 : 33% 6행+3:4썸네일 전용 기록장)
// =========================================================================
const FALLBACK_LIFE_TAG_MAP = {
  '독서·기록': '독서',
  '독서기록': '독서',
  '일상 회고': '일상',
  '일상회고': '일상',
  '아이디어·스크랩': '탐구',
  '아이디어스크랩': '탐구',
  '주간 결산': '주간결산',
};

function safeNormalizeLifeTag(tag) {
  if (typeof normalizeLifeTagName === 'function') return normalizeLifeTagName(tag);
  const raw = String(tag || '').trim();
  if (!raw) return '일상';
  return FALLBACK_LIFE_TAG_MAP[raw] || raw;
}

function safeNormalizeDailyLogs(logs) {
  if (typeof normalizeDailyLogs === 'function') return normalizeDailyLogs(logs);
  return Array.from({ length: 7 }, (_, i) => String((logs && logs[i]) ?? ''));
}

const CULTURE_GENRES = ['영화', '음악', '전시', '공연', '게임', '시리즈'];

const LIFE_SCHEMAS = {
  '탐구': {
    topRows: [
      { type: 'hashtags', key: '키워드', label: '키워드', placeholder: '#키워드 입력 후 Enter' },
      { type: 'textarea', key: '핵심 내용 정리', label: '핵심 내용 정리', placeholder: '핵심 내용을 2줄로 간결하게 정리...' },
    ],
    sections: [
      { key: '탐구 목적·동기', label: '탐구 목적·동기', pct: 20, placeholder: '탐구를 시작하게 된 계기와 목적...' },
      { key: '탐구 내용', label: '탐구 내용', pct: 60, placeholder: '자료 조사, 분석, 핵심 근거 및 내 생각을 정리하세요...' },
      { key: '후속계획', label: '후속계획', pct: 20, placeholder: '이어서 알아볼 주제, 수업·활동 적용 계획...' },
    ],
    primarySection: '탐구 내용',
    summaryKey: '키워드',
  },
  '독서': {
    topRows: [
      { type: 'input_rating', key: '저자/출판사', label: '저자/출판사', placeholder: '저자 / 출판사', ratingKey: '별점' },
      { type: 'textarea', key: '핵심 요약', label: '핵심 요약', placeholder: '책의 핵심 주제를 2줄로 요약...' },
    ],
    sections: [
      { key: '목차', label: '목차', pct: 50, placeholder: '주요 목차와 장별 핵심 내용을 정리하세요...' },
      { key: '독서감상', label: '독서감상', pct: 50, placeholder: '인상 깊은 문장과 독서 감상을 기록하세요...' },
    ],
    primarySection: '독서감상',
    summaryKey: '별점',
  },
  '일상': {
    topRows: [
      { type: 'pair', key1: '장소', placeholder1: '장소', key2: '동행', placeholder2: '동행' },
      { type: 'textarea', key: '오늘의 이야기', label: '오늘의 이야기', placeholder: '오늘의 핵심 이야기를 2줄로 요약...' },
    ],
    sections: [
      { key: '자유기록', label: '자유기록', pct: 100, placeholder: '오늘의 일상, 감정, 기억하고 싶은 순간을 자유롭게 기록하세요...' },
    ],
    primarySection: '자유기록',
    summaryKey: '장소',
  },
  '여행': {
    topRows: [
      { type: 'input_rating', key: '여행지', label: '여행지', placeholder: '여행지 (예: 나가사키, 경주)', ratingKey: '별점' },
      { type: 'textarea', key: '동선', label: '동선', placeholder: '주요 이동 동선 · 방문지...' },
    ],
    sections: [
      { key: '여행 준비', label: '여행 준비', pct: 30, placeholder: '숙소, 교통, 준비물, 예약 정보...' },
      { key: '여행 기록', label: '여행 기록', pct: 70, placeholder: '일정별 기록, 좋았던 공간, 음식, 다음 여행 팁...' },
    ],
    primarySection: '여행 기록',
    summaryKey: '여행지',
  },
  '문화': {
    topRows: [
      { type: 'genre_chips', key: '장르', options: CULTURE_GENRES },
      { type: 'input_rating', key: '아티스트', label: '아티스트', placeholder: '감독 · 아티스트 · 작가', ratingKey: '별점' },
      { type: 'input', key: '한 줄 평', label: '한 줄 평', placeholder: '한 줄 평 입력...' },
    ],
    sections: [
      { key: '가장 인상적인 장면', label: '가장 인상적인 장면', pct: 20, placeholder: '기억에 남은 장면, 대사, 트랙...' },
      { key: '전체적인 감상평', label: '전체적인 감상평', pct: 80, placeholder: '작품 전체에 대한 감상평을 자유롭게 기록하세요...' },
    ],
    primarySection: '전체적인 감상평',
    summaryKey: '장르',
  },
  '소비': {
    topRows: [
      { type: 'price_rating', key: '금액', label: '금액', placeholder: '금액 (예: 35,000원)', ratingKey: '만족도' },
      { type: 'textarea', key: '구매처', label: '구매처', placeholder: '구매처 · 옵션 · 링크 등...' },
    ],
    sections: [
      { key: '구매 이유', label: '구매 이유', pct: 35, placeholder: '구매 계기, 비교한 대안, 선택한 이유...' },
      { key: '사용후기', label: '사용후기', pct: 65, placeholder: '실제 사용해 본 장단점과 재구매 의사...' },
    ],
    primarySection: '사용후기',
    summaryKey: '금액',
  },
  '주간결산': {
    topRows: [
      { type: 'textarea', key: '주간 목표', label: '주간 목표', placeholder: '이번 주 목표 (#목표)...', fullHeight: true },
    ],
    sections: [
      { key: '루틴 달성기록', label: '루틴 달성기록', pct: 10, minH: 52, placeholder: '주간 루틴 달성 기록...' },
      { key: '이번 주 회고', label: '이번 주 회고', pct: 50, minH: 80, placeholder: '잘한 점, 아쉬웠던 점, 기억에 남는 일...' },
      { key: '다음 주 다짐', label: '다음 주 다짐', pct: 40, minH: 70, placeholder: '다음 주에 집중할 목표와 개선할 습관...' },
    ],
    primarySection: '이번 주 회고',
    summaryKey: '주간 목표',
  },
};

const LIFE_KEY_ALIASES = {
  '주간 루틴 달성 기록': '루틴 달성기록',
  '한 줄 회고': '이번 주 회고',
  '주제': '키워드',
  '저자': '저자/출판사',
  '장소 · 동행': '장소',
};

const ALL_KNOWN_LIFE_KEYS = new Set([
  ...Object.keys(LIFE_KEY_ALIASES),
  '키워드', '핵심 내용 정리', '탐구 목적·동기', '탐구 내용', '후속계획',
  '저자/출판사', '별점', '핵심 요약', '목차', '독서감상',
  '장소', '동행', '오늘의 이야기', '자유기록',
  '여행지', '동선', '여행 준비', '여행 기록',
  '장르', '아티스트', '한 줄 평', '가장 인상적인 장면', '전체적인 감상평',
  '금액', '만족도', '구매처', '구매 이유', '사용후기',
  '주간 목표', '루틴 달성기록', '이번 주 회고', '다음 주 다짐',
]);

const SINGLE_LINE_LIFE_KEYS = new Set([
  '키워드', '저자/출판사', '별점', '장소', '동행', '여행지', '장르', '아티스트', '한 줄 평', '금액', '만족도'
]);

const RATING_LIFE_KEYS = new Set(['별점', '만족도']);

// UI transient state for Option B category picker & quick-add tag
let lifeCategoryPickerOpen = false;
let lifeQuickAddTagOverride = null;

function getLifeSchema(tag) {
  const norm = safeNormalizeLifeTag(tag);
  return LIFE_SCHEMAS[norm] || LIFE_SCHEMAS['일상'];
}

function getSchemaOrderedKeys(tag) {
  const schema = getLifeSchema(tag);
  const keys = [];
  (schema.topRows || []).forEach(r => {
    if (r.type === 'pair') {
      keys.push(r.key1, r.key2);
    } else if (r.type === 'input_rating' || r.type === 'price_rating') {
      keys.push(r.key, r.ratingKey);
    } else {
      keys.push(r.key);
    }
  });
  (schema.sections || []).forEach(s => keys.push(s.key));
  return keys;
}

function parseRatingNumber(rawVal) {
  const s = String(rawVal || '').trim();
  if (!s) return 0;
  const numMatch = s.match(/([1-5])/);
  if (numMatch) return parseInt(numMatch[1], 10);
  const starCount = (s.match(/★/g) || []).length;
  return Math.min(5, Math.max(0, starCount));
}

function formatRatingText(score) {
  const n = Math.min(5, Math.max(0, parseInt(score, 10) || 0));
  if (!n) return '';
  return `${'★'.repeat(n)}${'☆'.repeat(5 - n)} (${n}점)`;
}

function parseHashtagList(raw) {
  const s = String(raw || '').trim();
  if (!s) return [];
  return s
    .split(/\s+/)
    .map(tok => tok.replace(/^#+/, '').trim())
    .filter(Boolean);
}

function formatHashtagList(tags) {
  return (tags || [])
    .map(t => String(t || '').replace(/^#+/, '').trim())
    .filter(Boolean)
    .map(t => `#${t}`)
    .join(' ');
}

function parseLifeNoteData(tag, rawBody) {
  const schema = getLifeSchema(tag);
  const text = String(rawBody ?? '');
  const data = {};
  if (!text) return data;

  const lines = text.split(/\r?\n/);
  let currentKey = null;
  let buffer = [];
  let foundAnyHeader = false;
  const preamble = [];

  const flush = () => {
    if (!currentKey) return;
    // Remove a single trailing blank line inserted as section separator
    while (buffer.length > 0 && buffer[buffer.length - 1] === '') {
      buffer.pop();
    }
    const joined = buffer.join('\n');
    if (RATING_LIFE_KEYS.has(currentKey)) {
      const score = parseRatingNumber(joined);
      data[currentKey] = score ? String(score) : '';
    } else {
      data[currentKey] = joined;
    }
    buffer = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(/^\[([^\]]+)\](?:\s+(.*))?$/);
    if (m) {
      const rawKey = m[1].trim();
      if (ALL_KNOWN_LIFE_KEYS.has(rawKey)) {
        flush();
        foundAnyHeader = true;
        currentKey = LIFE_KEY_ALIASES[rawKey] || rawKey;
        const inlineRest = m[2] !== undefined ? m[2] : '';
        if (inlineRest !== '') {
          buffer.push(inlineRest);
        }
        continue;
      }
    }
    if (currentKey) {
      buffer.push(line);
    } else {
      preamble.push(line);
    }
  }
  flush();

  if (!foundAnyHeader) {
    data[schema.primarySection] = text;
  } else if (preamble.some(l => l.trim() !== '')) {
    const preText = preamble.join('\n').trim();
    const prev = data[schema.primarySection] || '';
    data[schema.primarySection] = prev ? `${preText}\n\n${prev}` : preText;
  }

  return data;
}

function serializeLifeNoteData(tag, data) {
  const orderedKeys = getSchemaOrderedKeys(tag);
  const blocks = [];
  const used = new Set();

  const pushEntry = (key, rawVal) => {
    const valStr = String(rawVal ?? '');
    if (valStr.trim() === '') return;

    if (RATING_LIFE_KEYS.has(key)) {
      const formatted = formatRatingText(valStr);
      if (formatted) blocks.push({ inline: true, text: `[${key}] ${formatted}` });
    } else if (SINGLE_LINE_LIFE_KEYS.has(key) && !valStr.includes('\n')) {
      blocks.push({ inline: true, text: `[${key}] ${valStr.trim()}` });
    } else {
      blocks.push({ inline: false, text: `[${key}]\n${valStr}` });
    }
  };

  orderedKeys.forEach(k => {
    used.add(k);
    pushEntry(k, data[k]);
  });

  // Preserve non-empty fields from other categories if user switched categories
  Object.entries(data || {}).forEach(([k, v]) => {
    if (!used.has(k) && ALL_KNOWN_LIFE_KEYS.has(k)) {
      pushEntry(k, v);
    }
  });

  if (blocks.length === 0) return '';

  let out = '';
  for (let i = 0; i < blocks.length; i++) {
    const cur = blocks[i];
    const prev = i > 0 ? blocks[i - 1] : null;
    if (i === 0) {
      out += cur.text;
    } else if (prev.inline && cur.inline) {
      out += '\n' + cur.text;
    } else {
      out += '\n\n' + cur.text;
    }
  }
  return out;
}

function getLifeCardSummaryChip(note) {
  const normTag = safeNormalizeLifeTag(note.tag);
  const schema = getLifeSchema(normTag);
  const data = parseLifeNoteData(normTag, note.body);
  const key = schema.summaryKey;
  if (!key) return '';
  const val = String(data[key] || '').trim();
  if (!val) return '';
  if (RATING_LIFE_KEYS.has(key)) {
    const n = parseInt(val, 10) || 0;
    return n > 0 ? '★'.repeat(n) : '';
  }
  return val.split(/\r?\n/)[0];
}

function getMonthWeekLabel(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const firstDow = new Date(y, m - 1, 1).getDay();
  const weekNum = Math.ceil((d + firstDow) / 7);
  return `${m}월 ${weekNum}주 결산`;
}

function renderRatingStarsHtml(noteId, ratingKey, score) {
  const cur = parseInt(score, 10) || 0;
  return `
    <div class="flex items-center gap-0.5 bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-1.5 h-[30px] shrink-0">
      ${[1, 2, 3, 4, 5].map(num => `
        <button type="button"
          onclick="setLifeFieldRating('${escJs(noteId)}', '${escJs(ratingKey)}', ${num})"
          title="${esc(ratingKey)} ${num}점 (다시 누르면 해제)"
          class="text-[13px] leading-none px-[1px] cursor-pointer transition-transform hover:scale-110 ${num <= cur ? 'text-[#D4A738]' : 'text-[#D8D3C8] hover:text-[#D4A738]/70'}">
          ★
        </button>
      `).join('')}
    </div>
  `;
}

function renderLifeTopRowsHtml(noteId, schema, data) {
  return (schema.topRows || []).map((row, idx) => {
    if (row.type === 'hashtags') {
      const tags = parseHashtagList(data[row.key]);
      return `
        <div onclick="document.getElementById('ln-hash-input')?.focus()"
          class="h-[30px] px-1.5 rounded-lg bg-[#FCFBF7] border border-[#E5E0D5] focus-within:border-[#1E2D5A] flex items-center gap-1 overflow-x-auto paper-scroll cursor-text shrink-0">
          ${tags.map((t, tIdx) => `
            <button type="button" onclick="event.stopPropagation(); removeLifeHashtag('${escJs(noteId)}', '${escJs(row.key)}', ${tIdx})" title="클릭하여 삭제"
              class="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full text-[10px] font-semibold bg-[#FCEAE8] text-[#A8322B] border border-[#F2C8C4] hover:opacity-80 shrink-0 cursor-pointer">
              <span>#${esc(t)}</span>
              <span class="text-[8.5px] opacity-60">✕</span>
            </button>
          `).join('')}
          <input id="ln-hash-input" type="text"
            onkeydown="handleLifeHashtagKey(event, '${escJs(noteId)}', '${escJs(row.key)}')"
            placeholder="${tags.length === 0 ? esc(row.placeholder) : '+ #태그...'}"
            class="min-w-[85px] flex-1 bg-transparent text-xs text-[#2C2B28] placeholder-[#99948B] focus:outline-none" />
        </div>
      `;
    }

    if (row.type === 'input_rating') {
      return `
        <div class="flex items-center gap-1.5 h-[30px] shrink-0">
          <input id="ln-field-${esc(row.key)}" type="text" value="${esc(data[row.key] || '')}"
            oninput="updateLifeField('${escJs(noteId)}', '${escJs(row.key)}', this.value)"
            placeholder="${esc(row.placeholder)}"
            class="flex-1 min-w-0 h-full text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
          ${renderRatingStarsHtml(noteId, row.ratingKey, data[row.ratingKey])}
        </div>
      `;
    }

    if (row.type === 'price_rating') {
      return `
        <div class="flex items-center gap-1.5 h-[30px] shrink-0">
          <input id="ln-field-${esc(row.key)}" type="text" value="${esc(data[row.key] || '')}"
            oninput="updateLifeField('${escJs(noteId)}', '${escJs(row.key)}', this.value)"
            onblur="formatLifePriceField('${escJs(noteId)}', '${escJs(row.key)}', this)"
            placeholder="${esc(row.placeholder)}"
            class="flex-1 min-w-0 h-full text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
          ${renderRatingStarsHtml(noteId, row.ratingKey, data[row.ratingKey])}
        </div>
      `;
    }

    if (row.type === 'pair') {
      return `
        <div class="grid grid-cols-2 gap-1.5 h-[30px] shrink-0">
          <input id="ln-field-${esc(row.key1)}" type="text" value="${esc(data[row.key1] || '')}"
            oninput="updateLifeField('${escJs(noteId)}', '${escJs(row.key1)}', this.value)"
            placeholder="${esc(row.placeholder1)}"
            class="w-full h-full text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
          <input id="ln-field-${esc(row.key2)}" type="text" value="${esc(data[row.key2] || '')}"
            oninput="updateLifeField('${escJs(noteId)}', '${escJs(row.key2)}', this.value)"
            placeholder="${esc(row.placeholder2)}"
            class="w-full h-full text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
        </div>
      `;
    }

    if (row.type === 'genre_chips') {
      const selectedGenre = String(data[row.key] || '').trim();
      return `
        <div class="grid grid-cols-6 gap-1 h-[30px] shrink-0">
          ${(row.options || []).map(opt => {
            const isSel = selectedGenre === opt;
            return `
              <button type="button"
                onclick="toggleLifeGenreChip('${escJs(noteId)}', '${escJs(row.key)}', '${escJs(opt)}')"
                class="h-full rounded-md text-[10px] font-bold border cursor-pointer transition-colors truncate px-0.5 ${isSel ? 'bg-[#1E2D5A] text-white border-[#1E2D5A]' : 'bg-[#FCFBF7] text-[#5E5A53] border-[#E5E0D5] hover:bg-[#EEF3FA] hover:text-[#1E2D5A]'}">
                ${esc(opt)}
              </button>
            `;
          }).join('')}
        </div>
      `;
    }

    if (row.type === 'input') {
      return `
        <input id="ln-field-${esc(row.key)}" type="text" value="${esc(data[row.key] || '')}"
          oninput="updateLifeField('${escJs(noteId)}', '${escJs(row.key)}', this.value)"
          placeholder="${esc(row.placeholder)}"
          class="w-full h-[30px] text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A] shrink-0" />
      `;
    }

    if (row.type === 'textarea') {
      return `
        <textarea id="ln-field-${esc(row.key)}"
          oninput="updateLifeField('${escJs(noteId)}', '${escJs(row.key)}', this.value)"
          placeholder="${esc(row.placeholder)}"
          class="w-full flex-1 min-h-0 resize-none text-xs leading-snug bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(data[row.key] || '')}</textarea>
      `;
    }

    return '';
  }).join('');
}

function renderLifestyle() {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const lifeCats = Array.isArray(state.lifeCategories) && state.lifeCategories.length > 0
    ? state.lifeCategories
    : (typeof getDefaultLifeCategories === 'function' ? getDefaultLifeCategories() : []);
  const goalTags = Array.isArray(state.weeklyGoalTags) ? state.weeklyGoalTags : [];
  if (!Array.isArray(state.lifeNotes)) state.lifeNotes = [];
  if (!Array.isArray(state.lifeTrackers)) state.lifeTrackers = [];

  // Dynamic month options from lifeNotes (YYYY-MM descending)
  const monthSet = new Set([TODAY_STR.slice(0, 7)]);
  (state.lifeNotes || []).forEach(n => {
    if (n.date && /^\d{4}-\d{2}/.test(n.date)) monthSet.add(n.date.slice(0, 7));
  });
  const monthOptions = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

  const activeFilter = state.lifeNoteFilter === '전체' ? '전체' : safeNormalizeLifeTag(state.lifeNoteFilter);

  const filteredNotes = state.lifeNotes.filter(n => {
    const noteTag = safeNormalizeLifeTag(n.tag);
    if (activeFilter !== '전체' && noteTag !== activeFilter) return false;
    if (state.lifeMonthFilter && state.lifeMonthFilter !== '전체') {
      if (!n.date || !n.date.startsWith(state.lifeMonthFilter)) return false;
    }
    return true;
  });

  let selectedNote = state.lifeNotes.find(n => n.id === state.selectedLifeNoteId) || null;
  if (!selectedNote && filteredNotes.length > 0) {
    selectedNote = filteredNotes[0];
    state.selectedLifeNoteId = selectedNote.id;
  } else if (!selectedNote && state.lifeNotes.length > 0) {
    selectedNote = state.lifeNotes[0];
    state.selectedLifeNoteId = selectedNote.id;
  }

  const dailyLogs = safeNormalizeDailyLogs(state.dailyLogs);
  const todayDow = NOW_DATE.getDay();

  // COL 1 (25%): 주간 목표 / 주간 루틴 / 하루 기록(일~토 2줄) / 자유메모
  const col1 = `
    <section class="w-full lg:w-[25%] lg:h-full p-3 sm:p-3.5 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 lg:overflow-hidden min-w-0">
      <!-- 1. 주간 목표 + 주간 결산 -->
      <div class="bg-white border border-[#E5E0D5] rounded-xl p-2 space-y-1.5 shrink-0">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold text-[#1E2D5A]">주간 목표</h3>
          <button type="button" onclick="archiveWeeklySettlement()"
            class="px-2 py-0.5 rounded-md bg-[#1E2D5A] hover:bg-[#152144] text-white text-[10.5px] font-semibold cursor-pointer transition-colors">
            주간 결산
          </button>
        </div>
        <div data-scroll-key="life-goal-tags" onclick="document.getElementById('weekly-goal-tag-input')?.focus()"
          class="min-h-[38px] max-h-[60px] overflow-y-auto paper-scroll p-1.5 rounded-lg bg-[#FCFBF7] border border-[#EFECE4] flex flex-wrap items-center gap-1 cursor-text">
          ${goalTags.map(g => `
            <button type="button" onclick="event.stopPropagation(); deleteWeeklyGoalTag('${escJs(g.id)}')" title="클릭하여 삭제"
              class="group inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#FBF4E4] text-[#6E5112] border border-[#EAD9AF] hover:bg-[#FCEAE8] hover:text-[#B43C35] hover:border-[#F2C8C4] transition-colors cursor-pointer">
              <span>#${esc(g.text)}</span>
              <span class="text-[9px] opacity-50 group-hover:opacity-100">✕</span>
            </button>
          `).join('')}
          <input id="weekly-goal-tag-input"
            type="text"
            onkeydown="handleWeeklyGoalTagKey(event)"
            placeholder="${goalTags.length === 0 ? '주간 목표 입력...' : '+ 추가...'}"
            class="min-w-[80px] flex-1 bg-transparent text-xs text-[#2C2B28] placeholder-[#99948B] px-1 py-0.5 focus:outline-none" />
        </div>
      </div>

      <!-- 2. 주간 루틴 -->
      <div class="bg-white border border-[#E5E0D5] rounded-xl p-2 space-y-1 shrink-0">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold text-[#1E2D5A]">주간 루틴</h3>
          <button type="button" onclick="addLifeTracker()" class="px-2 py-0.5 rounded-md border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[10.5px] font-semibold text-[#4E4A43] cursor-pointer">+ 루틴</button>
        </div>
        <div id="life-routine-scroll" class="max-h-[135px] overflow-y-auto paper-scroll pr-0.5">
          <table class="w-full text-xs border-collapse table-fixed">
            <thead class="sticky top-0 bg-white z-10 text-[10px] text-[#6B6760] border-b border-[#EFECE4]">
              <tr>
                <th class="text-left pb-1 font-semibold">항목</th>
                ${days.map((d, i) => `<th class="text-center pb-1 w-[19px] font-semibold ${i === 0 ? 'text-[#C85A53]' : i === 6 ? 'text-[#4A749C]' : ''}">${d}</th>`).join('')}
                <th class="text-right pb-1 w-8 font-semibold">달성</th>
                <th class="w-4"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EFECE4]">
              ${state.lifeTrackers.map((tr, rIdx) => {
                const rowDays = normalizeTrackerDays(tr.days);
                const pct = Math.round((rowDays.filter(Boolean).length / 7) * 100);
                return `
                  <tr class="group hover:bg-[#FAF9F5]">
                    <td class="py-1 pr-1">
                      <input type="text"
                        value="${esc(tr.name)}"
                        onchange="updateLifeTrackerName(${rIdx}, this.value)"
                        class="w-full bg-transparent text-[11px] font-medium text-[#2C2B28] focus:bg-white focus:px-1 focus:ring-1 focus:ring-[#1E2D5A]/30 rounded focus:outline-none truncate" />
                    </td>
                    ${rowDays.map((val, cIdx) => `
                      <td class="py-1 text-center">
                        <button type="button" onclick="toggleLifeTracker(${rIdx}, ${cIdx})"
                          class="w-[17px] h-[17px] rounded border transition-colors inline-flex items-center justify-center text-[9.5px] cursor-pointer ${val ? 'bg-[#1E2D5A] border-[#1E2D5A] text-white' : 'border-[#D5CFC2] bg-[#FCFBF7] hover:bg-[#F2EFE8]'}">
                          ${val ? '✓' : ''}
                        </button>
                      </td>
                    `).join('')}
                    <td class="py-1 text-right text-[10px] font-bold text-[#4E4A43]">${pct}%</td>
                    <td class="py-1 text-right">
                      <button type="button" onclick="deleteLifeTracker(${rIdx})" title="루틴 삭제" class="opacity-0 group-hover:opacity-100 text-[10px] text-[#C85A53] hover:bg-[#FCEAE8] px-0.5 rounded cursor-pointer">✕</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 3. 하루 기록 (일~토 각 2줄, 주간 결산 시 이번 주 회고로 자동 취합 후 초기화) -->
      <div class="flex-initial min-h-[175px] bg-white border border-[#E5E0D5] rounded-xl p-2 flex flex-col gap-1 overflow-hidden">
        <div class="flex items-center justify-between shrink-0">
          <h3 class="text-xs font-bold text-[#1E2D5A]">하루 기록</h3>
          <span class="text-[9.5px] text-[#99948B]">결산 시 회고 연동</span>
        </div>
        <div data-scroll-key="life-daily-logs" class="flex-1 min-h-0 overflow-y-auto paper-scroll space-y-1 pr-0.5">
          ${days.map((d, dIdx) => {
            const isToday = dIdx === todayDow;
            const dayCls = isToday
              ? 'bg-[#1E2D5A] text-white'
              : dIdx === 0
                ? 'bg-[#FCEAE8] text-[#C85A53]'
                : dIdx === 6
                  ? 'bg-[#E8EFFA] text-[#4A749C]'
                  : 'bg-[#F2EFE8] text-[#5E5A53]';
            return `
              <div class="flex items-stretch gap-1.5 rounded-lg p-1 transition-colors ${isToday ? 'bg-[#FBF6E8] ring-1 ring-[#DFC78C]' : 'bg-[#FCFBF7] border border-[#EFECE4]'}">
                <div class="w-5 shrink-0 flex flex-col items-center justify-center">
                  <span class="w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center ${dayCls}">${d}</span>
                </div>
                <textarea id="life-daily-log-${dIdx}" rows="2"
                  oninput="updateDailyLog(${dIdx}, this.value)"
                  placeholder="${d}요일 기록..."
                  class="flex-1 min-w-0 resize-none text-[11px] leading-[1.35] bg-transparent text-[#2C2B28] placeholder-[#B5AFA5] py-0.5 px-1 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1E2D5A]/30 paper-scroll">${esc(dailyLogs[dIdx] || '')}</textarea>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 4. 자유메모 -->
      <div class="flex-1 min-h-[84px] bg-white border border-[#E5E0D5] rounded-xl p-2 flex flex-col overflow-hidden">
        <textarea id="life-scratchpad-box"
          oninput="updateStateText('lifeScratchpad', this.value)"
          placeholder="떠오르는 생각, 장보기 메모, 읽고 싶은 책 등 무엇이든 자유롭게 적어두세요..."
          class="flex-1 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(state.lifeScratchpad || '')}</textarea>
      </div>
    </section>
  `;

  // Quick-add target category: follows active filter button, or override when on '전체' (default '일상')
  const quickTargetTag = activeFilter !== '전체'
    ? activeFilter
    : (lifeQuickAddTagOverride && lifeCats.some(c => c.name === lifeQuickAddTagOverride)
      ? lifeQuickAddTagOverride
      : (lifeCats.some(c => c.name === '일상') ? '일상' : (lifeCats[0]?.name || '일상')));
  const quickTargetBadgeCls = getCategoryBadgeClass(lifeCats, quickTargetTag);

  // COL 2 (42%): 일상 아카이브 (원클릭 무지개 7색 버튼 필터 + 월별 필터 & 컴팩트 5열 3:4 카드 그리드)
  const col2 = `
    <section class="w-full lg:w-[42%] lg:h-full p-3 sm:p-3.5 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 lg:overflow-hidden min-w-0">
      <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-1.5 shrink-0">
        <h2 class="text-base font-bold text-[#1E2D5A]">일상 기록</h2>
        <div class="flex items-center gap-1.5">
          <select onchange="setLifeMonthFilter(this.value)" class="text-xs font-bold bg-white border border-[#E5E0D5] rounded-lg px-2 py-0.5 text-[#1E2D5A] focus:outline-none cursor-pointer">
            <option value="전체" ${state.lifeMonthFilter === '전체' ? 'selected' : ''}>전체 월</option>
            ${monthOptions.map(ym => `<option value="${ym}" ${state.lifeMonthFilter === ym ? 'selected' : ''}>${ym.replace('-', '.')}</option>`).join('')}
          </select>
          <button type="button" onclick="openManageCategoriesModal('life')" title="분류 색상 · 노션 동기화 설정"
            class="px-2 py-0.5 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[11px] font-semibold text-[#6B6760] hover:text-[#1E2D5A] cursor-pointer">⚙</button>
        </div>
      </div>

      <!-- 1-Click Rainbow Category Filter Buttons -->
      <div class="flex flex-wrap items-center gap-1 shrink-0">
        <button type="button" onclick="setLifeNoteFilter('전체')"
          class="px-2 py-0.5 rounded-md text-[10.5px] font-bold border cursor-pointer transition-all ${activeFilter === '전체' ? 'bg-[#1E2D5A] text-white border-[#1E2D5A] shadow-xs' : 'bg-white text-[#5E5A53] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
          전체
        </button>
        ${lifeCats.map(c => {
          const isAct = activeFilter === c.name;
          return `
            <button type="button" onclick="setLifeNoteFilter('${escJs(c.name)}')"
              class="px-2 py-0.5 rounded-md text-[10.5px] cursor-pointer transition-all wcat-${c.color} ${isAct ? 'ring-2 ring-[#1E2D5A] font-extrabold shadow-xs' : 'font-semibold opacity-80 hover:opacity-100'}">
              ${esc(c.name)}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Quick Add Form (No dropdown — auto-synced with active button; click badge on '전체' to cycle) -->
      <form onsubmit="addQuickLifeNote(event)" class="bg-white border border-[#E5E0D5] rounded-xl p-2 flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="cycleQuickLifeTag()"
          title="${activeFilter === '전체' ? '클릭하여 추가할 분류 변경' : '선택된 분류로 바로 추가됩니다'}"
          class="text-[11px] font-bold px-2 py-1.5 rounded-lg shrink-0 cursor-pointer transition-opacity hover:opacity-85 ${quickTargetBadgeCls}">
          ${esc(quickTargetTag)}
        </button>
        <input id="ln-quick-title" type="text" placeholder="[${esc(quickTargetTag)}] 새 기록 제목..." class="flex-1 min-w-0 text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
        <button type="submit" class="px-3 py-1.5 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-[11px] font-semibold cursor-pointer shrink-0">추가</button>
      </form>

      <!-- 5-Column 3:4 Portrait Feed Grid -->
      <div data-scroll-key="life-notes-grid" class="flex-1 min-h-[260px] lg:min-h-0 overflow-y-auto paper-scroll pr-0.5">
        ${filteredNotes.length === 0
          ? `<div class="p-6 text-center text-xs text-[#99948B] bg-white border border-[#E5E0D5] rounded-xl">선택한 조건에 등록된 기록이 없습니다.</div>`
          : `<div class="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              ${filteredNotes.map(n => {
                const isSelected = selectedNote && selectedNote.id === n.id;
                const displayImg = (n.resolvedPhotoUrl || n.photoUrl || '').trim();
                const hasPhoto = Boolean(displayImg);
                const normTag = safeNormalizeLifeTag(n.tag);
                const catBadgeCls = getCategoryBadgeClass(lifeCats, normTag);
                const subChip = !hasPhoto ? getLifeCardSummaryChip(n) : '';
                if (hasPhoto) {
                  return `
                    <div onclick="selectLifeNote('${escJs(n.id)}')"
                      title="${esc(n.title)}"
                      class="aspect-[3/4] rounded-lg overflow-hidden cursor-pointer relative group border transition-all bg-[#F2EFE8] ${isSelected ? 'border-[#1E2D5A] ring-2 ring-[#1E2D5A]/35' : 'border-[#E5E0D5] hover:border-[#1E2D5A]/45'}">
                      <span class="absolute top-1 left-1 z-10 text-[8px] font-bold px-1 py-[1px] rounded truncate max-w-[calc(100%-8px)] shadow-sm ${catBadgeCls}">${esc(normTag)}</span>
                      <img src="${esc(displayImg)}" alt="${esc(n.title)}"
                        onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden'); this.nextElementSibling.classList.add('flex');"
                        class="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-200" />
                      <div class="hidden w-full h-full flex-col items-center justify-center p-1 text-center bg-[#F6F4EE] text-[#6B6760]">
                        <span class="text-sm">🖼️</span>
                      </div>
                      <div class="absolute inset-x-0 bottom-0 z-10 bg-black/65 px-1.5 py-1 text-white">
                        <div class="text-[9.5px] font-semibold leading-tight line-clamp-2 break-keep">${esc(n.title)}</div>
                      </div>
                    </div>
                  `;
                }
                return `
                  <div onclick="selectLifeNote('${escJs(n.id)}')"
                    title="${esc(n.title)}"
                    class="aspect-[3/4] rounded-lg p-1.5 cursor-pointer transition-all border flex flex-col justify-between overflow-hidden ${isSelected ? 'bg-[#F4F7FC] border-[#1E2D5A] ring-2 ring-[#1E2D5A]/25' : 'bg-white border-[#E5E0D5] hover:border-[#1E2D5A]/40'}">
                    <div class="flex flex-col items-start gap-0.5 min-w-0 w-full">
                      <span class="text-[8px] font-bold px-1 py-[1px] rounded truncate max-w-full ${catBadgeCls}">${esc(normTag)}</span>
                      <span class="text-[8px] text-[#99948B] pl-0.5">${(n.date || '').slice(5)}</span>
                    </div>
                    <div class="mt-auto w-full space-y-0.5">
                      ${subChip ? `<div class="text-[8px] font-medium text-[#8C867C] truncate">${esc(subChip)}</div>` : ''}
                      <div class="text-[9.5px] font-bold leading-tight line-clamp-2 break-keep ${isSelected ? 'text-[#1E2D5A]' : 'text-[#2C2B28]'}">${esc(n.title)}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>`
        }
      </div>
    </section>
  `;

  // COL 3 (33%, Full Height): 안 B(배지 클릭 시 7색 버튼 펼침) + 6행 좌측 정보 + 우측 대형 3:4 썸네일 + 하단 비율 분할 기록장
  let col3Inner = '';
  if (!selectedNote) {
    col3Inner = `<div class="flex-1 bg-white border border-[#E5E0D5] rounded-xl p-6 flex items-center justify-center text-xs text-[#99948B]">가운데 아카이브에서 일상 기록을 선택하면 분류별 전용 기록장이 열립니다.</div>`;
  } else {
    const noteTag = safeNormalizeLifeTag(selectedNote.tag);
    const schema = getLifeSchema(noteTag);
    const data = parseLifeNoteData(noteTag, selectedNote.body);
    const selectedDisplayImg = (selectedNote.resolvedPhotoUrl || selectedNote.photoUrl || '').trim();
    const badgeCls = getCategoryBadgeClass(lifeCats, noteTag);

    col3Inner = `
      <div class="flex-1 min-h-[460px] lg:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-3 flex flex-col gap-2 overflow-hidden">
        <!-- Option B: Collapsible 7-Color Category Switcher (Opens when clicking current badge) -->
        ${lifeCategoryPickerOpen ? `
          <div class="p-1.5 rounded-lg bg-[#FAF9F5] border border-[#E5E0D5] flex flex-wrap items-center gap-1 shrink-0 fade-quick">
            ${lifeCats.map(c => {
              const isCur = noteTag === c.name;
              return `
                <button type="button" onclick="changeSelectedLifeNoteCategory('${escJs(selectedNote.id)}', '${escJs(c.name)}')"
                  class="px-2 py-0.5 rounded-md text-[10.5px] cursor-pointer transition-all wcat-${c.color} ${isCur ? 'ring-2 ring-[#1E2D5A] font-extrabold' : 'font-semibold opacity-80 hover:opacity-100'}">
                  ${esc(c.name)}
                </button>
              `;
            }).join('')}
            <button type="button" onclick="toggleLifeCategoryPicker()" class="ml-auto px-1.5 py-0.5 text-[10.5px] text-[#8C867C] hover:text-[#2C2B28] cursor-pointer">✕</button>
          </div>
        ` : ''}

        <!-- TOP AREA: Left 6 Rows (flex-1) + Right Pure 3:4 Large Thumbnail (matches 6-row height) -->
        <div class="flex items-stretch gap-2.5 shrink-0">
          <!-- Left 6 Rows (~224px on xl, ~212px on lg) -->
          <div class="flex-1 min-w-0 h-[212px] xl:h-[224px] flex flex-col gap-1.5">
            <!-- Row 1: Category Badge (Click to expand Option B) + Date -->
            <div class="flex items-center gap-1.5 h-[28px] shrink-0">
              <button type="button" onclick="toggleLifeCategoryPicker()"
                title="클릭하여 분류(기록장 양식) 변경"
                class="h-full px-2 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-opacity hover:opacity-85 shrink-0 ${badgeCls}">
                <span>${esc(noteTag)}</span>
                <span class="text-[9px] opacity-70">${lifeCategoryPickerOpen ? '▴' : '▾'}</span>
              </button>
              <input type="date" value="${selectedNote.date || TODAY_STR}"
                onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'date', this.value, true)"
                class="flex-1 min-w-0 h-full text-[11px] bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 text-[#4E4A43] focus:outline-none focus:border-[#1E2D5A]" />
            </div>

            <!-- Row 2: Title -->
            <input id="ln-detail-title" type="text" value="${esc(selectedNote.title)}"
              oninput="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'title', this.value, false)"
              onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'title', this.value, true)"
              placeholder="기록 제목..."
              class="w-full h-[30px] text-sm font-bold text-[#1E2D5A] bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 focus:outline-none focus:border-[#1E2D5A] shrink-0" />

            <!-- Rows 3~5: Category-Specific 3-Row Block -->
            <div class="flex-1 min-h-0 flex flex-col gap-1.5">
              ${renderLifeTopRowsHtml(selectedNote.id, schema, data)}
            </div>

            <!-- Row 6: Photo URL + Open Link -->
            <div class="flex items-center gap-1 h-[28px] shrink-0">
              <input id="ln-detail-photo" type="url" value="${esc(selectedNote.photoUrl || '')}"
                onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'photoUrl', this.value, true)"
                placeholder="사진 URL (구글 포토 등)..."
                class="flex-1 min-w-0 h-full text-[11px] bg-[#FCFBF7] border border-[#EFECE4] rounded-lg px-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
              ${selectedNote.photoUrl ? `
                <a href="${esc(selectedNote.photoUrl)}" target="_blank" rel="noopener noreferrer" title="새 창에서 원본 사진 열기"
                  class="h-full px-2 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[10.5px] font-bold text-[#1E2D5A] inline-flex items-center justify-center shrink-0">↗</a>
              ` : ''}
            </div>
          </div>

          <!-- Right Pure 3:4 Thumbnail (Larger than center 5-col cards: ~159x212 on lg, ~168x224 on xl) -->
          <div class="h-[212px] xl:h-[224px] aspect-[3/4] shrink-0 rounded-xl overflow-hidden border border-[#E5E0D5] bg-[#FAF9F5] relative flex items-center justify-center">
            ${selectedDisplayImg ? `
              <a href="${esc(selectedNote.photoUrl || selectedDisplayImg)}" target="_blank" rel="noopener noreferrer" title="클릭하여 원본 사진 열기" class="block w-full h-full group">
                <img src="${esc(selectedDisplayImg)}" alt="${esc(selectedNote.title)}"
                  onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden'); this.nextElementSibling.classList.add('flex');"
                  class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200" />
                <div class="hidden w-full h-full flex-col items-center justify-center p-2 text-center text-[#8C867C] gap-1">
                  <span class="text-lg">🖼️</span>
                  <span class="text-[9.5px] leading-tight">미리보기 불가<br/>클릭해 열기</span>
                </div>
              </a>
            ` : `
              <button type="button" onclick="document.getElementById('ln-detail-photo')?.focus()"
                class="w-full h-full flex flex-col items-center justify-center p-2 text-center text-[#A8A298] hover:text-[#6B6760] hover:bg-[#F3F0E9] transition-colors cursor-pointer gap-1">
                <span class="text-xl opacity-60">🖼️</span>
                <span class="text-[9.5px] font-medium leading-tight">3:4 썸네일<br/>URL 입력</span>
              </button>
            `}
          </div>
        </div>

        <!-- BOTTOM AREA: Category-Specific Percentage-Split Multi-line Sections (100% of remaining height) -->
        <div class="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden pt-1 border-t border-[#EFECE4]">
          ${(schema.sections || []).map(sec => `
            <div style="flex: ${sec.pct} 1 0%;${sec.minH ? ` min-height: ${sec.minH}px;` : ' min-height: 0;'}" class="flex flex-col overflow-hidden">
              <div class="flex items-center justify-between mb-1 shrink-0">
                <label class="text-[11px] font-bold text-[#6B6760]">${esc(sec.label)}</label>
              </div>
              <textarea id="ln-sec-${esc(sec.key)}"
                oninput="updateLifeField('${escJs(selectedNote.id)}', '${escJs(sec.key)}', this.value)"
                placeholder="${esc(sec.placeholder || '')}"
                class="flex-1 w-full h-full min-h-0 resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A] paper-scroll">${esc(data[sec.key] || '')}</textarea>
            </div>
          `).join('')}
        </div>

        <!-- Footer Actions -->
        <div class="flex items-center justify-end gap-1.5 shrink-0 pt-0.5">
          <button type="button" onclick="deleteSelectedLifeNote('${escJs(selectedNote.id)}')" class="px-3 py-1 rounded-lg text-[11px] font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>
          <button type="button" onclick="saveToastLifeNoteDetail('${escJs(selectedNote.id)}')" class="px-3.5 py-1 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-[11px] font-semibold cursor-pointer">저장</button>
        </div>
      </div>
    `;
  }

  const col3 = `
    <section class="w-full lg:w-[33%] lg:h-full p-3 sm:p-3.5 flex flex-col lg:overflow-hidden min-w-0">
      ${col3Inner}
    </section>
  `;

  return `
    <div data-scroll-key="life-root" class="flex-1 flex flex-col lg:flex-row min-w-0 h-full overflow-y-auto lg:overflow-hidden paper-scroll">
      ${col1}${col2}${col3}
    </div>
  `;
}

// =========================================================================
// CATEGORY SWITCHING & FIELD HANDLERS
// =========================================================================
function toggleLifeCategoryPicker() {
  lifeCategoryPickerOpen = !lifeCategoryPickerOpen;
  renderAll();
}

function cycleQuickLifeTag() {
  const activeFilter = state.lifeNoteFilter === '전체' ? '전체' : safeNormalizeLifeTag(state.lifeNoteFilter);
  if (activeFilter !== '전체') {
    showToast(`[${activeFilter}] 필터가 선택되어 있습니다`);
    return;
  }
  const cats = state.lifeCategories || [];
  if (cats.length === 0) return;
  const curName = lifeQuickAddTagOverride || (cats.some(c => c.name === '일상') ? '일상' : cats[0].name);
  const idx = cats.findIndex(c => c.name === curName);
  const next = cats[(idx + 1) % cats.length];
  lifeQuickAddTagOverride = next.name;
  renderAll();
}

function pushLifeNoteBodyUndo(note, label, prevTag, prevBody, coalesceKey = null) {
  const nextTag = note.tag;
  const nextBody = note.body;
  pushUndoEntry({
    label,
    coalesceKey,
    undo: () => {
      note.tag = prevTag;
      note.body = prevBody;
      saveState();
      renderAll();
      scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 400);
    },
    redo: () => {
      note.tag = nextTag;
      note.body = nextBody;
      saveState();
      renderAll();
      scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 400);
    },
  });
}

function changeSelectedLifeNoteCategory(id, nextTag) {
  const note = state.lifeNotes.find(x => x.id === id);
  if (!note) return;
  const prevTag = safeNormalizeLifeTag(note.tag);
  const prevBody = note.body || '';
  const normNext = safeNormalizeLifeTag(nextTag);
  lifeCategoryPickerOpen = false;
  if (prevTag === normNext) {
    renderAll();
    return;
  }

  const prevSchema = getLifeSchema(prevTag);
  const nextSchema = getLifeSchema(normNext);
  const data = parseLifeNoteData(prevTag, note.body);

  // Carry over main body text if the target category's main section is currently empty
  if (prevSchema.primarySection !== nextSchema.primarySection) {
    const prevMain = (data[prevSchema.primarySection] || '').trim();
    const nextMain = (data[nextSchema.primarySection] || '').trim();
    if (prevMain && !nextMain) {
      data[nextSchema.primarySection] = data[prevSchema.primarySection];
      delete data[prevSchema.primarySection];
    }
  }

  note.tag = normNext;
  note.body = serializeLifeNoteData(normNext, data);
  saveState(`[${normNext}] 양식으로 변경되었습니다`);
  renderAll();
  scheduleDebouncedSync(`life::${id}`, () => pushLifeNoteUpdate(note, false), 300);
  pushLifeNoteBodyUndo(note, `기록 [${note.title}] 분류 [${normNext}] 변경`, prevTag, prevBody);
}

function updateLifeField(id, fieldKey, val) {
  const note = state.lifeNotes.find(x => x.id === id);
  if (!note) return;
  const prevTag = note.tag;
  const prevBody = note.body || '';
  const normTag = safeNormalizeLifeTag(note.tag);
  const data = parseLifeNoteData(normTag, note.body);
  data[fieldKey] = val;
  note.body = serializeLifeNoteData(normTag, data);
  saveState();
  scheduleDebouncedSync(`life::${id}`, () => pushLifeNoteUpdate(note, false), 1100);
  pushLifeNoteBodyUndo(note, `기록 [${note.title}] ${fieldKey} 수정`, prevTag, prevBody, `life-field::${id}::${fieldKey}`);
}

function setLifeFieldRating(id, ratingKey, score) {
  const note = state.lifeNotes.find(x => x.id === id);
  if (!note) return;
  const prevTag = note.tag;
  const prevBody = note.body || '';
  const normTag = safeNormalizeLifeTag(note.tag);
  const data = parseLifeNoteData(normTag, note.body);
  const cur = parseInt(data[ratingKey], 10) || 0;
  data[ratingKey] = cur === score ? '' : String(score);
  note.body = serializeLifeNoteData(normTag, data);
  saveState();
  renderAll();
  scheduleDebouncedSync(`life::${id}`, () => pushLifeNoteUpdate(note, false), 600);
  pushLifeNoteBodyUndo(note, `기록 [${note.title}] ${ratingKey} 변경`, prevTag, prevBody);
}

function toggleLifeGenreChip(id, fieldKey, genre) {
  const note = state.lifeNotes.find(x => x.id === id);
  if (!note) return;
  const prevTag = note.tag;
  const prevBody = note.body || '';
  const normTag = safeNormalizeLifeTag(note.tag);
  const data = parseLifeNoteData(normTag, note.body);
  data[fieldKey] = data[fieldKey] === genre ? '' : genre;
  note.body = serializeLifeNoteData(normTag, data);
  saveState();
  renderAll();
  scheduleDebouncedSync(`life::${id}`, () => pushLifeNoteUpdate(note, false), 600);
  pushLifeNoteBodyUndo(note, `기록 [${note.title}] 장르 변경`, prevTag, prevBody);
}

function handleLifeHashtagKey(e, id, fieldKey) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const raw = e.target.value.trim().replace(/^#+/, '').trim();
  if (!raw) return;
  const note = state.lifeNotes.find(x => x.id === id);
  if (!note) return;
  const prevTag = note.tag;
  const prevBody = note.body || '';
  const normTag = safeNormalizeLifeTag(note.tag);
  const data = parseLifeNoteData(normTag, note.body);
  const tags = parseHashtagList(data[fieldKey]);
  raw.split(/\s+/).forEach(tok => {
    const clean = tok.replace(/^#+/, '').trim();
    if (clean && !tags.includes(clean)) tags.push(clean);
  });
  data[fieldKey] = formatHashtagList(tags);
  note.body = serializeLifeNoteData(normTag, data);
  saveState();
  renderAll();
  requestAnimationFrame(() => document.getElementById('ln-hash-input')?.focus());
  scheduleDebouncedSync(`life::${id}`, () => pushLifeNoteUpdate(note, false), 700);
  pushLifeNoteBodyUndo(note, `기록 [${note.title}] 키워드 추가`, prevTag, prevBody);
}

function removeLifeHashtag(id, fieldKey, tagIdx) {
  const note = state.lifeNotes.find(x => x.id === id);
  if (!note) return;
  const prevTag = note.tag;
  const prevBody = note.body || '';
  const normTag = safeNormalizeLifeTag(note.tag);
  const data = parseLifeNoteData(normTag, note.body);
  const tags = parseHashtagList(data[fieldKey]);
  tags.splice(tagIdx, 1);
  data[fieldKey] = formatHashtagList(tags);
  note.body = serializeLifeNoteData(normTag, data);
  saveState();
  renderAll();
  scheduleDebouncedSync(`life::${id}`, () => pushLifeNoteUpdate(note, false), 700);
  pushLifeNoteBodyUndo(note, `기록 [${note.title}] 키워드 삭제`, prevTag, prevBody);
}

function formatLifePriceField(id, fieldKey, inputEl) {
  if (!inputEl) return;
  const raw = inputEl.value.trim();
  const digitsOnly = raw.replace(/[^\d]/g, '');
  if (digitsOnly && /^[\d,\s원]+$/.test(raw)) {
    const formatted = Number(digitsOnly).toLocaleString('ko-KR') + '원';
    inputEl.value = formatted;
    updateLifeField(id, fieldKey, formatted);
  }
}

// =========================================================================
// FILTERS, TRACKERS, WEEKLY SETTLEMENT & NOTE CRUD
// =========================================================================
function setLifeMonthFilter(ym) {
  state.lifeMonthFilter = ym || '전체';
  if (typeof scrollResetKeys !== 'undefined') scrollResetKeys.add('life-notes-grid');
  renderAll();
}

function setLifeNoteFilter(tag) {
  state.lifeNoteFilter = tag;
  lifeCategoryPickerOpen = false;
  if (typeof scrollResetKeys !== 'undefined') scrollResetKeys.add('life-notes-grid');
  // Auto-select first note matching the chosen category so right editor switches template immediately
  const normFilter = tag === '전체' ? '전체' : safeNormalizeLifeTag(tag);
  const matched = state.lifeNotes.filter(n => {
    if (normFilter !== '전체' && safeNormalizeLifeTag(n.tag) !== normFilter) return false;
    if (state.lifeMonthFilter && state.lifeMonthFilter !== '전체') {
      if (!n.date || !n.date.startsWith(state.lifeMonthFilter)) return false;
    }
    return true;
  });
  if (matched.length > 0 && !matched.some(n => n.id === state.selectedLifeNoteId)) {
    state.selectedLifeNoteId = matched[0].id;
  }
  saveState();
  renderAll();
}

function toggleLifeTracker(r, c) {
  const prevTrackers = deepClone(state.lifeTrackers);
  state.lifeTrackers[r].days = normalizeTrackerDays(state.lifeTrackers[r].days);
  state.lifeTrackers[r].days[c] = !state.lifeTrackers[r].days[c];
  const nextTrackers = deepClone(state.lifeTrackers);
  saveState();
  syncAuxStateDebounced();
  renderAll();

  pushUndoEntry({
    label: `루틴 [${state.lifeTrackers[r]?.name || ''}] 체크`,
    undo: () => {
      state.lifeTrackers = deepClone(prevTrackers);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state.lifeTrackers = deepClone(nextTrackers);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

function updateLifeTrackerName(rIdx, val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return;
  const prevTrackers = deepClone(state.lifeTrackers);
  state.lifeTrackers[rIdx].name = trimmed;
  const nextTrackers = deepClone(state.lifeTrackers);
  saveState('루틴 이름이 수정됨');
  syncAuxStateDebounced();
  renderAll();

  pushUndoEntry({
    label: `루틴 이름 [${trimmed}] 수정`,
    undo: () => {
      state.lifeTrackers = deepClone(prevTrackers);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state.lifeTrackers = deepClone(nextTrackers);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

function addLifeTracker() {
  const prevTrackers = deepClone(state.lifeTrackers);
  state.lifeTrackers.push({
    name: '새 루틴',
    days: [false, false, false, false, false, false, false]
  });
  const nextTrackers = deepClone(state.lifeTrackers);
  saveState('새 루틴이 추가됨');
  syncAuxStateDebounced();
  renderAll();
  requestAnimationFrame(() => {
    const box = document.getElementById('life-routine-scroll');
    if (box) {
      box.scrollTop = box.scrollHeight;
      const inputs = box.querySelectorAll('input[type="text"]');
      if (inputs.length > 0) {
        const last = inputs[inputs.length - 1];
        last.focus();
        last.select();
      }
    }
  });

  pushUndoEntry({
    label: '새 루틴 추가',
    undo: () => {
      state.lifeTrackers = deepClone(prevTrackers);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state.lifeTrackers = deepClone(nextTrackers);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

function deleteLifeTracker(rIdx) {
  const prevTrackers = deepClone(state.lifeTrackers);
  const removedName = state.lifeTrackers[rIdx]?.name || '루틴';
  state.lifeTrackers.splice(rIdx, 1);
  const nextTrackers = deepClone(state.lifeTrackers);
  saveState();
  syncAuxStateDebounced();
  renderAll();

  const entryId = pushUndoEntry({
    label: `루틴 [${removedName}] 삭제`,
    undo: () => {
      state.lifeTrackers = deepClone(prevTrackers);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state.lifeTrackers = deepClone(nextTrackers);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
  showToast(`루틴 [${removedName}] 삭제됨`, { actionLabel: '실행 취소', onAction: () => undoByEntryId(entryId) });
}

function handleWeeklyGoalTagKey(e) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const raw = e.target.value.trim().replace(/^#+/, '').trim();
  if (!raw) return;
  const prevGoals = deepClone(state.weeklyGoalTags);
  state.weeklyGoalTags.push({ id: 'wg-' + Date.now(), text: raw });
  const nextGoals = deepClone(state.weeklyGoalTags);
  saveState('주간 목표 블록이 추가됨');
  syncAuxStateDebounced();
  renderAll();
  requestAnimationFrame(() => {
    document.getElementById('weekly-goal-tag-input')?.focus();
  });

  pushUndoEntry({
    label: `주간 목표 [#${raw}] 추가`,
    undo: () => {
      state.weeklyGoalTags = deepClone(prevGoals);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state.weeklyGoalTags = deepClone(nextGoals);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

function deleteWeeklyGoalTag(id) {
  const prevGoals = deepClone(state.weeklyGoalTags);
  const removed = prevGoals.find(g => g.id === id);
  state.weeklyGoalTags = state.weeklyGoalTags.filter(g => g.id !== id);
  const nextGoals = deepClone(state.weeklyGoalTags);
  saveState();
  syncAuxStateDebounced();
  renderAll();

  const entryId = pushUndoEntry({
    label: `주간 목표 [#${removed?.text || ''}] 삭제`,
    undo: () => {
      state.weeklyGoalTags = deepClone(prevGoals);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state.weeklyGoalTags = deepClone(nextGoals);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
  showToast('주간 목표가 삭제됨', { actionLabel: '실행 취소', onAction: () => undoByEntryId(entryId) });
}

function updateDailyLog(dayIdx, val) {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  state.dailyLogs = safeNormalizeDailyLogs(state.dailyLogs);
  const prevLogs = deepClone(state.dailyLogs);
  state.dailyLogs[dayIdx] = val;
  const nextLogs = deepClone(state.dailyLogs);
  saveState();
  syncAuxStateDebounced();

  pushUndoEntry({
    label: `하루 기록(${days[dayIdx]}) 수정`,
    coalesceKey: `daily-log::${dayIdx}`,
    undo: () => {
      state.dailyLogs = deepClone(prevLogs);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state.dailyLogs = deepClone(nextLogs);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

async function archiveWeeklySettlement() {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const title = getMonthWeekLabel(TODAY_STR);

  const prevTrackers = deepClone(state.lifeTrackers);
  const prevDailyLogs = deepClone(safeNormalizeDailyLogs(state.dailyLogs));
  const prevSelectedNoteId = state.selectedLifeNoteId;

  if (!state.lifeCategories.some(c => c.name === '주간결산')) {
    state.lifeCategories.push({ id: 'lc-7', name: '주간결산', color: 'pink' });
  }

  const goalText = state.weeklyGoalTags.length > 0
    ? state.weeklyGoalTags.map(g => `#${g.text}`).join('  ')
    : '등록된 주간 목표 없음';

  const routineText = state.lifeTrackers.length > 0
    ? state.lifeTrackers.map(tr => {
        const rowDays = normalizeTrackerDays(tr.days);
        const checkedDays = days.filter((_, i) => rowDays[i]);
        const count = checkedDays.length;
        const pct = Math.round((count / 7) * 100);
        return `• ${tr.name}: ${count > 0 ? checkedDays.join(', ') : '없음'} (${count}/7일 · ${pct}%)`;
      }).join('\n')
    : '• 등록된 주간 루틴 없음';

  const dailyLogText = safeNormalizeDailyLogs(state.dailyLogs)
    .map((txt, idx) => {
      const clean = String(txt || '').trim();
      if (!clean) return '';
      const indented = clean.replace(/\r?\n/g, '\n  ');
      return `• ${days[idx]}: ${indented}`;
    })
    .filter(Boolean)
    .join('\n');

  const body = serializeLifeNoteData('주간결산', {
    '주간 목표': goalText,
    '루틴 달성기록': routineText,
    '이번 주 회고': dailyLogText,
    '다음 주 다짐': '',
  });

  const tempId = 'temp-ln-' + Date.now();
  const newNote = {
    id: tempId,
    date: TODAY_STR,
    tag: '주간결산',
    title,
    photoUrl: '',
    resolvedPhotoUrl: '',
    body,
  };

  const applySettlementLocal = () => {
    if (!state.lifeNotes.some(n => n.id === newNote.id)) {
      state.lifeNotes.unshift(newNote);
    }
    state.selectedLifeNoteId = newNote.id;
    state.lifeNoteFilter = '전체';
    lifeCategoryPickerOpen = false;
    state.lifeTrackers.forEach(tr => {
      tr.days = [false, false, false, false, false, false, false];
    });
    state.dailyLogs = ['', '', '', '', '', '', ''];
    saveState();
    renderAll();
  };

  applySettlementLocal();

  const entryId = pushUndoEntry({
    label: `[${title}] 주간 결산`,
    undo: async () => {
      state.lifeNotes = state.lifeNotes.filter(n => n.id !== newNote.id);
      state.lifeTrackers = deepClone(prevTrackers);
      state.dailyLogs = deepClone(prevDailyLogs);
      state.selectedLifeNoteId = prevSelectedNoteId;
      saveState();
      renderAll();

      if (isLiveMode()) {
        const tasks = [
          callGasApi('saveAuxState', { lifeTrackers: state.lifeTrackers, dailyLogs: state.dailyLogs })
        ];
        if (!String(newNote.id).startsWith('temp-')) {
          tasks.push(callGasApi('deleteLifeNote', { id: newNote.id, notionPageId: newNote.notionPageId || newNote.id }));
        }
        await Promise.all(tasks);
      }
    },
    redo: async () => {
      applySettlementLocal();
      if (isLiveMode()) {
        const [res] = await Promise.all([
          callGasApi('createLifeNote', newNote),
          callGasApi('saveAuxState', { lifeTrackers: state.lifeTrackers, dailyLogs: state.dailyLogs }),
        ]);
        if (res?.note) {
          const oldId = newNote.id;
          Object.assign(newNote, res.note);
          if (state.selectedLifeNoteId === oldId) state.selectedLifeNoteId = newNote.id;
          saveState();
          renderAll();
        }
      }
    },
  });

  showToast(`[${title}] 저장 및 루틴·하루 기록 초기화 완료`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });

  if (isLiveMode()) {
    try {
      const [res] = await Promise.all([
        callGasApi('createLifeNote', newNote),
        callGasApi('saveAuxState', { lifeTrackers: state.lifeTrackers, dailyLogs: state.dailyLogs }),
      ]);
      if (res?.note) {
        const oldId = newNote.id;
        Object.assign(newNote, res.note);
        if (state.selectedLifeNoteId === oldId) state.selectedLifeNoteId = newNote.id;
        saveState();
        renderAll();
      }
    } catch (err) {
      showToast('주간 결산 노션 저장 실패: ' + err.message, true);
    }
  }
}

function selectLifeNote(id) {
  if (state.selectedLifeNoteId !== id) {
    lifeCategoryPickerOpen = false;
  }
  state.selectedLifeNoteId = id;
  saveState();
  renderAll();
}

async function pushLifeNoteUpdate(note, rerenderOnPhoto = false) {
  if (!isLiveMode() || !note || String(note.id).startsWith('temp-')) return;
  const res = await callGasApi('updateLifeNote', note);
  if (res && typeof res.resolvedPhotoUrl === 'string') {
    const changed = note.resolvedPhotoUrl !== res.resolvedPhotoUrl;
    note.resolvedPhotoUrl = res.resolvedPhotoUrl;
    saveState();
    if (rerenderOnPhoto && changed) renderAll();
  }
}

async function addQuickLifeNote(e) {
  e.preventDefault();
  const titleInput = document.getElementById('ln-quick-title');
  const title = titleInput.value.trim();
  if (!title) return;

  const activeFilter = state.lifeNoteFilter === '전체' ? '전체' : safeNormalizeLifeTag(state.lifeNoteFilter);
  const tag = activeFilter !== '전체'
    ? activeFilter
    : (lifeQuickAddTagOverride || (state.lifeCategories.some(c => c.name === '일상') ? '일상' : (state.lifeCategories[0]?.name || '일상')));

  const newNote = {
    id: 'temp-ln-' + Date.now(),
    date: TODAY_STR,
    tag,
    title,
    photoUrl: '',
    resolvedPhotoUrl: '',
    body: ''
  };
  state.lifeNotes.unshift(newNote);
  state.selectedLifeNoteId = newNote.id;
  lifeCategoryPickerOpen = false;
  saveState(`[${tag}] 새 기록이 추가됨`);
  renderAll();

  if (isLiveMode()) {
    try {
      const res = await callGasApi('createLifeNote', newNote);
      if (res?.note) {
        const oldId = newNote.id;
        const wasEditedLocally =
          newNote.title !== (res.note.title || '') ||
          (newNote.body || '') !== (res.note.body || '') ||
          (newNote.photoUrl || '') !== (res.note.photoUrl || '') ||
          (newNote.date || '') !== (res.note.date || '') ||
          (newNote.tag || '') !== (res.note.tag || '');

        newNote.id = res.note.id || newNote.id;
        if (res.note.notionPageId) newNote.notionPageId = res.note.notionPageId;
        if (res.note.resolvedPhotoUrl && !newNote.resolvedPhotoUrl) {
          newNote.resolvedPhotoUrl = res.note.resolvedPhotoUrl;
        }
        if (state.selectedLifeNoteId === oldId) state.selectedLifeNoteId = newNote.id;
        saveState();
        renderAll();
        if (wasEditedLocally) {
          scheduleDebouncedSync(`life::${newNote.id}`, () => pushLifeNoteUpdate(newNote, true), 600);
        }
      }
    } catch (err) {
      showToast('노션 일상 기록 등록 실패: ' + err.message, true);
    }
  }
}

function updateSelectedLifeNoteField(id, field, value, shouldRender = false) {
  const note = state.lifeNotes.find(x => x.id === id);
  if (!note) return;
  const prevVal = note[field] ?? '';
  const prevResolved = note.resolvedPhotoUrl ?? '';
  let nextVal = value;
  if (field === 'title') {
    const trimmed = String(value || '').trim();
    if (!trimmed) return;
    nextVal = trimmed;
  }
  if (prevVal === nextVal) return;

  const applyField = (v, resolvedV, rerender = false) => {
    note[field] = v;
    if (field === 'photoUrl') note.resolvedPhotoUrl = resolvedV;
    saveState();
    if (rerender) renderAll();
    scheduleDebouncedSync(
      `life::${id}`,
      () => pushLifeNoteUpdate(note, field === 'photoUrl'),
      rerender ? 250 : 1200
    );
  };

  applyField(nextVal, nextVal, shouldRender);
  if (shouldRender) showToast('일상 기록이 저장됨');

  const fieldLabels = { title: '제목', date: '날짜', photoUrl: '사진 URL' };
  pushUndoEntry({
    label: `기록 [${note.title}] ${fieldLabels[field] || field} 수정`,
    coalesceKey: field === 'title' ? `life-title::${id}` : null,
    undo: () => applyField(prevVal, prevResolved, true),
    redo: () => applyField(nextVal, nextVal, true),
  });
}

async function saveToastLifeNoteDetail(id) {
  const note = state.lifeNotes.find(x => x.id === id);
  if (!note) return;
  const normTag = safeNormalizeLifeTag(note.tag);
  const schema = getLifeSchema(normTag);
  const data = parseLifeNoteData(normTag, note.body);

  // Sync top inputs & textareas
  (schema.topRows || []).forEach(r => {
    if (r.type === 'pair') {
      const e1 = document.getElementById(`ln-field-${r.key1}`);
      const e2 = document.getElementById(`ln-field-${r.key2}`);
      if (e1) data[r.key1] = e1.value.trim();
      if (e2) data[r.key2] = e2.value.trim();
    } else if (r.type === 'input_rating' || r.type === 'price_rating' || r.type === 'input' || r.type === 'textarea') {
      const el = document.getElementById(`ln-field-${r.key}`);
      if (el) data[r.key] = el.value;
    } else if (r.type === 'hashtags') {
      // Also flush any pending un-entered hashtag in input
      const hInp = document.getElementById('ln-hash-input');
      if (hInp && hInp.value.trim()) {
        const tags = parseHashtagList(data[r.key]);
        hInp.value.trim().split(/\s+/).forEach(tok => {
          const clean = tok.replace(/^#+/, '').trim();
          if (clean && !tags.includes(clean)) tags.push(clean);
        });
        data[r.key] = formatHashtagList(tags);
      }
    }
  });

  // Sync bottom sections
  (schema.sections || []).forEach(sec => {
    const el = document.getElementById(`ln-sec-${sec.key}`);
    if (el) data[sec.key] = el.value;
  });

  const tEl = document.getElementById('ln-detail-title');
  const pEl = document.getElementById('ln-detail-photo');
  if (tEl && tEl.value.trim()) note.title = tEl.value.trim();
  if (pEl) {
    const newUrl = pEl.value.trim();
    if (note.photoUrl !== newUrl) note.resolvedPhotoUrl = newUrl;
    note.photoUrl = newUrl;
  }

  note.body = serializeLifeNoteData(normTag, data);
  saveState('일상 기록이 저장됨');
  renderAll();

  if (isLiveMode()) {
    try {
      if (debounceTimers[`life::${id}`]) clearTimeout(debounceTimers[`life::${id}`]);
      await pushLifeNoteUpdate(note, true);
    } catch (err) {
      showToast('노션 일상 기록 저장 실패: ' + err.message, true);
    }
  }
}

async function deleteSelectedLifeNote(id) {
  const idx = state.lifeNotes.findIndex(x => x.id === id);
  if (idx === -1) return;
  const savedTarget = deepClone(state.lifeNotes[idx]);
  let currentRef = savedTarget;
  const deleteKey = `lnote-del::${savedTarget.id}::${Date.now()}`;

  const commitServerDelete = async () => {
    if (!isLiveMode() || String(currentRef.id).startsWith('temp-')) return;
    await callGasApi('deleteLifeNote', {
      id: currentRef.id,
      notionPageId: currentRef.notionPageId || currentRef.id
    });
  };

  const applyLocalDelete = () => {
    state.lifeNotes = state.lifeNotes.filter(x => x.id !== currentRef.id);
    if (state.selectedLifeNoteId === currentRef.id) {
      state.selectedLifeNoteId = state.lifeNotes[0]?.id || null;
    }
    lifeCategoryPickerOpen = false;
    saveState();
    renderAll();
  };

  applyLocalDelete();
  let pendingRec = isLiveMode() ? scheduleDelayedDelete(deleteKey, commitServerDelete) : null;

  const entryId = pushUndoEntry({
    label: `기록 [${savedTarget.title}] 삭제`,
    undo: async () => {
      const canceled = cancelDelayedDelete(deleteKey);
      const restored = deepClone(currentRef);
      if (!state.lifeNotes.some(x => x.id === restored.id)) {
        state.lifeNotes.splice(Math.min(idx, state.lifeNotes.length), 0, restored);
      }
      state.selectedLifeNoteId = restored.id;
      currentRef = restored;
      saveState();
      renderAll();

      if (isLiveMode() && !canceled && pendingRec && pendingRec.committed) {
        const res = await callGasApi('createLifeNote', restored);
        if (res?.note) {
          const oldId = restored.id;
          Object.assign(restored, res.note);
          if (state.selectedLifeNoteId === oldId) state.selectedLifeNoteId = restored.id;
          saveState();
          renderAll();
        }
      }
    },
    redo: async () => {
      applyLocalDelete();
      pendingRec = isLiveMode() ? scheduleDelayedDelete(deleteKey, commitServerDelete, 100) : null;
    },
  });

  showToast(`기록 [${savedTarget.title}] 삭제됨`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });
}
