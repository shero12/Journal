// Modal Controllers, Bulk/Sync Actions, Event Bus, Drag-and-Drop & Boot

import {
  DAYS, DAY_ORDER, MONTH_BLUEPRINTS, LOCAL_ROOM_KEY,
  getCoreCircuitForWeekNumber, getHairRemovalTasksForWeek, getDefaultGoalsForWeek,
  createProjectObject, createDefaultState, normalizeState
} from "./config.js";
import {
  store, escapeHtml, showToast, loadLocalState, saveState, writeStateToCloudNow,
  subscribeToSyncRoom, initCloudSync, pushUndoSnapshot, undoLastAction,
  getAllWeeksFlat, findWeekById, getActiveMonth, getActiveWeek,
  getSubjectDefById, collectTasksForSubject, showModal, hideModal
} from "./store.js";
import {
  renderAll, renderOverview, renderCalendar, renderNotes,
  renderTaskDayPills, renderSubjectTasksModal
} from "./render.js";

store.onRender = renderAll;

const bindClick = (id, fn) => document.getElementById(id)?.addEventListener("click", fn);

function populateTaskProjectSelect(selectedProjectId) {
  const sel = document.getElementById("task-project-select");
  if (!sel) return;
  let html = `<option value="">None (Regular calendar task)</option>`;
  (store.state.projects || []).forEach((p) => {
    html += `<option value="${escapeHtml(p.id)}">📌 ${escapeHtml(p.title)}</option>`;
  });
  html += `<option value="__new__">+ Create a new Project card for this task...</option>`;
  sel.innerHTML = html;
  sel.value = selectedProjectId || "";
  document.getElementById("task-new-project-fields")?.classList.add("hidden");
  const tInp = document.getElementById("task-new-proj-title");
  const rInp = document.getElementById("task-new-proj-reward");
  if (tInp) tInp.value = "";
  if (rInp) rInp.value = "";
}
function updateTaskStreakPreview() {
  const startSel = document.getElementById("task-streak-start-day");
  const daysInp = document.getElementById("task-streak-days");
  const prev = document.getElementById("task-streak-preview");
  if (!startSel || !daysInp || !prev) return;
  const startDay = startSel.value || "sun";
  const totalDays = Math.min(180, Math.max(1, parseInt(daysInp.value, 10) || 14));
  const endDayShort = DAYS[((DAY_ORDER[startDay] || 0) + totalDays - 1) % 7].short;
  prev.textContent = `Runs ${totalDays} consecutive day${totalDays === 1 ? "" : "s"} (${startDay.toUpperCase()} → ${endDayShort}) continuously across weeks with zero gaps.`;
}

function setTaskScheduleMode(mode) {
  store.taskScheduleMode = mode === "streak" ? "streak" : "weekly";
  const isStreak = store.taskScheduleMode === "streak";

  document.querySelectorAll(".task-mode-btn").forEach((btn) => {
    const active = btn.getAttribute("data-task-mode") === store.taskScheduleMode;
    btn.className = active
      ? `task-mode-btn py-1.5 px-2 rounded-lg text-xs font-bold transition cursor-pointer ${isStreak ? "bg-done-accent" : "bg-lavender"} text-white shadow-2xs`
      : "task-mode-btn py-1.5 px-2 rounded-lg text-xs font-bold transition cursor-pointer text-ink-muted hover:text-ink";
  });

  document.getElementById("task-multi-day-wrap")?.classList.toggle("hidden", isStreak);
  document.getElementById("task-repeat-wrap")?.classList.toggle("hidden", isStreak);
  document.getElementById("task-streak-wrap")?.classList.toggle("hidden", !isStreak);
  if (isStreak) updateTaskStreakPreview();
}

function openTaskModal(editTaskId, explicitWeekId, prefillDay, prefillPhase) {
  const wk = (findWeekById(explicitWeekId || store.state.activeWeekId) || { week: getActiveWeek() }).week;
  const repeatCustom = document.getElementById("task-repeat-custom");
  const todayDayId = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()] || "sun";

  if (editTaskId) {
    const task = wk.tasks.find((t) => t.id === editTaskId);
    if (!task) return;
    document.getElementById("task-modal-title").textContent = "Edit Task";
    document.getElementById("task-edit-id").value = task.id;
    document.getElementById("task-edit-week-id").value = wk.id;
    document.getElementById("task-day").value = task.day;
    document.getElementById("task-phase").value = task.phase;
    document.getElementById("task-accent").value = task.accent || "lavender";
    document.getElementById("task-text").value = task.text;
    populateTaskProjectSelect(task.projectId || "");
    document.getElementById("task-single-day-wrap").classList.remove("hidden");
    document.getElementById("task-mode-wrap")?.classList.add("hidden");
    document.getElementById("task-multi-day-wrap").classList.add("hidden");
    document.getElementById("task-streak-wrap")?.classList.add("hidden");
    document.getElementById("task-repeat-wrap").classList.add("hidden");
    repeatCustom?.classList.add("hidden");
    document.getElementById("task-edit-future-wrap")?.classList.remove("hidden");
    const chk = document.getElementById("task-edit-future");
    if (chk) chk.checked = false;
    document.getElementById("btn-delete-task").classList.remove("hidden");
  } else {
    document.getElementById("task-modal-title").textContent = "Add Task";
    document.getElementById("task-edit-id").value = "";
    document.getElementById("task-edit-week-id").value = wk.id;
    const defaultDay = prefillDay || todayDayId;
    store.selectedTaskDays = [defaultDay];
    renderTaskDayPills();
    const sStart = document.getElementById("task-streak-start-day");
    const sDays = document.getElementById("task-streak-days");
    const sNum = document.getElementById("task-streak-number-days");
    if (sStart) sStart.value = defaultDay;
    if (sDays) sDays.value = "14";
    if (sNum) sNum.checked = true;
    document.getElementById("task-phase").value = prefillPhase || "p3";
    document.getElementById("task-accent").value = "lavender";
    document.getElementById("task-repeat").value = "1";
    if (repeatCustom) { repeatCustom.value = "2"; repeatCustom.classList.add("hidden"); }
    document.getElementById("task-text").value = "";
    populateTaskProjectSelect("");
    document.getElementById("task-single-day-wrap").classList.add("hidden");
    document.getElementById("task-mode-wrap")?.classList.remove("hidden");
    setTaskScheduleMode("weekly");
    document.getElementById("task-edit-future-wrap")?.classList.add("hidden");
    document.getElementById("btn-delete-task").classList.add("hidden");
  }
  showModal("task-modal");
  document.getElementById("task-text").focus();
}





