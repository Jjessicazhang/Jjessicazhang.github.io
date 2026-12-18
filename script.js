const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const cursor = document.querySelector(".cursor-dot");
if (cursor && window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("mousemove", (event) => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
  });

  document.querySelectorAll("a, button, .game-target").forEach((element) => {
    element.addEventListener("mouseenter", () => {
      cursor.style.width = "28px";
      cursor.style.height = "28px";
      cursor.style.background = "rgba(255, 216, 77, 0.45)";
    });
    element.addEventListener("mouseleave", () => {
      cursor.style.width = "12px";
      cursor.style.height = "12px";
      cursor.style.background = "transparent";
    });
  });
}

const startButton = document.querySelector("#startGame");
const gameArena = document.querySelector("#gameArena");
const gameScore = document.querySelector("#gameScore");
const gameTime = document.querySelector("#gameTime");
const gameMessage = document.querySelector("#gameMessage");

const goodTargets = ["REACT", "PYTHON", "AI", "RESEARCH", "LEAD", "BUILD", "UX", "FASTAPI"];
const badTargets = ["BUG", "BURNOUT", "WAIT", "TODO"];
let gameTimer;
let targetTimer;
let score = 0;
let seconds = 15;
let gameActive = false;

function randomPosition(target) {
  const maxX = Math.max(0, gameArena.clientWidth - target.offsetWidth - 10);
  const maxY = Math.max(0, gameArena.clientHeight - target.offsetHeight - 10);
  target.style.left = `${Math.floor(Math.random() * maxX) + 5}px`;
  target.style.top = `${Math.floor(Math.random() * maxY) + 5}px`;
}

function spawnTarget() {
  if (!gameActive) return;

  const bad = Math.random() < 0.28;
  const pool = bad ? badTargets : goodTargets;
  const target = document.createElement("button");
  target.type = "button";
  target.className = `game-target${bad ? " bad" : ""}`;
  target.textContent = pool[Math.floor(Math.random() * pool.length)];
  target.setAttribute("aria-label", `${bad ? "Avoid" : "Catch"} ${target.textContent}`);
  gameArena.appendChild(target);
  randomPosition(target);

  target.addEventListener("click", () => {
    if (!gameActive) return;
    score += bad ? -100 : 100;
    score = Math.max(0, score);
    gameScore.textContent = String(score).padStart(3, "0");
    target.remove();
  });

  window.setTimeout(() => target.remove(), 1200);
  targetTimer = window.setTimeout(spawnTarget, 430 + Math.random() * 280);
}

function finishGame() {
  gameActive = false;
  window.clearTimeout(targetTimer);
  gameArena.querySelectorAll(".game-target").forEach((target) => target.remove());
  gameMessage.innerHTML =
    score >= 900
      ? `<span>RECRUITER MODE!</span><small>${score} points · you get it</small>`
      : `<span>NICE RUN!</span><small>${score} points · try again?</small>`;
  gameMessage.style.display = "flex";
  startButton.innerHTML = 'Play again <span aria-hidden="true">↻</span>';
}

function startGame() {
  window.clearInterval(gameTimer);
  window.clearTimeout(targetTimer);
  gameArena.querySelectorAll(".game-target").forEach((target) => target.remove());

  gameActive = true;
  score = 0;
  seconds = 15;
  gameScore.textContent = "000";
  gameTime.textContent = "15";
  gameMessage.style.display = "none";
  startButton.innerHTML = 'Challenge in progress <span aria-hidden="true">…</span>';

  spawnTarget();
  gameTimer = window.setInterval(() => {
    seconds -= 1;
    gameTime.textContent = String(seconds);
    if (seconds <= 0) {
      window.clearInterval(gameTimer);
      finishGame();
    }
  }, 1000);
}

startButton?.addEventListener("click", startGame);
