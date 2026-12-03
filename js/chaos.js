/* chaos.js: plans Ginger's mischief on the board (sit, nap, stretch, steal, swipe, swap) for either
   side's pieces, and decides which moves he is blocking. */

// Chaos planner: decides exactly what Ginger's mischief does to the board.
// Ginger is a cat, not a chess player: he picks pieces and squares at random, from either side.
// The only rules here keep the game working:
//  - the player about to move must still have at least one move Ginger allows
//  - moving pieces around must leave a legal chess position (no king left in check)
//
// An event can block moves in three ways:
//  heldFrom:   pieces that can't move (Ginger is sitting on them or holding them)
//  catSquares: squares Ginger is lying or sitting on (nothing can move there)
//  reservedTo: the square of a stolen piece (it is still there in the rules, so nothing can move there)

function isBlocked(m, ev) {
  if (!ev) return false;
  if (ev.heldFrom && ev.heldFrom.includes(m.from)) return true;
  // en passant captures a pawn on a different square from where the capturing pawn lands
  if (m.flags && m.flags.includes("e") && m.to && m.from) {
    const taken = m.to[0] + m.from[1];
    if ((ev.heldFrom && ev.heldFrom.includes(taken)) || (ev.reservedTo && ev.reservedTo.includes(taken))) return true;
  }
  if (ev.catSquares && ev.catSquares.includes(m.to)) return true;
  if (ev.reservedTo && ev.reservedTo.includes(m.to)) return true;
  return false;
}

