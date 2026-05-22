import { Chess } from 'chess.js';

const PIECE_SYMBOLS: Record<string, string> = {
  'wp': '♙', 'wn': '♘', 'wb': '♗', 'wr': '♖', 'wq': '♕', 'wk': '♔',
  'bp': '♟', 'bn': '♞', 'bb': '♝', 'br': '♜', 'bq': '♛', 'bk': '♚',
};

let game = new Chess();
let moveHistory: string[] = [];
let moveCount = 0;
let lastMove = '';

function getElements() {
  const board = document.querySelector<HTMLDivElement>('[data-testid="board"]')!;
  const fenInput = document.querySelector<HTMLInputElement>('[data-testid="fen-input"]')!;
  const applyFen = document.querySelector<HTMLButtonElement>('[data-testid="apply-fen"]')!;
  const uciInput = document.querySelector<HTMLInputElement>('[data-testid="uci-input"]')!;
  const submitMove = document.querySelector<HTMLButtonElement>('[data-testid="submit-move"]')!;
  const resetBtn = document.querySelector<HTMLButtonElement>('[data-testid="reset-startpos"]')!;
  const turnDisplay = document.getElementById('turn-display')!;
  const statusDisplay = document.getElementById('status-display')!;
  return { board, fenInput, applyFen, uciInput, submitMove, resetBtn, turnDisplay, statusDisplay };
}

function getStatus(): string {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? 'black_won' : 'white_won';
  }
  if (game.isStalemate() || game.isDraw()) {
    return 'draw';
  }
  return 'in_progress';
}

function getTurn(): string {
  return game.turn() === 'w' ? 'white' : 'black';
}

function updateBoard() {
  const { board, turnDisplay, statusDisplay } = getElements();

  const fen = game.fen();
  const turn = getTurn();
  const status = getStatus();

  board.setAttribute('data-fen', fen);
  board.setAttribute('data-turn', turn);
  board.setAttribute('data-status', status);
  board.setAttribute('data-move-count', String(moveCount));
  board.setAttribute('data-last-move', lastMove);
  board.setAttribute('data-move-history', moveHistory.join(' '));

  turnDisplay.textContent = turn;
  statusDisplay.textContent = status;

  renderBoardSquares(board);
}

function renderBoardSquares(board: HTMLDivElement) {
  board.innerHTML = '';

  const boardState = game.board();

  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const square = document.createElement('div');
      square.className = `square ${(rank + file) % 2 === 0 ? 'light' : 'dark'}`;

      const piece = boardState[rank][file];
      if (piece) {
        const key = piece.color + piece.type;
        square.textContent = PIECE_SYMBOLS[key] || '';
      }

      board.appendChild(square);
    }
  }
}

function parseUci(uci: string): { from: string; to: string; promotion?: string } | null {
  const trimmed = uci.trim().toLowerCase();

  if (trimmed.length < 4 || trimmed.length > 5) {
    return null;
  }

  const from = trimmed.slice(0, 2);
  const to = trimmed.slice(2, 4);
  const promotion = trimmed.length === 5 ? trimmed[4] : undefined;

  const fileRegex = /^[a-h]$/;
  const rankRegex = /^[1-8]$/;

  if (!fileRegex.test(from[0]) || !rankRegex.test(from[1])) {
    return null;
  }
  if (!fileRegex.test(to[0]) || !rankRegex.test(to[1])) {
    return null;
  }

  if (promotion && !['q', 'r', 'b', 'n'].includes(promotion)) {
    return null;
  }

  return { from, to, promotion };
}

function applyFenFromInput() {
  const { fenInput } = getElements();
  const fen = fenInput.value.trim();

  if (!fen) return;

  try {
    const testGame = new Chess();
    testGame.load(fen);
    game = testGame;
    moveHistory = [];
    moveCount = 0;
    lastMove = '';
    updateBoard();
  } catch {
    // Invalid FEN - do nothing, leave board unchanged
  }
}

function submitMoveFromInput() {
  const { uciInput } = getElements();
  const uci = uciInput.value;

  const parsed = parseUci(uci);
  if (!parsed) return;

  try {
    const result = game.move({
      from: parsed.from,
      to: parsed.to,
      promotion: parsed.promotion,
    });

    if (result) {
      const uciStr = parsed.from + parsed.to + (parsed.promotion || '');
      moveHistory.push(uciStr);
      moveCount++;
      lastMove = uciStr;
      updateBoard();
    }
  } catch {
    // Illegal move - do nothing
  }
}

function resetToStartPos() {
  game = new Chess();
  moveHistory = [];
  moveCount = 0;
  lastMove = '';
  updateBoard();
}

function init() {
  const { applyFen, submitMove, resetBtn } = getElements();

  applyFen.addEventListener('click', applyFenFromInput);
  submitMove.addEventListener('click', submitMoveFromInput);
  resetBtn.addEventListener('click', resetToStartPos);

  updateBoard();
}

document.addEventListener('DOMContentLoaded', init);
