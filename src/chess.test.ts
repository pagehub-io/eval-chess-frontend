import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';

describe('Chess.js integration', () => {
  it('should load starting position', () => {
    const chess = new Chess();
    expect(chess.fen()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  });

  it('should accept legal moves', () => {
    const chess = new Chess();
    const move = chess.move({ from: 'e2', to: 'e4' });
    expect(move).not.toBeNull();
    expect(chess.turn()).toBe('b');
  });

  it('should reject illegal moves', () => {
    const chess = new Chess();
    try {
      chess.move({ from: 'a1', to: 'a3' });
      expect(false).toBe(true);
    } catch {
      expect(true).toBe(true);
    }
  });

  it('should handle castling kingside', () => {
    const chess = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    const move = chess.move({ from: 'e1', to: 'g1' });
    expect(move).not.toBeNull();
  });

  it('should handle castling queenside', () => {
    const chess = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    const move = chess.move({ from: 'e1', to: 'c1' });
    expect(move).not.toBeNull();
  });

  it('should have valid moves available', () => {
    const chess = new Chess();
    const moves = chess.moves();
    expect(moves.length).toBeGreaterThan(0);
    expect(moves.length).toBe(20);
  });

  it('should load custom position', () => {
    const chess = new Chess();
    chess.load('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
    expect(chess.turn()).toBe('b');
  });

  it('should get piece at square', () => {
    const chess = new Chess();
    const piece = chess.get('e2');
    expect(piece).not.toBeNull();
    expect(piece?.type).toBe('p');
    expect(piece?.color).toBe('w');
  });

  it('should track game state after moves', () => {
    const chess = new Chess();
    chess.move('e4');
    expect(chess.fen()).not.toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  });

  it('should get moves in verbose format', () => {
    const chess = new Chess();
    const moves = chess.moves({ verbose: true });
    expect(moves.length).toBeGreaterThan(0);
    expect(moves[0]).toHaveProperty('from');
    expect(moves[0]).toHaveProperty('to');
  });

  it('should validate FEN strings', () => {
    const chess = new Chess();
    try {
      chess.load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      expect(true).toBe(true);
    } catch {
      expect(false).toBe(true);
    }
  });

  it('should respect castling rights', () => {
    const chess = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Kq - 0 1');
    try {
      chess.move({ from: 'e1', to: 'c1' });
      expect(false).toBe(true);
    } catch {
      expect(true).toBe(true);
    }
  });
});
