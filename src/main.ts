import { ChessGame } from './chess-game'

const game = new ChessGame()

// Initialize board with starting position
game.reset()

function getPieceSymbol(piece: string): string {
  const symbols: Record<string, string> = {
    'P': '♙',
    'N': '♘',
    'B': '♗',
    'R': '♖',
    'Q': '♕',
    'K': '♔',
    'p': '♟',
    'n': '♞',
    'b': '♝',
    'r': '♜',
    'q': '♛',
    'k': '♚',
  }
  return symbols[piece] || ''
}

function renderBoard(): void {
  const boardElement = document.querySelector('[data-testid="board"]')
  if (!boardElement) return

  // Clear existing squares
  boardElement.innerHTML = ''

  const pieces = game.getPieces()

  // Render squares from a8 to h1 (top-left to bottom-right)
  for (let rank = 8; rank >= 1; rank--) {
    for (let file = 0; file < 8; file++) {
      const fileChar = String.fromCharCode(97 + file) // a-h
      const square = fileChar + rank
      const piece = pieces.get(square) || ''

      const squareDiv = document.createElement('div')
      squareDiv.className = 'square'
      squareDiv.textContent = getPieceSymbol(piece)
      boardElement.appendChild(squareDiv)
    }
  }

  // Update data attributes
  boardElement.setAttribute('data-fen', game.getFEN())
  boardElement.setAttribute('data-turn', game.getTurn())
  boardElement.setAttribute('data-status', game.getStatus())
  boardElement.setAttribute('data-move-count', String(game.getMoveCount()))
  boardElement.setAttribute('data-last-move', game.getLastMove())
  boardElement.setAttribute('data-move-history', game.getMoveHistory())

  updateStatusDisplay()
}

function updateStatusDisplay(): void {
  const statusText = document.getElementById('status-text')
  const moveInfo = document.getElementById('move-info')

  if (statusText && moveInfo) {
    const status = game.getStatus()
    const statusMap: Record<string, string> = {
      'in_progress': 'In Progress',
      'white_won': 'White Won',
      'black_won': 'Black Won',
      'draw': 'Draw',
    }

    statusText.textContent = `Status: ${statusMap[status]}`

    const lastMove = game.getLastMove() || '-'
    moveInfo.textContent = `Move count: ${game.getMoveCount()} | Last move: ${lastMove}`
  }
}

function handleApplyFEN(): void {
  const fenInput = document.querySelector('[data-testid="fen-input"]') as HTMLInputElement
  if (!fenInput) return

  const fen = fenInput.value.trim()
  if (!fen) return

  const success = game.loadFEN(fen)
  if (success) {
    renderBoard()
  }
  // If FEN is invalid, board state remains unchanged (no re-render)
}

function handleSubmitMove(): void {
  const uciInput = document.querySelector('[data-testid="uci-input"]') as HTMLInputElement
  if (!uciInput) return

  const uci = uciInput.value.trim()
  if (!uci) return

  const success = game.submitMove(uci)
  if (success) {
    uciInput.value = ''
    renderBoard()
  }
  // If move is illegal, board state remains unchanged (no re-render)
}

function handleReset(): void {
  game.reset()
  const fenInput = document.querySelector('[data-testid="fen-input"]') as HTMLInputElement
  const uciInput = document.querySelector('[data-testid="uci-input"]') as HTMLInputElement

  if (fenInput) fenInput.value = ''
  if (uciInput) uciInput.value = ''

  renderBoard()
}

// Set up event listeners
document.addEventListener('DOMContentLoaded', () => {
  const applyFenBtn = document.querySelector('[data-testid="apply-fen"]')
  const submitMoveBtn = document.querySelector('[data-testid="submit-move"]')
  const resetBtn = document.querySelector('[data-testid="reset-startpos"]')

  if (applyFenBtn) applyFenBtn.addEventListener('click', handleApplyFEN)
  if (submitMoveBtn) submitMoveBtn.addEventListener('click', handleSubmitMove)
  if (resetBtn) resetBtn.addEventListener('click', handleReset)

  // Initial render
  renderBoard()
})
