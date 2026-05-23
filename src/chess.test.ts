import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'

describe('chess.js integration', () => {
  it('validates kingside castle with rights', () => {
    const game = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1')
    const move = game.move({ from: 'e1', to: 'g1' })
    expect(move).not.toBeNull()
    expect(game.fen()).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1')
  })

  it('rejects kingside castle without K right', () => {
    const game = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')
    expect(() => game.move({ from: 'e1', to: 'g1' })).toThrow()
    expect(game.fen()).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')
  })

  it('accepts queenside castle with Q right', () => {
    const game = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')
    const move = game.move({ from: 'e1', to: 'c1' })
    expect(move).not.toBeNull()
    expect(game.fen()).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1')
  })

  it('handles en passant', () => {
    const game = new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2')
    const move = game.move({ from: 'e5', to: 'd6' })
    expect(move).not.toBeNull()
    expect(game.fen()).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2')
  })

  it('handles promotion to queen', () => {
    const game = new Chess('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1')
    const move = game.move({ from: 'b7', to: 'b8', promotion: 'q' })
    expect(move).not.toBeNull()
    expect(game.fen()).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1')
  })

  it('rejects pinned piece move', () => {
    const game = new Chess('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1')
    expect(() => game.move({ from: 'e2', to: 'c3' })).toThrow()
    expect(game.fen()).toBe('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1')
  })

  it('detects checkmate', () => {
    const game = new Chess('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')
    const move = game.move({ from: 'a1', to: 'a8' })
    expect(move).not.toBeNull()
    expect(game.isCheckmate()).toBe(true)
  })

  it('detects stalemate', () => {
    const game = new Chess('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1')
    const move = game.move({ from: 'f5', to: 'f7' })
    expect(move).not.toBeNull()
    expect(game.isStalemate()).toBe(true)
    expect(game.isDraw()).toBe(true)
  })

  it('detects 50-move rule', () => {
    const game = new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 99 60')
    const move = game.move({ from: 'a1', to: 'a2' })
    expect(move).not.toBeNull()
    expect(game.isDraw()).toBe(true)
  })
})
