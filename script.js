const dino = document.getElementById('dino');
const obstacle = document.getElementById('obstacle');
const gameArea = document.getElementById('gameArea');
const scoreDisplay = document.getElementById('scoreDisplay');
const highScoreDisplay = document.getElementById('highScoreDisplay');
const levelDisplay = document.getElementById('levelDisplay');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayMessage = document.getElementById('overlayMessage');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const resetBtn = document.getElementById('resetBtn');
const difficultySelect = document.getElementById('difficultySelect');

let isRunning = false;
let isJumping = false;
let dinoBottom = 48;
let velocityY = 0;
const gravity = 0.75;
let obstacleLeft = 720;
let gameSpeed = 5;
let score = 0;
let highScore = Number(localStorage.getItem('dinoHighScore')) || 0;
let animationId = null;

highScoreDisplay.textContent = highScore;

function playSound(freq, duration) {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function jump() {
  if (!isRunning || isJumping) return;
  isJumping = true;
  dino.classList.remove('running');
  velocityY = 14.5;
  playSound(450, 0.12);
}

function startGame() {
  isRunning = true;
  isJumping = false;
  dinoBottom = 48;
  velocityY = 0;
  obstacleLeft = gameArea.clientWidth;
  score = 0;
  gameSpeed = Number(difficultySelect.value);

  scoreDisplay.textContent = score;
  dino.style.bottom = dinoBottom + 'px';
  dino.classList.add('running');
  obstacle.style.left = obstacleLeft + 'px';
  overlay.classList.add('hidden');

  cancelAnimationFrame(animationId);
  gameLoop();
}

function gameLoop() {
  if (!isRunning) return;

  if (isJumping) {
    dinoBottom += velocityY;
    velocityY -= gravity;

    if (dinoBottom <= 48) {
      dinoBottom = 48;
      isJumping = false;
      velocityY = 0;
      dino.classList.add('running');
    }
    dino.style.bottom = dinoBottom + 'px';
  }

  obstacleLeft -= gameSpeed;
  if (obstacleLeft < -40) {
    obstacleLeft = gameArea.clientWidth;
    score += 10;
    scoreDisplay.textContent = score;
    gameSpeed += 0.25;

    if (score > highScore) {
      highScore = score;
      highScoreDisplay.textContent = highScore;
      localStorage.setItem('dinoHighScore', highScore);
    }
  }
  obstacle.style.left = obstacleLeft + 'px';

  const dinoRect = dino.getBoundingClientRect();
  const obsRect = obstacle.getBoundingClientRect();

  const hit =
    dinoRect.right - 10 > obsRect.left + 6 &&
    dinoRect.left + 10 < obsRect.right - 6 &&
    dinoRect.bottom - 6 > obsRect.top + 6;

  if (hit) {
    endGame();
    return;
  }

  animationId = requestAnimationFrame(gameLoop);
}

function endGame() {
  isRunning = false;
  dino.classList.remove('running');
  cancelAnimationFrame(animationId);
  playSound(150, 0.3);

  overlayTitle.textContent = 'Game Over!';
  overlayMessage.textContent = `Final Score: ${score} | Click "Restart" to play again.`;
  overlay.classList.remove('hidden');
}

function resetGame() {
  isRunning = false;
  dino.classList.remove('running');
  cancelAnimationFrame(animationId);
  localStorage.removeItem('dinoHighScore');
  highScore = 0;
  score = 0;
  dinoBottom = 48;
  obstacleLeft = gameArea.clientWidth;

  highScoreDisplay.textContent = '0';
  scoreDisplay.textContent = '0';
  dino.style.bottom = dinoBottom + 'px';
  obstacle.style.left = obstacleLeft + 'px';

  overlayTitle.textContent = 'Game Reset';
  overlayMessage.textContent = 'High score cleared. Click "Start Game" to play!';
  overlay.classList.remove('hidden');
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', resetGame);

difficultySelect.addEventListener('change', () => {
  const selectedText = difficultySelect.options[difficultySelect.selectedIndex].text.replace('Difficulty: ', '');
  levelDisplay.textContent = selectedText;
  if (!isRunning) {
    gameSpeed = Number(difficultySelect.value);
  }
});

gameArea.addEventListener('click', jump);

document.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'ArrowUp') {
    event.preventDefault();
    if (!isRunning && !overlay.classList.contains('hidden')) {
      startGame();
    } else {
      jump();
    }
  }
});
