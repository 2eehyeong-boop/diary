// =========================================================================
// TAB 3: 연구 — 민트 테마 3단 2열 연구 노트 (13% 영역 : 23% 1열 리스트 : 64% 2열 전용 연구 노트)
// =========================================================================
const RESEARCH_TEMPLATE_LIST = [
  { id: '수업설계', label: '수업설계', dotColor: '#2A8C7D', notionColor: 'green', titleLabel: '단원명(소단원)', titlePlaceholder: '단원명(소단원) 입력...' },
  { id: '도서', label: '도서', dotColor: '#D97736', notionColor: 'orange', titleLabel: '도서명', titlePlaceholder: '도서명 입력...' },
];

const RESEARCH_SCHEMAS = {
  '수업설계': {
    titleLabel: '단원명(소단원)',
    titlePlaceholder: '단원명(소단원)을 입력하세요...',
    leftFields: [
      { type: 'input', key: '대단원', label: '대단원', placeholder: '예: V. 현대 세계의 전개와 과제' },
      { type: 'textarea', key: '성취기준', label: '성취기준', pct: 20, minH: 56, placeholder: '예: [12세사05-02] 교육과정 성취기준을 입력하세요...' },
      { type: 'textarea', key: '성취기준 해설 및 고려사항', label: '성취기준 해설 및 고려사항', pct: 50, minH: 96, placeholder: '성취기준 해설, 교수·학습 및 평가 시 유의사항, 학생 오개념 등을 정리하세요...' },
      { type: 'textarea', key: '학습목표', label: '학습목표', pct: 30, minH: 64, placeholder: '차시별 또는 소단원 핵심 학습목표를 정리하세요...' },
      { type: 'hashtags', key: '키워드', label: '키워드', placeholder: '#키워드 입력 후 Enter' },
    ],
    rightFields: [
      { type: 'textarea', key: '교과서 활동', label: '교과서 활동', pct: 38, minH: 84, placeholder: '출판사별 교과서 서술 비교, 탐구 활동, 사료 분석 포인트를 정리하세요...' },
      { type: 'textarea', key: '관련자료', label: '관련자료', pct: 32, minH: 76, placeholder: '보충 사료, 영상 클립, 논문, 통계 자료, 연계 도서 등을 기록하세요...' },
      { type: 'textarea', key: '발문', label: '발문', pct: 30, minH: 76, placeholder: '수업 도입·전개·정리 핵심 질문과 학생 사고를 여는 탐구 발문을 정리하세요...' },
    ],
    primarySection: '교과서 활동',
  },
  '도서': {
    titleLabel: '도서명',
    titlePlaceholder: '도서명을 입력하세요...',
    leftFields: [
      { type: 'input_rating', key: '저자/출판사', label: '저자 / 출판사', placeholder: '저자 / 출판사', ratingKey: '별점' },
      { type: 'textarea_fixed', key: '핵심 요약', label: '핵심 요약', rows: 3, placeholder: '책의 핵심 논지와 주제를 2~3줄로 간결하게 요약하세요...' },
      { type: 'textarea', key: '목차', label: '목차', pct: 100, minH: 120, placeholder: '주요 목차와 장별 핵심 내용을 정리하세요...' },
    ],
    rightFields: [
      { type: 'textarea', key: '독서감상', label: '독서감상', pct: 55, minH: 120, placeholder: '인상 깊은 문장 발췌와 독서 감상을 자유롭게 기록하세요...' },
      { type: 'textarea', key: '교과연계', label: '교과연계', pct: 45, minH: 100, placeholder: '적용 가능한 과목·단원·성취기준, 수업 발문 및 수행평가 활용 아이디어를 정리하세요...' },
    ],
    primarySection: '독서감상',
  },
};

const RESEARCH_KNOWN_KEYS = new Set([
  '대단원', '성취기준', '성취기준 해설 및 고려사항', '학습목표', '키워드',
  '교과서 활동', '관련자료', '발문',
  '저자/출판사', '별점', '핵심 요약', '목차', '독서감상', '교과연계',
]);

const RESEARCH_SINGLE_LINE_KEYS = new Set(['대단원', '키워드', '저자/출판사', '별점']);
const RESEARCH_RATING_KEYS = new Set(['별점']);

// Transient UI state
let researchAreaAddOpen = false;
let researchAreaAddTemplate = '수업설계';
let researchQuickAddTemplate = '수업설계';
let draggedResearchAreaId = null;
let researchAreaDropPos = 'before';

function safeNormalizeResearchTemplate(tpl) {
  if (typeof normalizeResearchTemplateName === 'function') return normalizeResearchTemplateName(tpl);
  const raw = String(tpl || '').trim();
  return (raw === '도서' || raw === '독서') ? '도서' : '수업설계';
}

function safeNormalizeResearchAreas(list) {
  if (typeof normalizeResearchAreas === 'function') return normalizeResearchAreas(list);
  return Array.isArray(list) ? list.filter(a => a && String(a.name || '').trim()) : [];
}

function getResearchSchema(tpl) {
  const norm = safeNormalizeResearchTemplate(tpl);
  return RESEARCH_SCHEMAS[norm] || RESEARCH_SCHEMAS['수업설계'];
}

function getResearchTemplateMeta(tpl) {
  const norm = safeNormalizeResearchTemplate(tpl);
  return RESEARCH_TEMPLATE_LIST.find(t => t.id === norm) || RESEARCH_TEMPLATE_LIST[0];
}

function getResearchSchemaOrderedKeys(tpl) {
  const schema = getResearchSchema(tpl);
  const keys = [];
  const collect = (arr) => {
    (arr || []).forEach(f => {
      if (f.type === 'input_rating') keys.push(f.key, f.ratingKey);
      else keys.push(f.key);
    });
  };
  collect(schema.leftFields);
  collect(schema.rightFields);
  return keys;
}

function parseResearchRatingNumber(rawVal) {
  const s = String(rawVal || '').trim();
  if (!s) return 0;
  const m = s.match(/([1-5])/);
  if (m) return parseInt(m[1], 10);
  return Math.min(5, Math.max(0, (s.match(/★/g) || []).length));
}

function formatResearchRatingText(score) {
  const n = Math.min(5, Math.max(0, parseInt(score, 10) || 0));
  if (!n) return '';
  return `${'★'.repeat(n)}${'☆'.repeat(5 - n)} (${n}점)`;
}