// would the player to move still have something to do?
function playable(game, ev) {
  const all = game.moves({ verbose: true });
  return all.length === 0 || all.some(m => !isBlocked(m, ev));
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const FILESTR = "abcdefgh";

function squaresOf(game, test) {
  const out = [];
  for (const row of game.board()) for (const s of row) if (s && test(s)) out.push(s);
  return out;
}
function emptySquares(game) {
  const out = [];
  for (const f of FILESTR) for (let r = 1; r <= 8; r++) if (!game.get(f + r)) out.push(f + r);
  return out;
}
function neighbours(sq) {
  const f = FILESTR.indexOf(sq[0]), r = Number(sq[1]);
  const out = [];
  for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
    if (!df && !dr) continue;
    const nf = f + df, nr = r + dr;
    if (nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
    out.push(FILESTR[nf] + nr);
  }
  return out;
}

// Ginger sits on a piece: it can't move, and nothing can capture it while he's there
function planLap(game, color) {
  for (const s of shuffle(squaresOf(game, p => p.color === color && p.type !== "k"))) {
    const ev = { type: "lap", square: s.square, piece: s.type, color, catSquares: [s.square], heldFrom: [s.square] };
    if (playable(game, ev)) return ev;
  }
  return null;
}

// Ginger naps on an empty square that someone might want
function planNap(game) {
  const wanted = new Set(game.moves({ verbose: true }).filter(m => !m.captured).map(m => m.to));
  const pool = shuffle(emptySquares(game)).sort((a, b) => wanted.has(b) - wanted.has(a));
  for (const sq of pool.slice(0, 12)) {
    const ev = { type: "nap", square: sq, catSquares: [sq] };
    if (playable(game, ev)) return ev;
  }
  return null;
}

// Ginger stretches across two empty squares side by side
function planStretch(game) {
  const wanted = new Set(game.moves({ verbose: true }).map(m => m.to));
  const pairs = [];
  for (let r = 1; r <= 8; r++) for (let f = 0; f < 7; f++) {
    const a = FILESTR[f] + r, b = FILESTR[f + 1] + r;
    if (!game.get(a) && !game.get(b)) pairs.push([a, b]);
  }
  const pool = shuffle(pairs).sort((x, y) => (wanted.has(y[0]) || wanted.has(y[1])) - (wanted.has(x[0]) || wanted.has(x[1])));
  for (const [a, b] of pool.slice(0, 12)) {
    const ev = { type: "stretch", square: a, squares: [a, b], catSquares: [a, b] };
    if (playable(game, ev)) return ev;
  }
  return null;
}

// Ginger steals a piece and plays with it next to its square. The piece still counts as being on its square.
function planSteal(game, color) {
  for (const s of shuffle(squaresOf(game, p => p.color === color && p.type !== "k"))) {
    const spots = shuffle(neighbours(s.square).filter(n => !game.get(n)));
    const lie = spots[0] || s.square;
    const ev = { type: "steal", square: s.square, piece: s.type, color, lieSquare: lie,
                 catSquares: [lie], heldFrom: [s.square], reservedTo: [s.square] };
    if (playable(game, ev)) return ev;
  }
  return null;
}

function placementOf(game) {
  const placement = {};
  for (const row of game.board()) for (const s of row) if (s) placement[s.square] = { type: s.type, color: s.color };
  return placement;
}
function boardToFen(placement, fenParts) {
  const rows = [];
  for (let r = 8; r >= 1; r--) {
    let row = "", empty = 0;
    for (let f = 0; f < 8; f++) {
      const p = placement[FILESTR[f] + r];
      if (!p) { empty++; continue; }
      if (empty) { row += empty; empty = 0; }
      row += p.color === "w" ? p.type.toUpperCase() : p.type;
    }
    if (empty) row += empty;
    rows.push(row);
  }
  return [rows.join("/"), ...fenParts].join(" ");
}
function fixCastling(castling, movedFrom) {
  let c = castling;
  for (const from of movedFrom) {
    if (from === "h1") c = c.replace("K", "");
    if (from === "a1") c = c.replace("Q", "");
    if (from === "h8") c = c.replace("k", "");
    if (from === "a8") c = c.replace("q", "");
  }
  return c || "-";
}
const pawnOk = (p, sq) => !(p.type === "p" && (sq[1] === "1" || sq[1] === "8"));

// a rearranged position is fine if it's legal, nobody is left in check, and the player to move can still move
function validate(game, next, movedFrom, ChessCtor) {
  const [, turn, castling, , half, full] = game.fen().split(" ");
  const fen = boardToFen(next, [turn, fixCastling(castling, movedFrom), "-", half, full]);
  let test;
  try { test = new ChessCtor(fen); } catch { return null; }
  const mover = game.turn(), other = mover === "w" ? "b" : "w";
  const otherKing = Object.keys(next).find(sq => next[sq].type === "k" && next[sq].color === other);
  if (!otherKing || test.isAttacked(otherKing, mover)) return null;
  if (test.isCheck()) return null;
  if (!test.moves().length) return null;
  return fen;
}

// Ginger knocks a piece onto a neighbouring empty square
function planSwipe(game, color, ChessCtor) {
  const placement = placementOf(game);
  for (const from of shuffle(Object.keys(placement).filter(sq => placement[sq].color === color && placement[sq].type !== "k"))) {
    for (const to of shuffle(neighbours(from))) {
      if (placement[to] || !pawnOk(placement[from], to)) continue;
      const next = { ...placement };
      next[to] = next[from];
      delete next[from];
      const fen = validate(game, next, [from], ChessCtor);
      if (fen) return { type: "swipe", from, to, piece: placement[from].type, color, fen };
    }
  }
  return null;
}

// Ginger zooms past and two neighbouring pieces of one side swap places
function planSwap(game, color, ChessCtor) {
  const placement = placementOf(game);
  const mine = shuffle(Object.keys(placement).filter(sq => placement[sq].color === color && placement[sq].type !== "k"));
  for (const a of mine) {
    for (const b of shuffle(neighbours(a))) {
      const pb = placement[b];
      if (!pb || pb.color !== color || pb.type === "k" || pb.type === placement[a].type) continue;
      if (!pawnOk(placement[a], b) || !pawnOk(pb, a)) continue;
      const next = { ...placement, [a]: pb, [b]: placement[a] };
      const fen = validate(game, next, [a, b], ChessCtor);
      if (fen) return { type: "swap", from: a, to: b, piece: placement[a].type, piece2: pb.type, color, fen };
    }
  }
  return null;
}

// kind: lap | nap | stretch | steal | swipe | swap. color: whose pieces ("w" or "b").
function planChaos(game, kind, color, ChessCtor) {
  if (game.isGameOver()) return null;
  switch (kind) {
    case "lap": return planLap(game, color);
    case "nap": return planNap(game);
    case "stretch": return planStretch(game);
    case "steal": return planSteal(game, color);
    case "swipe": return planSwipe(game, color, ChessCtor);
    case "swap": return planSwap(game, color, ChessCtor);
  }
  return null;
}
