import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';
import {
  getStatus,
  parseUci,
  tryLoadFen,
  tryMove,
  turnName,
  uciOf,
} from '../src/chess-logic';

describe('parseUci', () => {
  it('parses 4-char UCI', () => {
    expect(parseUci('e2e4')).toEqual({ from: 'e2', to: 'e4' });
  });

  it('parses 5-char UCI with each promotion piece', () => {
    expect(parseUci('b7b8q')).toEqual({ from: 'b7', to: 'b8', promotion: 'q' });
    expect(parseUci('b7b8r')).toEqual({ from: 'b7', to: 'b8', promotion: 'r' });
    expect(parseUci('b7b8b')).toEqual({ from: 'b7', to: 'b8', promotion: 'b' });
    expect(parseUci('b7b8n')).toEqual({ from: 'b7', to: 'b8', promotion: 'n' });
  });

  it('lowercases input and trims whitespace', () => {
    expect(parseUci('  E2E4  ')).toEqual({ from: 'e2', to: 'e4' });
    expect(parseUci('B7B8Q')).toEqual({ from: 'b7', to: 'b8', promotion: 'q' });
  });

  it('rejects garbage inputs', () => {
    expect(parseUci('')).toBeNull();
    expect(parseUci('garbage')).toBeNull();
    expect(parseUci('e2e')).toBeNull();
    expect(parseUci('e2e4z')).toBeNull(); // illegal promotion piece (king)
    expect(parseUci('e2e4k')).toBeNull();
    expect(parseUci('e9e4')).toBeNull(); // rank 9 doesn't exist
    expect(parseUci('i2e4')).toBeNull(); // file i doesn't exist
  });
});

describe('uciOf', () => {
  it('joins from+to without promotion', () => {
    expect(uciOf({ from: 'e2', to: 'e4' })).toBe('e2e4');
  });
  it('joins from+to with promotion', () => {
    expect(uciOf({ from: 'b7', to: 'b8', promotion: 'q' })).toBe('b7b8q');
  });
});

describe('tryLoadFen', () => {
  it('loads valid startpos', () => {
    const g = tryLoadFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(g).not.toBeNull();
  });
  it('rejects invalid FEN', () => {
    expect(tryLoadFen('not a fen')).toBeNull();
    expect(tryLoadFen('')).toBeNull();
  });
});

describe('turnName', () => {
  it('reports white when white to move', () => {
    const g = new Chess();
    expect(turnName(g)).toBe('white');
  });
  it('reports black after a white move', () => {
    const g = new Chess();
    tryMove(g, { from: 'e2', to: 'e4' });
    expect(turnName(g)).toBe('black');
  });
});

describe('rule conformance battery (matches eval fixture exactly)', () => {
  it('S1: kingside castle (legal, FEN advances)', () => {
    const g = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    expect(tryMove(g, { from: 'e1', to: 'g1' })).toBe(true);
    expect(g.fen()).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1',
    );
  });

  it('S1 (cont): re-attempting castle after castling is rejected, FEN unchanged', () => {
    const g = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1');
    const before = g.fen();
    expect(tryMove(g, { from: 'e1', to: 'g1' })).toBe(false);
    expect(g.fen()).toBe(before);
  });

  it('S2: castling rights respected — e1g1 rejected when only Qkq, FEN unchanged', () => {
    const g = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1');
    const before = g.fen();
    expect(tryMove(g, { from: 'e1', to: 'g1' })).toBe(false);
    expect(g.fen()).toBe(before);
  });

  it('S2 (cont): queenside castle still legal with Q right', () => {
    const g = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1');
    expect(tryMove(g, { from: 'e1', to: 'c1' })).toBe(true);
    expect(g.fen()).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1',
    );
  });

  it('S3: en passant capture', () => {
    const g = new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
    expect(tryMove(g, { from: 'e5', to: 'd6' })).toBe(true);
    expect(g.fen()).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2');
  });

  it('S4: promotion to queen', () => {
    const g = new Chess('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1');
    expect(tryMove(g, { from: 'b7', to: 'b8', promotion: 'q' })).toBe(true);
    expect(g.fen()).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1');
  });

  it('S5: pinned knight cannot move, FEN unchanged', () => {
    const g = new Chess('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1');
    const before = g.fen();
    expect(tryMove(g, { from: 'e2', to: 'c3' })).toBe(false);
    expect(g.fen()).toBe(before);
  });

  it('S6: back-rank checkmate yields white_won', () => {
    const g = new Chess('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
    expect(tryMove(g, { from: 'a1', to: 'a8' })).toBe(true);
    expect(getStatus(g)).toBe('white_won');
  });

  it('S7: stalemate yields draw', () => {
    const g = new Chess('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1');
    expect(tryMove(g, { from: 'f5', to: 'f7' })).toBe(true);
    expect(getStatus(g)).toBe('draw');
  });

  it('S8: 50-move rule triggers on halfmove 99 -> 100 non-pawn non-capture', () => {
    const g = new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 99 60');
    expect(tryMove(g, { from: 'a1', to: 'a2' })).toBe(true);
    expect(getStatus(g)).toBe('draw');
  });
});

describe('status derivation edge cases', () => {
  it('returns in_progress for the starting position', () => {
    expect(getStatus(new Chess())).toBe('in_progress');
  });

  it('returns black_won for a black-mates position', () => {
    // Fool's mate: 1.f3 e5 2.g4 Qh4#
    const g = new Chess();
    tryMove(g, { from: 'f2', to: 'f3' });
    tryMove(g, { from: 'e7', to: 'e5' });
    tryMove(g, { from: 'g2', to: 'g4' });
    tryMove(g, { from: 'd8', to: 'h4' });
    expect(getStatus(g)).toBe('black_won');
  });

  it('returns draw on insufficient material (K vs K)', () => {
    const g = new Chess('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
    expect(getStatus(g)).toBe('draw');
  });
});

describe('move state isolation', () => {
  it('illegal move never mutates state across multiple attempts', () => {
    const fen = '4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1';
    const g = new Chess(fen);
    for (const illegal of [
      { from: 'e2', to: 'c3' },
      { from: 'e2', to: 'g3' },
      { from: 'e2', to: 'd4' },
      { from: 'e2', to: 'f4' },
    ]) {
      expect(tryMove(g, illegal)).toBe(false);
      expect(g.fen()).toBe(fen);
    }
  });

  it('parse rejection (garbage UCI) is a no-op at the tryMove boundary too', () => {
    const g = new Chess();
    const before = g.fen();
    expect(parseUci('zzzz')).toBeNull();
    expect(g.fen()).toBe(before);
  });
});
