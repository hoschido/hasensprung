"use strict";

const goal = 10;
const timeLimit = 3 * 60 * 1000;
const question = document.querySelector("#question");
const answer = document.querySelector("#answer");
const form = document.querySelector("#answer-form");
const submitButton = document.querySelector("#submit-button");
const startButton = document.querySelector("#start-button");
const progressText = document.querySelector("#progress-text");
const rabbitPosition = document.querySelector("#rabbit-position");
const rabbit = document.querySelector("#rabbit");
const mouse = document.querySelector("#mouse");
const dinosaur = document.querySelector("#dinosaur");
const cheetah = document.querySelector("#cheetah");
const animals = document.querySelectorAll('input[name="animal"]');
const operations = document.querySelectorAll('input[name="operation"]');
const rankings = document.querySelectorAll('input[name="ranking"]');
const animalFigures = { rabbit, mouse, dinosaur, cheetah };
const animalNames = { rabbit: "Das Häschen", mouse: "Die Rennmaus", dinosaur: "Der Dinosaurier", cheetah: "Der Gepard" };
const animalLabels = { rabbit: "Häschen", mouse: "Rennmaus", dinosaur: "Dinosaurier", cheetah: "Gepard" };
const playerName = document.querySelector("#player-name");
const mistakesText = document.querySelector("#mistakes");
const fireworks = document.querySelector("#fireworks");
const soundStatus = document.querySelector("#sound-status");
const leaderboardStatus = document.querySelector("#leaderboard-status");
const leaderboardTable = document.querySelector("#leaderboard-table");
const leaderboardBody = document.querySelector("#leaderboard-body");
const clearLeaderboardButton = document.querySelector("#clear-leaderboard");
const feedback = document.querySelector("#feedback");
const challengeHint = document.querySelector("#challenge-hint");
const time = document.querySelector("#time");
const stopwatch = document.querySelector("#stopwatch");
const timerCaption = document.querySelector("#timer-caption");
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
let currentOperation = "multiply";
let fireworksTimer = null;
let impactTimer = null;
let soundContext = null;
let currentSpeech = null;
const leaderboardKey = "hasensprung-top10";
const additionLeaderboardKey = "hasensprung-top10-addition";

function keyForOperation(operation) {
  return operation === "add" ? additionLeaderboardKey : leaderboardKey;
}

function showRanking(operation) {
  const entries = readLeaderboard(operation);
  leaderboardBody.replaceChildren();
  leaderboardTable.hidden = true;
  if (entries !== null) {
    entries.sort((a, b) => a.tenths - b.tenths || a.mistakes - b.mistakes);
    renderLeaderboard(entries.slice(0, 10));
  }
}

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

function stopGame() {
  playing = false;
  document.body.classList.remove("playing");
  clearInterval(timer);
  answer.disabled = true;
  submitButton.disabled = true;
  startButton.disabled = false;
  startButton.textContent = "Nochmal spielen ↗";
  setSetupDisabled(false);
  stopwatch.classList.remove("warning");
}

function timeOut() {
  stopGame();
  updateTime(timeLimit);
  timerCaption.textContent = "Die Zeit ist um";
  challengeHint.textContent = "Die drei Minuten sind vorbei.";
  showFeedback("Die Zeit ist um! Versuche es einfach noch einmal.", "error");
  startButton.focus();
}

function tick() {
  const elapsed = performance.now() - startedAt;
  if (elapsed >= timeLimit) {
    timeOut();
    return;
  }
  updateTime(elapsed);
  if (elapsed >= timeLimit - 10000) {
    if (!stopwatch.classList.contains("warning")) {
      stopwatch.style.animationDelay = `-${elapsed % 1000}ms`;
      stopwatch.classList.add("warning");
    }
    const remaining = Math.ceil((timeLimit - elapsed) / 1000);
    timerCaption.textContent = `Noch ${remaining} ${remaining === 1 ? "Sekunde" : "Sekunden"}!`;
  }
}

