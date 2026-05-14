"use strict";

const CLEFS = {
  treble: {
    label: "Treble",
    notes: [
      "c/4", "d/4", "e/4", "f/4", "g/4", "a/4", "b/4",
      "c/5", "d/5", "e/5", "f/5", "g/5", "a/5",
    ],
  },
  alto: {
    label: "Alto",
    notes: [
      "d/3", "e/3", "f/3", "g/3", "a/3", "b/3",
      "c/4", "d/4", "e/4", "f/4", "g/4", "a/4", "b/4",
    ],
  },
  bass: {
    label: "Bass",
    notes: [
      "e/2", "f/2", "g/2", "a/2", "b/2",
      "c/3", "d/3", "e/3", "f/3", "g/3", "a/3", "b/3",
      "c/4",
    ],
  },
};

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const STATE_KEY = "musicNoteReader.v1";

const defaultState = () => ({
  enabledClefs: { treble: true, alto: true, bass: true },
  score: { correct: 0, total: 0, streak: 0, bestStreak: 0 },
});

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const fallback = defaultState();
    return {
      enabledClefs: { ...fallback.enabledClefs, ...(parsed.enabledClefs || {}) },
      score: { ...fallback.score, ...(parsed.score || {}) },
    };
  } catch {
    return defaultState();
  }
}

function saveState(state) {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch {}
}

const state = loadState();
let currentRound = null;
let locked = false;
let advanceTimer = null;

const els = {};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function enabledClefList() {
  return Object.entries(state.enabledClefs)
    .filter(([, v]) => v)
    .map(([k]) => k);
}

function newRound() {
  if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
  locked = false;
  setFeedback("", null);
  setAnswerButtonsDisabled(false);

  const enabled = enabledClefList();
  if (enabled.length === 0) {
    state.enabledClefs.treble = true;
    saveState(state);
    syncClefChips();
  }
  const clef = pickRandom(enabledClefList());
  const noteKey = pickRandom(CLEFS[clef].notes);
  const letter = noteKey[0].toUpperCase();
  currentRound = { clef, noteKey, letter };
  els.currentClef.textContent = CLEFS[clef].label + " clef";
  renderNotation();
}

function renderNotation() {
  if (!currentRound) return;
  const { clef, noteKey } = currentRound;
  els.notation.innerHTML = "";

  if (typeof Vex === "undefined" || !Vex.Flow) {
    els.notation.textContent = "Notation library failed to load. Check your connection.";
    return;
  }

  const containerWidth = els.notation.clientWidth || 320;
  const width = Math.max(240, Math.min(containerWidth, 560));
  const height = 200;

  const VF = Vex.Flow;
  const renderer = new VF.Renderer(els.notation, VF.Renderer.Backends.SVG);
  renderer.resize(width, height);
  const ctx = renderer.getContext();

  const stave = new VF.Stave(10, 40, width - 20);
  stave.addClef(clef).setContext(ctx).draw();

  const note = new VF.StaveNote({ keys: [noteKey], duration: "w", clef });
  const voice = new VF.Voice({ num_beats: 4, beat_value: 4 }).setStrict(false);
  voice.addTickables([note]);
  new VF.Formatter().joinVoices([voice]).format([voice], Math.max(80, width - 120));
  voice.draw(ctx, stave);

  const svg = els.notation.querySelector("svg");
  if (svg) {
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.style.width = "100%";
    svg.style.height = "auto";
  }
}

function setFeedback(text, kind) {
  els.feedback.textContent = text || " ";
  els.feedback.classList.remove("correct", "wrong");
  if (kind === "correct") els.feedback.classList.add("correct");
  if (kind === "wrong") els.feedback.classList.add("wrong");
}

function setAnswerButtonsDisabled(disabled) {
  els.answers.querySelectorAll("button[data-letter]").forEach((b) => {
    b.disabled = disabled;
  });
}

function answer(letter) {
  if (locked || !currentRound) return;
  if (!LETTERS.includes(letter)) return;
  locked = true;
  setAnswerButtonsDisabled(true);

  const correct = letter === currentRound.letter;
  state.score.total += 1;
  if (correct) {
    state.score.correct += 1;
    state.score.streak += 1;
    if (state.score.streak > state.score.bestStreak) {
      state.score.bestStreak = state.score.streak;
    }
    setFeedback(`Correct — ${currentRound.letter}`, "correct");
    advanceTimer = setTimeout(newRound, 700);
  } else {
    state.score.streak = 0;
    setFeedback(`Wrong — answer was ${currentRound.letter}`, "wrong");
    advanceTimer = setTimeout(newRound, 1400);
  }
  saveState(state);
  syncScore();
}

function syncScore() {
  els.correct.textContent = state.score.correct;
  els.total.textContent = state.score.total;
  els.streak.textContent = state.score.streak;
  els.best.textContent = state.score.bestStreak;
}

function syncClefChips() {
  els.clefChips.forEach((chip) => {
    const clef = chip.dataset.clef;
    const on = !!state.enabledClefs[clef];
    chip.classList.toggle("active", on);
    chip.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

function toggleClef(clef) {
  const isOn = !!state.enabledClefs[clef];
  if (isOn) {
    if (enabledClefList().length <= 1) return;
    state.enabledClefs[clef] = false;
  } else {
    state.enabledClefs[clef] = true;
  }
  saveState(state);
  syncClefChips();
  if (currentRound && !state.enabledClefs[currentRound.clef]) {
    newRound();
  }
}

function resetScore() {
  state.score = { correct: 0, total: 0, streak: 0, bestStreak: 0 };
  saveState(state);
  syncScore();
}

function init() {
  els.correct = document.getElementById("score-correct");
  els.total = document.getElementById("score-total");
  els.streak = document.getElementById("streak");
  els.best = document.getElementById("best-streak");
  els.notation = document.getElementById("notation");
  els.currentClef = document.getElementById("current-clef");
  els.feedback = document.getElementById("feedback");
  els.next = document.getElementById("next-btn");
  els.reset = document.getElementById("reset-btn");
  els.answers = document.getElementById("answers");
  els.clefChips = document.querySelectorAll(".clef-chip");

  els.clefChips.forEach((chip) => {
    chip.addEventListener("click", () => toggleClef(chip.dataset.clef));
  });
  els.answers.querySelectorAll("button[data-letter]").forEach((btn) => {
    btn.addEventListener("click", () => answer(btn.dataset.letter));
  });
  els.next.addEventListener("click", () => newRound());
  els.reset.addEventListener("click", () => {
    if (confirm("Reset your score and streak?")) resetScore();
  });
  window.addEventListener("resize", () => {
    if (currentRound) renderNotation();
  });
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (LETTERS.includes(k)) {
      e.preventDefault();
      answer(k);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      newRound();
    }
  });

  syncClefChips();
  syncScore();
  newRound();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
