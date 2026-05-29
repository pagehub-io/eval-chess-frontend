// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from 'vitest';

// Drive the real wiring (src/main.ts against the DOM contract) exactly the way
// the browser-driven grader does: set an input's value, click a button by
// data-testid, then read data-* attributes off [data-testid="board"].
//
// The contract markup is inlined here (rather than read from index.html) so the
// test has no filesystem dependency and stays robust in any runner.
const CONTRACT_MARKUP = `
  <div
    data-testid="board"
    data-fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    data-turn="white"
    data-status="in_progress"
    data-move-count="0"
    data-last-move=""
    data-move-history=""
    class="board"
  >
    <div class="squares"></div>
  </div>
  <p class="status" data-testid="status-text"></p>
  <input id="fen-input" data-testid="fen-input" type="text" />
  <button data-testid="apply-fen" type="button">Set Position</button>
  <input id="uci-input" data-testid="uci-input" type="text" />
  <button data-testid="submit-move" type="button">Submit</button>
  <button data-testid="reset-startpos" type="button">Reset</button>
`;

function el<T extends HTMLElement>(testid: string): T {
  const node = document.querySelector<T>(`[data-testid="${testid}"]`);
  if (node === null) {
    throw new Error(`missing [data-testid="${testid}"]`);
  }
  return node;
}

function board(): HTMLElement {
  return el('board');
}

function type(testid: string, text: string): void {
  const input = el<HTMLInputElement>(testid);
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function click(testid: string): void {
  el<HTMLButtonElement>(testid).dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

/** One grader step: type FEN -> apply -> type UCI -> submit. */
function play(fen: string, uci: string): void {
  type('fen-input', fen);
  click('apply-fen');
  type('uci-input', uci);
  click('submit-move');
}

beforeAll(async () => {
  document.body.innerHTML = CONTRACT_MARKUP;
  // Importing main.ts wires the click/keydown handlers and renders on load.
  await import('../src/main');
});

describe('DOM contract (grader-style interaction)', () => {
  it('renders the start position on load', () => {
    expect(board().getAttribute('data-fen')).toBe(
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    );
    expect(board().getAttribute('data-turn')).toBe('white');
    expect(board().getAttribute('data-status')).toBe('in_progress');
  });

  it('S1: kingside castling updates data-fen; illegal repeat leaves it unchanged', () => {
    play('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', 'e1g1');
    expect(board().getAttribute('data-fen')).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1');
    expect(board().getAttribute('data-turn')).toBe('black');
    expect(board().getAttribute('data-last-move')).toBe('e1g1');
    expect(board().getAttribute('data-move-count')).toBe('1');

    type('uci-input', 'e1g1');
    click('submit-move');
    expect(board().getAttribute('data-fen')).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1');
  });

  it('S2: kingside rejected without right; queenside accepted', () => {
    play('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1', 'e1g1');
    expect(board().getAttribute('data-fen')).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1');
    type('uci-input', 'e1c1');
    click('submit-move');
    expect(board().getAttribute('data-fen')).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1');
  });

  it('S3: en passant', () => {
    play('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2', 'e5d6');
    expect(board().getAttribute('data-fen')).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2');
  });

  it('S4: promotion to queen', () => {
    play('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1', 'b7b8q');
    expect(board().getAttribute('data-fen')).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1');
  });

  it('S5: pinned knight rejected, data-fen unchanged', () => {
    play('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1', 'e2c3');
    expect(board().getAttribute('data-fen')).toBe('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1');
  });

  it('S6: checkmate -> data-status white_won', () => {
    play('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', 'a1a8');
    expect(board().getAttribute('data-status')).toBe('white_won');
  });

  it('S7: stalemate -> data-status draw', () => {
    play('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1', 'f5f7');
    expect(board().getAttribute('data-status')).toBe('draw');
  });

  it('S8: fifty-move rule -> data-status draw', () => {
    play('4k3/8/8/8/8/8/8/R3K3 w - - 99 60', 'a1a2');
    expect(board().getAttribute('data-status')).toBe('draw');
  });

  it('apply-fen ignores an invalid FEN (board unchanged)', () => {
    play('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1', 'b7b8q');
    const before = board().getAttribute('data-fen');
    type('fen-input', 'totally invalid fen');
    click('apply-fen');
    expect(board().getAttribute('data-fen')).toBe(before);
  });

  it('reset-startpos restores the start position and clears history', () => {
    play('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1', 'b7b8q');
    click('reset-startpos');
    expect(board().getAttribute('data-fen')).toBe(
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    );
    expect(board().getAttribute('data-status')).toBe('in_progress');
    expect(board().getAttribute('data-turn')).toBe('white');
    expect(board().getAttribute('data-move-count')).toBe('0');
    expect(board().getAttribute('data-last-move')).toBe('');
    expect(board().getAttribute('data-move-history')).toBe('');
  });
});
