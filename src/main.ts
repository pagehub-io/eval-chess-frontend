import { Chess } from 'chess.js'

const PIECE_UNICODE: Record<string, string> = {
  'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙',
  'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟'
}

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

let game = new Chess()
let moveHistory: string[] = []
let moveCount = 0
let lastMove = ''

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

function getStatus(chess: Chess): string {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? 'black_won' : 'white_won'
  }
  if (chess.isDraw()) {
    return 'draw'
  }
  return 'in_progress'
}

function getTurn(chess: Chess): string {
  return chess.turn() === 'w' ? 'white' : 'black'
}

function renderBoard(): void {
  const boardEl = document.querySelector('[data-testid="board"]') as HTMLElement
  if (!boardEl) return

  boardEl.setAttribute('data-fen', game.fen())
  boardEl.setAttribute('data-turn', getTurn(game))
  boardEl.setAttribute('data-status', getStatus(game))
  boardEl.setAttribute('data-move-count', String(moveCount))
  boardEl.setAttribute('data-last-move', lastMove)
  boardEl.setAttribute('data-move-history', moveHistory.join(' '))

  const gridEl = boardEl.querySelector('.board-grid') as HTMLElement
  if (!gridEl) return

  gridEl.innerHTML = ''
  const board = game.board()

  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const square = document.createElement('div')
      const isLight = (rank + file) % 2 === 0
      square.className = `square ${isLight ? 'light' : 'dark'}`

      const piece = board[rank][file]
      if (piece) {
        const symbol = piece.color === 'w' ? piece.type.toUpperCase() : piece.type.toLowerCase()
        square.textContent = PIECE_UNICODE[symbol] || ''
      }

      gridEl.appendChild(square)
    }
  }
}

function applyFen(): void {
  const input = document.querySelector('[data-testid="fen-input"]') as HTMLInputElement
  if (!input) return

  const fen = input.value.trim()
  if (!fen) return

  try {
    const testGame = new Chess(fen)
    game = testGame
    moveHistory = []
    moveCount = 0
    lastMove = ''
    renderBoard()
  } catch {
    // Invalid FEN - do nothing, leave state unchanged
  }
}

function submitMove(): void {
  const input = document.querySelector('[data-testid="uci-input"]') as HTMLInputElement
  if (!input) return

  const uci = input.value.trim()
  const parsed = parseUci(uci)
  if (!parsed) return

  try {
    const move = game.move({
      from: parsed.from,
      to: parsed.to,
      promotion: parsed.promotion
    })

    if (move) {
      const uciStr = parsed.promotion
        ? `${parsed.from}${parsed.to}${parsed.promotion}`
        : `${parsed.from}${parsed.to}`
      moveHistory.push(uciStr)
      moveCount++
      lastMove = uciStr
      renderBoard()
    }
  } catch {
    // Illegal move - do nothing
  }
}

function resetStartpos(): void {
  game = new Chess(START_FEN)
  moveHistory = []
  moveCount = 0
  lastMove = ''
  renderBoard()
}

function init(): void {
  document.querySelector('[data-testid="apply-fen"]')?.addEventListener('click', applyFen)
  document.querySelector('[data-testid="submit-move"]')?.addEventListener('click', submitMove)
  document.querySelector('[data-testid="reset-startpos"]')?.addEventListener('click', resetStartpos)

  renderBoard()
}

document.addEventListener('DOMContentLoaded', init)
