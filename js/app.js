/* app.js: everything you see and click. Draws the board, moves Ginger around it and animates his
   mischief, runs each turn (yours, Ginger's, the computer's), the end-of-game zoomies, the speech
   bubble, Kitten's teaching, the settings menu, and the safety nets (time limits, backup moves,
   the 30-second safety timer and the problem log).
   Uses Chess (lib/chess.js), chooseMove (engine.js), coach (coach.js) and planChaos/isBlocked (chaos.js). */

"use strict";
// ---------- drawings (original ginger tabby) ----------
const CAT_SVG = `
<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
  <path d="M58 64 C74 62 76 46 68 40" fill="none" stroke="#7a4512" stroke-width="7" stroke-linecap="round"/>
  <path d="M58 64 C74 62 76 46 68 40" fill="none" stroke="#e8954a" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="40" cy="58" rx="20" ry="17" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <path d="M32 46 q8 6 16 0" fill="none" stroke="#b5631c" stroke-width="2.5"/>
  <path d="M30 53 q10 6 20 0" fill="none" stroke="#b5631c" stroke-width="2.5"/>
  <ellipse cx="33" cy="72" rx="6" ry="4" fill="#f6c895" stroke="#7a4512" stroke-width="2"/>
  <ellipse cx="47" cy="72" rx="6" ry="4" fill="#f6c895" stroke="#7a4512" stroke-width="2"/>
  <path d="M22 22 L24 4 L36 15 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M58 22 L56 4 L44 15 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M25 17 L26 9 L31 14 Z" fill="#f4b3a6"/>
  <path d="M55 17 L54 9 L49 14 Z" fill="#f4b3a6"/>
  <ellipse cx="40" cy="27" rx="19" ry="16" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <path d="M34 13 l2 6 M40 12 v6 M46 13 l-2 6" stroke="#b5631c" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="32.5" cy="27" rx="3.2" ry="4" fill="#1f1b16"/>
  <ellipse cx="47.5" cy="27" rx="3.2" ry="4" fill="#1f1b16"/>
  <circle cx="33.5" cy="25.6" r="1.1" fill="#fff"/><circle cx="48.5" cy="25.6" r="1.1" fill="#fff"/>
  <path d="M38 32 h4 l-2 2.5 z" fill="#d9665a"/>
  <path d="M40 34.5 q-3 3 -6 1 M40 34.5 q3 3 6 1" fill="none" stroke="#7a4512" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M28 32 h-10 M28 35 l-9 3 M52 32 h10 M52 35 l9 3" stroke="#7a4512" stroke-width="1.2" stroke-linecap="round"/>
</svg>`;

const SLEEP_SVG = `
<svg viewBox="0 0 80 60" xmlns="http://www.w3.org/2000/svg">
  <path d="M14 44 C2 40 4 22 18 24" fill="none" stroke="#7a4512" stroke-width="7" stroke-linecap="round"/>
  <path d="M14 44 C2 40 4 22 18 24" fill="none" stroke="#e8954a" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="38" cy="40" rx="27" ry="16" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <path d="M28 27 q4 8 0 16 M38 25 q4 9 0 18 M48 27 q4 8 0 16" fill="none" stroke="#b5631c" stroke-width="2.4"/>
  <path d="M52 28 L54 14 L62 22 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M68 28 L70 14 L76 24 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="63" cy="36" rx="13" ry="11" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <path d="M56 35 q3 2.5 6 0 M65 35 q3 2.5 6 0" fill="none" stroke="#1f1b16" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M62 40 h3 l-1.5 2 z" fill="#d9665a"/>
  <ellipse cx="46" cy="53" rx="7" ry="3.5" fill="#f6c895" stroke="#7a4512" stroke-width="1.8"/>
</svg>`;

const STRETCH_SVG = `
<svg viewBox="0 0 160 50" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 30 C2 30 2 14 10 10" fill="none" stroke="#7a4512" stroke-width="7" stroke-linecap="round"/>
  <path d="M12 30 C2 30 2 14 10 10" fill="none" stroke="#e8954a" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M20 38 l-10 8 M34 40 l-6 8 M108 40 l6 8 M120 38 l12 7" stroke="#7a4512" stroke-width="7" stroke-linecap="round"/>
  <path d="M20 38 l-10 8 M34 40 l-6 8 M108 40 l6 8 M120 38 l12 7" stroke="#e8954a" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="70" cy="30" rx="58" ry="14" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <path d="M40 18 q4 8 0 16 M55 17 q4 9 0 18 M70 17 q4 9 0 18 M85 17 q4 9 0 18 M100 18 q4 8 0 16" fill="none" stroke="#b5631c" stroke-width="2.4"/>
  <path d="M126 20 L128 6 L136 14 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M146 20 L150 6 L155 16 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="140" cy="27" rx="14" ry="11" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <path d="M132 26 q3 2.5 6 0 M142 26 q3 2.5 6 0" fill="none" stroke="#1f1b16" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M139 31 h3 l-1.5 2 z" fill="#d9665a"/>
</svg>`;

const FACE_SVG = `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <path d="M20 70 L30 -10 L85 40 Z" fill="#e8954a" stroke="#7a4512" stroke-width="5" stroke-linejoin="round"/>
  <path d="M180 70 L170 -10 L115 40 Z" fill="#e8954a" stroke="#7a4512" stroke-width="5" stroke-linejoin="round"/>
  <path d="M35 50 L40 10 L68 38 Z" fill="#f4b3a6"/>
  <path d="M165 50 L160 10 L132 38 Z" fill="#f4b3a6"/>
  <ellipse cx="100" cy="115" rx="98" ry="88" fill="#e8954a" stroke="#7a4512" stroke-width="5"/>
  <path d="M80 35 l6 22 M100 32 v24 M120 35 l-6 22" stroke="#b5631c" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="62" cy="105" rx="20" ry="25" fill="#3d7a3a" stroke="#1f1b16" stroke-width="4"/>
  <ellipse cx="138" cy="105" rx="20" ry="25" fill="#3d7a3a" stroke="#1f1b16" stroke-width="4"/>
  <ellipse cx="62" cy="108" rx="6" ry="20" fill="#1f1b16"/>
  <ellipse cx="138" cy="108" rx="6" ry="20" fill="#1f1b16"/>
  <circle cx="68" cy="94" r="5" fill="#fff"/><circle cx="144" cy="94" r="5" fill="#fff"/>
  <path d="M86 140 h28 l-14 16 z" fill="#d9665a" stroke="#7a4512" stroke-width="3" stroke-linejoin="round"/>
  <path d="M100 156 q-12 14 -26 6 M100 156 q12 14 26 6" fill="none" stroke="#7a4512" stroke-width="4" stroke-linecap="round"/>
  <path d="M60 145 h-55 M60 155 l-50 15 M140 145 h55 M140 155 l50 15" stroke="#7a4512" stroke-width="3" stroke-linecap="round"/>
</svg>`;

const PAW_SVG = `
<svg class="paw" viewBox="0 0 40 40" aria-hidden="true">
  <ellipse cx="20" cy="26" rx="9" ry="8" fill="#c96512"/>
  <ellipse cx="9" cy="16" rx="4" ry="5" fill="#c96512"/>
  <ellipse cx="16" cy="9" rx="4" ry="5" fill="#c96512"/>
  <ellipse cx="24" cy="9" rx="4" ry="5" fill="#c96512"/>
  <ellipse cx="31" cy="16" rx="4" ry="5" fill="#c96512"/>
</svg>`;

// ---------- more drawings of Ginger (same cartoon style) ----------
// Ginger looking innocent: eyes closed, little halo
const INNOCENT_SVG = `
<svg viewBox="0 -10 80 90" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="40" cy="-2" rx="15" ry="4" fill="none" stroke="#e2b007" stroke-width="3"/>
  <path d="M58 64 C74 62 76 46 68 40" fill="none" stroke="#7a4512" stroke-width="7" stroke-linecap="round"/>
  <path d="M58 64 C74 62 76 46 68 40" fill="none" stroke="#e8954a" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="40" cy="58" rx="20" ry="17" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <path d="M32 46 q8 6 16 0" fill="none" stroke="#b5631c" stroke-width="2.5"/>
  <path d="M30 53 q10 6 20 0" fill="none" stroke="#b5631c" stroke-width="2.5"/>
  <ellipse cx="33" cy="72" rx="6" ry="4" fill="#f6c895" stroke="#7a4512" stroke-width="2"/>
  <ellipse cx="47" cy="72" rx="6" ry="4" fill="#f6c895" stroke="#7a4512" stroke-width="2"/>
  <path d="M22 22 L24 4 L36 15 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M58 22 L56 4 L44 15 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M25 17 L26 9 L31 14 Z" fill="#f4b3a6"/>
  <path d="M55 17 L54 9 L49 14 Z" fill="#f4b3a6"/>
  <ellipse cx="40" cy="27" rx="19" ry="16" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <path d="M34 13 l2 6 M40 12 v6 M46 13 l-2 6" stroke="#b5631c" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M28.5 27 q4 4 8 0 M43.5 27 q4 4 8 0" fill="none" stroke="#1f1b16" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M38 32 h4 l-2 2.5 z" fill="#d9665a"/>
  <path d="M40 34.5 q-3 3 -6 1 M40 34.5 q3 3 6 1" fill="none" stroke="#7a4512" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M28 32 h-10 M28 35 l-9 3 M52 32 h10 M52 35 l9 3" stroke="#7a4512" stroke-width="1.2" stroke-linecap="round"/>
</svg>`;

