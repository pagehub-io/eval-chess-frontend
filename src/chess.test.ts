import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'

describe('chess.js integration', () => {
  it('validates starting position FEN', () => {
    const game = new Chess()
    expect(game.fen()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
  })

  it('accepts legal move e2e4', () => {
    const game = new Chess()
    const result = game.move({ from: 'e2', to: 'e4' })
    expect(result).not.toBeNull()
    expect(game.fen()).toBe('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')
  })

  it('rejects illegal move e2e5 (pawn cannot move 3 squares)', () => {
    const game = new Chess()
    expect(() => game.move({ from: 'e2', to: 'e5' })).toThrow()
  })

  it('handles kingside castling', () => {
    const game = new Chess()
    game.load('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1')
    const result = game.move({ from: 'e1', to: 'g1' })
    expect(result).not.toBeNull()
    expect(game.fen()).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1')
  })

  it('handles queenside castling', () => {
    const game = new Chess()
    game.load('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')
    const result = game.move({ from: 'e1', to: 'c1' })
    expect(result).not.toBeNull()
    expect(game.fen()).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1')
  })

  it('rejects castling without rights', () => {
    const game = new Chess()
    game.load('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')
    expect(() => game.move({ from: 'e1', to: 'g1' })).toThrow()
  })

  it('handles en passant', () => {
    const game = new Chess()
    game.load('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2')
    const result = game.move({ from: 'e5', to: 'd6' })
    expect(result).not.toBeNull()
    expect(game.fen()).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2')
  })

  it('handles pawn promotion', () => {
    const game = new Chess()
    game.load('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1')
    const result = game.move({ from: 'b7', to: 'b8', promotion: 'q' })
    expect(result).not.toBeNull()
    expect(game.fen()).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1')
  })

  it('rejects pinned piece move', () => {
    const game = new Chess()
    game.load('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1')
    expect(() => game.move({ from: 'e2', to: 'c3' })).toThrow()
  })

  it('detects checkmate', () => {
    const game = new Chess()
    game.load('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')
    game.move({ from: 'a1', to: 'a8' })
    expect(game.isCheckmate()).toBe(true)
  })

  it('detects stalemate', () => {
    const game = new Chess()
    game.load('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1')
    game.move({ from: 'f5', to: 'f7' })
    expect(game.isStalemate()).toBe(true)
    expect(game.isDraw()).toBe(true)
  })

  it('detects 50-move rule draw', () => {
    const game = new Chess()
    game.load('4k3/8/8/8/8/8/8/R3K3 w - - 99 60')
    game.move({ from: 'a1', to: 'a2' })
    expect(game.isDraw()).toBe(true)
  })
})
