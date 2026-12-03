/* engine.js: the computer opponent at three levels: Kitten (easy), House Cat (intermediate) and
   Fluff Master (advanced). Wrapped in a function called __engineLib so it can run in a background
   worker, which keeps the page responsive while the computer thinks. */

function __engineLib() {
// The computer opponent.
//  Kitten:       looks 1 move ahead, counts pieces, and adds lots of randomness (makes mistakes).
//  House Cat:    looks 2 moves ahead, then follows every capture to the end so it doesn't blunder
//                pieces; knows good squares for each piece. A little randomness.
//  Fluff Master: keeps searching deeper (up to 6 moves ahead) for about 2.5 seconds, follows captures
//                to the end, remembers positions it has already worked out, and plays the best move found.

// ---------- Kitten (unchanged from the first version) ----------
const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CENTRE = [0, 1, 2, 3, 3, 2, 1, 0];

function evaluate(chess) {
  // Positive is good for black (the computer).
  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sq = board[r][f];
      if (!sq) continue;
      let v = VALUE[sq.type];
      if (sq.type === 'n' || sq.type === 'b' || sq.type === 'p') {
        v += (CENTRE[r] + CENTRE[f]) * (sq.type === 'n' ? 5 : 3);
      }
      if (sq.type === 'p') {
        v += sq.color === 'w' ? (6 - r) * 4 : (r - 1) * 4;
      }
      score += sq.color === 'b' ? v : -v;
    }
  }
  return score;
}

function orderedVerbose(chess) {
  const moves = chess.moves({ verbose: true });
  moves.sort((a, b) => (b.captured ? VALUE[b.captured] : 0) - (a.captured ? VALUE[a.captured] : 0));
  return moves;
}

function kittenSearch(chess, depth, alpha, beta, maximising) {
  if (chess.isCheckmate()) return maximising ? -100000 - depth : 100000 + depth;
  if (chess.isDraw() || chess.isStalemate()) return 0;
  if (depth === 0) return evaluate(chess);
  const moves = orderedVerbose(chess);
  let best = maximising ? -Infinity : Infinity;
  for (const m of moves) {
    chess.move(m);
    const s = kittenSearch(chess, depth - 1, alpha, beta, !maximising);
    chess.undo();
    if (maximising) { best = Math.max(best, s); alpha = Math.max(alpha, best); }
    else { best = Math.min(best, s); beta = Math.min(beta, best); }
    if (alpha >= beta) break;
  }
  return best;
}

function kittenMove(chess, allow) {
  const moves = orderedVerbose(chess).filter(m => allow(m.from, m.to));
  if (!moves.length) return null;
  let best = null, bestScore = -Infinity;
  for (const m of moves) {
    chess.move(m);
    const s = kittenSearch(chess, 0, -Infinity, Infinity, false) + Math.random() * 120;
    chess.undo();
    if (s > bestScore) { bestScore = s; best = m; }
  }
  return { from: best.from, to: best.to, promotion: best.promotion };
}

// ---------- House Cat and Fluff Master ----------
// Piece-square tables: bonus points for good squares, written from white's side (rank 8 at the top).
const PST = {
  p: [ 0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5,
       0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30,
      -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10,
      -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [ 0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5,
       0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
      -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
  kEnd: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30,
         -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50],
};
const MATE = 100000;
const CAPTURE_BITS = 2 | 8 | 16; // capture, en passant, promotion
const SQ = sq => "abcdefgh"[sq & 7] + (8 - (sq >> 4));

// Score of the position for the side about to move (positive = good for them).
function evalFast(game) {
  const board = game._board;
  let score = 0, heavy = 0;
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = board[sq];
    if (p && p.type !== "p" && p.type !== "k") heavy += VALUE[p.type];
  }
  const endgame = heavy <= 2600;
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = board[sq];
    if (!p) continue;
    const row = sq >> 4, col = sq & 7;
    const idx = (p.color === "w" ? row : 7 - row) * 8 + col;
    const table = p.type === "k" ? (endgame ? PST.kEnd : PST.k) : PST[p.type];
    const v = VALUE[p.type] + table[idx];
    score += p.color === "w" ? v : -v;
  }
  return game._turn === "w" ? score : -score;
}

function moveScore(m, ttMove, killers) {
  if (ttMove && m.from === ttMove.from && m.to === ttMove.to && m.promotion === ttMove.promotion) return 1e7;
  if (m.captured) return 1e6 + VALUE[m.captured] * 10 - VALUE[m.piece] / 10;
  if (m.promotion) return 9e5;
  if (killers && killers.some(k => k && k.from === m.from && k.to === m.to)) return 8e5;
  return 0;
}

