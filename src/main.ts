import { Chess, type Square } from 'chess.js';

const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

interface State {
  chess: Chess;
  moveCount: number;
  lastMove: string;
  moveHistory: string[];
}

const state: State = {
  chess: new Chess(STARTING_FEN),
  moveCount: 0,
  lastMove: '',
  moveHistory: [],
};

function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector(selector);
  if (!el) throw new Error(`Element not found: ${selector}`);
  return el as T;
}

const board = $<HTMLDivElement>('[data-testid="board"]');
const fenInput = $<HTMLInputElement>('[data-testid="fen-input"]');
const applyFenBtn = $<HTMLButtonElement>('[data-testid="apply-fen"]');
const uciInput = $<HTMLInputElement>('[data-testid="uci-input"]');
const submitMoveBtn = $<HTMLButtonElement>('[data-testid="submit-move"]');
const resetBtn = $<HTMLButtonElement>('[data-testid="reset-startpos"]');
const info = document.getElementById('info');

function deriveStatus(): 'in_progress' | 'white_won' | 'black_won' | 'draw' {
  if (state.chess.isCheckmate()) {
    return state.chess.turn() === 'w' ? 'black_won' : 'white_won';
  }
  if (state.chess.isDraw()) {
    return 'draw';
  }
  return 'in_progress';
}

const PIECE_SYMBOLS: Record<string, string> = {
  P: '♙', N: '♘', B: '♗', R: '♖', Q: '♕', K: '♔',
  p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚',
};

function renderPieces(): void {
  let html = '';
  for (let row = 7; row >= 0; row--) {
    for (let col = 0; col < 8; col++) {
      const file = String.fromCharCode(97 + col);
      const rank = String(row + 1);
      const square = (file + rank) as Square;
      const isLight = (col + row) % 2 === 0;
      let symbol = '';
      try {
        const piece = state.chess.get(square);
        if (piece) {
          const key = piece.color === 'w' ? piece.type.toUpperCase() : piece.type;
          symbol = PIECE_SYMBOLS[key] || '';
        }
      } catch {
        // ignore
      }
      html += `<div class="square ${isLight ? 'light' : 'dark'}" data-testid="square-${square}">${symbol}</div>`;
    }
  }
  board.innerHTML = html;
}

function updateBoard(): void {
  const fen = state.chess.fen();
  const turn = state.chess.turn() === 'w' ? 'white' : 'black';
  const status = deriveStatus();

  board.setAttribute('data-fen', fen);
  board.setAttribute('data-turn', turn);
  board.setAttribute('data-status', status);
  board.setAttribute('data-move-count', String(state.moveCount));
  board.setAttribute('data-last-move', state.lastMove);
  board.setAttribute('data-move-history', state.moveHistory.join(' '));

  renderPieces();

  if (info) {
    info.innerHTML = `
      <div><b>FEN:</b> ${fen}</div>
      <div><b>Turn:</b> ${turn}</div>
      <div><b>Status:</b> ${status}</div>
      <div><b>Move count:</b> ${state.moveCount}</div>
      <div><b>Last move:</b> ${state.lastMove || '(none)'}</div>
      <div><b>History:</b> ${state.moveHistory.join(' ') || '(none)'}</div>
    `;
  }
}

function applyFen(): void {
  const fen = fenInput.value.trim();
  if (!fen) return;
  const testChess = new Chess();
  try {
    testChess.load(fen);
  } catch {
    return;
  }
  state.chess = testChess;
  state.moveCount = 0;
  state.lastMove = '';
  state.moveHistory = [];
  fenInput.value = '';
  updateBoard();
}

function submitMove(): void {
  const uci = uciInput.value.trim();
  if (uci.length < 4) return;

  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promotion = uci.length >= 5 ? uci[4] : undefined;

  let moveObj: { from: string; to: string; promotion?: string } | undefined;
  try {
    const moves = state.chess.moves({ verbose: true });
    moveObj = moves.find((m) =>
      m.from === from && m.to === to && (!promotion || m.promotion === promotion)
    );
  } catch {
    return;
  }

  if (!moveObj) return;

  try {
    state.chess.move(moveObj);
  } catch {
    return;
  }

  state.moveCount++;
  state.lastMove = uci;
  state.moveHistory.push(uci);
  uciInput.value = '';
  updateBoard();
}

function reset(): void {
  state.chess = new Chess(STARTING_FEN);
  state.moveCount = 0;
  state.lastMove = '';
  state.moveHistory = [];
  fenInput.value = '';
  uciInput.value = '';
  updateBoard();
}

applyFenBtn.addEventListener('click', applyFen);
submitMoveBtn.addEventListener('click', submitMove);
resetBtn.addEventListener('click', reset);

fenInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') applyFen();
});
uciInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitMove();
});

updateBoard();
