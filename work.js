// =========================================================================
// TAB 3: 업무 — 비대칭 3등분 (27% 로드맵 프로젝트 : 39% 업무 보드+프로젝트 메모 : 34% 달력·링크 + 상세)
// =========================================================================
function getWorkProjectByName(name) {
  return (state.workProjects || []).find(p => p.name === name) || null;
}

function getWorkProjectStats(projectName) {
  const linked = (state.workTasks || []).filter(t => t.category === projectName);
  const total = linked.length;
  const done = linked.filter(t => t.status === '완료').length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, pct };
}

function renderWork() {
  const projects = Array.isArray(state.workProjects) ? state.workProjects : [];
  const workLinks = Array.isArray(state.workLinks) ? state.workLinks : [];
  const statusFilters = ['1개월 이내', '전체', '완료', '미완료'];
  const oneMonthLater = new Date(TODAY_YEAR, TODAY_MONTH + 1, TODAY_DAY);

  const isUnassignedMode = state.selectedWorkProjectId === '__UNASSIGNED__';
  const activeProject = (!isUnassignedMode && state.selectedWorkProjectId)
    ? projects.find(p => p.id === state.selectedWorkProjectId) || null
    : null;

  const filteredTasks = state.workTasks
    .filter(t => {
      const tCat = String(t.category || '').trim();
      if (isUnassignedMode) {
        if (tCat !== '' && projects.some(p => p.name === tCat)) return false;
      } else if (activeProject) {
        if (tCat !== activeProject.name) return false;
      }
      const isDone = t.status === '완료';
      if (state.workStatusFilter === '완료') return isDone;
      if (state.workStatusFilter === '미완료') return !isDone;
      if (state.workStatusFilter === '1개월 이내') {
        if (isDone) return false;
        if (!t.dueDate) return true;
        const [dy, dm, dd] = t.dueDate.split('-').map(Number);
        return new Date(dy, dm - 1, dd) <= oneMonthLater;
      }
      return true;
    })
    .slice()
    .sort((a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'));

  const selectedTask = state.selectedWorkTaskId
    ? (state.workTasks.find(t => t.id === state.selectedWorkTaskId) || null)
    : null;
  if (state.selectedWorkTaskId && !selectedTask) {
    state.selectedWorkTaskId = null;
  }

  // Mini Calendar Calculation (Col 3 Top-Left)
  const mYear = state.workMiniCalYear ?? TODAY_YEAR;
  const mMonth = typeof state.workMiniCalMonth === 'number' ? state.workMiniCalMonth : TODAY_MONTH;
  const mFirstDay = new Date(mYear, mMonth, 1).getDay();
  const mDaysInMonth = new Date(mYear, mMonth + 1, 0).getDate();
  const mTotalCells = Math.ceil((mFirstDay + mDaysInMonth) / 7) * 7;

  let miniCellsHtml = '';
  for (let i = 0; i < mTotalCells; i++) {
    const dNum = i - mFirstDay + 1;
    const col = i % 7;
    if (dNum < 1 || dNum > mDaysInMonth) {
      miniCellsHtml += `<div class="h-[18px]"></div>`;
    } else {
      const dStr = `${mYear}-${String(mMonth + 1).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
      const isToday = dStr === TODAY_STR;
      const colorCls = isToday
        ? 'bg-[#1E2D5A] text-white font-bold'
        : col === 0 ? 'text-[#C85A53]' : col === 6 ? 'text-[#4A749C]' : 'text-[#2C2B28]';
      miniCellsHtml += `<div class="h-[18px] flex items-center justify-center"><span class="w-[18px] h-[18px] rounded-full flex items-center justify-center text-[9.5px] ${colorCls}">${dNum}</span></div>`;
    }
  }

  // COL 1 (27%, Full Height): 로드맵 (통합 프로젝트 100% 채움)
  const col1 = `
    <section class="w-full sm:w-[41%] lg:w-[27%] h-[320px] sm:h-full sm:min-h-[620px] lg:min-h-0 shrink-0 p-3 sm:p-3.5 border-b sm:border-r lg:border-b-0 border-[#E5E0D5] flex flex-col gap-2 overflow-hidden min-w-0">
      <div class="flex-1 min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-2.5 flex flex-col gap-2 overflow-hidden">
        <div class="flex items-center justify-between gap-1 shrink-0">
          <h2 class="text-sm font-bold text-[#1E2D5A] truncate">로드맵</h2>
          <button type="button" onclick="openWorkProjectModal(null)" class="px-2 py-0.5 rounded-md bg-[#F6F4EE] hover:bg-[#EAE6DC] border border-[#E5E0D5] text-[10.5px] font-semibold text-[#1E2D5A] cursor-pointer shrink-0">+ 프로젝트</button>
        </div>

        <!-- 좌: 미배정 업무 보기 / 우: 전체 업무 보기 -->
        <div class="grid grid-cols-2 gap-1.5 shrink-0">
          <button type="button" onclick="selectWorkProject('__UNASSIGNED__')"
            class="px-2 py-1.5 rounded-lg border text-[11px] font-bold text-center cursor-pointer transition-colors ${isUnassignedMode ? 'bg-[#1E2D5A] text-white border-[#1E2D5A]' : 'bg-[#FCFBF7] text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F2EFE8]'}">
            미배정 업무
          </button>
          <button type="button" onclick="selectWorkProject('')"
            class="px-2 py-1.5 rounded-lg border text-[11px] font-bold text-center cursor-pointer transition-colors ${(!isUnassignedMode && !activeProject) ? 'bg-[#1E2D5A] text-white border-[#1E2D5A]' : 'bg-[#FCFBF7] text-[#4E4A43] border-[#E5E0D5] hover:bg-[#F2EFE8]'}">
            전체 업무
          </button>
        </div>

        <!-- Compact 2-Line Project Cards (Draggable to Reorder) -->
        <div data-scroll-key="work-roadmap" class="flex-1 min-h-0 overflow-y-auto paper-scroll space-y-1.5 pr-0.5">
          ${projects.length === 0
            ? `<div class="p-4 text-center text-[11px] text-[#99948B] bg-[#FCFBF7] border border-dashed border-[#E5E0D5] rounded-lg">상단 '+ 프로젝트'로 새 프로젝트를 추가하세요.</div>`
            : projects.map(p => {
              const stats = getWorkProjectStats(p.name);
              const dday = p.targetDate ? formatDdayLabel(p.targetDate) : '';
              const isSel = activeProject && activeProject.id === p.id;
              const dotHex = getColorDotHex(p.color);
              return `
                <div draggable="true"
                  ondragstart="handleWorkProjectDragStart(event, '${escJs(p.id)}')"
                  ondragover="handleWorkProjectDragOver(event, '${escJs(p.id)}')"
                  ondragleave="handleWorkProjectDragLeave(event)"
                  ondrop="handleWorkProjectDrop(event, '${escJs(p.id)}')"
                  ondragend="handleWorkProjectDragEnd()"
                  onclick="selectWorkProject('${escJs(p.id)}')"
                  title="클릭: 선택 / 드래그: 순서 변경"
                  class="wp-drag-card group px-2.5 py-2 rounded-xl border cursor-grab active:cursor-grabbing transition-all space-y-1.5 ${isSel ? 'bg-[#EEF3FA] border-[#1E2D5A]/60 shadow-sm' : 'bg-[#FCFBF7] border-[#E5E0D5] hover:bg-[#F6F4EE]'}">
                  <!-- Line 1: 드래그 핸들 + 색상점 + 프로젝트명 | 날짜 + D-Day + 편집 -->
                  <div class="flex items-center justify-between gap-1.5 min-w-0">
                    <div class="flex items-center gap-1.5 min-w-0 flex-1">
                      <span class="text-[10px] text-[#B5AFA5] group-hover:text-[#6B6760] select-none shrink-0 leading-none">⋮⋮</span>
                      <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color:${dotHex}"></span>
                      <span class="text-xs font-bold text-[#2C2B28] truncate">${esc(p.name)}</span>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      ${p.targetDate ? `
                        <span class="text-[10px] text-[#8C867C]">${p.targetDate.slice(5)}</span>
                        <span class="text-[9.5px] font-bold px-1.5 py-[1px] rounded ${dday === 'D-Day' || dday.startsWith('D+') ? 'bg-[#FCEAE8] text-[#A8322B]' : 'bg-[#EFECE4] text-[#4E4A43]'}">${dday}</span>
                      ` : ''}
                      <button type="button" onclick="event.stopPropagation(); openWorkProjectModal('${escJs(p.id)}')" title="프로젝트 수정"
                        class="opacity-0 group-hover:opacity-100 px-1 rounded text-[10.5px] text-[#6B6760] hover:text-[#1E2D5A] hover:bg-white cursor-pointer">✎</button>
                    </div>
                  </div>
                  <!-- Line 2: 진행률 바 + 옆에 퍼센트 -->
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-1.5 bg-[#E5E0D5] rounded-full overflow-hidden">
                      <div class="h-full rounded-full transition-all duration-300" style="width:${stats.pct}%; background-color:${dotHex}"></div>
                    </div>
                    <span class="text-[10px] font-bold text-[#4E4A43] shrink-0">${stats.pct}% <span class="font-normal text-[#8C867C]">(${stats.done}/${stats.total})</span></span>
                  </div>
                </div>
              `;
            }).join('')
          }
        </div>
      </div>
    </section>
  `;

  // COL 2 (39%): 업무 실행 보드 (맨 뒤 별표 클릭 시 달력 표시) + 하단 프로젝트 메모
  const col2 = `
    <section id="work-list-anchor" class="w-full sm:w-[59%] lg:w-[39%] h-[480px] sm:h-full sm:min-h-[620px] lg:min-h-0 shrink-0 p-3 sm:p-3.5 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2.5 overflow-hidden min-w-0">
      <!-- 상단 상태 필터 바 -->
      <div class="flex flex-wrap items-center justify-between gap-1.5 shrink-0">
        <div class="flex items-center gap-1.5 min-w-0">
          ${activeProject
            ? (() => { const _b = getColorBadgeAttrs(activeProject.color || 'default'); return `<span style="${_b.style}" class="text-[11px] font-bold px-2 py-0.5 rounded ${_b.cls} truncate max-w-[160px]">${esc(activeProject.name)}</span>`; })()
            : isUnassignedMode
              ? `<span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[#EFECE4] text-[#4E4A43]">미배정 업무</span>`
              : `<span class="text-xs font-bold text-[#1E2D5A]">전체 업무</span>`
          }
        </div>
        <div class="flex items-center gap-1 flex-wrap">
          ${statusFilters.map(sf => `
            <button type="button" onclick="setWorkStatusFilter('${sf}')"
              class="px-2 py-1 rounded-lg text-[10.5px] font-semibold cursor-pointer transition-colors ${state.workStatusFilter === sf ? 'bg-[#1E2D5A] text-white' : 'bg-[#F6F4EE] text-[#5E5A53] hover:bg-[#EAE6DC]'}">
              ${sf}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- 빠른 추가 폼 (현재 선택한 프로젝트에 자동 추가) -->
      <form onsubmit="addQuickWorkTask(event)" class="bg-white border border-[#E5E0D5] rounded-xl p-2 flex items-center gap-1.5 shrink-0">
        <input id="wt-quick-title" type="text" placeholder="${activeProject ? `[${esc(activeProject.name)}]에 새 업무 추가...` : '새 미배정 업무 이름...'}" class="flex-1 min-w-0 text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
        <input id="wt-quick-date" type="date" value="${TODAY_STR}" class="text-[11px] bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1.5 text-[#4E4A43] focus:outline-none shrink-0" />
        <button type="submit" class="px-3 py-1.5 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-[11px] font-semibold cursor-pointer shrink-0">추가</button>
      </form>

      <!-- 업무 목록 (맨 뒤 별표 클릭 시 달력에 추가/해제) -->
      <div data-scroll-key="work-tasks" class="flex-1 min-h-0 overflow-y-auto paper-scroll space-y-1.5 pr-0.5">
        ${filteredTasks.length === 0
          ? `<div class="p-6 text-center text-xs text-[#99948B] bg-white border border-[#E5E0D5] rounded-xl">조건에 해당하는 업무가 없습니다.</div>`
          : filteredTasks.map(t => {
            const isSelected = selectedTask && selectedTask.id === t.id;
            const isDone = t.status === '완료';
            const dday = !isDone ? formatDdayLabel(t.dueDate) : '';
            const memoText = (t.memo || '').trim();
            const projObj = t.category ? getWorkProjectByName(t.category) : null;
            return `
              <div onclick="selectWorkTask('${escJs(t.id)}')"
                class="px-2.5 py-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${isSelected ? 'bg-[#EEF3FA] border-[#1E2D5A]/55' : 'bg-white border-[#E5E0D5] hover:bg-[#FAF9F5]'}">
                <div class="flex items-center gap-2 min-w-0 flex-1">
                  <input type="checkbox" ${isDone ? 'checked' : ''} onclick="event.stopPropagation()" onchange="toggleWorkTaskDone('${escJs(t.id)}')" class="w-4 h-4 accent-[#1E2D5A] cursor-pointer shrink-0" />
                  ${(!activeProject && projObj) ? (() => { const _b = getColorBadgeAttrs(projObj.color || 'default'); return `<span style="${_b.style}" class="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${_b.cls}">${esc(projObj.name)}</span>`; })() : ''}
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-semibold truncate ${isDone ? 'line-through text-[#99948B]' : 'text-[#2C2B28]'}">${esc(t.title)}</div>
                    <div data-work-memo-preview="${esc(t.id)}" class="text-[10.5px] text-[#8C867C] truncate leading-tight mt-0.5 ${isDone ? 'opacity-65' : ''} ${memoText ? '' : 'hidden'}">${esc(memoText)}</div>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${dday ? `<span class="text-[10.5px] font-bold ${dday === 'D-Day' || dday.startsWith('D+') ? 'text-[#C85A53]' : 'text-[#6B6760]'}">${dday}</span>` : ''}
                  ${t.dueDate ? `<span class="hidden xl:inline text-[10.5px] text-[#8C867C]">${t.dueDate.slice(5)}</span>` : ''}
                  <span class="text-[10px] font-bold px-1.5 py-0.5 rounded ${getWorkStatusBadgeClass(t.status)}">${esc(t.status)}</span>
                  <button type="button"
                    onclick="event.stopPropagation(); toggleWorkTaskStar('${escJs(t.id)}')"
                    title="${t.syncCalendar ? '달력 표시 중 (클릭하여 해제)' : '클릭하여 달력에 추가'}"
                    class="text-sm leading-none px-1 py-0.5 rounded hover:bg-[#FBF4E4] cursor-pointer transition-colors ${t.syncCalendar ? 'text-[#D4A738]' : 'text-[#C8C2B8] hover:text-[#D4A738]'}">
                    ${t.syncCalendar ? '★' : '☆'}
                  </button>
                </div>
              </div>
            `;
          }).join('')
        }
      </div>

      <!-- 중앙 하단: 선택된 프로젝트 메모 (통짜 1칸, 구글 드라이브 work.json 연동) -->
      ${activeProject ? `
        <div class="h-[30%] min-h-[145px] bg-white border border-[#E5E0D5] rounded-xl p-2.5 flex flex-col gap-1.5 shrink-0 overflow-hidden">
          <div class="flex items-center justify-between gap-2 shrink-0">
            <span class="text-xs font-bold text-[#1E2D5A] truncate">${esc(activeProject.name)} 메모</span>
            <button type="button" onclick="saveToastWorkProjectMemo('${escJs(activeProject.id)}')" class="px-2.5 py-0.5 rounded-md bg-[#1E2D5A] hover:bg-[#152144] text-white text-[10.5px] font-semibold cursor-pointer shrink-0">저장</button>
          </div>
          <textarea id="wp-center-memo"
            oninput="updateWorkProjectMemo('${escJs(activeProject.id)}', this.value)"
            placeholder="프로젝트 진행 사항, 시행착오, 협조 부서, 추후 참고사항을 자유롭게 한 곳에 기록하세요..."
            class="flex-1 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(activeProject.memo || '')}</textarea>
        </div>
      ` : ''}
    </section>
  `;

  // COL 3 (34%): 상단 (좌: 미니 달력 / 우: 행정 링크) + 하단: 선택한 업무 상세 카드
  const col3 = `
    <section class="w-full lg:w-[34%] sm:h-full sm:min-h-[640px] lg:min-h-0 shrink-0 p-3 sm:p-3.5 flex flex-col gap-2.5 sm:overflow-hidden min-w-0">
      <!-- 상단: 좌측 미니 달력 + 우측 행정 링크 -->
      <div class="h-[205px] grid grid-cols-12 gap-2 shrink-0">
        <!-- 좌: 미니 달력 -->
        <div class="col-span-7 bg-white border border-[#E5E0D5] rounded-xl p-2.5 flex flex-col justify-between overflow-hidden">
          <div class="flex items-center justify-between shrink-0">
            <button type="button" onclick="resetWorkMiniCalMonth()" class="text-[11px] font-bold text-[#1E2D5A] hover:underline cursor-pointer">${mYear}.${String(mMonth + 1).padStart(2, '0')}</button>
            <div class="flex items-center gap-1">
              <button type="button" onclick="changeWorkMiniCalMonth(-1)" class="px-1.5 py-[1px] rounded hover:bg-[#F2EFE8] text-xs font-bold text-[#6B6760] cursor-pointer">&lt;</button>
              <button type="button" onclick="changeWorkMiniCalMonth(1)" class="px-1.5 py-[1px] rounded hover:bg-[#F2EFE8] text-xs font-bold text-[#6B6760] cursor-pointer">&gt;</button>
            </div>
          </div>
          <div class="grid grid-cols-7 text-center text-[9.5px] font-bold text-[#8C867C] border-b border-[#EFECE4] pb-0.5 shrink-0">
            <span class="text-[#C85A53]">일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span class="text-[#4A749C]">토</span>
          </div>
          <div class="grid grid-cols-7 items-center flex-1">
            ${miniCellsHtml}
          </div>
        </div>

        <!-- 우: 행정 링크 -->
        <div class="col-span-5 bg-white border border-[#E5E0D5] rounded-xl p-2.5 flex flex-col gap-1.5 overflow-hidden">
          <div class="flex items-center justify-between shrink-0">
            <h3 class="text-[11px] font-bold text-[#1E2D5A]">행정 링크</h3>
            <button type="button" onclick="openLinkModal('work', null)" class="text-[10px] font-semibold text-[#1E2D5A] hover:underline cursor-pointer">+ 추가</button>
          </div>
          <div data-scroll-key="work-links" class="flex-1 min-h-0 overflow-y-auto paper-scroll space-y-1 pr-0.5">
            ${workLinks.map(lnk => `
              <button type="button"
                onpointerdown="handleLinkPointerDown(event, 'work', '${escJs(lnk.id)}')"
                onpointerup="handleLinkPointerEnd()"
                onpointerleave="handleLinkPointerEnd()"
                onpointercancel="handleLinkPointerEnd()"
                onclick="handleLinkClick(event, 'work', '${escJs(lnk.id)}')"
                oncontextmenu="event.preventDefault(); openLinkModal('work', '${escJs(lnk.id)}')"
                title="${esc(lnk.name + (lnk.url ? ' (' + lnk.url + ')' : '') + ' — 클릭: 이동 / 꾹 누르기(우클릭): 편집')}"
                class="link-box-btn w-full px-2 py-1 rounded-lg border border-[#E5E0D5] bg-[#FCFBF7] hover:bg-[#EEF3FA] hover:border-[#1E2D5A]/45 text-[10.5px] font-semibold text-[#1E2D5A] transition-colors cursor-pointer flex items-center justify-between gap-1 min-w-0">
                <span class="truncate">${esc(lnk.name)}</span>
                <span class="text-[9px] text-[#8C867C] shrink-0">↗</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- 하단: 선택한 업무 상세 카드 -->
      ${!selectedTask
        ? `<div id="work-editor-anchor" class="flex-1 min-h-[120px] sm:min-h-0 bg-white border border-[#E5E0D5] rounded-xl"></div>`
        : `
          <div id="work-editor-anchor" class="flex-1 min-h-[400px] sm:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-3.5 flex flex-col space-y-2.5 sm:overflow-hidden">
            <div class="flex sm:hidden items-center justify-between pb-1.5 border-b border-[#EFECE4] shrink-0">
              <span class="text-[11px] font-bold text-[#1E2D5A]">업무 상세</span>
              <button type="button" onclick="scrollToMobileList('work-list-anchor')"
                class="px-2 py-0.5 rounded-md border border-[#E5E0D5] bg-[#F6F4EE] text-[10.5px] font-bold text-[#1E2D5A] cursor-pointer">↑ 목록</button>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <input id="wd-title" type="text" value="${esc(selectedTask.title)}"
                oninput="updateSelectedWorkTaskField('${escJs(selectedTask.id)}', 'title', this.value, false)"
                onchange="updateSelectedWorkTaskField('${escJs(selectedTask.id)}', 'title', this.value, true)"
                class="flex-1 min-w-0 text-sm font-bold text-[#1E2D5A] bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
              <button type="button"
                onclick="toggleWorkTaskStar('${escJs(selectedTask.id)}')"
                title="${selectedTask.syncCalendar ? '달력 표시 중 (클릭하여 해제)' : '클릭하여 달력에 추가'}"
                class="px-2 py-1.5 rounded-lg border text-sm leading-none cursor-pointer transition-colors shrink-0 ${selectedTask.syncCalendar ? 'bg-[#FBF4E4] border-[#EAD9AF] text-[#D4A738]' : 'bg-[#FCFBF7] border-[#E5E0D5] text-[#B5AFA5] hover:text-[#D4A738]'}">
                ${selectedTask.syncCalendar ? '★' : '☆'}
              </button>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
              <select onchange="updateSelectedWorkTaskField('${escJs(selectedTask.id)}', 'category', this.value, true)"
                class="flex-1 min-w-[110px] text-xs font-bold bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1 text-[#1E2D5A] focus:outline-none">
                <option value="" ${!selectedTask.category ? 'selected' : ''}>미배정 업무</option>
                ${projects.map(p => `<option value="${esc(p.name)}" ${selectedTask.category === p.name ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
              </select>
              <select onchange="updateSelectedWorkTaskField('${escJs(selectedTask.id)}', 'status', this.value, true)"
                class="text-xs font-semibold bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1 text-[#2C2B28] focus:outline-none">
                ${['시작 전', '진행 중', '완료'].map(st => `<option value="${st}" ${selectedTask.status === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
              <input type="date" value="${selectedTask.dueDate || ''}"
                onchange="updateSelectedWorkTaskField('${escJs(selectedTask.id)}', 'dueDate', this.value, true)"
                class="text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2 py-1 text-[#4E4A43] focus:outline-none" />
            </div>

            <div class="shrink-0">
              <label class="block text-[11px] font-bold text-[#6B6760] mb-1">업무메모</label>
              <input id="wd-memo" type="text" value="${esc(selectedTask.memo || '')}"
                oninput="updateSelectedWorkTaskField('${escJs(selectedTask.id)}', 'memo', this.value, false)"
                placeholder="핵심 메모 한 줄..."
                class="w-full text-xs bg-[#FCFBF7] border border-[#EFECE4] rounded-lg px-2.5 py-1.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]" />
            </div>

            <div class="flex-1 min-h-0 flex flex-col">
              <label class="block text-[11px] font-bold text-[#6B6760] mb-1 shrink-0">특이사항</label>
              <textarea id="wd-special"
                oninput="updateSelectedWorkTaskField('${escJs(selectedTask.id)}', 'specialNote', this.value, false)"
                placeholder="진행 과정의 특이사항, 협조 부서, 행정 처리 유의점을 자세히 기록하세요..."
                class="flex-1 min-h-[110px] sm:min-h-0 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(selectedTask.specialNote || '')}</textarea>
            </div>

            <div class="h-20 shrink-0 flex flex-col">
              <label class="block text-[11px] font-bold text-[#6B6760] mb-1 shrink-0">추후 참고사항</label>
              <textarea id="wd-next"
                oninput="updateSelectedWorkTaskField('${escJs(selectedTask.id)}', 'nextYearNote', this.value, false)"
                placeholder="다음에 같은 업무를 맡을 때 참고할 팁..."
                class="flex-1 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(selectedTask.nextYearNote || '')}</textarea>
            </div>

            <div class="flex items-center justify-end gap-1.5 shrink-0 pt-0.5">
              <button type="button" onclick="deleteSelectedWorkTask('${escJs(selectedTask.id)}')" class="px-3 py-1 rounded-lg text-[11px] font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>
              <button type="button" onclick="saveToastWorkDetail('${escJs(selectedTask.id)}')" class="px-3.5 py-1 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-[11px] font-semibold cursor-pointer">저장</button>
            </div>
          </div>
        `
      }
    </section>
  `;

  return `
    <div data-scroll-key="work-root" class="flex-1 flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap content-start lg:content-stretch min-w-0 h-full overflow-y-auto lg:overflow-hidden paper-scroll">
      ${col1}${col2}${col3}
    </div>
  `;
}

async function pushWorkProjectUpsert(project, previousName = '') {
  if (!isLiveMode() || !project) return;
  const res = await callGasApi('upsertWorkProject', {
    id: project.id,
    notionPageId: project.notionPageId || '',
    name: project.name,
    previousName,
    color: project.color || 'default',
    targetDate: project.targetDate || '',
    memo: project.memo || '',
    gcalEventId: project.gcalEventId || '',
  });
  if (res?.project) {
    const oldId = project.id;
    Object.assign(project, res.project);
    if (state.selectedWorkProjectId === oldId) state.selectedWorkProjectId = project.id;
    state.events.forEach(ev => {
      if (ev.workProjectId === oldId) ev.workProjectId = project.id;
    });
    syncWorkProjectCalendarEventLocal(project, res.calendarEvent);
    saveState();
  }
}

function openWorkProjectModal(projectId) {
  const existing = projectId ? (state.workProjects || []).find(p => p.id === projectId) : null;
  const initColor = existing?.color || '#3872A8';
  document.getElementById('modal-subtitle').textContent = '원하는 색상을 자유롭게 고를 수 있으며, 목표일을 입력하면 구글 캘린더(업무)에도 자동 표시됩니다.';
  document.getElementById('modal-title').textContent = existing ? '프로젝트 수정' : '새 프로젝트 추가';

  document.getElementById('modal-body').innerHTML = `
    <form id="work-proj-modal-form" onsubmit="saveWorkProjectModal(event, '${existing ? escJs(existing.id) : ''}')" class="space-y-3">
      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1">프로젝트 이름</label>
        <input id="wp-modal-name" type="text" required value="${esc(existing?.name || '')}"
          placeholder="예: 2026 교내 학술제, 방과후(토요), 기말고사 출제"
          class="w-full text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#1E2D5A]" />
      </div>
      <div>
        <div class="flex items-center justify-between mb-1">
          <label class="text-[11px] font-bold text-[#6B6760]">목표일 (선택 · 비워두면 D-Day 없는 상시 프로젝트)</label>
          <button type="button" onclick="document.getElementById('wp-modal-date').value=''" class="text-[10.5px] font-semibold text-[#6B6760] hover:underline cursor-pointer">날짜 비우기</button>
        </div>
        <input id="wp-modal-date" type="date" value="${existing?.targetDate || ''}"
          class="w-full text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#1E2D5A]" />
      </div>
      <div>
        <div class="flex items-center justify-between mb-1.5">
          <label class="text-[11px] font-bold text-[#6B6760]">프로젝트 색상</label>
          <label class="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[#1E2D5A] cursor-pointer">
            <input id="wp-modal-color-hex" type="color" value="${getColorDotHex(initColor)}"
              oninput="pickWorkProjectModalColor(this.value)"
              class="diary-color-input w-6 h-6" />
            <span id="wp-modal-color-label">${esc(getColorDotHex(initColor))}</span>
          </label>
        </div>
        <input id="wp-modal-color" type="hidden" value="${esc(initColor)}" />
        <div class="grid grid-cols-5 gap-1.5">
          ${COLOR_PRESETS.map(c => {
            const b = getColorBadgeAttrs(c.id);
            const isSel = isSameColorVal(initColor, c.id);
            return `
              <button type="button" data-wp-color="${c.id}" onclick="pickWorkProjectModalColor('${c.id}')"
                style="${b.style}"
                class="wp-color-btn px-2 py-1.5 rounded-lg text-[11px] font-bold text-center cursor-pointer transition-all ${b.cls} ${isSel ? 'ring-2 ring-[#1E2D5A]' : 'hover:opacity-85'}">
                ${c.label}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </form>
  `;

  document.getElementById('modal-footer').innerHTML = `
    <div>
      ${existing ? `<button type="button" onclick="deleteWorkProject('${escJs(existing.id)}'); closeModal();" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">삭제</button>` : ''}
    </div>
    <div class="flex items-center gap-1.5">
      <button type="button" onclick="closeModal()" class="px-3 py-1.5 rounded-lg text-xs text-[#6B6760] hover:bg-[#EAE6DC] cursor-pointer">취소</button>
      <button type="button" onclick="document.getElementById('work-proj-modal-form')?.requestSubmit()" class="px-3.5 py-1.5 rounded-lg bg-[#1E2D5A] text-white text-xs font-semibold cursor-pointer">저장</button>
    </div>
  `;
  showModal();
  setTimeout(() => document.getElementById('wp-modal-name')?.focus(), 40);
}

function pickWorkProjectModalColor(colorId) {
  const clean = resolveColorHex(colorId, DEFAULT_COLOR_HEX);
  const hidden = document.getElementById('wp-modal-color');
  if (hidden) hidden.value = clean;
  const hexInp = document.getElementById('wp-modal-color-hex');
  if (hexInp) hexInp.value = clean;
  const lbl = document.getElementById('wp-modal-color-label');
  if (lbl) lbl.textContent = clean;
  document.querySelectorAll('.wp-color-btn').forEach(btn => {
    const isSel = isSameColorVal(btn.getAttribute('data-wp-color'), clean);
    btn.classList.toggle('ring-2', isSel);
    btn.classList.toggle('ring-[#1E2D5A]', isSel);
  });
}

async function saveWorkProjectModal(e, projectId) {
  e.preventDefault();
  const name = (document.getElementById('wp-modal-name')?.value || '').trim();
  const targetDate = (document.getElementById('wp-modal-date')?.value || '').trim();
  const color = document.getElementById('wp-modal-color')?.value || 'default';
  if (!name) return;

  if (!Array.isArray(state.workProjects)) state.workProjects = [];
  let target = null;
  let previousName = '';

  let prevProjSnap = null;
  if (projectId) {
    target = state.workProjects.find(p => p.id === projectId);
    if (target) {
      prevProjSnap = deepClone(target);
      previousName = target.name;
      if (previousName !== name && state.workProjects.some(p => p.id !== projectId && p.name === name)) {
        showToast('이미 존재하는 프로젝트 이름입니다', true);
        return;
      }
      target.name = name;
      target.targetDate = targetDate;
      target.color = color;
      if (previousName !== name) {
        state.workTasks.forEach(t => {
          if (t.category === previousName) t.category = name;
        });
      }
    }
  } else {
    if (state.workProjects.some(p => p.name === name)) {
      showToast('이미 존재하는 프로젝트 이름입니다', true);
      return;
    }
    target = {
      id: 'wp-' + Date.now(),
      notionPageId: '',
      name,
      color,
      targetDate,
      memo: '',
      gcalEventId: ''
    };
    state.workProjects.unshift(target);
    state.selectedWorkProjectId = target.id;
  }

  if (target) syncWorkProjectCalendarEventLocal(target);
  const nextProjSnap = target ? deepClone(target) : null;
  closeModal();
  saveState(target?.targetDate ? '프로젝트가 저장되고 달력에 반영되었습니다' : '프로젝트가 저장되었습니다');
  syncAuxStateDebounced();
  renderAll();

  if (target && prevProjSnap) {
    pushUndoEntry({
      label: `프로젝트 [${nextProjSnap.name}] 수정`,
      undo: async () => {
        const curName = target.name;
        target.name = prevProjSnap.name;
        target.targetDate = prevProjSnap.targetDate;
        target.color = prevProjSnap.color;
        if (curName !== prevProjSnap.name) {
          state.workTasks.forEach(t => { if (t.category === curName) t.category = prevProjSnap.name; });
        }
        syncWorkProjectCalendarEventLocal(target);
        saveState();
        syncAuxStateDebounced();
        renderAll();
        if (isLiveMode()) {
          await pushWorkProjectUpsert(target, curName);
          renderAll();
        }
      },
      redo: async () => {
        const curName = target.name;
        target.name = nextProjSnap.name;
        target.targetDate = nextProjSnap.targetDate;
        target.color = nextProjSnap.color;
        if (curName !== nextProjSnap.name) {
          state.workTasks.forEach(t => { if (t.category === curName) t.category = nextProjSnap.name; });
        }
        syncWorkProjectCalendarEventLocal(target);
        saveState();
        syncAuxStateDebounced();
        renderAll();
        if (isLiveMode()) {
          await pushWorkProjectUpsert(target, curName);
          renderAll();
        }
      },
    });
  }

  if (isLiveMode() && target) {
    try {
      await pushWorkProjectUpsert(target, previousName);
      renderAll();
    } catch (err) {
      showToast('드라이브·달력 프로젝트 동기화 실패: ' + err.message, true);
    }
  }
}

function selectWorkProject(projectId) {
  state.selectedWorkProjectId = projectId || '';
  state.selectedWorkTaskId = null;
  scrollResetKeys.add('work-tasks');
  saveState();
  renderAll();
}

// --- Work Project Roadmap Drag-and-Drop Reordering ---
function handleWorkProjectDragStart(e, projectId) {
  draggedWorkProjectId = projectId;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', projectId);
  e.currentTarget.classList.add('opacity-50');
}

function handleWorkProjectDragOver(e, targetProjectId) {
  if (!draggedWorkProjectId || draggedWorkProjectId === targetProjectId) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';

  const rect = e.currentTarget.getBoundingClientRect();
  const isAfter = (e.clientY - rect.top) > (rect.height / 2);
  workProjectDropPos = isAfter ? 'after' : 'before';

  e.currentTarget.classList.remove('border-t-2', 'border-t-[#1E2D5A]', 'border-b-2', 'border-b-[#1E2D5A]');
  if (isAfter) {
    e.currentTarget.classList.add('border-b-2', 'border-b-[#1E2D5A]');
  } else {
    e.currentTarget.classList.add('border-t-2', 'border-t-[#1E2D5A]');
  }
}

function handleWorkProjectDragLeave(e) {
  e.currentTarget.classList.remove('border-t-2', 'border-t-[#1E2D5A]', 'border-b-2', 'border-b-[#1E2D5A]');
}

function handleWorkProjectDrop(e, targetProjectId) {
  e.preventDefault();
  e.currentTarget.classList.remove('border-t-2', 'border-t-[#1E2D5A]', 'border-b-2', 'border-b-[#1E2D5A]');
  const srcId = draggedWorkProjectId || e.dataTransfer.getData('text/plain');
  draggedWorkProjectId = null;
  if (!srcId || srcId === targetProjectId) return;

  const list = Array.isArray(state.workProjects) ? state.workProjects : [];
  const fromIdx = list.findIndex(p => p.id === srcId);
  let toIdx = list.findIndex(p => p.id === targetProjectId);
  if (fromIdx === -1 || toIdx === -1) return;

  const prevOrderIds = list.map(p => p.id);
  const [moved] = list.splice(fromIdx, 1);
  toIdx = list.findIndex(p => p.id === targetProjectId);
  const insertIdx = workProjectDropPos === 'after' ? toIdx + 1 : toIdx;
  list.splice(insertIdx, 0, moved);

  state.workProjects = list;
  const nextOrderIds = list.map(p => p.id);
  saveState('프로젝트 순서가 변경되었습니다');
  syncAuxStateDebounced();
  renderAll();

  const applyOrder = (ids) => {
    const byId = new Map((state.workProjects || []).map(p => [p.id, p]));
    const reordered = [];
    ids.forEach(id => { if (byId.has(id)) { reordered.push(byId.get(id)); byId.delete(id); } });
    byId.forEach(p => reordered.push(p));
    state.workProjects = reordered;
    saveState();
    syncAuxStateDebounced();
    renderAll();
  };

  pushUndoEntry({
    label: `프로젝트 [${moved.name}] 순서 변경`,
    undo: () => applyOrder(prevOrderIds),
    redo: () => applyOrder(nextOrderIds),
  });
}

function handleWorkProjectDragEnd() {
  draggedWorkProjectId = null;
  document.querySelectorAll('.wp-drag-card').forEach(el => {
    el.classList.remove('opacity-50', 'border-t-2', 'border-t-[#1E2D5A]', 'border-b-2', 'border-b-[#1E2D5A]');
  });
}

function updateWorkProjectMemo(projectId, val) {
  const p = (state.workProjects || []).find(x => x.id === projectId);
  if (!p) return;
  const prevMemo = p.memo || '';
  p.memo = val;
  saveState();
  syncAuxStateDebounced();
  scheduleDebouncedSync(`wproj::${projectId}`, () => pushWorkProjectUpsert(p), 1200);

  pushUndoEntry({
    label: `프로젝트 [${p.name}] 메모 수정`,
    coalesceKey: `wproj-memo::${projectId}`,
    undo: () => {
      p.memo = prevMemo;
      saveState();
      syncAuxStateDebounced();
      renderAll();
      scheduleDebouncedSync(`wproj::${projectId}`, () => pushWorkProjectUpsert(p), 400);
    },
    redo: () => {
      p.memo = val;
      saveState();
      syncAuxStateDebounced();
      renderAll();
      scheduleDebouncedSync(`wproj::${projectId}`, () => pushWorkProjectUpsert(p), 400);
    },
  });
}

async function saveToastWorkProjectMemo(projectId) {
  const p = (state.workProjects || []).find(x => x.id === projectId);
  if (!p) return;
  const mEl = document.getElementById('wp-center-memo');
  if (mEl) p.memo = mEl.value;
  saveState('프로젝트 메모가 저장되었습니다');
  syncAuxStateDebounced();

  if (isLiveMode()) {
    try {
      if (debounceTimers[`wproj::${projectId}`]) clearTimeout(debounceTimers[`wproj::${projectId}`]);
      await pushWorkProjectUpsert(p);
    } catch (err) {
      showToast('프로젝트 메모 드라이브 저장 실패: ' + err.message, true);
    }
  }
}

async function deleteWorkProject(projectId) {
  const idx = (state.workProjects || []).findIndex(p => p.id === projectId);
  if (idx === -1) return;
  const savedTarget = deepClone(state.workProjects[idx]);
  let currentRef = savedTarget;
  const affectedTaskIds = state.workTasks.filter(t => t.category === savedTarget.name).map(t => t.id);
  const removedCalEvents = deepClone(state.events.filter(e => e.workProjectId === projectId));
  const prevSelectedProjId = state.selectedWorkProjectId;
  const deleteKey = `wproj-del::${savedTarget.id}::${Date.now()}`;

  const commitServerDelete = async () => {
    if (!isLiveMode()) return;
    await callGasApi('deleteWorkProject', {
      id: currentRef.id,
      notionPageId: currentRef.notionPageId || '',
      name: currentRef.name,
      gcalEventId: currentRef.gcalEventId || '',
    });
  };

  const applyLocalDelete = () => {
    state.workProjects = state.workProjects.filter(p => p.id !== currentRef.id);
    state.events = state.events.filter(e => e.workProjectId !== currentRef.id);
    state.workTasks.forEach(t => {
      if (t.category === currentRef.name) t.category = '';
    });
    if (state.selectedWorkProjectId === currentRef.id) {
      state.selectedWorkProjectId = '';
    }
    saveState();
    syncAuxStateDebounced();
    renderAll();
  };

  applyLocalDelete();
  let pendingRec = isLiveMode() ? scheduleDelayedDelete(deleteKey, commitServerDelete) : null;

  const entryId = pushUndoEntry({
    label: `프로젝트 [${savedTarget.name}] 삭제`,
    undo: async () => {
      const canceled = cancelDelayedDelete(deleteKey);
      const restored = deepClone(currentRef);
      if (!canceled && pendingRec && pendingRec.committed) {
        restored.notionPageId = '';
        restored.gcalEventId = '';
      }
      if (!state.workProjects.some(p => p.id === restored.id)) {
        state.workProjects.splice(Math.min(idx, state.workProjects.length), 0, restored);
      }
      const affectedSet = new Set(affectedTaskIds);
      state.workTasks.forEach(t => {
        if (affectedSet.has(t.id)) t.category = restored.name;
      });
      if (canceled) {
        removedCalEvents.forEach(ev => {
          if (!state.events.some(x => x.id === ev.id)) state.events.push(deepClone(ev));
        });
      } else {
        syncWorkProjectCalendarEventLocal(restored);
      }
      state.selectedWorkProjectId = prevSelectedProjId;
      currentRef = restored;
      saveState();
      syncAuxStateDebounced();
      renderAll();

      if (isLiveMode() && !canceled && pendingRec && pendingRec.committed) {
        await pushWorkProjectUpsert(restored);
        for (const t of state.workTasks) {
          if (affectedSet.has(t.id)) await pushWorkTaskUpdate(t);
        }
        renderAll();
      }
    },
    redo: async () => {
      applyLocalDelete();
      pendingRec = isLiveMode() ? scheduleDelayedDelete(deleteKey, commitServerDelete, 100) : null;
    },
  });

  showToast(`프로젝트 [${savedTarget.name}] 삭제됨`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });
}

function setWorkStatusFilter(st) {
  state.workStatusFilter = st;
  state.selectedWorkTaskId = null;
  scrollResetKeys.add('work-tasks');
  renderAll();
}

async function toggleWorkTaskStar(id) {
  const task = state.workTasks.find(t => t.id === id);
  if (!task) return;
  const prevSync = Boolean(task.syncCalendar);
  const prevDue = task.dueDate || '';
  const nextSync = !prevSync;
  const nextDue = (nextSync && !prevDue) ? TODAY_STR : prevDue;

  const applyStar = async (syncVal, dueVal) => {
    task.syncCalendar = syncVal;
    task.dueDate = dueVal;
    syncWorkTaskCalendarEventLocal(task);
    saveState();
    renderAll();

    if (isLiveMode()) {
      try {
        if (debounceTimers[`work::${id}`]) clearTimeout(debounceTimers[`work::${id}`]);
        await pushWorkTaskUpdate(task);
      } catch (err) {
        showToast('달력 별표 동기화 실패: ' + err.message, true);
      }
    }
  };

  pushUndoEntry({
    label: `업무 [${task.title}] 달력 표시 ${nextSync ? '켜기' : '끄기'}`,
    undo: () => applyStar(prevSync, prevDue),
    redo: () => applyStar(nextSync, nextDue),
  });

  showToast(nextSync ? `달력(${nextDue})에 업무가 추가되었습니다` : '달력에서 업무 표시가 해제되었습니다');
  await applyStar(nextSync, nextDue);
}

async function pushWorkTaskUpdate(task) {
  if (!isLiveMode() || !task || String(task.id).startsWith('temp-')) return;
  const res = await callGasApi('updateWorkTask', {
    ...task,
    syncCalendar: Boolean(task.syncCalendar),
  });
  if (res?.task && typeof res.task.gcalEventId === 'string') {
    task.gcalEventId = res.task.gcalEventId;
  } else if (!task.syncCalendar) {
    task.gcalEventId = '';
  }
  if (res?.calendarEvent) {
    syncWorkTaskCalendarEventLocal(task, res.calendarEvent);
  } else if (!task.syncCalendar) {
    syncWorkTaskCalendarEventLocal(task, null);
  }
  saveState();
}

async function addQuickWorkTask(e) {
  e.preventDefault();
  const titleInput = document.getElementById('wt-quick-title');
  const title = titleInput.value.trim();
  if (!title) return;
  const dueDate = document.getElementById('wt-quick-date').value || TODAY_STR;

  const activeProject = (state.selectedWorkProjectId && state.selectedWorkProjectId !== '__UNASSIGNED__')
    ? (state.workProjects || []).find(p => p.id === state.selectedWorkProjectId)
    : null;
  const category = activeProject ? activeProject.name : '';

  const tempId = 'temp-wt-' + Date.now();
  const newTask = {
    id: tempId,
    category,
    title,
    dueDate,
    status: '시작 전',
    syncCalendar: false,
    memo: '',
    specialNote: '',
    nextYearNote: '',
    gcalEventId: ''
  };
  state.workTasks.unshift(newTask);
  state.selectedWorkTaskId = newTask.id;
  scrollResetKeys.add('wd-special');
  scrollResetKeys.add('wd-next');
  saveState(category ? `[${category}]에 새 업무가 추가되었습니다` : '새 미배정 업무가 추가되었습니다');
  renderAll();
  scrollToMobileEditor('work-editor-anchor');

  if (isLiveMode()) {
    try {
      const res = await callGasApi('createWorkTask', newTask);
      if (res?.task) {
        const oldId = newTask.id;
        const wasEditedLocally =
          newTask.title !== (res.task.title || '') ||
          (newTask.memo || '') !== (res.task.memo || '') ||
          (newTask.specialNote || '') !== (res.task.specialNote || '') ||
          (newTask.nextYearNote || '') !== (res.task.nextYearNote || '') ||
          (newTask.category || '') !== (res.task.category || '') ||
          (newTask.status || '시작 전') !== (res.task.status || '시작 전') ||
          (newTask.dueDate || '') !== (res.task.dueDate || '') ||
          Boolean(newTask.syncCalendar) !== Boolean(res.task.syncCalendar);

        newTask.id = res.task.id || newTask.id;
        if (res.task.notionPageId) newTask.notionPageId = res.task.notionPageId;
        if (res.task.gcalEventId) newTask.gcalEventId = res.task.gcalEventId;
        if (state.selectedWorkTaskId === oldId) state.selectedWorkTaskId = newTask.id;
        if (res.calendarEvent) syncWorkTaskCalendarEventLocal(newTask, res.calendarEvent);
        saveState();
        renderAll();
        if (wasEditedLocally) {
          scheduleDebouncedSync(`work::${newTask.id}`, () => pushWorkTaskUpdate(newTask), 600);
        }
      }
    } catch (err) {
      showToast('드라이브 업무 등록 실패: ' + err.message, true);
    }
  }
}

function selectWorkTask(id) {
  if (state.selectedWorkTaskId !== id) {
    scrollResetKeys.add('wd-special');
    scrollResetKeys.add('wd-next');
  }
  state.selectedWorkTaskId = id;
  saveState();
  renderAll();
  scrollToMobileEditor('work-editor-anchor');
}

async function toggleWorkTaskDone(id) {
  const task = state.workTasks.find(t => t.id === id);
  if (!task) return;
  const prevStatus = task.status || '시작 전';
  const nextStatus = prevStatus === '완료' ? '시작 전' : '완료';

  const applyStatus = async (stVal) => {
    task.status = stVal;
    if (task.syncCalendar) syncWorkTaskCalendarEventLocal(task);
    saveState();
    renderAll();
    if (isLiveMode()) {
      try {
        await pushWorkTaskUpdate(task);
      } catch (err) {
        showToast('업무 상태 동기화 실패: ' + err.message, true);
      }
    }
  };

  pushUndoEntry({
    label: `업무 [${task.title}] 상태 [${nextStatus}]`,
    undo: () => applyStatus(prevStatus),
    redo: () => applyStatus(nextStatus),
  });

  showToast(`업무 상태 [${nextStatus}] 반영됨`);
  await applyStatus(nextStatus);
}

function updateSelectedWorkTaskField(id, field, val, shouldRender = false) {
  const task = state.workTasks.find(t => t.id === id);
  if (!task) return;
  const prevVal = task[field] ?? '';
  let nextVal = val;
  if (field === 'title') {
    const trimmed = String(val || '').trim();
    if (!trimmed) return;
    nextVal = trimmed;
  }
  if (prevVal === nextVal) return;

  const applyField = (v, rerender = false) => {
    task[field] = v;
    if (field === 'memo') {
      const trimmedMemo = String(v || '').trim();
      document.querySelectorAll('[data-work-memo-preview]').forEach(el => {
        if (el.dataset.workMemoPreview === id) {
          el.textContent = trimmedMemo;
          el.classList.toggle('hidden', !trimmedMemo);
        }
      });
    }
    if (task.syncCalendar && ['title', 'dueDate', 'status', 'memo'].includes(field)) {
      syncWorkTaskCalendarEventLocal(task);
    }
    saveState();
    if (rerender) renderAll();
    scheduleDebouncedSync(`work::${id}`, () => pushWorkTaskUpdate(task), rerender ? 300 : 1200);
  };

  applyField(nextVal, shouldRender);
  if (shouldRender) showToast('업무 내용이 저장됨');

  const fieldNames = { title: '제목', category: '프로젝트', status: '상태', dueDate: '마감일', memo: '메모', specialNote: '특이사항', nextYearNote: '참고사항' };
  const isTypingField = ['title', 'memo', 'specialNote', 'nextYearNote'].includes(field);
  pushUndoEntry({
    label: `업무 [${task.title}] ${fieldNames[field] || '내용'} 수정`,
    coalesceKey: isTypingField ? `wt-field::${id}::${field}` : null,
    undo: () => applyField(prevVal, true),
    redo: () => applyField(nextVal, true),
  });
}

async function saveToastWorkDetail(id) {
  const task = state.workTasks.find(t => t.id === id);
  if (!task) return;
  const tEl = document.getElementById('wd-title');
  const mEl = document.getElementById('wd-memo');
  const sEl = document.getElementById('wd-special');
  const nEl = document.getElementById('wd-next');
  if (tEl && tEl.value.trim()) task.title = tEl.value.trim();
  if (mEl) task.memo = mEl.value.trim();
  if (sEl) task.specialNote = sEl.value.trim();
  if (nEl) task.nextYearNote = nEl.value.trim();
  if (task.syncCalendar) syncWorkTaskCalendarEventLocal(task);
  saveState('업무 상세 내용이 저장되었습니다');
  renderAll();

  if (isLiveMode()) {
    try {
      if (debounceTimers[`work::${id}`]) clearTimeout(debounceTimers[`work::${id}`]);
      await pushWorkTaskUpdate(task);
    } catch (err) {
      showToast('드라이브 업무 저장 실패: ' + err.message, true);
    }
  }
}

async function deleteSelectedWorkTask(id) {
  const idx = state.workTasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  const savedTarget = deepClone(state.workTasks[idx]);
  let currentRef = savedTarget;
  const removedCalEvents = deepClone(
    state.events.filter(e => e.workTaskId === id || (savedTarget.gcalEventId && e.gcalEventId === savedTarget.gcalEventId))
  );
  const deleteKey = `wtask-del::${savedTarget.id}::${Date.now()}`;

  const commitServerDelete = async () => {
    if (!isLiveMode() || String(currentRef.id).startsWith('temp-')) return;
    await callGasApi('deleteWorkTask', {
      id: currentRef.id,
      notionPageId: currentRef.notionPageId || currentRef.id,
      gcalEventId: currentRef.gcalEventId || ''
    });
  };

  const applyLocalDelete = () => {
    state.workTasks = state.workTasks.filter(t => t.id !== currentRef.id);
    state.events = state.events.filter(e => e.workTaskId !== currentRef.id && (!currentRef.gcalEventId || e.gcalEventId !== currentRef.gcalEventId));
    if (state.selectedWorkTaskId === currentRef.id) {
      state.selectedWorkTaskId = null;
    }
    saveState();
    renderAll();
  };

  applyLocalDelete();
  let pendingRec = isLiveMode() ? scheduleDelayedDelete(deleteKey, commitServerDelete) : null;

  const entryId = pushUndoEntry({
    label: `업무 [${savedTarget.title}] 삭제`,
    undo: async () => {
      const canceled = cancelDelayedDelete(deleteKey);
      const restored = deepClone(currentRef);
      if (!state.workTasks.some(t => t.id === restored.id)) {
        state.workTasks.splice(Math.min(idx, state.workTasks.length), 0, restored);
      }
      state.selectedWorkTaskId = restored.id;
      if (canceled) {
        removedCalEvents.forEach(ev => {
          if (!state.events.some(x => x.id === ev.id)) state.events.push(deepClone(ev));
        });
      } else if (restored.syncCalendar) {
        restored.gcalEventId = '';
        syncWorkTaskCalendarEventLocal(restored);
      }
      currentRef = restored;
      saveState();
      renderAll();

      if (isLiveMode() && !canceled && pendingRec && pendingRec.committed) {
        const res = await callGasApi('createWorkTask', { ...restored, gcalEventId: '' });
        if (res?.task) {
          const oldId = restored.id;
          Object.assign(restored, res.task);
          if (state.selectedWorkTaskId === oldId) state.selectedWorkTaskId = restored.id;
          if (res.calendarEvent) syncWorkTaskCalendarEventLocal(restored, res.calendarEvent);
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

  showToast(`업무 [${savedTarget.title}] 삭제됨`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });
}

function changeWorkMiniCalMonth(delta) {
  const next = new Date(state.workMiniCalYear ?? TODAY_YEAR, (state.workMiniCalMonth ?? TODAY_MONTH) + delta, 1);
  state.workMiniCalYear = next.getFullYear();
  state.workMiniCalMonth = next.getMonth();
  renderAll();
}

function resetWorkMiniCalMonth() {
  state.workMiniCalYear = TODAY_YEAR;
  state.workMiniCalMonth = TODAY_MONTH;
  renderAll();
}
