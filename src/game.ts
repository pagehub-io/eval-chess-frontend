import { Chess } from 'chess.js';

export type Status = 'in_progress' | 'white_won' | 'black_won' | 'draw';

export interface GameState {
  fen: string;
  turn: 'white' | 'black';
  status: Status;
  moveCount: number;
  lastMove: string;
  moveHistory: string[];
}

export interface BoardSquare {
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: 'w' | 'b';
}

type PromotionPiece = 'q' | 'r' | 'b' | 'n';

interface ParsedUci {
  from: string;
  to: string;
  promotion?: PromotionPiece;
}

const PROMOTION_PIECES = new Set<PromotionPiece>(['q', 'r', 'b', 'n']);
const UCI_REGEX = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

export function parseUci(raw: string): ParsedUci | null {
  const s = raw.trim().toLowerCase();
  if (s.length !== 4 && s.length !== 5) return null;
  if (!UCI_REGEX.test(s)) return null;
  const from = s.slice(0, 2);
  const to = s.slice(2, 4);
  if (s.length === 5) {
    const promo = s[4] as PromotionPiece;
    if (!PROMOTION_PIECES.has(promo)) return null;
    return { from, to, promotion: promo };
  }
  return { from, to };
}

export class GameStore {
  private game: Chess;
  private history: string[] = [];
  private last: string = '';

  constructor() {
    this.game = new Chess();
  }

  state(): GameState {
    return {
      fen: this.game.fen(),
      turn: this.game.turn() === 'w' ? 'white' : 'black',
      status: this.getStatus(),
      moveCount: this.history.length,
      lastMove: this.last,
      moveHistory: this.history.slice(),
    };
  }

  private getStatus(): Status {
    if (this.game.isCheckmate()) {
      return this.game.turn() === 'w' ? 'black_won' : 'white_won';
    }
    if (
      this.game.isStalemate() ||
      this.game.isInsufficientMaterial() ||
      this.game.isThreefoldRepetition() ||
      this.game.isDraw()
    ) {
      return 'draw';
    }
    return 'in_progress';
  }

  applyFen(fen: string): boolean {
    const trimmed = fen.trim();
    if (!trimmed) return false;
    try {
      this.game.load(trimmed);
    } catch {
      return false;
    }
    this.history = [];
    this.last = '';
    return true;
  }

  submitMove(uci: string): boolean {
    const parsed = parseUci(uci);
    if (!parsed) return false;
    const moveArg: { from: string; to: string; promotion?: PromotionPiece } = {
      from: parsed.from,
      to: parsed.to,
    };
    if (parsed.promotion) moveArg.promotion = parsed.promotion;
    try {
      const result = this.game.move(moveArg);
      if (!result) return false;
      const playedUci =
        result.from + result.to + (result.promotion ? result.promotion : '');
      this.history.push(playedUci);
      this.last = playedUci;
      return true;
    } catch {
      return false;
    }
  }

  reset(): void {
    this.game.reset();
    this.history = [];
    this.last = '';
  }

  board(): (BoardSquare | null)[][] {
    const raw = this.game.board() as ({ type: string; color: string } | null)[][];
    return raw.map((row) =>
      row.map((sq) =>
        sq
          ? {
              type: sq.type as BoardSquare['type'],
              color: sq.color as BoardSquare['color'],
            }
          : null,
      ),
    );
  }
}
