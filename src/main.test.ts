import { describe, it, expect, beforeEach } from "vitest";
import { init } from "./main";

function getBoard(): HTMLDivElement {
  return document.querySelector('[data-testid="board"]') as HTMLDivElement;
}

function getFenInput(): HTMLInputElement {
  return document.querySelector('[data-testid="fen-input"]') as HTMLInputElement;
}

function getUciInput(): HTMLInputElement {
  return document.querySelector('[data-testid="uci-input"]') as HTMLInputElement;
}

function clickApplyFen(): void {
  (document.querySelector('[data-testid="apply-fen"]') as HTMLButtonElement).click();
}

function clickSubmitMove(): void {
  (document.querySelector('[data-testid="submit-move"]') as HTMLButtonElement).click();
}

function setFen(fen: string): void {
  const input = getFenInput();
  input.value = fen;
  clickApplyFen();
}

function submitMove(uci: string): void {
  const input = getUciInput();
  input.value = uci;
  clickSubmitMove();
}

describe("Chess App - Eval Scenarios", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    init();
  });

  it("starts with initial position", () => {
    const board = getBoard();
    expect(board.getAttribute("data-fen")).toBe(
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    );
    expect(board.getAttribute("data-turn")).toBe("white");
    expect(board.getAttribute("data-status")).toBe("in_progress");
    expect(board.getAttribute("data-move-count")).toBe("0");
  });

  it("S1: kingside castling", () => {
    setFen("r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1");
    const board = getBoard();
    expect(board.getAttribute("data-fen")).toBe(
      "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1"
    );

    submitMove("e1g1");
    expect(board.getAttribute("data-fen")).toBe(
      "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1"
    );

    submitMove("e1g1");
    expect(board.getAttribute("data-fen")).toBe(
      "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1"
    );
  });

  it("S2: castling rights - no K right, only Q", () => {
    setFen("r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1");
    const board = getBoard();

    submitMove("e1g1");
    expect(board.getAttribute("data-fen")).toBe(
      "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1"
    );

    submitMove("e1c1");
    expect(board.getAttribute("data-fen")).toBe(
      "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1"
    );
  });

  it("S3: en passant", () => {
    setFen("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2");
    const board = getBoard();

    submitMove("e5d6");
    expect(board.getAttribute("data-fen")).toBe(
      "4k3/8/3P4/8/8/8/8/4K3 b - - 0 2"
    );
  });

  it("S4: promotion to queen", () => {
    setFen("8/1P6/8/8/4k3/8/8/4K3 w - - 0 1");
    const board = getBoard();

    submitMove("b7b8q");
    expect(board.getAttribute("data-fen")).toBe(
      "1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1"
    );
  });

  it("S5: pinned piece cannot move", () => {
    setFen("4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1");
    const board = getBoard();

    submitMove("e2c3");
    expect(board.getAttribute("data-fen")).toBe(
      "4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1"
    );
  });

  it("S6: checkmate -> white_won", () => {
    setFen("6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1");
    const board = getBoard();

    submitMove("a1a8");
    expect(board.getAttribute("data-status")).toBe("white_won");
  });

  it("S7: stalemate -> draw", () => {
    setFen("7k/8/6K1/5Q2/8/8/8/8 w - - 0 1");
    const board = getBoard();

    submitMove("f5f7");
    expect(board.getAttribute("data-status")).toBe("draw");
  });

  it("S8: 50-move rule -> draw", () => {
    setFen("4k3/8/8/8/8/8/8/R3K3 w - - 99 60");
    const board = getBoard();

    submitMove("a1a2");
    expect(board.getAttribute("data-status")).toBe("draw");
  });
});
