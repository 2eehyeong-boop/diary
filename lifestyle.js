// =========================================================================
// TAB 4: 일상 — 4단 프로젝트 중심 구성 (23% 주간 컨트롤 : 13% 프로젝트 : 31% 4열 아카이브 : 33% 7템플릿 전용 기록장)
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

function safeNormalizeLifeProjects(list) {
  if (typeof normalizeLifeProjects === 'function') return normalizeLifeProjects(list);
  return Array.isArray(list) ? list.filter(p => p && String(p.name || '').trim()) : [];
}

function safeNormalizeLifeNoteProjectMap(mapObj) {
  if (typeof normalizeLifeNoteProjectMap === 'function') return normalizeLifeNoteProjectMap(mapObj);
  return (mapObj && typeof mapObj === 'object' && !Array.isArray(mapObj)) ? mapObj : {};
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
      { key: '구매 이유', label: '구매 이유', pct: 60, placeholder: '구매 계기, 비교한 대안, 선택한 이유...' },
      { key: '사용후기', label: '사용후기', pct: 40, placeholder: '실제 사용해 본 장단점과 재구매 의사...' },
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

// UI transient state
let lifeQuickAddTagOverride = null;
let lifeProjectAddOpen = false;
let draggedLifeProjectId = null;
let lifeProjectDropPos = 'before';
let lifePhotoUploadingNoteId = null;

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

function getLifeNoteProjectId(note) {
  if (!note) return '';
  const projects = safeNormalizeLifeProjects(state.lifeProjects);
  const projName = String(note.project || '').trim();
  if (projName) {
    const byName = projects.find(p => p.name === projName);
    if (byName) return byName.id;
  }
  const map = safeNormalizeLifeNoteProjectMap(state.lifeNoteProjectMap);
  const pid = map[note.id] || (note.notionPageId ? map[note.notionPageId] : '') || '';
  if (!pid) return '';
  return projects.some(p => p.id === pid) ? pid : '';
}

function setLifeNoteProjectMapping(note, projectId) {
  if (!note) return;
  state.lifeNoteProjectMap = safeNormalizeLifeNoteProjectMap(state.lifeNoteProjectMap);
  const projects = safeNormalizeLifeProjects(state.lifeProjects);
  if (projectId) {
    const proj = projects.find(p => p.id === projectId);
    note.project = proj ? proj.name : String(note.project || '').trim();
    state.lifeNoteProjectMap[note.id] = projectId;
    if (note.notionPageId) state.lifeNoteProjectMap[note.notionPageId] = projectId;
  } else {
    note.project = '';
    delete state.lifeNoteProjectMap[note.id];
    if (note.notionPageId) delete state.lifeNoteProjectMap[note.notionPageId];
  }
}

async function syncLifeProjectsToNotion(extraPayload = {}) {
  if (!isLiveMode()) return;
  const projects = safeNormalizeLifeProjects(state.lifeProjects);
  try {
    const res = await callGasApi('syncLifeProjects', {
      projects: projects.map(p => ({ id: p.id, name: p.name })),
      ...extraPayload,
    });
    if (res && Array.isArray(res.lifeProjects)) {
      // Preserve local order while updating real Notion option IDs
      const serverByName = new Map(res.lifeProjects.map(p => [p.name, p]));
      const oldToNewId = new Map();
      const updated = [];
      const seen = new Set();
      state.lifeProjects.forEach(localP => {
        const srv = serverByName.get(localP.name);
        if (srv && !seen.has(srv.name)) {
          if (localP.id !== srv.id) oldToNewId.set(localP.id, srv.id);
          updated.push({ id: srv.id, name: srv.name });
          seen.add(srv.name);
        }
      });
      res.lifeProjects.forEach(srv => {
        if (!seen.has(srv.name)) {
          updated.push({ id: srv.id, name: srv.name });
          seen.add(srv.name);
        }
      });
      state.lifeProjects = updated;
      if (oldToNewId.has(state.selectedLifeProjectId)) {
        state.selectedLifeProjectId = oldToNewId.get(state.selectedLifeProjectId);
      }
      if (oldToNewId.size > 0) {
        const map = safeNormalizeLifeNoteProjectMap(state.lifeNoteProjectMap);
        Object.keys(map).forEach(k => {
          if (oldToNewId.has(map[k])) map[k] = oldToNewId.get(map[k]);
        });
        state.lifeNoteProjectMap = map;
      }
      saveState();
      syncAuxStateDebounced();
      renderAll();
    }
  } catch (err) {
    console.error('노션 일상 프로젝트 동기화 실패:', err);
    showToast('노션 프로젝트 속성 동기화 실패: ' + err.message, true);
  }
}

function migrateLifeNoteProjectId(oldId, newNote) {
  if (!oldId || !newNote) return false;
  state.lifeNoteProjectMap = safeNormalizeLifeNoteProjectMap(state.lifeNoteProjectMap);
  const pid = state.lifeNoteProjectMap[oldId];
  if (!pid) return false;
  if (newNote.id && newNote.id !== oldId) {
    state.lifeNoteProjectMap[newNote.id] = pid;
    delete state.lifeNoteProjectMap[oldId];
  }
  if (newNote.notionPageId) {
    state.lifeNoteProjectMap[newNote.notionPageId] = pid;
  }
  return true;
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
  return (schema.topRows || []).map((row) => {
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

  state.lifeProjects = safeNormalizeLifeProjects(state.lifeProjects);
  state.lifeNoteProjectMap = safeNormalizeLifeNoteProjectMap(state.lifeNoteProjectMap);
  const lifeProjects = state.lifeProjects;
  const projectById = new Map(lifeProjects.map(p => [p.id, p]));

  // Active project selection: '' = 전체, '__UNASSIGNED__' = 미배정, else project.id
  const selProjId = typeof state.selectedLifeProjectId === 'string' ? state.selectedLifeProjectId : '';
  const isUnassignedProj = selProjId === '__UNASSIGNED__';
  const activeProject = (!isUnassignedProj && selProjId) ? (projectById.get(selProjId) || null) : null;
  if (selProjId && !isUnassignedProj && !activeProject) {
    state.selectedLifeProjectId = '';
  }

  // Compute note counts per project
  const projCountMap = {};
  let unassignedCount = 0;
  state.lifeNotes.forEach(n => {
    const pid = getLifeNoteProjectId(n);
    if (pid) projCountMap[pid] = (projCountMap[pid] || 0) + 1;
    else unassignedCount++;
  });

  // Dynamic month options from lifeNotes (YYYY-MM descending)
  const monthSet = new Set([TODAY_STR.slice(0, 7)]);
  state.lifeNotes.forEach(n => {
    if (n.date && /^\d{4}-\d{2}/.test(n.date)) monthSet.add(n.date.slice(0, 7));
  });
  const monthOptions = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

  // Filter notes strictly by selected project + month filter (NO 7-color filter buttons)
  const filteredNotes = state.lifeNotes.filter(n => {
    const pid = getLifeNoteProjectId(n);
    if (isUnassignedProj) {
      if (pid) return false;
    } else if (activeProject) {
      if (pid !== activeProject.id) return false;
    }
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

  // =========================================================================
  // COL 1 (23%): 주간 목표 / 주간 루틴 / 하루 기록(일~토 2줄) / 자유메모
  // =========================================================================
  const col1 = `
    <section class="w-full lg:w-[23%] lg:h-full p-2.5 sm:p-3 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 lg:overflow-hidden min-w-0">
      <!-- 1. 주간 목표 + 주간 결산 -->
      <div class="bg-white border border-[#E5E0D5] rounded-xl p-2 space-y-1.5 shrink-0">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold text-[#1E2D5A]">주간 목표</h3>
          <button type="button" onclick="archiveWeeklySettlement()"
            title="${TODAY_YEAR} 주간결산 프로젝트에 자동 저장"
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
                ${days.map((d, i) => `<th class="text-center pb-1 w-[18px] font-semibold ${i === 0 ? 'text-[#C85A53]' : i === 6 ? 'text-[#4A749C]' : ''}">${d}</th>`).join('')}
                <th class="text-right pb-1 w-7 font-semibold">달성</th>
                <th class="w-3.5"></th>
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
                          class="w-[16px] h-[16px] rounded border transition-colors inline-flex items-center justify-center text-[9px] cursor-pointer ${val ? 'bg-[#1E2D5A] border-[#1E2D5A] text-white' : 'border-[#D5CFC2] bg-[#FCFBF7] hover:bg-[#F2EFE8]'}">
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

      <!-- 3. 하루 기록 (일~토 각 2줄, 주간 결산 시 회고 연동) -->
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

  // =========================================================================
  // COL 2 (13%): 일상 프로젝트 목록 (완료 영역 없음 · 무한 추가 · 드래그 순서 변경)
  // =========================================================================
  const col2Projects = `
    <section class="w-full lg:w-[13%] lg:h-full p-2.5 sm:p-3 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 lg:overflow-hidden min-w-0">
      <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-1 shrink-0">
        <h2 class="text-sm font-bold text-[#1E2D5A] truncate">프로젝트</h2>
        <button type="button" onclick="toggleLifeProjectAddForm()"
          title="새 일상 프로젝트 추가"
          class="px-1.5 py-0.5 rounded-md bg-[#F6F4EE] hover:bg-[#EAE6DC] border border-[#E5E0D5] text-[10.5px] font-bold text-[#1E2D5A] cursor-pointer shrink-0">
          ${lifeProjectAddOpen ? '닫기' : '+ 추가'}
        </button>
      </div>

      <!-- Inline Quick Project Add -->
      ${lifeProjectAddOpen ? `
        <form onsubmit="submitQuickLifeProject(event)" class="bg-white border border-[#1E2D5A]/40 rounded-lg p-1.5 space-y-1.5 shrink-0 fade-quick">
          <input id="lp-quick-name" type="text" required placeholder="프로젝트명 (예: 겨울 러닝)"
            class="w-full text-[11px] bg-[#FCFBF7] border border-[#E5E0D5] rounded px-2 py-1 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
          <div class="flex justify-end gap-1">
            <button type="button" onclick="toggleLifeProjectAddForm()" class="px-1.5 py-0.5 rounded text-[10px] text-[#6B6760] hover:bg-[#F2EFE8] cursor-pointer">취소</button>
            <button type="submit" class="px-2 py-0.5 rounded bg-[#1E2D5A] text-white text-[10px] font-semibold cursor-pointer">추가</button>
          </div>
        </form>
      ` : ''}

      <!-- 전체 / 미배정 -->
      <div class="grid grid-cols-2 gap-1 shrink-0">
        <button type="button" onclick="selectLifeProject('')"
          class="px-1.5 py-1 rounded-lg border text-[10.5px] font-bold text-center cursor-pointer transition-colors truncate ${(!isUnassignedProj && !activeProject) ? 'bg-[#1E2D5A] text-white border-[#1E2D5A]' : 'bg-white text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
          전체 <span class="font-normal opacity-75">${state.lifeNotes.length}</span>
        </button>
        <button type="button" onclick="selectLifeProject('__UNASSIGNED__')"
          class="px-1.5 py-1 rounded-lg border text-[10.5px] font-bold text-center cursor-pointer transition-colors truncate ${isUnassignedProj ? 'bg-[#1E2D5A] text-white border-[#1E2D5A]' : 'bg-white text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
          미배정 <span class="font-normal opacity-75">${unassignedCount}</span>
        </button>
      </div>

      <!-- Flat Reorderable Project List (No completed section) -->
      <div data-scroll-key="life-projects-list" class="flex-1 min-h-[120px] lg:min-h-0 overflow-y-auto paper-scroll space-y-1 pr-0.5">
        ${lifeProjects.length === 0
          ? `<div class="p-3 text-center text-[10.5px] text-[#99948B] bg-white/70 border border-dashed border-[#E5E0D5] rounded-lg leading-relaxed">상단 '+ 추가'로<br/>일상 프로젝트를<br/>만들어보세요</div>`
          : lifeProjects.map(p => {
            const isSel = activeProject && activeProject.id === p.id;
            const cnt = projCountMap[p.id] || 0;
            return `
              <div draggable="true"
                ondragstart="handleLifeProjectDragStart(event, '${escJs(p.id)}')"
                ondragover="handleLifeProjectDragOver(event, '${escJs(p.id)}')"
                ondragleave="handleLifeProjectDragLeave(event)"
                ondrop="handleLifeProjectDrop(event, '${escJs(p.id)}')"
                ondragend="handleLifeProjectDragEnd()"
                onclick="selectLifeProject('${escJs(p.id)}')"
                title="${esc(p.name)} (${cnt}건) — 클릭: 보기 / 드래그: 순서 변경"
                class="lp-drag-item group px-2 py-1.5 rounded-lg border cursor-grab active:cursor-grabbing transition-all flex items-center justify-between gap-1 min-w-0 ${isSel ? 'bg-[#EEF3FA] border-[#1E2D5A]/60 text-[#1E2D5A] shadow-xs' : 'bg-white border-[#E5E0D5] text-[#2C2B28] hover:bg-[#FAF9F5]'}">
                <div class="flex items-center gap-1 min-w-0 flex-1">
                  <span class="text-[9.5px] text-[#C0BAB0] group-hover:text-[#6B6760] select-none shrink-0 leading-none">⋮⋮</span>
                  <span class="text-[11.5px] truncate ${isSel ? 'font-bold' : 'font-medium'}">${esc(p.name)}</span>
                </div>
                <div class="flex items-center gap-0.5 shrink-0">
                  <span class="text-[10px] font-semibold ${isSel ? 'text-[#1E2D5A]/80' : 'text-[#8C867C]'}">${cnt}</span>
                  <button type="button" onclick="event.stopPropagation(); openLifeProjectEditModal('${escJs(p.id)}')" title="이름 수정 · 삭제"
                    class="opacity-0 group-hover:opacity-100 px-0.5 rounded text-[10px] text-[#6B6760] hover:text-[#1E2D5A] hover:bg-white cursor-pointer">✎</button>
                </div>
              </div>
            `;
          }).join('')
        }
      </div>
    </section>
  `;

  // =========================================================================
  // COL 3 (31%): 선택된 프로젝트 아카이브 (7색 조회 버튼 제거 · 4열 3:4 카드 그리드)
  // =========================================================================
  const quickTargetTag = (lifeQuickAddTagOverride && lifeCats.some(c => c.name === lifeQuickAddTagOverride))
    ? lifeQuickAddTagOverride
    : (lifeCats.some(c => c.name === '일상') ? '일상' : (lifeCats[0]?.name || '일상'));
  const quickTargetBadgeCls = getCategoryBadgeClass(lifeCats, quickTargetTag);
  const archiveHeading = activeProject
    ? activeProject.name
    : (isUnassignedProj ? '미배정 기록' : '전체 기록');

  const col3Archive = `
    <section class="w-full lg:w-[31%] lg:h-full p-2.5 sm:p-3 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 lg:overflow-hidden min-w-0">
      <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-1.5 shrink-0">
        <h2 class="text-sm font-bold text-[#1E2D5A] truncate">${esc(archiveHeading)}</h2>
        <div class="flex items-center gap-1 shrink-0">
          <select onchange="setLifeMonthFilter(this.value)" class="text-[11px] font-bold bg-white border border-[#E5E0D5] rounded-lg px-1.5 py-0.5 text-[#1E2D5A] focus:outline-none cursor-pointer">
            <option value="전체" ${state.lifeMonthFilter === '전체' ? 'selected' : ''}>전체 월</option>
            ${monthOptions.map(ym => `<option value="${ym}" ${state.lifeMonthFilter === ym ? 'selected' : ''}>${ym.replace('-', '.')}</option>`).join('')}
          </select>
          <button type="button" onclick="openManageCategoriesModal('life')" title="템플릿 분류 색상 · 노션 동기화 설정"
            class="px-1.5 py-0.5 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[11px] font-semibold text-[#6B6760] hover:text-[#1E2D5A] cursor-pointer">⚙</button>
        </div>
      </div>

      <!-- Quick Add Form (Adds directly into currently selected project) -->
      <form onsubmit="addQuickLifeNote(event)" class="bg-white border border-[#E5E0D5] rounded-xl p-1.5 flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="cycleQuickLifeTag()"
          title="클릭하여 새 기록의 기본 템플릿 변경 (생성 후 우측 상단에서도 바로 변경 가능)"
          class="text-[10.5px] font-bold px-2 py-1.5 rounded-lg shrink-0 cursor-pointer transition-opacity hover:opacity-85 ${quickTargetBadgeCls}">
          ${esc(quickTargetTag)}
        </button>
        <input id="ln-quick-title" type="text" placeholder="${activeProject ? `[${esc(activeProject.name)}] 새 기록...` : '새 기록 제목...'}" class="flex-1 min-w-0 text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
        <button type="submit" class="px-2.5 py-1.5 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-[11px] font-semibold cursor-pointer shrink-0">추가</button>
      </form>

      <!-- 4-Column 3:4 Portrait Feed Grid -->
      <div data-scroll-key="life-notes-grid" class="flex-1 min-h-[260px] lg:min-h-0 overflow-y-auto paper-scroll pr-0.5">
        ${filteredNotes.length === 0
          ? `<div class="p-6 text-center text-xs text-[#99948B] bg-white border border-[#E5E0D5] rounded-xl">선택한 프로젝트에 등록된 기록이 없습니다.</div>`
          : `<div class="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
              ${filteredNotes.map(n => {
                const isSelected = selectedNote && selectedNote.id === n.id;
                const displayImg = (n.resolvedPhotoUrl || n.photoUrl || '').trim();
                const hasPhoto = Boolean(displayImg);
                const normTag = safeNormalizeLifeTag(n.tag);
                const catBadgeCls = getCategoryBadgeClass(lifeCats, normTag);
                const subChip = !hasPhoto ? getLifeCardSummaryChip(n) : '';
                const notePid = getLifeNoteProjectId(n);
                const noteProjName = notePid ? (projectById.get(notePid)?.name || '') : '';
                const dateShort = (n.date || '').slice(5);
                const cardTitleTooltip = `${n.date ? n.date + ' · ' : ''}${noteProjName ? '[' + noteProjName + '] ' : ''}${n.title}`;
                if (hasPhoto) {
                  return `
                    <div onclick="selectLifeNote('${escJs(n.id)}')"
                      title="${esc(cardTitleTooltip)}"
                      class="aspect-[3/4] rounded-lg overflow-hidden cursor-pointer relative group border transition-all bg-[#F2EFE8] ${isSelected ? 'border-[#1E2D5A] ring-2 ring-[#1E2D5A]/35' : 'border-[#E5E0D5] hover:border-[#1E2D5A]/45'}">
                      <div class="absolute top-1 left-1 right-1 z-10 flex items-center gap-1 min-w-0 pointer-events-none">
                        <span class="text-[8px] font-bold px-1 py-[1px] rounded truncate shadow-sm shrink-0 max-w-[56%] leading-tight ${catBadgeCls}">${esc(normTag)}</span>
                        ${dateShort ? `<span class="text-[8px] font-semibold px-1 py-[1px] rounded bg-black/55 text-white/95 shadow-sm shrink-0 leading-tight">${esc(dateShort)}</span>` : ''}
                      </div>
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
                    title="${esc(cardTitleTooltip)}"
                    class="aspect-[3/4] rounded-lg p-1.5 cursor-pointer transition-all border flex flex-col justify-between overflow-hidden ${isSelected ? 'bg-[#F4F7FC] border-[#1E2D5A] ring-2 ring-[#1E2D5A]/25' : 'bg-white border-[#E5E0D5] hover:border-[#1E2D5A]/40'}">
                    <div class="flex items-center gap-1 min-w-0 w-full">
                      <span class="text-[8px] font-bold px-1 py-[1px] rounded truncate shrink-0 max-w-[58%] leading-tight ${catBadgeCls}">${esc(normTag)}</span>
                      ${dateShort ? `<span class="text-[8px] font-medium text-[#8C867C] shrink-0 leading-tight">${esc(dateShort)}</span>` : ''}
                    </div>
                    <div class="mt-auto w-full space-y-0.5">
                      ${(!activeProject && noteProjName) ? `<div class="text-[8px] font-semibold text-[#1E2D5A]/75 truncate">${esc(noteProjName)}</div>` : (subChip ? `<div class="text-[8px] font-medium text-[#8C867C] truncate">${esc(subChip)}</div>` : '')}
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

  // =========================================================================
  // COL 4 (33%, Full Height): 1행 7색 템플릿 버튼 바 + 프로젝트 토글/날짜 + 6행 좌측 + 우측 대형 3:4 썸네일 + 하단 비율 분할
  // =========================================================================
  let col4Inner = '';
  if (!selectedNote) {
    col4Inner = `<div class="flex-1 bg-white border border-[#E5E0D5] rounded-xl p-6 flex items-center justify-center text-xs text-[#99948B]">가운데 아카이브에서 기록을 선택하거나 새 기록을 추가하면 전용 기록장이 열립니다.</div>`;
  } else {
    const noteTag = safeNormalizeLifeTag(selectedNote.tag);
    const schema = getLifeSchema(noteTag);
    const data = parseLifeNoteData(noteTag, selectedNote.body);
    const selectedDisplayImg = (selectedNote.resolvedPhotoUrl || selectedNote.photoUrl || '').trim();
    const noteProjId = getLifeNoteProjectId(selectedNote);

    col4Inner = `
      <div class="flex-1 min-h-[480px] lg:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-3 flex flex-col gap-2 overflow-hidden">
        <!-- Dedicated 1-Row Always-Clickable 7-Template Bar -->
        <div class="grid grid-cols-7 gap-1 shrink-0 pb-1.5 border-b border-[#EFECE4]">
          ${lifeCats.map(c => {
            const isCur = noteTag === c.name;
            return `
              <button type="button" onclick="changeSelectedLifeNoteCategory('${escJs(selectedNote.id)}', '${escJs(c.name)}')"
                title="[${esc(c.name)}] 기록장 양식으로 전환"
                class="py-1 px-0.5 rounded-md text-[10px] text-center whitespace-nowrap truncate cursor-pointer transition-all wcat-${c.color} ${isCur ? 'ring-2 ring-[#1E2D5A] font-extrabold shadow-xs' : 'font-semibold opacity-70 hover:opacity-100'}">
                ${esc(c.name)}
              </button>
            `;
          }).join('')}
        </div>

        <!-- TOP AREA: Left 6 Rows (flex-1) + Right Pure 3:4 Large Thumbnail (matches 6-row height) -->
        <div class="flex items-stretch gap-2.5 shrink-0">
          <!-- Left 6 Rows (~224px on xl, ~212px on lg) -->
          <div class="flex-1 min-w-0 h-[212px] xl:h-[224px] flex flex-col gap-1.5">
            <!-- Row 1: Project Selector (토글) + Date -->
            <div class="flex items-center gap-1.5 h-[28px] shrink-0">
              <select onchange="assignSelectedLifeNoteProject('${escJs(selectedNote.id)}', this.value)"
                title="이 기록이 속할 프로젝트 선택"
                class="flex-1 min-w-0 h-full text-[11px] font-bold bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 text-[#1E2D5A] focus:outline-none focus:border-[#1E2D5A] cursor-pointer">
                <option value="" ${!noteProjId ? 'selected' : ''}>미배정</option>
                ${lifeProjects.map(p => `<option value="${esc(p.id)}" ${noteProjId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
              </select>
              <input type="date" value="${selectedNote.date || TODAY_STR}"
                onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'date', this.value, true)"
                class="w-[110px] shrink-0 h-full text-[11px] bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-1.5 text-[#4E4A43] focus:outline-none focus:border-[#1E2D5A]" />
            </div>

            <!-- Row 2: Title -->
            <input id="ln-detail-title" type="text" value="${esc(selectedNote.title)}"
              oninput="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'title', this.value, false)"
              onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'title', this.value, true)"
              placeholder="기록 제목..."
              class="w-full h-[30px] text-sm font-bold text-[#1E2D5A] bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 focus:outline-none focus:border-[#1E2D5A] shrink-0" />

            <!-- Rows 3~5: Template-Specific 3-Row Block -->
            <div class="flex-1 min-h-0 flex flex-col gap-1.5">
              ${renderLifeTopRowsHtml(selectedNote.id, schema, data)}
            </div>

            <!-- Row 6: Direct Photo Upload + URL Input + Open/Clear -->
            <div class="flex items-center gap-1 h-[28px] shrink-0">
              <input id="ln-photo-file-input" type="file" accept="image/*" class="hidden"
                onchange="handleLifePhotoFileChange(event, '${escJs(selectedNote.id)}')" />
              <button type="button" onclick="triggerLifePhotoFilePicker()"
                title="PC/모바일 사진 직접 첨부 (구글 드라이브 자동 저장 · Ctrl+V 및 드래그 지원)"
                class="h-full px-2 rounded-lg border border-[#1E2D5A]/30 bg-[#EEF3FA] hover:bg-[#DCE6F5] text-[10.5px] font-bold text-[#1E2D5A] inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors">
                + 첨부
              </button>
              <input id="ln-detail-photo" type="text" value="${esc(selectedNote.photoUrl && selectedNote.photoUrl.startsWith('data:') ? '' : (selectedNote.photoUrl || ''))}"
                onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'photoUrl', this.value.trim(), true)"
                placeholder="${selectedNote.photoUrl && selectedNote.photoUrl.startsWith('data:') ? '로컬 첨부 사진 저장됨' : '또는 사진 URL 붙여넣기...'}"
                class="flex-1 min-w-0 h-full text-[11px] bg-[#FCFBF7] border border-[#EFECE4] rounded-lg px-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
              ${selectedNote.photoUrl && !selectedNote.photoUrl.startsWith('data:') ? `
                <a href="${esc(selectedNote.photoUrl)}" target="_blank" rel="noopener noreferrer" title="새 창에서 원본 사진 열기"
                  class="h-full px-1.5 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[10.5px] font-bold text-[#1E2D5A] inline-flex items-center justify-center shrink-0">↗</a>
              ` : ''}
            </div>
          </div>

          <!-- Right Pure 3:4 Thumbnail (Click / Drag-and-Drop / Ctrl+V Paste Upload) -->
          <div id="ln-photo-dropzone"
            ondragover="handleLifePhotoDragOver(event)"
            ondragleave="handleLifePhotoDragLeave(event)"
            ondrop="handleLifePhotoDrop(event, '${escJs(selectedNote.id)}')"
            class="h-[212px] xl:h-[224px] aspect-[3/4] shrink-0 rounded-xl overflow-hidden border border-[#E5E0D5] bg-[#FAF9F5] relative flex items-center justify-center group transition-all">
            ${selectedDisplayImg ? `
              ${selectedDisplayImg.startsWith('data:') ? `
                <div class="block w-full h-full">
                  <img src="${esc(selectedDisplayImg)}" alt="${esc(selectedNote.title)}"
                    class="w-full h-full object-cover" />
                </div>
              ` : `
                <a href="${esc(selectedNote.photoUrl || selectedDisplayImg)}" target="_blank" rel="noopener noreferrer" title="클릭하여 원본 사진 열기 (드래그해 사진 교체 가능)" class="block w-full h-full">
                  <img src="${esc(selectedDisplayImg)}" alt="${esc(selectedNote.title)}"
                    onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden'); this.nextElementSibling.classList.add('flex');"
                    class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200" />
                  <div class="hidden w-full h-full flex-col items-center justify-center p-2 text-center text-[#8C867C] gap-1">
                    <span class="text-lg">🖼️</span>
                    <span class="text-[9.5px] leading-tight">미리보기 불가<br/>클릭해 열기</span>
                  </div>
                </a>
              `}
              <div class="absolute bottom-1.5 right-1.5 z-10 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button type="button" onclick="event.stopPropagation(); triggerLifePhotoFilePicker()" title="다른 사진으로 변경"
                  class="px-1.5 py-0.5 rounded bg-black/70 hover:bg-black/85 text-white text-[9.5px] font-semibold cursor-pointer">변경</button>
                <button type="button" onclick="event.stopPropagation(); clearSelectedLifePhoto('${escJs(selectedNote.id)}')" title="첨부 사진 제거"
                  class="px-1.5 py-0.5 rounded bg-[#A8322B]/85 hover:bg-[#A8322B] text-white text-[9.5px] font-semibold cursor-pointer">✕</button>
              </div>
            ` : `
              <button type="button" onclick="triggerLifePhotoFilePicker()"
                class="w-full h-full flex flex-col items-center justify-center p-2 text-center text-[#A8A298] hover:text-[#1E2D5A] hover:bg-[#EEF3FA]/70 transition-colors cursor-pointer gap-1">
                <span class="text-xl opacity-70">📷</span>
                <span class="text-[10px] font-bold leading-tight">사진 첨부</span>
                <span class="text-[8.5px] opacity-80 leading-tight">클릭 · 드래그<br/>Ctrl+V 붙여넣기</span>
              </button>
            `}
            ${lifePhotoUploadingNoteId === selectedNote.id ? `
              <div class="absolute inset-0 z-20 bg-[#1E2D5A]/55 backdrop-blur-[1px] flex flex-col items-center justify-center gap-1.5 text-white">
                <svg class="w-5 h-5 spin-sync" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span class="text-[10px] font-bold">드라이브 업로드 중...</span>
              </div>
            ` : ''}
          </div>
        </div>

        <!-- BOTTOM AREA: Template-Specific Percentage-Split Multi-line Sections -->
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

  const col4Editor = `
    <section class="w-full lg:w-[33%] lg:h-full p-2.5 sm:p-3 flex flex-col lg:overflow-hidden min-w-0">
      ${col4Inner}
    </section>
  `;

  return `
    <div data-scroll-key="life-root" class="flex-1 flex flex-col lg:flex-row min-w-0 h-full overflow-y-auto lg:overflow-hidden paper-scroll">
      ${col1}${col2Projects}${col3Archive}${col4Editor}
    </div>
  `;
}

// =========================================================================
// LIFESTYLE PROJECT CRUD, SELECTION & DRAG REORDERING (WITH UNDO/REDO)
// =========================================================================
function toggleLifeProjectAddForm() {
  lifeProjectAddOpen = !lifeProjectAddOpen;
  renderAll();
  if (lifeProjectAddOpen) {
    requestAnimationFrame(() => document.getElementById('lp-quick-name')?.focus());
  }
}

function submitQuickLifeProject(e) {
  e.preventDefault();
  const inp = document.getElementById('lp-quick-name');
  const name = (inp?.value || '').trim();
  if (!name) return;

  state.lifeProjects = safeNormalizeLifeProjects(state.lifeProjects);
  if (state.lifeProjects.some(p => p.name === name)) {
    showToast('이미 같은 이름의 프로젝트가 있습니다', true);
    return;
  }

  const prevProjects = deepClone(state.lifeProjects);
  const prevSelId = state.selectedLifeProjectId;
  const newProj = { id: 'lp-' + Date.now(), name };
  state.lifeProjects.unshift(newProj);
  state.selectedLifeProjectId = newProj.id;
  lifeProjectAddOpen = false;
  const nextProjects = deepClone(state.lifeProjects);

  saveState(`프로젝트 [${name}] 추가됨`);
  syncAuxStateDebounced();
  renderAll();
  syncLifeProjectsToNotion();

  pushUndoEntry({
    label: `일상 프로젝트 [${name}] 추가`,
    undo: () => {
      state.lifeProjects = deepClone(prevProjects);
      state.selectedLifeProjectId = prevSelId;
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncLifeProjectsToNotion({ deletedName: name });
    },
    redo: () => {
      state.lifeProjects = deepClone(nextProjects);
      state.selectedLifeProjectId = newProj.id;
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncLifeProjectsToNotion();
    },
  });
}

function selectLifeProject(projectId) {
  state.selectedLifeProjectId = projectId || '';
  if (typeof scrollResetKeys !== 'undefined') scrollResetKeys.add('life-notes-grid');

  // Auto-select the first note matching the chosen project
  const isUnassigned = state.selectedLifeProjectId === '__UNASSIGNED__';
  const targetId = (!isUnassigned && state.selectedLifeProjectId) ? state.selectedLifeProjectId : '';
  const matched = (state.lifeNotes || []).filter(n => {
    const pid = getLifeNoteProjectId(n);
    if (isUnassigned) {
      if (pid) return false;
    } else if (targetId) {
      if (pid !== targetId) return false;
    }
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

function openLifeProjectEditModal(projectId) {
  const proj = safeNormalizeLifeProjects(state.lifeProjects).find(p => p.id === projectId);
  if (!proj) return;
  document.getElementById('modal-subtitle').textContent = '프로젝트 이름을 변경하거나 삭제할 수 있습니다. 삭제해도 내부 기록은 미배정으로 유지됩니다.';
  document.getElementById('modal-title').textContent = '일상 프로젝트 편집';

  document.getElementById('modal-body').innerHTML = `
    <form id="life-proj-edit-form" onsubmit="saveLifeProjectEditModal(event, '${escJs(proj.id)}')" class="space-y-3">
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1">프로젝트 이름</label>
        <input id="lp-edit-name" type="text" required value="${esc(proj.name)}"
          placeholder="프로젝트 이름 입력..."
          class="w-full text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#1E2D5A]" />
      </div>
    </form>
  `;

  document.getElementById('modal-footer').innerHTML = `
    <button type="button" onclick="deleteLifeProject('${escJs(proj.id)}'); closeModal();" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>
    <div class="flex items-center gap-1.5">
      <button type="button" onclick="closeModal()" class="px-3 py-1.5 rounded-lg text-xs text-[#6B6760] hover:bg-[#EAE6DC] cursor-pointer">취소</button>
      <button type="button" onclick="document.getElementById('life-proj-edit-form')?.requestSubmit()" class="px-3.5 py-1.5 rounded-lg bg-[#1E2D5A] text-white text-xs font-semibold cursor-pointer">저장</button>
    </div>
  `;
  showModal();
  setTimeout(() => {
    const el = document.getElementById('lp-edit-name');
    if (el) { el.focus(); el.select(); }
  }, 40);
}

function saveLifeProjectEditModal(e, projectId) {
  e.preventDefault();
  const nextName = (document.getElementById('lp-edit-name')?.value || '').trim();
  if (!nextName) return;

  const projects = safeNormalizeLifeProjects(state.lifeProjects);
  const target = projects.find(p => p.id === projectId);
  if (!target) return;
  if (target.name !== nextName && projects.some(p => p.id !== projectId && p.name === nextName)) {
    showToast('이미 같은 이름의 프로젝트가 있습니다', true);
    return;
  }

  const prevName = target.name;
  if (prevName === nextName) {
    closeModal();
    return;
  }
  const prevProjects = deepClone(projects);
  target.name = nextName;
  state.lifeProjects = projects;
  state.lifeNotes.forEach(n => {
    if (n.project === prevName) n.project = nextName;
  });
  const nextProjects = deepClone(projects);

  closeModal();
  saveState('프로젝트 이름이 수정되었습니다');
  syncAuxStateDebounced();
  renderAll();
  syncLifeProjectsToNotion({ renamed: { from: prevName, to: nextName } });

  pushUndoEntry({
    label: `일상 프로젝트 [${nextName}] 수정`,
    undo: () => {
      state.lifeProjects = deepClone(prevProjects);
      state.lifeNotes.forEach(n => {
        if (n.project === nextName) n.project = prevName;
      });
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncLifeProjectsToNotion({ renamed: { from: nextName, to: prevName } });
    },
    redo: () => {
      state.lifeProjects = deepClone(nextProjects);
      state.lifeNotes.forEach(n => {
        if (n.project === prevName) n.project = nextName;
      });
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncLifeProjectsToNotion({ renamed: { from: prevName, to: nextName } });
    },
  });
}

function deleteLifeProject(projectId) {
  const projects = safeNormalizeLifeProjects(state.lifeProjects);
  const target = projects.find(p => p.id === projectId);
  if (!target) return;

  const prevProjects = deepClone(projects);
  const prevMap = deepClone(safeNormalizeLifeNoteProjectMap(state.lifeNoteProjectMap));
  const prevSelId = state.selectedLifeProjectId;
  const affectedNoteIds = state.lifeNotes
    .filter(n => n.project === target.name || getLifeNoteProjectId(n) === projectId)
    .map(n => n.id);

  state.lifeProjects = projects.filter(p => p.id !== projectId);
  const nextMap = deepClone(prevMap);
  Object.keys(nextMap).forEach(k => {
    if (nextMap[k] === projectId) delete nextMap[k];
  });
  state.lifeNoteProjectMap = nextMap;
  state.lifeNotes.forEach(n => {
    if (affectedNoteIds.includes(n.id)) n.project = '';
  });
  if (state.selectedLifeProjectId === projectId) state.selectedLifeProjectId = '';

  const nextProjects = deepClone(state.lifeProjects);
  saveState();
  syncAuxStateDebounced();
  renderAll();
  syncLifeProjectsToNotion({ deletedName: target.name });

  const entryId = pushUndoEntry({
    label: `일상 프로젝트 [${target.name}] 삭제`,
    undo: async () => {
      state.lifeProjects = deepClone(prevProjects);
      state.lifeNoteProjectMap = deepClone(prevMap);
      state.selectedLifeProjectId = prevSelId;
      const affSet = new Set(affectedNoteIds);
      state.lifeNotes.forEach(n => {
        if (affSet.has(n.id)) n.project = target.name;
      });
      saveState();
      syncAuxStateDebounced();
      renderAll();
      await syncLifeProjectsToNotion();
      if (isLiveMode()) {
        for (const n of state.lifeNotes) {
          if (affSet.has(n.id)) await pushLifeNoteUpdate(n, false);
        }
      }
    },
    redo: () => {
      state.lifeProjects = deepClone(nextProjects);
      state.lifeNoteProjectMap = deepClone(nextMap);
      const affSet = new Set(affectedNoteIds);
      state.lifeNotes.forEach(n => {
        if (affSet.has(n.id)) n.project = '';
      });
      if (state.selectedLifeProjectId === projectId) state.selectedLifeProjectId = '';
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncLifeProjectsToNotion({ deletedName: target.name });
    },
  });

  showToast(`프로젝트 [${target.name}] 삭제됨 (기록은 미배정으로 이동)`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });
}

function handleLifeProjectDragStart(e, projectId) {
  draggedLifeProjectId = projectId;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', projectId);
  e.currentTarget.classList.add('opacity-50');
}

function handleLifeProjectDragOver(e, targetProjectId) {
  if (!draggedLifeProjectId || draggedLifeProjectId === targetProjectId) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';

  const rect = e.currentTarget.getBoundingClientRect();
  const isAfter = (e.clientY - rect.top) > (rect.height / 2);
  lifeProjectDropPos = isAfter ? 'after' : 'before';

  e.currentTarget.classList.remove('border-t-2', 'border-t-[#1E2D5A]', 'border-b-2', 'border-b-[#1E2D5A]');
  if (isAfter) {
    e.currentTarget.classList.add('border-b-2', 'border-b-[#1E2D5A]');
  } else {
    e.currentTarget.classList.add('border-t-2', 'border-t-[#1E2D5A]');
  }
}

function handleLifeProjectDragLeave(e) {
  e.currentTarget.classList.remove('border-t-2', 'border-t-[#1E2D5A]', 'border-b-2', 'border-b-[#1E2D5A]');
}

function handleLifeProjectDrop(e, targetProjectId) {
  e.preventDefault();
  e.currentTarget.classList.remove('border-t-2', 'border-t-[#1E2D5A]', 'border-b-2', 'border-b-[#1E2D5A]');
  const srcId = draggedLifeProjectId || e.dataTransfer.getData('text/plain');
  draggedLifeProjectId = null;
  if (!srcId || srcId === targetProjectId) return;

  const list = safeNormalizeLifeProjects(state.lifeProjects);
  const fromIdx = list.findIndex(p => p.id === srcId);
  let toIdx = list.findIndex(p => p.id === targetProjectId);
  if (fromIdx === -1 || toIdx === -1) return;

  const prevOrderIds = list.map(p => p.id);
  const [moved] = list.splice(fromIdx, 1);
  toIdx = list.findIndex(p => p.id === targetProjectId);
  const insertIdx = lifeProjectDropPos === 'after' ? toIdx + 1 : toIdx;
  list.splice(insertIdx, 0, moved);

  state.lifeProjects = list;
  const nextOrderIds = list.map(p => p.id);
  saveState('프로젝트 순서가 변경되었습니다');
  syncAuxStateDebounced();
  renderAll();

  const applyOrder = (ids) => {
    const byId = new Map(safeNormalizeLifeProjects(state.lifeProjects).map(p => [p.id, p]));
    const reordered = [];
    ids.forEach(id => { if (byId.has(id)) { reordered.push(byId.get(id)); byId.delete(id); } });
    byId.forEach(p => reordered.push(p));
    state.lifeProjects = reordered;
    saveState();
    syncAuxStateDebounced();
    renderAll();
  };

  pushUndoEntry({
    label: `일상 프로젝트 [${moved.name}] 순서 변경`,
    undo: () => applyOrder(prevOrderIds),
    redo: () => applyOrder(nextOrderIds),
  });
}

function handleLifeProjectDragEnd() {
  draggedLifeProjectId = null;
  document.querySelectorAll('.lp-drag-item').forEach(el => {
    el.classList.remove('opacity-50', 'border-t-2', 'border-t-[#1E2D5A]', 'border-b-2', 'border-b-[#1E2D5A]');
  });
}

function assignSelectedLifeNoteProject(noteId, nextProjectId) {
  const note = state.lifeNotes.find(x => x.id === noteId);
  if (!note) return;
  const prevPid = getLifeNoteProjectId(note);
  const cleanNext = String(nextProjectId || '').trim();
  if (prevPid === cleanNext) return;

  const projName = cleanNext
    ? (safeNormalizeLifeProjects(state.lifeProjects).find(p => p.id === cleanNext)?.name || '프로젝트')
    : '미배정';

  setLifeNoteProjectMapping(note, cleanNext);
  saveState(`[${projName}]로 이동되었습니다`);
  syncAuxStateDebounced();
  renderAll();
  scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 250);

  pushUndoEntry({
    label: `기록 [${note.title}] 프로젝트 [${projName}] 변경`,
    undo: () => {
      setLifeNoteProjectMapping(note, prevPid);
      saveState();
      syncAuxStateDebounced();
      renderAll();
      scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 250);
    },
    redo: () => {
      setLifeNoteProjectMapping(note, cleanNext);
      saveState();
      syncAuxStateDebounced();
      renderAll();
      scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 250);
    },
  });
}

// =========================================================================
// TEMPLATE SWITCHING & FIELD HANDLERS
// =========================================================================
function cycleQuickLifeTag() {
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
  if (prevTag === normNext) return;

  const prevSchema = getLifeSchema(prevTag);
  const nextSchema = getLifeSchema(normNext);
  const data = parseLifeNoteData(prevTag, note.body);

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
  pushLifeNoteBodyUndo(note, `기록 [${note.title}] 양식 [${normNext}] 변경`, prevTag, prevBody);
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
  const weeklyProjName = `${TODAY_YEAR} 주간결산`;

  const prevTrackers = deepClone(state.lifeTrackers);
  const prevDailyLogs = deepClone(safeNormalizeDailyLogs(state.dailyLogs));
  const prevProjects = deepClone(safeNormalizeLifeProjects(state.lifeProjects));
  const prevProjMap = deepClone(safeNormalizeLifeNoteProjectMap(state.lifeNoteProjectMap));
  const prevSelectedNoteId = state.selectedLifeNoteId;
  const prevSelectedProjId = state.selectedLifeProjectId;

  if (!state.lifeCategories.some(c => c.name === '주간결산')) {
    state.lifeCategories.push({ id: 'lc-7', name: '주간결산', color: 'pink' });
  }

  // Ensure `${TODAY_YEAR} 주간결산` project exists
  state.lifeProjects = safeNormalizeLifeProjects(state.lifeProjects);
  let weeklyProj = state.lifeProjects.find(p => p.name === weeklyProjName);
  if (!weeklyProj) {
    weeklyProj = { id: `lp-weekly-${TODAY_YEAR}`, name: weeklyProjName };
    state.lifeProjects.unshift(weeklyProj);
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
    project: weeklyProjName,
    title,
    photoUrl: '',
    resolvedPhotoUrl: '',
    body,
  };

  const applySettlementLocal = () => {
    state.lifeProjects = safeNormalizeLifeProjects(state.lifeProjects);
    if (!state.lifeProjects.some(p => p.id === weeklyProj.id)) {
      state.lifeProjects.unshift(deepClone(weeklyProj));
    }
    if (!state.lifeNotes.some(n => n.id === newNote.id)) {
      state.lifeNotes.unshift(newNote);
    }
    setLifeNoteProjectMapping(newNote, weeklyProj.id);
    state.selectedLifeProjectId = weeklyProj.id;
    state.selectedLifeNoteId = newNote.id;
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
      state.lifeProjects = deepClone(prevProjects);
      state.lifeNoteProjectMap = deepClone(prevProjMap);
      state.selectedLifeNoteId = prevSelectedNoteId;
      state.selectedLifeProjectId = prevSelectedProjId;
      saveState();
      renderAll();

      if (isLiveMode()) {
        const tasks = [
          callGasApi('saveAuxState', {
            lifeTrackers: state.lifeTrackers,
            dailyLogs: state.dailyLogs,
            lifeProjects: state.lifeProjects,
            lifeNoteProjectMap: state.lifeNoteProjectMap,
          })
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
          callGasApi('saveAuxState', {
            lifeTrackers: state.lifeTrackers,
            dailyLogs: state.dailyLogs,
            lifeProjects: state.lifeProjects,
            lifeNoteProjectMap: state.lifeNoteProjectMap,
          }),
        ]);
        if (res?.note) {
          const oldId = newNote.id;
          Object.assign(newNote, res.note);
          if (state.selectedLifeNoteId === oldId) state.selectedLifeNoteId = newNote.id;
          migrateLifeNoteProjectId(oldId, newNote);
          saveState();
          syncAuxStateDebounced();
          renderAll();
        }
      }
    },
  });

  showToast(`[${weeklyProjName}]에 ${title} 저장 완료`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });

  if (isLiveMode()) {
    try {
      const [res] = await Promise.all([
        callGasApi('createLifeNote', newNote),
        callGasApi('saveAuxState', {
          lifeTrackers: state.lifeTrackers,
          dailyLogs: state.dailyLogs,
          lifeProjects: state.lifeProjects,
          lifeNoteProjectMap: state.lifeNoteProjectMap,
        }),
      ]);
      if (res?.note) {
        const oldId = newNote.id;
        Object.assign(newNote, res.note);
        if (state.selectedLifeNoteId === oldId) state.selectedLifeNoteId = newNote.id;
        if (migrateLifeNoteProjectId(oldId, newNote)) {
          syncAuxStateDebounced();
        }
        saveState();
        renderAll();
      }
    } catch (err) {
      showToast('주간 결산 노션 저장 실패: ' + err.message, true);
    }
  }
}

