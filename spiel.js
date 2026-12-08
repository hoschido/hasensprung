"use strict";

const goal = 10;
const question = document.querySelector("#question");
const answer = document.querySelector("#answer");
const form = document.querySelector("#answer-form");
const submitButton = document.querySelector("#submit-button");
const startButton = document.querySelector("#start-button");
const progressText = document.querySelector("#progress-text");
const rabbitPosition = document.querySelector("#rabbit-position");
const rabbit = document.querySelector("#rabbit");
const mouse = document.querySelector("#mouse");
const animals = document.querySelectorAll('input[name="animal"]');
const playerName = document.querySelector("#player-name");
const mistakesText = document.querySelector("#mistakes");
const fireworks = document.querySelector("#fireworks");
const leaderboardStatus = document.querySelector("#leaderboard-status");
const leaderboardTable = document.querySelector("#leaderboard-table");
const leaderboardBody = document.querySelector("#leaderboard-body");
const feedback = document.querySelector("#feedback");
const challengeHint = document.querySelector("#challenge-hint");
const time = document.querySelector("#time");
const secondHand = document.querySelector("#second-hand");
const minuteHand = document.querySelector("#minute-hand");

let progress = 0;
let left = 0;
let right = 0;
let startedAt = 0;
let timer = null;
let playing = false;
let mistakes = 0;
let currentName = "";
let currentAnimal = "rabbit";
let fireworksTimer = null;
const leaderboardKey = "hasensprung-top10";

