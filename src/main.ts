import { Chess } from 'chess.js'

const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

const PIECE_SYMBOLS: Record<string, string> = {
  'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙',
  'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟'
}

interface GameState {
  game: Chess
  moveHistory: string[]
  moveCount: number
  lastMove: string
}

const state: GameState = {
  game: new Chess(),
  moveHistory: [],
  moveCount: 0,
  lastMove: ''
}

function getStatus(): 'in_progress' | 'white_won' | 'black_won' | 'draw' {
  if (state.game.isCheckmate()) {
    return state.game.turn() === 'w' ? 'black_won' : 'white_won'
  }
  if (state.game.isDraw()) {
    return 'draw'
  }
  return 'in_progress'
}

function getTurn(): 'white' | 'black' {
  return state.game.turn() === 'w' ? 'white' : 'black'
}

function updateInfo(): void {
  const info = document.getElementById('info')
  if (!info) return

  const status = getStatus()
  const statusText = status === 'in_progress'
    ? `${getTurn()} to move`
    : status === 'draw'
      ? 'Draw'
      : `${status === 'white_won' ? 'White' : 'Black'} wins!`

  info.innerHTML = `
    <div><strong>FEN:</strong> ${state.game.fen()}</div>
    <div><strong>Status:</strong> ${statusText}</div>
    <div><strong>Moves:</strong> ${state.moveCount}</div>
    <div><strong>Last move:</strong> ${state.lastMove || 'none'}</div>
  `
}

function renderBoard(): void {
  const boardEl = document.getElementById('board')
  if (!boardEl) return

  boardEl.setAttribute('data-fen', state.game.fen())
  boardEl.setAttribute('data-turn', getTurn())
  boardEl.setAttribute('data-status', getStatus())
  boardEl.setAttribute('data-move-count', String(state.moveCount))
  boardEl.setAttribute('data-last-move', state.lastMove)
  boardEl.setAttribute('data-move-history', state.moveHistory.join(' '))

  boardEl.innerHTML = ''
  const board = state.game.board()
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const square = document.createElement('div')
      const isLight = (rank + file) % 2 === 0
      square.className = `square ${isLight ? 'light' : 'dark'}`

      const piece = board[rank][file]
      if (piece) {
        const symbol = piece.color === 'w' ? piece.type.toUpperCase() : piece.type.toLowerCase()
        square.textContent = PIECE_SYMBOLS[symbol] || ''
      }

      boardEl.appendChild(square)
    }
  }

  updateInfo()
}

function parseUci(uci: string): { from: string; to: string; promotion?: string } | null {
  const trimmed = uci.trim().toLowerCase()
  if (trimmed.length < 4 || trimmed.length > 5) return null

  const from = trimmed.slice(0, 2)
  const to = trimmed.slice(2, 4)
  const promotion = trimmed.length === 5 ? trimmed[4] : undefined

  const validSquare = (sq: string): boolean => {
    return sq.length === 2 &&
           sq[0] >= 'a' && sq[0] <= 'h' &&
           sq[1] >= '1' && sq[1] <= '8'
  }

  if (!validSquare(from) || !validSquare(to)) return null
  if (promotion && !['q', 'r', 'b', 'n'].includes(promotion)) return null

  return { from, to, promotion }
}

function handleApplyFen(): void {
  const input = document.querySelector<HTMLInputElement>('[data-testid="fen-input"]')
  if (!input) return

  const fen = input.value.trim()
  if (!fen) return

  try {
    const testGame = new Chess()
    testGame.load(fen)
    state.game = testGame
    state.moveHistory = []
    state.moveCount = 0
    state.lastMove = ''
    renderBoard()
  } catch {
    // Invalid FEN - do nothing, leave state unchanged
  }
}

function handleSubmitMove(): void {
  const status = getStatus()
  if (status !== 'in_progress') return

  const input = document.querySelector<HTMLInputElement>('[data-testid="uci-input"]')
  if (!input) return

  const parsed = parseUci(input.value)
  if (!parsed) return

  try {
    const move = state.game.move({
      from: parsed.from,
      to: parsed.to,
      promotion: parsed.promotion
    })

    if (move) {
      const uci = parsed.from + parsed.to + (parsed.promotion || '')
      state.moveHistory.push(uci)
      state.moveCount++
      state.lastMove = uci
      renderBoard()
    }
  } catch {
    // Invalid move - do nothing, leave state unchanged
  }
}

function handleReset(): void {
  state.game = new Chess(STARTING_FEN)
  state.moveHistory = []
  state.moveCount = 0
  state.lastMove = ''
  renderBoard()
}

function init(): void {
  renderBoard()

  document.querySelector('[data-testid="apply-fen"]')?.addEventListener('click', handleApplyFen)
  document.querySelector('[data-testid="submit-move"]')?.addEventListener('click', handleSubmitMove)
  document.querySelector('[data-testid="reset-startpos"]')?.addEventListener('click', handleReset)
}

document.addEventListener('DOMContentLoaded', init)
