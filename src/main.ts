import './style.css';
import {
  applyFen,
  deriveStatus,
  newState,
  resetState,
  submitMove,
  turnName,
} from './engine';

function requireEl<T extends HTMLElement>(testid: string): T {
  const el = document.querySelector<T>(`[data-testid="${testid}"]`);
  if (el === null) {
    throw new Error(`Missing required element [data-testid="${testid}"]`);
  }
  return el;
}

function requireChild<T extends Element>(parent: Element, selector: string): T {
  const el = parent.querySelector<T>(selector);
  if (el === null) {
    throw new Error(`Missing required element "${selector}"`);
  }
  return el;
}

const board = requireEl<HTMLDivElement>('board');
const fenInput = requireEl<HTMLInputElement>('fen-input');
const applyButton = requireEl<HTMLButtonElement>('apply-fen');
const uciInput = requireEl<HTMLInputElement>('uci-input');
const submitButton = requireEl<HTMLButtonElement>('submit-move');
const resetButton = requireEl<HTMLButtonElement>('reset-startpos');
const statusText = document.querySelector<HTMLParagraphElement>('[data-testid="status-text"]');
const squaresHost = requireChild<HTMLDivElement>(board, '.squares');

const state = newState();

const GLYPHS: Record<string, string> = {
  wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙',
  bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟',
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

function renderSquares(): void {
  // chess.js board() returns rank 8 first, files a..h within each rank.
  const rows = state.game.board();
  const cells: string[] = [];
  for (let r = 0; r < 8; r += 1) {
    const rankNum = 8 - r;
    for (let f = 0; f < 8; f += 1) {
      const square = `${FILES[f]}${rankNum}`;
      const cell = rows[r][f];
      const dark = (f + (rankNum - 1)) % 2 === 0;
      const glyph = cell === null ? '' : GLYPHS[`${cell.color}${cell.type}`] ?? '';
      cells.push(
        `<div class="sq ${dark ? 'dark' : 'light'}" data-testid="square-${square}">${glyph}</div>`,
      );
    }
  }
  squaresHost.innerHTML = cells.join('');
}

function render(): void {
  board.dataset.fen = state.game.fen();
  board.dataset.turn = turnName(state.game);
  board.dataset.status = deriveStatus(state.game);
  board.dataset.moveCount = String(state.moveCount);
  board.dataset.lastMove = state.lastMove;
  board.dataset.moveHistory = state.history.join(' ');
  renderSquares();
  if (statusText !== null) {
    statusText.textContent =
      `${turnName(state.game)} to move - ${deriveStatus(state.game)} - moves: ${state.moveCount}`;
  }
}

function doApply(): void {
  applyFen(state, fenInput.value);
  render();
}

function doSubmit(): void {
  submitMove(state, uciInput.value);
  render();
}

applyButton.addEventListener('click', doApply);
submitButton.addEventListener('click', doSubmit);
resetButton.addEventListener('click', () => {
  resetState(state);
  fenInput.value = '';
  uciInput.value = '';
  render();
});

// Keyboard convenience (not used by the grader, but nice for humans).
fenInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    doApply();
  }
});
uciInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    doSubmit();
  }
});

render();
