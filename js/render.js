// All UI View Renderers (Header, Sidebar, Overview, Calendar, Notes, Modals)

import { DAYS, PHASES, formatWeekLabel } from "./config.js";
import {
  store, escapeHtml, getActiveMonth, getActiveWeek, getWeekProgress, getMonthProgress,
  getOverallProgress, getAllSubjectDefs, getSubjectDefById, collectTasksForSubject,
  getTaskCardStyle, updateUndoButton, hideModal
} from "./store.js";

export function renderHeaderAndLayout() {
  const activeM = getActiveMonth();
  const activeW = getActiveWeek();
  const prog = getWeekProgress(activeW);

  const pill = document.getElementById("header-progress-pill");
  if (pill) pill.textContent = `${prog.done}/${prog.total} (${prog.pct}%)`;

  const sub = document.getElementById("header-subtitle");
  if (sub) sub.textContent = `${activeM.title} • ${formatWeekLabel(activeW)}`;

  document.querySelectorAll(".view-tab-btn").forEach((btn) => {
    const isActive = btn.getAttribute("data-view") === store.state.activeView;
    btn.className = isActive
      ? "view-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-lavender text-white shadow-2xs"
      : "view-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer text-ink-muted hover:text-ink";
  });

  document.getElementById("view-overview")?.classList.toggle("hidden", store.state.activeView !== "overview");
  document.getElementById("view-calendar")?.classList.toggle("hidden", store.state.activeView !== "calendar");
  document.getElementById("view-notes")?.classList.toggle("hidden", store.state.activeView !== "notes");

  const sidebar = document.getElementById("left-sidebar");
  const mainCol = document.getElementById("main-content-col");
  if (store.state.activeView === "calendar") {
    sidebar?.classList.add("hidden");
    if (mainCol) mainCol.className = "lg:col-span-12 space-y-5";
  } else {
    sidebar?.classList.remove("hidden");
    if (mainCol) mainCol.className = "lg:col-span-9 space-y-5";
  }
}

export function renderSidebar() {
  const overall = getOverallProgress();
  const pctEl = document.getElementById("sidebar-overall-pct");
  if (pctEl) pctEl.textContent = `${overall.pct}%`;

  const mGrid = document.getElementById("sidebar-months-grid");
  if (mGrid) {
    mGrid.innerHTML = store.state.months.map((m) => {
      const mp = getMonthProgress(m);
      const active = m.id === store.state.activeMonthId;
      const cls = active ? "bg-lavender text-white border-lavender shadow-2xs" : "bg-paper-cream hover:bg-paper-tint text-ink border-paper";
      return `
        <button type="button" data-select-month="${escapeHtml(m.id)}" class="px-2.5 py-2 rounded-xl border text-left transition cursor-pointer ${cls}">
          <div class="flex items-center justify-between gap-1">
            <span class="text-xs font-extrabold truncate">${escapeHtml(m.short)}</span>
            <span class="text-[10px] font-bold ${active ? "text-white/90" : "text-ink-muted"}">${mp.pct}%</span>
          </div>
        </button>`;
    }).join("");
  }

  const activeM = getActiveMonth();
  const mLabel = document.getElementById("sidebar-active-month-label");
  if (mLabel) mLabel.textContent = activeM.title;

  const wList = document.getElementById("sidebar-weeks-list");
  if (wList) {
    wList.innerHTML = activeM.weeks.map((w) => {
      const wp = getWeekProgress(w);
      const active = w.id === store.state.activeWeekId;
      const cls = active ? "bg-dusty-light border-dusty text-ink ring-1 ring-dusty/40" : "bg-paper-cream/70 hover:bg-paper-tint border-paper text-ink";
      return `
        <button type="button" data-select-week="${escapeHtml(w.id)}" class="w-full p-2.5 rounded-xl border text-left transition cursor-pointer space-y-1.5 ${cls}">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-extrabold truncate">${escapeHtml(formatWeekLabel(w))}</span>
            <span class="text-[11px] font-extrabold text-done-accent shrink-0">${wp.pct}%</span>
          </div>
          <div class="w-full h-1.5 bg-white rounded-full overflow-hidden border border-paper/70">
            <div class="progress-smooth h-full bg-done-accent rounded-full" style="width:${wp.pct}%;"></div>
          </div>
        </button>`;
    }).join("");
  }
}