// Ginger in the dark: shadowy shape with glowing eyes
const DARK_SVG = `
<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
  <defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
  <path d="M58 64 C74 62 76 46 68 40" fill="none" stroke="#120d10" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="40" cy="58" rx="20" ry="17" fill="#3a2f35" stroke="#120d10" stroke-width="2.5"/>
  <path d="M22 22 L24 4 L36 15 Z" fill="#3a2f35" stroke="#120d10" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M58 22 L56 4 L44 15 Z" fill="#3a2f35" stroke="#120d10" stroke-width="2.5" stroke-linejoin="round"/>
  <ellipse cx="40" cy="27" rx="19" ry="16" fill="#3a2f35" stroke="#120d10" stroke-width="2.5"/>
  <ellipse cx="32.5" cy="27" rx="5" ry="5.5" fill="#ffe14d" filter="url(#glow)"/>
  <ellipse cx="47.5" cy="27" rx="5" ry="5.5" fill="#ffe14d" filter="url(#glow)"/>
  <ellipse cx="32.5" cy="27" rx="3.4" ry="4.2" fill="#fff36b"/>
  <ellipse cx="47.5" cy="27" rx="3.4" ry="4.2" fill="#fff36b"/>
  <ellipse cx="32.5" cy="27" rx="1" ry="3.4" fill="#1f1b16"/>
  <ellipse cx="47.5" cy="27" rx="1" ry="3.4" fill="#1f1b16"/>
</svg>`;

// Ginger rolled onto his back, paws in the air (holding a stolen piece)
const BACK_SVG = `
<svg viewBox="0 0 80 60" xmlns="http://www.w3.org/2000/svg">
  <path d="M66 44 C78 46 80 30 72 26" fill="none" stroke="#7a4512" stroke-width="7" stroke-linecap="round"/>
  <path d="M66 44 C78 46 80 30 72 26" fill="none" stroke="#e8954a" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M30 34 l-4 -20 M42 33 l2 -21 M52 35 l6 -16 M24 38 l-10 -12" stroke="#7a4512" stroke-width="7" stroke-linecap="round"/>
  <path d="M30 34 l-4 -20 M42 33 l2 -21 M52 35 l6 -16 M24 38 l-10 -12" stroke="#e8954a" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="26" cy="13" rx="4.5" ry="3.5" fill="#f6c895" stroke="#7a4512" stroke-width="1.8"/>
  <ellipse cx="44" cy="11" rx="4.5" ry="3.5" fill="#f6c895" stroke="#7a4512" stroke-width="1.8"/>
  <ellipse cx="58" cy="18" rx="4" ry="3.2" fill="#f6c895" stroke="#7a4512" stroke-width="1.8"/>
  <ellipse cx="14" cy="25" rx="4" ry="3.2" fill="#f6c895" stroke="#7a4512" stroke-width="1.8"/>
  <ellipse cx="44" cy="42" rx="25" ry="13" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <ellipse cx="44" cy="40" rx="15" ry="7" fill="#f6c895"/>
  <path d="M8 38 L2 26 L14 31 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2" stroke-linejoin="round"/>
  <path d="M10 52 L0 58 L6 46 Z" fill="#e8954a" stroke="#7a4512" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="14" cy="44" r="12" fill="#e8954a" stroke="#7a4512" stroke-width="2.5"/>
  <ellipse cx="10" cy="41" rx="2.2" ry="2.8" fill="#1f1b16"/>
  <ellipse cx="16" cy="38" rx="2.2" ry="2.8" fill="#1f1b16"/>
  <path d="M15 46 q3 3 6 0" fill="none" stroke="#7a4512" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

// a small table lamp
const LAMP_SVG = `
<svg viewBox="0 0 40 60" xmlns="http://www.w3.org/2000/svg">
  <circle cx="20" cy="20" r="16" fill="#fff3b0" opacity=".55"/>
  <path d="M8 22 L13 4 H27 L32 22 Z" fill="#f6d36b" stroke="#7a4512" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M20 22 V50" stroke="#7a4512" stroke-width="3"/>
  <ellipse cx="20" cy="53" rx="11" ry="4" fill="#b5631c" stroke="#7a4512" stroke-width="2"/>
