// Firebase, Schedule Blueprints, Routine Generators & State Normalizer

export const LOCAL_STORAGE_KEY = "sherook_six_month_atlas_v5";
export const LOCAL_ROOM_KEY = "sherook_atlas_sync_room";
export const FIREBASE_APP_ID = "sherook-study-hub";

export const USER_FIREBASE_CONFIG = {
  apiKey: "AIzaSyDRgoPZsFuMm5GYTfc4DMprO0PPsXsoy_o",
  authDomain: "journal-3c613.firebaseapp.com",
  projectId: "journal-3c613",
  storageBucket: "journal-3c613.firebasestorage.app",
  messagingSenderId: "379260445212",
  appId: "1:379260445212:web:f0b3b51139328282ec35d9"
};

export const DAYS = [
  { id: "sun", short: "SUN", role: "Off-Day", pill: "bg-dusty" },
  { id: "mon", short: "MON", role: "Workday", pill: "bg-lavender" },
  { id: "tue", short: "TUE", role: "Workday", pill: "bg-lavender" },
  { id: "wed", short: "WED", role: "Workday", pill: "bg-lavender" },
  { id: "thu", short: "THU", role: "Workday", pill: "bg-lavender" },
  { id: "fri", short: "FRI", role: "Gym / Off", pill: "bg-overcast" },
  { id: "sat", short: "SAT", role: "Gym / Study", pill: "bg-dusty" }
];

export const DAY_ORDER = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };

export const PHASES = [
  { id: "p1", title: "1. START FIRST • 6:00 AM", sub: "Wake, Prep & Mon/Wed Core Circuit" },
  { id: "p2", title: "2. PRE-STUDY REVIEW", sub: "10m Active Recall" },
  { id: "p3", title: "3. MAIN FOCUS", sub: "Study Sprints, SFL4 Shifts & Yes To Fitness" },
  { id: "p4", title: "4. AFTER STUDY / PM", sub: "Daily Fiqh al-Nafs & Home Reset" },
  { id: "p5", title: "5. NIGHT • PRE-9:30 PM", sub: "Hair Removal, Clean Sink & 9:30 PM Sleep" }
];

export const SUBJECT_DEFS = [
  {
    id: "aws", label: "AWS SAA-C03",
    badgeCls: "bg-lavender-light text-lavender-dark border-lavender/40", barCls: "bg-lavender",
    match: (text) => /\b(aws|saa|iam|kms|vpc|ec2|rds|s3|cloudfront|lambda|sqs|sns|dynamodb|route\s?53|alb|nlb)\b/i.test(text)
  },
  {
    id: "java", label: "Java Programming",
    badgeCls: "bg-lavender-light text-lavender-dark border-lavender/40", barCls: "bg-lavender-dark",
    match: (text) => /\b(java|spring|junit|dsa|oop|code drill)\b/i.test(text)
  },
  {
    id: "fiqh", label: "Fiqh al-Nafs",
    badgeCls: "bg-dusty-light text-dusty-dark border-dusty/40", barCls: "bg-dusty",
    match: (text) => /\b(fiqh|nafs|muhasabah)\b/i.test(text)
  },
  {
    id: "fitness", label: "Fitness & Core",
    badgeCls: "bg-done-bg text-done-text border-done-border", barCls: "bg-done-accent",
    match: (text) => /(yes to fitness|gym|squat|push-?up|plank|dead bug|bird-?dog|glute bridge|mountain climber|stretch|workout|boxing|strength)/i.test(text)
  },
  {
    id: "hair", label: "Hair Removal",
    badgeCls: "bg-dusty-light text-dusty-dark border-dusty/40", barCls: "bg-dusty-dark",
    match: (text) => /(hair removal|ipl|laser|armpit|half arm|half leg)/i.test(text)
  },
  {
    id: "habits", label: "Whole Foods & Sleep",
    badgeCls: "bg-overcast-light text-overcast-dark border-overcast/40", barCls: "bg-overcast-dark",
    match: (text) => /(whole-?food|protein|no processed|clean-?sink|9:30 pm sleep|sleep|clean day|no junk|sugar|groceries|wake)/i.test(text)
  }
];

