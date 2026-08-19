/* ==========================================================================
   script.js — Typenetics app logic
   Handles: view navigation, item selection/unlocking, the typing engine
   (WPM + accuracy for tasks, WPM + score for timed challenges), scoring,
   and localStorage-backed progress tracking.
   ========================================================================== */

const STORAGE_KEY = "typenetics_progress_v2";

const TASKS_BY_MODE = { english: ENGLISH_ITEMS, code: CODE_ITEMS };

/* ------------------------------- Progress store -------------------------------- */

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore corrupt storage */ }
  return { english: {}, code: {} };
}

function saveProgress(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let progress = loadProgress();

function getTaskRecord(mode, taskId) {
  return progress[mode][taskId] || { completed: false, bestPoints: 0, bestWpm: 0, bestScore: 0, attempts: 0 };
}

function categoryStats(mode) {
  const items = TASKS_BY_MODE[mode];
  let earned = 0, total = 0, completedCount = 0;
  items.forEach(t => {
    total += t.points;
    const rec = getTaskRecord(mode, t.id);
    earned += rec.bestPoints;
    if (rec.completed) completedCount++;
  });
  const pct = total === 0 ? 0 : Math.round((earned / total) * 100);
  return { earned, total, pct, completedCount, itemCount: items.length };
}

function isItemUnlocked(mode, index) {
  if (index === 0) return true;
  const prevItem = TASKS_BY_MODE[mode][index - 1];
  return getTaskRecord(mode, prevItem.id).completed;
}

/* --------------------------------- View routing --------------------------------- */

const views = {
  home: document.getElementById("view-home"),
  levels: document.getElementById("view-levels"),
  typing: document.getElementById("view-typing"),
  progress: document.getElementById("view-progress"),
};

let activeMode = null;      // "english" | "code"
let activeItemIndex = 0;

function showView(name) {
  Object.entries(views).forEach(([key, el]) => { el.hidden = key !== name; });
  if (name === "levels") renderLevelGrid();
  if (name === "progress") renderProgressView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-nav]").forEach(btn => {
  btn.addEventListener("click", () => {
    const target = btn.getAttribute("data-nav");
    if (target === "levels" && !activeMode) { showView("home"); return; }
    showView(target);
  });
});

document.querySelectorAll("[data-select-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    activeMode = btn.getAttribute("data-select-mode");
    showView("levels");
  });
});

/* -------------------------------- Level select view ------------------------------- */

function renderLevelGrid() {
  const grid = document.getElementById("level-grid");
  const title = document.getElementById("levels-title");
  const chip = document.getElementById("levels-progress-chip");
  const items = TASKS_BY_MODE[activeMode];
  const stats = categoryStats(activeMode);

  title.textContent = activeMode === "english" ? "English Typing Tasks" : "Code Typing Tasks";
  chip.textContent = `${stats.pct}% complete`;

  grid.innerHTML = "";
  items.forEach((item, index) => {
    const rec = getTaskRecord(activeMode, item.id);
    const unlocked = isItemUnlocked(activeMode, index);
    const isChallenge = item.type === "challenge";

    const card = document.createElement("button");
    card.className = "level-card" + (unlocked ? "" : " locked");
    card.setAttribute("data-tier", item.tier);
    card.setAttribute("data-type", item.type);
    card.disabled = !unlocked;

    let statusText;
    if (rec.completed) {
      statusText = "✓ Complete";
    } else if (!unlocked) {
      statusText = "🔒 Locked";
    } else if (isChallenge) {
      statusText = "⏱ " + item.timeLimit + "s challenge";
    } else {
      statusText = TIER_NAMES[item.tier];
    }

    const preview = item.text.replace(/\n/g, " ↵ ");
    const previewShort = preview.length > 50 ? preview.slice(0, 50) + "…" : preview;

    const titlePrefix = isChallenge ? "⏱ " : "";
    card.innerHTML = `
      <div class="level-card-top">
        <span class="level-tier-dot"></span>
        <span class="level-status ${rec.completed ? "done" : ""}">${statusText}</span>
      </div>
      <div class="level-card-title">${titlePrefix}${item.label}${item.lang ? ` <span style="color:var(--ink-soft); font-weight:500;">· ${item.lang}</span>` : ""}</div>
      <span class="level-card-preview">${previewShort}</span>
      <div class="level-card-points">${rec.bestPoints}/${item.points} pts${rec.bestWpm ? ` · best ${rec.bestWpm} WPM` : ""}</div>
    `;

    if (unlocked) {
      card.addEventListener("click", () => startTask(index));
    }
    grid.appendChild(card);
  });
}

/* ---------------------------------- Typing engine ---------------------------------- */

let currentTask = null;
let startTime = null;
let timerInterval = null;
let finished = false;

const targetEl = document.getElementById("type-target");
const inputEl = document.getElementById("type-input");
const hintEl = document.getElementById("type-hint");
const accuracyLabelEl = document.getElementById("stat-accuracy-label");
const timeLabelEl = document.getElementById("stat-time-label");
const timeValueEl = document.getElementById("stat-time");

