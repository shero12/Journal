// State Management, Undo Stack, LocalStorage, Firebase Cloud Sync & Selectors

import {
  LOCAL_STORAGE_KEY,
  LOCAL_ROOM_KEY,
  FIREBASE_APP_ID,
  USER_FIREBASE_CONFIG,
  SUBJECT_DEFS,
  createDefaultState,
  normalizeState
} from "./config.js";

function resolveInitialRoomId() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("room");
    if (fromUrl && fromUrl.trim()) {
      const clean = fromUrl.trim().replace(/[^a-zA-Z0-9_-]/g, "");
      if (clean) {
        localStorage.setItem(LOCAL_ROOM_KEY, clean);
        return clean;
      }
    }
    return localStorage.getItem(LOCAL_ROOM_KEY) || "sherook-main-atlas";
  } catch {
    return "sherook-main-atlas";
  }
}

export const store = {
  state: null,
  undoStack: [],
  selectedTaskDays: ["sun"],
  taskScheduleMode: "weekly",
  activeSubjectModalId: null,
  subjectModalFilter: "all",
  pendingDeleteTaskCtx: null,
  pendingDeleteSubjectId: null,
  draggedTaskId: null,
  syncRoomId: resolveInitialRoomId(),
  cloudConnected: false,
  onRender: null
};

let fbDb = null;
let fbAuth = null;
let fbMod = null;
let fbUserUid = null;
let fbUnsubscribe = null;
let cloudWriteTimer = null;
let lastLocalSaveTs = 0;

export function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function showToast(msg) {
  const host = document.getElementById("toast-host");
  if (!host) return;
  const el = document.createElement("div");
  el.className = "bg-ink text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg border border-white/15 transition-opacity duration-300";
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 300);
  }, 2500);
}

export function showModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("hidden");
  el.classList.add("flex");
}

export function hideModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add("hidden");
  el.classList.remove("flex");
}

export function updateCloudStatusUI(mode, detail) {
  const dot = document.getElementById("cloud-status-dot");
  const label = document.getElementById("cloud-status-label");
  const diagStatus = document.getElementById("cloud-diag-status");
  const diagDetail = document.getElementById("cloud-diag-detail");

  if (mode === "synced") {
    if (dot) dot.className = "w-2 h-2 rounded-full bg-done-accent";
    if (label) label.textContent = "Cloud Synced";
    if (diagStatus) diagStatus.textContent = `Cloud Synced (${store.syncRoomId})`;
    if (diagDetail) diagDetail.textContent = detail || "Connected to Firebase Firestore (journal-3c613).";
  } else if (mode === "connecting") {
    if (dot) dot.className = "w-2 h-2 rounded-full bg-amber-500 animate-pulse";
    if (label) label.textContent = "Syncing...";
    if (diagStatus) diagStatus.textContent = "Connecting...";
    if (diagDetail) diagDetail.textContent = detail || "Connecting to Firebase Firestore...";
  } else {
    if (dot) dot.className = "w-2 h-2 rounded-full bg-overcast";
    if (label) label.textContent = "Local Mode";
    if (diagStatus) diagStatus.textContent = "Local Mode";
    if (diagDetail) diagDetail.textContent = detail || "Saving safely in local storage.";
  }
}

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch (err) {
    console.error("Failed to load local state:", err);
  }
  return createDefaultState();
}

export function saveState(pushToCloud = true) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store.state));
  } catch (err) {
    console.error("Failed to save local state:", err);
  }
  if (pushToCloud && store.cloudConnected) {
    if (cloudWriteTimer) clearTimeout(cloudWriteTimer);
    cloudWriteTimer = setTimeout(writeStateToCloudNow, 300);
  }
}

export async function writeStateToCloudNow() {
  if (!store.cloudConnected || !fbDb || !fbMod || !fbUserUid) return;
  try {
    lastLocalSaveTs = Date.now();
    const ref = fbMod.doc(fbDb, "artifacts", FIREBASE_APP_ID, "public", "data", "atlas_sync", store.syncRoomId);
    await fbMod.setDoc(ref, { payload: JSON.stringify(store.state), updatedAt: lastLocalSaveTs, updatedBy: fbUserUid });
  } catch (err) {
    updateCloudStatusUI("local", `Cloud write failed (${err.message}). Saved locally.`);
  }
}

export async function subscribeToSyncRoom() {
  if (!fbDb || !fbMod || !fbUserUid) return;
  if (fbUnsubscribe) { try { fbUnsubscribe(); } catch {} fbUnsubscribe = null; }
  try {
    const ref = fbMod.doc(fbDb, "artifacts", FIREBASE_APP_ID, "public", "data", "atlas_sync", store.syncRoomId);
    fbUnsubscribe = fbMod.onSnapshot(ref, (snap) => {
      store.cloudConnected = true;
      updateCloudStatusUI("synced");
      if (!snap.exists()) { writeStateToCloudNow(); return; }
      const data = snap.data();
      if (!data || !data.payload) return;
      if (data.updatedBy === fbUserUid && data.updatedAt <= lastLocalSaveTs) return;
      try {
        store.state = normalizeState(JSON.parse(data.payload));
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store.state));
        if (typeof store.onRender === "function") store.onRender();
      } catch (parseErr) {
        console.error("Cloud parse error:", parseErr);
      }
    }, (err) => {
      store.cloudConnected = false;
      updateCloudStatusUI("local", "Firestore error: " + err.message);
    });
  } catch (err) {
    store.cloudConnected = false;
    updateCloudStatusUI("local", "Cloud subscribe failed: " + err.message);
  }
}