export function renderOverview() {
  const activeM = getActiveMonth();
  const mp = getMonthProgress(activeM);

  const heading = document.getElementById("overview-month-heading");
  if (heading) heading.textContent = `${activeM.title} • ${activeM.theme || "Focus"}`;
  const stats = document.getElementById("overview-month-stats");
  if (stats) stats.textContent = `${mp.done} / ${mp.total} tasks done (${mp.pct}%)`;
  const bar = document.getElementById("overview-month-bar");
  if (bar) bar.style.width = `${mp.pct}%`;

  document.querySelectorAll(".subj-scope-btn").forEach((btn) => {
    const active = btn.getAttribute("data-subj-scope") === store.state.subjectScope;
    btn.className = active
      ? "subj-scope-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer bg-lavender text-white"
      : "subj-scope-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer text-ink-muted hover:text-ink";
  });

  document.getElementById("btn-restore-subjects")?.classList.toggle("hidden", store.state.hiddenSubjects.length === 0);

  const subjGrid = document.getElementById("subject-progress-grid");
  if (subjGrid) {
    subjGrid.innerHTML = getAllSubjectDefs().map((s) => {
      const matched = collectTasksForSubject(s, store.state.subjectScope);
      const total = matched.length;
      const done = matched.filter((m) => m.task.done).length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const rewardRow = s.isProject
        ? `<div class="flex items-center justify-between gap-2 text-[11px] pt-1 border-t border-paper/70">
             <span class="font-bold ${pct === 100 && total > 0 ? "text-done-accent" : "text-ink-muted"} truncate">${pct === 100 && total > 0 ? "🎉 Unlocked: " : "🎁 Reward: "}${escapeHtml(s.reward)}</span>
             <button type="button" data-edit-project="${escapeHtml(s.id)}" class="text-ink-muted hover:text-ink font-bold px-1 cursor-pointer shrink-0">✎</button>
           </div>`
        : "";
      return `
        <div data-open-subject="${escapeHtml(s.id)}" class="p-3.5 rounded-xl bg-paper-cream/55 hover:bg-paper-cream border border-paper transition cursor-pointer space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-md border text-xs font-extrabold truncate ${s.badgeCls}">${escapeHtml(s.label)}</span>
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="text-xs font-extrabold text-ink">${pct}%</span>
              <button type="button" data-delete-subject-card="${escapeHtml(s.id)}" class="w-5 h-5 rounded-md bg-white hover:bg-red-600 text-ink-muted hover:text-white border border-paper flex items-center justify-center text-[11px] font-bold transition cursor-pointer">✕</button>
            </div>
          </div>
          <div class="w-full h-2 bg-white rounded-full overflow-hidden border border-paper">
            <div class="progress-smooth h-full rounded-full ${s.barCls}" style="width:${pct}%;"></div>
          </div>
          <div class="flex items-center justify-between text-xs text-ink-muted">
            <span>${done} / ${total} tasks done</span>
            <span class="font-bold text-ink underline decoration-paper underline-offset-2">View tasks →</span>
          </div>
          ${rewardRow}
        </div>`;
    }).join("");
  }

  const goalsTitle = document.getElementById("weekly-goals-section-title");
  if (goalsTitle) goalsTitle.textContent = `Weekly Goals for Every Week • ${activeM.title}`;

  const goalsGrid = document.getElementById("weekly-goals-grid");
  if (goalsGrid) {
    goalsGrid.innerHTML = activeM.weeks.map((wk) => {
      const wp = getWeekProgress(wk);
      const gDone = wk.goals.filter((g) => g.done).length;
      const goalsHtml = wk.goals.length > 0
        ? wk.goals.map((g) => `
            <div class="flex items-start justify-between gap-2 p-2.5 rounded-xl border ${g.done ? "bg-done-bg/80 border-done-border text-done-text" : "bg-paper-cream/55 border-paper text-ink"}">
              <label class="flex items-start gap-2 flex-1 min-w-0 cursor-pointer text-xs">
                <input type="checkbox" data-toggle-goal="${escapeHtml(wk.id)}::${escapeHtml(g.id)}" ${g.done ? "checked" : ""} class="mt-0.5 w-3.5 h-3.5 rounded accent-[#2D7A50] cursor-pointer shrink-0" />
                <span class="px-1.5 py-0.5 rounded bg-white border border-paper text-[10px] font-extrabold text-ink shrink-0">${escapeHtml(g.tag)}</span>
                <span class="font-semibold leading-snug break-words ${g.done ? "line-through opacity-75" : ""}">${escapeHtml(g.text)}</span>
              </label>
              <button type="button" data-edit-goal="${escapeHtml(wk.id)}::${escapeHtml(g.id)}" class="text-ink-muted hover:text-ink text-xs px-1 cursor-pointer shrink-0">✎</button>
            </div>`).join("")
        : `<p class="text-xs text-ink-muted italic">No goals yet — click + Goal to add one.</p>`;

      return `
        <div class="p-4 rounded-2xl border border-paper bg-white space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <button type="button" data-jump-week="${escapeHtml(wk.id)}" class="text-sm font-extrabold text-ink hover:text-lavender-dark transition cursor-pointer text-left">${escapeHtml(formatWeekLabel(wk))} →</button>
              <div class="text-[11px] text-ink-muted font-medium mt-0.5">${wp.done}/${wp.total} tasks • ${gDone}/${wk.goals.length} goals</div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-xs font-extrabold text-done-accent">${wp.pct}%</span>
              <button type="button" data-add-goal="${escapeHtml(wk.id)}" class="px-2.5 py-1 rounded-lg bg-paper-cream hover:bg-lavender hover:text-white border border-paper text-xs font-bold text-ink transition cursor-pointer">+ Goal</button>
            </div>
          </div>
          <div class="w-full h-1.5 bg-paper-cream rounded-full overflow-hidden border border-paper/70">
            <div class="progress-smooth h-full bg-done-accent rounded-full" style="width:${wp.pct}%;"></div>
          </div>
          <div class="space-y-2">${goalsHtml}</div>
        </div>`;
    }).join("");
  }
}