function readLeaderboard(operation) {
  let entries;
  try {
    const stored = localStorage.getItem(keyForOperation(operation));
    entries = stored === null ? [] : JSON.parse(stored);
  } catch (error) {
    leaderboardStatus.textContent = "Die Rangliste konnte nicht gelesen werden. Bitte prüfe die Speichereinstellungen deines Browsers.";
    return null;
  }
  if (!Array.isArray(entries) || !entries.every(entry =>
    entry && typeof entry.name === "string" && entry.name.trim().length > 0 &&
    entry.name.length <= 24 && Number.isSafeInteger(entry.tenths) && entry.tenths >= 0 &&
    Number.isSafeInteger(entry.mistakes) && entry.mistakes >= 0 &&
    (entry.playedAt === undefined || (typeof entry.playedAt === "string" && !Number.isNaN(Date.parse(entry.playedAt))))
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
    [index + 1, entry.name, formatTime(entry.tenths), entry.mistakes].forEach((value, column) => {
      const cell = document.createElement("td");
      cell.textContent = String(value);
      if (column === 1) {
        const animal = Object.hasOwn(animalLabels, entry.animal) ? animalLabels[entry.animal] : "Tier unbekannt";
        cell.textContent = `${entry.name} (${animal})`;
        const date = document.createElement(entry.playedAt ? "time" : "span");
        date.className = "leaderboard-date";
        if (entry.playedAt) {
          date.dateTime = entry.playedAt;
          date.textContent = new Intl.DateTimeFormat("de-DE", {
            day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
          }).format(new Date(entry.playedAt));
        } else {
          date.textContent = "Datum unbekannt";
        }
        cell.append(date);
      }
      row.append(cell);
    });
    leaderboardBody.append(row);
  });
}

function saveResult(tenths) {
  document.querySelector(`input[name="ranking"][value="${currentOperation}"]`).checked = true;
  leaderboardBody.replaceChildren();
  leaderboardTable.hidden = true;
  const entries = readLeaderboard(currentOperation);
  if (entries === null) return false;
  entries.push({ name: currentName, animal: currentAnimal, tenths, mistakes, playedAt: new Date().toISOString() });
  entries.sort((a, b) => a.tenths - b.tenths || a.mistakes - b.mistakes);
  const best = entries.slice(0, 10);
  try {
    localStorage.setItem(keyForOperation(currentOperation), JSON.stringify(best));
  } catch (error) {
    leaderboardStatus.textContent = "Das Ergebnis konnte nicht gespeichert werden. Bitte prüfe die Speichereinstellungen deines Browsers.";
    return false;
  }
  renderLeaderboard(best);
  return true;
}

function selectAnimal() {
  const chosen = document.querySelector('input[name="animal"]:checked').value;
  Object.entries(animalFigures).forEach(([name, figure]) => {
    figure.toggleAttribute("hidden", chosen !== name);
  });
}

function setSetupDisabled(disabled) {
  playerName.disabled = disabled;
  animals.forEach(animal => { animal.disabled = disabled; });
  operations.forEach(operation => { operation.disabled = disabled; });
}

function nextQuestion() {
  let nextLeft;
  let nextRight;
  do {
    if (currentOperation === "add") {
      nextLeft = Math.floor(Math.random() * 101);
      nextRight = Math.floor(Math.random() * (101 - nextLeft));
    } else {
      nextLeft = Math.floor(Math.random() * 10) + 1;
      nextRight = Math.floor(Math.random() * 10) + 1;
    }
  } while (nextLeft === left && nextRight === right);
  left = nextLeft;
  right = nextRight;
  question.textContent = `${left} ${currentOperation === "add" ? "+" : "×"} ${right}`;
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

function stopHopSpeech() {
  if (currentSpeech) {
    currentSpeech = null;
    window.speechSynthesis.cancel();
  }
}

function speakHop() {
  if (currentAnimal === "dinosaur" || currentAnimal === "cheetah") {
    playAnimalSound(currentAnimal);
    return;
  }
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    soundStatus.textContent = "Dieser Browser unterstützt die Tierstimme leider nicht.";
    return;
  }
  stopHopSpeech();
  try {
    const speech = new SpeechSynthesisUtterance(currentAnimal === "rabbit" ? "Hopp!" : "Pieps!");
    speech.lang = "de-DE";
    speech.pitch = currentAnimal === "rabbit" ? 1.1 : 1.5;
    speech.rate = 1.2;
    speech.onend = () => {
      if (currentSpeech === speech) currentSpeech = null;
    };
    speech.onerror = () => {
      if (currentSpeech === speech) {
        currentSpeech = null;
        soundStatus.textContent = "Die Tierstimme konnte nicht abgespielt werden.";
      }
    };
    currentSpeech = speech;
    window.speechSynthesis.speak(speech);
  } catch (error) {
    currentSpeech = null;
    soundStatus.textContent = "Die Tierstimme konnte nicht abgespielt werden.";
  }
}