function openDeleteTaskChoiceOrDelete(weekId, taskId) {
  const found = findWeekById(weekId);
  const task = found?.week.tasks.find((t) => t.id === taskId);
  if (!task) return;

  const normText = task.text.trim().toLowerCase();
  const flat = getAllWeeksFlat();
  const curIdx = flat.findIndex((item) => item.week.id === weekId);
  const curDayOrd = DAY_ORDER[task.day] || 0;
  let futureCount = 0; let allCount = 0;

  flat.forEach((item, idx) => {
    item.week.tasks.forEach((t) => {
      if (t.text.trim().toLowerCase() !== normText) return;
      allCount += 1;
      if (idx > curIdx || (idx === curIdx && (DAY_ORDER[t.day] || 0) >= curDayOrd)) futureCount += 1;
    });
  });

  if (allCount <= 1) {
    pushUndoSnapshot();
    found.week.tasks = found.week.tasks.filter((t) => t.id !== taskId);
    saveState(true);
    hideModal("task-modal");
    renderAll();
    showToast("Task deleted");
    return;
  }

  store.pendingDeleteTaskCtx = { weekId, taskId, normText, curIdx, curDayOrd };
  document.getElementById("delete-task-modal-name").textContent = task.text;
  document.getElementById("delete-all-next-count").textContent = `${futureCount} tasks`;
  document.getElementById("delete-all-recurring-count").textContent = `${allCount} tasks`;
  hideModal("task-modal");
  showModal("delete-task-modal");
}

function executeRecurringDelete(mode) {
  const ctx = store.pendingDeleteTaskCtx;
  if (!ctx) return;
  store.pendingDeleteTaskCtx = null;
  pushUndoSnapshot();

  let removed = 0;
  if (mode === "one") {
    const found = findWeekById(ctx.weekId);
    if (found) {
      const before = found.week.tasks.length;
      found.week.tasks = found.week.tasks.filter((t) => t.id !== ctx.taskId);
      removed = before - found.week.tasks.length;
    }
  } else {
    getAllWeeksFlat().forEach((item, idx) => {
      const before = item.week.tasks.length;
      item.week.tasks = item.week.tasks.filter((t) => {
        if (t.text.trim().toLowerCase() !== ctx.normText) return true;
        if (mode === "all") return false;
        return !(idx > ctx.curIdx || (idx === ctx.curIdx && (DAY_ORDER[t.day] || 0) >= ctx.curDayOrd));
      });
      removed += before - item.week.tasks.length;
    });
  }
  hideModal("delete-task-modal");
  saveState(true);
  renderAll();
  showToast(`Deleted ${removed} task${removed === 1 ? "" : "s"}`);
}

function openGoalModal(weekId, editGoalId) {
  const found = findWeekById(weekId);
  if (!found) return;
  document.getElementById("goal-week-id").value = weekId;
  if (editGoalId) {
    const goal = found.week.goals.find((g) => g.id === editGoalId);
    if (!goal) return;
    document.getElementById("goal-modal-title").textContent = "Edit Weekly Goal";
    document.getElementById("goal-edit-id").value = goal.id;
    document.getElementById("goal-tag").value = goal.tag || "HABIT";
    document.getElementById("goal-text").value = goal.text;
    document.getElementById("goal-repeat-wrap").classList.add("hidden");
    document.getElementById("btn-delete-goal").classList.remove("hidden");
  } else {
    document.getElementById("goal-modal-title").textContent = "Add Weekly Goal";
    document.getElementById("goal-edit-id").value = "";
    document.getElementById("goal-tag").value = "FITNESS";
    document.getElementById("goal-repeat").value = "1";
    document.getElementById("goal-text").value = "";
    document.getElementById("goal-repeat-wrap").classList.remove("hidden");
    document.getElementById("btn-delete-goal").classList.add("hidden");
  }
  showModal("goal-modal");
  document.getElementById("goal-text").focus();
}

function openProjectModal(editProjId) {
  const todayDayId = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()] || "sun";
  if (editProjId) {
    const proj = store.state.projects.find((p) => p.id === editProjId);
    if (!proj) return;
    document.getElementById("project-modal-title").textContent = "Edit Project Card";
    document.getElementById("project-edit-id").value = proj.id;
    document.getElementById("project-title").value = proj.title;
    document.getElementById("project-days").value = proj.targetDays;
    document.getElementById("project-start-day").value = proj.startDay || todayDayId;
    document.getElementById("project-reward").value = proj.reward;
    document.getElementById("project-auto-task-wrap").classList.add("hidden");
    document.getElementById("btn-delete-project-modal").classList.remove("hidden");
  } else {
    document.getElementById("project-modal-title").textContent = "New Project Card";
    document.getElementById("project-edit-id").value = "";
    document.getElementById("project-title").value = "";
    document.getElementById("project-days").value = "14";
    document.getElementById("project-start-day").value = todayDayId;
    document.getElementById("project-reward").value = "";
    document.getElementById("project-add-daily-task").checked = true;
    document.getElementById("project-daily-task-options").classList.remove("hidden");
    document.getElementById("project-task-label").value = "";
    document.getElementById("project-auto-task-wrap").classList.remove("hidden");
    document.getElementById("btn-delete-project-modal").classList.add("hidden");
  }
  showModal("project-modal");
  document.getElementById("project-title").focus();
}

function addDailyProjectTasksToCalendar(proj, customLabel, phase, accent, startDayId) {
  const flat = getAllWeeksFlat();
  let wkIdx = Math.max(0, flat.findIndex((item) => item.week.id === store.state.activeWeekId));
  let dIdx = DAY_ORDER[startDayId] ?? DAY_ORDER[proj.startDay] ?? 0;
  const baseLabel = (customLabel && customLabel.trim()) ? customLabel.trim() : proj.title;

  for (let dayNum = 1; dayNum <= proj.targetDays && wkIdx < flat.length; dayNum += 1) {
    flat[wkIdx].week.tasks.push({
      id: `${flat[wkIdx].week.id}-pt-${proj.id.slice(-4)}-${dayNum}-${Math.floor(Math.random() * 999)}`,
      day: DAYS[dIdx].id, phase: phase || "p5", accent: accent || "dusty",
      text: `${baseLabel} (Day ${dayNum}/${proj.targetDays})`, done: false, projectId: proj.id
    });
    dIdx += 1;
    if (dIdx >= 7) { dIdx = 0; wkIdx += 1; }
  }
}