function renderTaskCardHtml(t) {
  return `
    <div draggable="true" data-task-id="${escapeHtml(t.id)}" class="task-card group flex items-start gap-1.5 p-2 rounded-xl border text-xs transition ${getTaskCardStyle(t)}">
      <span class="drag-handle text-[11px] leading-4 text-ink-muted/60 cursor-grab select-none shrink-0" title="Drag to move">⋮⋮</span>
      <label class="flex items-start gap-1.5 flex-1 min-w-0 cursor-pointer">
        <input type="checkbox" data-toggle-task="${escapeHtml(t.id)}" ${t.done ? "checked" : ""} class="mt-0.5 w-3.5 h-3.5 rounded accent-[#2D7A50] cursor-pointer shrink-0" />
        <span class="leading-snug font-semibold break-words ${t.done ? "line-through opacity-75" : ""}">${escapeHtml(t.text)}</span>
      </label>
      <div class="flex items-center gap-0.5 shrink-0">
        <button type="button" data-edit-task="${escapeHtml(t.id)}" class="opacity-65 group-hover:opacity-100 text-[11px] text-ink-muted hover:text-ink px-1 cursor-pointer" title="Edit task">✎</button>
        <button type="button" data-quick-delete-task="${escapeHtml(t.id)}" class="opacity-55 group-hover:opacity-100 text-[11px] text-ink-muted hover:text-red-600 px-1 cursor-pointer" title="Delete task">✕</button>
      </div>
    </div>`;
}

