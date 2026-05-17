import { Chess } from 'chess.js'

export type GameStatus = 'in_progress' | 'white_won' | 'black_won' | 'draw'
export type Turn = 'white' | 'black'

export class ChessGame {
  private game: Chess
  private moveHistory: string[] = []
  private moveCount: number = 0
  private lastMove: string = ''

  constructor() {
    this.game = new Chess()
  }

  getGame(): Chess {
    return this.game
  }

  getFEN(): string {
    return this.game.fen()
  }

  getTurn(): Turn {
    return this.game.turn() === 'w' ? 'white' : 'black'
  }

  getStatus(): GameStatus {
    if (this.game.isCheckmate()) {
      // Checkmate: the player who just moved won
      return this.game.turn() === 'w' ? 'black_won' : 'white_won'
    }
    if (this.game.isDraw()) {
      return 'draw'
    }
    return 'in_progress'
  }

  getMoveCount(): number {
    return this.moveCount
  }

  getLastMove(): string {
    return this.lastMove
  }

  getMoveHistory(): string {
    return this.moveHistory.join(' ')
  }

  loadFEN(fen: string): boolean {
    try {
      const testGame = new Chess(fen)
      // Valid FEN, now load it
      this.game = testGame
      this.moveHistory = []
      this.moveCount = 0
      this.lastMove = ''
      return true
    } catch {
      return false
    }
  }

  submitMove(uci: string): boolean {
    // Parse UCI: e.g., "e2e4" or "e7e8q"
    if (!uci || uci.length < 4) {
      return false
    }

    const from = uci.substring(0, 2)
    const to = uci.substring(2, 4)
    const promotion = uci.length > 4 ? uci[4] : undefined

    try {
      const moveObj: {
        from: string
        to: string
        promotion?: string
      } = { from, to }

      if (promotion) {
        moveObj.promotion = promotion
      }

      const move = this.game.move(moveObj)

      if (move === null) {
        // Move was illegal, revert
        return false
      }

      // Move was legal
      this.moveHistory.push(uci)
      this.moveCount++
      this.lastMove = uci

      return true
    } catch {
      return false
    }
  }

  reset(): void {
    this.game = new Chess()
    this.moveHistory = []
    this.moveCount = 0
    this.lastMove = ''
  }

  getPieces(): Map<string, string> {
    const pieces = new Map<string, string>()
    const board = this.game.board()

    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const piece = board[i][j]
        if (piece) {
          const file = String.fromCharCode(97 + j)
          const rank = String.fromCharCode(56 - i)
          const square = file + rank
          pieces.set(square, piece.color === 'w' ? piece.type.toUpperCase() : piece.type.toLowerCase())
        }
      }
    }

    return pieces
  }
}
