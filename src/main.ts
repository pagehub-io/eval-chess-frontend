import { Chess } from 'chess.js'

const PIECE_UNICODE: Record<string, string> = {
  'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙',
  'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟'
}

let game = new Chess()
let moveHistory: string[] = []

function getElements() {
  return {
    board: document.getElementById('board') as HTMLDivElement,
    fenInput: document.getElementById('fen-input') as HTMLInputElement,
    applyFen: document.getElementById('apply-fen') as HTMLButtonElement,
    uciInput: document.getElementById('uci-input') as HTMLInputElement,
    submitMove: document.getElementById('submit-move') as HTMLButtonElement,
    resetStartpos: document.getElementById('reset-startpos') as HTMLButtonElement,
    status: document.getElementById('status') as HTMLDivElement
  }
}

function computeStatus(): 'in_progress' | 'white_won' | 'black_won' | 'draw' {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? 'black_won' : 'white_won'
  }
  if (game.isDraw()) {
    return 'draw'
  }
  return 'in_progress'
}

function updateBoard(): void {
  const { board, status: statusEl } = getElements()

  const fen = game.fen()
  const turn = game.turn() === 'w' ? 'white' : 'black'
  const gameStatus = computeStatus()

  board.setAttribute('data-fen', fen)
  board.setAttribute('data-turn', turn)
  board.setAttribute('data-status', gameStatus)
  board.setAttribute('data-move-count', String(moveHistory.length))
  board.setAttribute('data-last-move', moveHistory.length > 0 ? moveHistory[moveHistory.length - 1] : '')
  board.setAttribute('data-move-history', moveHistory.join(' '))

  renderPieces()

  let statusText = `Turn: ${turn}`
  if (gameStatus === 'white_won') statusText = 'Checkmate! White wins.'
  else if (gameStatus === 'black_won') statusText = 'Checkmate! Black wins.'
  else if (gameStatus === 'draw') statusText = 'Draw!'
  else if (game.isCheck()) statusText += ' (Check)'

  statusEl.textContent = statusText
}

function renderPieces(): void {
  const { board } = getElements()
  board.innerHTML = ''

  const boardState = game.board()

  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const square = document.createElement('div')
      const isLight = (rank + file) % 2 === 0
      square.className = `square ${isLight ? 'light' : 'dark'}`

      const piece = boardState[rank][file]
      if (piece) {
        const pieceChar = piece.color === 'w'
          ? piece.type.toUpperCase()
          : piece.type.toLowerCase()
        square.textContent = PIECE_UNICODE[pieceChar] || ''
      }

      board.appendChild(square)
    }
  }
}

function parseUci(uci: string): { from: string; to: string; promotion?: string } | null {
  const trimmed = uci.trim().toLowerCase()

  if (trimmed.length < 4 || trimmed.length > 5) {
    return null
  }

  const from = trimmed.slice(0, 2)
  const to = trimmed.slice(2, 4)
  const promotion = trimmed.length === 5 ? trimmed[4] : undefined

  const validSquare = (sq: string) => {
    if (sq.length !== 2) return false
    const file = sq[0]
    const rank = sq[1]
    return file >= 'a' && file <= 'h' && rank >= '1' && rank <= '8'
  }

  if (!validSquare(from) || !validSquare(to)) {
    return null
  }

  if (promotion && !['q', 'r', 'b', 'n'].includes(promotion)) {
    return null
  }

  return { from, to, promotion }
}

function handleApplyFen(): void {
  const { fenInput } = getElements()
  const fen = fenInput.value.trim()

  if (!fen) return

  try {
    const testGame = new Chess()
    testGame.load(fen)
    game = testGame
    moveHistory = []
    updateBoard()
  } catch {
    // Invalid FEN - do nothing, leave state unchanged
  }
}

function handleSubmitMove(): void {
  const { uciInput } = getElements()
  const uci = uciInput.value.trim()

  if (!uci) return

  const parsed = parseUci(uci)
  if (!parsed) return

  try {
    const result = game.move({
      from: parsed.from,
      to: parsed.to,
      promotion: parsed.promotion
    })

    if (result) {
      const uciMove = parsed.from + parsed.to + (parsed.promotion || '')
      moveHistory.push(uciMove)
      updateBoard()
    }
  } catch {
    // Illegal move - do nothing, leave state unchanged
  }
}

function handleReset(): void {
  game = new Chess()
  moveHistory = []
  updateBoard()

  const { fenInput, uciInput } = getElements()
  fenInput.value = ''
  uciInput.value = ''
}

function init(): void {
  const { applyFen, submitMove, resetStartpos } = getElements()

  applyFen.addEventListener('click', handleApplyFen)
  submitMove.addEventListener('click', handleSubmitMove)
  resetStartpos.addEventListener('click', handleReset)

  updateBoard()
}

document.addEventListener('DOMContentLoaded', init)