function openSubjectTasksModal(subjId) {
  store.activeSubjectModalId = subjId;
  store.subjectModalFilter = "all";
  renderSubjectTasksModal();
  showModal("subject-tasks-modal");
}

function closeSubjectTasksModal() {
  store.activeSubjectModalId = null;
  hideModal("subject-tasks-modal");
}

function openDeleteSubjectModal(subjId) {
  const subjDef = getSubjectDefById(subjId);
  if (!subjDef) return;
  store.pendingDeleteSubjectId = subjId;
  const matched = collectTasksForSubject(subjDef, "all");
  document.getElementById("delete-subject-modal-name").textContent = `${subjDef.label} (${matched.length} tasks across all weeks)`;
  showModal("delete-subject-modal");
}

function confirmDeleteSubject() {
  const subjId = store.pendingDeleteSubjectId;
  const subjDef = subjId ? getSubjectDefById(subjId) : null;
  store.pendingDeleteSubjectId = null;
  if (!subjDef) return;

  pushUndoSnapshot();
  let removed = 0;
  store.state.months.forEach((m) => m.weeks.forEach((w) => {
    const before = w.tasks.length;
    w.tasks = w.tasks.filter((t) => !subjDef.match(t.text, t));
    removed += before - w.tasks.length;
  }));

  if (subjDef.isProject) store.state.projects = store.state.projects.filter((p) => p.id !== subjId);
  else if (!store.state.hiddenSubjects.includes(subjId)) store.state.hiddenSubjects.push(subjId);

  hideModal("delete-subject-modal");
  closeSubjectTasksModal();
  saveState(true);
  renderAll();
  showToast(`Deleted ${subjDef.label} (${removed} tasks removed)`);
}

// Bulk Sync & Auto-Week/Month Generators
function sync12WeekExercises() {
  pushUndoSnapshot();
  const flat = getAllWeeksFlat();
  flat.forEach((item, idx) => {
    const wk = item.week;
    wk.tasks = wk.tasks.filter((t) => !((t.day === "mon" || t.day === "wed") && t.phase === "p1" && /(bodyweight squats|push-?ups|forearm plank|dead bug|bird-?dog|glute bridge|mountain climber)/i.test(t.text)));
    const moves = getCoreCircuitForWeekNumber(idx + 1);
    ["mon", "wed"].forEach((d) => moves.forEach((mv, mIdx) => wk.tasks.push({ id: `${wk.id}-ex-${d}-${mIdx}-${Date.now().toString(36).slice(-3)}`, day: d, phase: "p1", accent: "dusty", text: mv, done: false })));
  });
  saveState(true);
  renderAll();
  showToast(`Synced 12-week core exercises across ${flat.length} weeks!`);
}

function syncHairRemovalSchedule() {
  pushUndoSnapshot();
  let totalAdded = 0;
  getAllWeeksFlat().forEach((item, idx) => {
    const wk = item.week;
    wk.tasks = wk.tasks.filter((t) => !/(hair removal|hands & armpits|ipl|laser)/i.test(t.text));
    getHairRemovalTasksForWeek(idx + 1).forEach((hr, hIdx) => {
      wk.tasks.push({ id: `${wk.id}-hr-${hIdx + 1}-${Date.now().toString(36).slice(-3)}`, day: hr.day, phase: "p5", accent: "dusty", text: hr.text, done: false });
      totalAdded += 1;
    });
  });
  store.state.hiddenSubjects = store.state.hiddenSubjects.filter((id) => id !== "hair");
  saveState(true);
  renderAll();
  showToast(`Synced Hair Removal (${totalAdded} sessions)`);
}

function syncCoreWeeklyGoals() {
  pushUndoSnapshot();
  const bpByWeekId = {};
  MONTH_BLUEPRINTS.forEach((mb) => mb.weeks.forEach((wb) => { bpByWeekId[wb.id] = wb; }));
  let added = 0;
  store.state.months.forEach((m) => m.weeks.forEach((w) => {
    const wBp = bpByWeekId[w.id];
    if (!wBp) return;
    const existingTags = w.goals.map((g) => String(g.tag || "").toUpperCase());
    const missing = getDefaultGoalsForWeek(wBp, store.state.hiddenSubjects).filter((dg) => !existingTags.includes(dg.tag));
    if (missing.length > 0) { w.goals = missing.concat(w.goals); added += missing.length; }
  }));
  saveState(true);
  renderOverview();
  showToast(added > 0 ? `Filled ${added} core weekly goals` : "All core weekly goals are already filled!");
}

function buildWeekDateLabel(weekNumber) {
  const start = new Date(2026, 11, 6);
  const wkStart = new Date(start.getFullYear(), start.getMonth(), start.getDate() + (weekNumber - 1) * 7);
  const wkEnd = new Date(wkStart.getFullYear(), wkStart.getMonth(), wkStart.getDate() + 6);
  const mShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const startStr = `${mShort[wkStart.getMonth()]} ${wkStart.getDate()}`;
  const endStr = wkStart.getMonth() === wkEnd.getMonth() ? String(wkEnd.getDate()) : `${mShort[wkEnd.getMonth()]} ${wkEnd.getDate()}`;
  return `W${weekNumber} • ${startStr}–${endStr}`;
}

function cloneRoutineIntoNewWeek(templateWeek, newWeekNum) {
  const newId = `w${newWeekNum}-${Date.now().toString(36).slice(-4)}`;
  return {
    id: newId,
    label: buildWeekDateLabel(newWeekNum),
    goals: (templateWeek?.goals || []).map((g, idx) => ({ id: `${newId}-g${idx + 1}`, tag: g.tag, text: g.text, done: false })),
    tasks: (templateWeek?.tasks || []).map((t, idx) => ({
      id: `${newId}-t${idx + 1}`, day: t.day, phase: t.phase, accent: t.accent || "lavender", text: t.text, done: false,
      ...(t.projectId ? { projectId: t.projectId } : {})
    })),
    notes: { wins: "", fitness: "", blockers: "" },
    actionCards: []
  };
}

function addAutoWeekToActiveMonth() {
  pushUndoSnapshot();
  const newWeek = cloneRoutineIntoNewWeek(getActiveWeek(), getAllWeeksFlat().length + 1);
  getActiveMonth().weeks.push(newWeek);
  store.state.activeWeekId = newWeek.id;
  saveState(true);
  renderAll();
  showToast(`Created ${newWeek.label} with your full routine!`);
}

