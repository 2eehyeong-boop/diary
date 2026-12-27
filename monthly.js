// =========================================================================
// TAB 1: 달력 — 4등분 (75% Left Calendar : 25% Right Selected Date Manager)
// =========================================================================
function renderMonthlySeamless() {
  const year = state.calendarYear;
  const month = state.calendarMonth;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  const numRows = totalCells / 7;
  const sessionMap = computeLessonSessions();
  const hiddenCats = Array.isArray(state.hiddenCalendarCategories) ? state.hiddenCalendarCategories : [];

  const dows = [
    { name: '일', cls: 'text-[#C85A53]' },
    { name: '월', cls: 'text-[#2C2B28]' },
    { name: '화', cls: 'text-[#2C2B28]' },
    { name: '수', cls: 'text-[#2C2B28]' },
    { name: '목', cls: 'text-[#2C2B28]' },
    { name: '금', cls: 'text-[#2C2B28]' },
    { name: '토', cls: 'text-[#4A749C]' },
  ];

  let cellsHtml = '';
  for (let i = 0; i < totalCells; i++) {
    const dayNum = i - firstDay + 1;
    const col = i % 7;
    if (dayNum < 1 || dayNum > daysInMonth) {
      cellsHtml += `<div class="border-b border-r border-[#E5E0D5] bg-[#F6F4EE]/70 p-1.5"></div>`;
    } else {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const isToday = dateStr === TODAY_STR;
      const isSelected = state.selectedCalendarDate === dateStr;
      const dayEvents = state.events
        .filter(e => e.date === dateStr)
        .slice()
        .sort((a, b) => (a.startTime || '99:99').localeCompare(b.startTime || '99:99'));
      const hasHoliday = dayEvents.some(e => e.category === '공휴일');
      const numColor = (col === 0 || hasHoliday) ? 'text-[#C85A53]' : col === 6 ? 'text-[#4A749C]' : 'text-[#2C2B28]';

      // 상단 분류 토글에서 숨김 처리된 항목은 기본 달력 칸에서만 제외 (선택 날짜 일정 관리 패널에는 모두 유지)
      const visibleDayEvents = dayEvents.filter(e => !hiddenCats.includes(e.category));
      // 기본 달력에서는 수업·면학 중 '근무'·'시험'이 포함된 일정만 개별 일정으로 표시하고 나머지는 날짜 옆 미니 숫자로 요약
      const isSpecialLessonEvent = (e) => /근무|시험/.test(String(e.title || '')) || Boolean(e.isExam);
      const lessonEvents = visibleDayEvents.filter(e => e.category === '수업·면학' && !isSpecialLessonEvent(e));
      const otherEvents = visibleDayEvents.filter(e => e.category !== '수업·면학' || isSpecialLessonEvent(e));

      let lessonMiniCountHtml = '';
      if (lessonEvents.length > 0) {
        const lessonTooltip = `수업·면학 ${lessonEvents.length}건\n` + lessonEvents.map(e => (e.startTime ? e.startTime + ' ' : '') + e.title).join('\n');
        const allDone = lessonEvents.every(e => e.done);
        lessonMiniCountHtml = `<span class="text-[9.5px] font-semibold text-[#8C867C] bg-[#EFECE4]/80 px-1.5 py-[0.5px] rounded-full leading-tight ${allDone ? 'opacity-45' : ''}" title="${esc(lessonTooltip)}">${lessonEvents.length}</span>`;
      }

      cellsHtml += `
        <div onclick="selectCalendarDate('${dateStr}')"
          ondragover="handleCalDateDragOver(event)"
          ondragleave="handleCalDateDragLeave(event)"
          ondrop="handleCalDateDrop(event, '${dateStr}')"
          class="cal-drop-cell border-b border-r border-[#E5E0D5] p-1 sm:p-1.5 cursor-pointer transition-colors flex flex-col overflow-hidden ${isSelected ? 'bg-[#EEF3FA] ring-2 ring-inset ring-[#1E2D5A]/45' : isToday ? 'bg-[#FBF6E8] hover:bg-[#F7F1DD]' : 'bg-[#FCFBF8] hover:bg-[#F6F4EE]'}">
          <div class="flex items-center justify-between mb-0.5 sm:mb-1 shrink-0">
            <span class="text-xs font-bold w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-[#1E2D5A] text-white' : numColor}">${dayNum}</span>
            ${(isToday || lessonMiniCountHtml) ? `<div class="flex items-center gap-1">${isToday ? `<span class="hidden sm:inline text-[9.5px] font-bold text-[#1E2D5A] tracking-tight">TODAY</span>` : ''}${lessonMiniCountHtml}</div>` : ''}
          </div>
          <div data-scroll-key="cal-cell-${dateStr}" class="space-y-0.5 sm:space-y-1 overflow-y-auto paper-scroll flex-1 pr-0.5">
            ${otherEvents.map(ev => {
              const isReadOnly = Boolean(ev.readOnly) || READONLY_CAL_CATEGORIES.includes(ev.category);
              const timePrefix = ev.startTime ? `<span class="opacity-75 text-[10px]">${ev.startTime}</span> ` : '';
              const tooltip = `${ev.startTime ? ev.startTime + (ev.endTime ? '~' + ev.endTime : '') + ' ' : ''}${ev.title}${ev.description ? '\n' + ev.description : ''}`;
              return `
                <div ${isReadOnly ? '' : `draggable="true" ondragstart="handleCalEventDragStart(event, '${escJs(ev.id)}')" ondragend="handleCalEventDragEnd()"`}
                  class="text-[10.5px] sm:text-[11px] px-1 sm:px-1.5 py-0.5 rounded truncate leading-tight font-medium chip-${ev.category} ${ev.done ? 'opacity-45' : ''} ${isReadOnly ? '' : 'cursor-grab active:cursor-grabbing'}" title="${esc(tooltip)}">
                  ${timePrefix}${esc(ev.title)}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }
  }

  const selDate = state.selectedCalendarDate || TODAY_STR;
  const selDayEvents = state.events
    .filter(e => e.date === selDate)
    .slice()
    .sort((a, b) => (a.startTime || '99:99').localeCompare(b.startTime || '99:99'));

  // Default recurrence end date (+1 month from selected date)
  const [sy, sm, sd] = selDate.split('-').map(Number);
  const defaultUntil = formatLocalYmd(new Date(sy, sm, sd));

  const weekdayLabels = ['일', '월', '화', '수', '목', '금', '토'];
  const dockedPanel = `
    <aside class="w-full lg:w-[25%] h-full min-h-[560px] lg:min-h-0 shrink-0 bg-white border border-[#E5E0D5] rounded-xl p-3 flex flex-col space-y-2.5 overflow-hidden">
      <div class="flex items-center justify-between pb-2 border-b border-[#E5E0D5] shrink-0">
        <div class="min-w-0">
          <div class="text-[10.5px] text-[#6B6760] font-medium">선택 날짜 일정 관리</div>
          <h3 class="text-sm font-bold text-[#1E2D5A] truncate">${selDate}</h3>
        </div>
      </div>

      <!-- Events on Selected Date (Full Detail: Time, Session, Description, Curriculum Topic, Draggable to Calendar) -->
      <div data-scroll-key="cal-events-list" class="flex-1 min-h-0 overflow-y-auto paper-scroll space-y-1.5 pr-0.5">
        ${selDayEvents.length === 0
          ? `<div class="p-4 text-center text-xs text-[#99948B] bg-[#FCFBF7] border border-[#EFECE4] rounded-lg">등록된 일정이 없습니다.</div>`
          : selDayEvents.map(ev => {
            const meta = sessionMap[ev.id];
            const isReadOnly = Boolean(ev.readOnly) || READONLY_CAL_CATEGORIES.includes(ev.category);
            const isEditing = !isReadOnly && state.editingCalendarEventId === ev.id;

            if (isEditing) {
              const isAllDay = !ev.startTime;
              const editStart = ev.startTime || '09:00';
              const editEnd = ev.endTime || addMinutesToTimeStr(editStart, 50);
              return `
                <div class="p-2.5 rounded-lg bg-[#F6F4EE] border border-[#D8D3C8] space-y-2">
                  <div class="flex items-center gap-1.5">
                    <select id="cal-edit-cat-${esc(ev.id)}" class="text-[10.5px] font-bold bg-white border border-[#E5E0D5] rounded px-1.5 py-1 focus:outline-none focus:border-[#1E2D5A] shrink-0">
                      ${WRITABLE_CAL_CATEGORIES.map(c => `<option value="${c}" ${ev.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                    </select>
                    <input id="cal-edit-title-${esc(ev.id)}" type="text" value="${esc(ev.title)}" class="flex-1 min-w-0 text-xs bg-white border border-[#E5E0D5] rounded px-2 py-1 focus:outline-none focus:border-[#1E2D5A]" />
                  </div>
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <label class="flex items-center gap-1 text-[11px] text-[#4E4A43] cursor-pointer shrink-0">
                      <input id="cal-edit-allday-${esc(ev.id)}" type="checkbox" ${isAllDay ? 'checked' : ''} onchange="toggleCalEditAllDay('${escJs(ev.id)}')" class="w-3.5 h-3.5 accent-[#1E2D5A]" />
                      <span>종일</span>
                    </label>
                    <div id="cal-edit-times-${esc(ev.id)}" class="${isAllDay ? 'hidden' : 'flex'} items-center gap-1 flex-1 min-w-0">
                      <input id="cal-edit-start-${esc(ev.id)}" type="text" inputmode="numeric" maxlength="5" placeholder="09:00" value="${editStart}" onblur="this.value=normalizeTimeInput(this.value, this.value)" class="flex-1 min-w-0 text-[11px] text-center bg-white border border-[#E5E0D5] rounded px-1.5 py-0.5 focus:outline-none focus:border-[#1E2D5A]" />
                      <span class="text-[10px] text-[#6B6760]">~</span>
                      <input id="cal-edit-end-${esc(ev.id)}" type="text" inputmode="numeric" maxlength="5" placeholder="09:50" value="${editEnd}" onblur="this.value=normalizeTimeInput(this.value, this.value)" class="flex-1 min-w-0 text-[11px] text-center bg-white border border-[#E5E0D5] rounded px-1.5 py-0.5 focus:outline-none focus:border-[#1E2D5A]" />
                    </div>
                  </div>
                  <div>
                    <textarea id="cal-edit-desc-${esc(ev.id)}" rows="2" placeholder="구글 캘린더 설명(메모) 입력..." class="w-full resize-none text-xs bg-white border border-[#E5E0D5] rounded px-2 py-1.5 focus:outline-none focus:border-[#1E2D5A]">${esc(ev.description || '')}</textarea>
                  </div>
                  <div class="flex justify-end gap-1">
                    <button type="button" onclick="cancelEditCalendarEvent()" class="px-2 py-0.5 rounded text-[11px] text-[#6B6760] hover:bg-[#EAE6DC] cursor-pointer">취소</button>
                    <button type="button" onclick="saveEditCalendarEvent('${escJs(ev.id)}')" class="px-2.5 py-0.5 rounded bg-[#1E2D5A] text-white text-[11px] font-semibold cursor-pointer">저장</button>
                  </div>
                </div>
              `;
            }
            const badgeTxt = (ev.category === '수업·면학' && meta && meta.period)
              ? meta.period
              : ev.category;
            const timeLabel = ev.startTime
              ? `${ev.startTime}${ev.endTime ? '~' + ev.endTime : ''}`
              : '종일';
            const hasSession = Boolean(ev.category === '수업·면학' && meta && meta.subject && meta.session);
            const sessionTopic = hasSession
              ? ((state.curriculumTopics[meta.subject] && state.curriculumTopics[meta.subject][meta.session]) || '')
              : '';

            return `
              <div ${isReadOnly ? '' : `draggable="true" ondragstart="handleCalEventDragStart(event, '${escJs(ev.id)}')" ondragend="handleCalEventDragEnd()"`}
                class="p-2 rounded-lg border border-[#EFECE4] bg-[#FCFBF7] hover:bg-[#F6F4EE] space-y-1 group transition-colors ${isReadOnly ? '' : 'cursor-grab active:cursor-grabbing'}">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex items-start gap-2 min-w-0 flex-1">
                    ${isReadOnly
                      ? `<span class="w-3.5 h-3.5 mt-0.5 flex items-center justify-center text-[10px] text-[#99948B] shrink-0">•</span>`
                      : `<input type="checkbox" ${ev.done ? 'checked' : ''} onchange="toggleCalendarEventDone('${escJs(ev.id)}')" class="w-3.5 h-3.5 mt-0.5 accent-[#1E2D5A] cursor-pointer shrink-0" />`
                    }
                    <div class="min-w-0 flex-1 ${isReadOnly ? '' : 'cursor-pointer'}" ${isReadOnly ? '' : `onclick="startEditCalendarEvent('${escJs(ev.id)}')" title="클릭하여 시간·설명 수정 (달력으로 드래그해 날짜 이동 가능)"`}>
                      <div class="text-xs leading-snug break-words ${ev.done ? 'text-[#99948B] opacity-65' : 'font-semibold text-[#2C2B28]'}">${esc(ev.title)}</div>
                      <div class="flex items-center flex-wrap gap-1.5 mt-0.5">
                        <span class="text-[10px] font-medium text-[#6B6760] bg-[#EFECE4]/70 px-1.5 py-[1px] rounded">${timeLabel}</span>
                        <span class="text-[10px] font-semibold px-1.5 py-[1px] rounded chip-${ev.category}">${badgeTxt || ev.category}</span>
                      </div>
                    </div>
                  </div>
                  ${isReadOnly ? '' : `<button type="button" onclick="deleteCalendarEventDocked('${escJs(ev.id)}')" class="opacity-60 group-hover:opacity-100 text-[10.5px] text-[#C85A53] hover:bg-[#FCEAE8] px-1 rounded cursor-pointer shrink-0">✕</button>`}
                </div>
                ${ev.description ? `
                  <div ${isReadOnly ? '' : `onclick="startEditCalendarEvent('${escJs(ev.id)}')"`}
                    class="ml-5 text-[11px] text-[#5E5A53] bg-white/80 border border-[#EFECE4] rounded px-2 py-1 whitespace-pre-wrap break-words leading-snug ${isReadOnly ? '' : 'cursor-pointer'}">${esc(ev.description)}</div>
                ` : ''}
                ${hasSession ? `
                  <div class="ml-5 text-[11px] text-[#225438] bg-[#E7F2EC]/75 border border-[#C6E0D0] rounded px-2 py-1 break-words leading-snug">
                    <span class="font-bold">${meta.session}차시</span>${sessionTopic ? `: ${esc(sessionTopic)}` : ''}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')
        }
      </div>

      <!-- Quick Add Form (24h Direct Time Visible by Default + Description + Recurrence) -->
      <form data-scroll-key="cal-quick-add" onsubmit="addCalendarEventDocked(event, '${selDate}')" class="pt-2.5 border-t border-[#E5E0D5] space-y-2 shrink-0 overflow-y-auto max-h-[54%] paper-scroll pr-0.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold text-[#6B6760]">일정 추가</span>
          <button type="button" onclick="toggleDockRecurrenceBox()" class="text-[10.5px] font-semibold text-[#1E2D5A] hover:underline cursor-pointer">반복 설정 ▾</button>
        </div>

        <div class="flex gap-1.5">
          <select id="dock-cal-cat" onchange="toggleCalendarAddLessonFields()" class="text-[11px] font-bold bg-[#F6F4EE] border border-[#E5E0D5] rounded-lg px-2 py-1.5 focus:outline-none">
            ${WRITABLE_CAL_CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
          <input id="dock-cal-title" type="text" placeholder="일정 제목 입력..." class="flex-1 min-w-0 text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]" />
        </div>

        <!-- Time Controls (24h HH:MM direct text input, visible from the start) -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <label class="flex items-center gap-1 text-[11px] text-[#4E4A43] cursor-pointer shrink-0">
            <input id="dock-cal-allday" type="checkbox" onchange="toggleDockCalAllDay()" class="w-3.5 h-3.5 accent-[#1E2D5A]" />
            <span>종일</span>
          </label>
          <div id="dock-cal-time-wrap" class="flex items-center gap-1 flex-1 min-w-0">
            <input id="dock-cal-start" type="text" inputmode="numeric" maxlength="5" value="09:00" placeholder="09:00" onblur="this.value=normalizeTimeInput(this.value, this.value)" class="flex-1 min-w-0 text-[11px] text-center bg-[#FCFBF7] border border-[#E5E0D5] rounded px-1.5 py-1 focus:outline-none focus:border-[#1E2D5A]" />
            <span class="text-[10px] text-[#6B6760]">~</span>
            <input id="dock-cal-end" type="text" inputmode="numeric" maxlength="5" value="09:50" placeholder="09:50" onblur="this.value=normalizeTimeInput(this.value, this.value)" class="flex-1 min-w-0 text-[11px] text-center bg-[#FCFBF7] border border-[#E5E0D5] rounded px-1.5 py-1 focus:outline-none focus:border-[#1E2D5A]" />
          </div>
        </div>

        <!-- Lesson-specific fields (No studyhall checkbox) -->
        <div id="dock-cal-lesson-fields" class="hidden p-2 rounded-lg bg-[#F6F4EE] border border-[#E5E0D5]">
          <div class="grid grid-cols-2 gap-1.5">
            <input id="dock-cal-subj" type="text" placeholder="과목(세계사)" class="text-[11px] bg-white border border-[#E5E0D5] rounded px-2 py-1" />
            <input id="dock-cal-cls" type="text" placeholder="교실/학급(3-1)" class="text-[11px] bg-white border border-[#E5E0D5] rounded px-2 py-1" />
          </div>
        </div>

        <!-- Google Calendar Description -->
        <textarea id="dock-cal-desc" rows="2" placeholder="설명(메모) 입력 (구글 캘린더 동기화)..." class="w-full resize-none text-xs bg-[#FCFBF7] border border-[#E5E0D5] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E2D5A]"></textarea>

        <!-- Collapsible Recurrence Panel -->
        <div id="dock-cal-recurrence-box" class="hidden p-2.5 rounded-lg bg-[#F6F4EE] border border-[#E5E0D5] space-y-2">
          <div class="flex items-center gap-1.5">
            <select id="dock-rec-freq" onchange="updateDockRecurrenceUI()" class="text-[11px] font-bold bg-white border border-[#E5E0D5] rounded px-2 py-1">
              <option value="none">반복 안 함</option>
              <option value="weekly">매주 반복</option>
              <option value="daily">매일 반복</option>
              <option value="monthly">매월 반복</option>
            </select>
            <div id="dock-rec-until-wrap" class="hidden items-center gap-1 flex-1 min-w-0">
              <span class="text-[10.5px] text-[#6B6760] shrink-0">~</span>
              <input id="dock-rec-until" type="date" value="${defaultUntil}" min="${selDate}" class="flex-1 min-w-0 text-[11px] bg-white border border-[#E5E0D5] rounded px-1.5 py-1" />
            </div>
          </div>
          <div id="dock-rec-weekdays" class="hidden flex items-center justify-between gap-1">
            ${weekdayLabels.map((lbl, idx) => `
              <button type="button" data-wd="${idx}" onclick="toggleDockRecWeekday(${idx})"
                class="dock-wd-btn flex-1 py-1 rounded text-[10.5px] font-bold border cursor-pointer transition-colors ${dockRecWeekdays.has(idx) ? 'bg-[#1E2D5A] text-white border-[#1E2D5A]' : 'bg-white text-[#5E5A53] border-[#E5E0D5]'}">${lbl}</button>
            `).join('')}
          </div>
        </div>

        <button type="submit" class="w-full py-1.5 rounded-lg bg-[#1E2D5A] hover:bg-[#152144] text-white text-xs font-semibold cursor-pointer">저장</button>
      </form>
    </aside>
  `;

  return `
    <div data-scroll-key="monthly-root" class="flex-1 flex flex-col lg:flex-row gap-3 min-h-0 h-full overflow-y-auto lg:overflow-hidden paper-scroll">
      <!-- LEFT 75%: Monthly Calendar -->
      <div class="w-full lg:w-[75%] h-full min-h-[600px] lg:min-h-0 shrink-0 lg:shrink flex flex-col min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E5E0D5] shrink-0">
          <div class="flex items-center gap-2 sm:gap-3">
            <h2 class="text-xl font-bold text-[#1E2D5A] tracking-tight">${year}년 ${month + 1}월</h2>
            <div class="flex items-center gap-1">
              <button type="button" onclick="changeMonth(-1)" class="px-2 sm:px-2.5 py-1 rounded-lg border border-[#E5E0D5] bg-white hover:bg-[#F6F4EE] text-xs font-medium text-[#2C2B28] cursor-pointer">&lt; 지난달</button>
              <button type="button" onclick="goTodayMonth()" class="px-2 sm:px-2.5 py-1 rounded-lg border border-[#E5E0D5] bg-white hover:bg-[#F6F4EE] text-xs font-medium text-[#2C2B28] cursor-pointer">오늘</button>
              <button type="button" onclick="changeMonth(1)" class="px-2 sm:px-2.5 py-1 rounded-lg border border-[#E5E0D5] bg-white hover:bg-[#F6F4EE] text-xs font-medium text-[#2C2B28] cursor-pointer">다음달 &gt;</button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-1 text-[10.5px] sm:text-[11px]">
            ${Object.entries(CATEGORY_TO_GCAL).map(([cat, gcal]) => {
              const isHidden = hiddenCats.includes(cat);
              return `
                <button type="button"
                  onclick="toggleCalendarCategoryVisibility('${escJs(cat)}')"
                  aria-pressed="${!isHidden}"
                  class="px-1.5 sm:px-2 py-0.5 rounded font-medium chip-${cat} cursor-pointer transition-opacity ${isHidden ? 'opacity-30 hover:opacity-55' : 'hover:opacity-85'}"
                  title="Google Calendar: ${gcal} (클릭하여 달력에서 ${isHidden ? '다시 표시' : '숨기기'})">${cat}</button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="flex-1 flex flex-col border-t border-l border-[#E5E0D5] rounded-xl overflow-hidden bg-white min-h-0 min-w-0">
          <div class="grid grid-cols-7 bg-[#F6F4EE] border-b border-[#E5E0D5] shrink-0">
            ${dows.map(d => `
              <div class="py-1.5 sm:py-2 text-center text-xs font-bold border-r border-[#E5E0D5] ${d.cls}">${d.name}</div>
            `).join('')}
          </div>
          <div class="flex-1 grid grid-cols-7 min-h-0" style="grid-template-rows: repeat(${numRows}, minmax(0, 1fr));">
            ${cellsHtml}
          </div>
        </div>
      </div>

      <!-- RIGHT 25%: Selected Date Manager -->
      ${dockedPanel}
    </div>
  `;
}

function changeMonth(delta) {
  const next = new Date(state.calendarYear, state.calendarMonth + delta, 1);
  state.calendarYear = next.getFullYear();
  state.calendarMonth = next.getMonth();
  renderAll({ resetScroll: true });
  ensureCalendarMonthLoaded(state.calendarYear, state.calendarMonth);
}

function goTodayMonth() {
  state.calendarYear = TODAY_YEAR;
  state.calendarMonth = TODAY_MONTH;
  state.selectedCalendarDate = TODAY_STR;
  dockRecWeekdays = new Set([NOW_DATE.getDay()]);
  state.editingCalendarEventId = null;
  renderAll({ resetScroll: true });
}

function toggleCalendarCategoryVisibility(cat) {
  if (!Array.isArray(state.hiddenCalendarCategories)) state.hiddenCalendarCategories = [];
  const idx = state.hiddenCalendarCategories.indexOf(cat);
  if (idx === -1) {
    state.hiddenCalendarCategories.push(cat);
  } else {
    state.hiddenCalendarCategories.splice(idx, 1);
  }
  saveState();
  renderAll();
}

function selectCalendarDate(dateStr) {
  if (state.selectedCalendarDate !== dateStr) {
    scrollResetKeys.add('cal-events-list');
  }
  state.selectedCalendarDate = dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  dockRecWeekdays = new Set([new Date(y, m - 1, d).getDay()]);
  state.editingCalendarEventId = null;
  renderAll();
}

// --- Calendar Drag-and-Drop Handlers ---
function handleCalEventDragStart(e, eventId) {
  draggedCalEventId = eventId;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', eventId);
}

function handleCalEventDragEnd() {
  draggedCalEventId = null;
  document.querySelectorAll('.cal-drop-cell').forEach(el => {
    el.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#DDE8F8]');
  });
}

function handleCalDateDragOver(e) {
  if (!draggedCalEventId) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.classList.add('ring-2', 'ring-[#1E2D5A]', 'bg-[#DDE8F8]');
}

function handleCalDateDragLeave(e) {
  e.currentTarget.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#DDE8F8]');
}

async function handleCalDateDrop(e, targetDateStr) {
  e.preventDefault();
  e.currentTarget.classList.remove('ring-2', 'ring-[#1E2D5A]', 'bg-[#DDE8F8]');
  const evId = draggedCalEventId || e.dataTransfer.getData('text/plain');
  draggedCalEventId = null;
  if (!evId || !targetDateStr) return;

  const ev = state.events.find(x => x.id === evId);
  if (!ev || ev.date === targetDateStr) return;
  if (Boolean(ev.readOnly) || READONLY_CAL_CATEGORIES.includes(ev.category)) return;

  const prevDate = ev.date;
  let linkedProject = null;
  let linkedTask = null;
  if (ev.workProjectId) {
    linkedProject = (state.workProjects || []).find(p => p.id === ev.workProjectId);
  } else if (ev.workTaskId) {
    linkedTask = (state.workTasks || []).find(t => t.id === ev.workTaskId);
  }

  const applyMoveDate = async (dateVal) => {
    ev.date = dateVal;
    state.selectedCalendarDate = dateVal;
    if (linkedProject) linkedProject.targetDate = dateVal;
    if (linkedTask) linkedTask.dueDate = dateVal;
    saveState();
    renderAll();

    if (isLiveMode()) {
      try {
        if (linkedProject) {
          await pushWorkProjectUpsert(linkedProject);
        } else if (linkedTask) {
          await pushWorkTaskUpdate(linkedTask);
        } else if (ev.gcalEventId) {
          await callGasApi('updateCalendarEvent', {
            calendarId: ev.calendarId,
            gcalEventId: ev.gcalEventId,
            category: ev.category,
            date: ev.date,
            isAllDay: !ev.startTime,
            startTime: ev.startTime || '',
            endTime: ev.endTime || '',
            title: ev.title,
            description: ev.description || '',
            done: ev.done,
          });
        }
      } catch (err) {
        showToast('일정 이동 동기화 실패: ' + err.message, true);
      }
    }
  };

  pushUndoEntry({
    label: `일정 [${ev.title}] 이동 (${prevDate.slice(5)} → ${targetDateStr.slice(5)})`,
    undo: () => applyMoveDate(prevDate),
    redo: () => applyMoveDate(targetDateStr),
  });

  showToast(`일정을 ${targetDateStr}로 이동했습니다`);
  await applyMoveDate(targetDateStr);
}

function toggleCalendarAddLessonFields() {
  const catEl = document.getElementById('dock-cal-cat');
  const lessonFields = document.getElementById('dock-cal-lesson-fields');
  const titleInp = document.getElementById('dock-cal-title');
  if (!catEl || !lessonFields || !titleInp) return;
  if (catEl.value === '수업·면학') {
    lessonFields.classList.remove('hidden');
    titleInp.placeholder = '비워두면 과목·교실로 자동 생성';
    const stEl = document.getElementById('dock-cal-start');
    const enEl = document.getElementById('dock-cal-end');
    if (stEl && stEl.value === '09:00') {
      const p1 = getPeriodSlots()[0];
      stEl.value = p1 ? p1.start : '08:40';
      if (enEl) enEl.value = p1 ? p1.end : '09:30';
    }
  } else {
    lessonFields.classList.add('hidden');
    titleInp.placeholder = '일정 제목 입력...';
  }
}

function toggleDockCalAllDay() {
  const chk = document.getElementById('dock-cal-allday');
  const wrap = document.getElementById('dock-cal-time-wrap');
  if (!chk || !wrap) return;
  if (chk.checked) {
    wrap.classList.add('hidden');
    wrap.classList.remove('flex');
  } else {
    wrap.classList.remove('hidden');
    wrap.classList.add('flex');
  }
}

function toggleCalEditAllDay(id) {
  const chk = document.getElementById(`cal-edit-allday-${id}`);
  const wrap = document.getElementById(`cal-edit-times-${id}`);
  if (!chk || !wrap) return;
  if (chk.checked) {
    wrap.classList.add('hidden');
    wrap.classList.remove('flex');
  } else {
    wrap.classList.remove('hidden');
    wrap.classList.add('flex');
  }
}

function toggleDockRecurrenceBox() {
  const box = document.getElementById('dock-cal-recurrence-box');
  if (!box) return;
  box.classList.toggle('hidden');
}

function updateDockRecurrenceUI() {
  const freq = document.getElementById('dock-rec-freq')?.value || 'none';
  const untilWrap = document.getElementById('dock-rec-until-wrap');
  const wdWrap = document.getElementById('dock-rec-weekdays');
  if (untilWrap) {
    if (freq === 'none') { untilWrap.classList.add('hidden'); untilWrap.classList.remove('flex'); }
    else { untilWrap.classList.remove('hidden'); untilWrap.classList.add('flex'); }
  }
  if (wdWrap) {
    if (freq === 'weekly') { wdWrap.classList.remove('hidden'); wdWrap.classList.add('flex'); }
    else { wdWrap.classList.add('hidden'); wdWrap.classList.remove('flex'); }
  }
}

function toggleDockRecWeekday(dayIdx) {
  if (dockRecWeekdays.has(dayIdx)) {
    if (dockRecWeekdays.size > 1) dockRecWeekdays.delete(dayIdx);
  } else {
    dockRecWeekdays.add(dayIdx);
  }
  document.querySelectorAll('.dock-wd-btn').forEach(btn => {
    const idx = Number(btn.getAttribute('data-wd'));
    if (dockRecWeekdays.has(idx)) {
      btn.className = 'dock-wd-btn flex-1 py-1 rounded text-[10.5px] font-bold border cursor-pointer transition-colors bg-[#1E2D5A] text-white border-[#1E2D5A]';
    } else {
      btn.className = 'dock-wd-btn flex-1 py-1 rounded text-[10.5px] font-bold border cursor-pointer transition-colors bg-white text-[#5E5A53] border-[#E5E0D5]';
    }
  });
}

async function addCalendarEventDocked(e, dateStr) {
  e.preventDefault();
  const cat = document.getElementById('dock-cal-cat').value;
  const rawTitle = document.getElementById('dock-cal-title').value.trim();
  const isAllDay = document.getElementById('dock-cal-allday')?.checked ?? false;
  const startTime = isAllDay ? '' : normalizeTimeInput(document.getElementById('dock-cal-start')?.value, '09:00');
  const endTime = isAllDay ? '' : normalizeTimeInput(document.getElementById('dock-cal-end')?.value, addMinutesToTimeStr(startTime, 50));
  const description = (document.getElementById('dock-cal-desc')?.value || '').trim();

  const recFreq = document.getElementById('dock-rec-freq')?.value || 'none';
  const recUntil = document.getElementById('dock-rec-until')?.value || '';
  const recurrence = (recFreq !== 'none' && recUntil && recUntil >= dateStr)
    ? { freq: recFreq, until: recUntil, weekdays: Array.from(dockRecWeekdays) }
    : null;

  let title = rawTitle;
  let lessonFields = {};

  if (cat === '수업·면학') {
    const subject = document.getElementById('dock-cal-subj').value.trim();
    const className = document.getElementById('dock-cal-cls').value.trim();
    title = rawTitle || (className ? `${subject || '수업'} (${className})` : (subject || '수업'));
    if (!title) return;
    const parsed = parseLessonTitle(title);
    lessonFields = {
      subject: parsed.subject,
      className: parsed.className,
      isStudyHall: parsed.isStudyHall,
      isExam: parsed.isExam,
    };
  } else {
    if (!title) return;
  }

  const targetDates = generateRecurrenceDatesLocal(dateStr, recurrence);
  const baseTs = Date.now();
  const tempIds = [];
  const tempWorkTaskIds = [];

  targetDates.forEach((dStr, idx) => {
    const tempId = `temp-ev-${baseTs}-${idx}`;
    tempIds.push(tempId);
    let tempWorkTaskId = '';
    if (cat === '업무' && dStr >= TODAY_STR) {
      tempWorkTaskId = `temp-wt-cal-${baseTs}-${idx}`;
      tempWorkTaskIds.push(tempWorkTaskId);
      state.workTasks.unshift({
        id: tempWorkTaskId,
        category: '',
        title,
        dueDate: dStr,
        status: '시작 전',
        syncCalendar: true,
        memo: description,
        specialNote: '',
        nextYearNote: '',
        gcalEventId: '',
      });
    }
    state.events.push({
      id: tempId,
      date: dStr,
      startTime,
      endTime,
      title,
      description,
      category: cat,
      gcal: CATEGORY_TO_GCAL[cat] || '기본',
      done: false,
      ...(tempWorkTaskId ? { workTaskId: tempWorkTaskId } : {}),
      ...lessonFields
    });
  });

  const toastText = tempWorkTaskIds.length > 0
    ? (targetDates.length > 1
      ? `반복 일정 ${targetDates.length}건 저장됨 (오늘 이후 ${tempWorkTaskIds.length}건 미배정 업무 연동)`
      : '일정이 저장되고 미배정 업무에 자동 등록되었습니다')
    : (targetDates.length > 1 ? `반복 일정 ${targetDates.length}건이 저장되었습니다` : '일정이 저장되었습니다');
  saveState(toastText);
  renderAll();

  if (isLiveMode()) {
    try {
      const res = await callGasApi('createCalendarEvent', {
        category: cat,
        date: dateStr,
        startTime,
        endTime,
        title,
        description,
        recurrence,
        done: false
      });
      const createdList = Array.isArray(res?.createdEvents) ? res.createdEvents : (res ? [res] : []);
      state.events = state.events.filter(ev => !tempIds.includes(ev.id));
      createdList.forEach(item => state.events.push(item));

      if (tempWorkTaskIds.length > 0 || (Array.isArray(res?.createdWorkTasks) && res.createdWorkTasks.length > 0)) {
        state.workTasks = state.workTasks.filter(t => !tempWorkTaskIds.includes(t.id));
        const createdTasks = Array.isArray(res?.createdWorkTasks) ? res.createdWorkTasks : [];
        for (let i = createdTasks.length - 1; i >= 0; i--) {
          const ct = createdTasks[i];
          if (ct && !state.workTasks.some(t => t.id === ct.id)) {
            state.workTasks.unshift(ct);
          }
        }
      }
      saveState();
      renderAll();
    } catch (err) {
      showToast('구글 캘린더 등록 실패: ' + err.message, true);
    }
  }
}

async function toggleCalendarEventDone(id) {
  const ev = state.events.find(x => x.id === id);
  if (!ev) return;
  const prevDone = Boolean(ev.done);
  const nextDone = !prevDone;
  const linkedTask = ev.workTaskId ? state.workTasks.find(t => t.id === ev.workTaskId) : null;
  const prevTaskStatus = linkedTask ? linkedTask.status : null;
  const nextTaskStatus = nextDone ? '완료' : '진행 중';

  const applyDone = async (doneVal, taskSt) => {
    ev.done = doneVal;
    if (linkedTask && taskSt) linkedTask.status = taskSt;
    saveState();
    renderAll();

    if (isLiveMode()) {
      try {
        if (linkedTask) {
          await pushWorkTaskUpdate(linkedTask);
        } else if (ev.gcalEventId) {
          await callGasApi('updateCalendarEvent', {
            calendarId: ev.calendarId,
            gcalEventId: ev.gcalEventId,
            category: ev.category,
            done: ev.done
          });
        }
      } catch (err) {
        showToast('완료 상태 동기화 실패: ' + err.message, true);
      }
    }
  };

  pushUndoEntry({
    label: `일정 [${ev.title}] ${nextDone ? '완료' : '완료 해제'}`,
    undo: () => applyDone(prevDone, prevTaskStatus),
    redo: () => applyDone(nextDone, nextTaskStatus),
  });

  await applyDone(nextDone, nextTaskStatus);
}

function startEditCalendarEvent(id) {
  state.editingCalendarEventId = id;
  renderAll();
}

function cancelEditCalendarEvent() {
  state.editingCalendarEventId = null;
  renderAll();
}

async function saveEditCalendarEvent(id) {
  const ev = state.events.find(x => x.id === id);
  if (!ev) return;
  const catEl = document.getElementById(`cal-edit-cat-${id}`);
  const titleEl = document.getElementById(`cal-edit-title-${id}`);
  const allDayEl = document.getElementById(`cal-edit-allday-${id}`);
  const startEl = document.getElementById(`cal-edit-start-${id}`);
  const endEl = document.getElementById(`cal-edit-end-${id}`);
  const descEl = document.getElementById(`cal-edit-desc-${id}`);

  const nextTitle = titleEl ? titleEl.value.trim() : '';
  if (!nextTitle) return;

  const prevSnapshot = deepClone(ev);
  const foundProjRef = ev.workProjectId ? (state.workProjects || []).find(p => p.id === ev.workProjectId) : null;
  const foundTaskRef = ev.workTaskId ? (state.workTasks || []).find(t => t.id === ev.workTaskId) : null;
  const prevProjSnap = foundProjRef ? deepClone(foundProjRef) : null;
  const prevTaskSnap = foundTaskRef ? deepClone(foundTaskRef) : null;

  const nextCat = (catEl && WRITABLE_CAL_CATEGORIES.includes(catEl.value)) ? catEl.value : prevSnapshot.category;
  const isAllDay = allDayEl ? allDayEl.checked : !ev.startTime;
  const nextStart = isAllDay ? '' : normalizeTimeInput(startEl?.value, '09:00');
  const nextEnd = isAllDay ? '' : normalizeTimeInput(endEl?.value, addMinutesToTimeStr(nextStart, 50));
  const nextDesc = descEl ? descEl.value.trim() : (ev.description || '');

  const nextSnapshot = {
    ...prevSnapshot,
    category: nextCat,
    gcal: CATEGORY_TO_GCAL[nextCat] || '기본',
    title: nextTitle,
    startTime: nextStart,
    endTime: nextEnd,
    description: nextDesc,
  };
  if (nextCat === '수업·면학') {
    const parsed = parseLessonTitle(nextTitle);
    nextSnapshot.subject = parsed.subject;
    nextSnapshot.className = parsed.className;
    nextSnapshot.isStudyHall = parsed.isStudyHall;
    nextSnapshot.isExam = parsed.isExam;
  } else {
    delete nextSnapshot.subject;
    delete nextSnapshot.className;
    delete nextSnapshot.isStudyHall;
    delete nextSnapshot.isExam;
  }

  const applyEventSnapshot = async (snap, restoreLinkedFromPrev = false) => {
    const fromCat = ev.category;
    const fromCalId = ev.calendarId;
    const fromGcalEventId = ev.gcalEventId;
    const catChanged = snap.category !== fromCat;
    const snapAllDay = !snap.startTime;

    ev.category = snap.category;
    ev.gcal = CATEGORY_TO_GCAL[snap.category] || '기본';
    ev.title = snap.title;
    ev.startTime = snap.startTime || '';
    ev.endTime = snap.endTime || '';
    ev.description = snap.description || '';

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

    let linkedProject = null;
    let detachProject = null;
    let linkedTask = null;
    let detachTask = null;

    if (foundProjRef) {
      if (snap.category === '업무') {
        linkedProject = foundProjRef;
        ev.workProjectId = foundProjRef.id;
        linkedProject.name = restoreLinkedFromPrev && prevProjSnap ? prevProjSnap.name : ev.title;
        linkedProject.memo = restoreLinkedFromPrev && prevProjSnap ? prevProjSnap.memo : ev.description;
        linkedProject.targetDate = ev.date;
      } else {
        detachProject = foundProjRef;
        detachProject.targetDate = '';
        detachProject.gcalEventId = '';
        delete ev.workProjectId;
      }
    } else if (foundTaskRef) {
      if (snap.category === '업무') {
        linkedTask = foundTaskRef;
        ev.workTaskId = foundTaskRef.id;
        linkedTask.title = restoreLinkedFromPrev && prevTaskSnap ? prevTaskSnap.title : ev.title;
        linkedTask.memo = restoreLinkedFromPrev && prevTaskSnap ? prevTaskSnap.memo : ev.description;
        linkedTask.syncCalendar = true;
      } else {
        detachTask = foundTaskRef;
        detachTask.syncCalendar = false;
        detachTask.gcalEventId = '';
        delete ev.workTaskId;
      }
    }

    state.editingCalendarEventId = null;
    saveState();
    renderAll();

    if (isLiveMode()) {
      try {
        if (linkedProject && !catChanged) {
          await pushWorkProjectUpsert(linkedProject);
        } else if (linkedTask && !catChanged && snapAllDay) {
          await pushWorkTaskUpdate(linkedTask);
        } else if (fromGcalEventId) {
          const res = await callGasApi('updateCalendarEvent', {
            calendarId: fromCalId,
            gcalEventId: fromGcalEventId,
            category: fromCat,
            targetCategory: snap.category,
            date: ev.date,
            isAllDay: snapAllDay,
            startTime: ev.startTime,
            endTime: ev.endTime,
            title: ev.title,
            description: ev.description,
            done: ev.done,
            skipAutoWorkTask: Boolean(linkedProject || linkedTask),
          });
          if (res?.moved && res.movedEvent) {
            Object.assign(ev, res.movedEvent);
            if (linkedProject) linkedProject.gcalEventId = ev.gcalEventId || '';
            if (linkedTask) linkedTask.gcalEventId = ev.gcalEventId || '';
            if (res.movedWorkTask && !linkedProject && !linkedTask) {
              if (!state.workTasks.some(t => t.id === res.movedWorkTask.id)) {
                state.workTasks.unshift(res.movedWorkTask);
              }
              ev.workTaskId = res.movedWorkTask.id;
            }
            saveState();
            renderAll();
          }
          if (detachProject) {
            await pushWorkProjectUpsert(detachProject);
          } else if (detachTask) {
            await pushWorkTaskUpdate(detachTask);
          } else if (linkedProject && catChanged) {
            await pushWorkProjectUpsert(linkedProject);
          } else if (linkedTask && catChanged) {
            await pushWorkTaskUpdate(linkedTask);
          }
        }
      } catch (err) {
        showToast('일정 수정 동기화 실패: ' + err.message, true);
      }
    }
  };

  pushUndoEntry({
    label: `일정 [${nextTitle}] 수정`,
    undo: () => applyEventSnapshot(prevSnapshot, true),
    redo: () => applyEventSnapshot(nextSnapshot, false),
  });

  showToast(nextCat !== prevSnapshot.category ? `일정 속성이 [${nextCat}]로 변경되었습니다` : '일정이 수정되었습니다');
  await applyEventSnapshot(nextSnapshot, false);
}

async function deleteCalendarEventDocked(id) {
  const idx = state.events.findIndex(x => x.id === id);
  if (idx === -1) return;
  const target = state.events[idx];
  const savedTarget = deepClone(target);

  const linkedProject = target.workProjectId
    ? (state.workProjects || []).find(p => p.id === target.workProjectId)
    : null;
  const linkedTask = target.workTaskId
    ? (state.workTasks || []).find(t => t.id === target.workTaskId)
    : null;
  const prevProjDate = linkedProject ? linkedProject.targetDate : '';
  const prevProjGcal = linkedProject ? linkedProject.gcalEventId : '';
  const prevTaskSync = linkedTask ? Boolean(linkedTask.syncCalendar) : false;
  const prevTaskGcal = linkedTask ? linkedTask.gcalEventId : '';

  const deleteKey = `cal-del::${savedTarget.id}::${Date.now()}`;
  let currentRef = savedTarget;

  const commitServerDelete = async () => {
    if (!isLiveMode()) return;
    if (currentRef.gcalEventId) {
      await callGasApi('deleteCalendarEvent', {
        calendarId: currentRef.calendarId,
        gcalEventId: currentRef.gcalEventId,
        category: currentRef.category
      });
    }
    if (linkedProject) {
      await pushWorkProjectUpsert(linkedProject);
    } else if (linkedTask) {
      await pushWorkTaskUpdate(linkedTask);
    }
  };

  const applyLocalDelete = () => {
    if (linkedProject) {
      linkedProject.targetDate = '';
      linkedProject.gcalEventId = '';
    }
    if (linkedTask) {
      linkedTask.syncCalendar = false;
      linkedTask.gcalEventId = '';
    }
    state.events = state.events.filter(x => x.id !== currentRef.id);
    if (state.editingCalendarEventId === currentRef.id) state.editingCalendarEventId = null;
    saveState();
    renderAll();
  };

  applyLocalDelete();
  let pendingRec = isLiveMode() ? scheduleDelayedDelete(deleteKey, commitServerDelete) : null;

  const entryId = pushUndoEntry({
    label: `일정 [${savedTarget.title}] 삭제`,
    undo: async () => {
      const canceled = cancelDelayedDelete(deleteKey);
      const restored = deepClone(currentRef);
      if (linkedProject) {
        linkedProject.targetDate = prevProjDate;
        linkedProject.gcalEventId = canceled ? prevProjGcal : '';
      }
      if (linkedTask) {
        linkedTask.syncCalendar = prevTaskSync;
        linkedTask.gcalEventId = canceled ? prevTaskGcal : '';
      }
      if (!state.events.some(x => x.id === restored.id)) {
        state.events.splice(Math.min(idx, state.events.length), 0, restored);
      }
      currentRef = restored;
      saveState();
      renderAll();

      // Already deleted on server (>5s elapsed): recreate cleanly
      if (isLiveMode() && !canceled && pendingRec && pendingRec.committed) {
        if (linkedProject) {
          await pushWorkProjectUpsert(linkedProject);
        } else if (linkedTask) {
          await pushWorkTaskUpdate(linkedTask);
        } else {
          const res = await callGasApi('createCalendarEvent', {
            category: restored.category,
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
      }
    },
    redo: async () => {
      applyLocalDelete();
      pendingRec = isLiveMode() ? scheduleDelayedDelete(deleteKey, commitServerDelete, 100) : null;
    },
  });

  showToast(`일정 [${savedTarget.title}] 삭제됨`, {
    duration: 5200,
    actionLabel: '실행 취소',
    onAction: () => undoByEntryId(entryId),
  });
}
