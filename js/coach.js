/* coach.js: Ginger's ideas in Kitten mode (and hints). Works out which pieces can move and suggests
   up to three moves with a plain-English reason. */

// Beginner coach: which pieces can move, and a few suggested moves with plain-English reasons.
const POINTS = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const PNAME = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };

function lowestAttacker(game, square, color) {
  let low = Infinity;
  for (const s of game.attackers(square, color)) low = Math.min(low, POINTS[game.get(s).type]);
  return low;
}

// Is the piece on this square in danger of being lost? (attacked and unprotected, or attacked by something cheaper)
function inDanger(game, square, us) {
  const piece = game.get(square);
  if (!piece || piece.type === "k") return false;
  const them = us === "w" ? "b" : "w";
  if (!game.isAttacked(square, them)) return false;
  const defended = game.attackers(square, us).length > 0;
  return !defended || lowestAttacker(game, square, them) < POINTS[piece.type];
}

function piecesInDanger(game, us) {
  const out = [];
  for (const row of game.board()) for (const s of row) {
    if (s && s.color === us && inDanger(game, s.square, us)) out.push(s.square);
  }
  return out;
}

function coach(game) {
  const us = game.turn();
  const moves = game.moves({ verbose: true });
  const movable = [...new Set(moves.map(m => m.from))];
  const dangerBefore = piecesInDanger(game, us);
  const opening = game.moveNumber() <= 8;
  const ideas = [];

  for (const m of moves) {
    game.move(m);
    const mate = game.isCheckmate();
    const check = game.isCheck();
    const stalemate = game.isStalemate();
    const dangerAfter = piecesInDanger(game, us);
    const landsSafe = !dangerAfter.includes(m.to);
    const newDanger = dangerAfter.filter(s => s !== m.to && !dangerBefore.includes(s));
    game.undo();

    if (stalemate) continue; // never suggest throwing away a win
    let score = 0, reason = "";
    const name = PNAME[m.piece];

    if (mate) { score = 1000; reason = "Checkmate! Their king is attacked and has nowhere to escape. You win!"; }
    else if (m.captured) {
      const gain = POINTS[m.captured] - (landsSafe ? 0 : POINTS[m.piece]);
      if (gain > 0) {
        score = 100 + gain * 10;
        reason = landsSafe
          ? `Captures their ${PNAME[m.captured]} and your ${name} will be safe there. A free piece!`
          : `Your ${name} takes their ${PNAME[m.captured]}. Even if they capture back, you win more than you lose.`;
      } else if (gain === 0 && landsSafe) {
        score = 30; reason = `Captures their ${PNAME[m.captured]}, and your ${name} is protected on its new square.`;
      }
    }
    if (!reason && dangerBefore.includes(m.from) && landsSafe) {
      score = 80 + POINTS[m.piece] * 5;
      reason = `Your ${name} on ${m.from} is under attack. This moves it somewhere safe.`;
    }
    if (!reason && check && landsSafe) { score = 40; reason = "Puts their king in check, so the computer has to deal with that first."; }
    if (!reason && (m.flags.includes("k") || m.flags.includes("q"))) {
      score = 60; reason = "Castling tucks your king into the corner behind its pawns and brings a rook into the game.";
    }
    if (!reason && opening && landsSafe) {
      const homeRank = us === "w" ? "1" : "8";
      if (m.piece === "p" && ["d4", "e4", "d5", "e5"].includes(m.to)) {
        score = 50; reason = "Puts a pawn in the middle of the board. Pieces in the centre control more squares.";
      } else if ((m.piece === "n" || m.piece === "b") && m.from[1] === homeRank) {
        score = m.piece === "n" && "ah".includes(m.to[0]) ? 20 : 45;
        reason = `Brings your ${name} off the back row and into the game. Getting knights and bishops out early is called developing.`;
      }
    }
    if (!reason) continue;
    if (newDanger.length && !mate) score -= 60; // this move leaves something else unprotected
    if (!landsSafe && !m.captured && !mate) continue;
    if (score <= 0) continue;
    // tie-break: squares nearer the centre are usually better
    const f = "abcdefgh".indexOf(m.to[0]), r = Number(m.to[1]) - 1;
    score += (3.5 - Math.abs(3.5 - f) + 3.5 - Math.abs(3.5 - r)) / 2;
    ideas.push({ move: m, score, reason });
  }

  ideas.sort((a, b) => b.score - a.score);
  // prefer ideas for different pieces so the learner sees options
  const picked = [], usedFrom = new Set();
  for (const i of ideas) {
    if (picked.length >= 3) break;
    if (usedFrom.has(i.move.from)) continue;
    picked.push(i); usedFrom.add(i.move.from);
  }

  const warnings = [];
  if (game.isCheck()) warnings.push("You're in check! Your king is under attack, so this turn you must make it safe.");
  for (const sq of dangerBefore) warnings.push(`Watch out: your ${PNAME[game.get(sq).type]} on ${sq} could be captured.`);

  return { movable, ideas: picked, warnings };
}