</svg>`;

// Unicode chess glyphs; ︎ stops phones turning the pawn into an emoji.
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const NAME = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const TIP = {
  p: "Pawns step forward one square, or two on their very first move. They capture one square diagonally.",
  n: "Knights jump in an L shape: two squares one way, then one to the side. They are the only piece that can hop over others.",
  b: "Bishops glide diagonally as far as they like, until something gets in the way.",
  r: "Rooks slide in straight lines: up, down or sideways.",
  q: "The queen moves like a rook and a bishop together: any straight line or diagonal.",
  k: "The king steps one square in any direction, and is never allowed to move into danger."
};
const FILES = "abcdefgh";
const cap = s => s[0].toUpperCase() + s.slice(1);
const LEVEL_NAME = { kitten: "Kitten", housecat: "House Cat", fluff: "Fluff Master" };
const LEVEL_KIND = { kitten: "Beginner", housecat: "Intermediate", fluff: "Advanced" };
const CHAOS_CHANCE = 0.35;   // chance Ginger causes trouble after a move, when he isn't already busy
const CHAOS_TURNS = 2;       // trouble that stays (sitting, napping, stealing, lights out) lasts one move each

// ---------- settings ----------
// Every time the game is opened or reloaded it starts with these defaults.
// Changes made in the settings menu last until the page is closed or reloaded.
const settings = {
  difficulty: "fluff",                         // "kitten" | "housecat" | "fluff"
  chaosOn: true,                               // House Cat and Fluff Master only
  kittenPaws: true,                            // Kitten: paw prints + highlighted movable pieces
  kittenIdeas: true,                           // Kitten: Ginger's ideas every turn
  showLegal: { housecat: true, fluff: false }, // paw prints when a piece is picked
  allowHints: { housecat: true, fluff: false } // Hint button visible
};

const isKitten = () => settings.difficulty === "kitten";
const chaosActive = () => !isKitten() && settings.chaosOn;
const pawsOn = () => isKitten() ? settings.kittenPaws : settings.showLegal[settings.difficulty];
const hintsAllowed = () => isKitten() || settings.allowHints[settings.difficulty];

// ---------- timing helpers ----------
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const T = ms => reducedMotion ? Math.min(ms, 80) : ms;
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Runs an animation and waits for it, but never longer than it should take.
// (Browsers pause animations when the page is hidden, and a cancelled animation never "finishes".)
function play(el, frames, opts = {}) {
  if (!el) return Promise.resolve();
  let anim;
  try { anim = el.animate(frames, opts); } catch (err) { logProblem("animation", err); return Promise.resolve(); }
  const total = ((opts.duration || 0) * (opts.iterations || 1)) + (opts.delay || 0);
  return Promise.race([anim.finished.then(() => {}, () => {}), sleep(total + 250)]);
}
const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffled = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

// ---------- game state ----------
const game = new Chess();
let selected = null;
let legalFromSelected = [];
let hint = null;             // the suggested move currently glowing
let showIdeasOnce = false;   // ideas asked for with the Hint button this turn
let busy = false;            // animations or the computer's turn are running
let thinking = false;        // the computer is choosing its move
let faceUp = false;          // Ginger's face is covering the board
let ply = 0;                 // moves played this game
let lastMove = null;
let active = null;           // trouble Ginger is causing right now (lap, nap, stretch, steal, lights)
let darkSquares = new Set(); // lamp knocked over
let gameToken = 0;           // changes on New game, so old animations stop
let coachCache = { key: "", data: null };
const chaosLog = [];          // what Ginger has done this session (handy for testing)
let busySince = 0;           // when the current turn started (for the safety timer)

// ---------- problem log ----------
// Anything that goes wrong is written here (and kept on this device), so problems can be tracked down.
const problemLog = (() => { try { return JSON.parse(localStorage.getItem("catChessProblems") || "[]"); } catch { return []; } })();
function logProblem(where, err, extra = {}) {
  const entry = {
    time: new Date().toISOString(), where,
    message: String((err && err.message) || err),
    stack: String((err && err.stack) || "").split("\n").slice(0, 4).join(" | "),
    fen: (() => { try { return game.fen(); } catch { return "?"; } })(),
    level: settings.difficulty, chaos: settings.chaosOn, ginger: active ? active.type : null, ...extra
  };
  problemLog.push(entry);
  while (problemLog.length > 30) problemLog.shift();
  try { localStorage.setItem("catChessProblems", JSON.stringify(problemLog)); } catch { /* storage not available */ }
  console.error("[Cat Chess problem]", entry);
  if (typeof renderProblemNote === "function") renderProblemNote();
}
window.addEventListener("error", e => logProblem("page error", e.error || e.message));
window.addEventListener("unhandledrejection", e => logProblem("unfinished task", e.reason));
let bubble = { title: "", lines: [], chaotic: false, open: true, extra: "" };

const boardEl = document.getElementById("board");
const shellEl = document.getElementById("boardShell");
const layerEl = document.getElementById("layer");
const bannerEl = document.getElementById("banner");
const bubbleEl = document.getElementById("bubble");
const bubbleBody = document.getElementById("bubbleBody");
const avatarEl = document.getElementById("avatar");
const labelEl = document.getElementById("statusLabel");
avatarEl.innerHTML = CAT_SVG;

// ---------- Ginger's speech bubble ----------
function say(title, ...lines) {
  bubble = { title, lines: lines.filter(Boolean), chaotic: false, open: true, extra: "" };
  renderBubble();
}
function sayChaos(title, ...lines) {
  bubble = { title, lines: lines.filter(Boolean), chaotic: true, open: true, extra: "" };
  renderBubble();
}
function quiet() {
  bubble = { title: "", lines: [], chaotic: false, open: false, extra: "" };
  renderBubble();
}
// a short funny line from Ginger (House Cat and Fluff Master)
function quip(text) { if (!isKitten()) sayChaos(text); }

function squarePos(square) {
  return { f: FILES.indexOf(square[0]), r: 8 - Number(square[1]) };
}
function kingSquare(color) {
  for (const row of game.board()) for (const s of row) if (s && s.type === "k" && s.color === color) return s.square;
  return null;
}
function cellPx() { return boardEl.clientWidth / 8; }

// ---------- what Ginger allows ----------
function blocked(m) { return isBlocked(m, active); }
function allowedMoves(square) {
  return game.moves({ square, verbose: true }).filter(m => !blocked(m));
}
function coachNow() {
  const key = game.fen() + JSON.stringify(active);
  if (coachCache.key !== key) {
    const c = coach(game);
    c.movable = [...new Set(allowedMoves().map(m => m.from))];
    c.ideas = c.ideas.filter(i => !blocked(i.move));
    coachCache = { key, data: c };
  }
  return coachCache.data;
}
const playersTurn = () => !busy && !game.isGameOver() && game.turn() === "w";
function ideasVisible() {
  if (!playersTurn()) return false;
  return isKitten() ? (settings.kittenIdeas || showIdeasOnce) : showIdeasOnce;
}

// ---------- drawing the board ----------
function render() {
  boardEl.innerHTML = "";
  const checkSq = game.isCheck() ? kingSquare(game.turn()) : null;
  const targets = new Map(legalFromSelected.map(m => [m.to, m]));
  const movableSet = new Set(isKitten() && settings.kittenPaws && playersTurn() ? coachNow().movable : []);
  const stolenSq = active && active.type === "steal" ? active.square : null;
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sqName = FILES[f] + (8 - r);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sq " + ((r + f) % 2 === 0 ? "light" : "dark");
      if (darkSquares.has(sqName)) btn.classList.add("lightsout");
      if (lastMove && (lastMove.from === sqName || lastMove.to === sqName)) btn.classList.add("last");
      if (stolenSq === sqName) btn.classList.add("reserved");
      if (selected === sqName) btn.classList.add("selected");
      if (checkSq === sqName) btn.classList.add("incheck");
      if (!selected && movableSet.has(sqName)) btn.classList.add("movable");
      if (hint && hint.to === sqName && selected === hint.from) btn.classList.add("hint");
      btn.dataset.sq = sqName;
      const piece = game.get(sqName);
      let label = sqName + (piece ? `, ${piece.color === "w" ? "white" : "black"} ${NAME[piece.type]}` : ", empty");
      if (stolenSq === sqName) label = sqName + ", Ginger has stolen this piece";
      if (darkSquares.has(sqName)) label = sqName + ", in the dark";
      btn.setAttribute("aria-label", label);
      if (piece) {
        const span = document.createElement("span");
        span.className = "piece " + piece.color;
        span.textContent = GLYPH[piece.type] + "︎";
        btn.appendChild(span);
      }
      if (pawsOn() && targets.has(sqName)) {
        const m = targets.get(sqName);
        if (m.captured) { const ring = document.createElement("span"); ring.className = "ring"; btn.appendChild(ring); }
        else btn.insertAdjacentHTML("beforeend", PAW_SVG);
      }
      if (r === 7) btn.insertAdjacentHTML("beforeend", `<span class="coord file">${FILES[f]}</span>`);
      if (f === 0) btn.insertAdjacentHTML("beforeend", `<span class="coord rank">${8 - r}</span>`);
      btn.addEventListener("click", () => onSquare(sqName));
      boardEl.appendChild(btn);
    }
  }
  renderLabel();
  renderBubble();
  renderActions();
}
const pieceEl = sq => boardEl.querySelector(`[data-sq="${sq}"] .piece`);

function renderLabel() {
  const lvl = `<b>${LEVEL_NAME[settings.difficulty]}</b>`;
  let text;
  if (isKitten()) text = `${lvl} · ${LEVEL_KIND.kitten}`;
  else text = `${lvl} · <span class="${settings.chaosOn ? "on" : ""}">Chaos: ${settings.chaosOn ? "ON" : "OFF"}</span>`;
  if (thinking && !faceUp) text += " · thinking…";
  labelEl.innerHTML = `<span class="txt">${text}</span><span class="chev" aria-hidden="true">▾</span>`;
  labelEl.setAttribute("aria-label", labelEl.textContent.replace("▾", "").trim() + ". Change settings");
}

function ideasHtml() {
  if (!ideasVisible()) return "";
  const c = coachNow();
  let html = c.warnings.map(w => `<p class="warn">${w}</p>`).join("");
  if (c.ideas.length) {
    html += `<div class="chips" role="group" aria-label="Ginger's ideas">` + c.ideas.map((i, n) =>
      `<button type="button" class="chip" data-n="${n}" aria-pressed="${hint && hint.from === i.move.from && hint.to === i.move.to}" aria-label="${cap(NAME[i.move.piece])} from ${i.move.from} to ${i.move.to}"><span class="g" aria-hidden="true">${GLYPH[i.move.piece]}︎</span> ${i.move.from} → ${i.move.to}</button>`).join("") + `</div>`;
  } else {
    html += `<p>No big ideas this turn. Keep your pieces protected and check nothing can be captured for free.</p>`;
  }
  return html;
}

function renderBubble() {
  const ideas = ideasHtml();
  const hasText = bubble.title || bubble.lines.length;
  const show = bubble.open && (hasText || ideas || bubble.extra);
  bubbleEl.hidden = !show;
  bubbleEl.classList.toggle("chaotic", !!bubble.chaotic);
  avatarEl.querySelector(".badge")?.remove();
  if (!show && (hasText || ideas)) avatarEl.insertAdjacentHTML("beforeend", `<span class="badge" aria-hidden="true">!</span>`);
  if (!show) return;
  let html = bubble.title ? `<p class="title">${bubble.title}</p>` : "";
  html += bubble.lines.map(l => `<p>${l}</p>`).join("");
  if (ideas && !bubble.title && !bubble.lines.length) html += `<p class="title">My ideas</p>`;
  html += ideas + (bubble.extra || "");
  bubbleBody.innerHTML = html;
  bubbleBody.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => pickIdea(Number(b.dataset.n))));
  bubbleBody.querySelector(".play-again")?.addEventListener("click", newGame);
}

function renderActions() {
  const hintBtn = document.getElementById("hintBtn");
  const undoBtn = document.getElementById("undoBtn");
  hintBtn.hidden = !hintsAllowed() || game.isGameOver();
  hintBtn.disabled = !playersTurn();
  undoBtn.hidden = !isKitten() || game.isGameOver();
  undoBtn.disabled = busy || ply === 0;
  avatarEl.classList.toggle("thinking", thinking && !faceUp);
}

function pickIdea(n) {
  const i = coachNow().ideas[n];
  if (!i) return;
  hint = i.move;
  selected = i.move.from;
  legalFromSelected = allowedMoves(selected);
  say(`${cap(NAME[i.move.piece])} to ${i.move.to}?`, i.reason, isKitten() ? `The ${i.move.to} square is glowing. Tap it to play this move, or choose your own.` : "");
  if (isKitten()) perchOn(selected);
  render();
}

// =====================================================================
// GINGER ON THE BOARD
// =====================================================================
const cat = { sq: "e4", pose: "sit", held: null, el: document.createElement("div") };
cat.el.className = "gcat sit";
cat.el.setAttribute("aria-hidden", "true");
layerEl.appendChild(cat.el);

const POSE_SVG = { sit: () => CAT_SVG, perch: () => CAT_SVG, lap: () => CAT_SVG, innocent: () => INNOCENT_SVG,
  lie: () => SLEEP_SVG, stretch: () => STRETCH_SVG, back: () => BACK_SVG, dark: () => DARK_SVG };

function setPose(pose, held = cat.held) {
  cat.pose = pose; cat.held = held;
  const walking = cat.el.classList.contains("walking");
  cat.el.className = "gcat " + pose + (walking ? " walking" : "");
  let html = `<div class="body">${POSE_SVG[pose]()}</div>`;
  if (pose === "lie" || pose === "stretch") html += `<span class="zzz">z z z</span>`;
  if (held) html += `<span class="held piece ${held.color}">${GLYPH[held.type]}︎</span>`;
  cat.el.innerHTML = html;
}
function placeCat(sq) {
  const { f, r } = squarePos(sq);
  cat.el.style.left = f * 12.5 + "%";
  cat.el.style.top = r * 12.5 + "%";
  cat.sq = sq;
}
async function walkTo(sq, speed = 1) {
  const a = squarePos(cat.sq), b = squarePos(sq);
  const dist = Math.max(Math.abs(a.f - b.f), Math.abs(a.r - b.r));
  if (["lie", "stretch", "back", "lap", "innocent", "dark"].includes(cat.pose)) setPose("sit");
  if (!dist) return;
  const dur = T((220 + 110 * dist) / speed);
  cat.el.style.transitionDuration = dur + "ms";
  cat.el.classList.toggle("left", b.f < a.f);
  cat.el.classList.add("walking");
  placeCat(sq);
  await sleep(dur);
  cat.el.classList.remove("walking");
}
// Kitten: Ginger hops onto the piece you picked
function perchOn(sq) {
  setPose("perch");
  walkTo(sq, 2).then(() => { if (selected === sq) setPose("perch"); });
}
function shakeCat() {
  cat.el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8%)" }, { transform: "translateX(8%)" }, { transform: "translateX(0)" }], { duration: T(260), iterations: 2 });
}
function freeSquares() {
  const out = [];
  for (const f of FILES) for (let r = 1; r <= 8; r++) if (!game.get(f + r)) out.push(f + r);
  return out;
}
const near = (a, b) => { const p = squarePos(a), q = squarePos(b); return Math.max(Math.abs(p.f - q.f), Math.abs(p.r - q.r)); };

// after a move with no mischief: Ginger wanders, sits, lies down, stretches or looks innocent
async function wander() {
  const empties = freeSquares();
  const here = cat.sq;
  const mustMove = !!game.get(here);
  if (!mustMove && Math.random() < 0.12) { setPose(pickOne(["sit", "innocent", "lie"])); return; }
  const close = empties.filter(s => near(s, here) <= 3 && s !== here);
  const target = pickOne(close.length ? close : empties);
  if (!target) return;
  await walkTo(target);
  if (isKitten()) { setPose(pickOne(["sit", "sit", "innocent"])); return; }
  const roll = Math.random();
  const right = FILES[FILES.indexOf(target[0]) + 1] + target[1];
  if (roll < 0.4) setPose("sit");
  else if (roll < 0.6) setPose("innocent");
  else if (roll < 0.85) setPose("lie");
  else if (FILES.indexOf(target[0]) < 7 && !game.get(right)) setPose("stretch");
  else setPose("sit");
}

// ---------- animations of pieces ----------
// slide a piece glyph across the board (used for the computer's move)
async function animateMove(mv) {
  const ghosts = [];
  const slide = (from, to, color, type) => {
    const dest = pieceEl(to);
    if (dest) dest.style.visibility = "hidden";
    const g = document.createElement("div");
    g.className = "ghost";
    g.innerHTML = `<span class="piece ${color}">${GLYPH[type]}︎</span>`;
    const a = squarePos(from), b = squarePos(to);
    g.style.left = a.f * 12.5 + "%"; g.style.top = a.r * 12.5 + "%";
    layerEl.appendChild(g);
    const anim = g.animate([{ transform: "translate(0,0)" }, { transform: `translate(${(b.f - a.f) * 100}%, ${(b.r - a.r) * 100}%)` }],
      { duration: T(380), easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    ghosts.push({ g, dest, anim });
  };
  if (mv.captured) {
    // the captured piece pops and spins away so the capture is obvious
    const c = document.createElement("div");
    c.className = "ghost";
    const capSq = mv.flags.includes("e") ? mv.to[0] + mv.from[1] : mv.to;
    const p = squarePos(capSq);
    c.style.left = p.f * 12.5 + "%"; c.style.top = p.r * 12.5 + "%";
    c.innerHTML = `<span class="piece ${mv.color === "w" ? "b" : "w"}">${GLYPH[mv.captured]}︎</span><span class="poof" aria-hidden="true"></span>`;
    layerEl.appendChild(c);
    play(c, [{ transform: "scale(1) rotate(0)", opacity: 1 }, { transform: "scale(1.5) rotate(25deg)", opacity: 0 }],
      { duration: T(520), delay: T(260), easing: "ease-out", fill: "forwards" }).then(() => c.remove());
  }
  slide(mv.from, mv.to, mv.color, mv.promotion || mv.piece);
  if (mv.flags.includes("k")) slide("h" + mv.from[1], "f" + mv.from[1], mv.color, "r");
  if (mv.flags.includes("q")) slide("a" + mv.from[1], "d" + mv.from[1], mv.color, "r");
  await sleep(T(400));
  for (const { g, dest } of ghosts) { if (dest) dest.style.visibility = ""; g.remove(); }
  const destBtn = boardEl.querySelector(`[data-sq="${mv.to}"]`);
  destBtn?.classList.add("arrived");
}

// Ginger's paw reaches out from his square towards a target square, tapping it `taps` times
async function pawReach(fromSq, toSq, taps, onTap) {
  const cell = cellPx();
  const a = squarePos(fromSq), b = squarePos(toSq);
  const ax = (a.f + 0.5) * cell, ay = (a.r + 0.62) * cell;
  const bx = (b.f + 0.5) * cell, by = (b.r + 0.5) * cell;
  const len = Math.max(cell * 0.4, Math.hypot(bx - ax, by - ay) - cell * 0.22);
  const ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
  const arm = document.createElement("div");
  arm.className = "arm";
  arm.style.left = ax + "px"; arm.style.top = ay + "px";
  arm.style.width = len + "px"; arm.style.height = cell * 0.2 + "px";
  arm.style.marginTop = -cell * 0.1 + "px";
  arm.innerHTML = `<span class="pawtip"></span>`;
  layerEl.appendChild(arm);
  const rot = `rotate(${ang}deg)`;
  await play(arm, [{ transform: `${rot} scaleX(0)` }, { transform: `${rot} scaleX(1)` }], { duration: T(260), easing: "ease-out", fill: "forwards" });
  for (let i = 0; i < taps; i++) {
    const last = i === taps - 1;
    await play(arm, [{ transform: `${rot} scaleX(1)` }, { transform: `${rot} scaleX(.78)` }, { transform: `${rot} scaleX(${last ? 1.12 : 1})` }],
      { duration: T(last ? 200 : 170), fill: "forwards" });
    if (onTap) await onTap(i, last);
  }
  await play(arm, [{ transform: `${rot} scaleX(1)` }, { transform: `${rot} scaleX(0)` }], { duration: T(220), easing: "ease-in", fill: "forwards" });
  arm.remove();
}

function wobble(el, strength = 1) {
  if (!el) return Promise.resolve();
  return play(el, [{ transform: "rotate(0)" }, { transform: `rotate(${-14 * strength}deg) translateX(-4%)` }, { transform: `rotate(${10 * strength}deg) translateX(3%)` }, { transform: "rotate(0)" }],
    { duration: T(220) });
}
// a piece tumbles from one square to another
function tumble(el, fromSq, toSq) {
  if (!el) return Promise.resolve();
  const cell = cellPx(), a = squarePos(fromSq), b = squarePos(toSq);
  const dx = (b.f - a.f) * cell, dy = (b.r - a.r) * cell;
  el.style.position = "relative"; el.style.zIndex = 6;
  return play(el, [{ transform: "translate(0,0) rotate(0)" }, { transform: `translate(${dx * .6}px, ${dy * .6 - cell * .25}px) rotate(200deg)` }, { transform: `translate(${dx}px, ${dy}px) rotate(360deg)` }],
    { duration: T(480), easing: "ease-out", fill: "forwards" });
}
// a square next to `sq` for Ginger to stand on, preferring the side away from `awayFrom`
function standBeside(sq, awayFrom) {
  const p = squarePos(sq);
  const opts = [];
  for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
    if (!df && !dr) continue;
    const f = p.f + df, r = p.r + dr;
    if (f < 0 || f > 7 || r < 0 || r > 7) continue;
    const s = FILES[f] + (8 - r);
    let score = game.get(s) ? 0 : 2;
    if (awayFrom) { const q = squarePos(awayFrom); score += (Math.abs(q.f - f) + Math.abs(q.r - r)) / 2; }
    opts.push([score + Math.random() * 0.5, s]);
  }
  return opts.sort((x, y) => y[0] - x[0])[0][1];
}

// ---------- each kind of mischief, shown on the board ----------
async function doLap(ev) {
  await walkTo(ev.square);
  setPose("lap");
  quip(pickOne(["Comfy.", "This seat is taken.", "Mine."]));
}
async function doNap(ev) {
  await walkTo(ev.square);
  setPose("lie");
  quip(pickOne(["Zzz.", "Nap time.", "Do not disturb."]));
}
async function doStretch(ev) {
  await walkTo(ev.squares[0]);
  setPose("stretch");
  quip(pickOne(["Big stretch.", "Mmmrrrp.", "Zzz."]));
}
async function doSteal(ev) {
  await walkTo(standBeside(ev.square));
  await pawReach(cat.sq, ev.square, 2, (i) => wobble(pieceEl(ev.square)));
  // grab it
  const held = { type: ev.piece, color: ev.color };
  active = { ...ev, until: ply + CHAOS_TURNS };
  render();
  await walkTo(ev.square);
  setPose("sit", held);
  await sleep(T(250));
  await walkTo(ev.lieSquare);
  setPose("back", held);
  quip(pickOne(["Mine now.", "Finders keepers.", "*bats it around*"]));
}
async function doSwipe(ev) {
  const stand = standBeside(ev.from, ev.to);
  await walkTo(stand);
  setPose("sit");
  const el = pieceEl(ev.from);
  await pawReach(stand, ev.from, 3, async (i, last) => { if (last) await tumble(el, ev.from, ev.to); else await wobble(el, 0.6 + i * 0.4); });
  game.load(ev.fen);
  render();
  quip(pickOne(["Tap. Tap. Tap. Oops.", "It fell.", "Boop."]));
}
async function doSwap(ev) {
  await walkTo(standBeside(ev.from));
  const ea = pieceEl(ev.from), eb = pieceEl(ev.to);
  const cell = cellPx(), a = squarePos(ev.from), b = squarePos(ev.to);
  const dx = (b.f - a.f) * cell, dy = (b.r - a.r) * cell;
  // Ginger zooms straight through both squares and the pieces fly past each other
  const zoom = walkTo(standBeside(ev.to, ev.from), 3);
  for (const [el, sx, sy] of [[ea, dx, dy], [eb, -dx, -dy]]) {
    if (!el) continue;
    el.style.position = "relative"; el.style.zIndex = 6;
    el.animate([{ transform: "translate(0,0) rotate(0)" }, { transform: `translate(${sx / 2}px, ${sy / 2 - cell * .45}px) rotate(180deg)` }, { transform: `translate(${sx}px, ${sy}px) rotate(360deg)` }],
      { duration: T(520), easing: "ease-in-out", fill: "forwards" });
  }
  await Promise.all([zoom, sleep(T(540))]);
  game.load(ev.fen);
  render();
  quip(pickOne(["Zoom!", "Nyoom.", "What? I didn't touch them."]));
}

// the lamp: appears at the edge, Ginger nudges it, it wobbles and falls, the lights flicker and go out
async function doLights() {
  const half = pickOne(["top", "bottom", "left", "right"]);
  const inHalf = s => { const f = FILES.indexOf(s[0]), r = Number(s[1]);
    return (half === "top" && r >= 5) || (half === "bottom" && r <= 4) || (half === "left" && f <= 3) || (half === "right" && f >= 4); };
  // the lamp stands on an edge square of the half that will go dark
  const edges = { top: ["a8", "h8", "d8", "e8"], bottom: ["a1", "h1", "d1", "e1"], left: ["a4", "a5", "a8", "a1"], right: ["h4", "h5", "h8", "h1"] }[half];
  const lampSq = edges.find(s => !game.get(s)) || edges[0];
  const lamp = document.createElement("div");
  lamp.className = "lamp";
  const p = squarePos(lampSq);
  lamp.style.left = p.f * 12.5 + "%"; lamp.style.top = p.r * 12.5 + "%";
  lamp.innerHTML = LAMP_SVG;
  layerEl.appendChild(lamp);
  await play(lamp, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: T(350), easing: "ease-out", fill: "forwards" });
  const stand = standBeside(lampSq);
  await walkTo(stand);
  setPose("sit");
  const dir = squarePos(stand).f <= p.f ? 1 : -1; // falls away from Ginger
  await pawReach(stand, lampSq, 1, () => play(lamp, 
    [{ transform: "rotate(0)" }, { transform: `rotate(${12 * dir}deg)` }, { transform: `rotate(${-9 * dir}deg)` }, { transform: `rotate(${7 * dir}deg)` }],
    { duration: T(520), fill: "forwards" }));
  await play(lamp, [{ transform: `rotate(${7 * dir}deg)` }, { transform: `rotate(${92 * dir}deg) translateY(10%)` }],
    { duration: T(320), easing: "cubic-bezier(.5,0,1,1)", fill: "forwards" });
  const crash = document.createElement("div");
  crash.className = "crash";
  crash.textContent = "CRASH!";
  crash.style.left = p.f * 12.5 + "%"; crash.style.top = p.r * 12.5 + "%";
  layerEl.appendChild(crash);
  play(crash, [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: .3 }, { transform: "scale(1)", opacity: 0 }], { duration: T(900), fill: "forwards" }).then(() => crash.remove());
  // lights flicker, then go out on that half
  await play(boardEl, [{ filter: "brightness(1)" }, { filter: "brightness(.35)" }, { filter: "brightness(1)" }, { filter: "brightness(.25)" }, { filter: "brightness(.9)" }, { filter: "brightness(.3)" }, { filter: "brightness(1)" }],
    { duration: T(700) });
  darkSquares = new Set();
  for (const f of FILES) for (let r = 1; r <= 8; r++) if (inHalf(f + r)) darkSquares.add(f + r);
  active = { type: "lights", half, lampSq, until: ply + CHAOS_TURNS };
  render();
  if (darkSquares.has(cat.sq)) setPose("dark"); else setPose("innocent");
}

// =====================================================================
// GINGER'S TURN: happens after every move
// =====================================================================
async function startChaos(nextMover) {
  const kinds = ["lap", "nap", "stretch", "steal", "swipe", "swap", "lights"];
  if (nextMover === "b") kinds.push("face"); // the face hides the computer's move from you
  for (const kind of shuffled(kinds)) {
    if (kind === "face") { chaosLog.push({ type: "face", color: null, ply }); return { face: true }; }
    if (kind === "lights") { if (game.isCheck()) continue; chaosLog.push({ type: "lights", color: null, ply }); await doLights(); return { done: true }; }
    const first = Math.random() < 0.5 ? "w" : "b";
    const ev = planChaos(game, kind, first, Chess) || planChaos(game, kind, first === "w" ? "b" : "w", Chess);
    if (!ev) continue;
    chaosLog.push({ type: ev.type, color: ev.color || null, ply });
    if (kind === "lap" || kind === "nap" || kind === "stretch") active = { ...ev, until: ply + CHAOS_TURNS };
    render();
    if (kind === "lap") await doLap(ev);
    else if (kind === "nap") await doNap(ev);
    else if (kind === "stretch") await doStretch(ev);
    else if (kind === "steal") await doSteal(ev);
    else if (kind === "swipe") await doSwipe(ev);
    else if (kind === "swap") await doSwap(ev);
    return { done: true };
  }
  return null;
}

// Ginger gets bored and stops what he's doing
async function endChaos(instant = false) {
  const ev = active;
  if (!ev) return;
  if (ev.type === "steal") {
    const held = cat.held;
    active = null;
    if (instant) { setPose("sit", null); render(); return; }
    setPose("sit", held);
    await walkTo(standBeside(ev.square));
    await pawReach(cat.sq, ev.square, 1);
    setPose("sit", null);
    render();
    wobble(pieceEl(ev.square));
    quip(pickOne(["Fine. Have it back.", "Boring now.", "*drops it*"]));
    await sleep(T(200));
    return;
  }
  if (ev.type === "lights") {
    active = null;
    darkSquares = new Set();
    render();
    if (!instant) boardEl.animate([{ filter: "brightness(.3)" }, { filter: "brightness(1)" }], { duration: T(500) });
    const lamp = layerEl.querySelector(".lamp");
    if (lamp) { if (instant) lamp.remove(); else play(lamp, [{ opacity: 1 }, { opacity: 0 }], { duration: T(400), fill: "forwards" }).then(() => lamp.remove()); }
    setPose("sit");
    return;
  }
  active = null;
  render();
  setPose("sit");
  if (!instant && game.get(cat.sq)) await walkTo(standBeside(cat.sq));
}

// if Ginger has left the player to move with nothing they're allowed to do, he gets bored and moves
async function ensurePlayable() {
  if (!active) return;
  const all = game.moves({ verbose: true });
  if (all.length && !all.some(m => !blocked(m))) await endChaos();
}

async function gingerTurn(nextMover) {
  if (active && ply >= active.until) await endChaos();
  if (active) return null; // still busy being a cat
  if (chaosActive() && game.moveNumber() >= 2 && Math.random() < CHAOS_CHANCE) {
    const r = await startChaos(nextMover);
    if (r) return r;
  }
  await wander();
  return null;
}

// ---------- the face against the screen ----------
async function faceIn() {
  faceUp = true;
  const face = document.createElement("div");
  face.className = "face";
  face.setAttribute("aria-label", "Ginger's face is pressed against the screen");
  face.innerHTML = FACE_SVG;
  shellEl.appendChild(face);
  cat.el.style.opacity = "0";
  renderLabel();
  await sleep(T(350));
}
async function faceOut() {
  const face = shellEl.querySelector(".face");
  if (face) { face.classList.add("leaving"); await sleep(T(450)); face.remove(); }
  faceUp = false;
  placeCat(pickOne(freeSquares()));
  setPose("innocent");
  cat.el.style.opacity = "";
  quip(pickOne(["Did I miss something?", "Hello.", "What did it do? No idea."]));
}

// =====================================================================
// THE COMPUTER'S BRAIN, IN A BACKGROUND WORKER
// The computer thinks in a separate "worker" so the page stays responsive.
// If the worker can't start, takes too long, or fails, the game uses a backup move instead.
// =====================================================================
const engine = (() => {
  let worker = null, broken = false, failures = 0, nextId = 0;
  const pending = new Map();
  function start() {
    try {
      const src = `${__chessLib.toString()}\n${__engineLib.toString()}\nconst Chess = __chessLib();\nconst { chooseMove } = __engineLib();\n` +
        `onmessage = e => { const { id, fen, level, allowed, seen } = e.data;\n` +
        `  try { const g = new Chess(fen); const ok = new Set(allowed);\n` +
        `    const m = chooseMove(g, level, (f, t) => ok.has(f + t), new Set(seen.map(s => BigInt(s))));\n` +
        `    postMessage({ id, move: m }); }\n` +
        `  catch (err) { postMessage({ id, error: String((err && err.stack) || err) }); } };`;
      const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
      worker = new Worker(url);
      worker.onmessage = e => {
        const p = pending.get(e.data.id);
        if (!p) return;
        pending.delete(e.data.id);
        if (e.data.error) p.reject(new Error(e.data.error)); else p.resolve(e.data.move);
      };
      worker.onerror = e => { if (e.preventDefault) e.preventDefault(); fail("engine worker error: " + (e.message || "could not run")); };
    } catch (err) { worker = null; broken = true; logProblem("starting the computer's background worker", err); }
  }
  function fail(reason) {
    failures++;
    logProblem("computer's background worker", reason, { failures });
    try { if (worker) worker.terminate(); } catch { /* already gone */ }
    worker = null;
    for (const p of pending.values()) p.reject(new Error(reason));
    pending.clear();
    if (failures >= 3) broken = true; // stop trying; think on the page instead
  }
  return {
    available() { if (!worker && !broken) start(); return !!worker; },
    ask(fen, level, allowed, seen, timeoutMs) {
      if (!this.available()) return Promise.reject(new Error("worker not available"));
      const id = ++nextId;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => { if (pending.has(id)) fail(`the computer took longer than ${timeoutMs / 1000} seconds`); }, timeoutMs);
        pending.set(id, { resolve: m => { clearTimeout(timer); resolve(m); }, reject: e => { clearTimeout(timer); reject(e); } });
        worker.postMessage({ id, fen, level, allowed, seen });
      });
    }
  };
})();

// works out the computer's move; always returns a legal move that Ginger allows
async function computeComputerMove() {
  const legal = game.moves({ verbose: true });
  let allowed = legal.filter(m => !blocked(m));
  if (!allowed.length) {
    logProblem("Ginger was blocking every computer move", "he stopped early");
    await endChaos(true);
    allowed = legal;
  }
  const keys = allowed.map(m => m.from + m.to);
  const ok = new Set(keys);
  const isOk = mv => !!mv && ok.has(mv.from + mv.to);
  const level = settings.difficulty;
  let seenList = [];
  try { seenList = game._positionCount ? [...game._positionCount.keys()].map(String) : []; } catch { /* not needed */ }
  let mv = null;
  if (engine.available()) {
    try {
      mv = await engine.ask(game.fen(), level, keys, seenList, { kitten: 4000, housecat: 6000, fluff: 9000 }[level]);
      if (!isOk(mv)) { if (mv) logProblem("the computer suggested a move Ginger doesn't allow", JSON.stringify(mv)); mv = null; }
    } catch (err) { logProblem("computer's move", err); }
  } else {
    // no background worker on this device: think on the page (it may pause briefly)
    try { mv = chooseMove(game, level, (f, t) => ok.has(f + t)); if (!isOk(mv)) mv = null; }
    catch (err) { logProblem("computer's move (on the page)", err); }
  }
  if (!mv) mv = backupMove(allowed, ok);
  return mv;
}
// a quick, simple move that is always legal: used if the computer's normal thinking fails
function backupMove(allowed, ok) {
  try {
    const mv = chooseMove(game, "kitten", (f, t) => ok.has(f + t));
    if (mv && ok.has(mv.from + mv.to)) return mv;
  } catch (err) { logProblem("backup move", err); }
  const r = pickOne(allowed);
  return { from: r.from, to: r.to, promotion: r.promotion };
}

// =====================================================================
// TURNS
// =====================================================================
function explainPiece(sq, piece, moves) {
  const name = NAME[piece.type];
  if (!isKitten()) return;
  if (!moves.length) {
    if (game.isCheck()) {
      return say("Your king is in check!", `This ${name} can't help right now. In check, you must make your king safe: move it, block the attack, or capture the attacker.`);
    }
    const pseudo = game["_moves"]({ legal: false, square: sq });
    if (pseudo.length) {
      return say(`This ${name} is pinned`, `It's standing between your king and an enemy piece. If it moved, your king would be under attack, and that's never allowed.`);
    }
    return say(`This ${name} is stuck`, `Other pieces are in the way, so it has nowhere to go yet.`, TIP[piece.type]);
  }
  if (!settings.kittenPaws) return say(`Your ${name}`, TIP[piece.type]);
  const captures = moves.filter(m => m.captured).length;
  const quietMoves = moves.length - captures;
  const pawText = quietMoves ? `Paw prints show the ${quietMoves === 1 ? "one square" : quietMoves + " squares"} it can move to` : "";
  const ringText = captures ? `circles show ${captures === 1 ? "a piece" : captures + " pieces"} it can capture` : "";
  const lines = [TIP[piece.type]];
  lines.push((pawText && ringText ? `${pawText}, and ${ringText}` : pawText || cap(ringText)) + ".");
  if (moves.some(m => m.flags.includes("k") || m.flags.includes("q"))) lines.push("Special move: you can <b>castle</b>! Move your king two squares toward a rook and the rook jumps over to its other side.");
  if (moves.some(m => m.flags.includes("e"))) lines.push("Special move: <b>en passant</b>. That pawn just rushed two squares past you, so you can capture it as if it had moved one.");
  if (moves.some(m => m.flags.includes("p"))) lines.push("This pawn is about to reach the far side. When it gets there it becomes a queen!");
  if (game.isCheck()) lines.push("You're in check, so I'm only showing moves that keep your king safe.");
  say(`Your ${name} on ${sq}`, ...lines);
}

