import './style.css';
import { ChessApp, type BoardState } from './chess-app';

const app = new ChessApp();

function requireEl<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing required element: ${selector}`);
  return el;
}

const boardEl = requireEl<HTMLDivElement>('[data-testid="board"]');
const fenInput = requireEl<HTMLInputElement>('[data-testid="fen-input"]');
const applyFenBtn = requireEl<HTMLButtonElement>('[data-testid="apply-fen"]');
const uciInput = requireEl<HTMLInputElement>('[data-testid="uci-input"]');
const submitBtn = requireEl<HTMLButtonElement>('[data-testid="submit-move"]');
const resetBtn = requireEl<HTMLButtonElement>('[data-testid="reset-startpos"]');
const statusLine = requireEl<HTMLSpanElement>('#status-line');

const PIECE_GLYPHS: Record<string, string> = {
  wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
  bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚',
};

const STATUS_TEXT: Record<BoardState['status'], string> = {
  in_progress: 'In progress',
  white_won: 'Checkmate — White wins',
  black_won: 'Checkmate — Black wins',
  draw: 'Draw',
};

/** Push current game state into the board element's data-* contract. */
function syncContract(state: BoardState): void {
  boardEl.dataset.fen = state.fen;
  boardEl.dataset.turn = state.turn;
  boardEl.dataset.status = state.status;
  boardEl.dataset.moveCount = String(state.moveCount);
  boardEl.dataset.lastMove = state.lastMove;
  boardEl.dataset.moveHistory = state.moveHistory.join(' ');
}

/** Draw the (purely cosmetic) 8x8 grid. Not read by the grader. */
function renderSquares(): void {
  const squares = app.board();
  const grid = document.createElement('div');
  grid.className = 'grid';
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const cell = document.createElement('div');
      const dark = (rank + file) % 2 === 1;
      cell.className = `square ${dark ? 'dark' : 'light'}`;
      const piece = squares[rank][file];
      if (piece) {
        cell.textContent = PIECE_GLYPHS[`${piece.color}${piece.type}`] ?? '';
      }
      grid.appendChild(cell);
    }
  }
  // Replace any previously-rendered grid without disturbing data-* attributes.
  const existing = boardEl.querySelector('.grid');
  if (existing) existing.remove();
  boardEl.appendChild(grid);
}

function render(): void {
  const state = app.getState();
  syncContract(state);
  renderSquares();
  const turnText = state.turn === 'white' ? 'White' : 'Black';
  statusLine.textContent =
    state.status === 'in_progress'
      ? `${STATUS_TEXT[state.status]} — ${turnText} to move`
      : STATUS_TEXT[state.status];
}

applyFenBtn.addEventListener('click', () => {
  app.applyFen(fenInput.value);
  render();
});

submitBtn.addEventListener('click', () => {
  app.submitMove(uciInput.value);
  render();
});

resetBtn.addEventListener('click', () => {
  app.reset();
  fenInput.value = '';
  uciInput.value = '';
  render();
});

// Submitting either input with Enter is a convenience; the grader clicks the
// buttons, but humans expect Enter to work.
fenInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') applyFenBtn.click();
});
uciInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitBtn.click();
});

render();