function addAutoNextMonth() {
  pushUndoSnapshot();
  const templateWk = getActiveWeek();
  const monthCount = store.state.months.length;
  const nextDate = new Date(2026, 11 + monthCount, 1);
  const fullMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mName = fullMonths[nextDate.getMonth()];
  const mShort = shortMonths[nextDate.getMonth()];
  const yr = nextDate.getFullYear();
  const newMonthId = `${mShort.toLowerCase()}-${yr}-${monthCount + 1}`;

  let nextWeekNum = getAllWeeksFlat().length;
  const newWeeks = Array.from({ length: 4 }, () => cloneRoutineIntoNewWeek(templateWk, ++nextWeekNum));
  store.state.months.push({ id: newMonthId, short: `${mShort} '${String(yr).slice(-2)}`, title: `${mName} ${yr}`, theme: "Continued Mastery", weeks: newWeeks });
  store.state.activeMonthId = newMonthId;
  store.state.activeWeekId = newWeeks[0].id;
  saveState(true);
  renderAll();
  showToast(`Created ${mName} ${yr} (4 weeks auto-filled!)`);
}

function processImportPack() {
  const raw = (document.getElementById("import-pack-textarea").value || "").trim();
  if (!raw) { showToast("Paste at least one line to import"); return; }
  const repeatVal = parseInt(document.getElementById("import-pack-repeat").value, 10) || 1;
  const flat = getAllWeeksFlat();
  const startIdx = Math.max(0, flat.findIndex((item) => item.week.id === store.state.activeWeekId));
  const endIdx = Math.min(flat.length, startIdx + repeatVal);

  pushUndoSnapshot();
  let addedProjects = 0; let addedGoals = 0; let addedTasks = 0; let lastProjId = null;

  raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, lineIdx) => {
    const parts = line.split("|").map((p) => p.trim());
    if (parts.length < 3) return;
    const head = parts[0].toLowerCase();

    if (head === "project") {
      const pTitle = parts[1];
      if (!pTitle) return;
      let existing = store.state.projects.find((p) => p.title.toLowerCase() === pTitle.toLowerCase());
      if (!existing) {
        existing = createProjectObject(pTitle, parseInt(parts[2], 10) || 14, parts[3] || "Reward");
        store.state.projects.push(existing);
        addedProjects += 1;
      }
      lastProjId = existing.id;
      return;
    }

    if (head === "goal") {
      const text = parts.slice(2).join(" | ");
      if (!text) return;
      for (let wi = startIdx; wi < endIdx; wi += 1) {
        flat[wi].week.goals.push({ id: `${flat[wi].week.id}-ig-${lineIdx}-${Date.now().toString(36).slice(-3)}`, tag: (parts[1] || "HABIT").toUpperCase(), text, done: false });
        addedGoals += 1;
      }
      return;
    }

    const targetDays = head === "all" ? ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]
      : head === "workdays" ? ["mon", "tue", "wed", "thu"]
      : head === "weekend" ? ["fri", "sat", "sun"]
      : head.split(/[\s,]+/).filter((d) => DAY_ORDER[d] !== undefined);
    const phase = ["p1", "p2", "p3", "p4", "p5"].includes(parts[1].toLowerCase()) ? parts[1].toLowerCase() : "p3";
    const accent = ["dusty", "lavender", "overcast"].includes((parts[2] || "").toLowerCase()) ? parts[2].toLowerCase() : "lavender";
    const text = parts.slice(3).join(" | ");
    if (!text || targetDays.length === 0) return;

    for (let wi = startIdx; wi < endIdx; wi += 1) {
      targetDays.forEach((d) => {
        flat[wi].week.tasks.push({
          id: `${flat[wi].week.id}-it-${d}-${lineIdx}-${Math.floor(Math.random() * 9999)}`,
          day: d, phase, accent, text, done: false,
          ...(lastProjId ? { projectId: lastProjId } : {})
        });
        addedTasks += 1;
      });
    }
  });

  saveState(true);
  hideModal("import-pack-modal");
  document.getElementById("import-pack-textarea").value = "";
  renderAll();
  showToast(`Imported ${addedProjects} project(s), ${addedGoals} goal(s), ${addedTasks} task(s)`);
}

// Wire Static Buttons & Forms
bindClick("btn-undo", undoLastAction);
bindClick("btn-header-add-task", () => openTaskModal(null, store.state.activeWeekId));
bindClick("btn-cal-add-task", () => openTaskModal(null, store.state.activeWeekId));
bindClick("btn-sidebar-add-week", addAutoWeekToActiveMonth);
bindClick("btn-cal-add-week", addAutoWeekToActiveMonth);
bindClick("btn-overview-add-week", addAutoWeekToActiveMonth);
bindClick("btn-sidebar-add-month", addAutoNextMonth);
bindClick("btn-cal-add-month", addAutoNextMonth);
bindClick("btn-overview-add-month", addAutoNextMonth);
bindClick("btn-sidebar-bulk-add", () => { showModal("import-pack-modal"); document.getElementById("import-pack-textarea").focus(); });
bindClick("btn-cal-bulk-add", () => { showModal("import-pack-modal"); document.getElementById("import-pack-textarea").focus(); });
bindClick("btn-footer-import-pack", () => { showModal("import-pack-modal"); document.getElementById("import-pack-textarea").focus(); });
bindClick("btn-sidebar-sync-exercises", sync12WeekExercises);
bindClick("btn-cal-sync-exercises", sync12WeekExercises);
bindClick("btn-modal-sync-exercises", () => { hideModal("import-pack-modal"); sync12WeekExercises(); });
bindClick("btn-sidebar-sync-hair", syncHairRemovalSchedule);
bindClick("btn-cal-sync-hair", syncHairRemovalSchedule);
bindClick("btn-sync-weekly-goals", syncCoreWeeklyGoals);
bindClick("btn-open-new-project", () => openProjectModal(null));
bindClick("btn-restore-subjects", () => { pushUndoSnapshot(); store.state.hiddenSubjects = []; saveState(true); renderOverview(); showToast("Restored hidden subjects"); });

