import { describe, expect, it } from 'vitest';
import { GameStore, parseUci } from '../src/game';

const STARTPOS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('parseUci', () => {
  it('parses 4-char UCI', () => {
    expect(parseUci('e2e4')).toEqual({ from: 'e2', to: 'e4' });
  });

  it('parses 5-char UCI with promotion', () => {
    expect(parseUci('b7b8q')).toEqual({ from: 'b7', to: 'b8', promotion: 'q' });
  });

  it('lowercases input', () => {
    expect(parseUci('E2E4')).toEqual({ from: 'e2', to: 'e4' });
  });

  it('rejects garbage', () => {
    expect(parseUci('')).toBeNull();
    expect(parseUci('xyz')).toBeNull();
    expect(parseUci('e2e9')).toBeNull();
    expect(parseUci('e2e4k')).toBeNull();
    expect(parseUci('i2i4')).toBeNull();
  });
});

describe('GameStore — starting state', () => {
  it('starts at the standard position', () => {
    const s = new GameStore();
    const st = s.state();
    expect(st.fen).toBe(STARTPOS);
    expect(st.turn).toBe('white');
    expect(st.status).toBe('in_progress');
    expect(st.moveCount).toBe(0);
    expect(st.lastMove).toBe('');
    expect(st.moveHistory).toEqual([]);
  });
});

describe('GameStore — applyFen', () => {
  it('loads a valid FEN', () => {
    const s = new GameStore();
    const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
    expect(s.applyFen(fen)).toBe(true);
    expect(s.state().fen).toBe(fen);
  });

  it('rejects an invalid FEN and leaves state unchanged', () => {
    const s = new GameStore();
    const before = s.state().fen;
    expect(s.applyFen('not a fen')).toBe(false);
    expect(s.state().fen).toBe(before);
  });

  it('rejects empty input', () => {
    const s = new GameStore();
    const before = s.state().fen;
    expect(s.applyFen('')).toBe(false);
    expect(s.applyFen('   ')).toBe(false);
    expect(s.state().fen).toBe(before);
  });
});

describe('Eval scenarios — rule conformance', () => {
  it('S1: kingside castle (e1g1) applies and produces the expected FEN', () => {
    const s = new GameStore();
    s.applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    expect(s.submitMove('e1g1')).toBe(true);
    expect(s.state().fen).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1',
    );

    // Now black to move — repeating e1g1 must be illegal and leave state unchanged.
    const after = s.state().fen;
    expect(s.submitMove('e1g1')).toBe(false);
    expect(s.state().fen).toBe(after);
  });

  it('S2: castling rights respected — no K right means e1g1 is rejected; e1c1 is accepted', () => {
    const s = new GameStore();
    const setup = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1';
    s.applyFen(setup);
    expect(s.submitMove('e1g1')).toBe(false);
    expect(s.state().fen).toBe(setup);

    expect(s.submitMove('e1c1')).toBe(true);
    expect(s.state().fen).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1',
    );
  });

  it('S3: en passant capture', () => {
    const s = new GameStore();
    s.applyFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
    expect(s.submitMove('e5d6')).toBe(true);
    expect(s.state().fen).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2');
  });

  it('S4: promotion to queen', () => {
    const s = new GameStore();
    s.applyFen('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1');
    expect(s.submitMove('b7b8q')).toBe(true);
    expect(s.state().fen).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1');
  });

  it('S5: pinned knight cannot move — FEN unchanged', () => {
    const s = new GameStore();
    const fen = '4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1';
    s.applyFen(fen);
    expect(s.submitMove('e2c3')).toBe(false);
    expect(s.state().fen).toBe(fen);
  });

  it('S6: checkmate by Ra1-a8 → status white_won', () => {
    const s = new GameStore();
    s.applyFen('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
    expect(s.submitMove('a1a8')).toBe(true);
    expect(s.state().status).toBe('white_won');
  });

  it('S7: stalemate by Qf5-f7 → status draw', () => {
    const s = new GameStore();
    s.applyFen('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1');
    expect(s.submitMove('f5f7')).toBe(true);
    expect(s.state().status).toBe('draw');
  });

  it('S8: 50-move rule (halfmove 99 → non-pawn non-capture → halfmove 100 → draw)', () => {
    const s = new GameStore();
    s.applyFen('4k3/8/8/8/8/8/8/R3K3 w - - 99 60');
    expect(s.submitMove('a1a2')).toBe(true);
    expect(s.state().status).toBe('draw');
  });
});

describe('GameStore — reset', () => {
  it('returns to the starting position and clears history', () => {
    const s = new GameStore();
    s.applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    s.submitMove('e1g1');
    s.reset();
    const st = s.state();
    expect(st.fen).toBe(STARTPOS);
    expect(st.moveCount).toBe(0);
    expect(st.lastMove).toBe('');
    expect(st.moveHistory).toEqual([]);
    expect(st.status).toBe('in_progress');
    expect(st.turn).toBe('white');
  });
});

describe('GameStore — illegal/garbage UCI input does nothing', () => {
  it('ignores empty input', () => {
    const s = new GameStore();
    const before = s.state().fen;
    expect(s.submitMove('')).toBe(false);
    expect(s.state().fen).toBe(before);
  });

  it('ignores malformed UCI', () => {
    const s = new GameStore();
    const before = s.state().fen;
    expect(s.submitMove('not-a-move')).toBe(false);
    expect(s.state().fen).toBe(before);
  });

  it('ignores legally-formed but illegal moves', () => {
    const s = new GameStore();
    const before = s.state().fen;
    // e2e5 is not a legal pawn move from start
    expect(s.submitMove('e2e5')).toBe(false);
    expect(s.state().fen).toBe(before);
  });
});
