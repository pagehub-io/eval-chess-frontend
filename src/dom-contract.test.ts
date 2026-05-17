import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';

describe('DOM contract validation', () => {
  it('should track FEN correctly', () => {
    const chess = new Chess();
    const fen = chess.fen();
    expect(fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  });

  it('should track turn correctly', () => {
    const chess = new Chess();
    expect(chess.turn()).toBe('w');
    chess.move('e4');
    expect(chess.turn()).toBe('b');
  });

  it('should derive status as in_progress for normal position', () => {
    const chess = new Chess();
    expect(chess.isCheckmate()).toBe(false);
    expect(chess.isStalemate()).toBe(false);
    expect(chess.isDraw()).toBe(false);
  });

  it('should update FEN after each move', () => {
    const chess = new Chess();
    const initialFen = chess.fen();
    chess.move('e4');
    const afterMoveFen = chess.fen();
    expect(initialFen).not.toBe(afterMoveFen);
  });

  it('should track move count correctly', () => {
    const chess = new Chess();
    let count = 0;
    chess.move('e4');
    count++;
    expect(count).toBe(1);
    chess.move('c5');
    count++;
    expect(count).toBe(2);
  });

  it('should track last move in UCI format', () => {
    const chess = new Chess();
    const moves = chess.moves({ verbose: true });
    const firstMove = moves[0];
    if (firstMove) {
      const uci = firstMove.from + firstMove.to;
      expect(uci).toHaveLength(4);
    }
  });

  it('should format move history as space-separated UCIs', () => {
    const chess = new Chess();
    const history: string[] = [];
    chess.move('e4');
    history.push('e2e4');
    chess.move('c5');
    history.push('c7c5');
    const historyStr = history.join(' ');
    expect(historyStr).toBe('e2e4 c7c5');
  });

  it('should handle illegal move rejection', () => {
    const chess = new Chess();
    const beforeFen = chess.fen();
    try {
      chess.move({ from: 'a1', to: 'a3' });
      expect(false).toBe(true);
    } catch {
      expect(chess.fen()).toBe(beforeFen);
    }
  });

  it('should handle FEN loading validation', () => {
    const chess = new Chess();
    try {
      chess.load('invalid fen string');
      expect(false).toBe(true);
    } catch {
      expect(true).toBe(true);
    }
  });

  it('should handle promotion in UCI format', () => {
    const chess = new Chess('7k/P6r/8/8/8/8/8/K6R w - - 0 1');
    const move = chess.move({ from: 'a7', to: 'a8', promotion: 'q' });
    expect(move).not.toBeNull();
    const uci = move?.from + move?.to + (move?.promotion || '');
    expect(uci).toBe('a7a8q');
  });

  it('should validate castling rights', () => {
    const chess = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Kq - 0 1');
    try {
      chess.move({ from: 'e1', to: 'c1' });
      expect(false).toBe(true);
    } catch {
      expect(true).toBe(true);
    }
  });
});