bindClick("btn-close-task-modal", () => hideModal("task-modal"));
bindClick("btn-cancel-task-modal", () => hideModal("task-modal"));
bindClick("btn-close-delete-task-modal", () => hideModal("delete-task-modal"));
bindClick("btn-cancel-delete-task-modal", () => hideModal("delete-task-modal"));
bindClick("btn-delete-one-task", () => executeRecurringDelete("one"));
bindClick("btn-delete-all-next-tasks", () => executeRecurringDelete("future"));
bindClick("btn-delete-all-recurring-tasks", () => executeRecurringDelete("all"));
bindClick("btn-close-goal-modal", () => hideModal("goal-modal"));
bindClick("btn-cancel-goal-modal", () => hideModal("goal-modal"));
bindClick("btn-close-import-pack", () => hideModal("import-pack-modal"));
bindClick("btn-cancel-import-pack", () => hideModal("import-pack-modal"));
bindClick("btn-confirm-import-pack", processImportPack);
bindClick("btn-insert-pack-example", () => {
  document.getElementById("import-pack-textarea").value =
    "project | 14-Day No Junk Food & Sugar | 14 | My Favorite Restaurant\n" +
    "goal | FOOD | 14-Day No Junk Food & Sugar Challenge → Favorite Restaurant\n" +
    "all | p5 | dusty | Clean Day Check: No Junk Food & No Sugar";
});

bindClick("btn-open-reset", () => showModal("reset-modal"));
bindClick("btn-cancel-reset", () => hideModal("reset-modal"));
bindClick("btn-confirm-reset", () => { pushUndoSnapshot(); store.state = createDefaultState(); saveState(true); hideModal("reset-modal"); renderAll(); showToast("Atlas reset"); });

bindClick("btn-open-cloud-sync", () => { document.getElementById("input-sync-room").value = store.syncRoomId; showModal("cloud-sync-modal"); });
bindClick("btn-close-cloud-sync", () => hideModal("cloud-sync-modal"));
bindClick("btn-done-cloud-sync", () => hideModal("cloud-sync-modal"));
bindClick("btn-save-sync-room", () => {
  const nextRoom = (document.getElementById("input-sync-room").value || "").trim().replace(/[^a-zA-Z0-9_-]/g, "");
  if (!nextRoom) { showToast("Enter a valid room code"); return; }
  store.syncRoomId = nextRoom;
  try { localStorage.setItem(LOCAL_ROOM_KEY, nextRoom); } catch {}
  subscribeToSyncRoom();
  showToast(`Switched Sync Room to ${nextRoom}`);
});
bindClick("btn-force-cloud-push", () => {
  if (store.cloudConnected) { writeStateToCloudNow(); showToast("Synced to cloud!"); } else initCloudSync();
});

bindClick("btn-close-subject-modal", closeSubjectTasksModal);
bindClick("btn-done-subject-modal", closeSubjectTasksModal);
bindClick("btn-delete-whole-subject", () => { if (store.activeSubjectModalId) openDeleteSubjectModal(store.activeSubjectModalId); });
bindClick("btn-close-delete-subject-modal", () => hideModal("delete-subject-modal"));
bindClick("btn-cancel-delete-subject-modal", () => hideModal("delete-subject-modal"));
bindClick("btn-confirm-delete-subject", confirmDeleteSubject);

bindClick("btn-close-project-modal", () => hideModal("project-modal"));
bindClick("btn-cancel-project-modal", () => hideModal("project-modal"));
bindClick("btn-delete-project-modal", () => {
  const pid = document.getElementById("project-edit-id").value;
  if (pid) { hideModal("project-modal"); openDeleteSubjectModal(pid); }
});

bindClick("btn-export-json", () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(store.state, null, 2)], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "6-month-goal-atlas-backup.json" });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  showToast("Exported JSON backup");
});

document.getElementById("input-import-json")?.addEventListener("change", (ev) => {
  const file = ev.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (loadEv) => {
    try { pushUndoSnapshot(); store.state = normalizeState(JSON.parse(loadEv.target.result)); saveState(true); renderAll(); showToast("Imported JSON backup!"); }
    catch { showToast("Invalid JSON file"); }
  };
  reader.readAsText(file);
  ev.target.value = "";
});

document.getElementById("cal-month-select")?.addEventListener("change", (ev) => {
  store.state.activeMonthId = ev.target.value;
  const m = getActiveMonth();
  if (m?.weeks.length) store.state.activeWeekId = m.weeks[0].id;
  saveState(false); renderAll();
});

document.getElementById("cal-week-select")?.addEventListener("change", (ev) => {
  store.state.activeWeekId = ev.target.value; saveState(false); renderAll();
});

document.getElementById("project-add-daily-task")?.addEventListener("change", (ev) => {
  document.getElementById("project-daily-task-options")?.classList.toggle("hidden", !ev.target.checked);
});

document.getElementById("task-repeat")?.addEventListener("change", (ev) => {
  const customInp = document.getElementById("task-repeat-custom");
  if (!customInp) return;
  const isCustom = ev.target.value === "custom";
  customInp.classList.toggle("hidden", !isCustom);
  if (isCustom) customInp.focus();
});
document.getElementById("task-streak-start-day")?.addEventListener("change", updateTaskStreakPreview);
document.getElementById("task-streak-days")?.addEventListener("input", updateTaskStreakPreview);

document.getElementById("task-project-select")?.addEventListener("change", (ev) => {
  const newFields = document.getElementById("task-new-project-fields");
  if (!newFields) return;
  const isNew = ev.target.value === "__new__";
  newFields.classList.toggle("hidden", !isNew);
  if (isNew) document.getElementById("task-new-proj-title")?.focus();
});