export function renderCalendar() {
  const activeM = getActiveMonth();
  const activeW = getActiveWeek();
  const wp = getWeekProgress(activeW);

  const mSelect = document.getElementById("cal-month-select");
  if (mSelect) mSelect.innerHTML = store.state.months.map((m) => `<option value="${escapeHtml(m.id)}"${m.id === activeM.id ? " selected" : ""}>${escapeHtml(m.title)}</option>`).join("");

  const wSelect = document.getElementById("cal-week-select");
  if (wSelect) wSelect.innerHTML = activeM.weeks.map((w) => `<option value="${escapeHtml(w.id)}"${w.id === activeW.id ? " selected" : ""}>${escapeHtml(formatWeekLabel(w))}</option>`).join("");

  document.querySelectorAll(".cal-filter-btn").forEach((btn) => {
    const active = btn.getAttribute("data-cal-filter") === store.state.calendarFilter;
    btn.className = active
      ? "cal-filter-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer bg-lavender text-white"
      : "cal-filter-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer text-ink-muted hover:text-ink";
  });

  const statsEl = document.getElementById("cal-week-stats");
  if (statsEl) statsEl.textContent = `${wp.done} of ${wp.total} tasks completed`;
  const pctEl = document.getElementById("cal-week-pct");
  if (pctEl) pctEl.textContent = `${wp.pct}%`;
  const barEl = document.getElementById("cal-week-bar");
  if (barEl) barEl.style.width = `${wp.pct}%`;

  const visibleTasks = store.state.calendarFilter === "open" ? activeW.tasks.filter((t) => !t.done) : activeW.tasks;

  const theadRow = document.getElementById("cal-thead-row");
  if (theadRow) {
    theadRow.innerHTML = DAYS.map((d) => {
      const dTasks = activeW.tasks.filter((t) => t.day === d.id);
      const dDone = dTasks.filter((t) => t.done).length;
      return `
        <th class="p-2.5 border-r last:border-r-0 border-paper text-left">
          <div class="flex items-center justify-between gap-1">
            <span class="px-2 py-0.5 rounded-md text-white text-[11px] font-extrabold ${d.pill}">${d.short}</span>
            <span class="text-[11px] font-bold text-ink-muted">${dDone}/${dTasks.length}</span>
          </div>
          <div class="text-[11px] font-semibold text-ink-muted mt-1">${d.role}</div>
        </th>`;
    }).join("");
  }

  const tbody = document.getElementById("cal-tbody");
  if (tbody) {
    tbody.innerHTML = PHASES.map((p) => {
      const cells = DAYS.map((d) => {
        const cellTasks = visibleTasks.filter((t) => t.day === d.id && t.phase === p.id);
        return `
          <td data-drop-day="${d.id}" data-drop-phase="${p.id}" class="drop-cell group/cell p-2 border-r last:border-r-0 border-paper min-h-[76px] align-top">
            <div class="space-y-1.5 min-h-[44px]">${cellTasks.map(renderTaskCardHtml).join("")}</div>
            <button type="button" data-quick-add-cell="${d.id}::${p.id}" class="mt-1.5 w-full py-1 rounded-lg border border-dashed border-transparent group-hover/cell:border-paper hover:!border-lavender hover:bg-lavender-light/60 text-[10px] font-bold text-ink-muted/0 group-hover/cell:text-ink-muted hover:!text-lavender-dark transition cursor-pointer">+ Add</button>
          </td>`;
      }).join("");
      return `
        <tr class="bg-paper-cream/90 border-y border-paper"><td colspan="7" class="px-3 py-1.5"><span class="text-[11px] font-extrabold text-ink mr-2">${escapeHtml(p.title)}</span><span class="text-[11px] text-ink-muted">${escapeHtml(p.sub)}</span></td></tr>
        <tr class="align-top">${cells}</tr>`;
    }).join("");
  }

  const mobilePills = document.getElementById("mobile-day-pills");
  if (mobilePills) {
    mobilePills.innerHTML = DAYS.map((d) => {
      const active = store.state.mobileDayId === d.id;
      const dTasks = activeW.tasks.filter((t) => t.day === d.id);
      const dDone = dTasks.filter((t) => t.done).length;
      return `
        <button type="button" data-mobile-day="${d.id}" data-drop-day="${d.id}" class="day-pill py-2 px-1 rounded-xl border text-center transition cursor-pointer ${active ? `${d.pill} text-white border-transparent shadow-2xs` : "bg-white text-ink border-paper"}">
          <div class="text-[11px] font-extrabold">${d.short}</div>
          <div class="text-[10px] font-bold opacity-85">${dDone}/${dTasks.length}</div>
        </button>`;
    }).join("");
  }

  const mobilePhases = document.getElementById("mobile-day-phases");
  if (mobilePhases) {
    mobilePhases.innerHTML = PHASES.map((p) => {
      const items = visibleTasks.filter((t) => t.day === store.state.mobileDayId && t.phase === p.id);
      return `
        <div class="bg-white border border-paper rounded-2xl p-3.5 shadow-2xs space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div><div class="text-[11px] font-extrabold text-ink">${escapeHtml(p.title)}</div><div class="text-[11px] text-ink-muted">${escapeHtml(p.sub)}</div></div>
            <button type="button" data-quick-add-cell="${escapeHtml(store.state.mobileDayId)}::${p.id}" class="px-2 py-1 rounded-lg bg-paper-cream hover:bg-lavender hover:text-white border border-paper text-[11px] font-bold text-ink transition cursor-pointer shrink-0">+ Add</button>
          </div>
          <div class="space-y-1.5">${items.length > 0 ? items.map(renderTaskCardHtml).join("") : `<div class="text-xs text-ink-muted italic py-1">No tasks in this phase.</div>`}</div>
        </div>`;
    }).join("");
  }
}

