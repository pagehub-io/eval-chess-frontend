import { Chess } from 'chess.js'

export const START_FEN =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

export type Status = 'in_progress' | 'white_won' | 'black_won' | 'draw'

/**
 * Derive the terminal/ongoing status from a chess.js game.
 * On checkmate the winner is the color that just moved (i.e. NOT the
 * side to move). chess.js's isDraw() is claim-aware (50-move, threefold,
 * insufficient material); stalemate is checked explicitly for clarity.
 */
export function deriveStatus(game: Chess): Status {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? 'black_won' : 'white_won'
  }
  if (game.isStalemate() || game.isDraw()) {
    return 'draw'
  }
  return 'in_progress'
}

export function turnName(game: Chess): 'white' | 'black' {
  return game.turn() === 'w' ? 'white' : 'black'
}

/**
 * Validate a FEN and return a fresh game positioned at it, or null if the
 * FEN is invalid. Never mutates any existing state.
 */
export function loadFen(fen: string): Chess | null {
  const trimmed = fen.trim()
  if (!trimmed) return null
  try {
    return new Chess(trimmed)
  } catch {
    return null
  }
}

/**
 * Attempt a UCI move (e.g. "e2e4", "e1g1", "b7b8q") on the given game.
 * Mutates `game` and returns true ONLY if the move is legal in the
 * current position. chess.js throws on an illegal/unparseable move before
 * mutating, so a false return leaves `game` exactly as it was.
 */
export function tryMove(game: Chess, uci: string): boolean {
  const m = uci.trim().toLowerCase()
  if (m.length < 4) return false
  const from = m.slice(0, 2)
  const to = m.slice(2, 4)
  const promotion = m.length >= 5 ? m[4] : undefined
  try {
    const move: { from: string; to: string; promotion?: string } = { from, to }
    if (promotion) move.promotion = promotion
    const result = game.move(move)
    return result !== null
  } catch {
    return false
  }
}