function selectLifeNote(id) {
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

  const cats = state.lifeCategories || [];
  const tag = (lifeQuickAddTagOverride && cats.some(c => c.name === lifeQuickAddTagOverride))
    ? lifeQuickAddTagOverride
    : (cats.some(c => c.name === '일상') ? '일상' : (cats[0]?.name || '일상'));

  const selProjId = typeof state.selectedLifeProjectId === 'string' ? state.selectedLifeProjectId : '';
  const assignProjObj = (selProjId && selProjId !== '__UNASSIGNED__')
    ? (safeNormalizeLifeProjects(state.lifeProjects).find(p => p.id === selProjId) || null)
    : null;
  const assignProjId = assignProjObj ? assignProjObj.id : '';

  const newNote = {
    id: 'temp-ln-' + Date.now(),
    date: TODAY_STR,
    tag,
    project: assignProjObj ? assignProjObj.name : '',
    title,
    photoUrl: '',
    resolvedPhotoUrl: '',
    body: ''
  };
  state.lifeNotes.unshift(newNote);
  if (assignProjId) {
    setLifeNoteProjectMapping(newNote, assignProjId);
  }
  state.selectedLifeNoteId = newNote.id;
  saveState(`[${tag}] 새 기록이 추가됨`);
  if (assignProjId) syncAuxStateDebounced();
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
          (newNote.tag || '') !== (res.note.tag || '') ||
          (newNote.project || '') !== (res.note.project || '');

        newNote.id = res.note.id || newNote.id;
        if (res.note.notionPageId) newNote.notionPageId = res.note.notionPageId;
        if (res.note.resolvedPhotoUrl && !newNote.resolvedPhotoUrl) {
          newNote.resolvedPhotoUrl = res.note.resolvedPhotoUrl;
        }
        if (state.selectedLifeNoteId === oldId) state.selectedLifeNoteId = newNote.id;
        if (migrateLifeNoteProjectId(oldId, newNote)) {
          syncAuxStateDebounced();
        }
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

  (schema.sections || []).forEach(sec => {
    const el = document.getElementById(`ln-sec-${sec.key}`);
    if (el) data[sec.key] = el.value;
  });

  const tEl = document.getElementById('ln-detail-title');
  const pEl = document.getElementById('ln-detail-photo');
  if (tEl && tEl.value.trim()) note.title = tEl.value.trim();
  if (pEl) {
    const newUrl = pEl.value.trim();
    const isLocalDataImg = Boolean(note.photoUrl && note.photoUrl.startsWith('data:'));
    if (!(isLocalDataImg && newUrl === '')) {
      if (note.photoUrl !== newUrl) note.resolvedPhotoUrl = newUrl;
      note.photoUrl = newUrl;
    }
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
  const savedProjId = getLifeNoteProjectId(savedTarget);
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
    setLifeNoteProjectMapping(currentRef, '');
    if (state.selectedLifeNoteId === currentRef.id) {
      state.selectedLifeNoteId = state.lifeNotes[0]?.id || null;
    }
    saveState();
    if (savedProjId) syncAuxStateDebounced();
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
      if (savedProjId) setLifeNoteProjectMapping(restored, savedProjId);
      state.selectedLifeNoteId = restored.id;
      currentRef = restored;
      saveState();
      if (savedProjId) syncAuxStateDebounced();
      renderAll();

      if (isLiveMode() && !canceled && pendingRec && pendingRec.committed) {
        const res = await callGasApi('createLifeNote', restored);
        if (res?.note) {
          const oldId = restored.id;
          Object.assign(restored, res.note);
          if (state.selectedLifeNoteId === oldId) state.selectedLifeNoteId = restored.id;
          if (migrateLifeNoteProjectId(oldId, restored)) {
            syncAuxStateDebounced();
          }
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


// =========================================================================
// DIRECT PHOTO ATTACHMENT (CLICK / DRAG-DROP / CTRL+V -> GOOGLE DRIVE UPLOAD)
// =========================================================================
function triggerLifePhotoFilePicker() {
  const inp = document.getElementById('ln-photo-file-input');
  if (inp) {
    inp.value = '';
    inp.click();
  }
}

function handleLifePhotoFileChange(e, noteId) {
  const file = e.target?.files?.[0];
  if (!file) return;
  attachLifePhotoFile(noteId, file);
}

function handleLifePhotoDragOver(e) {
  if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  e.currentTarget.classList.add('ring-2', 'ring-[#1E2D5A]', 'bg-[#EEF3FA]', 'border-dashed');
}

function handleLifePhotoDragLeave(e) {
  e.currentTarget.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#EEF3FA]', 'border-dashed');
}

function handleLifePhotoDrop(e, noteId) {
  e.preventDefault();
  e.currentTarget.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#EEF3FA]', 'border-dashed');
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  if (!String(file.type || '').startsWith('image/')) {
    showToast('이미지 파일(JPG, PNG, WEBP 등)만 첨부할 수 있습니다', true);
    return;
  }
  attachLifePhotoFile(noteId, file);
}

function compressLifePhotoFile(file, maxDim = 1280, quality = 0.82) {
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

async function attachLifePhotoFile(noteId, file) {
  const note = state.lifeNotes.find(x => x.id === noteId);
  if (!note) return;
  if (lifePhotoUploadingNoteId) {
    showToast('이전 사진을 업로드하는 중입니다. 잠시만 기다려 주세요.');
    return;
  }

  const prevUrl = note.photoUrl || '';
  const prevResolved = note.resolvedPhotoUrl || '';

  try {
    lifePhotoUploadingNoteId = noteId;
    renderAll();

    const isLive = isLiveMode();
    const compressed = await compressLifePhotoFile(file, isLive ? 1280 : 840, isLive ? 0.82 : 0.72);

    // Instant local preview
    note.resolvedPhotoUrl = compressed.dataUrl;
    renderAll();

    if (!isLive) {
      note.photoUrl = compressed.dataUrl;
      note.resolvedPhotoUrl = compressed.dataUrl;
      lifePhotoUploadingNoteId = null;
      saveState('사진이 첨부되었습니다 (데모 모드 로컬 저장)');
      renderAll();

      pushUndoEntry({
        label: `기록 [${note.title}] 사진 첨부`,
        undo: () => {
          note.photoUrl = prevUrl;
          note.resolvedPhotoUrl = prevResolved;
          saveState();
          renderAll();
        },
        redo: () => {
          note.photoUrl = compressed.dataUrl;
          note.resolvedPhotoUrl = compressed.dataUrl;
          saveState();
          renderAll();
        },
      });
      return;
    }

    // Live mode: upload to Google Drive via Code.gs
    const res = await callGasApi('uploadLifePhoto', {
      fileName: compressed.fileName,
      mimeType: compressed.mimeType,
      base64: compressed.base64,
      noteTitle: note.title || '일상기록',
      noteDate: note.date || TODAY_STR,
    });

    const uploadedUrl = String(res?.photoUrl || res?.url || '').trim();
    if (!uploadedUrl) {
      throw new Error('드라이브에서 사진 URL을 받지 못했습니다.');
    }

    note.photoUrl = uploadedUrl;
    note.resolvedPhotoUrl = uploadedUrl;
    lifePhotoUploadingNoteId = null;
    saveState('사진이 구글 드라이브에 업로드되어 첨부되었습니다');
    renderAll();

    // Sync updated photoUrl to Notion
    await pushLifeNoteUpdate(note, false);

    pushUndoEntry({
      label: `기록 [${note.title}] 사진 첨부`,
      undo: () => {
        note.photoUrl = prevUrl;
        note.resolvedPhotoUrl = prevResolved;
        saveState();
        renderAll();
        scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 300);
      },
      redo: () => {
        note.photoUrl = uploadedUrl;
        note.resolvedPhotoUrl = uploadedUrl;
        saveState();
        renderAll();
        scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 300);
      },
    });
  } catch (err) {
    console.error('사진 첨부 실패:', err);
    note.photoUrl = prevUrl;
    note.resolvedPhotoUrl = prevResolved;
    lifePhotoUploadingNoteId = null;
    renderAll();
    const msg = String(err?.message || err);
    if (/unknown action|지원하지 않는|정의되지/i.test(msg)) {
      showToast('Code.gs에 사진 업로드(uploadLifePhoto) 코드를 추가 후 새 버전 배포가 필요합니다', true);
    } else {
      showToast('사진 첨부 실패: ' + msg, true);
    }
  }
}

function clearSelectedLifePhoto(noteId) {
  const note = state.lifeNotes.find(x => x.id === noteId);
  if (!note) return;
  const prevUrl = note.photoUrl || '';
  const prevResolved = note.resolvedPhotoUrl || '';
  if (!prevUrl && !prevResolved) return;

  note.photoUrl = '';
  note.resolvedPhotoUrl = '';
  saveState();
  renderAll();
  scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 300);

  const entryId = pushUndoEntry({
    label: `기록 [${note.title}] 사진 제거`,
    undo: () => {
      note.photoUrl = prevUrl;
      note.resolvedPhotoUrl = prevResolved;
      saveState();
      renderAll();
      scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 300);
    },
    redo: () => {
      note.photoUrl = '';
      note.resolvedPhotoUrl = '';
      saveState();
      renderAll();
      scheduleDebouncedSync(`life::${note.id}`, () => pushLifeNoteUpdate(note, false), 300);
    },
  });

  showToast('첨부 사진이 제거되었습니다', {
    duration: 4500,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });
}

// Ctrl+V clipboard image paste support on Lifestyle tab
document.addEventListener('paste', (e) => {
  if (typeof state === 'undefined' || state.activeTab !== 'lifestyle') return;
  if (!state.selectedLifeNoteId) return;
  const items = Array.from(e.clipboardData?.items || []);
  const imgItem = items.find(it => String(it.type || '').startsWith('image/'));
  if (!imgItem) return;
  const file = imgItem.getAsFile();
  if (!file) return;
  e.preventDefault();
  attachLifePhotoFile(state.selectedLifeNoteId, file);
});
