// לוגיקת משחק הנחש – בלי תלות ב-DOM מלבד ה-canvas שמועבר אליה.

export const GRID = 20;               // 20x20 משבצות
export const POINTS_PER_APPLE = 10;
const START_SPEED_MS = 160;           // זמן בין צעדים בהתחלה
const MIN_SPEED_MS = 60;
const SPEEDUP_EVERY = 5;              // כל כמה תפוחים להאיץ
const SPEEDUP_MS = 12;

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

export class SnakeGame {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{onScore?: (score:number)=>void, onGameOver?: (score:number)=>void}} callbacks
   */
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onScore = callbacks.onScore || (() => {});
    this.onGameOver = callbacks.onGameOver || (() => {});
    this.timer = null;
    this.reset();
  }

  reset() {
    this.stop();
    const mid = Math.floor(GRID / 2);
    this.snake = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid },
    ];
    this.dir = 'right';
    this.dirQueue = [];
    this.score = 0;
    this.apples = 0;
    this.speed = START_SPEED_MS;
    this.state = 'ready'; // ready | running | paused | over
    this.apple = this.randomFreeCell();
    this.onScore(this.score);
    this.draw();
  }

  /** שינוי כיוון. אם המשחק במצב "מוכן", הלחיצה הראשונה מתחילה אותו. */
  turn(name) {
    if (!DIRS[name]) return;
    if (this.state === 'ready') {
      if (name === OPPOSITE[this.dir]) return; // לא להתחיל לתוך הגוף
      this.dir = name;
      this.start();
      return;
    }
    if (this.state !== 'running') return;
    // תור קצר כדי ששתי לחיצות מהירות לא "יבלעו" ולא יאפשרו פניית 180°
    const last = this.dirQueue.length ? this.dirQueue[this.dirQueue.length - 1] : this.dir;
    if (name === last || name === OPPOSITE[last]) return;
    if (this.dirQueue.length < 2) this.dirQueue.push(name);
  }

  start() {
    if (this.state === 'over') return;
    this.state = 'running';
    this.schedule();
  }

  pause() {
    if (this.state !== 'running') return;
    this.state = 'paused';
    this.stop();
  }

  resume() {
    if (this.state !== 'paused') return;
    this.start();
  }

  stop() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  schedule() {
    this.stop();
    this.timer = setTimeout(() => {
      this.step();
      if (this.state === 'running') this.schedule();
    }, this.speed);
  }

  step() {
    if (this.dirQueue.length) this.dir = this.dirQueue.shift();
    const d = DIRS[this.dir];
    const head = { x: this.snake[0].x + d.x, y: this.snake[0].y + d.y };
    const eating = head.x === this.apple.x && head.y === this.apple.y;

    // התנגשות בקיר
    const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
    // התנגשות בגוף (הזנב זז הצידה אם לא אוכלים, לכן לא נחשב)
    const body = eating ? this.snake : this.snake.slice(0, -1);
    const hitSelf = body.some((s) => s.x === head.x && s.y === head.y);

    if (hitWall || hitSelf) {
      this.state = 'over';
      this.stop();
      this.draw(true);
      this.onGameOver(this.score);
      return;
    }

    this.snake.unshift(head);
    if (eating) {
      this.apples += 1;
      this.score += POINTS_PER_APPLE;
      if (this.apples % SPEEDUP_EVERY === 0) {
        this.speed = Math.max(MIN_SPEED_MS, this.speed - SPEEDUP_MS);
      }
      this.onScore(this.score);
      this.apple = this.randomFreeCell();
      if (!this.apple) { // הלוח מלא – ניצחון מוחלט
        this.state = 'over';
        this.stop();
        this.draw();
        this.onGameOver(this.score);
        return;
      }
    } else {
      this.snake.pop();
    }
    this.draw();
  }

  randomFreeCell() {
    const taken = new Set(this.snake.map((s) => s.x + ',' + s.y));
    const free = [];
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        if (!taken.has(x + ',' + y)) free.push({ x, y });
      }
    }
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }

  /** התאמת רזולוציית ה-canvas לגודל המוצג (חד גם במסכי רטינה) */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const size = Math.max(1, Math.floor(Math.min(rect.width, rect.height) * dpr));
    if (this.canvas.width !== size || this.canvas.height !== size) {
      this.canvas.width = size;
      this.canvas.height = size;
    }
    this.draw(this.state === 'over');
  }

  draw(dead = false) {
    const { ctx, canvas } = this;
    const cell = canvas.width / GRID;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // רשת עדינה
    ctx.fillStyle = 'rgba(148,163,184,0.06)';
    for (let y = 0; y < GRID; y++) {
      for (let x = (y % 2); x < GRID; x += 2) {
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    // תפוח
    if (this.apple) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc((this.apple.x + 0.5) * cell, (this.apple.y + 0.5) * cell, cell * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.fillRect((this.apple.x + 0.48) * cell, (this.apple.y + 0.05) * cell, cell * 0.08, cell * 0.2);
    }

    // נחש
    const pad = cell * 0.08;
    this.snake.forEach((s, i) => {
      if (i === 0) ctx.fillStyle = dead ? '#f87171' : '#4ade80';
      else ctx.fillStyle = dead ? '#b91c1c' : (i % 2 ? '#22c55e' : '#16a34a');
      roundRect(ctx, s.x * cell + pad, s.y * cell + pad, cell - pad * 2, cell - pad * 2, cell * 0.25);
    });

    // עיניים
    const h = this.snake[0];
    const d = DIRS[this.dir];
    ctx.fillStyle = '#052e12';
    const cx = (h.x + 0.5) * cell, cy = (h.y + 0.5) * cell;
    const ex = d.y !== 0 ? cell * 0.18 : 0, ey = d.x !== 0 ? cell * 0.18 : 0;
    const fx = d.x * cell * 0.15, fy = d.y * cell * 0.15;
    [[1], [-1]].forEach(([sgn]) => {
      ctx.beginPath();
      ctx.arc(cx + fx + ex * sgn, cy + fy + ey * sgn, cell * 0.07, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}