export async function initCloudSync() {
  if (!USER_FIREBASE_CONFIG) { updateCloudStatusUI("local"); return; }
  updateCloudStatusUI("connecting");
  try {
    const appMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const authMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    const fsMod = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");

    fbMod = fsMod;
    const app = appMod.initializeApp(USER_FIREBASE_CONFIG);
    fbAuth = authMod.getAuth(app);
    fbDb = fsMod.getFirestore(app);
    const cred = await authMod.signInAnonymously(fbAuth);
    fbUserUid = cred.user.uid;
    await subscribeToSyncRoom();
  } catch (err) {
    store.cloudConnected = false;
    updateCloudStatusUI("local", `Offline or blocked (${err?.message || "check Authorized Domains"}).`);
  }
}

export function updateUndoButton() {
  const btn = document.getElementById("btn-undo");
  if (btn) btn.disabled = store.undoStack.length === 0;
}

export function pushUndoSnapshot() {
  store.undoStack.push(JSON.stringify(store.state));
  if (store.undoStack.length > 35) store.undoStack.shift();
  updateUndoButton();
}

export function undoLastAction() {
  if (store.undoStack.length === 0) return;
  try {
    store.state = normalizeState(JSON.parse(store.undoStack.pop()));
    saveState(true);
    if (typeof store.onRender === "function") store.onRender();
    updateUndoButton();
    showToast("Undid last change");
  } catch (err) {
    console.error("Undo failed:", err);
  }
}

// Selectors & Progress Math
export function getAllWeeksFlat() {
  const list = [];
  store.state.months.forEach((m) => m.weeks.forEach((w) => list.push({ month: m, week: w })));
  return list;
}

export function findWeekById(weekId) {
  return getAllWeeksFlat().find((item) => item.week.id === weekId) || null;
}

export function getActiveMonth() {
  return store.state.months.find((m) => m.id === store.state.activeMonthId) || store.state.months[0];
}

export function getActiveWeek() {
  const found = findWeekById(store.state.activeWeekId);
  return found ? found.week : getActiveMonth().weeks[0];
}

export function getWeekProgress(wk) {
  const total = wk.tasks.length;
  const done = wk.tasks.filter((t) => t.done).length;
  return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

export function getMonthProgress(m) {
  let done = 0; let total = 0;
  m.weeks.forEach((w) => { total += w.tasks.length; done += w.tasks.filter((t) => t.done).length; });
  return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

export function getOverallProgress() {
  let done = 0; let total = 0;
  store.state.months.forEach((m) => m.weeks.forEach((w) => { total += w.tasks.length; done += w.tasks.filter((t) => t.done).length; }));
  return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

export function getAllSubjectDefs() {
  const visibleBuiltins = SUBJECT_DEFS.filter((s) => !store.state.hiddenSubjects.includes(s.id));
  const projectDefs = (store.state.projects || []).map((p) => {
    const titleLower = p.title.toLowerCase();
    return {
      id: p.id, isProject: true, project: p, label: p.title, reward: p.reward, targetDays: p.targetDays,
      badgeCls: "bg-done-bg text-done-text border-done-border", barCls: "bg-done-accent",
      match: (text, taskObj) => (taskObj && taskObj.projectId === p.id) || String(text || "").toLowerCase().includes(titleLower)
    };
  });
  return visibleBuiltins.concat(projectDefs);
}

export function getSubjectDefById(subjId) {
  return getAllSubjectDefs().find((s) => s.id === subjId) || null;
}

export function collectTasksForSubject(subjDef, scope) {
  const weeksList = scope === "month"
    ? getActiveMonth().weeks.map((w) => ({ month: getActiveMonth(), week: w }))
    : getAllWeeksFlat();
  const matched = [];
  weeksList.forEach((item) => {
    item.week.tasks.forEach((t) => {
      if (subjDef.match(t.text, t)) matched.push({ month: item.month, week: item.week, task: t });
    });
  });
  return matched;
}

export function getTaskCardStyle(t) {
  if (t.done) return "bg-done-bg/90 border-done-border text-done-text";
  if (t.accent === "dusty") return "bg-dusty-light/70 border-dusty/40 text-ink";
  if (t.accent === "overcast") return "bg-overcast-light/85 border-overcast/45 text-ink";
  return "bg-lavender-light/75 border-lavender/40 text-ink";
}