export function renderNotes() {
  const activeW = getActiveWeek();
  const heading = document.getElementById("notes-week-heading");
  if (heading) heading.textContent = `Notes & Journal • ${formatWeekLabel(activeW)}`;
  const cardsHeading = document.getElementById("notes-cards-heading");
  if (cardsHeading) cardsHeading.textContent = `Action Cards • ${formatWeekLabel(activeW)}`;

  document.querySelectorAll(".note-filter-btn").forEach((btn) => {
    const active = btn.getAttribute("data-note-filter") === store.state.noteCardFilter;
    btn.className = active
      ? "note-filter-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer bg-lavender text-white"
      : "note-filter-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer text-ink-muted hover:text-ink";
  });

  const listEl = document.getElementById("note-cards-list");
  if (listEl) {
    const cards = (activeW.actionCards || []).filter((c) => store.state.noteCardFilter === "open" ? !c.resolved : store.state.noteCardFilter === "resolved" ? c.resolved : true);
    listEl.innerHTML = cards.length === 0
      ? `<div class="md:col-span-2 p-5 rounded-xl bg-paper-cream/60 border border-paper text-center text-xs text-ink-muted">No action cards here yet. Add one above!</div>`
      : cards.map((c) => {
          const sDone = c.steps.filter((s) => s.done).length;
          const stepsHtml = c.steps.map((s, sIdx) => `
            <label class="flex items-start gap-2 text-xs cursor-pointer">
              <input type="checkbox" data-toggle-note-step="${escapeHtml(c.id)}::${sIdx}" ${s.done ? "checked" : ""} class="mt-0.5 w-3.5 h-3.5 rounded accent-[#2D7A50] cursor-pointer shrink-0" />
              <span class="leading-snug ${s.done ? "line-through text-ink-muted" : "text-ink font-medium"}">${escapeHtml(s.text)}</span>
            </label>`).join("");
          return `
            <div class="p-4 rounded-xl border space-y-3 ${c.resolved ? "bg-done-bg/45 border-done-border" : "bg-white border-paper"}">
              <div class="flex items-start justify-between gap-2">
                <div class="space-y-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-md bg-lavender-light text-lavender-dark text-[10px] font-extrabold">${escapeHtml(c.tag)}</span>
                    <span class="text-[10px] font-bold ${c.resolved ? "text-done-accent" : "text-ink-muted"}">${c.resolved ? "✓ Resolved" : `${sDone}/${c.steps.length} steps`}</span>
                  </div>
                  <h3 class="text-sm font-extrabold text-ink ${c.resolved ? "line-through opacity-75" : ""}">${escapeHtml(c.title)}</h3>
                </div>
                <button type="button" data-delete-note-card="${escapeHtml(c.id)}" class="text-ink-muted hover:text-red-600 text-xs font-bold px-1.5 cursor-pointer">✕</button>
              </div>
              <div class="space-y-1.5 pt-1 border-t border-paper/70">${stepsHtml}</div>
              <div class="flex items-center justify-end pt-1">
                <button type="button" data-resolve-note-card="${escapeHtml(c.id)}" class="px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${c.resolved ? "bg-paper-cream hover:bg-paper-tint text-ink border border-paper" : "bg-done-accent hover:bg-done-text text-white"}">${c.resolved ? "↺ Reopen Card" : "✓ Resolve Card"}</button>
              </div>
            </div>`;
        }).join("");
  }

  const nWins = document.getElementById("note-wins");
  const nFit = document.getElementById("note-fitness");
  const nBlock = document.getElementById("note-blockers");
  if (nWins && nWins.value !== activeW.notes.wins) nWins.value = activeW.notes.wins;
  if (nFit && nFit.value !== activeW.notes.fitness) nFit.value = activeW.notes.fitness;
  if (nBlock && nBlock.value !== activeW.notes.blockers) nBlock.value = activeW.notes.blockers;
}

export function renderTaskDayPills() {
  const host = document.getElementById("task-day-pills");
  if (!host) return;
  host.innerHTML = DAYS.map((d) => {
    const active = store.selectedTaskDays.includes(d.id);
    return `<button type="button" data-toggle-task-day="${d.id}" class="py-1.5 rounded-lg border text-[11px] font-extrabold transition cursor-pointer ${active ? "bg-lavender text-white border-lavender" : "bg-paper-cream text-ink border-paper hover:bg-paper-tint"}">${d.short}</button>`;
  }).join("");
}

