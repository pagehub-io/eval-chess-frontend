import { describe, it, expect } from 'vitest';
import { ChessApp, parseUci, START_FEN } from './chess-app';

/**
 * These tests replay the grader's FixtureBundle scenarios against the headless
 * ChessApp. Each describe block mirrors one scenario (s1..s8) with the exact
 * FENs, moves, and expected results the eval asserts.
 */

describe('parseUci', () => {
  it('parses a plain move', () => {
    expect(parseUci('e2e4')).toEqual({ from: 'e2', to: 'e4' });
  });
  it('parses a promotion', () => {
    expect(parseUci('b7b8q')).toEqual({ from: 'b7', to: 'b8', promotion: 'q' });
  });
  it('is case/space insensitive', () => {
    expect(parseUci('  E1G1 ')).toEqual({ from: 'e1', to: 'g1' });
  });
  it('rejects garbage', () => {
    expect(parseUci('hello')).toBeNull();
    expect(parseUci('e2e9')).toBeNull();
    expect(parseUci('e2')).toBeNull();
    expect(parseUci('e7e8k')).toBeNull();
    expect(parseUci('')).toBeNull();
  });
});

describe('apply-fen invariant', () => {
  it('loads a valid FEN', () => {
    const app = new ChessApp();
    const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
    expect(app.applyFen(fen)).toBe(true);
    expect(app.getState().fen).toBe(fen);
  });
  it('rejects a malformed FEN and leaves state unchanged', () => {
    const app = new ChessApp();
    const before = app.getState().fen;
    expect(app.applyFen('not a fen')).toBe(false);
    expect(app.getState().fen).toBe(before);
  });
  it('resets move history when a new position is loaded', () => {
    const app = new ChessApp();
    app.submitMove('e2e4');
    expect(app.getState().moveCount).toBe(1);
    app.applyFen(START_FEN);
    const s = app.getState();
    expect(s.moveCount).toBe(0);
    expect(s.lastMove).toBe('');
    expect(s.moveHistory).toEqual([]);
  });
});

describe('s1 — kingside castling + illegal repeat', () => {
  it('castles kingside, then rejects the repeat', () => {
    const app = new ChessApp();
    app.applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');

    expect(app.submitMove('e1g1')).toBe(true);
    expect(app.getState().fen).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1',
    );

    // Same move again is now illegal (it's black's turn) → no state change.
    expect(app.submitMove('e1g1')).toBe(false);
    expect(app.getState().fen).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1',
    );
  });
});

describe('s2 — castling rights respected + queenside castling', () => {
  it('rejects e1g1 without K-right, then allows e1c1', () => {
    const app = new ChessApp();
    const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1';
    app.applyFen(fen);

    expect(app.submitMove('e1g1')).toBe(false);
    expect(app.getState().fen).toBe(fen);

    expect(app.submitMove('e1c1')).toBe(true);
    expect(app.getState().fen).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1',
    );
  });
});

describe('s3 — en passant capture', () => {
  it('plays e5d6 en passant', () => {
    const app = new ChessApp();
    app.applyFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
    expect(app.submitMove('e5d6')).toBe(true);
    expect(app.getState().fen).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2');
  });
});

describe('s4 — promotion to queen', () => {
  it('promotes b7b8q', () => {
    const app = new ChessApp();
    app.applyFen('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1');
    expect(app.submitMove('b7b8q')).toBe(true);
    expect(app.getState().fen).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1');
  });
});

describe('s5 — pinned piece cannot move', () => {
  it('rejects e2c3 (knight pinned to king by rook)', () => {
    const app = new ChessApp();
    const fen = '4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1';
    app.applyFen(fen);
    expect(app.submitMove('e2c3')).toBe(false);
    expect(app.getState().fen).toBe(fen);
  });
});

describe('s6 — checkmate → white_won', () => {
  it('a1a8 delivers back-rank mate', () => {
    const app = new ChessApp();
    app.applyFen('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
    expect(app.submitMove('a1a8')).toBe(true);
    expect(app.getState().status).toBe('white_won');
  });
});

describe('s7 — stalemate → draw', () => {
  it('f5f7 stalemates black', () => {
    const app = new ChessApp();
    app.applyFen('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1');
    expect(app.submitMove('f5f7')).toBe(true);
    expect(app.getState().status).toBe('draw');
  });
});

describe('s8 — 50-move rule → draw', () => {
  it('a1a2 ticks halfmove to 100', () => {
    const app = new ChessApp();
    app.applyFen('4k3/8/8/8/8/8/8/R3K3 w - - 99 60');
    expect(app.submitMove('a1a2')).toBe(true);
    expect(app.getState().status).toBe('draw');
  });
});

describe('reset', () => {
  it('returns to the start position with cleared history', () => {
    const app = new ChessApp();
    app.submitMove('e2e4');
    app.reset();
    const s = app.getState();
    expect(s.fen).toBe(START_FEN);
    expect(s.status).toBe('in_progress');
    expect(s.turn).toBe('white');
    expect(s.moveCount).toBe(0);
    expect(s.lastMove).toBe('');
    expect(s.moveHistory).toEqual([]);
  });
});

describe('garbage move input is a no-op', () => {
  it('does not change state', () => {
    const app = new ChessApp();
    const before = app.getState().fen;
    expect(app.submitMove('zzzz')).toBe(false);
    expect(app.getState().fen).toBe(before);
  });
});