export const MONTH_BLUEPRINTS = [
  {
    id: "dec-2026", short: "Dec '26", title: "December 2026", theme: "Year-End Foundation",
    weeks: [
      { id: "w1", label: "W1 • Dec 6–12", aws: "AWS W1: L1–6, 31–55 + Q2–3", java: "Java W1: L22–33 + Q2/CE2", fiqh: "Fiqh L001 (1.5h) + Notes" },
      { id: "w2", label: "W2 • Dec 13–19", aws: "AWS W2: L56–70 + Labs + Q4–5", java: "Java W2: L34–48 + Q3/CE3–5", fiqh: "Fiqh L002 (1.5h) + Notes" },
      { id: "w3", label: "W3 • Dec 20–26", aws: "AWS W3: L71–85 (RDS / VPC)", java: "Java W3: L49–63 (Loops / OOP)", fiqh: "Fiqh L004–005 (1.5h) + Notes" },
      { id: "w4", label: "W4 • Dec 27–Jan 2", aws: "AWS W4: L86–100 + Review", java: "Java W4: L64–78 + Practice", fiqh: "Fiqh L006–007 (1.5h) + Notes" }
    ]
  },
  {
    id: "jan-2027", short: "Jan '27", title: "January 2027", theme: "Momentum & Core Strength",
    weeks: [
      { id: "w5", label: "W5 • Jan 3–9", aws: "AWS W5: IAM & KMS Deep Dive", java: "Java W5: OOP & Collections", fiqh: "Fiqh L008–009 (1.5h) + Notes" },
      { id: "w6", label: "W6 • Jan 10–16", aws: "AWS W6: S3, CloudFront & CDN", java: "Java W6: Streams & Lambdas", fiqh: "Fiqh L010–011 (1.5h) + Notes" },
      { id: "w7", label: "W7 • Jan 17–23", aws: "AWS W7: EC2, ALB & Auto Scaling", java: "Java W7: Exception Handling", fiqh: "Fiqh L012–013 (1.5h) + Notes" },
      { id: "w8", label: "W8 • Jan 24–30", aws: "AWS W8: Serverless & Lambda", java: "Java W8: Mini Console Project", fiqh: "Fiqh L014–015 (1.5h) + Notes" }
    ]
  },
  {
    id: "feb-2027", short: "Feb '27", title: "February 2027", theme: "AWS & Java Deep Dive",
    weeks: [
      { id: "w9", label: "W9 • Jan 31–Feb 6", aws: "AWS W9: VPC Networking & PrivateLink", java: "Java W9: Spring Boot Basics", fiqh: "Fiqh L016–017 (1.5h) + Notes" },
      { id: "w10", label: "W10 • Feb 7–13", aws: "AWS W10: SQS, SNS & EventBridge", java: "Java W10: REST APIs & CRUD", fiqh: "Fiqh L018–019 (1.5h) + Notes" },
      { id: "w11", label: "W11 • Feb 14–20", aws: "AWS W11: Databases (RDS / DynamoDB)", java: "Java W11: Spring Data JPA", fiqh: "Fiqh L020–021 (1.5h) + Notes" },
      { id: "w12", label: "W12 • Feb 21–27", aws: "AWS W12: Security & Monitoring", java: "Java W12: Unit Testing & JUnit", fiqh: "Fiqh L022–023 (1.5h) + Notes" }
    ]
  },
  {
    id: "mar-2027", short: "Mar '27", title: "March 2027", theme: "Projects & Endurance",
    weeks: [
      { id: "w13", label: "W13 • Feb 28–Mar 6", aws: "AWS W13: High Availability Labs", java: "Java W13: DSA Arrays & Maps", fiqh: "Fiqh L024–025 (1.5h) + Notes" },
      { id: "w14", label: "W14 • Mar 7–13", aws: "AWS W14: Cost Optimization", java: "Java W14: DSA Trees & Graphs", fiqh: "Fiqh L026–027 (1.5h) + Notes" },
      { id: "w15", label: "W15 • Mar 14–20", aws: "AWS W15: Disaster Recovery", java: "Java W15: Portfolio API Build", fiqh: "Fiqh L028–029 (1.5h) + Notes" },
      { id: "w16", label: "W16 • Mar 21–27", aws: "AWS W16: Practice Exam #1", java: "Java W16: Portfolio Deploy", fiqh: "Fiqh L030–031 (1.5h) + Notes" }
    ]
  },
  {
    id: "apr-2027", short: "Apr '27", title: "April 2027", theme: "Mock Exams & Polish",
    weeks: [
      { id: "w17", label: "W17 • Mar 28–Apr 3", aws: "AWS W17: Exam #1 Gap Review", java: "Java W17: System Design Notes", fiqh: "Fiqh L032–033 (1.5h) + Notes" },
      { id: "w18", label: "W18 • Apr 4–10", aws: "AWS W18: Practice Exam #2", java: "Java W18: Coding Drill Set A", fiqh: "Fiqh L034–035 (1.5h) + Notes" },
      { id: "w19", label: "W19 • Apr 11–17", aws: "AWS W19: Practice Exam #3", java: "Java W19: Coding Drill Set B", fiqh: "Fiqh L036–037 (1.5h) + Notes" },
      { id: "w20", label: "W20 • Apr 18–24", aws: "AWS W20: Weak-Domain Drills", java: "Java W20: Mock Interview Prep", fiqh: "Fiqh L038–039 (1.5h) + Notes" }
    ]
  },
  {
    id: "may-2027", short: "May '27", title: "May 2027", theme: "Certification & Mastery",
    weeks: [
      { id: "w21", label: "W21 • Apr 25–May 1", aws: "AWS W21: Practice Exam #4", java: "Java W21: Portfolio Polish", fiqh: "Fiqh L040–041 (1.5h) + Notes" },
      { id: "w22", label: "W22 • May 2–8", aws: "AWS W22: Final Cheat-Sheet Review", java: "Java W22: Resume & GitHub", fiqh: "Fiqh L042–043 (1.5h) + Notes" },
      { id: "w23", label: "W23 • May 9–15", aws: "AWS SAA-C03 Exam Week!", java: "Java W23: Interview Practice", fiqh: "Fiqh L044–045 (1.5h) + Notes" },
      { id: "w24", label: "W24 • May 16–22", aws: "AWS Post-Cert Cloud Lab", java: "Java W24: 6-Month Retrospective", fiqh: "Fiqh L046–047 (1.5h) + Notes" }
    ]
  }
];