export function renderSubjectTasksModal() {
  if (!store.activeSubjectModalId) return;
  const subjDef = getSubjectDefById(store.activeSubjectModalId);
  if (!subjDef) { store.activeSubjectModalId = null; hideModal("subject-tasks-modal"); return; }

  const allMatched = collectTasksForSubject(subjDef, store.state.subjectScope);
  const doneCount = allMatched.filter((m) => m.task.done).length;
  const pct = allMatched.length > 0 ? Math.round((doneCount / allMatched.length) * 100) : 0;

  const badge = document.getElementById("subject-modal-badge");
  if (badge) { badge.className = `px-2.5 py-0.5 rounded-md border text-xs font-extrabold ${subjDef.badgeCls}`; badge.textContent = subjDef.label; }
  const scopeEl = document.getElementById("subject-modal-scope");
  if (scopeEl) scopeEl.textContent = store.state.subjectScope === "month" ? getActiveMonth().title : "All 6 Months";
  const statsEl = document.getElementById("subject-modal-stats");
  if (statsEl) statsEl.textContent = `${doneCount} of ${allMatched.length} tasks done (${pct}%)`;
  const barEl = document.getElementById("subject-modal-bar");
  if (barEl) { barEl.className = `progress-smooth h-full rounded-full ${subjDef.barCls}`; barEl.style.width = `${pct}%`; }

  document.querySelectorAll(".subj-modal-filter-btn").forEach((btn) => {
    const active = btn.getAttribute("data-subj-modal-filter") === store.subjectModalFilter;
    btn.className = active
      ? "subj-modal-filter-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer bg-lavender text-white"
      : "subj-modal-filter-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer text-ink-muted hover:text-ink";
  });

  const filtered = allMatched.filter((m) => store.subjectModalFilter === "open" ? !m.task.done : store.subjectModalFilter === "done" ? m.task.done : true);
  const listEl = document.getElementById("subject-modal-list");
  if (!listEl) return;
  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="p-6 text-center text-xs text-ink-muted bg-paper-cream rounded-xl border border-paper">No tasks in this filter.</div>`;
    return;
  }

  const byWeek = [];
  const weekMap = {};
  filtered.forEach((item) => {
    if (!weekMap[item.week.id]) { weekMap[item.week.id] = { month: item.month, week: item.week, items: [] }; byWeek.push(weekMap[item.week.id]); }
    weekMap[item.week.id].items.push(item.task);
  });

  listEl.innerHTML = byWeek.map((grp) => `
    <div class="p-3 rounded-xl bg-paper-cream/55 border border-paper space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-extrabold text-ink">${escapeHtml(grp.month.short)} • ${escapeHtml(formatWeekLabel(grp.week))}</span>
        <button type="button" data-jump-week-modal="${escapeHtml(grp.week.id)}" class="text-[11px] font-bold text-lavender-dark hover:underline cursor-pointer">Open Week →</button>
      </div>
      <div class="space-y-1.5">
        ${grp.items.map((t) => `
          <label class="flex items-start gap-2 p-2 rounded-lg border text-xs cursor-pointer ${t.done ? "bg-done-bg/80 border-done-border text-done-text" : "bg-white border-paper text-ink"}">
            <input type="checkbox" data-toggle-subj-task="${escapeHtml(grp.week.id)}::${escapeHtml(t.id)}" ${t.done ? "checked" : ""} class="mt-0.5 w-3.5 h-3.5 rounded accent-[#2D7A50] cursor-pointer shrink-0" />
            <span class="px-1.5 py-0.5 rounded bg-paper-cream text-[10px] font-extrabold uppercase shrink-0">${escapeHtml(t.day)}</span>
            <span class="font-semibold leading-snug ${t.done ? "line-through opacity-75" : ""}">${escapeHtml(t.text)}</span>
          </label>`).join("")}
      </div>
    </div>`).join("");
}

export function renderAll() {
  renderHeaderAndLayout();
  renderSidebar();
  renderOverview();
  renderCalendar();
  renderNotes();
  if (store.activeSubjectModalId) renderSubjectTasksModal();
  updateUndoButton();
}