function isChallengeTask(task) {
  return task && task.type === "challenge";
}

function startTask(index) {
  activeItemIndex = index;
  currentTask = TASKS_BY_MODE[activeMode][index];
  finished = false;
  startTime = null;
  clearInterval(timerInterval);

  const challenge = isChallengeTask(currentTask);

  document.getElementById("typing-task-label").textContent = currentTask.label + (currentTask.lang ? ` (${currentTask.lang})` : "");
  document.getElementById("typing-tier-chip").textContent = challenge
    ? `⏱ ${currentTask.timeLimit}s challenge`
    : TIER_NAMES[currentTask.tier];
  document.getElementById("stat-points").textContent = currentTask.points;
  document.getElementById("stat-wpm").textContent = "0";
  document.getElementById("stat-accuracy").textContent = "100%";
  timeValueEl.classList.remove("warning");
  accuracyLabelEl.textContent = challenge ? "Score" : "Accuracy";
  timeLabelEl.textContent = challenge ? "Time Left" : "Time";
  timeValueEl.textContent = challenge ? currentTask.timeLimit + "s" : "0.0s";

  hintEl.textContent = challenge
    ? "Click the text and start typing — the clock starts on your first keystroke!"
    : "Click the text and start typing to begin.";

  inputEl.value = "";
  renderTarget("");
  showView("typing");
  setTimeout(() => inputEl.focus(), 50);
}

function renderTarget(typed) {
  const target = currentTask.text;
  let html = "";
  for (let i = 0; i < target.length; i++) {
    const char = target[i];
    let cls = "";
    if (i < typed.length) {
      cls = typed[i] === target[i] ? "char-correct" : "char-incorrect";
    } else if (i === typed.length) {
      cls = "char-current";
    }
    const safeChar = char.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    html += `<span class="${cls}">${safeChar}</span>`;
  }
  targetEl.innerHTML = html;
}

function currentElapsedSeconds() {
  if (!startTime) return 0;
  return (performance.now() - startTime) / 1000;
}

function updateLiveStats(typed) {
  const elapsed = currentElapsedSeconds();
  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === currentTask.text[i]) correct++;
  }
  const minutes = Math.max(elapsed / 60, 1 / 600);
  const wpm = Math.round((correct / 5) / minutes);
  const accuracy = typed.length === 0 ? 100 : Math.round((correct / typed.length) * 100);

  document.getElementById("stat-wpm").textContent = wpm;

  if (isChallengeTask(currentTask)) {
    // score = how much of the FULL passage was typed correctly (rewards both speed and accuracy)
    const score = Math.round((correct / currentTask.text.length) * 100);
    document.getElementById("stat-accuracy").textContent = score + "%";

    const timeLeft = Math.max(0, currentTask.timeLimit - elapsed);
    timeValueEl.textContent = Math.ceil(timeLeft) + "s";
    if (timeLeft <= 10) timeValueEl.classList.add("warning");

    if (timeLeft <= 0 && !finished) {
      completeTask({ correct, wpm, elapsed, reason: "timeout" });
    }
    return { correct, wpm, elapsed };
  }

  document.getElementById("stat-accuracy").textContent = accuracy + "%";
  document.getElementById("stat-time").textContent = elapsed.toFixed(1) + "s";
  return { correct, accuracy, wpm, elapsed };
}

inputEl.addEventListener("input", () => {
  if (finished) return;
  const typed = inputEl.value;

  if (!startTime && typed.length > 0) {
    startTime = performance.now();
    hintEl.textContent = isChallengeTask(currentTask) ? "Go, go, go!" : "Keep going — timer is running!";
    timerInterval = setInterval(() => updateLiveStats(inputEl.value), 200);
  }

  if (typed.length > currentTask.text.length) {
    inputEl.value = typed.slice(0, currentTask.text.length);
    return;
  }

  renderTarget(typed);
  const stats = updateLiveStats(typed);

  if (!finished && typed.length === currentTask.text.length) {
    completeTask({ ...stats, reason: "typed-all" });
  }
});

document.getElementById("reset-task-btn").addEventListener("click", () => startTask(activeItemIndex));
document.querySelector(".type-stage").addEventListener("click", () => inputEl.focus());

/* -------------------------------- Scoring & completion ------------------------------ */

