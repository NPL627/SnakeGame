// Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const restartBtn = document.getElementById('restartBtn');

const tileSize = 20;         // kích thước 1 ô
const tileCount = canvas.width / tileSize; // số ô mỗi chiều (400/20 = 20)

let snake = [];             // mảng lưu các ô của snake {x,y}
let dir = { x: 1, y: 0 };   // hướng di chuyển hiện tại
let nextDir = { x: 1, y: 0 }; // hướng sẽ áp dụng ở lần tiếp theo
let food = null;
let gameSpeed = 10;         // updates per second
let gameInterval = null;
let score = 0;
let gameOver = false;
let paused = false;
let ready = false; // sẵn sàng nhưng chưa chạy


// Khởi tạo game
function init() {
  snake = [];
  const startLen = 5;
  const startX = Math.floor(tileCount / 2);
  const startY = Math.floor(tileCount / 2);
  for (let i = startLen - 1; i >= 0; i--) {
    snake.push({ x: startX - i, y: startY });
  }
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  placeFood();
  score = 0;
  gameOver = false;
  paused = false;
  ready = true; // đã chọn level nhưng chưa start
  scoreEl.textContent = `Score: ${score}`;
  draw(); // chỉ vẽ màn hình chờ
}


// Đặt food ở vị trí không trùng với snake
function placeFood() {
  while (true) {
    const fx = Math.floor(Math.random() * tileCount);
    const fy = Math.floor(Math.random() * tileCount);
    if (!snake.some(s => s.x === fx && s.y === fy)) {
      food = { x: fx, y: fy };
      return;
    }
  }
}

// Vẽ
function draw() {
  // background
  ctx.fillStyle = '#071024';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // vẽ lưới nhẹ
  ctx.strokeStyle = 'rgba(255,255,255,0.02)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * tileSize + 0.5, 0);
    ctx.lineTo(i * tileSize + 0.5, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * tileSize + 0.5);
    ctx.lineTo(canvas.width, i * tileSize + 0.5);
    ctx.stroke();
  }

  // vẽ food
  ctx.fillStyle = '#ff4d6d';
  roundRect(ctx, food.x * tileSize + 2, food.y * tileSize + 2, tileSize - 4, tileSize - 4, 4);
  ctx.fill();

  // vẽ snake
  snake.forEach((p, i) => {
    const isHead = i === snake.length - 1;
    ctx.fillStyle = isHead ? '#a0ff9b' : '#79e08a';
    roundRect(ctx, p.x * tileSize + 1.5, p.y * tileSize + 1.5, tileSize - 3, tileSize - 3, 4);
    ctx.fill();
  });

  if (ready && !gameOver && !gameInterval) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, canvas.height / 2 - 30, canvas.width, 60);

    ctx.fillStyle = '#fff';
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Press Space to Start', canvas.width / 2, canvas.height / 2 + 6);
  }

  // nếu game over hiển thị thông báo
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, canvas.height / 2 - 40, canvas.width, 80);

    ctx.fillStyle = '#ffeef2';
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 4);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`Score: ${score} — Press Space or Restart`, canvas.width / 2, canvas.height / 2 + 18);
  } else if (paused) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, canvas.height / 2 - 26, canvas.width, 52);
    ctx.fillStyle = '#fff';
    ctx.font = '18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', canvas.width / 2, canvas.height / 2 + 6);
  }
}

// vòng lặp update (mỗi lần gọi cập nhật trạng thái)
function update() {
  if (gameOver || paused) return;

  dir = nextDir; // áp dụng hướng được nhập gần nhất

  // tính vị trí đầu mới
  const head = snake[snake.length - 1];
  const newHead = { x: head.x + dir.x, y: head.y + dir.y };

  // va chạm tường -> kết thúc
  if (newHead.x < 0 || newHead.x >= tileCount || newHead.y < 0 || newHead.y >= tileCount) {
    endGame();
    return;
  }

  // va chạm với thân -> kết thúc
  if (snake.some(s => s.x === newHead.x && s.y === newHead.y)) {
    endGame();
    return;
  }

  // thêm đầu mới
  snake.push(newHead);

  // ăn food?
  if (newHead.x === food.x && newHead.y === food.y) {
    score++;
    scoreEl.textContent = `Score: ${score}`;
    placeFood();
    // mỗi 5 điểm tăng nhẹ tốc độ (tối đa một mức)
    if (score % 5 === 0) {
      gameSpeed = Math.min(20, gameSpeed + 1);
      restartLoop();
    }
  } else {
    // nếu không ăn, bỏ tail để giữ độ dài
    snake.shift();
  }

  draw();
}

function endGame() {
  gameOver = true;
  draw();
  stopLoop();
}

// vòng lặp dùng setInterval
function startLoop() {
  stopLoop();
  const intervalMs = 1000 / gameSpeed;
  gameInterval = setInterval(update, intervalMs);
  draw();
}

function stopLoop() {
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
  }
}

function restartLoop() {
  // giữ trạng thái nhưng thay đổi tốc độ
  if (!gameOver) {
    stopLoop();
    startLoop();
  }
}

// vẽ hình chữ nhật bo góc đơn giản
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// xử lý input bàn phím
window.addEventListener('keydown', (e) => {
  const key = e.key;

  if (key === ' ' || key === 'Spacebar') {
    if (gameOver) {
      ready = false; // reset flag
      init();        // chờ chọn level hoặc tiếp tục
    } else if (ready && !gameInterval) {
      startLoop();   // bắt đầu chạy lần đầu
    } else {
      paused = !paused;
      draw();
    }
  }

  if (!gameOver && gameInterval) {
    if (key === 'ArrowUp' || key === 'w' || key === 'W') attemptSetDir(0, -1);
    if (key === 'ArrowDown' || key === 's' || key === 'S') attemptSetDir(0, 1);
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') attemptSetDir(-1, 0);
    if (key === 'ArrowRight' || key === 'd' || key === 'D') attemptSetDir(1, 0);
  }
});


// đảm bảo không quay ngược 180 độ
function attemptSetDir(x, y) {
  // nếu đang đi theo chiều ngược lại thì ignore
  if (dir.x === -x && dir.y === -y) return;
  nextDir = { x, y };
}

// nút restart
restartBtn.addEventListener('click', () => {
  init();
});

// mobile button controls
document.getElementById('controls').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const d = btn.dataset.dir;
  if (d === 'up') attemptSetDir(0, -1);
  if (d === 'down') attemptSetDir(0, 1);
  if (d === 'left') attemptSetDir(-1, 0);
  if (d === 'right') attemptSetDir(1, 0);
});

document.querySelector('.level-buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  // xóa trạng thái active cũ
  document.querySelectorAll('.level-buttons button')
    .forEach(b => b.classList.remove('active-level'));

  // set active cho nút vừa chọn
  btn.classList.add('active-level');

  // cập nhật speed & init
  const speed = parseInt(btn.dataset.speed, 10);
  gameSpeed = speed;
  init(); // chỉ chuẩn bị, chưa chạy
});




// hỗ trợ swipe trên mobile
let touchStart = null;
canvas.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];
  touchStart = { x: t.clientX, y: t.clientY };
});
canvas.addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 20) attemptSetDir(1, 0);
    else if (dx < -20) attemptSetDir(-1, 0);
  } else {
    if (dy > 20) attemptSetDir(0, 1);
    else if (dy < -20) attemptSetDir(0, -1);
  }
  touchStart = null;
});

// Khởi động lần đầu
init();