function onSquare(sq) {
  if (busy || game.isGameOver()) return;
  const piece = game.get(sq);

  if (selected && legalFromSelected.some(m => m.to === sq)) {
    const mv = game.move({ from: selected, to: sq, promotion: "q" });
    ply++;
    lastMove = mv;
    selected = null; legalFromSelected = []; hint = null; showIdeasOnce = false;
    if (isKitten()) say("Nice move!", `You moved your ${NAME[mv.piece]} to ${mv.to}.` + (mv.captured ? ` You captured a ${NAME[mv.captured]}!` : ""));
    else quiet();
    render();
    runTurn();
    return;
  }

  // Ginger won't let you: the move is legal, but he's in the way
  if (selected && game.moves({ square: selected, verbose: true }).some(m => m.to === sq)) {
    shakeCat();
    return quip(pickOne(["Hsss!", "No.", "I'm sitting here."]));
  }
  if (piece && piece.color === "w" && active && active.heldFrom && active.heldFrom.includes(sq)) {
    shakeCat();
    selected = null; legalFromSelected = []; render();
    return quip(pickOne(["Hsss! Mine.", "No.", "Mrrrow."]));
  }

  if (piece && piece.color === "w") {
    if (selected === sq) { selected = null; legalFromSelected = []; hint = null; render(); return; }
    selected = sq;
    if (hint && hint.from !== sq) hint = null;
    legalFromSelected = allowedMoves(sq);
    explainPiece(sq, piece, legalFromSelected);
    if (isKitten()) perchOn(sq);
    render();
    return;
  }

  if (!isKitten()) { if (selected) { selected = null; legalFromSelected = []; hint = null; render(); } return; }

  if (piece && piece.color === "b") {
    if (selected) return say("You can't move there", `That's the computer's ${NAME[piece.type]}, but your piece can't reach it from where it is.` + (settings.kittenPaws ? " Try a paw print or a circle." : ""));
    return say("That one's not yours", `That's the computer's ${NAME[piece.type]}. You play the white pieces.`);
  }
  if (selected) {
    say("Not there", settings.kittenPaws ? "That square doesn't have a paw print, so it isn't a legal move. Pick a paw print, or tap a different piece." : "That isn't a legal move for this piece. Try another square.");
  }
}