function playAnimalSound(animal) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    soundStatus.textContent = "Dieser Browser unterstützt den Tierlaut leider nicht.";
    return;
  }
  let context;
  try {
    context = new AudioContext();
    const duration = animal === "dinosaur" ? 0.55 : 0.4;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const volume = context.createGain();
    noise.buffer = buffer;
    filter.type = animal === "dinosaur" ? "lowpass" : "highpass";
    filter.frequency.value = animal === "dinosaur" ? 450 : 1800;
    volume.gain.setValueAtTime(0, context.currentTime);
    volume.gain.linearRampToValueAtTime(animal === "dinosaur" ? 0.45 : 0.12, context.currentTime + 0.04);
    volume.gain.linearRampToValueAtTime(0, context.currentTime + duration);
    noise.connect(filter).connect(volume).connect(context.destination);
    noise.onended = () => {
      if (context.state !== "closed") {
        context.close().catch(() => { soundStatus.textContent = "Die Tonausgabe konnte nicht beendet werden."; });
      }
    };
    noise.start();
    if (context.state === "suspended") {
      context.resume().catch(() => {
        soundStatus.textContent = "Der Tierlaut konnte nicht abgespielt werden.";
        context.close().catch(() => { soundStatus.textContent = "Die Tonausgabe konnte nicht beendet werden."; });
      });
    }
  } catch (error) {
    soundStatus.textContent = "Der Tierlaut konnte nicht abgespielt werden.";
    if (context && context.state !== "closed") {
      context.close().catch(() => { soundStatus.textContent = "Die Tonausgabe konnte nicht beendet werden."; });
    }
  }
}

function closeVictorySound() {
  const context = soundContext;
  soundContext = null;
  if (context && context.state !== "closed") {
    context.close().catch(() => {
      soundStatus.textContent = "Die Tonausgabe konnte nicht beendet werden.";
    });
  }
}