document.getElementById("task-form")?.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const editId = document.getElementById("task-edit-id").value;
  const wkId = document.getElementById("task-edit-week-id").value || store.state.activeWeekId;
  const phaseVal = document.getElementById("task-phase").value;
  const accentVal = document.getElementById("task-accent").value;
  const textVal = document.getElementById("task-text").value.trim();
  const projSelectVal = document.getElementById("task-project-select")?.value || "";
  if (!textVal) return;

  pushUndoSnapshot();
  let resolvedProjectId = "";
  let createdNewProjName = "";

  if (editId) {
    if (projSelectVal === "__new__") {
      const p = createProjectObject(
        document.getElementById("task-new-proj-title").value.trim() || textVal, 7,
        document.getElementById("task-new-proj-reward").value.trim() || "Treat Yourself", null, document.getElementById("task-day").value
      );
      store.state.projects.push(p);
      resolvedProjectId = p.id; createdNewProjName = p.title;
    } else if (projSelectVal) resolvedProjectId = projSelectVal;

    const found = findWeekById(wkId);
    const task = found?.week.tasks.find((t) => t.id === editId);
    if (task) {
      const oldNorm = task.text.trim().toLowerCase();
      const oldDayOrd = DAY_ORDER[task.day] || 0;
      task.day = document.getElementById("task-day").value;
      task.phase = phaseVal; task.accent = accentVal; task.text = textVal;
      if (resolvedProjectId) task.projectId = resolvedProjectId; else delete task.projectId;

      if (document.getElementById("task-edit-future")?.checked) {
        const flat = getAllWeeksFlat();
        const curIdx = flat.findIndex((item) => item.week.id === wkId);
        let synced = 0;
        flat.forEach((item, idx) => {
          if (idx < curIdx) return;
          item.week.tasks.forEach((t) => {
            if (t.id === task.id || t.text.trim().toLowerCase() !== oldNorm) return;
            if (idx === curIdx && (DAY_ORDER[t.day] || 0) < oldDayOrd) return;
            t.phase = phaseVal; t.accent = accentVal; t.text = textVal;
            if (resolvedProjectId) t.projectId = resolvedProjectId; else delete t.projectId;
            synced += 1;
          });
        });
        showToast(`Task updated (+ ${synced} future)`);
      } else showToast(createdNewProjName ? `Task updated & created project: ${createdNewProjName}` : "Task updated");
    }
  }  
    else if (store.taskScheduleMode === "streak") {
    const startDayId = document.getElementById("task-streak-start-day").value || "sun";
    const totalDays = Math.min(180, Math.max(1, parseInt(document.getElementById("task-streak-days").value, 10) || 14));
    const numberDays = document.getElementById("task-streak-number-days")?.checked ?? true;

    if (projSelectVal === "__new__") {
      const p = createProjectObject(
        document.getElementById("task-new-proj-title").value.trim() || textVal,
        totalDays,
        document.getElementById("task-new-proj-reward").value.trim() || "Treat Yourself",
        null,
        startDayId
      );
      store.state.projects.push(p);
      resolvedProjectId = p.id;
      createdNewProjName = p.title;
    } else if (projSelectVal) {
      resolvedProjectId = projSelectVal;
    }

    const flat = getAllWeeksFlat();
    let wkIdx = Math.max(0, flat.findIndex((item) => item.week.id === wkId));
    let dIdx = DAY_ORDER[startDayId] ?? 0;
    let added = 0;

    for (let dayNum = 1; dayNum <= totalDays && wkIdx < flat.length; dayNum += 1) {
      const wk = flat[wkIdx].week;
      const dayId = DAYS[dIdx].id;
      const label = (numberDays && totalDays > 1) ? `${textVal} (Day ${dayNum}/${totalDays})` : textVal;
      wk.tasks.push({
        id: `${wk.id}-st-${dayId}-${dayNum}-${Date.now().toString(36).slice(-3)}-${Math.floor(Math.random() * 999)}`,
        day: dayId,
        phase: phaseVal,
        accent: accentVal,
        text: label,
        done: false,
        ...(resolvedProjectId ? { projectId: resolvedProjectId } : {})
      });
      added += 1;
      dIdx += 1;
      if (dIdx >= 7) { dIdx = 0; wkIdx += 1; }
    }

    showToast(
      createdNewProjName
        ? `Scheduled ${added} consecutive days (${startDayId.toUpperCase()} start) & created project: ${createdNewProjName}`
        : `Scheduled ${added} consecutive days starting ${startDayId.toUpperCase()}!`
    ); }
     else {
    const repeatRaw = document.getElementById("task-repeat").value;
    const repeatWeeks = repeatRaw === "custom" ? Math.max(1, Math.min(52, parseInt(document.getElementById("task-repeat-custom").value, 10) || 1)) : (parseInt(repeatRaw, 10) || 1);
    const daysToUse = store.selectedTaskDays.length > 0 ? store.selectedTaskDays : ["sun"];
    const flat = getAllWeeksFlat();
    const startIdx = Math.max(0, flat.findIndex((item) => item.week.id === wkId));
    const endIdx = Math.min(flat.length, startIdx + repeatWeeks);

    if (projSelectVal === "__new__") {
      const p = createProjectObject(
        document.getElementById("task-new-proj-title").value.trim() || textVal,
        daysToUse.length * Math.max(1, endIdx - startIdx),
        document.getElementById("task-new-proj-reward").value.trim() || "Treat Yourself", null, daysToUse[0]
      );
      store.state.projects.push(p);
      resolvedProjectId = p.id; createdNewProjName = p.title;
    } else if (projSelectVal) resolvedProjectId = projSelectVal;

    let added = 0;
    for (let wi = startIdx; wi < endIdx; wi += 1) {
      daysToUse.forEach((d) => {
        flat[wi].week.tasks.push({
          id: `${flat[wi].week.id}-u-${d}-${Date.now().toString(36).slice(-4)}-${Math.floor(Math.random() * 999)}`,
          day: d, phase: phaseVal, accent: accentVal, text: textVal, done: false,
          ...(resolvedProjectId ? { projectId: resolvedProjectId } : {})
        });
        added += 1;
      });
    }
    showToast(createdNewProjName ? `Added ${added} task(s) & created project: ${createdNewProjName}` : `Added ${added} task(s)`);
  }
  saveState(true); hideModal("task-modal"); renderAll();
});

bindClick("btn-delete-task", () => {
  const editId = document.getElementById("task-edit-id").value;
  if (editId) openDeleteTaskChoiceOrDelete(document.getElementById("task-edit-week-id").value || store.state.activeWeekId, editId);
});

document.getElementById("goal-form")?.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const wkId = document.getElementById("goal-week-id").value || store.state.activeWeekId;
  const editId = document.getElementById("goal-edit-id").value;
  const tagVal = document.getElementById("goal-tag").value;
  const textVal = document.getElementById("goal-text").value.trim();
  if (!textVal) return;

  pushUndoSnapshot();
  if (editId) {
    const goal = findWeekById(wkId)?.week.goals.find((g) => g.id === editId);
    if (goal) { goal.tag = tagVal; goal.text = textVal; }
    showToast("Goal updated");
  } else {
    const repeatWeeks = parseInt(document.getElementById("goal-repeat").value, 10) || 1;
    const flat = getAllWeeksFlat();
    const startIdx = Math.max(0, flat.findIndex((item) => item.week.id === wkId));
    const endIdx = Math.min(flat.length, startIdx + repeatWeeks);
    for (let wi = startIdx; wi < endIdx; wi += 1) {
      flat[wi].week.goals.push({ id: `${flat[wi].week.id}-ug-${Date.now().toString(36).slice(-4)}-${wi}`, tag: tagVal, text: textVal, done: false });
    }
    showToast("Added weekly goal");
  }
  saveState(true); hideModal("goal-modal"); renderOverview();
});

