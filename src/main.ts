import { ChessEngine } from './chess-engine';
import './styles.css';

const PIECE_MAP: Record<string, string> = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};

function requireEl<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing element: ${selector}`);
  return el;
}

const engine = new ChessEngine();

const board = requireEl<HTMLElement>('[data-testid="board"]');
const grid = requireEl<HTMLElement>('.board-grid');
const fenInput = requireEl<HTMLInputElement>('[data-testid="fen-input"]');
const applyFenBtn = requireEl<HTMLButtonElement>('[data-testid="apply-fen"]');
const uciInput = requireEl<HTMLInputElement>('[data-testid="uci-input"]');
const submitBtn = requireEl<HTMLButtonElement>('[data-testid="submit-move"]');
const resetBtn = requireEl<HTMLButtonElement>('[data-testid="reset-startpos"]');

function render(): void {
  const state = engine.getState();
  board.setAttribute('data-fen', state.fen);
  board.setAttribute('data-turn', state.turn);
  board.setAttribute('data-status', state.status);
  board.setAttribute('data-move-count', String(state.moveCount));
  board.setAttribute('data-last-move', state.lastMove);
  board.setAttribute('data-move-history', state.moveHistory.join(' '));
  renderGrid();
}

function renderGrid(): void {
  const b = engine.getBoard();
  const next = document.createDocumentFragment();
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const square = document.createElement('div');
      const isLight = (rank + file) % 2 === 0;
      square.className = `square ${isLight ? 'light' : 'dark'}`;
      const algebraic = `${String.fromCharCode(97 + file)}${8 - rank}`;
      square.setAttribute('data-testid', `square-${algebraic}`);
      const piece = b[rank][file];
      if (piece) {
        const ch = piece.color === 'w'
          ? piece.type.toUpperCase()
          : piece.type.toLowerCase();
        square.textContent = PIECE_MAP[ch] ?? '';
      }
      next.appendChild(square);
    }
  }
  grid.replaceChildren(next);
}

applyFenBtn.addEventListener('click', () => {
  engine.applyFen(fenInput.value);
  render();
});

submitBtn.addEventListener('click', () => {
  engine.submitMove(uciInput.value);
  render();
});

resetBtn.addEventListener('click', () => {
  engine.reset();
  render();
});

render();
