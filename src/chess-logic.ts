import { Chess } from 'chess.js';

export type GameStatus = 'in_progress' | 'white_won' | 'black_won' | 'draw';
export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

export interface ParsedUci {
  from: string;
  to: string;
  promotion?: PromotionPiece;
}

const SQUARE_RE = /^[a-h][1-8]$/;

export function parseUci(input: string): ParsedUci | null {
  const t = input.trim().toLowerCase();
  if (t.length !== 4 && t.length !== 5) return null;
  const from = t.slice(0, 2);
  const to = t.slice(2, 4);
  if (!SQUARE_RE.test(from) || !SQUARE_RE.test(to)) return null;
  if (t.length === 4) return { from, to };
  const promo = t.charAt(4);
  if (promo !== 'q' && promo !== 'r' && promo !== 'b' && promo !== 'n') return null;
  return { from, to, promotion: promo };
}

export function getStatus(game: Chess): GameStatus {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? 'black_won' : 'white_won';
  }
  if (game.isStalemate()) return 'draw';
  if (game.isDraw()) return 'draw';
  if (game.isInsufficientMaterial()) return 'draw';
  if (game.isThreefoldRepetition()) return 'draw';
  return 'in_progress';
}

export function turnName(game: Chess): 'white' | 'black' {
  return game.turn() === 'w' ? 'white' : 'black';
}

export function tryLoadFen(fen: string): Chess | null {
  try {
    return new Chess(fen);
  } catch {
    return null;
  }
}

export function tryMove(game: Chess, parsed: ParsedUci): boolean {
  try {
    const result = game.move({
      from: parsed.from,
      to: parsed.to,
      promotion: parsed.promotion,
    });
    return result !== null && result !== undefined;
  } catch {
    return false;
  }
}

export function uciOf(parsed: ParsedUci): string {
  return parsed.from + parsed.to + (parsed.promotion ?? '');
}
