// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * End-to-end DOM contract test. Mounts the same markup index.html ships, imports
 * the real wiring in main.ts, and drives it the way pagehub-browser does:
 * set fen-input -> click apply-fen -> set uci-input -> click submit-move ->
 * read data-* off [data-testid="board"]. This guards the wiring, not just the
 * engine.
 */

const BOARD_MARKUP = `
  <div
    data-testid="board"
    id="board"
    data-fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    data-turn="white"
    data-status="in_progress"
    data-move-count="0"
    data-last-move=""
    data-move-history=""
  >
    <div id="squares" class="squares"></div>
  </div>
  <div id="message" class="message"></div>
  <input data-testid="fen-input" id="fen-input" type="text" />
  <button data-testid="apply-fen" id="apply-fen" type="button">Set Position</button>
  <input data-testid="uci-input" id="uci-input" type="text" />
  <button data-testid="submit-move" id="submit-move" type="button">Submit</button>
  <button data-testid="reset-startpos" id="reset-startpos" type="button">Reset</button>
`;

function byTestId<T extends HTMLElement>(id: string): T {
  const el = document.querySelector<T>(`[data-testid="${id}"]`);
  if (!el) throw new Error(`no element with data-testid=${id}`);
  return el;
}

function setInput(testid: string, text: string): void {
  const el = byTestId<HTMLInputElement>(testid);
  el.value = text; // pagehub-browser /type with clear:true ends here
}

function click(testid: string): void {
  byTestId<HTMLButtonElement>(testid).click();
}

function attr(name: string): string {
  return byTestId('board').getAttribute(name) ?? '';
}

/** Replicate one grading step: apply a FEN, submit a UCI, return data-*. */
function applyFen(fen: string): void {
  setInput('fen-input', fen);
  click('apply-fen');
}
function submitMove(uci: string): void {
  setInput('uci-input', uci);
  click('submit-move');
}

beforeEach(async () => {
  document.body.innerHTML = BOARD_MARKUP;
  // main.ts binds its listeners at import time, so reset the module registry
  // to force a fresh evaluation that binds to the DOM we just mounted.
  vi.resetModules();
  await import('./main.ts');
});

describe('DOM contract — full grader fixture replay', () => {
  it('S1 kingside castle, then illegal repeat leaves fen unchanged', () => {
    applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    submitMove('e1g1');
    expect(attr('data-fen')).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1',
    );
    submitMove('e1g1');
    expect(attr('data-fen')).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1',
    );
  });

  it('S2 kingside rejected without right, queenside accepted', () => {
    applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1');
    submitMove('e1g1');
    expect(attr('data-fen')).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1',
    );
    submitMove('e1c1');
    expect(attr('data-fen')).toBe(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1',
    );
  });

  it('S3 en passant', () => {
    applyFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
    submitMove('e5d6');
    expect(attr('data-fen')).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2');
  });

  it('S4 promotion to queen', () => {
    applyFen('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1');
    submitMove('b7b8q');
    expect(attr('data-fen')).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1');
  });

  it('S5 pinned knight rejected', () => {
    applyFen('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1');
    submitMove('e2c3');
    expect(attr('data-fen')).toBe('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1');
  });

  it('S6 checkmate -> white_won', () => {
    applyFen('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
    submitMove('a1a8');
    expect(attr('data-status')).toBe('white_won');
  });

  it('S7 stalemate -> draw', () => {
    applyFen('7k/8/6K1/5Q2/8/8/8/8 w - - 0 1');
    submitMove('f5f7');
    expect(attr('data-status')).toBe('draw');
  });

  it('S8 fifty-move rule -> draw', () => {
    applyFen('4k3/8/8/8/8/8/8/R3K3 w - - 99 60');
    submitMove('a1a2');
    expect(attr('data-status')).toBe('draw');
  });

  it('reset-startpos clears everything', () => {
    applyFen('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
    submitMove('a1a8');
    click('reset-startpos');
    expect(attr('data-fen')).toBe(
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    );
    expect(attr('data-status')).toBe('in_progress');
    expect(attr('data-turn')).toBe('white');
    expect(attr('data-move-count')).toBe('0');
    expect(attr('data-last-move')).toBe('');
    expect(attr('data-move-history')).toBe('');
  });

  it('legal move updates history/count/last-move/turn', () => {
    applyFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    submitMove('e2e4');
    expect(attr('data-turn')).toBe('black');
    expect(attr('data-move-count')).toBe('1');
    expect(attr('data-last-move')).toBe('e2e4');
    expect(attr('data-move-history')).toBe('e2e4');
  });

  it('garbage uci leaves state untouched', () => {
    applyFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    const before = attr('data-fen');
    submitMove('not-a-move');
    expect(attr('data-fen')).toBe(before);
    expect(attr('data-move-count')).toBe('0');
  });
});
