import { Chess } from 'chess.js';

export type GameStatus = 'in_progress' | 'white_won' | 'black_won' | 'draw';
export type Color = 'white' | 'black';

export interface ChessState {
  fen: string;
  turn: Color;
  status: GameStatus;
  moveCount: number;
  lastMove: string;
  moveHistory: string[];
}

export interface ParsedUCI {
  from: string;
  to: string;
  promotion?: 'q' | 'r' | 'b' | 'n';
}

const SQUARE_RE = /^[a-h][1-8]$/;
const PROMO_PIECES = new Set(['q', 'r', 'b', 'n']);

export function parseUCI(raw: string): ParsedUCI | null {
  const uci = raw.trim().toLowerCase();
  if (uci.length !== 4 && uci.length !== 5) return null;
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  if (!SQUARE_RE.test(from) || !SQUARE_RE.test(to)) return null;
  if (uci.length === 4) return { from, to };
  const promo = uci[4];
  if (!PROMO_PIECES.has(promo)) return null;
  return { from, to, promotion: promo as 'q' | 'r' | 'b' | 'n' };
}

export class ChessEngine {
  private game: Chess = new Chess();
  private history: string[] = [];
  private last = '';

  applyFen(fen: string): boolean {
    const trimmed = fen.trim();
    if (trimmed.length === 0) return false;
    let next: Chess;
    try {
      next = new Chess(trimmed);
    } catch {
      return false;
    }
    this.game = next;
    this.history = [];
    this.last = '';
    return true;
  }

  submitMove(uci: string): boolean {
    const parsed = parseUCI(uci);
    if (!parsed) return false;
    if (this.game.isGameOver()) return false;
    try {
      const result = this.game.move({
        from: parsed.from,
        to: parsed.to,
        promotion: parsed.promotion,
      });
      if (!result) return false;
    } catch {
      return false;
    }
    const canonical = parsed.promotion
      ? `${parsed.from}${parsed.to}${parsed.promotion}`
      : `${parsed.from}${parsed.to}`;
    this.history.push(canonical);
    this.last = canonical;
    return true;
  }

  reset(): void {
    this.game = new Chess();
    this.history = [];
    this.last = '';
  }

  getState(): ChessState {
    return {
      fen: this.game.fen(),
      turn: this.game.turn() === 'w' ? 'white' : 'black',
      status: this.computeStatus(),
      moveCount: this.history.length,
      lastMove: this.last,
      moveHistory: [...this.history],
    };
  }

  getBoard(): ReturnType<Chess['board']> {
    return this.game.board();
  }

  private computeStatus(): GameStatus {
    if (this.game.isCheckmate()) {
      return this.game.turn() === 'w' ? 'black_won' : 'white_won';
    }
    if (this.game.isStalemate() || this.game.isDraw()) {
      return 'draw';
    }
    return 'in_progress';
  }
}