export function getCurrentWeekIdByDate() {
  const start = new Date(2026, 11, 6);
  const now = new Date();
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((todayMid.getTime() - start.getTime()) / 86400000);
  const clamped = Math.max(1, Math.min(24, Math.floor(diffDays / 7) + 1));
  return "w" + clamped;
}

export function stripLegacyNowTag(label) {
  return String(label || "").replace(/\s*[•·-]?\s*Now\b/gi, "").replace(/\s*\(\s*\)\s*/g, "").trim();
}

export function formatWeekLabel(wk) {
  const clean = stripLegacyNowTag(wk.label);
  return wk.id === getCurrentWeekIdByDate() ? (clean + " • Now") : clean;
}

export function getHairRemovalTasksForWeek(weekNum) {
  if (weekNum < 3) return [];
  const days3x = ["sun", "tue", "thu"];
  const days2x = ["sun", "thu"];
  const out = [];

  if (weekNum >= 3 && weekNum <= 5) {
    days3x.forEach((d, i) => out.push({ day: d, text: `Hair Removal: Half Arms & Half Legs (3×/wk • #${i + 1}/3)` }));
  } else if (weekNum >= 6 && weekNum <= 8) {
    days2x.forEach((d, i) => out.push({ day: d, text: `Hair Removal: Half Arms & Half Legs (2×/wk • #${i + 1}/2)` }));
  } else if (weekNum >= 9 && weekNum <= 11) {
    days3x.forEach((d, i) => out.push({ day: d, text: `Hair Removal: Other Half Arm, Armpit & Stomach (3×/wk • #${i + 1}/3)` }));
  } else if (weekNum >= 12 && weekNum <= 14) {
    days2x.forEach((d, i) => out.push({ day: d, text: `Hair Removal: Other Half Arm, Armpit & Stomach (2×/wk • #${i + 1}/2)` }));
  } else if (weekNum >= 15 && weekNum <= 17) {
    days3x.forEach((d, i) => out.push({ day: d, text: `Hair Removal: Back & Other Half Leg (3×/wk • #${i + 1}/3)` }));
  } else if (weekNum >= 18 && weekNum <= 20) {
    days2x.forEach((d, i) => out.push({ day: d, text: `Hair Removal: Back & Other Half Leg (2×/wk • #${i + 1}/2)` }));
  }

  if (weekNum > 8 && (weekNum - 8) % 4 === 0) out.push({ day: "fri", text: "Hair Removal Maintenance (Monthly): Half Arms & Half Legs" });
  if (weekNum > 14 && (weekNum - 14) % 4 === 0) out.push({ day: "fri", text: "Hair Removal Maintenance (Monthly): Other Half Arm, Armpit & Stomach" });
  if (weekNum > 20 && (weekNum - 20) % 4 === 0) out.push({ day: "sat", text: "Hair Removal Maintenance (Monthly): Back & Other Half Leg" });
  return out;
}

