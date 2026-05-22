import { describe, it, expect } from 'vitest';
import { ChessEngine, parseUCI } from './chess-engine';

describe('parseUCI', () => {
  it('accepts valid 4-char UCI', () => {
    expect(parseUCI('e2e4')).toEqual({ from: 'e2', to: 'e4' });
    expect(parseUCI('a1h8')).toEqual({ from: 'a1', to: 'h8' });
  });
  it('accepts valid promotion UCI', () => {
    expect(parseUCI('e7e8q')).toEqual({ from: 'e7', to: 'e8', promotion: 'q' });
    expect(parseUCI('a2a1n')).toEqual({ from: 'a2', to: 'a1', promotion: 'n' });
  });
  it('rejects garbage', () => {
    expect(parseUCI('')).toBe(null);
    expect(parseUCI('foo')).toBe(null);
    expect(parseUCI('e2e4x')).toBe(null);
    expect(parseUCI('e2e9')).toBe(null);
    expect(parseUCI('i1a1')).toBe(null);
    expect(parseUCI('e2e4qq')).toBe(null);
  });
});

describe('ChessEngine — initial state', () => {
  it('starts in the standard position', () => {
    const e = new ChessEngine();
    const s = e.getState();
    expect(s.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(s.turn).toBe('white');
    expect(s.status).toBe('in_progress');
    expect(s.moveCount).toBe(0);
    expect(s.lastMove).toBe('');
    expect(s.moveHistory).toEqual([]);
  });
});

describe('ChessEngine — apply FEN', () => {
  it('loads a valid FEN', () => {
    const e = new ChessEngine();
    const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
    expect(e.applyFen(fen)).toBe(true);
    expect(e.getState().fen).toBe(fen);
  });
  it('rejects invalid FEN and leaves state unchanged', () => {
    const e = new ChessEngine();
    const before = e.getState().fen;
    expect(e.applyFen('not a fen')).toBe(false);
    expect(e.applyFen('')).toBe(false);
    expect(e.getState().fen).toBe(before);
  });
  it('resets move history on apply', () => {
    const e = new ChessEngine();
    e.submitMove('e2e4');
    expect(e.getState().moveCount).toBe(1);
    e.applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    expect(e.getState().moveCount).toBe(0);
    expect(e.getState().lastMove).toBe('');
    expect(e.getState().moveHistory).toEqual([]);
  });
});

describe('ChessEngine — castling', () => {
  it('kingside castling produces expected FEN', () => {
    const e = new ChessEngine();
    e.applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    expect(e.submitMove('e1g1')).toBe(true);
    expect(e.getState().fen).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1');
  });
  it('queenside castling produces expected FEN', () => {
    const e = new ChessEngine();
    e.applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1');
    expect(e.submitMove('e1c1')).toBe(true);
    expect(e.getState().fen).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1');
  });
  it('rejects e1g1 when no kingside castling right; FEN unchanged', () => {
    const e = new ChessEngine();
    const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1';
    e.applyFen(fen);
    expect(e.submitMove('e1g1')).toBe(false);
    expect(e.getState().fen).toBe(fen);
  });
});

describe('ChessEngine — special moves', () => {
  it('en passant capture', () => {
    const e = new ChessEngine();
    e.applyFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
    expect(e.submitMove('e5d6')).toBe(true);
    expect(e.getState().fen).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2');
  });
  it('promotion to queen', () => {
    const e = new ChessEngine();
    e.applyFen('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1');
    expect(e.submitMove('b7b8q')).toBe(true);
    expect(e.getState().fen).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1');
  });
});

describe('ChessEngine — illegal moves leave state unchanged', () => {
  it('pinned piece cannot move', () => {
    const e = new ChessEngine();
    const fen = '4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1';
    e.applyFen(fen);
    expect(e.submitMove('e2c3')).toBe(false);
    expect(e.getState().fen).toBe(fen);
  });
  it('garbage UCI does nothing', () => {
    const e = new ChessEngine();
    const before = e.getState().fen;
    expect(e.submitMove('zzzz')).toBe(false);
    expect(e.submitMove('')).toBe(false);
    expect(e.submitMove('foo')).toBe(false);
    expect(e.getState().fen).toBe(before);
    expect(e.getState().moveCount).toBe(0);
  });
  it('illegal-after-legal still has the legal one applied', () => {
    const e = new ChessEngine();
    e.applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    e.submitMove('e1g1');
    const after = e.getState().fen;
    expect(e.submitMove('e1g1')).toBe(false);
    expect(e.getState().fen).toBe(after);
  });
});

describe('ChessEngine — terminal states', () => {
  it('checkmate by white => white_won', () => {
    const e = new ChessEngine();
    e.applyFen('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
    expect(e.submitMove('a1a8')).toBe(true);
    expect(e.getState().status).toBe('white_won');
  });
  it('stalemate => draw', () => {
    const e = new ChessEngine();
    e.applyFen('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1');
    expect(e.submitMove('f5f7')).toBe(true);
    expect(e.getState().status).toBe('draw');
  });
  it('50-move rule => draw on the 100th halfmove', () => {
    const e = new ChessEngine();
    e.applyFen('4k3/8/8/8/8/8/8/R3K3 w - - 99 60');
    expect(e.submitMove('a1a2')).toBe(true);
    expect(e.getState().status).toBe('draw');
  });
  it('no further moves accepted after game over', () => {
    const e = new ChessEngine();
    e.applyFen('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
    e.submitMove('a1a8');
    const after = e.getState().fen;
    expect(e.submitMove('g8h8')).toBe(false);
    expect(e.getState().fen).toBe(after);
  });
});

describe('ChessEngine — reset', () => {
  it('reset goes back to start position', () => {
    const e = new ChessEngine();
    e.submitMove('e2e4');
    e.reset();
    const s = e.getState();
    expect(s.fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(s.moveCount).toBe(0);
    expect(s.lastMove).toBe('');
    expect(s.status).toBe('in_progress');
  });
});
