import { Chess } from 'chess.js';

// The single source of truth for game logic. main.ts wires this to the DOM;
// the test suite drives it directly. Every chess rule is delegated to chess.js
// so we never re-implement move generation or draw detection.

export type Status = 'in_progress' | 'white_won' | 'black_won' | 'draw';

export const STARTPOS =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export interface BoardState {
  game: Chess;
  /** Count of legal moves accepted in the current position. */
  moveCount: number;
  /** UCI of the most recent legal move, or '' if none. */
  lastMove: string;
  /** UCIs of every legal move accepted in the current position. */
  history: string[];
}

export function newState(): BoardState {
  return { game: new Chess(STARTPOS), moveCount: 0, lastMove: '', history: [] };
}

export function resetState(state: BoardState): void {
  state.game = new Chess(STARTPOS);
  state.moveCount = 0;
  state.lastMove = '';
  state.history = [];
}

/** Returns a freshly-loaded Chess instance if `fen` is valid, otherwise null. */
export function validateAndLoad(fen: string): Chess | null {
  const trimmed = fen.trim();
  if (trimmed === '') {
    return null;
  }
  try {
    // The chess.js constructor validates the FEN and throws on anything
    // malformed, so a bad FEN never escapes this try/catch as a usable game.
    return new Chess(trimmed);
  } catch {
    return null;
  }
}

/**
 * Load a FEN into the board. On success the position (and the per-position
 * counters) are replaced and `true` is returned. On an invalid FEN the state
 * is left completely untouched and `false` is returned.
 */
export function applyFen(state: BoardState, fen: string): boolean {
  const loaded = validateAndLoad(fen);
  if (loaded === null) {
    return false;
  }
  state.game = loaded;
  state.moveCount = 0;
  state.lastMove = '';
  state.history = [];
  return true;
}

// from-square, to-square, optional promotion piece.
const UCI_RE = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/;

// Derive the move-result type straight from chess.js so we don't depend on the
// exact name of its exported `Move` type across versions.
type MoveResult = ReturnType<Chess['move']>;

/**
 * Attempt to play `raw` as a UCI move. Three outcomes, matching the contract:
 *   1. legal in the current position -> apply it, return true.
 *   2. parses as UCI but is illegal -> no state change, return false.
 *   3. does not parse as UCI       -> no state change, return false.
 * chess.js v1 throws on an illegal move (and never mutates on throw); older
 * versions return null. Both are handled here.
 */
export function submitMove(state: BoardState, raw: string): boolean {
  const match = UCI_RE.exec(raw.trim().toLowerCase());
  if (match === null) {
    return false;
  }
  const from = match[1];
  const to = match[2];
  const promotion = match[3];
  const spec: { from: string; to: string; promotion?: string } =
    promotion !== undefined ? { from, to, promotion } : { from, to };

  let move: MoveResult | null = null;
  try {
    move = state.game.move(spec);
  } catch {
    return false;
  }
  if (move === null) {
    return false;
  }

  const uci = `${move.from}${move.to}${move.promotion ?? ''}`;
  state.history.push(uci);
  state.lastMove = uci;
  state.moveCount += 1;
  return true;
}

/** Re-derive the game status from the board after every change. */
export function deriveStatus(game: Chess): Status {
  if (game.isCheckmate()) {
    // The side to move is the one that was just checkmated, so the other side won.
    return game.turn() === 'w' ? 'black_won' : 'white_won';
  }
  // isDraw() is claim-aware in chess.js (stalemate, 50-move, threefold,
  // insufficient material). isStalemate() is included defensively.
  if (game.isStalemate() || game.isDraw()) {
    return 'draw';
  }
  return 'in_progress';
}

export function turnName(game: Chess): 'white' | 'black' {
  return game.turn() === 'w' ? 'white' : 'black';
}