export function getCoreCircuitForWeekNumber(weekNum) {
  if (weekNum <= 4) {
    return [
      "Bodyweight Squats (12 reps × 2)", "Push-Ups: Incline/Knee (6–8 reps × 2)", "Forearm Plank (20 sec × 2)",
      "Dead Bug (8/side × 2)", "Bird-Dog (8/side × 2)", "Glute Bridge (12 reps × 2)", "Slow Mountain Climbers (8/side × 2)"
    ];
  }
  if (weekNum <= 7) {
    return [
      "Bodyweight Squats (15–18 reps × 2–3)", "Push-Ups: Knee/Incline (10 reps × 2–3)", "Forearm Plank (35 sec × 2–3)",
      "Dead Bug (10/side × 2–3)", "Bird-Dog (10/side × 2–3)", "Glute Bridge (15 reps × 2–3)", "Slow Mountain Climbers (10/side × 2–3)"
    ];
  }
  if (weekNum <= 10) {
    return [
      "Bodyweight Squats (20–25 reps × 3)", "Push-Ups: 12 Knee or 6–8 Full (× 3)", "Forearm Plank (50 sec × 3)",
      "Dead Bug (12/side × 3)", "Bird-Dog (12/side × 3)", "Glute Bridge (20 reps × 3)", "Slow Mountain Climbers (14/side × 3)"
    ];
  }
  return [
    "Bodyweight Squats (30 reps × 3)", "Push-Ups: 10–15 Full or 15 Knee (× 3)", "Forearm Plank (60–75 sec × 3)",
    "Dead Bug (15/side × 3)", "Bird-Dog (15/side × 3)", "Glute Bridge (25 reps × 3)", "Slow Mountain Climbers (18–20/side × 3)"
  ];
}