class Searcher {
  constructor(game, timeLimitMs, seen) {
    this.game = game;
    this.deadline = Date.now() + timeLimitMs;
    this.nodes = 0;
    this.tt = new Map();
    this.killers = [];
    // positions from earlier in the game (repeating one counts as a draw)
    this.seen = seen || new Set(game._positionCount ? game._positionCount.keys() : []);
    this.path = [];
  }
  timeUp() {
    if ((++this.nodes & 1023) === 0 && Date.now() > this.deadline) throw "timeout";
  }
  quiesce(alpha, beta, ply) {
    this.timeUp();
    const stand = evalFast(this.game);
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    if (ply > 12) return alpha;
    const moves = this.game._moves({ legal: true }).filter(m => m.flags & CAPTURE_BITS);
    moves.sort((a, b) => moveScore(b) - moveScore(a));
    for (const m of moves) {
      this.game._makeMove(m);
      let s;
      try { s = -this.quiesce(-beta, -alpha, ply + 1); }
      finally { this.game._undoMove(); } // always put the board back, even if time runs out
      if (s >= beta) return beta;
      if (s > alpha) alpha = s;
    }
    return alpha;
  }
  search(depth, alpha, beta, ply) {
    this.timeUp();
    const g = this.game;
    const hash = g._hash;
    if (ply > 0 && (this.seen.has(hash) || this.path.includes(hash))) return 0; // repetition counts as a draw
    if (g._halfMoves >= 100) return 0;
    const inCheck = g._isKingAttacked(g._turn);
    if (inCheck) depth += 1; // look a little deeper when in check
    if (depth <= 0) return this.quiesce(alpha, beta, ply);

    const entry = this.tt.get(hash);
    if (entry && entry.depth >= depth && ply > 0) {
      if (entry.flag === 0) return entry.score;
      if (entry.flag === 1 && entry.score >= beta) return entry.score;
      if (entry.flag === 2 && entry.score <= alpha) return entry.score;
    }
    const moves = g._moves({ legal: true });
    if (!moves.length) return inCheck ? -MATE + ply : 0;
    const ttMove = entry && entry.move;
    const killers = this.killers[ply];
    moves.sort((a, b) => moveScore(b, ttMove, killers) - moveScore(a, ttMove, killers));

    const startAlpha = alpha;
    let best = -Infinity, bestMove = moves[0];
    this.path.push(hash);
    for (const m of moves) {
      g._makeMove(m);
      let s;
      try { s = -this.search(depth - 1, -beta, -alpha, ply + 1); }
      finally { g._undoMove(); }
      if (s > best) { best = s; bestMove = m; }
      if (s > alpha) alpha = s;
      if (alpha >= beta) {
        if (!m.captured) this.killers[ply] = [m, (this.killers[ply] || [])[0]];
        break;
      }
    }
    this.path.pop();
    const flag = best <= startAlpha ? 2 : best >= beta ? 1 : 0;
    this.tt.set(hash, { depth, score: best, flag, move: bestMove });
    return best;
  }
  // root search that returns scores for every move (so we can add a little randomness)
  root(depth, order, noise) {
    const g = this.game;
    const results = [];
    let alpha = -Infinity;
    for (const m of order) {
      g._makeMove(m);
      let s;
      try { s = -this.search(depth - 1, -Infinity, -(alpha - noise - 1), 1); }
      finally { g._undoMove(); }
      results.push({ m, s });
      if (s > alpha) alpha = s;
    }
    return results.sort((a, b) => b.s - a.s);
  }
}

function strongMove(game, { maxDepth, timeMs, noise }, allow, seen) {
  // only moves Ginger allows right now (he might be sitting on a piece or a square)
  const moves = game._moves({ legal: true }).filter(m => allow(SQ(m.from), SQ(m.to)));
  if (!moves.length) return null;
  const searcher = new Searcher(game, timeMs, seen);
  let order = moves.sort((a, b) => moveScore(b) - moveScore(a));
  let best = null;
  for (let depth = 1; depth <= maxDepth; depth++) {
    try {
      const results = searcher.root(depth, order, noise);
      searcher.reached = depth;
      best = results;
      order = results.map(r => r.m);
      if (results[0].s > MATE - 100) break; // found a forced checkmate
    } catch (e) {
      if (e !== "timeout") throw e;
      break;
    }
  }
  if (!best) best = order.map(m => ({ m, s: 0 }));
  strongMove.last = { depth: searcher.reached || 0, nodes: searcher.nodes };
  // pick among moves within `noise` points of the best one
  const top = best.filter(r => r.s >= best[0].s - noise);
  const pick = top[Math.floor(Math.random() * top.length)].m;
  return { from: SQ(pick.from), to: SQ(pick.to), promotion: pick.promotion };
}

// level: "kitten" | "housecat" | "fluff". Returns { from, to, promotion } for game.move().
// allow(from, to) says whether Ginger lets that move happen this turn.
// seen: optional Set of position codes from earlier in the game.
function chooseMove(game, level, allow = () => true, seen) {
  if (level === "kitten") return kittenMove(game, allow);
  if (level === "housecat") return strongMove(game, { maxDepth: 2, timeMs: 1200, noise: 25 }, allow, seen);
  return strongMove(game, { maxDepth: 6, timeMs: 2500, noise: 0 }, allow, seen);
}


return { chooseMove };
}
const { chooseMove } = __engineLib();
