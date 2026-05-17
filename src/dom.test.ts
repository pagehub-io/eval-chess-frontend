/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

async function setupDom(): Promise<void> {
  document.body.innerHTML = `
    <div id="board"
         data-testid="board"
         data-fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
         data-turn="white"
         data-status="in_progress"
         data-move-count="0"
         data-last-move=""
         data-move-history=""></div>
    <input type="text" data-testid="fen-input" />
    <button data-testid="apply-fen">Set</button>
    <input type="text" data-testid="uci-input" />
    <button data-testid="submit-move">Submit</button>
    <button data-testid="reset-startpos">Reset</button>
    <div id="info"></div>
  `;

  vi.resetModules();
  await import('./main.ts');
}

function $$(testid: string): HTMLElement {
  const el = document.querySelector(`[data-testid="${testid}"]`);
  if (!el) throw new Error(`Not found: ${testid}`);
  return el as HTMLElement;
}

function applyFen(fen: string): void {
  const input = $$('fen-input') as HTMLInputElement;
  input.value = fen;
  $$('apply-fen').click();
}

function submitMove(uci: string): void {
  const input = $$('uci-input') as HTMLInputElement;
  input.value = uci;
  $$('submit-move').click();
}

function getAttr(name: string): string {
  return $$('board').getAttribute(name) || '';
}

describe('DOM behavior via main.ts', () => {
  beforeEach(async () => {
    await setupDom();
  });

  it('initializes with starting position', () => {
    expect(getAttr('data-fen')).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(getAttr('data-turn')).toBe('white');
    expect(getAttr('data-status')).toBe('in_progress');
    expect(getAttr('data-move-count')).toBe('0');
    expect(getAttr('data-last-move')).toBe('');
    expect(getAttr('data-move-history')).toBe('');
  });

  it('s1: kingside castle changes FEN correctly', () => {
    applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    submitMove('e1g1');
    expect(getAttr('data-fen')).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1');
  });

  it('s1: illegal repeat after castle does not mutate', () => {
    applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    submitMove('e1g1');
    const fenAfter = getAttr('data-fen');
    submitMove('e1g1');
    expect(getAttr('data-fen')).toBe(fenAfter);
  });

  it('s2: castling rights enforced (no K-side)', () => {
    applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1');
    submitMove('e1g1');
    expect(getAttr('data-fen')).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1');
  });

  it('s2: queenside castle works', () => {
    applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1');
    submitMove('e1c1');
    expect(getAttr('data-fen')).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1');
  });

  it('s3: en passant capture', () => {
    applyFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
    submitMove('e5d6');
    expect(getAttr('data-fen')).toBe('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2');
  });

  it('s4: pawn promotion to queen', () => {
    applyFen('8/1P6/8/8/4k3/8/8/4K3 w - - 0 1');
    submitMove('b7b8q');
    expect(getAttr('data-fen')).toBe('1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1');
  });

  it('s5: pinned knight cannot move', () => {
    applyFen('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1');
    submitMove('e2c3');
    expect(getAttr('data-fen')).toBe('4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1');
  });

  it('reset clears state', () => {
    applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    submitMove('e1g1');
    $$('reset-startpos').click();
    expect(getAttr('data-fen')).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    expect(getAttr('data-turn')).toBe('white');
    expect(getAttr('data-status')).toBe('in_progress');
    expect(getAttr('data-move-count')).toBe('0');
    expect(getAttr('data-last-move')).toBe('');
    expect(getAttr('data-move-history')).toBe('');
  });

  it('invalid FEN does not mutate state', () => {
    const before = getAttr('data-fen');
    applyFen('not-a-valid-fen');
    expect(getAttr('data-fen')).toBe(before);
  });

  it('garbage UCI does not mutate state', () => {
    applyFen('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
    const before = getAttr('data-fen');
    submitMove('xxxxx');
    expect(getAttr('data-fen')).toBe(before);
  });

  it('move history accumulates correctly', () => {
    submitMove('e2e4');
    expect(getAttr('data-move-history')).toBe('e2e4');
    expect(getAttr('data-move-count')).toBe('1');
    expect(getAttr('data-last-move')).toBe('e2e4');
    submitMove('e7e5');
    expect(getAttr('data-move-history')).toBe('e2e4 e7e5');
    expect(getAttr('data-move-count')).toBe('2');
    expect(getAttr('data-last-move')).toBe('e7e5');
  });
});