export function buildStandardWeekTasks(weekBp, weekNum) {
  const wId = weekBp.id;
  const tasks = [];
  let seq = 1;
  const add = (day, phase, accent, text) => tasks.push({ id: `${wId}-t${seq++}`, day, phase, accent, text, done: false });
  const coreMoves = getCoreCircuitForWeekNumber(weekNum);

  add("sun", "p1", "dusty", "6:00 AM Wake & Whole-Food Prep");
  add("mon", "p1", "dusty", "6:00 AM Wake & Prep");
  coreMoves.forEach((mv) => add("mon", "p1", "dusty", mv));
  add("tue", "p1", "dusty", "6:00 AM Wake & Recovery Stretch");
  add("wed", "p1", "dusty", "6:00 AM Wake & Prep");
  coreMoves.forEach((mv) => add("wed", "p1", "dusty", mv));
  add("thu", "p1", "dusty", "6:00 AM Wake & Recovery");
  add("fri", "p1", "dusty", "6:00 AM Wake & Protein Breakfast");
  add("sat", "p1", "dusty", "6:00 AM Wake & Protein Breakfast");

  add("sun", "p2", "lavender", "Knowt Java Recall (10m)");
  add("mon", "p2", "lavender", "Knowt Java Recall (10m)");
  add("wed", "p2", "lavender", "Knowt Java Recall (10m)");
  add("sat", "p2", "lavender", "Knowt AWS Recall (10m)");

  add("sun", "p3", "lavender", weekBp.java);
  add("mon", "p3", "lavender", "Java Code Drill (25m)");
  add("mon", "p3", "overcast", "Work: SFL4 Shift");
  add("tue", "p3", "overcast", "Work: SFL4 Shift");
  add("wed", "p3", "lavender", "Java Code Drill (25m)");
  add("wed", "p3", "overcast", "Work: SFL4 Shift");
  add("thu", "p3", "overcast", "Work: SFL4 Shift");
  add("fri", "p3", "overcast", "Yes To Fitness (8:30 AM)");
  add("sat", "p3", "overcast", "Yes To Fitness (10:00 AM)");
  add("sat", "p3", "lavender", weekBp.aws);

  add("sun", "p4", "dusty", weekBp.fiqh);
  add("mon", "p4", "dusty", "Fiqh Daily Block (30m) + Notes");
  add("tue", "p4", "dusty", "Fiqh Daily Block (30m) + Notes");
  add("wed", "p4", "dusty", "Fiqh Daily Block (30m) + Notes");
  add("thu", "p4", "dusty", "Fiqh Daily Block (30m) + Notes");
  add("fri", "p4", "dusty", "Fiqh Off-Day Block (1.5h)");
  add("fri", "p4", "overcast", "Laundry & Whole-Food Groceries");
  add("sat", "p4", "dusty", "Fiqh Off-Day Block (1.5h)");

  getHairRemovalTasksForWeek(weekNum).forEach((hr) => add(hr.day, "p5", "dusty", hr.text));
  add("sun", "p5", "overcast", "Clean-Sink Reset & Whole-Food Check");
  ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].forEach((d) => add(d, "p5", "lavender", "9:30 PM Sleep Target"));
  return tasks;
}

export function createProjectObject(title, targetDays, reward, id, startDay) {
  const count = Math.min(180, Math.max(1, parseInt(targetDays, 10) || 14));
  const days = Array.from({ length: count }, () => ({ done: false, date: "" }));
  return {
    id: id || ("proj-" + Date.now() + "-" + Math.floor(Math.random() * 1000)),
    title: String(title || "14-Day Challenge").trim(),
    reward: String(reward || "My Favorite Restaurant").trim(),
    targetDays: count,
    startDay: DAY_ORDER[startDay] !== undefined ? startDay : "sun",
    days,
    claimedCount: 0
  };
}

export function createDefaultProjects() {
  return [createProjectObject("14-Day No Junk Food & Sugar Challenge", 14, "My Favorite Restaurant", "proj-clean-14")];
}

export function getDefaultGoalsForWeek(wBp, hiddenSubjects = []) {
  const list = [];
  if (wBp && wBp.aws && !hiddenSubjects.includes("aws")) list.push({ id: `${wBp.id}-g1`, tag: "AWS", text: wBp.aws, done: false });
  if (wBp && wBp.java && !hiddenSubjects.includes("java")) list.push({ id: `${wBp.id}-g2`, tag: "JAVA", text: wBp.java, done: false });
  if (wBp && wBp.fiqh && !hiddenSubjects.includes("fiqh")) list.push({ id: `${wBp.id}-g3`, tag: "FIQH", text: wBp.fiqh, done: false });
  if (wBp && !hiddenSubjects.includes("fitness")) list.push({ id: `${wBp.id}-g4`, tag: "FITNESS", text: "2× Yes To Fitness (Fri/Sat) + 2× Core Circuit (Mon/Wed)", done: false });
  return list;
}