function playVictorySound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    soundStatus.textContent = "Dieser Browser unterstützt den Ton leider nicht.";
    return;
  }
  try {
    const context = new AudioContext();
    soundContext = context;
    const start = context.currentTime + 0.65;
    const end = start + 1.5;
    const voice = context.createOscillator();
    const wobble = context.createOscillator();
    const pitchDepth = context.createGain();
    const tremoloDepth = context.createGain();
    const tremolo = context.createGain();
    const filter = context.createBiquadFilter();
    const volume = context.createGain();

    voice.type = "sawtooth";
    voice.frequency.setValueAtTime(135, start);
    voice.frequency.exponentialRampToValueAtTime(65, end);
    wobble.frequency.setValueAtTime(24, start);
    wobble.frequency.linearRampToValueAtTime(12, end);
    pitchDepth.gain.value = 25;
    tremoloDepth.gain.value = 0.18;
    tremolo.gain.value = 0.32;
    filter.type = "lowpass";
    filter.frequency.value = 650;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.3, start + 0.08);
    volume.gain.setValueAtTime(0.3, end - 0.2);
    volume.gain.linearRampToValueAtTime(0, end);

    wobble.connect(pitchDepth).connect(voice.frequency);
    wobble.connect(tremoloDepth).connect(tremolo.gain);
    voice.connect(filter).connect(tremolo).connect(volume).connect(context.destination);
    voice.start(start);
    wobble.start(start);
    voice.stop(end);
    wobble.stop(end);
    voice.addEventListener("ended", () => {
      if (soundContext === context) closeVictorySound();
    });
    if (context.state === "suspended") {
      context.resume().catch(() => {
        if (soundContext === context) {
          soundStatus.textContent = "Der Ton konnte nicht abgespielt werden.";
          closeVictorySound();
        }
      });
    }
  } catch (error) {
    soundStatus.textContent = "Der Ton konnte nicht abgespielt werden.";
    closeVictorySound();
  }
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
  clearTimeout(impactTimer);
  stopHopSpeech();
  closeVictorySound();
  soundStatus.textContent = "";
  fireworks.hidden = true;
  rabbitPosition.classList.remove("victory", "hit");
  stopwatch.classList.remove("warning");
  timerCaption.textContent = "Maximal 3 Minuten";
  progress = 0;
  mistakes = 0;
  mistakesText.textContent = "0";
  currentName = name;
  currentAnimal = document.querySelector('input[name="animal"]:checked').value;
  currentOperation = document.querySelector('input[name="operation"]:checked').value;
  playing = true;
  document.body.classList.add("playing");
  setSetupDisabled(true);
  updateProgress();
  updateTime(0);
  answer.disabled = false;
  submitButton.disabled = false;
  startButton.disabled = true;
  challengeHint.textContent = "Wie lautet das Ergebnis?";
  showFeedback("Los geht’s! Du schaffst das.");
  startedAt = performance.now();
  timer = setInterval(tick, 100);
  if (window.matchMedia("(max-width: 650px)").matches) window.scrollTo(0, 0);
  nextQuestion();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!playing) return;
  const elapsed = performance.now() - startedAt;
  if (elapsed >= timeLimit) {
    timeOut();
    return;
  }
  if (answer.value === "" || !answer.validity.valid) {
    showFeedback("Bitte gib eine ganze Zahl zwischen 0 und 100 ein.", "error");
    answer.focus();
    return;
  }

  const solution = currentOperation === "add" ? left + right : left * right;
  const correct = Number(answer.value) === solution;
  if (!correct) {
    mistakes++;
    mistakesText.textContent = String(mistakes);
  }
  const animal = animalFigures[currentAnimal];
  clearTimeout(impactTimer);
  animal.classList.remove("hop");
  rabbitPosition.classList.remove("hit");
  animal.getBoundingClientRect();
  if (correct) {
    animal.classList.add("hop");
    speakHop();
  } else {
    rabbitPosition.classList.add("hit");
    impactTimer = setTimeout(() => rabbitPosition.classList.remove("hit"), 650);
  }
  progress = Math.max(0, Math.min(goal, progress + (correct ? 1 : -1)));
  updateProgress();

  if (progress === goal) {
    stopGame();
    updateTime(elapsed);
    timerCaption.textContent = "Geschafft!";
    challengeHint.textContent = `${animalNames[currentAnimal]} ist am Ziel!`;
    rabbitPosition.classList.add("victory");
    playVictorySound();
    fireworks.hidden = false;
    fireworksTimer = setTimeout(() => { fireworks.hidden = true; }, 4000);
    const saved = saveResult(Math.floor(elapsed / 100));
    showFeedback(saved
      ? "Geschafft! Du hast dein Tier ins Ziel gebracht. Super gemacht!"
      : "Geschafft! Dein Ergebnis konnte leider nicht gespeichert werden.", saved ? "success" : "error");
    startButton.focus();
    return;
  }

  showFeedback(correct
    ? "Richtig! Hopp, ein Stück nach vorne!"
    : `Fast! ${left} ${currentOperation === "add" ? "+" : "×"} ${right} = ${solution}. Beim nächsten Mal klappt’s!`,
  correct ? "success" : "error");
  nextQuestion();
});

startButton.addEventListener("click", startGame);
animals.forEach(animal => animal.addEventListener("change", selectAnimal));
operations.forEach(operation => operation.addEventListener("change", () => {
  document.querySelector(`input[name="ranking"][value="${operation.value}"]`).checked = true;
  showRanking(operation.value);
}));
rankings.forEach(ranking => ranking.addEventListener("change", () => showRanking(ranking.value)));
clearLeaderboardButton.addEventListener("click", () => {
  const operation = document.querySelector('input[name="ranking"]:checked').value;
  const label = operation === "add" ? "Addition" : "Multiplikation";
  if (!window.confirm(`Die Bestenliste für ${label} auf diesem Gerät wirklich löschen? Das lässt sich nicht rückgängig machen.`)) return;
  try {
    localStorage.removeItem(keyForOperation(operation));
  } catch (error) {
    leaderboardStatus.textContent = "Die Rangliste konnte nicht gelöscht werden. Bitte prüfe die Speichereinstellungen deines Browsers.";
    return;
  }
  renderLeaderboard([]);
  leaderboardStatus.textContent = `Die Bestenliste für ${label} wurde gelöscht.`;
});
showRanking("multiply");