// tidy away anything half-finished on the board (used when something goes wrong)
function cleanUpScene() {
  layerEl.querySelectorAll(".ghost, .arm, .crash").forEach(e => e.remove());
  shellEl.querySelector(".face")?.remove();
  faceUp = false; thinking = false;
  cat.el.style.opacity = "";
  cat.el.classList.remove("walking", "zoom");
  boardEl.style.filter = "";
}
// runs one of Ginger's steps; if it fails, log it, tidy up and carry on without him
async function gingerStep(name, fn) {
  try { return await fn(); }
  catch (err) {
    logProblem(name, err);
    cleanUpScene();
    if (active) await endChaos(true);
    setPose("sit", null);
    return null;
  }
}

// your move is done: Ginger's turn, the computer's turn, Ginger's turn again, then back to you
async function runTurn() {
  const token = gameToken;
  busy = true; busySince = Date.now(); render();
  try { await turnSteps(token); }
  catch (err) { logProblem("computer's turn", err); recover(token); }
}

// if a turn goes wrong or gets stuck, the game recovers: Ginger stops, the computer moves, and you carry on
function recover(token) {
  if (token !== gameToken) return;
  cleanUpScene();
  if (active) endChaos(true);
  try {
    if (!game.isGameOver() && game.turn() === "b") {
      const legal = game.moves({ verbose: true });
      const mv = game.move(backupMove(legal, new Set(legal.map(m => m.from + m.to))));
      ply++; lastMove = mv;
    }
  } catch (err) { logProblem("recovering a stuck turn", err); }
  busy = false;
  say("Oops!", "Ginger knocked something over. The game carries on.");
  render();
  if (game.isGameOver()) finish(token);
}

