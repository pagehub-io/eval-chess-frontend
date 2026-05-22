import { Chess } from 'chess.js';

const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

let game = new Chess();
let moveCount = 0;
let moveHistory: string[] = [];
let lastMove = '';

function getStatus(): string {
  if (game.isCheckmate()) {
    // game.turn() is the side that has been mated (their turn, but no legal moves)
    // the winner is the opposite color
    return game.turn() === 'b' ? 'white_won' : 'black_won';
  }
  if (game.isDraw()) {
    return 'draw';
  }
  return 'in_progress';
}

function getTurn(): string {
  return game.turn() === 'w' ? 'white' : 'black';
}

function updateBoardAttributes(): void {
  const board = document.querySelector<HTMLElement>('[data-testid="board"]')!;
  board.dataset['fen'] = game.fen();
  board.dataset['turn'] = getTurn();
  board.dataset['status'] = getStatus();
  board.dataset['moveCount'] = String(moveCount);
  board.dataset['lastMove'] = lastMove;
  board.dataset['moveHistory'] = moveHistory.join(' ');
}

const PIECE_SYMBOLS: Record<string, Record<string, string>> = {
  w: { p: '♙', r: '♖', n: '♘', b: '♗', q: '♕', k: '♔' },
  b: { p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚' },
};

function renderBoardSquares(): void {
  const container = document.querySelector<HTMLElement>('[data-testid="board"]')!;

  const existing = container.querySelector('.board-grid');
  if (existing) existing.remove();

  const grid = document.createElement('div');
  grid.className = 'board-grid';

  const boardState = game.board();

  // board()[0] = rank 8 (top), board()[7] = rank 1 (bottom)
  for (let rankIdx = 0; rankIdx < 8; rankIdx++) {
    for (let fileIdx = 0; fileIdx < 8; fileIdx++) {
      const square = document.createElement('div');
      // a8 = dark square; light squares have (rankIdx + fileIdx) odd
      const isLight = (rankIdx + fileIdx) % 2 === 1;
      square.className = `square ${isLight ? 'light' : 'dark'}`;

      const piece = boardState[rankIdx][fileIdx];
      if (piece) {
        const pieceEl = document.createElement('span');
        pieceEl.className = 'piece';
        pieceEl.textContent = PIECE_SYMBOLS[piece.color]?.[piece.type] ?? '';
        square.appendChild(pieceEl);
      }

      grid.appendChild(square);
    }
  }

  container.appendChild(grid);
}

function updateStatusBar(): void {
  const bar = document.getElementById('status-bar');
  if (!bar) return;
  const status = getStatus();
  if (status === 'white_won') bar.textContent = 'White wins by checkmate!';
  else if (status === 'black_won') bar.textContent = 'Black wins by checkmate!';
  else if (status === 'draw') bar.textContent = 'Draw!';
  else bar.textContent = `${getTurn()} to move`;
}

function fullUpdate(): void {
  updateBoardAttributes();
  renderBoardSquares();
  updateStatusBar();
}

function parseUCI(raw: string): { from: string; to: string; promotion?: string } | null {
  const s = raw.trim().toLowerCase();
  if (s.length < 4 || s.length > 5) return null;

  const from = s.slice(0, 2);
  const to = s.slice(2, 4);
  const promotion = s.length === 5 ? s[4] : undefined;

  const squareRe = /^[a-h][1-8]$/;
  if (!squareRe.test(from) || !squareRe.test(to)) return null;
  if (promotion !== undefined && !/^[qrbn]$/.test(promotion)) return null;

  return { from, to, promotion };
}

function initApp(): void {
  const fenInput = document.querySelector<HTMLInputElement>('[data-testid="fen-input"]')!;
  const applyFenBtn = document.querySelector<HTMLButtonElement>('[data-testid="apply-fen"]')!;
  const uciInput = document.querySelector<HTMLInputElement>('[data-testid="uci-input"]')!;
  const submitMoveBtn = document.querySelector<HTMLButtonElement>('[data-testid="submit-move"]')!;
  const resetBtn = document.querySelector<HTMLButtonElement>('[data-testid="reset-startpos"]')!;

  applyFenBtn.addEventListener('click', () => {
    const fen = fenInput.value.trim();
    if (!fen) return;

    const candidate = new Chess();
    try {
      candidate.load(fen);
      // Valid — adopt the new position
      game = candidate;
      moveCount = 0;
      moveHistory = [];
      lastMove = '';
      fullUpdate();
    } catch {
      // Invalid FEN — do nothing, leave state unchanged
    }
  });

  submitMoveBtn.addEventListener('click', () => {
    const raw = uciInput.value;
    const parsed = parseUCI(raw);
    if (!parsed) return; // Doesn't parse as UCI — do nothing

    try {
      const moveArg: { from: string; to: string; promotion?: string } = {
        from: parsed.from,
        to: parsed.to,
      };
      if (parsed.promotion !== undefined) {
        moveArg.promotion = parsed.promotion;
      }

      const result = game.move(moveArg);
      // result is the Move object; if we get here the move was legal
      const uciStr = result.from + result.to + (result.promotion ?? '');
      moveCount++;
      moveHistory.push(uciStr);
      lastMove = uciStr;
      fullUpdate();
    } catch {
      // Illegal move — do nothing, leave state unchanged
    }
  });

  resetBtn.addEventListener('click', () => {
    game = new Chess();
    moveCount = 0;
    moveHistory = [];
    lastMove = '';
    fullUpdate();
  });

  // Keyboard shortcuts: Enter in UCI input submits; Enter in FEN input applies
  uciInput.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter') submitMoveBtn.click();
  });
  fenInput.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter') applyFenBtn.click();
  });

  // Initial render at starting position
  game.load(STARTING_FEN);
  fullUpdate();
}

document.addEventListener('DOMContentLoaded', initApp);
