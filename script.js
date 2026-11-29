"use strict";

// HTMLの要素を取得します。
const timeDisplay = document.getElementById("time-display");
const timerFace = document.getElementById("timer-face");
const startButton = document.getElementById("start-button");
const startLabel = document.getElementById("start-label");
const startIcon = document.getElementById("start-icon");
const resetButton = document.getElementById("reset-button");
const focusButton = document.getElementById("focus-mode");
const breakButton = document.getElementById("break-mode");
const durationSelect = document.getElementById("focus-duration");
const modeLabel = document.getElementById("mode-label");
const timerHint = document.getElementById("timer-hint");
const stateLabel = document.getElementById("state-label");
const statusMessage = document.getElementById("status-message");
const demoButton = document.getElementById("demo-button");
const goalInput = document.getElementById("study-goal");
const saveNote = document.getElementById("save-note");

let mode = "focus";
let totalMilliseconds = 25 * 60 * 1000;
let remainingMilliseconds = totalMilliseconds;
let endTime = 0;
let intervalId = null;
let isRunning = false;
let isDemo = false;

// 残り時間を「分:秒」に変換し、円形の進み具合にも反映します。
function renderTime() {
  const seconds = Math.ceil(remainingMilliseconds / 1000);
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = seconds % 60;
  const formatted = String(minutesPart).padStart(2, "0") + ":" + String(secondsPart).padStart(2, "0");
  timeDisplay.textContent = formatted;
  timeDisplay.setAttribute("aria-label", `残り${minutesPart}分${secondsPart}秒`);
  const progress = (1 - remainingMilliseconds / totalMilliseconds) * 360;
  timerFace.style.setProperty("--progress", `${progress}deg`);
  document.title = isRunning ? `${formatted}｜Study Rhythm` : "Study Rhythm｜学習タイマー";
}

function stopTicking() {
  clearInterval(intervalId);
  intervalId = null;
  isRunning = false;
  startIcon.classList.remove("paused-icon");
  demoButton.disabled = false;
}

function finishTimer() {
  remainingMilliseconds = 0;
  stopTicking();
  startLabel.textContent = "もう一度";
  stateLabel.textContent = "終了しました";
  statusMessage.textContent = isDemo
    ? "おためしが終了しました。好きなモードで始めましょう。"
    : mode === "focus"
      ? "お疲れさまでした！休憩に切り替えてひと息つきましょう。"
      : "休憩が終わりました。次のひと区切りを始めましょう。";
  renderTime();
}

// 毎回1秒を引くのではなく、終了時刻との差から残り時間を計算します。
// 別のタブに移動して更新が遅れたときも、戻った時点で表示を合わせます。
function tick() {
  remainingMilliseconds = Math.max(0, endTime - Date.now());
  if (remainingMilliseconds === 0) {
    finishTimer();
  } else {
    renderTime();
  }
}

function toggleTimer() {
  if (isRunning) {
    tick();
    if (!isRunning) return;
    stopTicking();
    startLabel.textContent = "再開する";
    stateLabel.textContent = "一時停止中";
    statusMessage.textContent = "ひと休み中です。再開すると残り時間から続けられます。";
    renderTime();
    return;
  }
  if (remainingMilliseconds <= 0) remainingMilliseconds = totalMilliseconds;
  isRunning = true;
  endTime = Date.now() + remainingMilliseconds;
  startLabel.textContent = "一時停止";
  startIcon.classList.add("paused-icon");
  stateLabel.textContent = isDemo ? "おためし中" : mode === "focus" ? "集中しています" : "休憩しています";
  statusMessage.textContent = isDemo ? "10秒後に終了メッセージが表示されます。" : "自分のペースで進めましょう。途中で一時停止もできます。";
  demoButton.disabled = true;
  renderTime();
  intervalId = setInterval(tick, 200);
}

function resetTimer() {
  stopTicking();
  totalMilliseconds = isDemo ? 10000 : (mode === "focus" ? Number(durationSelect.value) : 5) * 60 * 1000;
  remainingMilliseconds = totalMilliseconds;
  startLabel.textContent = "スタート";
  stateLabel.textContent = "準備できました";
  modeLabel.textContent = isDemo ? "TRY IT OUT" : mode === "focus" ? "FOCUS TIME" : "BREAK TIME";
  timerHint.textContent = isDemo ? "10秒で、動きを試してみる" : mode === "focus" ? "ひとつのことに、向き合う時間" : "肩の力を抜いて、ひと休み";
  statusMessage.textContent = isDemo ? "スタートを押すと、10秒のおためしが始まります。" : "準備ができたら、スタートを押してください。";
  renderTime();
}

function changeMode(nextMode) {
  mode = nextMode;
  isDemo = false;
  const focusSelected = mode === "focus";
  focusButton.classList.toggle("selected", focusSelected);
  breakButton.classList.toggle("selected", !focusSelected);
  focusButton.setAttribute("aria-pressed", String(focusSelected));
  breakButton.setAttribute("aria-pressed", String(!focusSelected));
  document.body.classList.toggle("break-mode", !focusSelected);
  resetTimer();
}

startButton.addEventListener("click", toggleTimer);
resetButton.addEventListener("click", () => {
  isDemo = false;
  resetTimer();
});
focusButton.addEventListener("click", () => changeMode("focus"));
breakButton.addEventListener("click", () => changeMode("break"));
durationSelect.addEventListener("change", () => changeMode("focus"));
demoButton.addEventListener("click", () => {
  isDemo = true;
  resetTimer();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && isRunning) tick();
});

// 目標だけをブラウザーに保存します。保存できない場合もタイマーは使えます。
const goalStorageKey = "study-rhythm-goal";
try {
  goalInput.value = (localStorage.getItem(goalStorageKey) || "").slice(0, 80);
} catch {
  saveNote.textContent = "この環境では目標を保存できません。画面を閉じると消えます。";
}
goalInput.addEventListener("input", () => {
  try {
    localStorage.setItem(goalStorageKey, goalInput.value);
  } catch {
    saveNote.textContent = "この環境では目標を保存できません。画面を閉じると消えます。";
  }
});

resetTimer();