// a safety timer: if a turn is ever stuck for 30 seconds, recover automatically
setInterval(() => {
  if (busy && !game.isGameOver() && busySince && Date.now() - busySince > 30000) {
    logProblem("safety timer", "a turn was stuck for 30 seconds", { thinking, faceUp });
    gameToken++;
    recover(gameToken);
  }
}, 3000);

async function turnSteps(token) {
  if (game.isGameOver()) return finish(token);
  const r = await gingerStep("Ginger after your move", () => gingerTurn("b"));
  if (token !== gameToken) return;
  await gingerStep("checking Ginger left the computer a move", ensurePlayable);
  if (game.isGameOver()) return finish(token);

  if (r && r.face) await gingerStep("Ginger's face", faceIn);
  thinking = true; renderLabel(); renderActions();
  await sleep(60); // let the screen update before the computer thinks
  if (token !== gameToken) return;
  const choice = await computeComputerMove();
  if (token !== gameToken) return;
  const mv = game.move(choice);
  ply++;
  thinking = false;
  if (r && r.face && faceUp) {
    lastMove = null;
    render();
    await sleep(T(900));
    await gingerStep("Ginger's face going away", faceOut);
  } else {
    lastMove = mv;
    render();
    await gingerStep("showing the computer's move", () => animateMove(mv));
  }
  if (token !== gameToken) return;
  if (isKitten()) {
    const lines = [`The computer moved its ${NAME[mv.piece]} from ${mv.from} to ${mv.to}.`];
    if (mv.captured) lines.push(`It captured your ${NAME[mv.captured]}. Ouch!`);
    if (game.isCheck() && !game.isCheckmate()) lines.push("<b>Check!</b> Your king is under attack. Tap a piece and I'll only show moves that get you out of trouble.");
    say("Computer's move", ...lines);
  }
  if (game.isGameOver()) return finish(token);
  await gingerStep("Ginger after the computer's move", () => gingerTurn("w"));
  if (token !== gameToken) return;
  await gingerStep("checking Ginger left you a move", ensurePlayable);
  busy = false;
  render();
}

