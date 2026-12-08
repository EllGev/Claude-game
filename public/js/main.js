// חיבור בין המסכים, הקלט, המשחק ו-Firebase.
import { SnakeGame } from './game.js';
import { isConfigured, signIn, saveScore, getTopScores, currentUid } from './firebase.js';

const $ = (id) => document.getElementById(id);
const NICK_KEY = 'snake.nickname';
const BEST_KEY = 'snake.best';

let nickname = localStorage.getItem(NICK_KEY) || '';
let best = Number(localStorage.getItem(BEST_KEY)) || 0;
let lastScreenBeforeLb = 'screen-start';

// ---------- מסכים ----------
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
  if (id !== 'screen-game') game.pause();
  if (id === 'screen-game') requestAnimationFrame(() => game.resize());
}

// ---------- משחק ----------
const game = new SnakeGame($('board'), {
  onScore: (s) => { $('score').textContent = s; },
  onGameOver: handleGameOver,
});

function newGame() {
  game.reset();
  $('best').textContent = best;
  $('pause-overlay').hidden = true;
  $('ready-overlay').hidden = false;
  show('screen-game');
}

function togglePause() {
  if (game.state === 'running') {
    game.pause();
    $('pause-overlay').hidden = false;
  } else if (game.state === 'paused') {
    $('pause-overlay').hidden = true;
    game.resume();
  }
}

function turn(dir) {
  if (game.state === 'paused') return;
  game.turn(dir);
  if (game.state === 'running') $('ready-overlay').hidden = true;
}

async function handleGameOver(score) {
  // השהיה קצרה כדי שהשחקן יראה את ההתנגשות
  await new Promise((r) => setTimeout(r, 600));
  $('final-score').textContent = score;
  const isBest = score > best;
  if (isBest) {
    best = score;
    localStorage.setItem(BEST_KEY, String(best));
  }
  $('new-best').hidden = !isBest;
  show('screen-over');

  const status = $('save-status');
  if (!isConfigured) {
    status.textContent = '⚠️ Firebase עדיין לא מוגדר – התוצאה לא נשמרה בלוח המשותף.';
    return;
  }
  if (score === 0) {
    status.textContent = 'ניקוד 0 לא נשמר בלוח המובילים. נסו שוב!';
    return;
  }
  status.textContent = 'שומר תוצאה…';
  try {
    await saveScore(nickname, score);
    status.textContent = '✅ התוצאה נשמרה בלוח המובילים';
  } catch (err) {
    console.error(err);
    status.textContent = '❌ לא הצלחנו לשמור את התוצאה (בדקו חיבור לאינטרנט).';
  }
}

// ---------- לוח מובילים ----------
async function openLeaderboard(from) {
  lastScreenBeforeLb = from;
  show('screen-leaderboard');
  const list = $('leaderboard');
  const status = $('lb-status');
  list.replaceChildren();
  $('btn-lb-play').hidden = !nickname;

  if (!isConfigured) {
    status.textContent = '⚠️ Firebase עדיין לא מוגדר, ולכן אין לוח מובילים משותף. ראו README.';
    return;
  }
  status.textContent = 'טוען…';
  try {
    const rows = await getTopScores(10);
    const me = currentUid();
    status.textContent = rows.length ? '' : 'עדיין אין תוצאות – היו הראשונים!';
    for (const r of rows) {
      const li = document.createElement('li');
      if (me && r.uid === me) li.classList.add('me');
      const name = document.createElement('span');
      name.className = 'name';
      name.textContent = r.nickname; // textContent – אין הזרקת HTML
      const pts = document.createElement('span');
      pts.className = 'pts';
      pts.textContent = r.score;
      li.append(name, pts);
      list.append(li);
    }
  } catch (err) {
    console.error(err);
    status.textContent = '❌ לא הצלחנו לטעון את לוח המובילים.';
  }
}

// ---------- מסך פתיחה ----------
$('nickname').value = nickname;

$('nickname-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = $('start-error');
  const value = $('nickname').value.trim().replace(/\s+/g, ' ');
  if (value.length < 2 || value.length > 15) {
    err.textContent = 'הכינוי צריך להיות באורך 2 עד 15 תווים.';
    err.hidden = false;
    return;
  }
  err.hidden = true;
  nickname = value;
  localStorage.setItem(NICK_KEY, nickname);

  if (isConfigured) {
    const btn = $('btn-start');
    btn.disabled = true;
    btn.textContent = 'מתחבר…';
    try {
      await signIn();
    } catch (ex) {
      console.error(ex);
      err.textContent = 'ההתחברות נכשלה. ודאו ש-Anonymous Authentication מופעל ושיש חיבור לאינטרנט.';
      err.hidden = false;
      return;
    } finally {
      btn.disabled = false;
      btn.textContent = 'התחל לשחק';
    }
  }
  newGame();
});

// ---------- כפתורים ----------
$('btn-leaderboard-start').addEventListener('click', () => openLeaderboard('screen-start'));
$('btn-leaderboard-over').addEventListener('click', () => openLeaderboard('screen-over'));
$('btn-again').addEventListener('click', newGame);
$('btn-lb-play').addEventListener('click', newGame);
$('btn-lb-home').addEventListener('click', () => show('screen-start'));
$('btn-pause').addEventListener('click', togglePause);
$('btn-resume').addEventListener('click', togglePause);

// ---------- מקלדת ----------
// e.code לא תלוי בשפת המקלדת, כך ש-WASD עובד גם כשהמקלדת בעברית
const KEYS = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
};
document.addEventListener('keydown', (e) => {
  if (!$('screen-game').classList.contains('active')) return;
  if (e.code === 'Space' || e.code === 'KeyP' || e.code === 'Escape') {
    e.preventDefault();
    togglePause();
    return;
  }
  const dir = KEYS[e.code];
  if (dir) {
    e.preventDefault();
    turn(dir);
  }
});

// ---------- מגע: החלקה על הלוח ----------
let touchStart = null;
const wrap = document.querySelector('.board-wrap');
wrap.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];
  touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });
wrap.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
wrap.addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  touchStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; // נגיעה, לא החלקה
  turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
});

// ---------- חיצים על המסך ----------
document.querySelectorAll('.dpad-btn').forEach((b) => {
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    turn(b.dataset.dir);
  });
});

// ---------- כללי ----------
window.addEventListener('resize', () => game.resize());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'running') togglePause();
});
