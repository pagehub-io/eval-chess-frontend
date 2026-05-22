import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'

function parseUci(uci: string): { from: string; to: string; promotion?: string } | null {
  const trimmed = uci.trim().toLowerCase()
  if (trimmed.length < 4 || trimmed.length > 5) return null

  const from = trimmed.slice(0, 2)
  const to = trimmed.slice(2, 4)
  const promotion = trimmed.length === 5 ? trimmed[4] : undefined

  if (!/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to)) return null
  if (promotion && !/^[qrbn]$/.test(promotion)) return null

  return { from, to, promotion }
}

function tryMove(game: Chess, uci: string): boolean {
  const parsed = parseUci(uci)
  if (!parsed) return false
  try {
    const move = game.move({
      from: parsed.from,
      to: parsed.to,
      promotion: parsed.promotion
    })
    return move !== null
  } catch {
    return false
  }
}

function getStatus(chess: Chess): string {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? 'black_won' : 'white_won'
  }
  if (chess.isDraw()) {
    return 'draw'
  }
  return 'in_progress'
}

describe('Chess scenarios from eval', () => {
  it('S1: kingside castling', () => {
    const game = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1')
    expect(tryMove(game, 'e1g1')).toBe(true)
    expect(game.fen()).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1')
  })

  it('S1: illegal move after castling (e1g1 repeated)', () => {
    const game = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1')
    const fenBefore = game.fen()
    expect(tryMove(game, 'e1g1')).toBe(false)
    expect(game.fen()).toBe(fenBefore)
  })

  it('S2: no K-side castle right, e1g1 rejected', () => {
    const game = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')
    const fenBefore = game.fen()
    expect(tryMove(game, 'e1g1')).toBe(false)
    expect(game.fen()).toBe(fenBefore)
  })

  it('S2: Q-side castle allowed', () => {
    const game = new Chess('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')
    expect(tryMove(game, 'e1c1')).toBe(true)
    expect(game.fen()).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1')
  })

  it('S3: en passant capture', () => {
    const game = new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2')
    expect(tryMove(game, 'e5d6')).toBe(true)
    expect(game.fen()).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2')
  })

  it('S4: pawn promotion to queen', () => {
    const game = new Chess('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1')
    expect(tryMove(game, 'b7b8q')).toBe(true)
    expect(game.fen()).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1')
  })

  it('S5: pinned piece cannot move', () => {
    const game = new Chess('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1')
    const fenBefore = game.fen()
    expect(tryMove(game, 'e2c3')).toBe(false)
    expect(game.fen()).toBe(fenBefore)
  })

  it('S6: checkmate - white wins', () => {
    const game = new Chess('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')
    expect(tryMove(game, 'a1a8')).toBe(true)
    expect(getStatus(game)).toBe('white_won')
  })

  it('S7: stalemate - draw', () => {
    const game = new Chess('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1')
    expect(tryMove(game, 'f5f7')).toBe(true)
    expect(getStatus(game)).toBe('draw')
  })

  it('S8: 50-move rule - draw', () => {
    const game = new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 99 60')
    expect(tryMove(game, 'a1a2')).toBe(true)
    expect(getStatus(game)).toBe('draw')
  })
})
