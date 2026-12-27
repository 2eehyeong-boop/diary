// =========================================================================
// TAB 3: 연구 — 3단 민트 테마 (13% 영역 : 23% 1열 리스트 아카이브 : 64% 2열 전용 연구 노트)
// =========================================================================
const RESEARCH_TEMPLATES = [
  { id: '수업설계', label: '수업설계', dotColor: '#2E8B7E', badgeCls: 'res-tpl-수업설계' },
  { id: '도서', label: '도서', dotColor: '#D97736', badgeCls: 'res-tpl-도서' },
];

const RESEARCH_SCHEMAS = {
  '수업설계': {
    titleLabel: '단원명(소단원)',
    titlePlaceholder: '단원명(소단원) 입력...',
    leftHeading: '교육과정 · 단원 분석',
    rightHeading: '수업 실행 설계',
    leftFields: [
      { type: 'input', key: '대단원', label: '대단원', placeholder: '대단원명 입력 (예: 현대 세계의 전개와 과제)' },
      { type: 'textarea_fixed', key: '성취기준', label: '성취기준', heightCls: 'h-[68px]', placeholder: '성취기준 코드 및 원문 입력 (예: [12세사05-01] ...)' },
      { type: 'textarea_fixed', key: '성취기준 해설 및 고려사항', label: '성취기준 해설 및 고려사항', heightCls: 'h-[154px]', placeholder: '교육과정 해설, 교수학습 방법 및 유의사항, 학생 오개념 등...' },
      { type: 'textarea_fixed', key: '학습목표', label: '학습목표', heightCls: 'h-[76px]', placeholder: '차시별·단원별 학습목표 정리...' },
      {
        type: 'split_textareas',
        pct: 1,
        minH: 110,
        items: [
          { key: '교과서 활동', label: '교과서 활동', placeholder: '교과서 탐구활동 비교 및 재구성...' },
          { key: '교과서 자료', label: '교과서 자료', placeholder: '교과서 수록 사료·지도·도표 정리...' },
        ],
      },
    ],
    rightFields: [
      { type: 'hashtags', key: '키워드', label: '키워드', heightCls: 'h-[86px]', placeholder: '키워드 입력 후 Enter (띄어쓰기 포함 가능)' },
      { type: 'textarea', key: '학습내용', label: '학습내용', pct: 44, minH: 110, placeholder: '단원 핵심 학습내용 구조화 및 서술 정리...' },
      { type: 'textarea', key: '관련자료', label: '관련자료', pct: 28, minH: 80, placeholder: '사료 원문, 영상, 도서 발췌, 통계, 지도 등 수업 보조자료...' },
      { type: 'textarea', key: '발문', label: '발문', pct: 28, minH: 80, placeholder: '도입 질문, 핵심 탐구 발문, 토론·성찰 질문 목록...' },
    ],
    primarySection: '학습내용',
  },
  '도서': {
    titleLabel: '도서명',
    titlePlaceholder: '도서명 입력...',
    leftHeading: '도서 정보 · 목차',
    rightHeading: '독서감상 · 교과연계',
    leftFields: [
      { type: 'input_rating', key: '저자/출판사', label: '저자 / 출판사', placeholder: '저자 / 출판사', ratingKey: '별점' },
      { type: 'textarea_fixed', key: '핵심 요약', label: '핵심 요약', heightCls: 'h-[76px]', placeholder: '책의 핵심 주장과 관점을 2~3줄로 요약...' },
      { type: 'textarea', key: '목차', label: '목차', pct: 100, minH: 120, placeholder: '주요 목차와 장별 핵심 내용 정리...' },
    ],
    rightFields: [
      { type: 'textarea', key: '독서감상', label: '독서감상', pct: 55, minH: 110, placeholder: '인상 깊은 문장, 비판적 메모, 독서 감상을 자유롭게 기록하세요...' },
      { type: 'textarea', key: '교과연계', label: '교과연계', pct: 45, minH: 100, placeholder: '연결 가능한 과목·단원·성취기준, 수업 발췌 및 탐구 활동 아이디어를 기록하세요...' },
    ],
    primarySection: '독서감상',
  },
};

const ALL_KNOWN_RESEARCH_KEYS = new Set([
  '대단원', '성취기준', '성취기준 해설 및 고려사항', '학습목표', '키워드',
  '교과서 활동', '교과서 자료', '학습내용', '관련자료', '발문',
  '저자/출판사', '별점', '핵심 요약', '목차', '독서감상', '교과연계',
]);

const SINGLE_LINE_RESEARCH_KEYS = new Set([
  '대단원', '키워드', '저자/출판사', '별점',
]);

const RATING_RESEARCH_KEYS = new Set(['별점']);

// Transient UI state
let researchAreaAddOpen = false;
let researchNewAreaTemplate = '수업설계';
let researchNewAreaColor = '#2E8B7E';
let researchQuickAddTemplate = '수업설계';
let draggedResearchAreaId = null;
let researchAreaDropPos = 'before';

function safeNormalizeResearchTemplate(tpl) {
  if (typeof normalizeResearchTemplateName === 'function') return normalizeResearchTemplateName(tpl);
  return (tpl === '도서' || tpl === '독서') ? '도서' : '수업설계';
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
  return RESEARCH_TEMPLATES.find(t => t.id === norm) || RESEARCH_TEMPLATES[0];
}

function getResearchSchemaOrderedKeys(tpl) {
  const schema = getResearchSchema(tpl);
  const keys = [];
  const collect = (list) => {
    (list || []).forEach(f => {
      if (f.type === 'input_rating') {
        keys.push(f.key, f.ratingKey);
      } else if (f.type === 'split_textareas') {
        (f.items || []).forEach(sub => keys.push(sub.key));
      } else {
        keys.push(f.key);
      }
    });
  };
  collect(schema.leftFields);
  collect(schema.rightFields);
  return keys;
}

function parseResearchRatingNumber(rawVal) {
  const s = String(rawVal || '').trim();
  if (!s) return 0;
  const numMatch = s.match(/([1-5])/);
  if (numMatch) return parseInt(numMatch[1], 10);
  const starCount = (s.match(/★/g) || []).length;
  return Math.min(5, Math.max(0, starCount));
}

function formatResearchRatingText(score) {
  const n = Math.min(5, Math.max(0, parseInt(score, 10) || 0));
  if (!n) return '';
  return `${'★'.repeat(n)}${'☆'.repeat(5 - n)} (${n}점)`;
}