function completeTask(stats) {
  if (finished) return;
  finished = true;
  clearInterval(timerInterval);
  inputEl.disabled = true;

  const challenge = isChallengeTask(currentTask);
  const wpm = stats.wpm;

  // for challenges: score against the FULL passage length (rewards coverage + correctness)
  // for regular tasks: accuracy against however much was typed (always the full text, since that's how tasks finish)
  let headlineMetric, passed, earnedThisRun;
  if (challenge) {
    headlineMetric = Math.round((stats.correct / currentTask.text.length) * 100);
    passed = headlineMetric >= 70;
    earnedThisRun = headlineMetric >= 40 ? Math.round(currentTask.points * (headlineMetric / 100)) : 0;
  } else {
    headlineMetric = stats.accuracy;
    passed = headlineMetric >= 80;
    earnedThisRun = headlineMetric >= 50 ? Math.round(currentTask.points * (headlineMetric / 100)) : 0;
  }

  const rec = getTaskRecord(activeMode, currentTask.id);
  rec.attempts += 1;
  rec.bestPoints = Math.max(rec.bestPoints, earnedThisRun);
  rec.bestWpm = Math.max(rec.bestWpm, wpm);
  rec.bestScore = Math.max(rec.bestScore, headlineMetric);
  if (passed) rec.completed = true;

  progress[activeMode][currentTask.id] = rec;
  saveProgress(progress);

  showResultModal({ wpm, metric: headlineMetric, earnedThisRun, passed, challenge, reason: stats.reason });
}

/* ----------------------------------- Result modal ----------------------------------- */

const modal = document.getElementById("result-modal");

function showResultModal({ wpm, metric, earnedThisRun, passed, challenge, reason }) {
  const eyebrowEl = document.getElementById("modal-eyebrow");
  const titleEl = document.getElementById("modal-title");

  if (challenge) {
    eyebrowEl.textContent = reason === "timeout" ? "Time's up" : "Challenge complete";
    titleEl.textContent = passed ? "Nice work under pressure!" : "So close — try again?";
  } else {
    eyebrowEl.textContent = passed ? "Task complete" : "Almost there";
    titleEl.textContent = passed ? "Nice work!" : "So close — try again?";
  }

  document.getElementById("modal-wpm").textContent = wpm;
  document.getElementById("modal-accuracy").textContent = metric + "%";
  document.getElementById("modal-accuracy-label").textContent = challenge ? "Score" : "Accuracy";
  document.getElementById("modal-points").textContent = "+" + earnedThisRun;

  const threshold = challenge ? "70%" : "80%";
  document.getElementById("modal-note").textContent = passed
    ? "You've unlocked the next item. Keep the streak going!"
    : `You need ${threshold} or higher to unlock what's next and bank full points.`;

  const nextBtn = document.getElementById("modal-next-btn");
  const hasNext = activeItemIndex < TASKS_BY_MODE[activeMode].length - 1;
  nextBtn.textContent = hasNext ? "Next →" : "See progress →";
  nextBtn.onclick = () => {
    modal.hidden = true;
    if (hasNext && passed) startTask(activeItemIndex + 1);
    else showView("progress");
  };

  document.getElementById("modal-retry-btn").onclick = () => {
    modal.hidden = true;
    startTask(activeItemIndex);
  };

  modal.hidden = false;
}

/* ---------------------------------- Progress view ------------------------------------ */

function renderProgressView() {
  const eng = categoryStats("english");
  const cod = categoryStats("code");

  document.getElementById("ring-english").style.setProperty("--pct", eng.pct);
  document.getElementById("ring-english-value").textContent = eng.pct + "%";
  document.getElementById("ring-english-sub").textContent = `${eng.earned} / ${eng.total} points`;

  document.getElementById("ring-code").style.setProperty("--pct", cod.pct);
  document.getElementById("ring-code-value").textContent = cod.pct + "%";
  document.getElementById("ring-code-sub").textContent = `${cod.earned} / ${cod.total} points`;

  const detail = document.getElementById("progress-detail");
  detail.innerHTML = "";
  detail.appendChild(buildProgressGroup("English Typing", "english"));
  detail.appendChild(buildProgressGroup("Code Typing", "code"));
}

function buildProgressGroup(title, mode) {
  const wrap = document.createElement("div");
  wrap.className = "progress-group";
  const heading = document.createElement("h4");
  heading.textContent = title;
  wrap.appendChild(heading);

  const list = document.createElement("div");
  list.className = "progress-list";

  TASKS_BY_MODE[mode].forEach(item => {
    const rec = getTaskRecord(mode, item.id);
    const row = document.createElement("div");
    row.className = "progress-row" + (rec.completed ? " complete" : "");
    const tag = item.type === "challenge" ? "⏱ " : "";
    row.innerHTML = `
      <span class="row-check">✓</span>
      <span class="row-name">${tag}${item.label}</span>
      <span class="row-points">${rec.bestPoints}/${item.points} pts${rec.bestWpm ? ` · ${rec.bestWpm} WPM` : ""}</span>
    `;
    list.appendChild(row);
  });

  wrap.appendChild(list);
  return wrap;
}

/* ------------------------------------- Reset all -------------------------------------- */

document.getElementById("reset-all-btn").addEventListener("click", () => {
  if (!confirm("This will erase all saved progress on this device. Continue?")) return;
  progress = { english: {}, code: {} };
  saveProgress(progress);
  showView("home");
});

/* --------------------------------------- Boot ------------------------------------------ */

showView("home");