export function createDefaultState() {
  const currentWkId = getCurrentWeekIdByDate();
  let activeMId = MONTH_BLUEPRINTS[0].id;
  let globalWeekNum = 0;

  const months = MONTH_BLUEPRINTS.map((mBp) => ({
    id: mBp.id, short: mBp.short, title: mBp.title, theme: mBp.theme,
    weeks: mBp.weeks.map((wBp) => {
      globalWeekNum += 1;
      if (wBp.id === currentWkId) activeMId = mBp.id;
      return {
        id: wBp.id, label: wBp.label,
        goals: getDefaultGoalsForWeek(wBp, []),
        tasks: buildStandardWeekTasks(wBp, globalWeekNum),
        notes: { wins: "", fitness: "", blockers: "" },
        actionCards: []
      };
    })
  }));

  return {
    activeView: "calendar",
    activeMonthId: activeMId,
    activeWeekId: currentWkId,
    mobileDayId: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()] || "sun",
    calendarFilter: "all",
    subjectScope: "all",
    noteCardFilter: "open",
    hiddenSubjects: [],
    projects: createDefaultProjects(),
    months
  };
}

export function normalizeProjectEntry(raw, idx) {
  const count = Math.min(180, Math.max(1, parseInt(raw && (raw.targetDays || (Array.isArray(raw.days) ? raw.days.length : 14)), 10) || 14));
  const rawDays = (raw && Array.isArray(raw.days)) ? raw.days : [];
  const days = Array.from({ length: count }, (_, i) => {
    const item = rawDays[i];
    if (item && typeof item === "object") return { done: Boolean(item.done), date: String(item.date || "") };
    if (typeof item === "boolean") return { done: item, date: "" };
    return { done: false, date: "" };
  });
  return {
    id: (raw && raw.id) ? String(raw.id) : `proj-${idx + 1}-${Date.now()}`,
    title: (raw && typeof raw.title === "string" && raw.title.trim()) ? raw.title.trim() : "14-Day No Junk Food & Sugar Challenge",
    reward: (raw && typeof raw.reward === "string" && raw.reward.trim()) ? raw.reward.trim() : ((raw && raw.restaurant) ? String(raw.restaurant).trim() : "My Favorite Restaurant"),
    targetDays: count,
    startDay: (raw && DAY_ORDER[raw.startDay] !== undefined) ? raw.startDay : "sun",
    days,
    claimedCount: (raw && typeof raw.claimedCount === "number" && raw.claimedCount >= 0) ? Math.floor(raw.claimedCount) : 0
  };
}