function parseResearchHashtags(raw) {
  const s = String(raw || '').trim();
  if (!s) return [];
  if (s.includes('#')) {
    return s
      .split('#')
      .map(tok => tok.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  }
  if (s.includes(',')) {
    return s
      .split(',')
      .map(tok => tok.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  }
  return [s.replace(/\s+/g, ' ').trim()];
}

function extractInputResearchHashtags(rawInput) {
  const s = String(rawInput || '').trim();
  if (!s) return [];
  if (s.includes('#')) {
    return s
      .split('#')
      .map(tok => tok.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  }
  const single = s.replace(/\s+/g, ' ').trim();
  return single ? [single] : [];
}

function formatResearchHashtags(tags) {
  return (tags || [])
    .map(t => String(t || '').replace(/^#+/, '').replace(/#/g, '').replace(/\s+/g, ' ').trim())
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
    if (RATING_RESEARCH_KEYS.has(currentKey)) {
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
      if (ALL_KNOWN_RESEARCH_KEYS.has(rawKey)) {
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
    if (RATING_RESEARCH_KEYS.has(key)) {
      const formatted = formatResearchRatingText(valStr);
      if (formatted) blocks.push({ inline: true, text: `[${key}] ${formatted}` });
    } else if (SINGLE_LINE_RESEARCH_KEYS.has(key) && !valStr.includes('\n')) {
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
    if (!used.has(k) && ALL_KNOWN_RESEARCH_KEYS.has(k)) {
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
  if (!note) return null;
  const aName = String(note.area || '').trim();
  if (!aName) return null;
  return areaByName.get(aName) || null;
}

function getEffectiveResearchTemplate(note, areaByName) {
  const areaObj = getResearchNoteAreaObj(note, areaByName);
  if (areaObj && areaObj.template) return safeNormalizeResearchTemplate(areaObj.template);
  return safeNormalizeResearchTemplate(note?.template);
}

function getResearchAreaColor(areaObj, tplFallback) {
  const fallback = safeNormalizeResearchTemplate(tplFallback) === '도서' ? '#D97736' : '#2E8B7E';
  const raw = areaObj?.color;
  if (raw && (isHexColor(raw) || Object.prototype.hasOwnProperty.call(NAMED_COLOR_HEX, raw))) return raw;
  return fallback;
}

function getResearchNoteFields(note, tpl) {
  if (note && note.fields && typeof note.fields === 'object' && !Array.isArray(note.fields)) {
    return { ...note.fields };
  }
  return parseResearchNoteData(tpl, note?.body || '');
}

function applyResearchNoteFields(note, tpl, data) {
  const clean = {};
  Object.entries(data || {}).forEach(([k, v]) => {
    const valStr = String(v ?? '');
    if (valStr !== '') clean[k] = valStr;
  });
  note.template = tpl;
  note.fields = clean;
  note.body = serializeResearchNoteData(tpl, clean);
}

function renderResearchRatingStars(noteId, ratingKey, score) {
  const cur = parseInt(score, 10) || 0;
  return `
    <div class="flex items-center gap-0.5 bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 h-[32px] shrink-0">
      ${[1, 2, 3, 4, 5].map(num => `
        <button type="button"
          onclick="setResearchFieldRating('${escJs(noteId)}', '${escJs(ratingKey)}', ${num})"
          title="${esc(ratingKey)} ${num}점 (다시 누르면 해제)"
          class="text-[14px] leading-none px-[1px] cursor-pointer transition-transform hover:scale-110 ${num <= cur ? 'text-[#D4A738]' : 'text-[#D8D3C8] hover:text-[#D4A738]/70'}">
          ★
        </button>
      `).join('')}
    </div>
  `;
}

function renderResearchFieldListHtml(noteId, fields, data) {
  return (fields || []).map(f => {
    if (f.type === 'input') {
      return `
        <div class="shrink-0 space-y-1">
          <label class="block text-[11px] font-bold text-[#4C6B66]">${esc(f.label)}</label>
          <input id="res-field-${esc(f.key)}" type="text" value="${esc(data[f.key] || '')}"
            oninput="updateResearchField('${escJs(noteId)}', '${escJs(f.key)}', this.value)"
            placeholder="${esc(f.placeholder || '')}"
            class="w-full h-[32px] text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 text-[#2C2B28] focus:outline-none focus:border-[#2E8B7E]" />
        </div>
      `;
    }

    if (f.type === 'input_rating') {
      return `
        <div class="shrink-0 space-y-1">
          <label class="block text-[11px] font-bold text-[#4C6B66]">${esc(f.label)}</label>
          <div class="flex items-center gap-1.5">
            <input id="res-field-${esc(f.key)}" type="text" value="${esc(data[f.key] || '')}"
              oninput="updateResearchField('${escJs(noteId)}', '${escJs(f.key)}', this.value)"
              placeholder="${esc(f.placeholder || '')}"
              class="flex-1 min-w-0 h-[32px] text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 text-[#2C2B28] focus:outline-none focus:border-[#2E8B7E]" />
            ${renderResearchRatingStars(noteId, f.ratingKey, data[f.ratingKey])}
          </div>
        </div>
      `;
    }

    if (f.type === 'textarea_fixed') {
      return `
        <div class="shrink-0 flex flex-col">
          <label class="block text-[11px] font-bold text-[#4C6B66] mb-1 shrink-0">${esc(f.label)}</label>
          <textarea id="res-field-${esc(f.key)}"
            oninput="updateResearchField('${escJs(noteId)}', '${escJs(f.key)}', this.value)"
            placeholder="${esc(f.placeholder || '')}"
            class="w-full ${f.heightCls || 'h-[76px]'} resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#2E8B7E] paper-scroll">${esc(data[f.key] || '')}</textarea>
        </div>
      `;
    }

    if (f.type === 'hashtags') {
      const tags = parseResearchHashtags(data[f.key]);
      const boxHeightCls = f.heightCls || 'min-h-[40px] max-h-[68px]';
      return `
        <div class="shrink-0 space-y-1">
          <label class="block text-[11px] font-bold text-[#4C6B66]">${esc(f.label)}</label>
          <div onclick="document.getElementById('res-hash-input')?.focus()"
            class="${boxHeightCls} overflow-y-auto paper-scroll p-1.5 rounded-lg bg-[#FCFBF7] border border-[#E5E0D5] focus-within:border-[#2E8B7E] flex flex-wrap content-start items-start gap-1 cursor-text">
            ${tags.map((t, tIdx) => `
              <button type="button" onclick="event.stopPropagation(); removeResearchHashtag('${escJs(noteId)}', '${escJs(f.key)}', ${tIdx})" title="클릭하여 삭제"
                class="group inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#DFF3EF] text-[#1D544C] border border-[#A8DCD2] hover:bg-[#FCEAE8] hover:text-[#A8322B] hover:border-[#F2C8C4] transition-colors cursor-pointer">
                <span>#${esc(t)}</span>
                <span class="text-[8.5px] opacity-60 group-hover:opacity-100">✕</span>
              </button>
            `).join('')}
            <input id="res-hash-input" type="text"
              onkeydown="handleResearchHashtagKey(event, '${escJs(noteId)}', '${escJs(f.key)}')"
              placeholder="${tags.length === 0 ? esc(f.placeholder) : '+ 키워드 입력 후 Enter...'}"
              class="min-w-[120px] flex-1 bg-transparent text-xs text-[#2C2B28] placeholder-[#99948B] px-1 py-0.5 focus:outline-none" />
          </div>
        </div>
      `;
    }

    if (f.type === 'split_textareas') {
      return `
        <div style="flex: ${f.pct || 1} 1 0%;${f.minH ? ` min-height: ${f.minH}px;` : ' min-height: 0;'}" class="grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-hidden">
          ${(f.items || []).map(sub => `
            <div class="flex flex-col min-h-0 min-w-0 overflow-hidden">
              <label class="block text-[11px] font-bold text-[#4C6B66] mb-1 shrink-0">${esc(sub.label)}</label>
              <textarea id="res-field-${esc(sub.key)}"
                oninput="updateResearchField('${escJs(noteId)}', '${escJs(sub.key)}', this.value)"
                placeholder="${esc(sub.placeholder || '')}"
                class="flex-1 w-full h-full min-h-0 resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2 text-[#2C2B28] focus:outline-none focus:border-[#2E8B7E] paper-scroll">${esc(data[sub.key] || '')}</textarea>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (f.type === 'textarea') {
      return `
        <div style="flex: ${f.pct || 1} 1 0%;${f.minH ? ` min-height: ${f.minH}px;` : ' min-height: 0;'}" class="flex flex-col overflow-hidden">
          <label class="block text-[11px] font-bold text-[#4C6B66] mb-1 shrink-0">${esc(f.label)}</label>
          <textarea id="res-field-${esc(f.key)}"
            oninput="updateResearchField('${escJs(noteId)}', '${escJs(f.key)}', this.value)"
            placeholder="${esc(f.placeholder || '')}"
            class="flex-1 w-full h-full min-h-0 resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#2E8B7E] paper-scroll">${esc(data[f.key] || '')}</textarea>
        </div>
      `;
    }

    return '';
  }).join('');
}

function renderResearch() {
  if (!Array.isArray(state.researchNotes)) state.researchNotes = [];
  state.researchAreas = safeNormalizeResearchAreas(state.researchAreas);
  const areas = state.researchAreas;
  const areaById = new Map(areas.map(a => [a.id, a]));
  const areaByName = new Map(areas.map(a => [a.name, a]));

  const selAreaId = typeof state.selectedResearchAreaId === 'string' ? state.selectedResearchAreaId : '';
  const isUnassigned = selAreaId === '__UNASSIGNED__';
  const activeArea = (!isUnassigned && selAreaId) ? (areaById.get(selAreaId) || null) : null;
  if (selAreaId && !isUnassigned && !activeArea) {
    state.selectedResearchAreaId = '';
  }

  // Count notes per area
  const areaCountMap = {};
  let unassignedCount = 0;
  state.researchNotes.forEach(n => {
    const aObj = getResearchNoteAreaObj(n, areaByName);
    if (aObj) areaCountMap[aObj.id] = (areaCountMap[aObj.id] || 0) + 1;
    else unassignedCount++;
  });

  // Search query, filtered & sorted notes
  const q = String(state.researchSearchQuery || '').trim().toLowerCase();
  const sortOrder = safeNormalizeResearchSortOrder(state.researchSortOrder);
  const filteredNotes = sortResearchNotes(state.researchNotes.filter(n => {
    const aObj = getResearchNoteAreaObj(n, areaByName);
    if (isUnassigned) {
      if (aObj) return false;
    } else if (activeArea) {
      if (!aObj || aObj.id !== activeArea.id) return false;
    }
    if (q) {
      const fieldsHay = (n.fields && typeof n.fields === 'object') ? Object.values(n.fields).join(' ') : ''; const hay = `${n.title || ''} ${n.area || ''} ${fieldsHay} ${n.body || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }), sortOrder);

  let selectedNote = state.researchNotes.find(n => n.id === state.selectedResearchNoteId) || null;
  if (!selectedNote && filteredNotes.length > 0) {
    selectedNote = filteredNotes[0];
    state.selectedResearchNoteId = selectedNote.id;
  } else if (!selectedNote && state.researchNotes.length > 0) {
    selectedNote = state.researchNotes[0];
    state.selectedResearchNoteId = selectedNote.id;
  }

  // =========================================================================
  // COL 1 (13%): 연구 영역 목록 (영역당 1개 고정 템플릿 · 드래그 순서 변경)
  // =========================================================================
  const col1 = `
    <section class="w-full lg:w-[13%] lg:h-full p-2.5 sm:p-3 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 lg:overflow-hidden min-w-0">
      <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-1 shrink-0">
        <h2 class="text-sm font-bold text-[#1D544C] truncate">연구 영역</h2>
        <button type="button" onclick="toggleResearchAreaAddForm()"
          title="새 연구 영역 추가"
          class="px-1.5 py-0.5 rounded-md bg-[#E7F6F3] hover:bg-[#D5EFEA] border border-[#A8DCD2] text-[10.5px] font-bold text-[#1D544C] cursor-pointer shrink-0">
          ${researchAreaAddOpen ? '닫기' : '+ 추가'}
        </button>
      </div>

      ${researchAreaAddOpen ? `
        <form onsubmit="submitQuickResearchArea(event)" class="bg-white border border-[#4D9E91] rounded-lg p-2 space-y-1.5 shrink-0 fade-quick">
          <input id="ra-quick-name" type="text" required placeholder="예: 세계사_수업설계"
            class="w-full text-[11px] bg-[#FCFBF7] border border-[#E5E0D5] rounded px-2 py-1 text-[#2C2B28] focus:outline-none focus:border-[#2E8B7E]" />
          <div class="grid grid-cols-2 gap-1">
            ${RESEARCH_TEMPLATES.map(t => `
              <button type="button" onclick="pickNewResearchAreaTemplate('${t.id}')"
                class="py-1 rounded text-[10px] font-bold border cursor-pointer transition-all ${researchNewAreaTemplate === t.id ? 'bg-[#1D544C] text-white border-[#1D544C]' : 'bg-[#FCFBF7] text-[#5E5A53] border-[#E5E0D5] hover:bg-[#F2EFE8]'}">
                ${t.label}
              </button>
            `).join('')}
          </div>
          <div class="flex items-center justify-between gap-1 pt-0.5">
            <label class="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5E5A53] cursor-pointer">
              <input id="ra-quick-color" type="color" value="${getColorDotHex(researchNewAreaColor)}"
                oninput="researchNewAreaColor = normalizeHexColor(this.value)"
                class="diary-color-input w-5 h-5" />
              <span>색상</span>
            </label>
            <div class="flex items-center gap-1">
              <button type="button" onclick="toggleResearchAreaAddForm()" class="px-1.5 py-0.5 rounded text-[10px] text-[#6B6760] hover:bg-[#F2EFE8] cursor-pointer">취소</button>
              <button type="submit" class="px-2 py-0.5 rounded bg-[#1D544C] text-white text-[10px] font-semibold cursor-pointer">추가</button>
            </div>
          </div>
        </form>
      ` : ''}

      <!-- 전체 / 미배정 -->
      <div class="grid grid-cols-2 gap-1 shrink-0">
        <button type="button" onclick="selectResearchArea('')"
          class="px-1.5 py-1 rounded-lg border text-[10.5px] font-bold text-center cursor-pointer transition-colors truncate ${(!isUnassigned && !activeArea) ? 'bg-[#1D544C] text-white border-[#1D544C]' : 'bg-white text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
          전체 <span class="font-normal opacity-75">${state.researchNotes.length}</span>
        </button>
        <button type="button" onclick="selectResearchArea('__UNASSIGNED__')"
          class="px-1.5 py-1 rounded-lg border text-[10.5px] font-bold text-center cursor-pointer transition-colors truncate ${isUnassigned ? 'bg-[#1D544C] text-white border-[#1D544C]' : 'bg-white text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
          미배정 <span class="font-normal opacity-75">${unassignedCount}</span>
        </button>
      </div>

      <!-- Reorderable Area List -->
      <div data-scroll-key="research-areas-list" class="flex-1 min-h-[120px] lg:min-h-0 overflow-y-auto paper-scroll space-y-1 pr-0.5">
        ${areas.length === 0
          ? `<div class="p-3 text-center text-[10.5px] text-[#99948B] bg-white/70 border border-dashed border-[#E5E0D5] rounded-lg leading-relaxed">상단 '+ 추가'로<br/>연구 영역을<br/>만들어보세요</div>`
          : areas.map(a => {
            const isSel = activeArea && activeArea.id === a.id;
            const cnt = areaCountMap[a.id] || 0;
            const tplMeta = getResearchTemplateMeta(a.template);
            const areaDotHex = getColorDotHex(getResearchAreaColor(a, a.template));
            return `
              <div draggable="true"
                ondragstart="handleResearchAreaDragStart(event, '${escJs(a.id)}')"
                ondragover="handleResearchAreaDragOver(event, '${escJs(a.id)}')"
                ondragleave="handleResearchAreaDragLeave(event)"
                ondrop="handleResearchAreaDrop(event, '${escJs(a.id)}')"
                ondragend="handleResearchAreaDragEnd()"
                onclick="selectResearchArea('${escJs(a.id)}')"
                title="${esc(a.name)} [${tplMeta.label}] (${cnt}건) — 클릭: 보기 / 드래그: 순서 변경"
                class="ra-drag-item group px-2 py-1.5 rounded-lg border cursor-grab active:cursor-grabbing transition-all flex items-center justify-between gap-1 min-w-0 ${isSel ? 'res-area-active shadow-xs' : 'bg-white border-[#E5E0D5] text-[#2C2B28] hover:bg-[#FAF9F5]'}">
                <div class="flex items-center gap-1 min-w-0 flex-1">
                  <span class="text-[9.5px] text-[#C0BAB0] group-hover:text-[#6B6760] select-none shrink-0 leading-none">⋮⋮</span>
                  <span class="w-2 h-2 rounded-full shrink-0" style="background-color:${areaDotHex}"></span>
                  <span class="text-[11px] truncate ${isSel ? 'font-bold' : 'font-medium'}">${esc(a.name)}</span>
                </div>
                <div class="flex items-center gap-0.5 shrink-0">
                  <span class="text-[10px] font-semibold ${isSel ? 'text-[#1D544C]/80' : 'text-[#8C867C]'}">${cnt}</span>
                  <button type="button" onclick="event.stopPropagation(); openResearchAreaEditModal('${escJs(a.id)}')" title="영역 편집 · 삭제"
                    class="opacity-0 group-hover:opacity-100 px-0.5 rounded text-[10px] text-[#6B6760] hover:text-[#1D544C] hover:bg-white cursor-pointer">✎</button>
                </div>
              </div>
            `;
          }).join('')
        }
      </div>

      <!-- Subtle Legend -->
      <div class="pt-1.5 border-t border-[#EFECE4] flex items-center justify-center gap-2.5 text-[9.5px] text-[#8C867C] shrink-0">
        ${RESEARCH_TEMPLATES.map(t => `
          <span class="inline-flex items-center gap-1">
            <span class="w-2 h-2 rounded-full" style="background-color:${t.dotColor}"></span>
            <span>${t.label}</span>
          </span>
        `).join('')}
      </div>
    </section>
  `;

  // =========================================================================
  // COL 2 (23%): 연구 아카이브 (1열 컴팩트 리스트 · 검색 · 고정 템플릿 빠른 추가)
  // =========================================================================
  const quickTpl = activeArea ? safeNormalizeResearchTemplate(activeArea.template) : safeNormalizeResearchTemplate(researchQuickAddTemplate);
  const quickTplMeta = getResearchTemplateMeta(quickTpl);
  const quickSchema = getResearchSchema(quickTpl);
  const archiveTitle = activeArea ? activeArea.name : (isUnassigned ? '미배정 연구' : '전체 연구');

  const col2 = `
    <section class="w-full lg:w-[23%] lg:h-full p-2.5 sm:p-3 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 lg:overflow-hidden min-w-0">
      <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-1.5 shrink-0">
        <div class="flex items-center gap-1.5 min-w-0">
          <h2 class="text-sm font-bold text-[#1D544C] truncate">${esc(archiveTitle)}</h2>
          ${activeArea ? `<span class="text-[9.5px] font-bold px-1.5 py-[1px] rounded shrink-0 ${quickTplMeta.badgeCls}">${quickTplMeta.label}</span>` : ''}
        </div>
        <span class="text-[10.5px] font-semibold text-[#8C867C] shrink-0">${filteredNotes.length}건</span>
      </div>

      <!-- Search Bar -->
      <div class="relative shrink-0">
        <input id="res-search-input" type="text" value="${esc(state.researchSearchQuery || '')}"
          oninput="setResearchSearchQuery(this.value)"
          placeholder="단원명 · 대단원 · 저자 · 키워드 검색..."
          class="w-full text-[11px] bg-white border border-[#E5E0D5] rounded-lg pl-2.5 pr-6 py-1.5 text-[#2C2B28] placeholder-[#99948B] focus:outline-none focus:border-[#2E8B7E]" />
        ${state.researchSearchQuery ? `
          <button type="button" onclick="setResearchSearchQuery('')" title="검색어 지우기"
            class="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10.5px] text-[#8C867C] hover:text-[#2C2B28] px-1 cursor-pointer">✕</button>
        ` : ''}
      </div>

      <!-- Sort Controls: ㄱㄴㄷ순 / 역순 / 최신순 -->
      <div class="flex items-center justify-between gap-1.5 shrink-0">
        <span class="text-[10px] font-semibold text-[#8C867C]">정렬</span>
        <div class="inline-flex items-center bg-[#F2EFE8] p-0.5 rounded-lg border border-[#E5E0D5]">
          <button type="button" onclick="setResearchSortOrder('title_asc')" title="제목 가나다순(숫자 자연 정렬)"
            class="px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-colors ${sortOrder === 'title_asc' ? 'bg-[#1D544C] text-white shadow-xs' : 'text-[#5E5A53] hover:text-[#1D544C]'}">
            ㄱㄴㄷ ↑
          </button>
          <button type="button" onclick="setResearchSortOrder('title_desc')" title="제목 가나다 역순"
            class="px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-colors ${sortOrder === 'title_desc' ? 'bg-[#1D544C] text-white shadow-xs' : 'text-[#5E5A53] hover:text-[#1D544C]'}">
            역순 ↓
          </button>
          <button type="button" onclick="setResearchSortOrder('date_desc')" title="날짜 최신순"
            class="px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-colors ${sortOrder === 'date_desc' ? 'bg-[#1D544C] text-white shadow-xs' : 'text-[#5E5A53] hover:text-[#1D544C]'}">
            최신
          </button>
        </div>
      </div>

      <!-- Quick Add Form -->
      <form onsubmit="addQuickResearchNote(event)" class="bg-white border border-[#E5E0D5] rounded-xl p-1.5 flex items-center gap-1.5 shrink-0">
        ${activeArea ? `
          <span class="text-[10px] font-bold px-1.5 py-1 rounded-md shrink-0 ${quickTplMeta.badgeCls}" title="[${esc(activeArea.name)}] 고정 양식">${quickTplMeta.label}</span>
        ` : `
          <button type="button" onclick="cycleQuickResearchTemplate()" title="클릭하여 새 연구 기록 양식 전환 (수업설계 ↔ 도서)"
            class="text-[10px] font-bold px-1.5 py-1 rounded-md shrink-0 cursor-pointer hover:opacity-85 transition-opacity ${quickTplMeta.badgeCls}">
            ${quickTplMeta.label}
          </button>
        `}
        <input id="res-quick-title" type="text" placeholder="${esc(quickSchema.titlePlaceholder)}"
          class="flex-1 min-w-0 text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1 focus:outline-none focus:border-[#2E8B7E]" />
        <button type="submit" class="px-2.5 py-1 rounded-lg bg-[#1D544C] hover:bg-[#153F39] text-white text-[11px] font-semibold cursor-pointer shrink-0">추가</button>
      </form>

      <!-- 1-Column Single-Line Compact List: 단원명 + 연구 영역(속성) -->
      <div data-scroll-key="research-notes-list" class="flex-1 min-h-[200px] lg:min-h-0 overflow-y-auto paper-scroll space-y-1 pr-0.5">
        ${filteredNotes.length === 0
          ? `<div class="p-6 text-center text-xs text-[#99948B] bg-white border border-[#E5E0D5] rounded-xl">${q ? '검색 조건에 맞는 연구 노트가 없습니다.' : '등록된 연구 노트가 없습니다.'}</div>`
          : filteredNotes.map(n => {
            const isSel = selectedNote && selectedNote.id === n.id;
            const tpl = getEffectiveResearchTemplate(n, areaByName);
            const aObj = getResearchNoteAreaObj(n, areaByName);
            const areaCol = getResearchAreaColor(aObj, tpl);
            const areaBadge = getColorBadgeAttrs(areaCol);
            const areaLabel = String(n.area || '').trim();

            return `
              <div onclick="selectResearchNote('${escJs(n.id)}')"
                title="${esc(n.title + (areaLabel ? ' · ' + areaLabel : ' · 미배정'))}"
                class="px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-1.5 min-w-0 ${isSel ? 'res-note-active shadow-xs' : 'bg-white border-[#E5E0D5] hover:bg-[#FAF9F5]'}">
                <div class="flex items-center gap-1.5 min-w-0 flex-1">
                  <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background-color:${areaBadge.dotHex}"></span>
                  <span class="text-xs font-bold truncate ${isSel ? 'text-[#174942]' : 'text-[#2C2B28]'}">${esc(n.title)}</span>
                </div>
                ${areaLabel
                  ? `<span style="${areaBadge.style}" class="px-1.5 py-[1px] rounded text-[9.5px] font-bold shrink-0 max-w-[44%] truncate ${areaBadge.cls}">${esc(areaLabel)}</span>`
                  : `<span class="px-1.5 py-[1px] rounded text-[9.5px] font-semibold shrink-0 bg-[#F2EFEA] text-[#8C867C]">미배정</span>`
                }
              </div>
            `;
          }).join('')
        }
      </div>
    </section>
  `;

  // =========================================================================
  // COL 3 (64%): 전용 연구 노트 (2열 분할: 좌 45% : 우 55%, 텍스트 전용)
  // =========================================================================
  let col3Inner = '';
  if (!selectedNote) {
    col3Inner = `
      <div class="flex-1 bg-white border border-[#E5E0D5] rounded-xl p-6 flex flex-col items-center justify-center text-center gap-2 text-xs text-[#99948B]">
        <div class="text-sm font-bold text-[#1D544C]">연구 노트를 선택하거나 새로 추가해 보세요</div>
        <div>좌측에서 영역(예: 세계사_수업설계, 세계사_도서)을 만들고 가운데 목록에서 새 기록을 추가하면 2열 전용 연구 노트가 열립니다.</div>
      </div>
    `;
  } else {
    const noteAreaObj = getResearchNoteAreaObj(selectedNote, areaByName);
    const noteTpl = getEffectiveResearchTemplate(selectedNote, areaByName);
    const tplMeta = getResearchTemplateMeta(noteTpl);
    const schema = getResearchSchema(noteTpl);
    const data = getResearchNoteFields(selectedNote, noteTpl);

    col3Inner = `
      <div class="flex-1 min-h-[520px] lg:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-3 sm:p-3.5 flex flex-col gap-2.5 overflow-hidden">
        <!-- Compact Header Meta Bar: Area Selector + Fixed Template Badge + Date -->
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFECE4] shrink-0">
          <div class="flex items-center gap-1.5 min-w-0">
            <select onchange="assignSelectedResearchNoteArea('${escJs(selectedNote.id)}', this.value)"
              title="이 연구 노트가 속할 영역 선택 (영역의 고정 양식으로 자동 전환됩니다)"
              class="text-xs font-bold bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1 text-[#1D544C] focus:outline-none focus:border-[#2E8B7E] cursor-pointer max-w-[200px]">
              <option value="" ${!noteAreaObj ? 'selected' : ''}>미배정</option>
              ${areas.map(a => `<option value="${esc(a.name)}" ${noteAreaObj && noteAreaObj.id === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
            </select>

            ${noteAreaObj ? `
              <span class="px-2 py-1 rounded-lg text-[10.5px] font-bold shrink-0 ${tplMeta.badgeCls}" title="영역 [${esc(noteAreaObj.name)}]의 고정 템플릿">
                ${tplMeta.label} 양식
              </span>
            ` : `
              <button type="button" onclick="toggleUnassignedResearchTemplate('${escJs(selectedNote.id)}')"
                title="미배정 상태에서는 클릭하여 양식을 전환할 수 있습니다 (수업설계 ↔ 도서)"
                class="px-2 py-1 rounded-lg text-[10.5px] font-bold shrink-0 cursor-pointer hover:opacity-85 transition-opacity ${tplMeta.badgeCls}">
                ${tplMeta.label} 양식 ⇄
              </button>
            `}
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <input type="date" value="${selectedNote.date || TODAY_STR}"
              onchange="updateSelectedResearchNoteMeta('${escJs(selectedNote.id)}', 'date', this.value, true)"
              class="text-[11px] bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1 text-[#4E4A43] focus:outline-none focus:border-[#2E8B7E]" />
          </div>
        </div>

        <!-- 2-COLUMN RESEARCH WORKSPACE (Left 45% : Right 55%) -->
        <div class="flex-1 min-h-0 flex flex-col lg:flex-row gap-3 overflow-y-auto lg:overflow-hidden paper-scroll">
          <!-- LEFT COLUMN (45%): Title + Curriculum / Book Structure -->
          <div data-scroll-key="research-left-col" class="w-full lg:w-[45%] flex flex-col gap-2 min-h-[340px] lg:min-h-0 lg:overflow-y-auto paper-scroll lg:pr-2.5 lg:border-r border-[#EFECE4]">
            <div class="shrink-0 space-y-1">
              <label class="block text-[11px] font-bold text-[#1D544C]">${esc(schema.titleLabel)}</label>
              <input id="res-detail-title" type="text" value="${esc(selectedNote.title)}"
                oninput="updateSelectedResearchNoteMeta('${escJs(selectedNote.id)}', 'title', this.value, false)"
                onchange="updateSelectedResearchNoteMeta('${escJs(selectedNote.id)}', 'title', this.value, true)"
                placeholder="${esc(schema.titlePlaceholder)}"
                class="w-full h-[34px] text-sm font-bold text-[#174942] bg-[#F5FBF9] border border-[#BFE2DC] rounded-lg px-2.5 focus:outline-none focus:border-[#2E8B7E]" />
            </div>

            ${renderResearchFieldListHtml(selectedNote.id, schema.leftFields, data)}
          </div>

          <!-- RIGHT COLUMN (55%): Lesson Implementation / Book Reflection & Curriculum Link -->
          <div class="w-full lg:w-[55%] flex flex-col gap-2 min-h-[340px] lg:min-h-0 lg:overflow-hidden">
            ${renderResearchFieldListHtml(selectedNote.id, schema.rightFields, data)}
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="flex items-center justify-between gap-2 shrink-0 pt-1.5 border-t border-[#EFECE4]">
          <span class="text-[10.5px] text-[#99948B]">입력 즉시 자동 저장 · 구글 드라이브(research.json) 연동</span>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="deleteSelectedResearchNote('${escJs(selectedNote.id)}')"
              class="px-3 py-1 rounded-lg text-[11px] font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>
            <button type="button" onclick="saveToastResearchNoteDetail('${escJs(selectedNote.id)}')"
              class="px-4 py-1 rounded-lg bg-[#1D544C] hover:bg-[#153F39] text-white text-[11px] font-semibold cursor-pointer">저장</button>
          </div>
        </div>
      </div>
    `;
  }

  const col3 = `
    <section class="w-full lg:w-[64%] lg:h-full p-2.5 sm:p-3 flex flex-col lg:overflow-hidden min-w-0">
      ${col3Inner}
    </section>
  `;

  return `
    <div data-scroll-key="research-root" class="flex-1 flex flex-col lg:flex-row min-w-0 h-full overflow-y-auto lg:overflow-hidden paper-scroll">
      ${col1}${col2}${col3}
    </div>
  `;
}

// =========================================================================
// RESEARCH AREA CRUD, DRAG REORDERING & NOTION SYNC
// =========================================================================
function toggleResearchAreaAddForm() {
  researchAreaAddOpen = !researchAreaAddOpen;
  renderAll();
  if (researchAreaAddOpen) {
    requestAnimationFrame(() => document.getElementById('ra-quick-name')?.focus());
  }
}

function pickNewResearchAreaTemplate(tplId) {
  researchNewAreaTemplate = safeNormalizeResearchTemplate(tplId);
  researchNewAreaColor = researchNewAreaTemplate === '도서' ? '#D97736' : '#2E8B7E';
  renderAll();
  requestAnimationFrame(() => document.getElementById('ra-quick-name')?.focus());
}

async function syncResearchAreasToDrive(extraPayload = {}) {
  if (!isLiveMode()) return;
  const areas = safeNormalizeResearchAreas(state.researchAreas);
  try {
    const res = await callGasApi('syncResearchAreas', {
      areas: areas.map(a => ({ id: a.id, name: a.name, template: a.template, color: getResearchAreaColor(a, a.template) })),
      ...extraPayload,
    });
    if (res && Array.isArray(res.researchAreas)) {
      const serverByName = new Map(res.researchAreas.map(a => [a.name, a]));
      const oldToNewId = new Map();
      const updated = [];
      const seen = new Set();
      state.researchAreas.forEach(localA => {
        const srv = serverByName.get(localA.name);
        if (srv && !seen.has(srv.name)) {
          if (localA.id !== srv.id) oldToNewId.set(localA.id, srv.id);
          updated.push({ id: srv.id, name: srv.name, template: localA.template, color: getResearchAreaColor(localA, localA.template) });
          seen.add(srv.name);
        }
      });
      res.researchAreas.forEach(srv => {
        if (!seen.has(srv.name)) {
          const _t = safeNormalizeResearchTemplate(srv.template || inferResearchTemplateFromAreaName(srv.name));
          updated.push({
            id: srv.id,
            name: srv.name,
            template: _t,
            color: getResearchAreaColor(srv, _t),
          });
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
    console.error('드라이브 연구 영역 저장 실패:', err);
    showToast('드라이브 연구 영역 저장 실패: ' + err.message, true);
  }
}

function submitQuickResearchArea(e) {
  e.preventDefault();
  const inp = document.getElementById('ra-quick-name');
  const name = (inp?.value || '').trim();
  if (!name) return;

  state.researchAreas = safeNormalizeResearchAreas(state.researchAreas);
  if (state.researchAreas.some(a => a.name === name)) {
    showToast('이미 같은 이름의 연구 영역이 있습니다', true);
    return;
  }

  const prevAreas = deepClone(state.researchAreas);
  const prevSelId = state.selectedResearchAreaId;
  const tpl = safeNormalizeResearchTemplate(researchNewAreaTemplate);
  const colInp = document.getElementById('ra-quick-color'); const colVal = colInp ? normalizeHexColor(colInp.value) : researchNewAreaColor; const newArea = { id: 'ra-' + Date.now(), name, template: tpl, color: colVal };
  state.researchAreas.unshift(newArea);
  state.selectedResearchAreaId = newArea.id;
  researchAreaAddOpen = false;
  const nextAreas = deepClone(state.researchAreas);

  saveState(`연구 영역 [${name}] (${tpl}) 추가됨`);
  syncAuxStateDebounced();
  renderAll();
  syncResearchAreasToDrive();

  pushUndoEntry({
    label: `연구 영역 [${name}] 추가`,
    undo: () => {
      state.researchAreas = deepClone(prevAreas);
      state.selectedResearchAreaId = prevSelId;
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncResearchAreasToDrive({ deletedName: name });
    },
    redo: () => {
      state.researchAreas = deepClone(nextAreas);
      state.selectedResearchAreaId = newArea.id;
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncResearchAreasToDrive();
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
  const activeArea = (!isUnassigned && state.selectedResearchAreaId) ? (areaById.get(state.selectedResearchAreaId) || null) : null;

  const matched = sortResearchNotes((state.researchNotes || []).filter(n => {
    const aObj = getResearchNoteAreaObj(n, areaByName);
    if (isUnassigned) return !aObj;
    if (activeArea) return Boolean(aObj && aObj.id === activeArea.id);
    return true;
  }), safeNormalizeResearchSortOrder(state.researchSortOrder));

  if (matched.length > 0 && !matched.some(n => n.id === state.selectedResearchNoteId)) {
    state.selectedResearchNoteId = matched[0].id;
  }
  saveState();
  renderAll();
}

function openResearchAreaEditModal(areaId) {
  const area = safeNormalizeResearchAreas(state.researchAreas).find(a => a.id === areaId);
  if (!area) return;

  document.getElementById('modal-subtitle').textContent = '영역 이름이나 고정 템플릿을 변경할 수 있습니다. 삭제해도 내부 기록은 미배정으로 유지됩니다.';
  document.getElementById('modal-title').textContent = '연구 영역 편집';

  document.getElementById('modal-body').innerHTML = `
    <form id="res-area-edit-form" onsubmit="saveResearchAreaEditModal(event, '${escJs(area.id)}')" class="space-y-3">
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1">영역 이름</label>
        <input id="ra-edit-name" type="text" required value="${esc(area.name)}"
          placeholder="예: 세계사_수업설계, 세계사_도서"
          class="w-full text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#2E8B7E]" />
      </div>
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1.5">고정 템플릿</label>
        <input id="ra-edit-tpl" type="hidden" value="${esc(area.template)}" />
        <div class="grid grid-cols-2 gap-2">
          ${RESEARCH_TEMPLATES.map(t => `
            <button type="button" data-ra-tpl="${t.id}" onclick="pickEditResearchAreaTemplate('${t.id}')"
              class="ra-edit-tpl-btn py-2 rounded-lg text-xs font-bold border cursor-pointer transition-all ${area.template === t.id ? 'bg-[#1D544C] text-white border-[#1D544C]' : 'bg-white text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
              ${t.label}
            </button>
          `).join('')}
        </div>
      </div>
      <div>
        <div class="flex items-center justify-between mb-1.5">
          <label class="text-[11px] font-bold text-[#6B6760]">영역 색상</label>
          <label class="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[#1D544C] cursor-pointer">
            <input id="ra-edit-color-hex" type="color" value="${getColorDotHex(getResearchAreaColor(area, area.template))}"
              oninput="pickEditResearchAreaColor(this.value)"
              class="diary-color-input w-6 h-6" />
            <span id="ra-edit-color-label">${esc(getColorDotHex(getResearchAreaColor(area, area.template)))}</span>
          </label>
        </div>
        <input id="ra-edit-color" type="hidden" value="${esc(getResearchAreaColor(area, area.template))}" />
        <div class="grid grid-cols-5 gap-1.5">
          ${COLOR_PRESETS.map(c => {
            const b = getColorBadgeAttrs(c.id);
            const curCol = getResearchAreaColor(area, area.template);
            const isSel = String(curCol).toUpperCase() === String(c.id).toUpperCase();
            return `
              <button type="button" data-ra-color="${c.id}" onclick="pickEditResearchAreaColor('${c.id}')"
                style="${b.style}"
                class="ra-edit-color-btn px-2 py-1 rounded-lg text-[10.5px] font-bold text-center cursor-pointer transition-all ${b.cls} ${isSel ? 'ring-2 ring-[#1D544C]' : 'hover:opacity-85'}">
                ${c.label}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </form>
  `;

  document.getElementById('modal-footer').innerHTML = `
    <button type="button" onclick="deleteResearchArea('${escJs(area.id)}'); closeModal();" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>
    <div class="flex items-center gap-1.5">
      <button type="button" onclick="closeModal()" class="px-3 py-1.5 rounded-lg text-xs text-[#6B6760] hover:bg-[#EAE6DC] cursor-pointer">취소</button>
      <button type="button" onclick="document.getElementById('res-area-edit-form')?.requestSubmit()" class="px-3.5 py-1.5 rounded-lg bg-[#1D544C] text-white text-xs font-semibold cursor-pointer">저장</button>
    </div>
  `;

  showModal();
  setTimeout(() => {
    const el = document.getElementById('ra-edit-name');
    if (el) { el.focus(); el.select(); }
  }, 40);
}

function pickEditResearchAreaTemplate(tplId) {
  const clean = safeNormalizeResearchTemplate(tplId);
  const hidden = document.getElementById('ra-edit-tpl');
  if (hidden) hidden.value = clean;
  document.querySelectorAll('.ra-edit-tpl-btn').forEach(btn => {
    const isSel = btn.getAttribute('data-ra-tpl') === clean;
    btn.className = `ra-edit-tpl-btn py-2 rounded-lg text-xs font-bold border cursor-pointer transition-all ${isSel ? 'bg-[#1D544C] text-white border-[#1D544C]' : 'bg-white text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F6F4EE]'}`;
  });
}

function pickEditResearchAreaColor(colorVal) {
  const clean = isHexColor(colorVal) ? normalizeHexColor(colorVal) : colorVal;
  const hidden = document.getElementById('ra-edit-color');
  if (hidden) hidden.value = clean;
  const hexInp = document.getElementById('ra-edit-color-hex');
  if (hexInp) hexInp.value = getColorDotHex(clean);
  const lbl = document.getElementById('ra-edit-color-label');
  if (lbl) lbl.textContent = getColorDotHex(clean);
  document.querySelectorAll('.ra-edit-color-btn').forEach(btn => {
    const isSel = String(btn.getAttribute('data-ra-color') || '').toUpperCase() === String(clean || '').toUpperCase();
    btn.classList.toggle('ring-2', isSel);
    btn.classList.toggle('ring-[#1D544C]', isSel);
  });
}

function saveResearchAreaEditModal(e, areaId) {
  e.preventDefault();
  const nextName = (document.getElementById('ra-edit-name')?.value || '').trim();
  const nextTpl = safeNormalizeResearchTemplate(document.getElementById('ra-edit-tpl')?.value);
  const nextColor = document.getElementById('ra-edit-color')?.value || (nextTpl === '도서' ? '#D97736' : '#2E8B7E');
  if (!nextName) return;

  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const target = areas.find(a => a.id === areaId);
  if (!target) return;
  if (target.name !== nextName && areas.some(a => a.id !== areaId && a.name === nextName)) {
    showToast('이미 같은 이름의 연구 영역이 있습니다', true);
    return;
  }

  const prevName = target.name;
  const prevTpl = target.template;
  const prevColor = getResearchAreaColor(target, prevTpl);
  if (prevName === nextName && prevTpl === nextTpl && prevColor === nextColor) {
    closeModal();
    return;
  }

  const prevAreas = deepClone(areas);
  target.name = nextName;
  target.template = nextTpl;
  target.color = nextColor;
  state.researchAreas = areas;

  const affectedNotes = [];
  state.researchNotes.forEach(n => {
    if (n.area === prevName) {
      n.area = nextName;
      n.template = nextTpl;
      affectedNotes.push(n);
    }
  });
  const nextAreas = deepClone(areas);

  closeModal();
  saveState('연구 영역이 수정되었습니다');
  syncAuxStateDebounced();
  renderAll();
  syncResearchAreasToDrive({
    renamed: prevName !== nextName ? { from: prevName, to: nextName } : null,
    templateChanged: prevTpl !== nextTpl ? { area: nextName, template: nextTpl } : null,
  });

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
      syncResearchAreasToDrive({
        renamed: prevName !== nextName ? { from: nextName, to: prevName } : null,
        templateChanged: prevTpl !== nextTpl ? { area: prevName, template: prevTpl } : null,
      });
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
      syncResearchAreasToDrive({
        renamed: prevName !== nextName ? { from: prevName, to: nextName } : null,
        templateChanged: prevTpl !== nextTpl ? { area: nextName, template: nextTpl } : null,
      });
    },
  });
}

function deleteResearchArea(areaId) {
  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const target = areas.find(a => a.id === areaId);
  if (!target) return;

  const prevAreas = deepClone(areas);
  const prevSelId = state.selectedResearchAreaId;
  const affectedNoteIds = state.researchNotes.filter(n => n.area === target.name).map(n => n.id);

  state.researchAreas = areas.filter(a => a.id !== areaId);
  state.researchNotes.forEach(n => {
    if (n.area === target.name) n.area = '';
  });
  if (state.selectedResearchAreaId === areaId) state.selectedResearchAreaId = '';

  const nextAreas = deepClone(state.researchAreas);
  saveState();
  syncAuxStateDebounced();
  renderAll();
  syncResearchAreasToDrive({ deletedName: target.name });

  const entryId = pushUndoEntry({
    label: `연구 영역 [${target.name}] 삭제`,
    undo: async () => {
      state.researchAreas = deepClone(prevAreas);
      state.selectedResearchAreaId = prevSelId;
      const affSet = new Set(affectedNoteIds);
      state.researchNotes.forEach(n => {
        if (affSet.has(n.id)) n.area = target.name;
      });
      saveState();
      syncAuxStateDebounced();
      renderAll();
      await syncResearchAreasToDrive();
      if (isLiveMode()) {
        for (const n of state.researchNotes) {
          if (affSet.has(n.id)) await pushResearchNoteUpdate(n);
        }
      }
    },
    redo: () => {
      state.researchAreas = deepClone(nextAreas);
      const affSet = new Set(affectedNoteIds);
      state.researchNotes.forEach(n => {
        if (affSet.has(n.id)) n.area = '';
      });
      if (state.selectedResearchAreaId === areaId) state.selectedResearchAreaId = '';
      saveState();
      syncAuxStateDebounced();
      renderAll();
      syncResearchAreasToDrive({ deletedName: target.name });
    },
  });

  showToast(`연구 영역 [${target.name}] 삭제됨 (기록은 미배정으로 이동)`, {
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
  saveState('연구 영역 순서가 변경되었습니다');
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
// RESEARCH NOTE CRUD, SEARCH, FIELD EDITORS & UNDO/REDO
// =========================================================================
function safeNormalizeResearchSortOrder(order) {
  if (typeof normalizeResearchSortOrder === 'function') return normalizeResearchSortOrder(order);
  return (order === 'title_desc' || order === 'date_desc' || order === 'title_asc') ? order : 'title_asc';
}

function sortResearchNotes(list, order) {
  const mode = safeNormalizeResearchSortOrder(order);
  return (list || []).slice().sort((a, b) => {
    const tA = String(a?.title || '').trim();
    const tB = String(b?.title || '').trim();
    const dA = String(a?.date || '');
    const dB = String(b?.date || '');
    if (mode === 'date_desc') {
      if (dA !== dB) return dB.localeCompare(dA);
      return tA.localeCompare(tB, 'ko', { numeric: true, sensitivity: 'base' });
    }
    const cmp = tA.localeCompare(tB, 'ko', { numeric: true, sensitivity: 'base' });
    if (cmp !== 0) return mode === 'title_desc' ? -cmp : cmp;
    return dB.localeCompare(dA);
  });
}

function setResearchSortOrder(order) {
  const next = safeNormalizeResearchSortOrder(order);
  if (state.researchSortOrder === next) return;
  state.researchSortOrder = next;
  if (typeof scrollResetKeys !== 'undefined') scrollResetKeys.add('research-notes-list');
  saveState();
  syncAuxStateDebounced();
  renderAll();
}

function setResearchSearchQuery(val) {
  state.researchSearchQuery = val;
  renderAll();
}

function cycleQuickResearchTemplate() {
  const idx = RESEARCH_TEMPLATES.findIndex(t => t.id === researchQuickAddTemplate);
  researchQuickAddTemplate = RESEARCH_TEMPLATES[(idx + 1) % RESEARCH_TEMPLATES.length].id;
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

function pushResearchNoteBodyUndo(note, label, prevTpl, prevBody, coalesceKey = null, prevFields = null) {
  const nextTpl = note.template;
  const nextBody = note.body;
  const nextFields = note.fields ? deepClone(note.fields) : null;
  const savedPrevFields = prevFields ? deepClone(prevFields) : null;
  pushUndoEntry({
    label,
    coalesceKey,
    undo: () => {
      note.template = prevTpl;
      note.body = prevBody;
      note.fields = savedPrevFields ? deepClone(savedPrevFields) : null;
      saveState();
      renderAll();
      scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 400);
    },
    redo: () => {
      note.template = nextTpl;
      note.body = nextBody;
      note.fields = nextFields ? deepClone(nextFields) : null;
      saveState();
      renderAll();
      scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 400);
    },
  });
}

async function addQuickResearchNote(e) {
  e.preventDefault();
  const titleInput = document.getElementById('res-quick-title');
  const title = (titleInput?.value || '').trim();
  if (!title) return;

  const areas = safeNormalizeResearchAreas(state.researchAreas);
  const selAreaId = typeof state.selectedResearchAreaId === 'string' ? state.selectedResearchAreaId : '';
  const activeArea = (selAreaId && selAreaId !== '__UNASSIGNED__') ? (areas.find(a => a.id === selAreaId) || null) : null;

  const areaName = activeArea ? activeArea.name : '';
  const template = activeArea ? safeNormalizeResearchTemplate(activeArea.template) : safeNormalizeResearchTemplate(researchQuickAddTemplate);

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
  saveState(areaName ? `[${areaName}] 새 연구 노트가 추가됨` : `[${template}] 새 연구 노트가 추가됨`);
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
      showToast('드라이브 연구 노트 등록 실패: ' + err.message, true);
    }
  }
}

function assignSelectedResearchNoteArea(noteId, nextAreaName) {
  const note = state.researchNotes.find(x => x.id === noteId);
  if (!note) return;
  const cleanArea = String(nextAreaName || '').trim();
  const prevArea = String(note.area || '').trim();
  const prevTpl = safeNormalizeResearchTemplate(note.template);
  if (prevArea === cleanArea) return;

  const targetArea = cleanArea ? safeNormalizeResearchAreas(state.researchAreas).find(a => a.name === cleanArea) : null;
  const nextTpl = targetArea ? safeNormalizeResearchTemplate(targetArea.template) : prevTpl;

  note.area = cleanArea;
  note.template = nextTpl;
  saveState(cleanArea ? `[${cleanArea}] 영역으로 이동되었습니다` : '미배정으로 이동되었습니다');
  renderAll();
  scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 250);

  pushUndoEntry({
    label: `연구 [${note.title}] 영역 [${cleanArea || '미배정'}] 변경`,
    undo: () => {
      note.area = prevArea;
      note.template = prevTpl;
      saveState();
      renderAll();
      scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 250);
    },
    redo: () => {
      note.area = cleanArea;
      note.template = nextTpl;
      saveState();
      renderAll();
      scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 250);
    },
  });
}

function toggleUnassignedResearchTemplate(noteId) {
  const note = state.researchNotes.find(x => x.id === noteId);
  if (!note) return;
  const prevTpl = safeNormalizeResearchTemplate(note.template);
  const nextTpl = prevTpl === '수업설계' ? '도서' : '수업설계';
  const prevBody = note.body || '';

  note.template = nextTpl;
  saveState(`[${nextTpl}] 양식으로 전환되었습니다`);
  renderAll();
  scheduleDebouncedSync(`research::${note.id}`, () => pushResearchNoteUpdate(note), 300);
  pushResearchNoteBodyUndo(note, `연구 [${note.title}] 양식 [${nextTpl}] 변경`, prevTpl, prevBody);
}

function updateSelectedResearchNoteMeta(id, field, value, shouldRender = false) {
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

  const applyMeta = (v, rerender = false) => {
    note[field] = v;
    saveState();
    if (rerender) renderAll();
    scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), rerender ? 250 : 1200);
  };

  applyMeta(nextVal, shouldRender);
  if (shouldRender) showToast('연구 노트가 저장되었습니다');

  const fieldLabel = field === 'title' ? '제목' : '날짜';
  pushUndoEntry({
    label: `연구 [${note.title}] ${fieldLabel} 수정`,
    coalesceKey: field === 'title' ? `res-title::${id}` : null,
    undo: () => applyMeta(prevVal, true),
    redo: () => applyMeta(nextVal, true),
  });
}

function updateResearchField(id, fieldKey, val) {
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;
  const areaByName = new Map(safeNormalizeResearchAreas(state.researchAreas).map(a => [a.name, a]));
  const tpl = getEffectiveResearchTemplate(note, areaByName);
  const prevTpl = note.template;
  const prevBody = note.body || '';
  const prevFields = getResearchNoteFields(note, tpl);
  const data = { ...prevFields, [fieldKey]: val };
  applyResearchNoteFields(note, tpl, data);
  saveState();
  scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), 1100);
  pushResearchNoteBodyUndo(note, `연구 [${note.title}] ${fieldKey} 수정`, prevTpl, prevBody, `res-field::${id}::${fieldKey}`, prevFields);
}

function setResearchFieldRating(id, ratingKey, score) {
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;
  const areaByName = new Map(safeNormalizeResearchAreas(state.researchAreas).map(a => [a.name, a]));
  const tpl = getEffectiveResearchTemplate(note, areaByName);
  const prevTpl = note.template;
  const prevBody = note.body || '';
  const prevFields = getResearchNoteFields(note, tpl);
  const data = { ...prevFields };
  const cur = parseInt(data[ratingKey], 10) || 0;
  data[ratingKey] = cur === score ? '' : String(score);
  applyResearchNoteFields(note, tpl, data);
  saveState();
  renderAll();
  scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), 600);
  pushResearchNoteBodyUndo(note, `연구 [${note.title}] ${ratingKey} 변경`, prevTpl, prevBody, null, prevFields);
}

function handleResearchHashtagKey(e, id, fieldKey) {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const incoming = extractInputResearchHashtags(e.target.value);
  if (incoming.length === 0) return;
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;
  const areaByName = new Map(safeNormalizeResearchAreas(state.researchAreas).map(a => [a.name, a]));
  const tpl = getEffectiveResearchTemplate(note, areaByName);
  const prevTpl = note.template;
  const prevBody = note.body || '';
  const prevFields = getResearchNoteFields(note, tpl);
  const data = { ...prevFields };
  const tags = parseResearchHashtags(data[fieldKey]);
  incoming.forEach(clean => {
    if (clean && !tags.includes(clean)) tags.push(clean);
  });
  data[fieldKey] = formatResearchHashtags(tags);
  applyResearchNoteFields(note, tpl, data);
  saveState();
  renderAll();
  requestAnimationFrame(() => document.getElementById('res-hash-input')?.focus());
  scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), 700);
  pushResearchNoteBodyUndo(note, `연구 [${note.title}] 키워드 추가`, prevTpl, prevBody, null, prevFields);
}

function removeResearchHashtag(id, fieldKey, tagIdx) {
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;
  const areaByName = new Map(safeNormalizeResearchAreas(state.researchAreas).map(a => [a.name, a]));
  const tpl = getEffectiveResearchTemplate(note, areaByName);
  const prevTpl = note.template;
  const prevBody = note.body || '';
  const prevFields = getResearchNoteFields(note, tpl);
  const data = { ...prevFields };
  const tags = parseResearchHashtags(data[fieldKey]);
  tags.splice(tagIdx, 1);
  data[fieldKey] = formatResearchHashtags(tags);
  applyResearchNoteFields(note, tpl, data);
  saveState();
  renderAll();
  scheduleDebouncedSync(`research::${id}`, () => pushResearchNoteUpdate(note), 700);
  pushResearchNoteBodyUndo(note, `연구 [${note.title}] 키워드 삭제`, prevTpl, prevBody, null, prevFields);
}

async function saveToastResearchNoteDetail(id) {
  const note = state.researchNotes.find(x => x.id === id);
  if (!note) return;
  const areaByName = new Map(safeNormalizeResearchAreas(state.researchAreas).map(a => [a.name, a]));
  const tpl = getEffectiveResearchTemplate(note, areaByName);
  const schema = getResearchSchema(tpl);
  const data = getResearchNoteFields(note, tpl);

  const syncFields = (fields) => {
    (fields || []).forEach(f => {
      if (f.type === 'hashtags') {
        const hInp = document.getElementById('res-hash-input');
        if (hInp && hInp.value.trim()) {
          const tags = parseResearchHashtags(data[f.key]);
          extractInputResearchHashtags(hInp.value).forEach(clean => {
            if (clean && !tags.includes(clean)) tags.push(clean);
          });
          data[f.key] = formatResearchHashtags(tags);
        }
      } else if (f.type === 'split_textareas') {
        (f.items || []).forEach(sub => {
          const el = document.getElementById(`res-field-${sub.key}`);
          if (el) data[sub.key] = el.value;
        });
      } else {
        const el = document.getElementById(`res-field-${f.key}`);
        if (el) data[f.key] = el.value;
      }
    });
  };

  syncFields(schema.leftFields);
  syncFields(schema.rightFields);

  const tEl = document.getElementById('res-detail-title');
  if (tEl && tEl.value.trim()) note.title = tEl.value.trim();
  applyResearchNoteFields(note, tpl, data);

  saveState('연구 노트가 저장되었습니다');
  renderAll();

  if (isLiveMode()) {
    try {
      if (debounceTimers[`research::${id}`]) clearTimeout(debounceTimers[`research::${id}`]);
      await pushResearchNoteUpdate(note);
    } catch (err) {
      showToast('드라이브 연구 노트 저장 실패: ' + err.message, true);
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