function parseResearchHashtagList(raw) {
  const s = String(raw || '').trim();
  if (!s) return [];
  return s
    .split(/\s+/)
    .map(tok => tok.replace(/^#+/, '').trim())
    .filter(Boolean);
}

function formatResearchHashtagList(tags) {
  return (tags || [])
    .map(t => String(t || '').replace(/^#+/, '').trim())
    .filter(Boolean)
    .map(t => `#${t}`)
    .join(' ');
}

function parseResearchNoteData(tpl, rawBody) {
  const schema = getResearchSchema(tpl);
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
    if (RESEARCH_RATING_KEYS.has(currentKey)) {
      const score = parseResearchRatingNumber(joined);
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
      if (RESEARCH_KNOWN_KEYS.has(rawKey)) {
        flush();
        foundAnyHeader = true;
        currentKey = rawKey;
        const inlineRest = m[2] !== undefined ? m[2] : '';
        if (inlineRest !== '') buffer.push(inlineRest);
        continue;
      }
    }
    if (currentKey) buffer.push(line);
    else preamble.push(line);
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

function serializeResearchNoteData(tpl, data) {
  const orderedKeys = getResearchSchemaOrderedKeys(tpl);
  const blocks = [];
  const used = new Set();

  const pushEntry = (key, rawVal) => {
    const valStr = String(rawVal ?? '');
    if (valStr.trim() === '') return;

    if (RESEARCH_RATING_KEYS.has(key)) {
      const formatted = formatResearchRatingText(valStr);
      if (formatted) blocks.push({ inline: true, text: `[${key}] ${formatted}` });
    } else if (RESEARCH_SINGLE_LINE_KEYS.has(key) && !valStr.includes('\n')) {
      blocks.push({ inline: true, text: `[${key}] ${valStr.trim()}` });
    } else {
      blocks.push({ inline: false, text: `[${key}]\n${valStr}` });
    }
  };

  orderedKeys.forEach(k => {
    used.add(k);
    pushEntry(k, data[k]);
  });

  // Preserve fields from another template if user ever switched areas
  Object.entries(data || {}).forEach(([k, v]) => {
    if (!used.has(k) && RESEARCH_KNOWN_KEYS.has(k)) {
      pushEntry(k, v);
    }
  });

  if (blocks.length === 0) return '';

  let out = '';
  for (let i = 0; i < blocks.length; i++) {
    const cur = blocks[i];
    const prev = i > 0 ? blocks[i - 1] : null;
    if (i === 0) out += cur.text;
    else if (prev.inline && cur.inline) out += '\n' + cur.text;
    else out += '\n\n' + cur.text;
  }
  return out;
}

function getResearchNoteAreaObj(note, areaByName) {
  if (!note || !note.area) return null;
  return areaByName.get(String(note.area).trim()) || null;
}

function getResearchNoteEffectiveTemplate(note, areaByName) {
  const areaObj = getResearchNoteAreaObj(note, areaByName);
  if (areaObj) return safeNormalizeResearchTemplate(areaObj.template);
  return safeNormalizeResearchTemplate(note?.template);
}

function getResearchListSubline(note, tpl) {
  const data = parseResearchNoteData(tpl, note.body);
  if (tpl === '도서') {
    const author = String(data['저자/출판사'] || '').trim();
    const ratingNum = parseInt(data['별점'], 10) || 0;
    const stars = ratingNum > 0 ? '★'.repeat(ratingNum) : '';
    const parts = [];
    if (author) parts.push(author);
    if (stars) parts.push(stars);
    if (parts.length === 0 && data['핵심 요약']) {
      return String(data['핵심 요약']).split(/\r?\n/)[0].trim();
    }
    return parts.join(' · ');
  }
  const unit = String(data['대단원'] || '').trim();
  const kws = String(data['키워드'] || '').trim();
  const parts = [];
  if (unit) parts.push(unit);
  if (kws) parts.push(kws);
  if (parts.length === 0 && data['성취기준']) {
    return String(data['성취기준']).split(/\r?\n/)[0].trim();
  }
  return parts.join(' · ');
}

function renderResearchRatingStarsHtml(noteId, ratingKey, score) {
  const cur = parseInt(score, 10) || 0;
  return `
    <div class="flex items-center gap-0.5 bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-1.5 h-[30px] shrink-0">
      ${[1, 2, 3, 4, 5].map(num => `
        <button type="button"
          onclick="setResearchFieldRating('${escJs(noteId)}', '${escJs(ratingKey)}', ${num})"
          title="${esc(ratingKey)} ${num}점 (다시 누르면 해제)"
          class="text-[13px] leading-none px-[1px] cursor-pointer transition-transform hover:scale-110 ${num <= cur ? 'text-[#D4A738]' : 'text-[#D8D3C8] hover:text-[#D4A738]/70'}">
          ★
        </button>
      `).join('')}
    </div>
  `;
}

function renderResearchFieldHtml(noteId, field, data) {
  if (field.type === 'input') {
    return `
      <div class="shrink-0 space-y-1">
        <label class="block text-[11px] font-bold text-[#46635E]">${esc(field.label)}</label>
        <input id="rn-field-${esc(field.key)}" type="text" value="${esc(data[field.key] || '')}"
          oninput="updateResearchField('${escJs(noteId)}', '${escJs(field.key)}', this.value)"
          placeholder="${esc(field.placeholder || '')}"
          class="w-full h-[30px] text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 text-[#2C2B28] focus:outline-none focus:border-[#2A8C7D]" />
      </div>
    `;
  }

  if (field.type === 'input_rating') {
    return `
      <div class="shrink-0 space-y-1">
        <label class="block text-[11px] font-bold text-[#6B6760]">${esc(field.label)}</label>
        <div class="flex items-center gap-1.5 h-[30px]">
          <input id="rn-field-${esc(field.key)}" type="text" value="${esc(data[field.key] || '')}"
            oninput="updateResearchField('${escJs(noteId)}', '${escJs(field.key)}', this.value)"
            placeholder="${esc(field.placeholder || '')}"
            class="flex-1 min-w-0 h-full text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 text-[#2C2B28] focus:outline-none focus:border-[#2A8C7D]" />
          ${renderResearchRatingStarsHtml(noteId, field.ratingKey, data[field.ratingKey])}
        </div>
      </div>
    `;
  }

  if (field.type === 'textarea_fixed') {
    return `
      <div class="shrink-0 space-y-1">
        <label class="block text-[11px] font-bold text-[#6B6760]">${esc(field.label)}</label>
        <textarea id="rn-field-${esc(field.key)}" rows="${field.rows || 3}"
          oninput="updateResearchField('${escJs(noteId)}', '${escJs(field.key)}', this.value)"
          placeholder="${esc(field.placeholder || '')}"
          class="w-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2 text-[#2C2B28] focus:outline-none focus:border-[#2A8C7D] paper-scroll">${esc(data[field.key] || '')}</textarea>
      </div>
    `;
  }

  if (field.type === 'hashtags') {
    const tags = parseResearchHashtagList(data[field.key]);
    return `
      <div class="shrink-0 space-y-1">
        <label class="block text-[11px] font-bold text-[#46635E]">${esc(field.label)}</label>
        <div onclick="document.getElementById('rn-hash-input')?.focus()"
          class="min-h-[34px] max-h-[60px] overflow-y-auto paper-scroll px-2 py-1 rounded-lg bg-[#FCFBF7] border border-[#E5E0D5] focus-within:border-[#2A8C7D] flex flex-wrap items-center gap-1 cursor-text">
          ${tags.map((t, tIdx) => `
            <button type="button" onclick="event.stopPropagation(); removeResearchHashtag('${escJs(noteId)}', '${escJs(field.key)}', ${tIdx})" title="클릭하여 삭제"
              class="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full text-[10px] font-semibold bg-[#DDF3EE] text-[#19544C] border border-[#A8DCD2] hover:bg-[#FCEAE8] hover:text-[#A8322B] hover:border-[#F2C8C4] transition-colors cursor-pointer">
              <span>#${esc(t)}</span>
              <span class="text-[8.5px] opacity-60">✕</span>
            </button>
          `).join('')}
          <input id="rn-hash-input" type="text"
            onkeydown="handleResearchHashtagKey(event, '${escJs(noteId)}', '${escJs(field.key)}')"
            placeholder="${tags.length === 0 ? esc(field.placeholder || '#키워드 입력 후 Enter') : '+ #추가...'}"
            class="min-w-[85px] flex-1 bg-transparent text-xs text-[#2C2B28] placeholder-[#99948B] focus:outline-none" />
        </div>
      </div>
    `;
  }

  if (field.type === 'textarea') {
    const flexVal = field.pct || 100;
    const minHStyle = field.minH ? ` min-height: ${field.minH}px;` : ' min-height: 0;';
    return `
      <div style="flex: ${flexVal} 1 0%;${minHStyle}" class="flex flex-col overflow-hidden">
        <label class="text-[11px] font-bold text-[#46635E] mb-1 shrink-0">${esc(field.label)}</label>
        <textarea id="rn-field-${esc(field.key)}"
          oninput="updateResearchField('${escJs(noteId)}', '${escJs(field.key)}', this.value)"
          placeholder="${esc(field.placeholder || '')}"
          class="flex-1 w-full h-full min-h-0 resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#2A8C7D] paper-scroll">${esc(data[field.key] || '')}</textarea>
      </div>
    `;
  }

  return '';
}

function renderResearch() {
  state.researchAreas = safeNormalizeResearchAreas(state.researchAreas);
  if (!Array.isArray(state.researchNotes)) state.researchNotes = [];

  const areas = state.researchAreas;
  const areaById = new Map(areas.map(a => [a.id, a]));
  const areaByName = new Map(areas.map(a => [a.name, a]));

  const selAreaId = typeof state.selectedResearchAreaId === 'string' ? state.selectedResearchAreaId : '';
  const isUnassignedArea = selAreaId === '__UNASSIGNED__';
  const activeArea = (!isUnassignedArea && selAreaId) ? (areaById.get(selAreaId) || null) : null;
  if (selAreaId && !isUnassignedArea && !activeArea) {
    state.selectedResearchAreaId = '';
  }

  // Note counts per area
  const areaCountMap = {};
  let unassignedCount = 0;
  state.researchNotes.forEach(n => {
    const aObj = getResearchNoteAreaObj(n, areaByName);
    if (aObj) areaCountMap[aObj.id] = (areaCountMap[aObj.id] || 0) + 1;
    else unassignedCount++;
  });

  const searchQuery = String(state.researchSearchQuery || '').trim().toLowerCase();

  // Filter notes by selected area + search query
  const filteredNotes = state.researchNotes
    .filter(n => {
      const aObj = getResearchNoteAreaObj(n, areaByName);
      if (isUnassignedArea) {
        if (aObj) return false;
      } else if (activeArea) {
        if (!aObj || aObj.id !== activeArea.id) return false;
      }
      if (searchQuery) {
        const hay = `${n.title || ''} ${n.area || ''} ${n.template || ''} ${n.body || ''}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    })
    .slice()
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  let selectedNote = state.researchNotes.find(n => n.id === state.selectedResearchNoteId) || null;
  if (!selectedNote && filteredNotes.length > 0) {
    selectedNote = filteredNotes[0];
    state.selectedResearchNoteId = selectedNote.id;
  } else if (!selectedNote && state.researchNotes.length > 0) {
    selectedNote = state.researchNotes[0];
    state.selectedResearchNoteId = selectedNote.id;
  }

  // =========================================================================
  // COL 1 (13%): 연구 영역 목록 (영역당 고정 템플릿 · 드래그 순서 변경)
  // =========================================================================
  const col1Areas = `
    <section class="w-full lg:w-[13%] lg:h-full p-2.5 sm:p-3 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 lg:overflow-hidden min-w-0">
      <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-1 shrink-0">
        <h2 class="text-sm font-bold text-[#1D544C] truncate">영역</h2>
        <button type="button" onclick="toggleResearchAreaAddForm()"
          title="새 연구 영역 추가"
          class="px-1.5 py-0.5 rounded-md bg-[#EBF7F5] hover:bg-[#D5EFEA] border border-[#B7DFD8] text-[10.5px] font-bold text-[#1D544C] cursor-pointer shrink-0">
          ${researchAreaAddOpen ? '닫기' : '+ 추가'}
        </button>
      </div>

      <!-- Inline Quick Area Add (Name + Fixed Template) -->
      ${researchAreaAddOpen ? `
        <form onsubmit="submitQuickResearchArea(event)" class="bg-white border border-[#2A8C7D]/45 rounded-lg p-1.5 space-y-1.5 shrink-0 fade-quick">
          <input id="ra-quick-name" type="text" required placeholder="예: 세계사_수업설계"
            class="w-full text-[11px] bg-[#FCFBF7] border border-[#E5E0D5] rounded px-2 py-1 text-[#2C2B28] focus:outline-none focus:border-[#2A8C7D]" />
          <div class="grid grid-cols-2 gap-1">
            ${RESEARCH_TEMPLATE_LIST.map(t => {
              const isAct = researchAreaAddTemplate === t.id;
              return `
                <button type="button" onclick="setResearchAreaAddTemplate('${t.id}')"
                  class="py-1 rounded text-[10px] font-bold border cursor-pointer transition-colors ${isAct ? 'bg-[#1D544C] text-white border-[#1D544C]' : 'bg-[#FCFBF7] text-[#5E5A53] border-[#E5E0D5] hover:bg-[#F2EFE8]'}">
                  ${esc(t.label)}
                </button>
              `;
            }).join('')}
          </div>
          <div class="flex justify-end gap-1">
            <button type="button" onclick="toggleResearchAreaAddForm()" class="px-1.5 py-0.5 rounded text-[10px] text-[#6B6760] hover:bg-[#F2EFE8] cursor-pointer">취소</button>
            <button type="submit" class="px-2 py-0.5 rounded bg-[#1D544C] text-white text-[10px] font-semibold cursor-pointer">추가</button>
          </div>
        </form>
      ` : ''}

      <!-- 전체 / 미배정 -->
      <div class="grid grid-cols-2 gap-1 shrink-0">
        <button type="button" onclick="selectResearchArea('')"
          class="px-1.5 py-1 rounded-lg border text-[10.5px] font-bold text-center cursor-pointer transition-colors truncate ${(!isUnassignedArea && !activeArea) ? 'bg-[#1D544C] text-white border-[#1D544C]' : 'bg-white text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
          전체 <span class="font-normal opacity-75">${state.researchNotes.length}</span>
        </button>
        <button type="button" onclick="selectResearchArea('__UNASSIGNED__')"
          class="px-1.5 py-1 rounded-lg border text-[10.5px] font-bold text-center cursor-pointer transition-colors truncate ${isUnassignedArea ? 'bg-[#1D544C] text-white border-[#1D544C]' : 'bg-white text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
          미배정 <span class="font-normal opacity-75">${unassignedCount}</span>
        </button>
      </div>

      <!-- Draggable Research Area List -->
      <div data-scroll-key="research-areas-list" class="flex-1 min-h-[120px] lg:min-h-0 overflow-y-auto paper-scroll space-y-1 pr-0.5">
        ${areas.length === 0
          ? `<div class="p-3 text-center text-[10.5px] text-[#99948B] bg-white/70 border border-dashed border-[#E5E0D5] rounded-lg leading-relaxed">상단 '+ 추가'로<br/>세계사_수업설계,<br/>세계사_도서 등을<br/>만들어보세요</div>`
          : areas.map(a => {
            const isSel = activeArea && activeArea.id === a.id;
            const cnt = areaCountMap[a.id] || 0;
            const tplMeta = getResearchTemplateMeta(a.template);
            return `
              <div draggable="true"
                ondragstart="handleResearchAreaDragStart(event, '${escJs(a.id)}')"
                ondragover="handleResearchAreaDragOver(event, '${escJs(a.id)}')"
                ondragleave="handleResearchAreaDragLeave(event)"
                ondrop="handleResearchAreaDrop(event, '${escJs(a.id)}')"
                ondragend="handleResearchAreaDragEnd()"
                onclick="selectResearchArea('${escJs(a.id)}')"
                title="${esc(a.name)} [${esc(tplMeta.label)}] (${cnt}건) — 클릭: 보기 / 드래그: 순서 변경"
                class="ra-drag-item group px-2 py-1.5 rounded-lg border cursor-grab active:cursor-grabbing transition-all flex items-center justify-between gap-1 min-w-0 ${isSel ? 'bg-[#ECF7F5] border-[#2A8C7D]/65 text-[#1D544C] shadow-xs' : 'bg-white border-[#E5E0D5] text-[#2C2B28] hover:bg-[#FAF9F5]'}">
                <div class="flex items-center gap-1 min-w-0 flex-1">
                  <span class="text-[9.5px] text-[#C0BAB0] group-hover:text-[#6B6760] select-none shrink-0 leading-none">⋮⋮</span>
                  <span class="w-2 h-2 rounded-full shrink-0" style="background-color:${tplMeta.dotColor}"></span>
                  <span class="text-[11px] truncate ${isSel ? 'font-bold' : 'font-medium'}">${esc(a.name)}</span>
                </div>
                <div class="flex items-center gap-0.5 shrink-0">
                  <span class="text-[10px] font-semibold ${isSel ? 'text-[#1D544C]/80' : 'text-[#8C867C]'}">${cnt}</span>
                  <button type="button" onclick="event.stopPropagation(); openResearchAreaEditModal('${escJs(a.id)}')" title="영역 수정 · 삭제"
                    class="opacity-0 group-hover:opacity-100 px-0.5 rounded text-[10px] text-[#6B6760] hover:text-[#1D544C] hover:bg-white cursor-pointer">✎</button>
                </div>
              </div>
            `;
          }).join('')
        }
      </div>
    </section>
  `;

  // =========================================================================
  // COL 2 (23%): 연구 아카이브 (1열 컴팩트 리스트 · 검색 · 빠른 추가)
  // =========================================================================
  const quickTpl = activeArea
    ? safeNormalizeResearchTemplate(activeArea.template)
    : safeNormalizeResearchTemplate(researchQuickAddTemplate);
  const quickTplMeta = getResearchTemplateMeta(quickTpl);
  const archiveTitle = activeArea
    ? activeArea.name
    : (isUnassignedArea ? '미배정 연구' : '전체 연구');

  const col2Archive = `
    <section class="w-full lg:w-[23%] lg:h-full p-2.5 sm:p-3 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 lg:overflow-hidden min-w-0">
      <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-1.5 shrink-0">
        <h2 class="text-sm font-bold text-[#1D544C] truncate">${esc(archiveTitle)}</h2>
        ${activeArea ? `
          <span class="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 rcat-${quickTpl}">${esc(quickTplMeta.label)}</span>
        ` : `
          <span class="text-[10.5px] font-medium text-[#8C867C] shrink-0">${filteredNotes.length}건</span>
        `}
      </div>

      <!-- Search Bar -->
      <div class="relative shrink-0">
        <input id="research-search-input" type="text" value="${esc(state.researchSearchQuery || '')}"
          oninput="setResearchSearchQuery(this.value)"
          placeholder="제목 · 대단원 · 키워드 · 저자 검색..."
          class="w-full text-xs bg-white border border-[#E5E0D5] rounded-lg pl-2.5 pr-6 py-1.5 text-[#2C2B28] placeholder-[#99948B] focus:outline-none focus:border-[#2A8C7D]" />
        ${state.researchSearchQuery ? `
          <button type="button" onclick="setResearchSearchQuery('')" title="검색어 지우기"
            class="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-[#8C867C] hover:text-[#2C2B28] px-1 cursor-pointer">✕</button>
        ` : ''}
      </div>

      <!-- Quick Add Form (Auto-inherits active area's fixed template) -->
      <form onsubmit="addQuickResearchNote(event)" class="bg-white border border-[#E5E0D5] rounded-xl p-1.5 flex items-center gap-1.5 shrink-0">
        ${!activeArea ? `
          <button type="button" onclick="cycleResearchQuickTemplate()"
            title="클릭하여 새 연구 기록의 템플릿 전환"
            class="text-[10px] font-bold px-1.5 py-1.5 rounded-lg shrink-0 cursor-pointer transition-opacity hover:opacity-85 rcat-${quickTpl}">
            ${esc(quickTplMeta.label)}
          </button>
        ` : ''}
        <input id="rn-quick-title" type="text"
          placeholder="${quickTpl === '도서' ? '새 도서명 입력...' : '새 단원명(소단원) 입력...'}"
          class="flex-1 min-w-0 text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#2A8C7D]" />
        <button type="submit" class="px-2.5 py-1.5 rounded-lg bg-[#1D544C] hover:bg-[#153F39] text-white text-[11px] font-semibold cursor-pointer shrink-0">추가</button>
      </form>

      <!-- 1-Column Compact Text List (No Images) -->
      <div data-scroll-key="research-notes-list" class="flex-1 min-h-[220px] lg:min-h-0 overflow-y-auto paper-scroll space-y-1.5 pr-0.5">
        ${filteredNotes.length === 0
          ? `<div class="p-6 text-center text-xs text-[#99948B] bg-white border border-[#E5E0D5] rounded-xl">${searchQuery ? '검색 조건에 맞는 연구 기록이 없습니다.' : '등록된 연구 기록이 없습니다.'}</div>`
          : filteredNotes.map(n => {
            const isSel = selectedNote && selectedNote.id === n.id;
            const tpl = getResearchNoteEffectiveTemplate(n, areaByName);
            const tplMeta = getResearchTemplateMeta(tpl);
            const subline = getResearchListSubline(n, tpl);
            const dateShort = (n.date || '').slice(5);
            const showAreaChip = !activeArea && n.area;
            return `
              <div onclick="selectResearchNote('${escJs(n.id)}')"
                class="px-2.5 py-2 rounded-xl border cursor-pointer transition-all space-y-1 ${isSel ? 'bg-[#ECF7F5] border-[#2A8C7D]/65 shadow-xs' : 'bg-white border-[#E5E0D5] hover:bg-[#FAF9F5]'}">
                <div class="flex items-center justify-between gap-1.5 min-w-0">
                  <div class="flex items-center gap-1.5 min-w-0 flex-1">
                    <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background-color:${tplMeta.dotColor}"></span>
                    <span data-rn-list-title="${esc(n.id)}" class="text-xs font-bold truncate ${isSel ? 'text-[#1D544C]' : 'text-[#2C2B28]'}">${esc(n.title || '제목 없음')}</span>
                  </div>
                  ${dateShort ? `<span class="text-[10px] text-[#8C867C] shrink-0">${esc(dateShort)}</span>` : ''}
                </div>
                <div class="flex items-center gap-1.5 min-w-0 pl-3">
                  ${showAreaChip ? `<span class="text-[9.5px] font-bold px-1.5 py-[0.5px] rounded shrink-0 max-w-[48%] truncate rcat-${tpl}">${esc(n.area)}</span>` : ''}
                  <span data-rn-list-sub="${esc(n.id)}" class="text-[10.5px] text-[#7A756D] truncate flex-1 ${subline ? '' : 'hidden'}">${esc(subline)}</span>
                  ${(!showAreaChip && !subline) ? `<span class="text-[10px] text-[#B5AFA5] truncate">${esc(tplMeta.label)}</span>` : ''}
                </div>
              </div>
            `;
          }).join('')
        }
      </div>
    </section>
  `;

  // =========================================================================
  // COL 3 (64%, Full Height): 2열 전용 연구 노트 (좌 45% : 우 55%)
  // =========================================================================
  let col3Inner = '';
  if (!selectedNote) {
    col3Inner = `
      <div class="flex-1 bg-white border border-[#E5E0D5] rounded-xl p-8 flex flex-col items-center justify-center text-center gap-2 text-xs text-[#99948B]">
        <div class="text-sm font-bold text-[#1D544C]">연구 노트</div>
        <div>좌측에서 영역을 선택하고 새 연구 기록을 추가하면 2열 전용 연구 노트가 열립니다.</div>
      </div>
    `;
  } else {
    const noteAreaObj = getResearchNoteAreaObj(selectedNote, areaByName);
    const noteTpl = getResearchNoteEffectiveTemplate(selectedNote, areaByName);
    const tplMeta = getResearchTemplateMeta(noteTpl);
    const schema = getResearchSchema(noteTpl);
    const data = parseResearchNoteData(noteTpl, selectedNote.body);

    col3Inner = `
      <div class="flex-1 min-h-[500px] lg:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-3 sm:p-3.5 flex flex-col gap-2.5 overflow-hidden">
        <!-- Compact Top Common Bar: Area Selector + Template Indicator + Date -->
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFECE4] shrink-0">
          <div class="flex items-center gap-1.5 min-w-0 flex-1">
            <select onchange="assignSelectedResearchNoteArea('${escJs(selectedNote.id)}', this.value)"
              title="소속 연구 영역 변경 (해당 영역의 템플릿으로 자동 맞춰집니다)"
              class="max-w-[220px] min-w-[110px] h-[28px] text-[11px] font-bold bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 text-[#1D544C] focus:outline-none focus:border-[#2A8C7D] cursor-pointer">
              <option value="" ${!noteAreaObj ? 'selected' : ''}>미배정</option>
              ${areas.map(a => `<option value="${esc(a.id)}" ${noteAreaObj && noteAreaObj.id === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
            </select>

            ${!noteAreaObj ? `
              <button type="button" onclick="toggleUnassignedResearchNoteTemplate('${escJs(selectedNote.id)}')"
                title="미배정 기록은 클릭하여 템플릿(수업설계/도서)을 전환할 수 있습니다"
                class="h-[28px] px-2.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-opacity hover:opacity-85 shrink-0 rcat-${noteTpl}">
                ${esc(tplMeta.label)} ⇄
              </button>
            ` : `
              <span title="영역에 고정된 템플릿입니다"
                class="h-[28px] px-2.5 rounded-lg text-[10.5px] font-bold inline-flex items-center shrink-0 rcat-${noteTpl}">
                ${esc(tplMeta.label)}
              </span>
            `}
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <input type="date" value="${selectedNote.date || TODAY_STR}"
              onchange="updateSelectedResearchNoteField('${escJs(selectedNote.id)}', 'date', this.value, true)"
              class="h-[28px] text-[11px] bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 text-[#4E4A43] focus:outline-none focus:border-[#2A8C7D]" />
          </div>
        </div>

        <!-- 2-COLUMN RESEARCH WORKSPACE (Left 45% : Right 55%) -->
        <div class="flex-1 min-h-0 flex flex-col lg:flex-row gap-3 overflow-y-auto lg:overflow-hidden paper-scroll">
          <!-- LEFT COLUMN (45%): Title + Metadata / Curriculum / TOC -->
          <div class="w-full lg:w-[45%] lg:h-full flex flex-col gap-2 min-w-0 lg:overflow-hidden lg:pr-1">
            <div class="shrink-0 space-y-1">
              <label class="block text-[11px] font-bold text-[#1D544C]">${esc(schema.titleLabel)}</label>
              <input id="rn-detail-title" type="text" value="${esc(selectedNote.title || '')}"
                oninput="updateSelectedResearchNoteField('${escJs(selectedNote.id)}', 'title', this.value, false)"
                onchange="updateSelectedResearchNoteField('${escJs(selectedNote.id)}', 'title', this.value, true)"
                placeholder="${esc(schema.titlePlaceholder)}"
                class="w-full h-[34px] text-sm font-bold text-[#1D544C] bg-[#F7FCFB] border border-[#C6E5DF] rounded-lg px-2.5 focus:outline-none focus:border-[#2A8C7D]" />
            </div>

            ${(schema.leftFields || []).map(f => renderResearchFieldHtml(selectedNote.id, f, data)).join('')}
          </div>

          <!-- Vertical Divider on Desktop -->
          <div class="hidden lg:block w-px bg-[#EFECE4] shrink-0"></div>

          <!-- RIGHT COLUMN (55%): Execution / Reflection & Curriculum Link -->
          <div class="w-full lg:w-[55%] lg:h-full flex flex-col gap-2.5 min-w-0 lg:overflow-hidden">
            ${(schema.rightFields || []).map(f => renderResearchFieldHtml(selectedNote.id, f, data)).join('')}
          </div>
        </div>

        <!-- Compact Footer Actions -->
        <div class="flex items-center justify-end gap-1.5 shrink-0 pt-1.5 border-t border-[#EFECE4]">
          <button type="button" onclick="deleteSelectedResearchNote('${escJs(selectedNote.id)}')" class="px-3 py-1 rounded-lg text-[11px] font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>
          <button type="button" onclick="saveToastResearchNoteDetail('${escJs(selectedNote.id)}')" class="px-3.5 py-1 rounded-lg bg-[#1D544C] hover:bg-[#153F39] text-white text-[11px] font-semibold cursor-pointer">저장</button>
        </div>
      </div>
    `;
  }

  const col3Editor = `
    <section class="w-full lg:w-[64%] lg:h-full p-2.5 sm:p-3 flex flex-col lg:overflow-hidden min-w-0">
      ${col3Inner}
    </section>
  `;

  return `
    <div data-scroll-key="research-root" class="flex-1 flex flex-col lg:flex-row min-w-0 h-full overflow-y-auto lg:overflow-hidden paper-scroll">
      ${col1Areas}${col2Archive}${col3Editor}
    </div>
  `;
}

// =========================================================================
// RESEARCH AREA CRUD, REORDERING & NOTION SYNC
// =========================================================================
async function syncResearchAreasToNotion(extraPayload = {}) {
  if (!isLiveMode()) return;
  const areas = safeNormalizeResearchAreas(state.researchAreas);
  try {
    const res = await callGasApi('syncResearchAreas', {
      areas: areas.map(a => ({ id: a.id, name: a.name, template: a.template })),
      ...extraPayload,
    });
    if (res && Array.isArray(res.researchAreas)) {
      const srvByName = new Map(res.researchAreas.map(a => [a.name, a]));
      const oldToNewId = new Map();
      const updated = [];
      const seen = new Set();
      state.researchAreas.forEach(localA => {
        const srv = srvByName.get(localA.name);
        if (srv && !seen.has(srv.name)) {
          if (localA.id !== srv.id) oldToNewId.set(localA.id, srv.id);
          updated.push({ id: srv.id, name: srv.name, template: localA.template });
          seen.add(srv.name);
        }
      });
      res.researchAreas.forEach(srv => {
        if (!seen.has(srv.name)) {
          updated.push({ id: srv.id, name: srv.name, template: safeNormalizeResearchTemplate(srv.template) });
          seen.add(srv.name);
        }
      });
      state.researchAreas = updated;
      if (oldToNewId.has(state.selectedResearchAreaId)) {
        state.selectedResearchAreaId = oldToNewId.get(state.selectedResearchAreaId);
      }
      saveState();
      syncAuxStateDebounced();
      renderAll();
    }
  } catch (err) {
    console.error('노션 연구 영역 동기화 실패:', err);
    showToast('노션 연구 영역 동기화 실패: ' + err.message, true);
  }
}

function toggleResearchAreaAddForm() {
  researchAreaAddOpen = !researchAreaAddOpen;
  renderAll();
  if (researchAreaAddOpen) {
    requestAnimationFrame(() => document.getElementById('ra-quick-name')?.focus());
  }
}

function setResearchAreaAddTemplate(tpl) {
  researchAreaAddTemplate = safeNormalizeResearchTemplate(tpl);
  renderAll();
  requestAnimationFrame(() => document.getElementById('ra-quick-name')?.focus());
}

function submitQuickResearchArea(e) {
  e.preventDefault();
  const inp = document.getElementById('ra-quick-name');
  const name = (inp?.value || '').trim();
  if (!name) return;

  state.researchAreas = safeNormalizeResearchAreas(state.researchAreas);
  if (state.researchAreas.some(a => a.name === name)) {
    showToast('이미 같은 이름의 영역이 있습니다', true);
    return;
  }

  const prevAreas = deepClone(state.researchAreas);
  const prevSelId = state.selectedResearchAreaId;
  const tpl = safeNormalizeResearchTemplate(researchAreaAddTemplate);
  const newArea = { id: 'ra-' + Date.now(), name, template: tpl };

  state.researchAreas.push(newArea);
  state.selectedResearchAreaId = newArea.id;
  researchAreaAddOpen = false;
  const nextAreas = deepClone(state.researchAreas);

  saveState(`영역 [${name}] (${tpl}) 추가됨`);
  syncAuxStateDebounced();
  renderAll();
  syncResearchAreasToNotion();

  pushUndoEntry({
    label: `연구 영역 [${name}] 추가`,
    undo: () => {
      state.researchAreas = deepClone(prevAreas);
      state.selectedResearchAreaId = prevSelId;
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncResearchAreasToNotion({ deletedName: name });
    },
    redo: () => {
      state.researchAreas = deepClone(nextAreas);
      state.selectedResearchAreaId = newArea.id;
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncResearchAreasToNotion();
    },
  });
}

function selectResearchArea(areaId) {
  state.selectedResearchAreaId = areaId || '';
  if (typeof scrollResetKeys !== 'undefined') scrollResetKeys.add('research-notes-list');

  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const areaById = new Map(areas.map(a => [a.id, a]));
  const areaByName = new Map(areas.map(a => [a.name, a]));
  const isUnassigned = state.selectedResearchAreaId === '__UNASSIGNED__';
  const targetArea = (!isUnassigned && state.selectedResearchAreaId) ? (areaById.get(state.selectedResearchAreaId) || null) : null;

  const matched = (state.researchNotes || []).filter(n => {
    const aObj = getResearchNoteAreaObj(n, areaByName);
    if (isUnassigned) return !aObj;
    if (targetArea) return Boolean(aObj && aObj.id === targetArea.id);
    return true;
  }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  if (matched.length > 0 && !matched.some(n => n.id === state.selectedResearchNoteId)) {
    state.selectedResearchNoteId = matched[0].id;
  }
  saveState();
  renderAll();
}

function openResearchAreaEditModal(areaId) {
  const area = safeNormalizeResearchAreas(state.researchAreas).find(a => a.id === areaId);
  if (!area) return;

  document.getElementById('modal-subtitle').textContent = '영역 이름과 고정 템플릿을 수정하거나 삭제할 수 있습니다. 삭제해도 내부 기록은 미배정으로 유지됩니다.';
  document.getElementById('modal-title').textContent = '연구 영역 편집';

  document.getElementById('modal-body').innerHTML = `
    <form id="research-area-edit-form" onsubmit="saveResearchAreaEditModal(event, '${escJs(area.id)}')" class="space-y-3">
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1">영역 이름</label>
        <input id="ra-edit-name" type="text" required value="${esc(area.name)}"
          placeholder="예: 세계사_수업설계, 세계사_도서"
          class="w-full text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#2A8C7D]" />
      </div>
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1">고정 템플릿</label>
        <select id="ra-edit-template" class="w-full text-xs font-bold bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-2 text-[#1D544C] focus:outline-none focus:border-[#2A8C7D]">
          ${RESEARCH_TEMPLATE_LIST.map(t => `<option value="${t.id}" ${area.template === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
        </select>
      </div>
    </form>
  `;

  document.getElementById('modal-footer').innerHTML = `
    <button type="button" onclick="deleteResearchArea('${escJs(area.id)}'); closeModal();" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>
    <div class="flex items-center gap-1.5">
      <button type="button" onclick="closeModal()" class="px-3 py-1.5 rounded-lg text-xs text-[#6B6760] hover:bg-[#EAE6DC] cursor-pointer">취소</button>
      <button type="button" onclick="document.getElementById('research-area-edit-form')?.requestSubmit()" class="px-3.5 py-1.5 rounded-lg bg-[#1D544C] text-white text-xs font-semibold cursor-pointer">저장</button>
    </div>
  `;
  showModal();
  setTimeout(() => {
    const el = document.getElementById('ra-edit-name');
    if (el) { el.focus(); el.select(); }
  }, 40);
}

function saveResearchAreaEditModal(e, areaId) {
  e.preventDefault();
  const nextName = (document.getElementById('ra-edit-name')?.value || '').trim();
  const nextTpl = safeNormalizeResearchTemplate(document.getElementById('ra-edit-template')?.value);
  if (!nextName) return;

  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const target = areas.find(a => a.id === areaId);
  if (!target) return;
  if (target.name !== nextName && areas.some(a => a.id !== areaId && a.name === nextName)) {
    showToast('이미 같은 이름의 영역이 있습니다', true);
    return;
  }

  const prevName = target.name;
  const prevTpl = target.template;
  if (prevName === nextName && prevTpl === nextTpl) {
    closeModal();
    return;
  }

  const prevAreas = deepClone(areas);
  target.name = nextName;
  target.template = nextTpl;
  state.researchAreas = areas;

  const affectedNotes = state.researchNotes.filter(n => n.area === prevName);
  affectedNotes.forEach(n => {
    n.area = nextName;
    n.template = nextTpl;
  });

  const nextAreas = deepClone(areas);
  closeModal();
  saveState('연구 영역이 수정되었습니다');
  syncAuxStateDebounced();
  renderAll();

  const syncAfterEdit = async (fromName, toName, toTpl) => {
    await syncResearchAreasToNotion({
      renamed: fromName !== toName ? { from: fromName, to: toName } : null,
    });
    if (isLiveMode() && prevTpl !== nextTpl) {
      for (const n of state.researchNotes) {
        if (n.area === toName) {
          n.template = toTpl;
          await pushResearchNoteUpdate(n);
        }
      }
    }
  };
  syncAfterEdit(prevName, nextName, nextTpl);

  pushUndoEntry({
    label: `연구 영역 [${nextName}] 수정`,
    undo: () => {
      state.researchAreas = deepClone(prevAreas);
      state.researchNotes.forEach(n => {
        if (n.area === nextName) {
          n.area = prevName;
          n.template = prevTpl;
        }
      });
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncAfterEdit(nextName, prevName, prevTpl);
    },
    redo: () => {
      state.researchAreas = deepClone(nextAreas);
      state.researchNotes.forEach(n => {
        if (n.area === prevName) {
          n.area = nextName;
          n.template = nextTpl;
        }
      });
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncAfterEdit(prevName, nextName, nextTpl);
    },
  });
}

function deleteResearchArea(areaId) {
  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const target = areas.find(a => a.id === areaId);
  if (!target) return;

  const prevAreas = deepClone(areas);
  const prevSelId = state.selectedResearchAreaId;
  const affectedIds = state.researchNotes.filter(n => n.area === target.name).map(n => n.id);

  state.researchAreas = areas.filter(a => a.id !== areaId);
  state.researchNotes.forEach(n => {
    if (n.area === target.name) n.area = '';
  });
  if (state.selectedResearchAreaId === areaId) state.selectedResearchAreaId = '';

  const nextAreas = deepClone(state.researchAreas);
  saveState();
  syncAuxStateDebounced();
  renderAll();
  syncResearchAreasToNotion({ deletedName: target.name });

  const entryId = pushUndoEntry({
    label: `연구 영역 [${target.name}] 삭제`,
    undo: async () => {
      state.researchAreas = deepClone(prevAreas);
      state.selectedResearchAreaId = prevSelId;
      const affSet = new Set(affectedIds);
      state.researchNotes.forEach(n => {
        if (affSet.has(n.id)) n.area = target.name;
      });
      saveState();
      syncAuxStateDebounced();
      renderAll();
      await syncResearchAreasToNotion();
      if (isLiveMode()) {
        for (const n of state.researchNotes) {
          if (affSet.has(n.id)) await pushResearchNoteUpdate(n);
        }
      }
    },
    redo: () => {
      state.researchAreas = deepClone(nextAreas);
      const affSet = new Set(affectedIds);
      state.researchNotes.forEach(n => {
        if (affSet.has(n.id)) n.area = '';
      });
      if (state.selectedResearchAreaId === areaId) state.selectedResearchAreaId = '';
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncResearchAreasToNotion({ deletedName: target.name });
    },
  });

  showToast(`영역 [${target.name}] 삭제됨 (기록은 미배정으로 이동)`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });
}

function handleResearchAreaDragStart(e, areaId) {
  draggedResearchAreaId = areaId;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', areaId);
  e.currentTarget.classList.add('opacity-50');
}

function handleResearchAreaDragOver(e, targetAreaId) {
  if (!draggedResearchAreaId || draggedResearchAreaId === targetAreaId) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const rect = e.currentTarget.getBoundingClientRect();
  const isAfter = (e.clientY - rect.top) > (rect.height / 2);
  researchAreaDropPos = isAfter ? 'after' : 'before';

  e.currentTarget.classList.remove('border-t-2', 'border-t-[#1D544C]', 'border-b-2', 'border-b-[#1D544C]');
  if (isAfter) e.currentTarget.classList.add('border-b-2', 'border-b-[#1D544C]');
  else e.currentTarget.classList.add('border-t-2', 'border-t-[#1D544C]');
}

function handleResearchAreaDragLeave(e) {
  e.currentTarget.classList.remove('border-t-2', 'border-t-[#1D544C]', 'border-b-2', 'border-b-[#1D544C]');
}

function handleResearchAreaDrop(e, targetAreaId) {
  e.preventDefault();
  e.currentTarget.classList.remove('border-t-2', 'border-t-[#1D544C]', 'border-b-2', 'border-b-[#1D544C]');
  const srcId = draggedResearchAreaId || e.dataTransfer.getData('text/plain');
  draggedResearchAreaId = null;
  if (!srcId || srcId === targetAreaId) return;

  const list = safeNormalizeResearchAreas(state.researchAreas);
  const fromIdx = list.findIndex(a => a.id === srcId);
  let toIdx = list.findIndex(a => a.id === targetAreaId);
  if (fromIdx === -1 || toIdx === -1) return;

  const prevOrderIds = list.map(a => a.id);
  const [moved] = list.splice(fromIdx, 1);
  toIdx = list.findIndex(a => a.id === targetAreaId);
  const insertIdx = researchAreaDropPos === 'after' ? toIdx + 1 : toIdx;
  list.splice(insertIdx, 0, moved);

  state.researchAreas = list;
  const nextOrderIds = list.map(a => a.id);
  saveState('영역 순서가 변경되었습니다');
  syncAuxStateDebounced();
  renderAll();

  const applyOrder = (ids) => {
    const byId = new Map(safeNormalizeResearchAreas(state.researchAreas).map(a => [a.id, a]));
    const reordered = [];
    ids.forEach(id => { if (byId.has(id)) { reordered.push(byId.get(id)); byId.delete(id); } });
    byId.forEach(a => reordered.push(a));
    state.researchAreas = reordered;
    saveState();
    syncAuxStateDebounced();
    renderAll();
  };

  pushUndoEntry({
    label: `연구 영역 [${moved.name}] 순서 변경`,
    undo: () => applyOrder(prevOrderIds),
    redo: () => applyOrder(nextOrderIds),
  });
}

function handleResearchAreaDragEnd() {
  draggedResearchAreaId = null;
  document.querySelectorAll('.ra-drag-item').forEach(el => {
    el.classList.remove('opacity-50', 'border-t-2', 'border-t-[#1D544C]', 'border-b-2', 'border-b-[#1D544C]');
  });
}

// =========================================================================
// ARCHIVE SEARCH & NOTE CRUD / FIELD HANDLERS
// =========================================================================
function setResearchSearchQuery(q) {
  state.researchSearchQuery = String(q ?? '');
  if (typeof scrollResetKeys !== 'undefined') scrollResetKeys.add('research-notes-list');
  renderAll();
}

function cycleResearchQuickTemplate() {
  const idx = RESEARCH_TEMPLATE_LIST.findIndex(t => t.id === researchQuickAddTemplate);
  researchQuickAddTemplate = RESEARCH_TEMPLATE_LIST[(idx + 1) % RESEARCH_TEMPLATE_LIST.length].id;
  renderAll();
}

function selectResearchNote(id) {
  state.selectedResearchNoteId = id;
  saveState();
  renderAll();
}

async function pushResearchNoteUpdate(note) {
  if (!isLiveMode() || !note || String(note.id).startsWith('temp-')) return;
  await callGasApi('updateResearchNote', note);
}

async function addQuickResearchNote(e) {
  e.preventDefault();
  const titleInput = document.getElementById('rn-quick-title');
  const title = (titleInput?.value || '').trim();
  if (!title) return;

  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const selAreaId = typeof state.selectedResearchAreaId === 'string' ? state.selectedResearchAreaId : '';
  const activeArea = (selAreaId && selAreaId !== '__UNASSIGNED__')
    ? (areas.find(a => a.id === selAreaId) || null)
    : null;

  const areaName = activeArea ? activeArea.name : '';
  const template = activeArea
    ? safeNormalizeResearchTemplate(activeArea.template)
    : safeNormalizeResearchTemplate(researchQuickAddTemplate);

  const newNote = {
    id: 'temp-rn-' + Date.now(),
    date: TODAY_STR,
    area: areaName,
    template,
    title,
    body: '',
  };

  state.researchNotes.unshift(newNote);
  state.selectedResearchNoteId = newNote.id;
  saveState(areaName ? `[${areaName}] 새 연구 기록이 추가됨` : `[${template}] 새 연구 기록이 추가됨`);
  renderAll();

  if (isLiveMode()) {
    try {
      const res = await callGasApi('createResearchNote', newNote);
      if (res?.note) {
        const oldId = newNote.id;
        const wasEditedLocally =
          newNote.title !== (res.note.title || '') ||
          (newNote.body || '') !== (res.note.body || '') ||
          (newNote.date || '') !== (res.note.date || '') ||
          (newNote.area || '') !== (res.note.area || '') ||
          (newNote.template || '') !== (res.note.template || '');

        newNote.id = res.note.id || newNote.id;
        if (res.note.notionPageId) newNote.notionPageId = res.note.notionPageId;
        if (state.selectedResearchNoteId === oldId) state.selectedResearchNoteId = newNote.id;
        saveState();
        renderAll();
        if (wasEditedLocally) {
          scheduleDebouncedSync(`research::${newNote.id}`, () => pushResearchNoteUpdate(newNote), 600);
        }
      }
    } catch (err) {
      showToast('노션 연구 기록 등록 실패: ' + err.message, true);
    }
  }
}

function syncResearchListPreviewDom(note) {
  if (!note) return;
  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const areaByName = new Map(areas.map(a => [a.name, a]));
  const tpl = getResearchNoteEffectiveTemplate(note, areaByName);
  const subline = getResearchListSubline(note, tpl);

  document.querySelectorAll('[data-rn-list-title]').forEach(el => {
    if (el.dataset.rnListTitle === note.id) {
      el.textContent = note.title || '제목 없음';
    }
  });
  document.querySelectorAll('[data-rn-list-sub]').forEach(el => {
    if (el.dataset.rnListSub === note.id) {
      el.textContent = subline;
      el.classList.toggle('hidden', !subline);
    }
  });
}

function assignSelectedResearchNoteArea(noteId, nextAreaId) {
  const note = state.researchNotes.find(x => x.id === noteId);
  if (!note) return;

  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const targetArea = nextAreaId ? (areas.find(a => a.id === nextAreaId) || null) : null;
  const prevArea = note.area || '';
  const prevTpl = safeNormalizeResearchTemplate(note.template);
  const nextArea = targetArea ? targetArea.name : '';
  const nextTpl = targetArea ? safeNormalizeResearchTemplate(targetArea.template) : prevTpl;

  if (prevArea === nextArea && prevTpl === nextTpl) return;

  const applyAssign = (aName, tName) => {
    note.area = aName;
    note.template = tName;
    saveState();
    renderAll();
    scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 250);
  };

  applyAssign(nextArea, nextTpl);
  showToast(nextArea ? `[${nextArea}] 영역으로 이동되었습니다` : '미배정으로 이동되었습니다');

  pushUndoEntry({
    label: `연구 [${note.title}] 영역 변경`,
    undo: () => applyAssign(prevArea, prevTpl),
    redo: () => applyAssign(nextArea, nextTpl),
  });
}

function toggleUnassignedResearchNoteTemplate(noteId) {
  const note = state.researchNotes.find(x => x.id === noteId);
  if (!note) return;
  const prevTpl = safeNormalizeResearchTemplate(note.template);
  const idx = RESEARCH_TEMPLATE_LIST.findIndex(t => t.id === prevTpl);
  const nextTpl = RESEARCH_TEMPLATE_LIST[(idx + 1) % RESEARCH_TEMPLATE_LIST.length].id;

  const applyTpl = (tName) => {
    note.template = tName;
    saveState();
    renderAll();
    scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 250);
  };

  applyTpl(nextTpl);
  showToast(`[${nextTpl}] 양식으로 전환되었습니다`);

  pushUndoEntry({
    label: `연구 [${note.title}] 양식 [${nextTpl}] 변경`,
    undo: () => applyTpl(prevTpl),
    redo: () => applyTpl(nextTpl),
  });
}

function updateSelectedResearchNoteField(id, field, value, shouldRender = false) {
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;
  const prevVal = note[field] ?? '';
  let nextVal = value;
  if (field === 'title') {
    const trimmed = String(value || '').trim();
    if (!trimmed) return;
    nextVal = trimmed;
  }
  if (prevVal === nextVal) return;

  const applyField = (v, rerender = false) => {
    note[field] = v;
    syncResearchListPreviewDom(note);
    saveState();
    if (rerender) renderAll();
    scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), rerender ? 250 : 1100);
  };

  applyField(nextVal, shouldRender);
  if (shouldRender) showToast('연구 기록이 저장됨');

  const labels = { title: '제목', date: '날짜' };
  pushUndoEntry({
    label: `연구 [${note.title}] ${labels[field] || field} 수정`,
    coalesceKey: field === 'title' ? `rn-title::${id}` : null,
    undo: () => applyField(prevVal, true),
    redo: () => applyField(nextVal, true),
  });
}

function pushResearchBodyUndo(note, label, prevBody, coalesceKey = null) {
  const nextBody = note.body;
  pushUndoEntry({
    label,
    coalesceKey,
    undo: () => {
      note.body = prevBody;
      saveState();
      renderAll();
      scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 400);
    },
    redo: () => {
      note.body = nextBody;
      saveState();
      renderAll();
      scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 400);
    },
  });
}

function updateResearchField(id, fieldKey, val) {
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;
  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const areaByName = new Map(areas.map(a => [a.name, a]));
  const tpl = getResearchNoteEffectiveTemplate(note, areaByName);

  const prevBody = note.body || '';
  const data = parseResearchNoteData(tpl, prevBody);
  data[fieldKey] = val;
  note.body = serializeResearchNoteData(tpl, data);
  syncResearchListPreviewDom(note);
  saveState();
  scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), 1100);
  pushResearchBodyUndo(note, `연구 [${note.title}] ${fieldKey} 수정`, prevBody, `rn-field::${id}::${fieldKey}`);
}

function setResearchFieldRating(id, ratingKey, score) {
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;
  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const areaByName = new Map(areas.map(a => [a.name, a]));
  const tpl = getResearchNoteEffectiveTemplate(note, areaByName);

  const prevBody = note.body || '';
  const data = parseResearchNoteData(tpl, prevBody);
  const cur = parseInt(data[ratingKey], 10) || 0;
  data[ratingKey] = cur === score ? '' : String(score);
  note.body = serializeResearchNoteData(tpl, data);
  saveState();
  renderAll();
  scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), 500);
  pushResearchBodyUndo(note, `연구 [${note.title}] ${ratingKey} 변경`, prevBody);
}

function handleResearchHashtagKey(e, id, fieldKey) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const raw = e.target.value.trim().replace(/^#+/, '').trim();
  if (!raw) return;
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;

  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const areaByName = new Map(areas.map(a => [a.name, a]));
  const tpl = getResearchNoteEffectiveTemplate(note, areaByName);

  const prevBody = note.body || '';
  const data = parseResearchNoteData(tpl, prevBody);
  const tags = parseResearchHashtagList(data[fieldKey]);
  raw.split(/\s+/).forEach(tok => {
    const clean = tok.replace(/^#+/, '').trim();
    if (clean && !tags.includes(clean)) tags.push(clean);
  });
  data[fieldKey] = formatResearchHashtagList(tags);
  note.body = serializeResearchNoteData(tpl, data);
  saveState();
  renderAll();
  requestAnimationFrame(() => document.getElementById('rn-hash-input')?.focus());
  scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), 600);
  pushResearchBodyUndo(note, `연구 [${note.title}] 키워드 추가`, prevBody);
}

function removeResearchHashtag(id, fieldKey, tagIdx) {
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;

  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const areaByName = new Map(areas.map(a => [a.name, a]));
  const tpl = getResearchNoteEffectiveTemplate(note, areaByName);

  const prevBody = note.body || '';
  const data = parseResearchNoteData(tpl, prevBody);
  const tags = parseResearchHashtagList(data[fieldKey]);
  tags.splice(tagIdx, 1);
  data[fieldKey] = formatResearchHashtagList(tags);
  note.body = serializeResearchNoteData(tpl, data);
  saveState();
  renderAll();
  scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), 600);
  pushResearchBodyUndo(note, `연구 [${note.title}] 키워드 삭제`, prevBody);
}

async function saveToastResearchNoteDetail(id) {
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;
  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const areaByName = new Map(areas.map(a => [a.name, a]));
  const tpl = getResearchNoteEffectiveTemplate(note, areaByName);
  const schema = getResearchSchema(tpl);
  const data = parseResearchNoteData(tpl, note.body);

  const syncFields = (arr) => {
    (arr || []).forEach(f => {
      if (f.type === 'hashtags') {
        const hInp = document.getElementById('rn-hash-input');
        if (hInp && hInp.value.trim()) {
          const tags = parseResearchHashtagList(data[f.key]);
          hInp.value.trim().split(/\s+/).forEach(tok => {
            const clean = tok.replace(/^#+/, '').trim();
            if (clean && !tags.includes(clean)) tags.push(clean);
          });
          data[f.key] = formatResearchHashtagList(tags);
        }
      } else {
        const el = document.getElementById(`rn-field-${f.key}`);
        if (el) data[f.key] = el.value;
      }
    });
  };

  syncFields(schema.leftFields);
  syncFields(schema.rightFields);

  const tEl = document.getElementById('rn-detail-title');
  if (tEl && tEl.value.trim()) note.title = tEl.value.trim();

  note.template = tpl;
  note.body = serializeResearchNoteData(tpl, data);
  saveState('연구 기록이 저장됨');
  renderAll();

  if (isLiveMode()) {
    try {
      if (debounceTimers[`research::${id}`]) clearTimeout(debounceTimers[`research::${id}`]);
      await pushResearchNoteUpdate(note);
    } catch (err) {
      showToast('노션 연구 기록 저장 실패: ' + err.message, true);
    }
  }
}

async function deleteSelectedResearchNote(id) {
  const idx = state.researchNotes.findIndex(x => x.id === id);
  if (idx === -1) return;
  const savedTarget = deepClone(state.researchNotes[idx]);
  let currentRef = savedTarget;
  const deleteKey = `rnote-del::${savedTarget.id}::${Date.now()}`;

  const commitServerDelete = async () => {
    if (!isLiveMode() || String(currentRef.id).startsWith('temp-')) return;
    await callGasApi('deleteResearchNote', {
      id: currentRef.id,
      notionPageId: currentRef.notionPageId || currentRef.id,
    });
  };

  const applyLocalDelete = () => {
    state.researchNotes = state.researchNotes.filter(x => x.id !== currentRef.id);
    if (state.selectedResearchNoteId === currentRef.id) {
      state.selectedResearchNoteId = state.researchNotes[0]?.id || null;
    }
    saveState();
    renderAll();
  };

  applyLocalDelete();
  let pendingRec = isLiveMode() ? scheduleDelayedDelete(deleteKey, commitServerDelete) : null;

  const entryId = pushUndoEntry({
    label: `연구 [${savedTarget.title}] 삭제`,
    undo: async () => {
      const canceled = cancelDelayedDelete(deleteKey);
      const restored = deepClone(currentRef);
      if (!state.researchNotes.some(x => x.id === restored.id)) {
        state.researchNotes.splice(Math.min(idx, state.researchNotes.length), 0, restored);
      }
      state.selectedResearchNoteId = restored.id;
      currentRef = restored;
      saveState();
      renderAll();

      if (isLiveMode() && !canceled && pendingRec && pendingRec.committed) {
        const res = await callGasApi('createResearchNote', restored);
        if (res?.note) {
          const oldId = restored.id;
          Object.assign(restored, res.note);
          if (state.selectedResearchNoteId === oldId) state.selectedResearchNoteId = restored.id;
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

  showToast(`연구 [${savedTarget.title}] 삭제됨`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });
}
