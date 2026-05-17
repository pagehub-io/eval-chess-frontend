import { describe, it, expect } from 'vitest'
import { ChessGame } from './chess-game'

describe('ChessGame', () => {
  it('initializes with starting position', () => {
    const game = new ChessGame()
    game.reset()
    expect(game.getFEN()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
    expect(game.getTurn()).toBe('white')
    expect(game.getStatus()).toBe('in_progress')
    expect(game.getMoveCount()).toBe(0)
    expect(game.getLastMove()).toBe('')
    expect(game.getMoveHistory()).toBe('')
  })

  it('accepts legal moves', () => {
    const game = new ChessGame()
    game.reset()
    const success = game.submitMove('e2e4')
    expect(success).toBe(true)
    expect(game.getMoveCount()).toBe(1)
    expect(game.getLastMove()).toBe('e2e4')
    expect(game.getTurn()).toBe('black')
  })

  it('rejects illegal moves', () => {
    const game = new ChessGame()
    game.reset()
    const fenBefore = game.getFEN()
    const success = game.submitMove('e2e5') // illegal move (pawn can only move 1 or 2 squares)
    expect(success).toBe(false)
    expect(game.getFEN()).toBe(fenBefore)
    expect(game.getMoveCount()).toBe(0)
  })

  it('handles castling', () => {
    const game = new ChessGame()
    game.loadFEN('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1')
    expect(game.submitMove('e1g1')).toBe(true)
    expect(game.getFEN()).toContain('R4RK1')
  })

  it('respects castling rights', () => {
    const game = new ChessGame()
    // No kingside castling right (only Qkq)
    game.loadFEN('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1')
    const fenBefore = game.getFEN()
    const success = game.submitMove('e1g1') // Should fail - no K right
    expect(success).toBe(false)
    expect(game.getFEN()).toBe(fenBefore)
  })

  it('handles en passant', () => {
    const game = new ChessGame()
    game.loadFEN('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2')
    expect(game.submitMove('e5d6')).toBe(true)
    expect(game.getFEN()).toContain('3P4')
  })

  it('handles pawn promotion', () => {
    const game = new ChessGame()
    game.loadFEN('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1')
    expect(game.submitMove('b7b8q')).toBe(true)
    expect(game.getFEN()).toContain('1Q6')
  })

  it('detects pinned pieces', () => {
    const game = new ChessGame()
    game.loadFEN('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1')
    const fenBefore = game.getFEN()
    // Knight pinned to king, cannot move
    const success = game.submitMove('e2c3')
    expect(success).toBe(false)
    expect(game.getFEN()).toBe(fenBefore)
  })

  it('detects checkmate', () => {
    const game = new ChessGame()
    game.loadFEN('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')
    game.submitMove('a1a8') // Checkmate
    expect(game.getStatus()).toBe('white_won')
  })

  it('detects stalemate', () => {
    const game = new ChessGame()
    game.loadFEN('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1')
    game.submitMove('f5f7') // Stalemate
    expect(game.getStatus()).toBe('draw')
  })

  it('detects 50-move rule', () => {
    const game = new ChessGame()
    // FEN with halfmove clock at 99 (next non-pawn, non-capture move triggers draw)
    game.loadFEN('4k3/8/8/8/8/8/8/R3K3 w - - 99 60')
    game.submitMove('a1a2') // Non-pawn, non-capture move
    expect(game.getStatus()).toBe('draw')
  })

  it('loads valid FEN', () => {
    const game = new ChessGame()
    const fen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1'
    const success = game.loadFEN(fen)
    expect(success).toBe(true)
    expect(game.getFEN()).toBe(fen)
    expect(game.getMoveCount()).toBe(0)
    expect(game.getMoveHistory()).toBe('')
  })

  it('rejects invalid FEN', () => {
    const game = new ChessGame()
    game.loadFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
    const fenBefore = game.getFEN()
    const success = game.loadFEN('invalid fen string')
    expect(success).toBe(false)
    expect(game.getFEN()).toBe(fenBefore)
  })

  it('tracks move history', () => {
    const game = new ChessGame()
    game.reset()
    game.submitMove('e2e4')
    game.submitMove('e7e5')
    game.submitMove('g1f3')
    expect(game.getMoveHistory()).toBe('e2e4 e7e5 g1f3')
    expect(game.getMoveCount()).toBe(3)
  })

  it('resets game state', () => {
    const game = new ChessGame()
    game.reset()
    game.submitMove('e2e4')
    game.submitMove('e7e5')
    game.reset()
    expect(game.getMoveCount()).toBe(0)
    expect(game.getMoveHistory()).toBe('')
    expect(game.getFEN()).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
  })
})
