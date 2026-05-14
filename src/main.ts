import { Chess } from 'chess.js';
import {
  getStatus,
  parseUci,
  tryLoadFen,
  tryMove,
  turnName,
  uciOf,
} from './chess-logic';

const PIECE_GLYPHS: Record<string, string> = {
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

function requireEl<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

const boardEl = requireEl<HTMLDivElement>('[data-testid="board"]');
const gridEl = requireEl<HTMLDivElement>('#board-grid');
const fenInput = requireEl<HTMLInputElement>('[data-testid="fen-input"]');
const uciInput = requireEl<HTMLInputElement>('[data-testid="uci-input"]');
const applyFenBtn = requireEl<HTMLButtonElement>('[data-testid="apply-fen"]');
const submitBtn = requireEl<HTMLButtonElement>('[data-testid="submit-move"]');
const resetBtn = requireEl<HTMLButtonElement>('[data-testid="reset-startpos"]');
const turnDisplay = requireEl<HTMLElement>('#turn-display');
const statusDisplay = requireEl<HTMLElement>('#status-display');
const countDisplay = requireEl<HTMLElement>('#count-display');
const lastDisplay = requireEl<HTMLElement>('#last-display');

let game: Chess = new Chess();
let history: string[] = [];
let lastMove = '';

function renderBoardSquares(): void {
  const board = game.board();
  const cells: string[] = [];
  for (let r = 0; r < 8; r++) {
    const row = board[r];
    if (!row) continue;
    for (let c = 0; c < 8; c++) {
      const sq = row[c] ?? null;
      const fileChar = String.fromCharCode(97 + c);
      const rankChar = String(8 - r);
      const sqName = `${fileChar}${rankChar}`;
      const isLight = (r + c) % 2 === 0;
      const sqClass = isLight ? 'sq light' : 'sq dark';
      let inner = '';
      let pieceClass = '';
      if (sq) {
        const key = `${sq.color}${sq.type}`;
        inner = PIECE_GLYPHS[key] ?? '';
        pieceClass = ` piece-${sq.color}`;
      }
      cells.push(
        `<div class="${sqClass}${pieceClass}" data-testid="square-${sqName}">${inner}</div>`,
      );
    }
  }
  gridEl.innerHTML = cells.join('');
}

function render(): void {
  const fen = game.fen();
  const status = getStatus(game);
  const turn = turnName(game);

  boardEl.setAttribute('data-fen', fen);
  boardEl.setAttribute('data-turn', turn);
  boardEl.setAttribute('data-status', status);
  boardEl.setAttribute('data-move-count', String(history.length));
  boardEl.setAttribute('data-last-move', lastMove);
  boardEl.setAttribute('data-move-history', history.join(' '));

  turnDisplay.textContent = turn;
  statusDisplay.textContent = status;
  countDisplay.textContent = String(history.length);
  lastDisplay.textContent = lastMove;

  renderBoardSquares();
}

function onApplyFen(): void {
  const raw = fenInput.value;
  const next = tryLoadFen(raw);
  if (!next) return;
  game = next;
  history = [];
  lastMove = '';
  render();
}

function onSubmitMove(): void {
  const parsed = parseUci(uciInput.value);
  if (!parsed) return;
  const ok = tryMove(game, parsed);
  if (!ok) return;
  const uci = uciOf(parsed);
  history.push(uci);
  lastMove = uci;
  render();
}

function onReset(): void {
  game = new Chess();
  history = [];
  lastMove = '';
  render();
}

applyFenBtn.addEventListener('click', onApplyFen);
submitBtn.addEventListener('click', onSubmitMove);
resetBtn.addEventListener('click', onReset);

uciInput.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') onSubmitMove();
});
fenInput.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') onApplyFen();
});

render();
