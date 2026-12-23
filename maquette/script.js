const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== Panneau d'interrupteurs : chaque case se bascule au clic ===== */
const GLYPHS = {
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  2: ['11110', '00001', '00001', '01110', '10000', '10000', '11111'],
  0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '00100', '00100', '00100'],
};
const COLS = 33, ROWS = 9, DURATION = 420;
const board = document.getElementById('board');
const ctx = board.getContext('2d');
const cells = Array.from({ length: COLS * ROWS }, () => ({ from: 0, to: 0, start: 0, value: 0 }));
let frame = 0;

function write(word) {
  const now = performance.now();
  const width = word.length * 6 - 1;
  const left = Math.floor((COLS - width) / 2);
  cells.forEach((cell, i) => {
    const x = (i % COLS) - left, y = Math.floor(i / COLS) - 1;
    const glyph = GLYPHS[word[Math.floor(x / 6)]];
    const on = x >= 0 && x < width && x % 6 < 5 && glyph?.[y]?.[x % 6] === '1';
    flip(cell, on ? 1 : 0, now + (i % COLS) * 22 + y * 14);
  });
  run();
}

function flip(cell, to, start) {
  if (cell.to === to) return;
  cell.from = cell.value;
  cell.to = to;
  cell.start = start;
  if (calm) cell.value = to;
}

function run() {
  if (!frame) frame = requestAnimationFrame(draw);
}

function draw(now) {
  frame = 0;
  let moving = false;
  const w = board.clientWidth, h = board.clientHeight;
  const cw = w / COLS, ch = h / ROWS;
  const pillH = Math.min(ch * 0.62, cw * 0.5), pillW = Math.min(cw * 0.84, pillH * 2.1);
  const dot = Math.max(2.5, pillH * 0.26);
  ctx.clearRect(0, 0, w, h);
  cells.forEach((cell, i) => {
    if (cell.value !== cell.to) {
      const t = Math.min(1, Math.max(0, (now - cell.start) / DURATION));
      cell.value = t === 1 ? cell.to : cell.from + (cell.to - cell.from) * (1 - (1 - t) ** 4);
      if (t < 1) moving = true;
    }
    const v = cell.value;
    const x = ((i % COLS) + 0.5) * cw, y = (Math.floor(i / COLS) + 0.5) * ch;
    const pw = dot + (pillW - dot) * v, ph = dot + (pillH - dot) * v;
    ctx.fillStyle = `rgba(255,255,255,${0.42 + 0.58 * v})`;
    ctx.beginPath();
    ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
    ctx.fill();
    if (v > 0.2) {
      ctx.fillStyle = '#1d33d1';
      ctx.beginPath();
      ctx.arc(x + (pw / 2 - ph / 2) * (2 * v - 1), y, ph * 0.33, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  if (moving) run();
}

new ResizeObserver(() => {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  board.width = board.clientWidth * ratio;
  board.height = board.clientHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw(performance.now());
}).observe(board);

const boardSwitch = document.getElementById('board-switch');
let intro = [];
function show(year) {
  boardSwitch.setAttribute('aria-checked', year);
  write(year ? '2027' : 'LUCAS');
}
function stopIntro() {
  intro.forEach(clearTimeout);
  intro = [];
}
boardSwitch.addEventListener('click', () => {
  stopIntro();
  show(boardSwitch.getAttribute('aria-checked') !== 'true');
});
board.addEventListener('click', (event) => {
  stopIntro();
  const x = Math.floor((event.offsetX / board.clientWidth) * COLS);
  const y = Math.floor((event.offsetY / board.clientHeight) * ROWS);
  const cell = cells[y * COLS + x];
  if (!cell) return;
  flip(cell, cell.to ? 0 : 1, performance.now());
  run();
});
show(false);
if (!calm) intro = [setTimeout(() => show(true), 2600), setTimeout(() => show(false), 5400)];

/* ===== Captures : encre, puis couleur quand le projet arrive à l'écran ===== */
function setColour(project, on) {
  project.classList.toggle('is-ink', !on);
  project.querySelector('.ink-switch').setAttribute('aria-checked', on);
}
const projects = [...document.querySelectorAll('.project')];
projects.forEach((project) => {
  project.querySelector('.ink-switch').addEventListener('click', () => {
    seen.unobserve(project.querySelector('.plate'));
    setColour(project, project.classList.contains('is-ink'));
  });
});
const seen = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    seen.unobserve(entry.target);
    setColour(entry.target.closest('.project'), true);
  });
}, { threshold: 0.55 });
if (!calm) {
  projects.forEach((project) => {
    setColour(project, false);
    seen.observe(project.querySelector('.plate'));
  });
}
