// =========================================================================
// TAB 2: 수업 — 비대칭 3등분 (20% 좌 허브 : 40% 중 시간표 : 40% 우 진도표 50% + 2열 성찰 50%)
// =========================================================================
function renderLesson() {
  const sessionMap = computeLessonSessions();
  const slots = getPeriodSlots();
  const weekDates = getWeekDatesFromSunday(state.lessonWeekStart);
  const monToFri = weekDates.slice(1, 6);
  const weekStartStr = monToFri[0].date;
  const weekEndStr = monToFri[4].date;

  // Nearest 10 upcoming academic + duty('근무') events (night & weekend included, no scrollbar)
  const isDutySchedule = (e) => e.category === '근무' || String(e.title || '').includes('근무');
  const academicEvents = state.events
    .filter(e => e.date >= TODAY_STR && (e.category === '학사일정' || isDutySchedule(e)))
    .slice()
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.startTime || '').localeCompare(b.startTime || '');
    })
    .slice(0, 10);

  // Map this week's 수업·면학 + 근무 events with overlap/연강 spans
  const cellStartMap = Array.from({ length: slots.length }, () => [[], [], [], [], []]);
  const weekLessons = state.events
    .filter(e => (e.category === '수업·면학' || e.category === '근무') && e.date >= weekStartStr && e.date <= weekEndStr)
    .slice()
    .sort((a, b) => (a.startTime || '08:40').localeCompare(b.startTime || '08:40'));

  weekLessons.forEach(ev => {
    const dayIdx = monToFri.findIndex(d => d.date === ev.date);
    const range = getEventPeriodRange(ev, slots);
    if (dayIdx !== -1 && range) {
      cellStartMap[range.startIdx][dayIdx].push({ ev, span: range.span, startIdx: range.startIdx, endIdx: range.endIdx });
    }
  });

  // Build skip matrix for rowspan merging (연강 처리)
  const skipMatrix = Array.from({ length: slots.length }, () => [false, false, false, false, false]);
  const cellRowSpan = Array.from({ length: slots.length }, () => [1, 1, 1, 1, 1]);

  for (let dIdx = 0; dIdx < 5; dIdx++) {
    for (let pIdx = 0; pIdx < slots.length; pIdx++) {
      if (skipMatrix[pIdx][dIdx]) continue;
      const entries = cellStartMap[pIdx][dIdx];
      if (entries.length === 1 && entries[0].span > 1) {
        let effectiveSpan = 1;
        for (let k = 1; k < entries[0].span && (pIdx + k) < slots.length; k++) {
          if (cellStartMap[pIdx + k][dIdx].length === 0) {
            effectiveSpan = k + 1;
          } else {
            break;
          }
        }
        if (effectiveSpan > 1) {
          cellRowSpan[pIdx][dIdx] = effectiveSpan;
          for (let k = 1; k < effectiveSpan; k++) {
            skipMatrix[pIdx + k][dIdx] = true;
          }
        }
      }
    }
  }

  const subjects = getAllAvailableSubjects(sessionMap);
  if (!subjects.includes(state.selectedCurriculumSubject) && subjects.length > 0) {
    state.selectedCurriculumSubject = subjects[0];
  }
  const activeSubj = state.selectedCurriculumSubject;

  const subjLessons = state.events
    .filter(e => e.category === '수업·면학')
    .map(e => ({ ev: e, meta: sessionMap[e.id] }))
    .filter(x => x.meta && x.meta.subject === activeSubj && !x.meta.isExcluded && x.meta.className);

  const classList = Array.from(new Set(subjLessons.map(x => x.meta.className))).sort();
  if (classList.length === 0) classList.push('학급');

  const maxSession = Math.max(
    16,
    ...subjLessons.map(x => x.meta.session || 0),
    ...Object.keys(state.curriculumTopics[activeSubj] || {}).map(Number)
  );

  const cellDateMap = {};
  subjLessons.forEach(({ ev, meta }) => {
    const key = `${meta.session}::${meta.className}`;
    const [, mStr, dStr] = ev.date.split('-');
    cellDateMap[key] = {
      dateLabel: `${parseInt(mStr, 10)}/${parseInt(dStr, 10)}`,
      fullDate: ev.date,
      eventId: ev.id,
      isThisWeek: ev.date >= weekStartStr && ev.date <= weekEndStr
    };
  });

  const topicsForSubj = state.curriculumTopics[activeSubj] || {};
  const activeSession = Math.min(Math.max(1, Number(state.selectedSessionNum) || 1), maxSession);
  const reflKey = `${activeSubj}::${activeSession}`;
  const currentRefl = state.sessionReflections[reflKey] || { reflection: '', studentReaction: '' };

  const selectedSlotEv = state.selectedLessonEventId
    ? state.events.find(x => x.id === state.selectedLessonEventId)
    : null;
  const selectedSlotMeta = selectedSlotEv ? (sessionMap[selectedSlotEv.id] || null) : null;
  const links = Array.isArray(state.lessonLinks) ? state.lessonLinks : [];

  // COL 1 (20%): 학사 · 근무(최근 10건 고정 칸 무스크롤) + 관련 링크 + 수업 자유메모
  const fixedAcademicSlots = Array.from({ length: 10 }, (_, idx) => academicEvents[idx] || null);
  const col1 = `
    <section class="w-full sm:w-[33%] lg:w-[20%] sm:h-full sm:min-h-[680px] lg:min-h-0 shrink-0 p-3 sm:p-3.5 border-b sm:border-r lg:border-b-0 border-[#E5E0D5] flex flex-col gap-2.5 sm:overflow-hidden min-w-0">
      <!-- 1) 학사 · 근무 (가장 가까운 10건 고정 칸, 빈 칸도 높이 유지, 스크롤 없음) -->
      <div class="bg-white border border-[#E5E0D5] rounded-xl p-2.5 flex flex-col gap-1 overflow-hidden shrink-0">
        <h3 class="text-xs font-bold text-[#1E2D5A] mb-0.5 shrink-0">학사 · 근무</h3>
        <div class="flex flex-col gap-[3px] overflow-hidden">
          ${fixedAcademicSlots.map(ev => {
            if (!ev) {
              return `<div class="h-[23px] px-2 rounded-md bg-[#FCFBF7] border border-dashed border-[#EFECE4] shrink-0"></div>`;
            }
            const isDuty = isDutySchedule(ev);
            const timeInfo = ev.startTime ? ` ${ev.startTime}${ev.endTime ? '~' + ev.endTime : ''}` : '';
            const tooltip = `${ev.date}${timeInfo} · ${ev.title}${ev.description ? '\n' + ev.description : ''}`;
            return `<div class="h-[23px] flex items-center gap-1.5 text-[10.5px] px-2 rounded-md leading-tight shrink-0 ${isDuty ? 'bg-[#FCECF0] border border-[#F2CFD8]/90' : 'bg-[#F6F4EE]'}" title="${esc(tooltip)}">
                <span class="text-[10px] font-bold shrink-0 ${isDuty ? 'text-[#8C2D46]' : 'text-[#1E2D5A]'}">${ev.date.slice(5)}</span>
                <span class="truncate flex-1 ${isDuty ? 'font-semibold text-[#8C2D46]' : 'font-medium text-[#2C2B28]'}">${esc(ev.title)}</span>
              </div>`;
          }).join('')}
        </div>
      </div>

      <!-- 2) 관련 페이지 링크 허브 -->
      <div class="bg-white border border-[#E5E0D5] rounded-xl p-2.5 flex flex-col gap-1.5 shrink-0">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold text-[#1E2D5A]">관련 링크</h3>
          <button type="button" onclick="openLinkModal('lesson', null)" class="text-[10.5px] font-semibold text-[#1E2D5A] hover:underline cursor-pointer">+ 추가</button>
        </div>
        <div data-scroll-key="lesson-links" class="grid grid-cols-2 gap-1.5 max-h-[118px] overflow-y-auto paper-scroll pr-0.5">
          ${links.map(lnk => `
            <button type="button"
              onpointerdown="handleLinkPointerDown(event, 'lesson', '${escJs(lnk.id)}')"
              onpointerup="handleLinkPointerEnd()"
              onpointerleave="handleLinkPointerEnd()"
              onpointercancel="handleLinkPointerEnd()"
              onclick="handleLinkClick(event, 'lesson', '${escJs(lnk.id)}')"
              oncontextmenu="event.preventDefault(); openLinkModal('lesson', '${escJs(lnk.id)}')"
              title="${esc(lnk.name + (lnk.url ? ' (' + lnk.url + ')' : '') + ' — 클릭: 이동 / 꾹 누르기(우클릭): 편집')}"
              class="link-box-btn px-2 py-1.5 rounded-lg border border-[#E5E0D5] bg-[#FCFBF7] hover:bg-[#EEF3FA] hover:border-[#1E2D5A]/45 text-[11px] font-semibold text-[#1E2D5A] transition-colors cursor-pointer flex items-center justify-between gap-1 min-w-0">
              <span class="truncate">${esc(lnk.name)}</span>
              <span class="text-[9.5px] text-[#8C867C] shrink-0">↗</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- 3) 수업 자유메모 -->
      <div class="flex-1 min-h-[120px] sm:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-2.5 flex flex-col overflow-hidden">
        <textarea id="lesson-scratchpad-box"
          oninput="updateStateText('lessonScratchpad', this.value)"
          placeholder="수업 관련 간단 메모, 인쇄물, 전달사항..."
          class="flex-1 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(state.lessonScratchpad || '')}</textarea>
      </div>
    </section>
  `;

  // COL 2 (40%, Full Height): 시간표 (6글자 과목명 여백 확보 + 11교시 세로 스크롤 없이 꽉 차게 배치)
  const col2 = `
    <section id="lesson-list-anchor" class="w-full sm:w-[67%] lg:w-[40%] min-h-[540px] sm:h-full sm:min-h-[680px] lg:min-h-0 shrink-0 p-3 sm:p-3.5 border-b lg:border-b-0 lg:border-r border-[#E5E0D5] flex flex-col gap-2 sm:overflow-hidden min-w-0">
      <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-1.5 shrink-0">
        <h2 class="text-base font-bold text-[#1E2D5A]">시간표</h2>
        <div class="flex items-center gap-1">
          <button type="button" onclick="shiftLessonWeek(-7)" class="px-1.5 py-0.5 rounded border border-[#E5E0D5] bg-white hover:bg-[#F6F4EE] text-[10.5px] font-medium cursor-pointer">&lt;</button>
          <button type="button" onclick="resetLessonWeek()" class="px-2 py-0.5 rounded border border-[#E5E0D5] bg-white hover:bg-[#F6F4EE] text-[10.5px] font-medium cursor-pointer">이번 주</button>
          <button type="button" onclick="shiftLessonWeek(7)" class="px-1.5 py-0.5 rounded border border-[#E5E0D5] bg-white hover:bg-[#F6F4EE] text-[10.5px] font-medium cursor-pointer">&gt;</button>
        </div>
      </div>

      <div class="flex-1 min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-1 flex flex-col overflow-hidden">
        <div data-scroll-key="lesson-timetable" class="flex-1 min-h-0 overflow-x-auto overflow-y-auto sm:overflow-y-hidden paper-scroll">
          <table class="w-full h-full border-collapse table-fixed min-w-[360px]" style="font-size: 9.5pt;">
            <thead class="sticky top-0 bg-white z-10">
              <tr class="border-b border-[#E5E0D5] text-[#6B6760]">
                <th onclick="openPeriodTimeSettingsModal()" title="클릭하여 교시별 시작·종료 시각 설정"
                  class="py-1 w-[68px] whitespace-nowrap text-center font-bold cursor-pointer hover:text-[#1E2D5A]" style="font-size: 9pt;">교시</th>
                ${monToFri.map(d => `
                  <th class="py-1 px-0.5 text-center whitespace-nowrap ${d.isToday ? 'bg-[#FBF6E8] text-[#1E2D5A] font-bold rounded-t' : 'font-semibold'}" style="font-size: 9pt;">
                    ${d.dow} <span class="font-normal opacity-80">${d.label}</span>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F2EFE8]">
              ${slots.map((slot, pIdx) => `
                <tr style="height: calc(100% / ${slots.length});">
                  <!-- 3-line Period Cell: 교시 / 시작시간 / 끝시간 (Click to configure) -->
                  <td onclick="openPeriodTimeSettingsModal(${pIdx})" title="클릭하여 교시 시간 수정"
                    class="py-0.5 px-1 text-center bg-[#FAF9F5] hover:bg-[#EEF3FA] cursor-pointer transition-colors border-r border-[#EFECE4] align-middle whitespace-nowrap">
                    <div class="font-bold text-[#2C2B28] leading-[1.1]" style="font-size: 9pt;">${esc(slot.period)}</div>
                    <div class="text-[#6B6760] leading-[1.08]" style="font-size: 8pt;">${esc(slot.start)}</div>
                    <div class="text-[#99948B] leading-[1.08]" style="font-size: 8pt;">${esc(slot.end)}</div>
                  </td>
                  ${monToFri.map((d, dIdx) => {
                    if (skipMatrix[pIdx][dIdx]) return '';
                    const entries = cellStartMap[pIdx][dIdx];
                    const rSpan = cellRowSpan[pIdx][dIdx];
                    return `
                      <td ${rSpan > 1 ? `rowspan="${rSpan}"` : ''}
                        ondragover="handleTimetableDragOver(event)"
                        ondragleave="handleTimetableDragLeave(event)"
                        ondrop="handleTimetableDrop(event, '${d.date}', ${pIdx})"
                        class="tt-drop-cell p-[1.5px] align-stretch border-r last:border-r-0 border-[#F2EFE8] ${d.isToday ? 'bg-[#FBF6E8]/55' : ''}">
                        ${entries.length === 0
                          ? `<button type="button" onclick="openLessonSlotInlineAdd('${d.date}', ${pIdx})" class="w-full h-full min-h-[32px] lg:min-h-0 rounded hover:bg-[#F2EFE8] cursor-pointer transition-colors"></button>`
                          : `<div class="h-full flex flex-col gap-0.5">
                              ${entries.map(({ ev, span }) => {
                                const meta = sessionMap[ev.id] || {};
                                const subjKey = meta.subject || ev.title || '';
                                const line1Title = meta.subject || ev.title || '';
                                const line2Room = meta.className || '';
                                const line3Session = meta.session ? `${meta.session}차시` : '';
                                const isSlotSelected = state.selectedLessonEventId === ev.id;
                                const cellAttr = getSubjectCellAttrs(ev.title, subjKey, ev.category);
                                return `
                                  <button type="button"
                                    draggable="true"
                                    ondragstart="handleTimetableDragStart(event, '${escJs(ev.id)}', ${span})"
                                    ondragend="handleTimetableDragEnd()"
                                    onpointerdown="handleLessonSlotPointerDown(event, '${escJs(ev.id)}')"
                                    onpointerup="handleLessonSlotPointerEnd()"
                                    onpointerleave="handleLessonSlotPointerEnd()"
                                    onpointercancel="handleLessonSlotPointerEnd()"
                                    onclick="handleLessonSlotClick('${escJs(ev.id)}')"
                                    oncontextmenu="event.preventDefault(); openTimetableEventModal('${escJs(ev.id)}')"
                                    title="${esc((ev.startTime || '') + (ev.endTime ? '~' + ev.endTime : '') + ' ' + ev.title + (ev.description ? '\n' + ev.description : '') + '\n드래그: 이동 / 꾹 누르기(우클릭): 캘린더·색상 편집')}"
                                    style="${cellAttr.style}" class="link-box-btn w-full flex-1 min-h-[32px] lg:min-h-0 px-0.5 py-0.5 rounded text-center cursor-grab active:cursor-grabbing hover:opacity-85 transition-all flex flex-col items-center justify-center gap-0 leading-tight ${cellAttr.cls} ${isSlotSelected ? 'ring-2 ring-[#1E2D5A]' : ''}">
                                    <div class="w-full font-bold line-clamp-2 break-words" style="font-size: 9.5pt; line-height: 1.12;">${esc(line1Title)}</div>
                                    ${line2Room ? `<div class="w-full font-medium opacity-90 truncate" style="font-size: 8.5pt; line-height: 1.1;">${esc(line2Room)}</div>` : ''}
                                    ${line3Session ? `<div class="w-full font-semibold opacity-85 truncate" style="font-size: 8.2pt; line-height: 1.08;">${esc(line3Session)}</div>` : ''}
                                  </button>
                                `;
                              }).join('')}
                            </div>`
                        }
                      </td>
                    `;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${state.lessonSlotAddTarget ? `
          <form onsubmit="submitLessonSlotInlineAdd(event)" class="mt-1.5 pt-1.5 border-t border-[#EFECE4] flex flex-wrap items-center gap-1 text-xs shrink-0">
            <span class="text-[10.5px] font-bold text-[#1E2D5A]">${state.lessonSlotAddTarget.date.slice(5)} ${slots[state.lessonSlotAddTarget.periodIdx]?.period || ''}:</span>
            <select id="inline-slot-cat" onchange="toggleInlineSlotCatPlaceholder()" class="bg-[#F6F4EE] border border-[#E5E0D5] rounded px-1 py-0.5 text-[10.5px] font-bold text-[#1E2D5A] focus:outline-none">
              <option value="수업·면학">수업</option>
              <option value="근무">근무</option>
            </select>
            <input id="inline-slot-subj" type="text" value="${esc(activeSubj)}" placeholder="과목(공강)" class="w-16 bg-[#FCFBF7] border border-[#E5E0D5] rounded px-1.5 py-0.5 text-xs" />
            <input id="inline-slot-cls" type="text" placeholder="교실(3-1)" class="w-14 bg-[#FCFBF7] border border-[#E5E0D5] rounded px-1.5 py-0.5 text-xs" />
            <div class="ml-auto flex gap-1">
              <button type="button" onclick="cancelLessonSlotInlineAdd()" class="px-1.5 py-0.5 rounded text-[10.5px] text-[#6B6760] hover:bg-[#F2EFE8] cursor-pointer">취소</button>
              <button type="submit" class="px-2 py-0.5 rounded bg-[#1E2D5A] text-white text-[10.5px] font-semibold cursor-pointer">추가</button>
            </div>
          </form>
        ` : ''}
      </div>
    </section>
  `;

  // COL 3 (40%, Full Height): 빈 상태(기본) / 전체 진도표 50% + 2열 성찰 50% / 공강·면학 메모장
  let col3Inner = '';
  if (state.lessonRightMode === 'empty') {
    col3Inner = `
      <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-2 shrink-0">
        <div class="flex items-center gap-2 min-w-0">
          <h2 class="text-base font-bold text-[#1E2D5A] shrink-0">전체 진도표</h2>
          <select onchange="if (this.value) selectCurriculumSubject(this.value)"
            class="text-xs font-bold bg-white border border-[#E5E0D5] rounded-lg px-2 py-0.5 text-[#1E2D5A] focus:outline-none cursor-pointer">
            <option value="" selected disabled>과목 선택</option>
            ${subjects.map(subj => `<option value="${esc(subj)}">${esc(subj)}</option>`).join('')}
          </select>
        </div>
        <span class="text-[11px] font-medium text-[#8C867C] shrink-0">${esc(syncMeta.academicYear)}</span>
      </div>
      <div class="flex-1 min-h-[120px] sm:min-h-0 bg-white border border-[#E5E0D5] rounded-xl"></div>
    `;
  } else if (state.lessonRightMode === 'freePeriod') {
    col3Inner = `
      <div class="pb-2 border-b border-[#E5E0D5] flex items-center justify-between gap-2 shrink-0">
        <h2 class="text-base font-bold text-[#1E2D5A]">공강 · 면학 메모장</h2>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="scrollToMobileList('lesson-list-anchor')" class="sm:hidden px-2 py-1 rounded-lg bg-[#F6F4EE] border border-[#E5E0D5] text-[10.5px] font-bold text-[#1E2D5A] cursor-pointer">↑ 시간표</button>
          <button type="button" onclick="switchLessonToCurriculum()" class="px-2.5 py-1 rounded-lg bg-[#F6F4EE] hover:bg-[#EAE6DC] border border-[#E5E0D5] text-[11px] font-semibold text-[#1E2D5A] cursor-pointer">진도표 →</button>
        </div>
      </div>

      ${selectedSlotEv ? `
        <div class="bg-white border border-[#E5E0D5] rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-[11px] font-bold text-[#6B6760]">${selectedSlotEv.date.slice(5)} ${selectedSlotEv.startTime || ''}${selectedSlotEv.endTime ? '~' + selectedSlotEv.endTime : ''}</span>
            <span class="font-bold text-[#1E2D5A]">${esc(selectedSlotEv.title)}</span>
          </div>
          <button type="button" onclick="openTimetableEventModal('${escJs(selectedSlotEv.id)}')" class="px-2.5 py-1 rounded bg-[#F6F4EE] hover:bg-[#EAE6DC] border border-[#E5E0D5] text-[11px] font-semibold text-[#1E2D5A] cursor-pointer">캘린더 · 색상 편집</button>
        </div>
      ` : ''}

      <div class="flex-1 min-h-[300px] sm:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-3 flex flex-col space-y-2 overflow-hidden">
        <textarea id="free-period-memo-box"
          oninput="updateStateText('freePeriodMemo', this.value)"
          placeholder="공강 및 면학 시간에 처리할 학습지 인쇄, 학생 상담, 다음 수업 준비 사항을 자유롭게 기록하세요..."
          class="flex-1 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-3 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(state.freePeriodMemo || '')}</textarea>
        <div class="flex justify-end shrink-0">
          <button type="button" onclick="saveToastFreePeriodMemo()" class="px-3.5 py-1 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-[11px] font-semibold cursor-pointer">저장</button>
        </div>
      </div>
    `;
  } else {
    col3Inner = `
      <!-- 상단 50%: 전체 진도표 -->
      <div class="sm:h-[50%] min-h-[260px] sm:min-h-0 flex flex-col gap-2 overflow-hidden">
        <div class="pb-1.5 border-b border-[#E5E0D5] flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2 min-w-0">
            <h2 class="text-base font-bold text-[#1E2D5A] shrink-0">전체 진도표</h2>
            <select onchange="selectCurriculumSubject(this.value)" class="text-xs font-bold bg-white border border-[#E5E0D5] rounded-lg px-2 py-0.5 text-[#1E2D5A] focus:outline-none cursor-pointer">
              ${subjects.map(subj => `<option value="${esc(subj)}" ${activeSubj === subj ? 'selected' : ''}>${esc(subj)}</option>`).join('')}
            </select>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <span class="text-[11px] font-medium text-[#8C867C]">${esc(syncMeta.academicYear)}</span>
            <button type="button" onclick="scrollToMobileList('lesson-list-anchor')" class="sm:hidden px-2 py-0.5 rounded-md bg-[#F6F4EE] border border-[#E5E0D5] text-[10.5px] font-bold text-[#1E2D5A] cursor-pointer">↑ 시간표</button>
          </div>
        </div>

        <div id="curriculum-table-scroll" class="flex-1 min-h-0 overflow-y-auto paper-scroll bg-white border border-[#E5E0D5] rounded-xl">
          <table class="w-full text-xs border-collapse">
            <thead class="sticky top-0 bg-[#F6F4EE] z-10 border-b border-[#E5E0D5] text-[#5E5A53] text-[11px]">
              <tr>
                <th class="py-1.5 px-2 text-center w-16 whitespace-nowrap font-bold border-r border-[#EFECE4]">차시</th>
                <th class="py-1.5 px-2.5 text-left font-bold border-r border-[#EFECE4]">내용</th>
                ${classList.map(cls => `
                  <th class="py-1.5 px-1.5 text-center w-14 whitespace-nowrap font-bold border-r last:border-r-0 border-[#EFECE4]">${esc(cls)}</th>
                `).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EFECE4]">
              ${Array.from({ length: maxSession }, (_, idx) => idx + 1).map(secNum => {
                const rowHasThisWeek = classList.some(cls => cellDateMap[`${secNum}::${cls}`]?.isThisWeek);
                const isRowSelected = activeSession === secNum;
                const hasRefl = Boolean(
                  state.sessionReflections[`${activeSubj}::${secNum}`]?.reflection ||
                  state.sessionReflections[`${activeSubj}::${secNum}`]?.studentReaction
                );
                return `
                  <tr data-session-row="${secNum}" ${rowHasThisWeek ? 'data-current-week="true"' : ''}
                    onclick="selectCurriculumSession(${secNum})"
                    class="cursor-pointer transition-colors ${isRowSelected ? 'bg-[#EEF3FA]' : rowHasThisWeek ? 'bg-[#FBF6E8]/75' : 'hover:bg-[#FAF9F5]'}">
                    <td class="py-1.5 px-2 text-center w-16 whitespace-nowrap text-[11px] font-bold border-r border-[#EFECE4] ${isRowSelected ? 'text-[#1E2D5A]' : 'text-[#6B6760]'}">
                      <span>${secNum}차시</span>${hasRefl ? `<span class="inline-block w-1.5 h-1.5 rounded-full bg-[#3A7856] ml-1 align-middle"></span>` : ''}
                    </td>
                    <td class="py-1 px-2 border-r border-[#EFECE4]">
                      <input id="cur-topic-${secNum}" type="text"
                        value="${esc(topicsForSubj[secNum] || '')}"
                        onclick="event.stopPropagation(); if (${activeSession} !== ${secNum}) selectCurriculumSession(${secNum});"
                        oninput="updateCurriculumTopic('${escJs(activeSubj)}', ${secNum}, this.value)"
                        placeholder="${secNum}차시 수업 내용 입력..."
                        class="w-full bg-transparent text-xs text-[#2C2B28] focus:bg-white focus:px-1.5 focus:py-0.5 focus:ring-1 focus:ring-[#1E2D5A]/30 rounded focus:outline-none" />
                    </td>
                    ${classList.map(cls => {
                      const info = cellDateMap[`${secNum}::${cls}`];
                      if (!info) {
                        return `<td class="py-1.5 px-1 text-center text-[10.5px] text-[#D2CCC0] border-r last:border-r-0 border-[#EFECE4]">-</td>`;
                      }
                      return `
                        <td class="py-1 px-1 text-center border-r last:border-r-0 border-[#EFECE4]">
                          <span class="inline-block px-1.5 py-0.5 rounded text-[10.5px] font-semibold ${info.isThisWeek ? 'bg-[#1E2D5A] text-white' : 'bg-[#F2EFE8] text-[#4E4A43]'}">
                            ${info.dateLabel}
                          </span>
                        </td>
                      `;
                    }).join('')}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 하단 50%: 좌/우 반분할 차시별 성찰 노트 -->
      <div class="sm:h-[50%] min-h-[260px] sm:min-h-0 bg-white border border-[#E5E0D5] rounded-xl p-3 flex flex-col gap-2 overflow-hidden">
        <div class="flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-xs font-bold text-[#1E2D5A] shrink-0">${esc(activeSubj)} · ${activeSession}차시 성찰</span>
            <span id="sr-topic-preview" class="text-[11px] text-[#6B6760] truncate">${esc(topicsForSubj[activeSession] || '')}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${selectedSlotEv && selectedSlotMeta?.subject === activeSubj ? `
              <button type="button" onclick="openTimetableEventModal('${escJs(selectedSlotEv.id)}')" class="px-2 py-0.5 rounded-lg border border-[#E5E0D5] bg-[#F6F4EE] hover:bg-[#EAE6DC] text-[10.5px] font-semibold text-[#1E2D5A] cursor-pointer">슬롯 편집</button>
            ` : ''}
            <button type="button" onclick="saveToastSessionReflection('${escJs(activeSubj)}', ${activeSession})" class="px-3 py-1 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-[11px] font-semibold cursor-pointer">저장</button>
          </div>
        </div>

        <div class="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-hidden">
          <div class="flex flex-col min-h-0">
            <label class="text-[11px] font-bold text-[#6B6760] mb-1 shrink-0">내 수업 성찰</label>
            <textarea id="sr-reflection-box"
              oninput="updateSessionReflectionField('${escJs(activeSubj)}', ${activeSession}, 'reflection', this.value)"
              placeholder="수업 흐름, 시간 배분, 다음 반·내년 수업 개선점을 기록하세요..."
              class="flex-1 min-h-[110px] sm:min-h-0 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(currentRefl.reflection || '')}</textarea>
          </div>
          <div class="flex flex-col min-h-0">
            <label class="text-[11px] font-bold text-[#6B6760] mb-1 shrink-0">학생 반응 기록</label>
            <textarea id="sr-reaction-box"
              oninput="updateSessionReflectionField('${escJs(activeSubj)}', ${activeSession}, 'studentReaction', this.value)"
              placeholder="반별 학생 질문, 참여도, 어려워한 개념 및 세특 관찰 내용을 기록하세요..."
              class="flex-1 min-h-[110px] sm:min-h-0 w-full h-full resize-none text-xs leading-relaxed bg-[#FCFBF7] border border-[#EFECE4] rounded-lg p-2.5 text-[#2C2B28] focus:outline-none focus:border-[#1E2D5A]">${esc(currentRefl.studentReaction || '')}</textarea>
          </div>
        </div>
      </div>
    `;
  }

  const col3 = `
    <section id="lesson-editor-anchor" class="w-full lg:w-[40%] sm:h-full sm:min-h-[680px] lg:min-h-0 shrink-0 p-3 sm:p-3.5 flex flex-col gap-2.5 sm:overflow-hidden min-w-0">
      ${col3Inner}
    </section>
  `;

  return `
    <div data-scroll-key="lesson-root" class="flex-1 flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap content-start lg:content-stretch min-w-0 h-full overflow-y-auto lg:overflow-hidden paper-scroll">
      ${col1}${col2}${col3}
    </div>
  `;
}

// --- Timetable Period Time Settings Modal (24h HH:MM direct input) ---
function openPeriodTimeSettingsModal(focusIdx = 0) {
  const slots = getPeriodSlots();
  document.getElementById('modal-subtitle').textContent = '24시간제 숫자(예: 08:40 또는 840)로 직접 입력하세요. 시간표 드래그·연강 계산의 기준이 됩니다.';
  document.getElementById('modal-title').textContent = '교시별 시작 · 종료 시각 설정';

  document.getElementById('modal-body').innerHTML = `
    <form id="period-times-form" onsubmit="savePeriodTimeSettings(event)" class="space-y-1.5">
      <div class="grid grid-cols-12 gap-2 text-[11px] font-bold text-[#6B6760] px-1 pb-1 border-b border-[#E5E0D5]">
        <div class="col-span-4">교시</div>
        <div class="col-span-4 text-center">시작 시간</div>
        <div class="col-span-4 text-center">종료 시간</div>
      </div>
      ${slots.map((s, idx) => `
        <div class="grid grid-cols-12 gap-2 items-center px-1 py-0.5 rounded ${idx === focusIdx ? 'bg-[#EEF3FA]' : ''}">
          <div class="col-span-4 text-xs font-bold text-[#1E2D5A]">${esc(s.period)}</div>
          <div class="col-span-4">
            <input id="pt-start-${idx}" type="text" inputmode="numeric" maxlength="5" value="${esc(s.start)}" placeholder="08:40"
              onblur="this.value=normalizeTimeInput(this.value, '${esc(s.start)}')"
              class="w-full text-xs text-center bg-white border border-[#E5E0D5] rounded-lg px-2 py-1 focus:outline-none focus:border-[#1E2D5A]" />
          </div>
          <div class="col-span-4">
            <input id="pt-end-${idx}" type="text" inputmode="numeric" maxlength="5" value="${esc(s.end)}" placeholder="09:30"
              onblur="this.value=normalizeTimeInput(this.value, '${esc(s.end)}')"
              class="w-full text-xs text-center bg-white border border-[#E5E0D5] rounded-lg px-2 py-1 focus:outline-none focus:border-[#1E2D5A]" />
          </div>
        </div>
      `).join('')}
    </form>
  `;

  document.getElementById('modal-footer').innerHTML = `
    <button type="button" onclick="resetPeriodTimeSettings()" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#6B6760] hover:bg-[#EAE6DC] cursor-pointer">기본값 복원</button>
    <div class="flex items-center gap-1.5">
      <button type="button" onclick="closeModal()" class="px-3 py-1.5 rounded-lg text-xs text-[#6B6760] hover:bg-[#EAE6DC] cursor-pointer">취소</button>
      <button type="button" onclick="document.getElementById('period-times-form')?.requestSubmit()" class="px-3.5 py-1.5 rounded-lg bg-[#1E2D5A] text-white text-xs font-semibold cursor-pointer">저장</button>
    </div>
  `;

  showModal();
  setTimeout(() => document.getElementById(`pt-start-${focusIdx}`)?.focus(), 40);
}

function savePeriodTimeSettings(e) {
  e.preventDefault();
  const prevSlots = deepClone(getPeriodSlots());
  const next = prevSlots.map((s, idx) => {
    const st = normalizeTimeInput(document.getElementById(`pt-start-${idx}`)?.value, s.start);
    const en = normalizeTimeInput(document.getElementById(`pt-end-${idx}`)?.value, s.end);
    return { ...s, start: st, end: en };
  });
  state.periodSlots = next;
  const nextSlots = deepClone(next);
  closeModal();
  saveState('교시별 시간이 저장되었습니다');
  syncAuxStateDebounced();
  renderAll();

  pushUndoEntry({
    label: '교시별 시간 설정 변경',
    undo: () => {
      state.periodSlots = deepClone(prevSlots);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state.periodSlots = deepClone(nextSlots);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

function resetPeriodTimeSettings() {
  const prevSlots = deepClone(getPeriodSlots());
  state.periodSlots = getDefaultPeriodSlots();
  const nextSlots = deepClone(state.periodSlots);
  closeModal();
  saveState('교시 시간이 기본값으로 복원되었습니다');
  syncAuxStateDebounced();
  renderAll();

  pushUndoEntry({
    label: '교시 시간 기본값 복원',
    undo: () => {
      state.periodSlots = deepClone(prevSlots);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
    redo: () => {
      state.periodSlots = deepClone(nextSlots);
      saveState();
      syncAuxStateDebounced();
      renderAll();
    },
  });
}

// --- Timetable Drag-and-Drop Handlers ---
function handleTimetableDragStart(e, eventId, span) {
  handleLessonSlotPointerEnd();
  draggedTimetableInfo = { eventId, span: Number(span) || 1 };
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', eventId);
}

function handleTimetableDragEnd() {
  draggedTimetableInfo = null;
  document.querySelectorAll('.tt-drop-cell').forEach(el => {
    el.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#DDE8F8]');
  });
}

function handleTimetableDragOver(e) {
  if (!draggedTimetableInfo) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.classList.add('ring-2', 'ring-[#1E2D5A]', 'bg-[#DDE8F8]');
}

function handleTimetableDragLeave(e) {
  e.currentTarget.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#DDE8F8]');
}

async function handleTimetableDrop(e, targetDateStr, targetPeriodIdx) {
  e.preventDefault();
  e.currentTarget.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#DDE8F8]');
  const info = draggedTimetableInfo;
  draggedTimetableInfo = null;
  if (!info || !info.eventId) return;

  const ev = state.events.find(x => x.id === info.eventId);
  if (!ev) return;

  const slots = getPeriodSlots();
  const startSlot = slots[targetPeriodIdx];
  if (!startSlot) return;
  const endIdx = Math.min(slots.length - 1, targetPeriodIdx + Math.max(1, info.span) - 1);
  const endSlot = slots[endIdx];

  const prevPos = { date: ev.date, startTime: ev.startTime, endTime: ev.endTime };
  const nextPos = { date: targetDateStr, startTime: startSlot.start, endTime: endSlot.end };
  if (prevPos.date === nextPos.date && prevPos.startTime === nextPos.startTime && prevPos.endTime === nextPos.endTime) {
    return;
  }

  const applySlotPos = async (pos) => {
    ev.date = pos.date;
    ev.startTime = pos.startTime;
    ev.endTime = pos.endTime;
    saveState();
    renderAll();

    if (isLiveMode() && ev.gcalEventId) {
      try {
        await callGasApi('updateCalendarEvent', {
          calendarId: ev.calendarId,
          gcalEventId: ev.gcalEventId,
          category: ev.category || '수업·면학',
          date: ev.date,
          isAllDay: false,
          startTime: ev.startTime,
          endTime: ev.endTime,
          title: ev.title,
          description: ev.description || '',
          done: ev.done,
        });
      } catch (err) {
        showToast('시간표 이동 동기화 실패: ' + err.message, true);
      }
    }
  };

  pushUndoEntry({
    label: `시간표 [${ev.title}] 이동`,
    undo: () => applySlotPos(prevPos),
    redo: () => applySlotPos(nextPos),
  });

  showToast(`${targetDateStr.slice(5)} ${startSlot.period}(${startSlot.start}~${endSlot.end})로 이동했습니다`);
  await applySlotPos(nextPos);
}

// --- Timetable Slot Long-Press / Right-Click -> Unified Google Calendar Editor + Subject Color Modal ---
function handleLessonSlotPointerDown(e, eventId) {
  if (e.button === 2) return;
  slotLongPressTriggered = false;
  if (slotPressTimer) clearTimeout(slotPressTimer);
  slotPressTimer = setTimeout(() => {
    slotLongPressTriggered = true;
    openTimetableEventModal(eventId);
  }, 480);
}

function handleLessonSlotPointerEnd() {
  if (slotPressTimer) {
    clearTimeout(slotPressTimer);
    slotPressTimer = null;
  }
}

function openTimetableEventModal(eventId) {
  const ev = state.events.find(x => x.id === eventId);
  if (!ev) return;
  const sessionMap = computeLessonSessions();
  const meta = sessionMap[ev.id] || {};
  const subjKey = meta.subject || (ev.title || '').split(/\s+/)[0] || '';
  const currentColor = (state.subjectColors && state.subjectColors[subjKey]) || '';

  document.getElementById('modal-subtitle').textContent = '구글 캘린더 일정(시간·제목·메모) 편집 및 과목 자유 색상 설정';
  document.getElementById('modal-title').textContent = `${ev.title || '수업 일정'} 편집`;

  document.getElementById('modal-body').innerHTML = `
    <form id="tt-ev-edit-form" onsubmit="saveTimetableEventModal(event, '${escJs(ev.id)}')" class="space-y-2.5 pb-3 border-b border-[#E5E0D5]">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-5">
          <label class="block text-[11px] font-bold text-[#6B6760] mb-1">날짜</label>
          <input id="tte-date" type="date" value="${ev.date}" class="w-full text-xs bg-white border border-[#E5E0D5] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
        </div>
        <div class="col-span-7">
          <label class="block text-[11px] font-bold text-[#6B6760] mb-1">시간 (24시간제 HH:MM)</label>
          <div class="flex items-center gap-1">
            <input id="tte-start" type="text" inputmode="numeric" maxlength="5" value="${esc(ev.startTime || '08:40')}" placeholder="08:40"
              onblur="this.value=normalizeTimeInput(this.value, this.value)"
              class="flex-1 min-w-0 text-xs text-center bg-white border border-[#E5E0D5] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
            <span class="text-xs text-[#6B6760]">~</span>
            <input id="tte-end" type="text" inputmode="numeric" maxlength="5" value="${esc(ev.endTime || addMinutesToTimeStr(ev.startTime || '08:40', 50))}" placeholder="09:30"
              onblur="this.value=normalizeTimeInput(this.value, this.value)"
              class="flex-1 min-w-0 text-xs text-center bg-white border border-[#E5E0D5] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
          </div>
        </div>
      </div>

      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-4">
          <label class="block text-[11px] font-bold text-[#6B6760] mb-1">캘린더 분류</label>
          <select id="tte-cat" class="w-full text-xs font-bold bg-white border border-[#E5E0D5] rounded-lg px-2 py-1.5 text-[#1E2D5A] focus:outline-none focus:border-[#1E2D5A]">
            <option value="수업·면학" ${ev.category !== '근무' ? 'selected' : ''}>수업·면학</option>
            <option value="근무" ${ev.category === '근무' ? 'selected' : ''}>근무</option>
          </select>
        </div>
        <div class="col-span-8">
          <label class="block text-[11px] font-bold text-[#6B6760] mb-1">제목 (과목명 (교실명) · 시간 겹치면 자동 연강)</label>
          <input id="tte-title" type="text" required value="${esc(ev.title)}" class="w-full text-xs font-semibold bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
        </div>
      </div>

      <div>
        <label class="block text-[11px] font-bold text-[#6B6760] mb-1">구글 캘린더 설명 (메모)</label>
        <textarea id="tte-desc" rows="3" placeholder="수업 준비물, 특이사항 등 구글 캘린더 설명..." class="w-full resize-none text-xs bg-white border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]">${esc(ev.description || '')}</textarea>
      </div>

      <div class="flex items-center justify-between pt-1">
        <button type="button" onclick="deleteLessonSlotInline('${escJs(ev.id)}'); closeModal();" class="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#C85A53] hover:bg-[#FCEAE8] cursor-pointer">일정 삭제</button>
        <button type="submit" class="px-4 py-1.5 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-xs font-semibold cursor-pointer">캘린더 수정 저장</button>
      </div>
    </form>

    ${subjKey ? `
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold text-[#6B6760]">[${esc(subjKey)}] 시간표 색상 (자유 선택)</span>
          <div class="flex items-center gap-2">
            <label class="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#1E2D5A] cursor-pointer">
              <input type="color" value="${getColorDotHex(currentColor || '#377A48')}"
                onchange="setSubjectCustomColor('${escJs(subjKey)}', this.value)"
                title="원하는 HEX 색상 직접 선택"
                class="diary-color-input w-6 h-6" />
              <span>직접 선택</span>
            </label>
            <button type="button" onclick="resetSubjectCustomColor('${escJs(subjKey)}')" class="text-[10.5px] font-semibold text-[#6B6760] hover:underline cursor-pointer">기본 초기화</button>
          </div>
        </div>
        <div class="grid grid-cols-5 gap-1.5">
          ${COLOR_PRESETS.map(c => {
            const isActive = Boolean(currentColor) && isSameColorVal(currentColor, c.id);
            const badge = getColorBadgeAttrs(c.id);
            return `
              <button type="button" onclick="setSubjectCustomColor('${escJs(subjKey)}', '${c.id}')"
                style="${badge.style}"
                class="px-2 py-1.5 rounded-lg text-[11px] font-bold text-center cursor-pointer transition-all ${badge.cls} ${isActive ? 'ring-2 ring-[#1E2D5A]' : 'hover:opacity-85'}">
                ${isActive ? '✓ ' : ''}${c.label}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    ` : ''}
  `;

  document.getElementById('modal-footer').innerHTML = `
    <span class="text-[10.5px] text-[#8C867C]">종료 시각을 여러 교시에 걸쳐 입력하면 자동으로 연강 병합됩니다.</span>
    <button type="button" onclick="closeModal()" class="px-3.5 py-1.5 rounded-lg bg-[#EAE6DC] hover:bg-[#DFD9CC] text-xs font-semibold text-[#2C2B28] cursor-pointer">닫기</button>
  `;
  showModal();
}

async function saveTimetableEventModal(e, eventId) {
  e.preventDefault();
  const ev = state.events.find(x => x.id === eventId);
  if (!ev) return;

  const nextCat = document.getElementById('tte-cat')?.value === '근무' ? '근무' : '수업·면학';
  const nextDate = document.getElementById('tte-date')?.value || ev.date;
  const nextStart = normalizeTimeInput(document.getElementById('tte-start')?.value, ev.startTime || '08:40');
  const nextEnd = normalizeTimeInput(document.getElementById('tte-end')?.value, addMinutesToTimeStr(nextStart, 50));
  const nextTitle = (document.getElementById('tte-title')?.value || '').trim();
  const nextDesc = (document.getElementById('tte-desc')?.value || '').trim();
  if (!nextTitle) return;

  const prevSnap = {
    category: ev.category || '수업·면학',
    date: ev.date,
    startTime: ev.startTime,
    endTime: ev.endTime,
    title: ev.title,
    description: ev.description || '',
  };
  const nextSnap = {
    category: nextCat,
    date: nextDate,
    startTime: nextStart,
    endTime: nextEnd,
    title: nextTitle,
    description: nextDesc,
  };

  const applyTtSnap = async (snap) => {
    const fromCat = ev.category || '수업·면학';
    const fromCalId = ev.calendarId;
    const fromGcalId = ev.gcalEventId;

    ev.category = snap.category;
    ev.gcal = CATEGORY_TO_GCAL[snap.category] || snap.category;
    ev.date = snap.date;
    ev.startTime = snap.startTime;
    ev.endTime = snap.endTime;
    ev.title = snap.title;
    ev.description = snap.description;
    if (snap.category === '수업·면학') {
      const parsed = parseLessonTitle(snap.title);
      ev.subject = parsed.subject;
      ev.className = parsed.className;
      ev.isStudyHall = parsed.isStudyHall;
      ev.isExam = parsed.isExam;
    } else {
      delete ev.subject;
      delete ev.className;
      delete ev.isStudyHall;
      delete ev.isExam;
    }
    saveState();
    renderAll();

    if (isLiveMode() && fromGcalId) {
      try {
        const res = await callGasApi('updateCalendarEvent', {
          calendarId: fromCalId,
          gcalEventId: fromGcalId,
          category: fromCat,
          targetCategory: snap.category,
          date: ev.date,
          isAllDay: false,
          startTime: ev.startTime,
          endTime: ev.endTime,
          title: ev.title,
          description: ev.description,
          done: ev.done,
        });
        if (res?.moved && res.movedEvent) {
          Object.assign(ev, res.movedEvent);
          saveState();
          renderAll();
        }
      } catch (err) {
        showToast('구글 캘린더 수정 실패: ' + err.message, true);
      }
    }
  };

  closeModal();
  pushUndoEntry({
    label: `수업 [${nextTitle}] 수정`,
    undo: () => applyTtSnap(prevSnap),
    redo: () => applyTtSnap(nextSnap),
  });
  showToast('구글 캘린더 수업 일정이 수정되었습니다');
  await applyTtSnap(nextSnap);
}

async function applySubjectColorChange(subjKey, colorId) {
  if (!state.subjectColors || typeof state.subjectColors !== 'object') state.subjectColors = {};
  if (colorId) state.subjectColors[subjKey] = colorId;
  else delete state.subjectColors[subjKey];
  saveState();
  syncAuxStateDebounced();
  renderAll();
  if (isLiveMode()) {
    try {
      await callGasApi('syncLessonSubjectColor', { subject: subjKey, color: colorId || 'default' });
    } catch (err) {
      showToast('드라이브 과목 색상 저장 실패: ' + err.message, true);
    }
  }
}

async function setSubjectCustomColor(subjKey, colorId) {
  if (!state.subjectColors || typeof state.subjectColors !== 'object') state.subjectColors = {};
  const prevColor = state.subjectColors[subjKey] || '';
  closeModal();
  pushUndoEntry({
    label: `과목 [${subjKey}] 색상 변경`,
    undo: () => applySubjectColorChange(subjKey, prevColor),
    redo: () => applySubjectColorChange(subjKey, colorId),
  });
  showToast(`[${subjKey}] 색상이 변경되었습니다`);
  await applySubjectColorChange(subjKey, colorId);
}

async function resetSubjectCustomColor(subjKey) {
  const prevColor = (state.subjectColors && state.subjectColors[subjKey]) || '';
  closeModal();
  pushUndoEntry({
    label: `과목 [${subjKey}] 색상 초기화`,
    undo: () => applySubjectColorChange(subjKey, prevColor),
    redo: () => applySubjectColorChange(subjKey, ''),
  });
  showToast(`[${subjKey}] 기본 스타일로 초기화되었습니다`);
  await applySubjectColorChange(subjKey, '');
}

function scrollCurriculumToCurrentWeek() {
  const container = document.getElementById('curriculum-table-scroll');
  if (!container) return;
  const targetRow = scrollToSelectedSession
    ? (container.querySelector(`tr[data-session-row="${state.selectedSessionNum}"]`) || container.querySelector('tr[data-current-week="true"]'))
    : (container.querySelector('tr[data-current-week="true"]') || container.querySelector(`tr[data-session-row="${state.selectedSessionNum}"]`));
  scrollToSelectedSession = false;
  if (targetRow) {
    const offsetTop = targetRow.offsetTop - (container.clientHeight / 2) + (targetRow.clientHeight / 2);
    container.scrollTop = Math.max(0, offsetTop);
  }
}

function shiftLessonWeek(daysDelta) {
  const [y, m, d] = state.lessonWeekStart.split('-').map(Number);
  const next = new Date(y, m - 1, d + daysDelta);
  state.lessonWeekStart = formatLocalYmd(next);
  shouldAutoScrollCurriculum = true;
  renderAll();
  ensureCalendarMonthLoaded(next.getFullYear(), next.getMonth());
}

function resetLessonWeek() {
  state.lessonWeekStart = CURRENT_WEEK_SUNDAY;
  shouldAutoScrollCurriculum = true;
  renderAll();
}

function selectCurriculumSubject(subj) {
  state.selectedCurriculumSubject = subj;
  state.selectedLessonEventId = null;
  state.lessonRightMode = 'curriculum';
  shouldAutoScrollCurriculum = true;

  const sessionMap = computeLessonSessions();
  const weekDates = getWeekDatesFromSunday(state.lessonWeekStart);
  const weekStart = weekDates[1].date;
  const weekEnd = weekDates[5].date;
  const weekMatch = state.events
    .filter(e => e.category === '수업·면학' && e.date >= weekStart && e.date <= weekEnd)
    .map(e => sessionMap[e.id])
    .find(m => m && m.subject === subj && !m.isExcluded && m.session);
  if (weekMatch) state.selectedSessionNum = weekMatch.session;

  saveState();
  renderAll();
  scrollToMobileEditor('lesson-editor-anchor');
}

function selectCurriculumSession(secNum) {
  state.selectedSessionNum = secNum;
  state.lessonRightMode = 'curriculum';
  scrollResetKeys.add('sr-reflection-box');
  scrollResetKeys.add('sr-reaction-box');
  renderAll();
}

async function pushLessonSession(subj, secNum) {
  if (!isLiveMode()) return;
  const key = `${subj}::${secNum}`;
  const topic = (state.curriculumTopics[subj] && state.curriculumTopics[subj][secNum]) || '';
  const refl = state.sessionReflections[key] || { reflection: '', studentReaction: '' };
  const notionPageId = refl.notionPageId || state.lessonPageMap[key] || '';

  const res = await callGasApi('upsertLessonSession', {
    subject: subj,
    session: secNum,
    academicYear: syncMeta.academicYear || CURRENT_ACADEMIC_YEAR,
    topic,
    reflection: refl.reflection || '',
    studentReaction: refl.studentReaction || '',
    notionPageId,
  });

  if (res?.notionPageId) {
    if (!state.sessionReflections[key]) state.sessionReflections[key] = { reflection: '', studentReaction: '' };
    state.sessionReflections[key].notionPageId = res.notionPageId;
    state.lessonPageMap[key] = res.notionPageId;
    saveState();
  }
}

function updateCurriculumTopic(subj, secNum, val) {
  if (!state.curriculumTopics[subj]) state.curriculumTopics[subj] = {};
  const prevVal = state.curriculumTopics[subj][secNum] || '';
  state.curriculumTopics[subj][secNum] = val;
  if (state.selectedCurriculumSubject === subj && Number(state.selectedSessionNum) === secNum) {
    const preview = document.getElementById('sr-topic-preview');
    if (preview) preview.textContent = val;
  }
  saveState();
  scheduleDebouncedSync(`lesson::${subj}::${secNum}`, () => pushLessonSession(subj, secNum), 1000);

  pushUndoEntry({
    label: `${subj} ${secNum}차시 진도 수정`,
    coalesceKey: `cur-topic::${subj}::${secNum}`,
    undo: () => {
      if (!state.curriculumTopics[subj]) state.curriculumTopics[subj] = {};
      state.curriculumTopics[subj][secNum] = prevVal;
      saveState();
      renderAll();
      scheduleDebouncedSync(`lesson::${subj}::${secNum}`, () => pushLessonSession(subj, secNum), 400);
    },
    redo: () => {
      if (!state.curriculumTopics[subj]) state.curriculumTopics[subj] = {};
      state.curriculumTopics[subj][secNum] = val;
      saveState();
      renderAll();
      scheduleDebouncedSync(`lesson::${subj}::${secNum}`, () => pushLessonSession(subj, secNum), 400);
    },
  });
}

function updateSessionReflectionField(subj, secNum, field, val) {
  const key = `${subj}::${secNum}`;
  if (!state.sessionReflections[key]) state.sessionReflections[key] = { reflection: '', studentReaction: '' };
  const prevVal = state.sessionReflections[key][field] || '';
  state.sessionReflections[key][field] = val;
  saveState();
  scheduleDebouncedSync(`lesson::${key}`, () => pushLessonSession(subj, secNum), 1200);

  pushUndoEntry({
    label: `${subj} ${secNum}차시 ${field === 'reflection' ? '수업 성찰' : '학생 반응'} 수정`,
    coalesceKey: `cur-refl::${key}::${field}`,
    undo: () => {
      if (!state.sessionReflections[key]) state.sessionReflections[key] = { reflection: '', studentReaction: '' };
      state.sessionReflections[key][field] = prevVal;
      saveState();
      renderAll();
      scheduleDebouncedSync(`lesson::${key}`, () => pushLessonSession(subj, secNum), 400);
    },
    redo: () => {
      if (!state.sessionReflections[key]) state.sessionReflections[key] = { reflection: '', studentReaction: '' };
      state.sessionReflections[key][field] = val;
      saveState();
      renderAll();
      scheduleDebouncedSync(`lesson::${key}`, () => pushLessonSession(subj, secNum), 400);
    },
  });
}

async function saveToastSessionReflection(subj, secNum) {
  const key = `${subj}::${secNum}`;
  if (!state.sessionReflections[key]) state.sessionReflections[key] = { reflection: '', studentReaction: '' };
  const refEl = document.getElementById('sr-reflection-box');
  const reaEl = document.getElementById('sr-reaction-box');
  if (refEl) state.sessionReflections[key].reflection = refEl.value.trim();
  if (reaEl) state.sessionReflections[key].studentReaction = reaEl.value.trim();
  saveState(`${subj} ${secNum}차시 성찰이 저장됨`);
  renderAll();

  if (isLiveMode()) {
    try {
      if (debounceTimers[`lesson::${key}`]) clearTimeout(debounceTimers[`lesson::${key}`]);
      await pushLessonSession(subj, secNum);
    } catch (err) {
      showToast('드라이브 저장 실패: ' + err.message, true);
    }
  }
}

function openLessonSlotInlineAdd(dateStr, periodIdx) {
  state.lessonSlotAddTarget = { date: dateStr, periodIdx };
  renderAll();
}

function cancelLessonSlotInlineAdd() {
  state.lessonSlotAddTarget = null;
  renderAll();
}

function toggleInlineSlotCatPlaceholder() {
  const cat = document.getElementById('inline-slot-cat')?.value || '수업·면학';
  const subjEl = document.getElementById('inline-slot-subj');
  const clsEl = document.getElementById('inline-slot-cls');
  if (!subjEl || !clsEl) return;
  if (cat === '근무') {
    subjEl.placeholder = '근무명(야간)';
    if (subjEl.value === state.selectedCurriculumSubject) subjEl.value = '';
    clsEl.classList.add('hidden');
  } else {
    subjEl.placeholder = '과목(공강)';
    clsEl.classList.remove('hidden');
  }
}

async function submitLessonSlotInlineAdd(e) {
  e.preventDefault();
  if (!state.lessonSlotAddTarget) return;
  const { date, periodIdx } = state.lessonSlotAddTarget;
  const slot = getPeriodSlots()[periodIdx] || getPeriodSlots()[0];
  const startTime = slot.start;
  const endTime = slot.end;
  const cat = document.getElementById('inline-slot-cat')?.value === '근무' ? '근무' : '수업·면학';
  const rawSubject = document.getElementById('inline-slot-subj').value.trim();
  const rawClassName = cat === '근무' ? '' : document.getElementById('inline-slot-cls').value.trim();
  if (!rawSubject) return;

  const title = rawClassName ? `${rawSubject} (${rawClassName})` : rawSubject;
  const newEv = {
    id: 'temp-ev-' + Date.now(),
    date,
    startTime,
    endTime,
    title,
    description: '',
    category: cat,
    gcal: CATEGORY_TO_GCAL[cat] || cat,
    done: false
  };
  if (cat === '수업·면학') {
    const parsed = parseLessonTitle(title);
    newEv.subject = parsed.subject;
    newEv.className = parsed.className;
    newEv.isStudyHall = parsed.isStudyHall;
    newEv.isExam = parsed.isExam;
  }
  state.events.push(newEv);
  state.lessonSlotAddTarget = null;
  saveState(cat === '근무' ? '시간표에 근무 일정이 추가되었습니다' : '시간표에 일정이 추가되었습니다');
  renderAll();

  if (isLiveMode()) {
    try {
      const created = await callGasApi('createCalendarEvent', {
        category: cat,
        date,
        startTime,
        endTime,
        title,
        done: false
      });
      Object.assign(newEv, created);
      saveState();
      renderAll();
    } catch (err) {
      showToast('시간표 캘린더 등록 실패: ' + err.message, true);
    }
  }
}

function handleLessonSlotClick(eventId) {
  if (slotLongPressTriggered) {
    slotLongPressTriggered = false;
    return;
  }
  const ev = state.events.find(x => x.id === eventId);
  if (!ev) return;
  const sessionMap = computeLessonSessions();
  const meta = sessionMap[ev.id] || {};
  state.selectedLessonEventId = eventId;

  if (ev.category === '근무' || meta.isExcluded) {
    state.lessonRightMode = 'freePeriod';
  } else {
    state.lessonRightMode = 'curriculum';
    if (meta.subject) state.selectedCurriculumSubject = meta.subject;
    if (meta.session) {
      state.selectedSessionNum = meta.session;
      scrollToSelectedSession = true;
      shouldAutoScrollCurriculum = true;
    }
  }
  renderAll();
  scrollToMobileEditor('lesson-editor-anchor');
}

function switchLessonToCurriculum() {
  state.lessonRightMode = 'curriculum';
  shouldAutoScrollCurriculum = true;
  renderAll();
}

async function deleteLessonSlotInline(eventId) {
  const idx = state.events.findIndex(x => x.id === eventId);
  if (idx === -1) return;
  const savedTarget = deepClone(state.events[idx]);
  let currentRef = savedTarget;
  const deleteKey = `lesson-del::${savedTarget.id}::${Date.now()}`;

  const commitServerDelete = async () => {
    if (!isLiveMode() || !currentRef.gcalEventId) return;
    await callGasApi('deleteCalendarEvent', {
      calendarId: currentRef.calendarId,
      gcalEventId: currentRef.gcalEventId,
      category: currentRef.category || '수업·면학'
    });
  };

  const applyLocalDelete = () => {
    state.events = state.events.filter(x => x.id !== currentRef.id);
    if (state.selectedLessonEventId === currentRef.id) {
      state.selectedLessonEventId = null;
      state.lessonRightMode = 'empty';
    }
    saveState();
    renderAll();
  };

  applyLocalDelete();
  let pendingRec = isLiveMode() ? scheduleDelayedDelete(deleteKey, commitServerDelete) : null;

  const entryId = pushUndoEntry({
    label: `수업 [${savedTarget.title}] 삭제`,
    undo: async () => {
      const canceled = cancelDelayedDelete(deleteKey);
      const restored = deepClone(currentRef);
      if (!state.events.some(x => x.id === restored.id)) {
        state.events.splice(Math.min(idx, state.events.length), 0, restored);
      }
      currentRef = restored;
      saveState();
      renderAll();

      if (isLiveMode() && !canceled && pendingRec && pendingRec.committed) {
        const res = await callGasApi('createCalendarEvent', {
          category: restored.category || '수업·면학',
          date: restored.date,
          startTime: restored.startTime || '',
          endTime: restored.endTime || '',
          title: restored.title,
          description: restored.description || '',
          done: Boolean(restored.done),
        });
        const created = Array.isArray(res?.createdEvents) ? res.createdEvents[0] : res;
        if (created) {
          Object.assign(restored, created);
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

  showToast(`시간표 [${savedTarget.title}] 삭제됨`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });
}

async function saveToastFreePeriodMemo() {
  saveState('공강 · 면학 메모가 저장되었습니다');
  if (isLiveMode()) {
    try {
      if (debounceTimers['auxState']) clearTimeout(debounceTimers['auxState']);
      await callGasApi('saveAuxState', { freePeriodMemo: state.freePeriodMemo });
    } catch (err) {
      showToast('메모 클라우드 저장 실패: ' + err.message, true);
    }
  }
}
