import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'
import { deriveStatus, loadFen, tryMove } from './game'

// Each case mirrors a grader scenario: load a FEN, attempt a UCI move,
// assert the resulting fen() / status against the python-chess-derived
// expectation from the fixture.

describe('rule conformance battery', () => {
  it('S1: kingside castling accepted', () => {
    const g = loadFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1')!
    expect(tryMove(g, 'e1g1')).toBe(true)
    expect(g.fen()).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1')
  })

  it('S1: replaying e1g1 after castling is illegal and does not mutate', () => {
    const g = loadFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1')!
    const before = g.fen()
    expect(tryMove(g, 'e1g1')).toBe(false)
    expect(g.fen()).toBe(before)
  })

  it('S2: e1g1 rejected when K castling right absent', () => {
    const g = loadFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')!
    const before = g.fen()
    expect(tryMove(g, 'e1g1')).toBe(false)
    expect(g.fen()).toBe(before)
  })

  it('S2: queenside castling accepted', () => {
    const g = loadFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')!
    expect(tryMove(g, 'e1c1')).toBe(true)
    expect(g.fen()).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1')
  })

  it('S3: en passant capture', () => {
    const g = loadFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2')!
    expect(tryMove(g, 'e5d6')).toBe(true)
    expect(g.fen()).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2')
  })

  it('S4: promotion to queen', () => {
    const g = loadFen('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1')!
    expect(tryMove(g, 'b7b8q')).toBe(true)
    expect(g.fen()).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1')
  })

  it('S5: pinned knight cannot move', () => {
    const g = loadFen('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1')!
    const before = g.fen()
    expect(tryMove(g, 'e2c3')).toBe(false)
    expect(g.fen()).toBe(before)
  })

  it('S6: checkmate -> white_won', () => {
    const g = loadFen('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')!
    expect(tryMove(g, 'a1a8')).toBe(true)
    expect(deriveStatus(g)).toBe('white_won')
  })

  it('S7: stalemate -> draw', () => {
    const g = loadFen('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1')!
    expect(tryMove(g, 'f5f7')).toBe(true)
    expect(deriveStatus(g)).toBe('draw')
  })

  it('S8: 50-move rule -> draw', () => {
    const g = loadFen('4k3/8/8/8/8/8/8/R3K3 w - - 99 60')!
    expect(tryMove(g, 'a1a2')).toBe(true)
    expect(deriveStatus(g)).toBe('draw')
  })
})

describe('invariants', () => {
  it('invalid FEN returns null (no mutation)', () => {
    expect(loadFen('not a fen')).toBeNull()
    expect(loadFen('')).toBeNull()
  })

  it('garbage UCI is rejected without throwing', () => {
    const g = new Chess()
    const before = g.fen()
    expect(tryMove(g, 'zzzz')).toBe(false)
    expect(tryMove(g, '')).toBe(false)
    expect(g.fen()).toBe(before)
  })

  it('in_progress for a fresh game', () => {
    expect(deriveStatus(new Chess())).toBe('in_progress')
  })
})
