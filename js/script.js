// Number Guessing Game - main script

// ranges for each difficulty
const ranges = {
  easy: { min: 1, max: 50 },
  medium: { min: 1, max: 100 },
  hard: { min: 1, max: 500 }
};

// game state
let difficulty = "easy";
let secretNumber = 0;
let attempts = 0;
let roundActive = true;
let guessedThisRound = false;

// saved data (loaded from localStorage)
let bestScores = { easy: null, medium: null, hard: null };
let stats = { gamesPlayed: 0, wins: 0 };

// grab elements
const guessInput = document.getElementById("guessInput");
const guessBtn = document.getElementById("guessBtn");
const restartBtn = document.getElementById("restartBtn");
const feedback = document.getElementById("feedback");
const attemptsEl = document.getElementById("attempts");
const bestScoreEl = document.getElementById("bestScore");
const rangeLabel = document.getElementById("rangeLabel");
const themeToggle = document.getElementById("themeToggle");
const diffButtons = document.querySelectorAll(".diff-btn");

const gamesPlayedEl = document.getElementById("gamesPlayed");
const winsEl = document.getElementById("wins");
const winPercentEl = document.getElementById("winPercent");

// start a fresh round
function startNewRound() {
  const r = ranges[difficulty];
  secretNumber = Math.floor(Math.random() * (r.max - r.min + 1)) + r.min;
  attempts = 0;
  roundActive = true;
  guessedThisRound = false;

  attemptsEl.textContent = "0";
  rangeLabel.textContent = "Range: " + r.min + " to " + r.max;
  feedback.textContent = "";
  feedback.className = "feedback";
  guessInput.value = "";
  guessInput.disabled = false;
  guessBtn.disabled = false;
  showBestScore();
}

// check the typed value, return number or null (and show message)
function validateGuess(raw) {
  const r = ranges[difficulty];
  const text = raw.trim();

  if (text === "") {
    setFeedback("Please enter a number.", "bad");
    return null;
  }
  if (isNaN(text)) {
    setFeedback("Please enter a valid number.", "bad");
    return null;
  }
  const value = Number(text);
  if (value % 1 !== 0) {
    setFeedback("Please enter a whole number.", "bad");
    return null;
  }
  if (value < r.min || value > r.max) {
    setFeedback("Please enter a number between " + r.min + " and " + r.max + ".", "bad");
    return null;
  }
  return value;
}

function handleGuess() {
  if (!roundActive) {
    return;
  }

  const guess = validateGuess(guessInput.value);
  if (guess === null) {
    return; // invalid, message already shown
  }

  attempts++;
  guessedThisRound = true;
  attemptsEl.textContent = attempts;

  if (guess > secretNumber) {
    setFeedback("Too High!", "bad");
  } else if (guess < secretNumber) {
    setFeedback("Too Low!", "bad");
  } else {
    setFeedback("Correct! You won in " + attempts + " attempts.", "good");
    roundActive = false;
    guessInput.disabled = true;
    guessBtn.disabled = true;
    updateBestScore();
    recordGame(true);
  }

  guessInput.value = "";
  guessInput.focus();
}

function setFeedback(message, type) {
  feedback.textContent = message;
  feedback.className = "feedback " + type;
}

// best score for the current difficulty
function updateBestScore() {
  const current = bestScores[difficulty];
  if (current === null || attempts < current) {
    bestScores[difficulty] = attempts;
    saveData();
  }
  showBestScore();
}

function showBestScore() {
  const best = bestScores[difficulty];
  bestScoreEl.textContent = best === null ? "—" : best;
}

// update stats. didWin true on a correct guess.
// an abandoned round only counts if the player actually guessed.
function recordGame(didWin) {
  if (didWin) {
    stats.gamesPlayed++;
    stats.wins++;
  } else if (guessedThisRound) {
    stats.gamesPlayed++;
  }
  saveData();
  showStats();
}

function showStats() {
  gamesPlayedEl.textContent = stats.gamesPlayed;
  winsEl.textContent = stats.wins;
  let percent = 0;
  if (stats.gamesPlayed > 0) {
    percent = Math.round((stats.wins / stats.gamesPlayed) * 100);
  }
  winPercentEl.textContent = percent + "%";
}

function changeDifficulty(level) {
  // a round in progress counts as a played (lost) game
  if (roundActive) {
    recordGame(false);
  }
  difficulty = level;
  diffButtons.forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.level === level);
  });
  startNewRound();
}

function restartGame() {
  if (roundActive) {
    recordGame(false);
  }
  startNewRound();
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  saveData();
}

// save everything to localStorage
function saveData() {
  try {
    localStorage.setItem("ngg_best", JSON.stringify(bestScores));
    localStorage.setItem("ngg_stats", JSON.stringify(stats));
    localStorage.setItem("ngg_theme", document.body.classList.contains("dark") ? "dark" : "light");
  } catch (e) {
    // storage might be blocked, just keep playing
  }
}

// load saved data when the page opens
function loadData() {
  try {
    const savedBest = localStorage.getItem("ngg_best");
    if (savedBest) {
      bestScores = JSON.parse(savedBest);
    }
    const savedStats = localStorage.getItem("ngg_stats");
    if (savedStats) {
      stats = JSON.parse(savedStats);
    }
    if (localStorage.getItem("ngg_theme") === "dark") {
      document.body.classList.add("dark");
      themeToggle.textContent = "☀️";
    }
  } catch (e) {
    // ignore and use defaults
  }
}

// events
guessBtn.addEventListener("click", handleGuess);
guessInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    handleGuess();
  }
});
restartBtn.addEventListener("click", restartGame);
themeToggle.addEventListener("click", toggleTheme);
diffButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    changeDifficulty(btn.dataset.level);
  });
});

// start the game
loadData();
showStats();
startNewRound();