// =====================================================================
// END OF GAME: ZOOMIES
// =====================================================================
const flyLayer = document.createElement("div");
flyLayer.className = "fly-layer";
document.body.appendChild(flyLayer);

function showBanner(title, sub) {
  bannerEl.innerHTML = `<p class="b-title">${title}</p>${sub ? `<p class="b-sub">${sub}</p>` : ""}`;
  bannerEl.hidden = false;
  bannerEl.animate([{ transform: "translate(-50%, -30%) scale(.7)", opacity: 0 }, { transform: "translate(-50%, 0) scale(1)", opacity: 1 }], { duration: T(350), easing: "cubic-bezier(.3,1.6,.5,1)" });
}
function addPlayAgain() {
  bannerEl.insertAdjacentHTML("beforeend", `<button type="button" class="btn primary play-again">Play again</button>`);
  bannerEl.querySelector(".play-again").addEventListener("click", newGame);
}

// knock a piece over, or send it flying off the board
function knock(sq, hard) {
  const el = pieceEl(sq);
  if (!el || el.dataset.knocked) return;
  el.dataset.knocked = "1";
  if (hard) {
    const rect = el.getBoundingClientRect();
    const clone = el.cloneNode(true);
    clone.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;font-size:${getComputedStyle(el).fontSize};margin:0;`;
    flyLayer.appendChild(clone);
    el.style.visibility = "hidden";
    const dx = (Math.random() < 0.5 ? -1 : 1) * (innerWidth * (0.4 + Math.random() * 0.4));
    const dy = -innerHeight * (0.15 + Math.random() * 0.35);
    play(clone, [{ transform: "translate(0,0) rotate(0)" }, { transform: `translate(${dx * .5}px, ${dy}px) rotate(${(Math.random() < .5 ? -1 : 1) * (360 + Math.random() * 360)}deg)` },
      { transform: `translate(${dx}px, ${innerHeight * 0.6}px) rotate(900deg)`, opacity: 0 }], { duration: T(1300), easing: "cubic-bezier(.2,.6,.6,1)", fill: "forwards" }).then(() => clone.remove());
  } else {
    el.style.position = "relative";
    const side = Math.random() < 0.5 ? -1 : 1;
    el.animate([{ transform: "rotate(0)" }, { transform: `rotate(${side * 25}deg)` }, { transform: `rotate(${side * 90}deg) translate(${side * 8}%, 22%)` }],
      { duration: T(380), easing: "cubic-bezier(.5,0,1,1)", fill: "forwards" });
  }
}

async function zoomies() {
  setPose("sit");
  cat.el.classList.add("zoom");
  const occupied = [];
  for (const row of game.board()) for (const s of row) if (s) occupied.push(s.square);
  // a wild run past lots of pieces
  const path = shuffled(occupied).slice(0, 7);
  for (const sq of path) {
    await walkTo(sq, 3.2);
    knock(sq, Math.random() < 0.55);
    for (const n of shuffled(occupied).filter(o => near(o, sq) === 1).slice(0, 2)) knock(n, false);
    cat.el.animate([{ transform: "rotate(0)" }, { transform: "rotate(-12deg)" }, { transform: "rotate(10deg)" }, { transform: "rotate(0)" }], { duration: T(160) });
  }
  cat.el.classList.remove("zoom");
  const rest = freeSquares().filter(s => ["d4", "e4", "d5", "e5", "c4", "f5"].includes(s));
  await walkTo(pickOne(rest.length ? rest : [cat.sq]), 2);
  setPose("innocent");
}

async function finish(token) {
  try { await celebrate(token); }
  catch (err) {
    logProblem("end-of-game celebration", err);
    cleanUpScene();
    if (!bannerEl.querySelector(".play-again")) addPlayAgain();
    busy = false; renderActions();
  }
}
async function celebrate(token) {
  busy = true;
  if (active) await endChaos(true);
  render();
  let title, sub;
  if (game.isCheckmate()) {
    title = game.turn() === "b" ? "You win!" : "The computer wins!";
    sub = "Checkmate.";
  } else {
    title = "It's a draw.";
    sub = game.isStalemate() ? "Stalemate." : "Nobody can win from here.";
  }
  showBanner(title, sub);
  if (isKitten()) say(title, game.isCheckmate() ? (game.turn() === "b" ? "The computer's king is trapped. Purrfect!" : "Your king is trapped this time. Rematch?") : "Nobody wins this one.");
  else quiet();
  await sleep(T(900));
  if (token !== gameToken) return;
  if (game.isCheckmate()) {
    await zoomies();
  } else {
    // a draw: Ginger yawns, flops down and goes to sleep
    await walkTo(pickOne(freeSquares()), 1);
    for (const row of game.board()) for (const s of row) if (s && near(s.square, cat.sq) === 1) wobble(pieceEl(s.square));
    setPose("lie");
  }
  if (token !== gameToken) return;
  addPlayAgain();
  busy = false;
  renderActions();
}

// =====================================================================
// SETTINGS MENU
// =====================================================================
const scrim = document.getElementById("menuScrim");
const settingsBtn = labelEl; // the difficulty and chaos label opens the settings
function pressed(id, on) { document.getElementById(id).setAttribute("aria-pressed", String(on)); }

function syncMenu() {
  pressed("lvlKitten", settings.difficulty === "kitten");
  pressed("lvlHouse", settings.difficulty === "housecat");
  pressed("lvlFluff", settings.difficulty === "fluff");
  document.getElementById("chaosSection").hidden = isKitten();
  document.getElementById("chaosToggle").checked = settings.chaosOn;
  document.getElementById("helpKitten").hidden = !isKitten();
  document.getElementById("helpOther").hidden = isKitten();
  document.getElementById("pawToggle").checked = settings.kittenPaws;
  document.getElementById("ideasToggle").checked = settings.kittenIdeas;
  if (!isKitten()) {
    document.getElementById("legalToggle").checked = settings.showLegal[settings.difficulty];
    document.getElementById("hintsToggle").checked = settings.allowHints[settings.difficulty];
  }
  document.getElementById("menuWait").hidden = !busy || game.isGameOver();
}
function openMenu() {
  syncMenu();
  renderProblemNote();
  scrim.hidden = false;
  settingsBtn.setAttribute("aria-expanded", "true");
  document.getElementById("menuClose").focus();
}
function closeMenu() {
  scrim.hidden = true;
  settingsBtn.setAttribute("aria-expanded", "false");
  settingsBtn.focus();
}
settingsBtn.addEventListener("click", openMenu);
document.getElementById("menuClose").addEventListener("click", closeMenu);
scrim.addEventListener("click", e => { if (e.target === scrim) closeMenu(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !scrim.hidden) closeMenu(); });

const canRestart = () => !busy || game.isGameOver();
function setDifficulty(d) {
  if (d === settings.difficulty) return;
  if (!canRestart()) { syncMenu(); return; }
  settings.difficulty = d;
  newGame();
  syncMenu();
}
document.getElementById("lvlKitten").addEventListener("click", () => setDifficulty("kitten"));
document.getElementById("lvlHouse").addEventListener("click", () => setDifficulty("housecat"));
document.getElementById("lvlFluff").addEventListener("click", () => setDifficulty("fluff"));
document.getElementById("chaosToggle").addEventListener("change", e => {
  settings.chaosOn = e.target.checked;
  // switching chaos off: Ginger stops what he's doing straight away (he stays on the board, harmlessly)
  if (!settings.chaosOn && active && !busy) { endChaos(true); quiet(); }
  syncMenu(); render();
});
document.getElementById("pawToggle").addEventListener("change", e => { settings.kittenPaws = e.target.checked; render(); });
document.getElementById("ideasToggle").addEventListener("change", e => { settings.kittenIdeas = e.target.checked; hint = null; render(); });
document.getElementById("legalToggle").addEventListener("change", e => { settings.showLegal[settings.difficulty] = e.target.checked; render(); });
document.getElementById("hintsToggle").addEventListener("change", e => { settings.allowHints[settings.difficulty] = e.target.checked; render(); });
function renderProblemNote() {
  const n = problemLog.length;
  document.getElementById("problemNote").textContent = n
    ? `${n} problem${n === 1 ? "" : "s"} recorded on this device. The game recovered each time.`
    : "No problems recorded.";
  document.getElementById("copyLog").hidden = !n;
  document.getElementById("clearLog").hidden = !n;
}
document.getElementById("copyLog").addEventListener("click", async () => {
  const text = JSON.stringify(problemLog, null, 1);
  try { await navigator.clipboard.writeText(text); document.getElementById("problemNote").textContent = "Copied. Paste it into a message to share it."; }
  catch { document.getElementById("problemNote").textContent = "Couldn't copy on this device."; }
});
document.getElementById("clearLog").addEventListener("click", () => {
  problemLog.length = 0;
  try { localStorage.removeItem("catChessProblems"); } catch { /* ignore */ }
  renderProblemNote();
});
document.getElementById("newGameBtn").addEventListener("click", () => { if (!canRestart()) { syncMenu(); return; } newGame(); closeMenu(); });

// ---------- buttons beside Ginger ----------
document.getElementById("bubbleClose").addEventListener("click", () => { bubble.open = false; renderBubble(); avatarEl.focus(); });
avatarEl.addEventListener("click", () => {
  if (!bubble.title && !bubble.lines.length && !ideasVisible()) {
    say("Meow?", isKitten() ? "Tap one of your pieces and I'll show you where it can go." : "I'm just here to watch. Mostly.");
  } else { bubble.open = true; renderBubble(); }
});
document.getElementById("hintBtn").addEventListener("click", () => {
  if (!playersTurn()) return;
  showIdeasOnce = true;
  const c = coachNow();
  say("Hint", c.ideas.length ? "Here are some moves worth a look. Tap one to see why." : "");
  render();
});
document.getElementById("undoBtn").addEventListener("click", () => {
  if (busy || !isKitten() || !game.history().length) return;
  if (game.turn() === "w") { game.undo(); ply--; }
  game.undo(); ply--;
  lastMove = game.history({ verbose: true }).at(-1) || null;
  selected = null; legalFromSelected = []; hint = null;
  say("Move taken back", "Have another go.");
  render();
});

function newGame() {
  gameToken++;
  game.reset();
  selected = null; legalFromSelected = []; hint = null; showIdeasOnce = false;
  ply = 0; lastMove = null; active = null; darkSquares = new Set();
  busy = false; thinking = false; faceUp = false; busySince = 0;
  layerEl.querySelectorAll(".lamp, .ghost, .arm, .crash").forEach(e => e.remove());
  shellEl.querySelector(".face")?.remove();
  flyLayer.innerHTML = "";
  bannerEl.hidden = true; bannerEl.innerHTML = "";
  cat.el.style.opacity = ""; cat.el.classList.remove("zoom", "walking");
  cat.el.style.transitionDuration = "0ms";
  placeCat(pickOne(["c4", "d4", "e4", "f4", "c5", "d5", "e5", "f5"]));
  setPose("sit", null);
  welcome(); render();
}

function welcome() {
  if (isKitten()) {
    say("Hello! I'm Ginger.", "Pieces with an orange circle can move. Tap one and I'll leave paw prints where it can go.", settings.kittenIdeas ? "My ideas are below. Tap one to see why I like it." : "");
  } else if (settings.chaosOn) {
    sayChaos("A perfectly good game of chess…", "…about to be ruined by a cat. Good luck!");
  } else {
    say("Chaos is off", "Just you and the computer. I'll behave. Probably.");
  }
}

newGame();