bindClick("btn-delete-goal", () => {
  const found = findWeekById(document.getElementById("goal-week-id").value);
  const editId = document.getElementById("goal-edit-id").value;
  if (found && editId) {
    pushUndoSnapshot();
    found.week.goals = found.week.goals.filter((g) => g.id !== editId);
    saveState(true); hideModal("goal-modal"); renderOverview(); showToast("Goal deleted");
  }
});

document.getElementById("project-form")?.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const editId = document.getElementById("project-edit-id").value;
  const titleVal = document.getElementById("project-title").value.trim();
  const daysVal = parseInt(document.getElementById("project-days").value, 10) || 14;
  const startDayVal = document.getElementById("project-start-day").value || "sun";
  const rewardVal = document.getElementById("project-reward").value.trim();
  if (!titleVal || !rewardVal) return;

  pushUndoSnapshot();
  if (editId) {
    const proj = store.state.projects.find((p) => p.id === editId);
    if (proj) { proj.title = titleVal; proj.targetDays = Math.min(180, Math.max(1, daysVal)); proj.startDay = startDayVal; proj.reward = rewardVal; }
    showToast("Project updated");
  } else {
    const proj = createProjectObject(titleVal, daysVal, rewardVal, null, startDayVal);
    store.state.projects.push(proj);
    if (document.getElementById("project-add-daily-task").checked) {
      addDailyProjectTasksToCalendar(proj, document.getElementById("project-task-label").value, document.getElementById("project-task-phase").value, document.getElementById("project-task-accent").value, startDayVal);
    }
    showToast(`Created ${proj.targetDays}-day project starting ${startDayVal.toUpperCase()}!`);
  }
  saveState(true); hideModal("project-modal"); renderAll();
});

document.getElementById("note-card-form")?.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const title = document.getElementById("note-card-title").value.trim();
  const tag = document.getElementById("note-card-tag").value;
  const steps = document.getElementById("note-card-steps").value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((text) => ({ text, done: false }));
  if (!title || steps.length === 0) return;

  pushUndoSnapshot();
  const wk = getActiveWeek();
  if (!Array.isArray(wk.actionCards)) wk.actionCards = [];
  wk.actionCards.unshift({ id: `nc-${Date.now()}`, title, tag, resolved: false, createdAt: new Date().toLocaleDateString(), steps });
  ev.target.reset();
  store.state.noteCardFilter = "open";
  saveState(true); renderNotes(); showToast("Action card saved!");
});

["note-wins", "note-fitness", "note-blockers"].forEach((id) => {
  document.getElementById(id)?.addEventListener("input", (ev) => {
    const wk = getActiveWeek();
    if (id === "note-wins") wk.notes.wins = ev.target.value;
    if (id === "note-fitness") wk.notes.fitness = ev.target.value;
    if (id === "note-blockers") wk.notes.blockers = ev.target.value;
    saveState(true);
  });
});

// Delegated Clicks, Checkboxes, Drag-and-Drop & Keyboard Undo
document.body.addEventListener("click", (ev) => {
  const t = ev.target;
  const viewBtn = t.closest("[data-view]");
  if (viewBtn) { store.state.activeView = viewBtn.getAttribute("data-view"); saveState(false); renderAll(); return; }
  const monthBtn = t.closest("[data-select-month]");
  if (monthBtn) { store.state.activeMonthId = monthBtn.getAttribute("data-select-month"); const m = getActiveMonth(); if (m?.weeks.length) store.state.activeWeekId = m.weeks[0].id; saveState(false); renderAll(); return; }
  const weekBtn = t.closest("[data-select-week]");
  if (weekBtn) { store.state.activeWeekId = weekBtn.getAttribute("data-select-week"); saveState(false); renderAll(); return; }
  const jumpBtn = t.closest("[data-jump-week], [data-jump-week-modal]");
  if (jumpBtn) {
    const found = findWeekById(jumpBtn.getAttribute("data-jump-week") || jumpBtn.getAttribute("data-jump-week-modal"));
    if (found) { store.state.activeMonthId = found.month.id; store.state.activeWeekId = found.week.id; store.state.activeView = "calendar"; closeSubjectTasksModal(); saveState(false); renderAll(); }
    return;
  }
  const calFilter = t.closest("[data-cal-filter]");
  if (calFilter) { store.state.calendarFilter = calFilter.getAttribute("data-cal-filter"); saveState(false); renderCalendar(); return; }
  const subjScope = t.closest("[data-subj-scope]");
  if (subjScope) { store.state.subjectScope = subjScope.getAttribute("data-subj-scope"); saveState(false); renderOverview(); return; }
  const subjFilter = t.closest("[data-subj-modal-filter]");
  if (subjFilter) { store.subjectModalFilter = subjFilter.getAttribute("data-subj-modal-filter"); renderSubjectTasksModal(); return; }
  const mobileDay = t.closest("[data-mobile-day]");
  if (mobileDay) { store.state.mobileDayId = mobileDay.getAttribute("data-mobile-day"); saveState(false); renderCalendar(); return; }
  const editProj = t.closest("[data-edit-project]");
  if (editProj) { ev.stopPropagation(); openProjectModal(editProj.getAttribute("data-edit-project")); return; }
  const delSubj = t.closest("[data-delete-subject-card]");
  if (delSubj) { ev.stopPropagation(); openDeleteSubjectModal(delSubj.getAttribute("data-delete-subject-card")); return; }
  const openSubj = t.closest("[data-open-subject]");
  if (openSubj) { openSubjectTasksModal(openSubj.getAttribute("data-open-subject")); return; }
  const editTask = t.closest("[data-edit-task]");
  if (editTask) { openTaskModal(editTask.getAttribute("data-edit-task"), store.state.activeWeekId); return; }
  const quickDel = t.closest("[data-quick-delete-task]");
  if (quickDel) { ev.stopPropagation(); openDeleteTaskChoiceOrDelete(store.state.activeWeekId, quickDel.getAttribute("data-quick-delete-task")); return; }
  const quickAdd = t.closest("[data-quick-add-cell]");
  if (quickAdd) { const [d, p] = quickAdd.getAttribute("data-quick-add-cell").split("::"); openTaskModal(null, store.state.activeWeekId, d, p); return; }
  const addGoal = t.closest("[data-add-goal]");
  if (addGoal) { openGoalModal(addGoal.getAttribute("data-add-goal"), null); return; }
  const editGoal = t.closest("[data-edit-goal]");
  if (editGoal) { const [w, g] = editGoal.getAttribute("data-edit-goal").split("::"); openGoalModal(w, g); return; }
   const taskMode = t.closest("[data-task-mode]");
  if (taskMode) { setTaskScheduleMode(taskMode.getAttribute("data-task-mode")); return; }
  const streakPreset = t.closest("[data-streak-preset]");
  if (streakPreset) {
    const inp = document.getElementById("task-streak-days");
    if (inp) inp.value = streakPreset.getAttribute("data-streak-preset");
    updateTaskStreakPreview();
    return;
  }
  const toggleDay = t.closest("[data-toggle-task-day]");
  if (toggleDay) {
    const d = toggleDay.getAttribute("data-toggle-task-day");
    const idx = store.selectedTaskDays.indexOf(d);
    if (idx !== -1) { if (store.selectedTaskDays.length > 1) store.selectedTaskDays.splice(idx, 1); } else store.selectedTaskDays.push(d);
    renderTaskDayPills(); return;
  }
  const preset = t.closest("[data-day-preset]");
  if (preset) {
    const p = preset.getAttribute("data-day-preset");
    store.selectedTaskDays = p === "all" ? ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] : p === "workdays" ? ["mon", "tue", "wed", "thu"] : ["fri", "sat", "sun"];
    renderTaskDayPills(); return;
  }
  const noteFilter = t.closest("[data-note-filter]");
  if (noteFilter) { store.state.noteCardFilter = noteFilter.getAttribute("data-note-filter"); saveState(false); renderNotes(); return; }
  const resolveCard = t.closest("[data-resolve-note-card]");
  if (resolveCard) {
    const card = (getActiveWeek().actionCards || []).find((c) => c.id === resolveCard.getAttribute("data-resolve-note-card"));
    if (card) { pushUndoSnapshot(); card.resolved = !card.resolved; if (card.resolved) card.steps.forEach((s) => { s.done = true; }); saveState(true); renderNotes(); }
    return;
  }
  const delCard = t.closest("[data-delete-note-card]");
  if (delCard) {
    const wk = getActiveWeek(); pushUndoSnapshot();
    wk.actionCards = (wk.actionCards || []).filter((c) => c.id !== delCard.getAttribute("data-delete-note-card"));
    saveState(true); renderNotes(); showToast("Action card deleted");
  }
});