export function normalizeState(parsed) {
  if (!parsed || !Array.isArray(parsed.months) || parsed.months.length === 0) return createDefaultState();

  const bpById = {};
  const bpWeekById = {};
  MONTH_BLUEPRINTS.forEach((mb) => {
    bpById[mb.id] = mb;
    mb.weeks.forEach((wb) => { bpWeekById[wb.id] = wb; });
  });

  const hiddenSubjects = Array.isArray(parsed.hiddenSubjects) ? parsed.hiddenSubjects.slice() : [];
  let globalWkCounter = 0;

  const months = parsed.months.map((m, mIdx) => {
    const bp = bpById[m.id] || MONTH_BLUEPRINTS[mIdx] || { id: m.id || `m-${mIdx + 1}`, short: m.short || `M${mIdx + 1}`, title: m.title || `Month ${mIdx + 1}`, theme: m.theme || "Custom Focus" };
    const weeks = (Array.isArray(m.weeks) ? m.weeks : []).map((w, wIdx) => {
      globalWkCounter += 1;
      const wBp = bpWeekById[w.id] || (bp.weeks && bp.weeks[wIdx]) || null;

      const cleanTasks = (Array.isArray(w.tasks) ? w.tasks : [])
        .filter((t) => t && typeof t.text === "string" && t.text.trim().length > 0)
        .map((t, tIdx) => {
          const obj = {
            id: t.id || `${w.id}-t${tIdx + 1}`,
            day: DAY_ORDER[t.day] !== undefined ? t.day : "sun",
            phase: ["p1", "p2", "p3", "p4", "p5"].includes(t.phase) ? t.phase : "p3",
            accent: ["dusty", "lavender", "overcast"].includes(t.accent) ? t.accent : "lavender",
            text: t.text.trim(),
            done: Boolean(t.done)
          };
          if (t.projectId) obj.projectId = String(t.projectId);
          return obj;
        });

      if (!hiddenSubjects.includes("hair") && globalWkCounter >= 3 && globalWkCounter <= 24) {
        const hasNewHair = cleanTasks.some((t) => /Hair Removal:\s*(Half Arms|Other Half Arm|Back & Other)|Hair Removal Maintenance/i.test(t.text));
        if (!hasNewHair) {
          for (let i = cleanTasks.length - 1; i >= 0; i -= 1) {
            if (/(hair removal|hands & armpits|ipl|laser)/i.test(cleanTasks[i].text)) cleanTasks.splice(i, 1);
          }
          getHairRemovalTasksForWeek(globalWkCounter).forEach((hr, hIdx) => {
            cleanTasks.push({ id: `${w.id || ("w" + globalWkCounter)}-hr-${hIdx + 1}`, day: hr.day, phase: "p5", accent: "dusty", text: hr.text, done: false });
          });
        }
      }

      let cleanGoals = (Array.isArray(w.goals) ? w.goals : [])
        .filter((g) => g && typeof g.text === "string" && g.text.trim().length > 0)
        .map((g, gIdx) => ({ id: g.id || `${w.id}-g${gIdx + 1}`, tag: String(g.tag || "HABIT").toUpperCase(), text: g.text.trim(), done: Boolean(g.done) }));

      if (wBp && cleanGoals.length === 0) {
        cleanGoals = getDefaultGoalsForWeek(wBp, hiddenSubjects);
      }

      const cleanNotes = (w.notes && typeof w.notes === "object")
        ? { wins: String(w.notes.wins || ""), fitness: String(w.notes.fitness || ""), blockers: String(w.notes.blockers || "") }
        : { wins: "", fitness: "", blockers: "" };

      const cleanCards = (Array.isArray(w.actionCards) ? w.actionCards : []).map((c, cIdx) => ({
        id: c.id || `nc-${cIdx}-${Date.now()}`,
        title: String(c.title || "Action Note").trim(),
        tag: String(c.tag || "Obstacle"),
        resolved: Boolean(c.resolved),
        createdAt: String(c.createdAt || ""),
        steps: (Array.isArray(c.steps) ? c.steps : [])
          .map((s) => ({ text: String((s && s.text) || s || "").trim(), done: Boolean(s && s.done) }))
          .filter((s) => s.text.length > 0)
      }));

      return { id: w.id || `w${globalWkCounter}`, label: stripLegacyNowTag(w.label || (wBp ? wBp.label : `W${globalWkCounter}`)), goals: cleanGoals, tasks: cleanTasks, notes: cleanNotes, actionCards: cleanCards };
    });

    return { id: bp.id, short: bp.short, title: bp.title, theme: m.theme || bp.theme, weeks };
  });

  let projects = [];
  if (Array.isArray(parsed.projects)) projects = parsed.projects.map(normalizeProjectEntry);
  else if (parsed.cleanFoodProject) projects = [normalizeProjectEntry(parsed.cleanFoodProject, 0)];
  else projects = createDefaultProjects();

  const allWeeks = [];
  months.forEach((m) => m.weeks.forEach((w) => allWeeks.push({ monthId: m.id, weekId: w.id })));
  let activeWeekId = parsed.activeWeekId || getCurrentWeekIdByDate();
  let foundPair = allWeeks.find((p) => p.weekId === activeWeekId) || allWeeks[0];
  if (foundPair) activeWeekId = foundPair.weekId;

  return {
    activeView: ["overview", "calendar", "notes"].includes(parsed.activeView) ? parsed.activeView : "calendar",
    activeMonthId: foundPair ? foundPair.monthId : months[0].id,
    activeWeekId,
    mobileDayId: DAY_ORDER[parsed.mobileDayId] !== undefined ? parsed.mobileDayId : "sun",
    calendarFilter: parsed.calendarFilter === "open" ? "open" : "all",
    subjectScope: parsed.subjectScope === "month" ? "month" : "all",
    noteCardFilter: ["open", "resolved", "all"].includes(parsed.noteCardFilter) ? parsed.noteCardFilter : "open",
    hiddenSubjects,
    projects,
    months
  };
}