function formatTime(tenths) {
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor(tenths / 10) % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths % 10}`;
}

function updateTime(elapsed) {
  const formatted = formatTime(Math.floor(elapsed / 100)).split(".");
  time.replaceChildren(
    document.createTextNode(formatted[0]),
    Object.assign(document.createElement("span"), { textContent: `.${formatted[1]}` })
  );
  secondHand.style.transform = `rotate(${elapsed / 1000 * 6}deg)`;
  minuteHand.style.transform = `rotate(${elapsed / 60000 * 6}deg)`;
}

function readLeaderboard() {
  let entries;
  try {
    const stored = localStorage.getItem(leaderboardKey);
    entries = stored === null ? [] : JSON.parse(stored);
  } catch (error) {
    leaderboardStatus.textContent = "Die Rangliste konnte nicht gelesen werden. Bitte prüfe die Speichereinstellungen deines Browsers.";
    return null;
  }
  if (!Array.isArray(entries) || !entries.every(entry =>
    entry && typeof entry.name === "string" && entry.name.trim().length > 0 &&
    entry.name.length <= 24 && Number.isSafeInteger(entry.tenths) && entry.tenths >= 0 &&
    Number.isSafeInteger(entry.mistakes) && entry.mistakes >= 0
  )) {
    leaderboardStatus.textContent = "Die gespeicherte Rangliste ist beschädigt und wird nicht überschrieben.";
    return null;
  }
  return entries;
}

function renderLeaderboard(entries) {
  leaderboardBody.replaceChildren();
  leaderboardTable.hidden = entries.length === 0;
  leaderboardStatus.textContent = entries.length ? "" : "Noch keine Ergebnisse. Wer schafft es als Erstes ins Ziel?";
  entries.forEach((entry, index) => {
    const row = document.createElement("tr");
    for (const value of [index + 1, entry.name, formatTime(entry.tenths), entry.mistakes]) {
      const cell = document.createElement("td");
      cell.textContent = String(value);
      row.append(cell);
    }
    leaderboardBody.append(row);
  });
}

function saveResult(tenths) {
  const entries = readLeaderboard();
  if (entries === null) return false;
  entries.push({ name: currentName, tenths, mistakes });
  entries.sort((a, b) => a.tenths - b.tenths || a.mistakes - b.mistakes);
  const best = entries.slice(0, 10);
  try {
    localStorage.setItem(leaderboardKey, JSON.stringify(best));
  } catch (error) {
    leaderboardStatus.textContent = "Das Ergebnis konnte nicht gespeichert werden. Bitte prüfe die Speichereinstellungen deines Browsers.";
    return false;
  }
  renderLeaderboard(best);
  return true;
}

function selectAnimal() {
  const chosen = document.querySelector('input[name="animal"]:checked').value;
  rabbit.toggleAttribute("hidden", chosen !== "rabbit");
  mouse.toggleAttribute("hidden", chosen !== "mouse");
}

function setSetupDisabled(disabled) {
  playerName.disabled = disabled;
  animals.forEach(animal => { animal.disabled = disabled; });
}

function nextQuestion() {
  let nextLeft;
  let nextRight;
  do {
    nextLeft = Math.floor(Math.random() * 10) + 1;
    nextRight = Math.floor(Math.random() * 10) + 1;
  } while (nextLeft === left && nextRight === right);
  left = nextLeft;
  right = nextRight;
  question.textContent = `${left} × ${right}`;
  answer.value = "";
  answer.focus();
}

function updateProgress() {
  progressText.textContent = `${progress} von ${goal}`;
  rabbitPosition.style.setProperty("--progress", progress / goal);
}

function showFeedback(message, kind = "") {
  feedback.textContent = message;
  feedback.className = `feedback ${kind}`.trim();
}

function startGame() {
  const name = playerName.value.trim();
  if (!name) {
    showFeedback("Bitte gib zuerst deinen Namen ein.", "error");
    playerName.focus();
    return;
  }
  clearInterval(timer);
  clearTimeout(fireworksTimer);
  fireworks.hidden = true;
  progress = 0;
  mistakes = 0;
  mistakesText.textContent = "0";
  currentName = name;
  currentAnimal = document.querySelector('input[name="animal"]:checked').value;
  playing = true;
  setSetupDisabled(true);
  updateProgress();
  updateTime(0);
  answer.disabled = false;
  submitButton.disabled = false;
  startButton.textContent = "Neu starten ↗";
  challengeHint.textContent = "Wie lautet das Ergebnis?";
  showFeedback("Los geht’s! Du schaffst das.");
  startedAt = performance.now();
  timer = setInterval(() => updateTime(performance.now() - startedAt), 100);
  nextQuestion();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!playing) return;
  if (answer.value === "" || !answer.validity.valid) {
    showFeedback("Bitte gib eine ganze Zahl zwischen 0 und 100 ein.", "error");
    answer.focus();
    return;
  }

  const correct = Number(answer.value) === left * right;
  const solution = left * right;
  if (!correct) {
    mistakes++;
    mistakesText.textContent = String(mistakes);
  }
  progress = Math.max(0, Math.min(goal, progress + (correct ? 1 : -1)));
  updateProgress();
  const animal = currentAnimal === "rabbit" ? rabbit : mouse;
  animal.classList.remove("hop");
  void animal.offsetWidth;
  animal.classList.add("hop");

  if (progress === goal) {
    playing = false;
    clearInterval(timer);
    const elapsed = performance.now() - startedAt;
    updateTime(elapsed);
    answer.disabled = true;
    submitButton.disabled = true;
    setSetupDisabled(false);
    challengeHint.textContent = currentAnimal === "rabbit" ? "Das Häschen ist am Ziel!" : "Die Rennmaus ist am Ziel!";
    fireworks.hidden = false;
    fireworksTimer = setTimeout(() => { fireworks.hidden = true; }, 4000);
    const saved = saveResult(Math.floor(elapsed / 100));
    showFeedback(saved
      ? "Geschafft! Du hast dein Tier ins Ziel gebracht. Super gemacht!"
      : "Geschafft! Dein Ergebnis konnte leider nicht gespeichert werden.", saved ? "success" : "error");
    startButton.textContent = "Nochmal spielen ↗";
    startButton.focus();
    return;
  }

  showFeedback(correct
    ? "Richtig! Hopp, ein Stück nach vorne!"
    : `Fast! ${left} × ${right} = ${solution}. Beim nächsten Mal klappt’s!`,
  correct ? "success" : "error");
  nextQuestion();
});

startButton.addEventListener("click", startGame);
animals.forEach(animal => animal.addEventListener("change", selectAnimal));
const initialEntries = readLeaderboard();
if (initialEntries !== null) {
  initialEntries.sort((a, b) => a.tenths - b.tenths || a.mistakes - b.mistakes);
  renderLeaderboard(initialEntries.slice(0, 10));
}