document.body.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.hasAttribute("data-toggle-task")) {
    const task = getActiveWeek().tasks.find((x) => x.id === t.getAttribute("data-toggle-task"));
    if (task) { pushUndoSnapshot(); task.done = t.checked; saveState(true); renderAll(); }
  } else if (t.hasAttribute("data-toggle-subj-task")) {
    const [wId, tId] = t.getAttribute("data-toggle-subj-task").split("::");
    const task = findWeekById(wId)?.week.tasks.find((x) => x.id === tId);
    if (task) { pushUndoSnapshot(); task.done = t.checked; saveState(true); renderAll(); }
  } else if (t.hasAttribute("data-toggle-goal")) {
    const [wId, gId] = t.getAttribute("data-toggle-goal").split("::");
    const goal = findWeekById(wId)?.week.goals.find((x) => x.id === gId);
    if (goal) { pushUndoSnapshot(); goal.done = t.checked; saveState(true); renderOverview(); }
  } else if (t.hasAttribute("data-toggle-note-step")) {
    const [cId, sIdx] = t.getAttribute("data-toggle-note-step").split("::");
    const card = (getActiveWeek().actionCards || []).find((c) => c.id === cId);
    if (card?.steps[Number(sIdx)]) { pushUndoSnapshot(); card.steps[Number(sIdx)].done = t.checked; saveState(true); renderNotes(); }
  }
});

document.body.addEventListener("dragstart", (ev) => {
  const card = ev.target.closest("[data-task-id]");
  if (!card) return;
  store.draggedTaskId = card.getAttribute("data-task-id");
  card.classList.add("dragging");
  ev.dataTransfer?.setData("text/plain", store.draggedTaskId);
});
document.body.addEventListener("dragend", (ev) => {
  ev.target.closest("[data-task-id]")?.classList.remove("dragging");
  store.draggedTaskId = null;
  document.querySelectorAll(".drop-active").forEach((el) => el.classList.remove("drop-active"));
});
document.body.addEventListener("dragover", (ev) => {
  const cell = ev.target.closest("[data-drop-day]");
  if (!cell || !store.draggedTaskId) return;
  ev.preventDefault(); cell.classList.add("drop-active");
});
document.body.addEventListener("dragleave", (ev) => ev.target.closest("[data-drop-day]")?.classList.remove("drop-active"));
document.body.addEventListener("drop", (ev) => {
  const cell = ev.target.closest("[data-drop-day]");
  if (!cell || !store.draggedTaskId) return;
  ev.preventDefault(); cell.classList.remove("drop-active");
  const task = getActiveWeek().tasks.find((x) => x.id === store.draggedTaskId);
  if (task) {
    pushUndoSnapshot();
    task.day = cell.getAttribute("data-drop-day");
    const phase = cell.getAttribute("data-drop-phase");
    if (phase) task.phase = phase;
    saveState(true); renderAll(); showToast(`Moved task to ${task.day.toUpperCase()}`);
  }
});

document.addEventListener("keydown", (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z" && !ev.shiftKey) {
    const tag = ev.target?.tagName?.toLowerCase();
    if (tag !== "input" && tag !== "textarea" && store.undoStack.length > 0) { ev.preventDefault(); undoLastAction(); }
  }
});
// Direct wiring for Daily Streak toggle, presets & live preview
document.querySelectorAll(".task-mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => setTaskScheduleMode(btn.getAttribute("data-task-mode")));
});
document.querySelectorAll("[data-streak-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const inp = document.getElementById("task-streak-days");
    if (inp) inp.value = btn.getAttribute("data-streak-preset");
    updateTaskStreakPreview();
  });
});
document.getElementById("task-streak-start-day")?.addEventListener("change", updateTaskStreakPreview);
document.getElementById("task-streak-days")?.addEventListener("input", updateTaskStreakPreview);

// Boot Application
store.state = loadLocalState();
renderAll();
initCloudSync();

