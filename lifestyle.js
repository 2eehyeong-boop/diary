// =========================================================================
// TAB 4: 일상 — 비대칭 3등분 (24% 주간 컨트롤 : 43% 5열 아카이브 : 33% 작성 공간)
// =========================================================================
function getMonthWeekLabel(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const firstDow = new Date(y, m - 1, 1).getDay();
  const weekNum = Math.ceil((d + firstDow) / 7);
  return `${m}월 ${weekNum}주 결산`;
}

function renderLifestyle() {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const lifeCats = state.lifeCategories;
  const goalTags = state.weeklyGoalTags;

  // Dynamic month options from lifeNotes (YYYY-MM descending)
  const monthSet = new Set([TODAY_STR.slice(0, 7)]);
  (state.lifeNotes || []).forEach(n => {
    if (n.date && /^\d{4}-\d{2}/.test(n.date)) monthSet.add(n.date.slice(0, 7));
  });
  const monthOptions = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

  const filteredNotes = state.lifeNotes.filter(n => {
    if (state.lifeNoteFilter !== '전체' && n.tag !== state.lifeNoteFilter) return false;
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

  // COL 1 (24%): 주간 목표 + 주간 결산 / 주간 루틴(밀착형) / 자유메모
  const col1 = `
    <section class="w-full lg:w-[24%] lg:h-full p-3 sm:p-3.5 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2.5 lg:overflow-hidden min-w-0">
      <!-- 1. 주간 목표 + 주간 결산 -->
      <div class="bg-white border border-[#E5E0D5] rounded-xl p-2.5 space-y-1.5 shrink-0">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold text-[#1E2D5A]">주간 목표</h3>
          <button type="button" onclick="archiveWeeklySettlement()"
            class="px-2 py-0.5 rounded-md bg-[#1E2D5A] hover:bg-[#152144] text-white text-[10.5px] font-semibold cursor-pointer transition-colors">
            주간 결산
          </button>
        </div>
        <div data-scroll-key="life-goal-tags" onclick="document.getElementById('weekly-goal-tag-input')?.focus()"
          class="min-h-[44px] max-h-[72px] overflow-y-auto paper-scroll p-1.5 rounded-lg bg-[#FCFBF7] border border-[#EFECE4] flex flex-wrap items-center gap-1 cursor-text">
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
      <div class="bg-white border border-[#E5E0D5] rounded-xl p-2.5 space-y-1.5 shrink-0">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold text-[#1E2D5A]">주간 루틴</h3>
          <button type="button" onclick="addLifeTracker()" class="px-2 py-0.5 rounded-md border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[10.5px] font-semibold text-[#4E4A43] cursor-pointer">+ 루틴</button>
        </div>
        <div id="life-routine-scroll" class="max-h-[175px] overflow-y-auto paper-scroll pr-0.5">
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

      <!-- 3. 자유메모 -->
      <div class="flex-1 min-h-[160px] lg:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-2.5 flex flex-col overflow-hidden">
        <textarea id="life-scratchpad-box"
          oninput="updateStateText('lifeScratchpad', this.value)"
          placeholder="떠오르는 생각, 장보기 메모, 읽고 싶은 책 등 무엇이든 자유롭게 적어두세요..."
          class="flex-1 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(state.lifeScratchpad || '')}</textarea>
      </div>
    </section>
  `;

  // COL 2 (43%): 일상 아카이브 (분류별 + 월별 필터 & 컴팩트 5열 3:4 카드 그리드)
  const col2 = `
    <section class="w-full lg:w-[43%] lg:h-full p-3 sm:p-3.5 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2.5 lg:overflow-hidden min-w-0">
      <div class="pb-1.5 border-b border-[#E5E0D5] flex flex-wrap items-center justify-between gap-1.5 shrink-0">
        <h2 class="text-base font-bold text-[#1E2D5A]">일상 기록</h2>
        <div class="flex items-center gap-1.5 flex-wrap">
          <select onchange="setLifeMonthFilter(this.value)" class="text-xs font-bold bg-white border border-[#E5E0D5] rounded-lg px-2 py-0.5 text-[#1E2D5A] focus:outline-none cursor-pointer">
            <option value="전체" ${state.lifeMonthFilter === '전체' ? 'selected' : ''}>전체 월</option>
            ${monthOptions.map(ym => `<option value="${ym}" ${state.lifeMonthFilter === ym ? 'selected' : ''}>${ym.replace('-', '.')}</option>`).join('')}
          </select>
          <select onchange="setLifeNoteFilter(this.value)" class="text-xs font-bold bg-white border border-[#E5E0D5] rounded-lg px-2 py-0.5 text-[#1E2D5A] focus:outline-none cursor-pointer">
            <option value="전체" ${state.lifeNoteFilter === '전체' ? 'selected' : ''}>전체 분류</option>
            ${lifeCats.map(c => `<option value="${esc(c.name)}" ${state.lifeNoteFilter === c.name ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
          <button type="button" onclick="openManageCategoriesModal('life')" class="px-2 py-0.5 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[11px] font-semibold text-[#4E4A43] cursor-pointer">+ 분류</button>
        </div>
      </div>

      <form onsubmit="addQuickLifeNote(event)" class="bg-white border border-[#E5E0D5] rounded-xl p-2 flex items-center gap-1.5 shrink-0">
        <select id="ln-quick-tag" class="text-[11px] font-bold bg-[#F6F4EE] border border-[#E5E0D5] rounded-lg px-2 py-1.5 focus:outline-none shrink-0">
          ${lifeCats.map(c => `<option value="${esc(c.name)}" ${state.lifeNoteFilter === c.name ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
        <input id="ln-quick-title" type="text" placeholder="기록 제목..." class="flex-1 min-w-0 text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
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
                const catBadgeCls = getCategoryBadgeClass(lifeCats, n.tag);
                if (hasPhoto) {
                  return `
                    <div onclick="selectLifeNote('${escJs(n.id)}')"
                      title="${esc(n.title)}"
                      class="aspect-[3/4] rounded-lg overflow-hidden cursor-pointer relative group border transition-all bg-[#F2EFE8] ${isSelected ? 'border-[#1E2D5A] ring-2 ring-[#1E2D5A]/35' : 'border-[#E5E0D5] hover:border-[#1E2D5A]/45'}">
                      <span class="absolute top-1 left-1 z-10 text-[8px] font-bold px-1 py-[1px] rounded truncate max-w-[calc(100%-8px)] shadow-sm ${catBadgeCls}">${esc(n.tag)}</span>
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
                    <div class="flex flex-col items-start gap-0.5 min-w-0">
                      <span class="text-[8px] font-bold px-1 py-[1px] rounded truncate max-w-full ${catBadgeCls}">${esc(n.tag)}</span>
                      <span class="text-[8px] text-[#99948B] pl-0.5">${(n.date || '').slice(5)}</span>
                    </div>
                    <div class="mt-auto text-[9.5px] font-bold leading-tight line-clamp-2 break-keep ${isSelected ? 'text-[#1E2D5A]' : 'text-[#2C2B28]'}">${esc(n.title)}</div>
                  </div>
                `;
              }).join('')}
            </div>`
        }
      </div>
    </section>
  `;

  const selectedDisplayImg = selectedNote ? (selectedNote.resolvedPhotoUrl || selectedNote.photoUrl || '').trim() : '';

  // COL 3 (33%, Full Height): 일상 기록 상세 에디터만 100% 세로 확장
  const col3 = `
    <section class="w-full lg:w-[33%] lg:h-full p-3 sm:p-3.5 flex flex-col lg:overflow-hidden min-w-0">
      ${!selectedNote
        ? `<div class="flex-1 bg-white border border-[#E5E0D5] rounded-xl p-6 flex items-center justify-center text-xs text-[#99948B]">가운데 아카이브에서 일상 기록을 선택하면 상세 내용과 사진을 편집할 수 있습니다.</div>`
        : `
          <div class="flex-1 min-h-[380px] lg:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-3.5 flex flex-col space-y-2.5 overflow-hidden">
            <div class="flex items-center gap-2 shrink-0 flex-wrap">
              <select onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'tag', this.value, true)"
                class="text-xs font-bold bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1.5 text-[#1E2D5A] focus:outline-none">
                ${lifeCats.map(c => `<option value="${esc(c.name)}" ${selectedNote.tag === c.name ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
              </select>
              <input type="date" value="${selectedNote.date || TODAY_STR}"
                onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'date', this.value, true)"
                class="text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1.5 text-[#4E4A43] focus:outline-none" />
            </div>

            <input id="ln-detail-title" type="text" value="${esc(selectedNote.title)}"
              oninput="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'title', this.value, false)"
              onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'title', this.value, true)"
              placeholder="기록 제목..."
              class="w-full text-sm font-bold text-[#1E2D5A] bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A] shrink-0" />

            <div class="flex items-center gap-2 shrink-0">
              <input id="ln-detail-photo" type="url" value="${esc(selectedNote.photoUrl || '')}"
                onchange="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'photoUrl', this.value, true)"
                placeholder="구글 포토 공유 링크 또는 사진 URL 붙여넣기..."
                class="flex-1 min-w-0 text-xs bg-[#FCFBF7] border border-[#EFECE4] rounded-lg px-2.5 py-1.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
              ${selectedNote.photoUrl ? `
                <a href="${esc(selectedNote.photoUrl)}" target="_blank" rel="noopener noreferrer" class="px-2 py-1.5 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[11px] font-semibold text-[#1E2D5A] shrink-0">사진 열기 ↗</a>
              ` : ''}
            </div>

            ${selectedDisplayImg ? `
              <div class="h-36 rounded-lg overflow-hidden border border-[#EFECE4] bg-[#F6F4EE] shrink-0 relative flex items-center justify-center">
                <img src="${esc(selectedDisplayImg)}" alt="${esc(selectedNote.title)}"
                  onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden');"
                  class="w-full h-full object-cover" />
                <span class="hidden text-[11px] text-[#6B6760] px-3 text-center">구글 포토 썸네일을 불러오는 중이거나 미리볼 수 없는 링크입니다. '사진 열기 ↗'로 확인하세요.</span>
              </div>
            ` : ''}

            <textarea id="ln-detail-body"
              oninput="updateSelectedLifeNoteField('${escJs(selectedNote.id)}', 'body', this.value, false)"
              placeholder="기록 내용을 자유롭게 작성하세요..."
              class="flex-1 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-3 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(selectedNote.body || '')}</textarea>

            <div class="flex items-center justify-end gap-1.5 shrink-0">
              <button type="button" onclick="deleteSelectedLifeNote('${escJs(selectedNote.id)}')" class="px-3 py-1 rounded-lg text-[11px] font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>
              <button type="button" onclick="saveToastLifeNoteDetail('${escJs(selectedNote.id)}')" class="px-3.5 py-1 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-[11px] font-semibold cursor-pointer">저장</button>
            </div>
          </div>
        `
      }
    </section>
  `;

  return `
    <div data-scroll-key="life-root" class="flex-1 flex flex-col lg:flex-row min-w-0 h-full overflow-y-auto lg:overflow-hidden paper-scroll">
      ${col1}${col2}${col3}
    </div>
  `;
}

function setLifeMonthFilter(ym) {
  state.lifeMonthFilter = ym || '전체';
  scrollResetKeys.add('life-notes-grid');
  renderAll();
}

function toggleLifeTracker(r, c) {
  state.lifeTrackers[r].days = normalizeTrackerDays(state.lifeTrackers[r].days);
  state.lifeTrackers[r].days[c] = !state.lifeTrackers[r].days[c];
  saveState();
  syncAuxStateDebounced();
  renderAll();
}

function updateLifeTrackerName(rIdx, val) {
  const trimmed = String(val || '').trim();
  if (!trimmed) return;
  state.lifeTrackers[rIdx].name = trimmed;
  saveState('루틴 이름이 수정됨');
  syncAuxStateDebounced();
  renderAll();
}

function addLifeTracker() {
  state.lifeTrackers.push({
    name: '새 루틴',
    days: [false, false, false, false, false, false, false]
  });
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
}

function deleteLifeTracker(rIdx) {
  state.lifeTrackers.splice(rIdx, 1);
  saveState('루틴이 삭제됨');
  syncAuxStateDebounced();
  renderAll();
}

function handleWeeklyGoalTagKey(e) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const raw = e.target.value.trim().replace(/^#+/, '').trim();
  if (!raw) return;
  state.weeklyGoalTags.push({ id: 'wg-' + Date.now(), text: raw });
  saveState('주간 목표 블록이 추가됨');
  syncAuxStateDebounced();
  renderAll();
  requestAnimationFrame(() => {
    document.getElementById('weekly-goal-tag-input')?.focus();
  });
}

function deleteWeeklyGoalTag(id) {
  state.weeklyGoalTags = state.weeklyGoalTags.filter(g => g.id !== id);
  saveState('주간 목표가 삭제됨');
  syncAuxStateDebounced();
  renderAll();
}

async function archiveWeeklySettlement() {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const title = getMonthWeekLabel(TODAY_STR);

  if (!state.lifeCategories.some(c => c.name === '주간 결산')) {
    state.lifeCategories.push({ id: 'lc-weekly-' + Date.now(), name: '주간 결산', color: 'blue' });
  }

  const goalLines = state.weeklyGoalTags.length > 0
    ? state.weeklyGoalTags.map(g => `#${g.text}`).join('  ')
    : '등록된 주간 목표 없음';

  const routineLines = state.lifeTrackers.length > 0
    ? state.lifeTrackers.map(tr => {
        const rowDays = normalizeTrackerDays(tr.days);
        const checkedDays = days.filter((_, i) => rowDays[i]);
        const count = checkedDays.length;
        const pct = Math.round((count / 7) * 100);
        return `• ${tr.name}: ${count > 0 ? checkedDays.join(', ') : '없음'} (${count}/7일 · ${pct}%)`;
      }).join('\n')
    : '• 등록된 주간 루틴 없음';

  const tempId = 'temp-ln-' + Date.now();
  const newNote = {
    id: tempId,
    date: TODAY_STR,
    tag: '주간 결산',
    title,
    photoUrl: '',
    resolvedPhotoUrl: '',
    body: `[주간 목표]\n${goalLines}\n\n[주간 루틴 달성 기록]\n${routineLines}`
  };

  state.lifeNotes.unshift(newNote);
  state.selectedLifeNoteId = newNote.id;
  state.lifeNoteFilter = '전체';
  state.lifeTrackers.forEach(tr => {
    tr.days = [false, false, false, false, false, false, false];
  });
  scrollResetKeys.add('ln-detail-body');

  saveState(`[${title}] 저장 및 루틴 체크 초기화 완료`);
  renderAll();

  if (isLiveMode()) {
    try {
      const [res] = await Promise.all([
        callGasApi('createLifeNote', newNote),
        callGasApi('saveAuxState', { lifeTrackers: state.lifeTrackers }),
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

function setLifeNoteFilter(tag) {
  state.lifeNoteFilter = tag;
  scrollResetKeys.add('life-notes-grid');
  renderAll();
}

function selectLifeNote(id) {
  if (state.selectedLifeNoteId !== id) {
    scrollResetKeys.add('ln-detail-body');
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
  const tag = document.getElementById('ln-quick-tag').value;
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
  scrollResetKeys.add('ln-detail-body');
  saveState('새 일상 기록이 추가됨');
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
  if (field === 'title') {
    const trimmed = String(value || '').trim();
    if (!trimmed) return;
    note.title = trimmed;
  } else {
    note[field] = value;
    if (field === 'photoUrl') note.resolvedPhotoUrl = value;
  }
  saveState(shouldRender ? '일상 기록이 저장됨' : null);
  if (shouldRender) renderAll();

  scheduleDebouncedSync(
    `life::${id}`,
    () => pushLifeNoteUpdate(note, field === 'photoUrl'),
    shouldRender ? 250 : 1200
  );
}

async function saveToastLifeNoteDetail(id) {
  const note = state.lifeNotes.find(x => x.id === id);
  if (!note) return;
  const tEl = document.getElementById('ln-detail-title');
  const pEl = document.getElementById('ln-detail-photo');
  const bEl = document.getElementById('ln-detail-body');
  if (tEl && tEl.value.trim()) note.title = tEl.value.trim();
  if (pEl) {
    const newUrl = pEl.value.trim();
    if (note.photoUrl !== newUrl) note.resolvedPhotoUrl = newUrl;
    note.photoUrl = newUrl;
  }
  if (bEl) note.body = bEl.value.trim();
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
  const target = state.lifeNotes.find(x => x.id === id);
  state.lifeNotes = state.lifeNotes.filter(x => x.id !== id);
  if (state.selectedLifeNoteId === id) {
    state.selectedLifeNoteId = state.lifeNotes[0]?.id || null;
  }
  saveState('일상 기록이 삭제됨');
  renderAll();

  if (isLiveMode() && target && !String(target.id).startsWith('temp-')) {
    try {
      await callGasApi('deleteLifeNote', {
        id: target.id,
        notionPageId: target.notionPageId || target.id
      });
    } catch (err) {
      showToast('노션 일상 기록 삭제 실패: ' + err.message, true);
    }
  }
}
