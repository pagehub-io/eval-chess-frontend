import { GameStore, type BoardSquare } from './game';

const PIECE_SYMBOLS: Record<string, string> = {
  wk: '♔',
  wq: '♕',
  wr: '♖',
  wb: '♗',
  wn: '♘',
  wp: '♙',
  bk: '♚',
  bq: '♛',
  br: '♜',
  bb: '♝',
  bn: '♞',
  bp: '♟',
};

function pieceSymbol(piece: BoardSquare): string {
  return PIECE_SYMBOLS[piece.color + piece.type] ?? '';
}

function requireEl<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing required element: ${selector}`);
  return el;
}

function init(): void {
  const store = new GameStore();

  const board = requireEl<HTMLDivElement>('[data-testid="board"]');
  const grid = requireEl<HTMLDivElement>('[data-testid="board-grid"]');
  const fenInput = requireEl<HTMLInputElement>('[data-testid="fen-input"]');
  const applyFen = requireEl<HTMLButtonElement>('[data-testid="apply-fen"]');
  const uciInput = requireEl<HTMLInputElement>('[data-testid="uci-input"]');
  const submitMove = requireEl<HTMLButtonElement>('[data-testid="submit-move"]');
  const resetBtn = requireEl<HTMLButtonElement>('[data-testid="reset-startpos"]');

  const statusTurn = requireEl<HTMLElement>('[data-testid="status-turn"]');
  const statusGame = requireEl<HTMLElement>('[data-testid="status-game"]');
  const statusLastMove = requireEl<HTMLElement>('[data-testid="status-last-move"]');
  const statusMoveCount = requireEl<HTMLElement>('[data-testid="status-move-count"]');

  function render(): void {
    const state = store.state();

    board.setAttribute('data-fen', state.fen);
    board.setAttribute('data-turn', state.turn);
    board.setAttribute('data-status', state.status);
    board.setAttribute('data-move-count', String(state.moveCount));
    board.setAttribute('data-last-move', state.lastMove);
    board.setAttribute('data-move-history', state.moveHistory.join(' '));

    statusTurn.textContent = state.turn;
    statusGame.textContent = state.status;
    statusLastMove.textContent = state.lastMove || '-';
    statusMoveCount.textContent = String(state.moveCount);

    const pieces = store.board();
    const frag = document.createDocumentFragment();
    for (let r = 0; r < 8; r++) {
      const row = pieces[r];
      if (!row) continue;
      for (let f = 0; f < 8; f++) {
        const sq = document.createElement('div');
        const dark = (r + f) % 2 === 1;
        sq.className = `sq ${dark ? 'dark' : 'light'}`;
        const file = String.fromCharCode('a'.charCodeAt(0) + f);
        const rank = 8 - r;
        sq.setAttribute('data-square', `${file}${rank}`);
        const piece = row[f];
        if (piece) {
          sq.textContent = pieceSymbol(piece);
        }
        frag.appendChild(sq);
      }
    }
    grid.replaceChildren(frag);
  }

  applyFen.addEventListener('click', () => {
    store.applyFen(fenInput.value);
    render();
  });

  submitMove.addEventListener('click', () => {
    store.submitMove(uciInput.value);
    render();
  });

  resetBtn.addEventListener('click', () => {
    store.reset();
    render();
  });

  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
