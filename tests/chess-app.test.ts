import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mountChessApp, _internals } from "../src/chess-app";

const STARTPOS = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

let root: HTMLElement;

function getBoard(): HTMLElement {
  const el = root.querySelector<HTMLElement>('[data-testid="board"]');
  if (!el) throw new Error("board not found");
  return el;
}

function setFen(fen: string): void {
  const input = root.querySelector<HTMLInputElement>('[data-testid="fen-input"]');
  if (!input) throw new Error("fen-input not found");
  input.value = fen;
  const btn = root.querySelector<HTMLButtonElement>('[data-testid="apply-fen"]');
  if (!btn) throw new Error("apply-fen not found");
  btn.click();
}

function submitUci(uci: string): void {
  const input = root.querySelector<HTMLInputElement>('[data-testid="uci-input"]');
  if (!input) throw new Error("uci-input not found");
  input.value = uci;
  const btn = root.querySelector<HTMLButtonElement>('[data-testid="submit-move"]');
  if (!btn) throw new Error("submit-move not found");
  btn.click();
}

function clickReset(): void {
  const btn = root.querySelector<HTMLButtonElement>('[data-testid="reset-startpos"]');
  if (!btn) throw new Error("reset not found");
  btn.click();
}

beforeEach(() => {
  document.body.innerHTML = "";
  root = document.createElement("div");
  document.body.appendChild(root);
  mountChessApp(root);
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("initial state", () => {
  it("starts at the standard FEN, white to move, in_progress", () => {
    const b = getBoard();
    expect(b.getAttribute("data-fen")).toBe(STARTPOS);
    expect(b.getAttribute("data-turn")).toBe("white");
    expect(b.getAttribute("data-status")).toBe("in_progress");
    expect(b.getAttribute("data-move-count")).toBe("0");
    expect(b.getAttribute("data-last-move")).toBe("");
    expect(b.getAttribute("data-move-history")).toBe("");
  });
});

describe("UCI parsing", () => {
  it("accepts standard 4-char UCI", () => {
    expect(_internals.parseUci("e2e4")).toEqual({ from: "e2", to: "e4" });
  });
  it("accepts promotion in UCI", () => {
    expect(_internals.parseUci("e7e8q")).toEqual({ from: "e7", to: "e8", promotion: "q" });
    expect(_internals.parseUci("a7a8n")).toEqual({ from: "a7", to: "a8", promotion: "n" });
  });
  it("normalizes case", () => {
    expect(_internals.parseUci("E2E4")).toEqual({ from: "e2", to: "e4" });
  });
  it("rejects garbage", () => {
    expect(_internals.parseUci("garbage")).toBeNull();
    expect(_internals.parseUci("")).toBeNull();
    expect(_internals.parseUci("e2e9")).toBeNull();
    expect(_internals.parseUci("e2e4k")).toBeNull();
    expect(_internals.parseUci("e2")).toBeNull();
  });
});

describe("FEN validation", () => {
  it("recognizes valid FENs", () => {
    expect(_internals.isValidFen(STARTPOS)).toBe(true);
  });
  it("rejects malformed FENs", () => {
    expect(_internals.isValidFen("garbage")).toBe(false);
    expect(_internals.isValidFen("8/8/8/8/8/8/8/8 w - - 0 1")).toBe(false); // no kings
  });
});

describe("apply-fen", () => {
  it("loads a valid FEN and updates board attributes", () => {
    const fen = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1";
    setFen(fen);
    const b = getBoard();
    expect(b.getAttribute("data-fen")).toBe(fen);
    expect(b.getAttribute("data-turn")).toBe("white");
    expect(b.getAttribute("data-status")).toBe("in_progress");
  });
  it("ignores invalid FEN — board unchanged", () => {
    setFen("totally not a fen");
    const b = getBoard();
    expect(b.getAttribute("data-fen")).toBe(STARTPOS);
  });
});

describe("legal moves", () => {
  it("plays e2e4 from startpos", () => {
    submitUci("e2e4");
    const b = getBoard();
    expect(b.getAttribute("data-fen")).toBe(
      "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
    );
    expect(b.getAttribute("data-turn")).toBe("black");
    expect(b.getAttribute("data-move-count")).toBe("1");
    expect(b.getAttribute("data-last-move")).toBe("e2e4");
    expect(b.getAttribute("data-move-history")).toBe("e2e4");
  });
});

describe("S1: kingside castling", () => {
  it("plays e1g1 in a position with full rights, then rejects a repeat", () => {
    setFen("r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1");
    submitUci("e1g1");
    const b = getBoard();
    expect(b.getAttribute("data-fen")).toBe(
      "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1",
    );
    submitUci("e1g1");
    expect(b.getAttribute("data-fen")).toBe(
      "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1",
    );
  });
});

describe("S2: castling rights respected (no K-right)", () => {
  it("rejects e1g1 when only Q-right is available, accepts e1c1", () => {
    const fen = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w Qkq - 0 1";
    setFen(fen);
    const b = getBoard();
    submitUci("e1g1");
    expect(b.getAttribute("data-fen")).toBe(fen);
    submitUci("e1c1");
    expect(b.getAttribute("data-fen")).toBe(
      "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/2KR3R b kq - 1 1",
    );
  });
});

describe("S3: en passant", () => {
  it("plays e5d6 ep capture", () => {
    setFen("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2");
    submitUci("e5d6");
    expect(getBoard().getAttribute("data-fen")).toBe("4k3/8/3P4/8/8/8/8/4K3 b - - 0 2");
  });
});

describe("S4: promotion to queen", () => {
  it("plays b7b8q", () => {
    setFen("8/1P6/8/8/4k3/8/8/4K3 w - - 0 1");
    submitUci("b7b8q");
    expect(getBoard().getAttribute("data-fen")).toBe("1Q6/8/8/8/4k3/8/8/4K3 b - - 0 1");
  });
});

describe("S5: pinned piece cannot move", () => {
  it("rejects e2c3 when the N is pinned by the rook on e8", () => {
    const fen = "4rk2/8/8/8/8/8/4N3/4K3 w - - 0 1";
    setFen(fen);
    submitUci("e2c3");
    expect(getBoard().getAttribute("data-fen")).toBe(fen);
  });
});

describe("S6: checkmate", () => {
  it("plays a1a8 → white_won", () => {
    setFen("6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1");
    submitUci("a1a8");
    expect(getBoard().getAttribute("data-status")).toBe("white_won");
  });
});

describe("S7: stalemate", () => {
  it("plays f5f7 → draw", () => {
    setFen("7k/8/6K1/5Q2/8/8/8/8 w - - 0 1");
    submitUci("f5f7");
    expect(getBoard().getAttribute("data-status")).toBe("draw");
  });
});

describe("S8: 50-move rule", () => {
  it("plays a1a2 with halfmove 99 → draw", () => {
    setFen("4k3/8/8/8/8/8/8/R3K3 w - - 99 60");
    submitUci("a1a2");
    expect(getBoard().getAttribute("data-status")).toBe("draw");
  });
});

describe("invariants", () => {
  it("never mutates state on garbage UCI", () => {
    submitUci("totally bogus");
    expect(getBoard().getAttribute("data-fen")).toBe(STARTPOS);
    expect(getBoard().getAttribute("data-move-count")).toBe("0");
  });
  it("never mutates state on illegal UCI", () => {
    submitUci("e1e3");
    expect(getBoard().getAttribute("data-fen")).toBe(STARTPOS);
  });
  it("reset returns to startpos, clears history", () => {
    submitUci("e2e4");
    clickReset();
    const b = getBoard();
    expect(b.getAttribute("data-fen")).toBe(STARTPOS);
    expect(b.getAttribute("data-move-count")).toBe("0");
    expect(b.getAttribute("data-last-move")).toBe("");
    expect(b.getAttribute("data-move-history")).toBe("");
    expect(b.getAttribute("data-status")).toBe("in_progress");
    expect(b.getAttribute("data-turn")).toBe("white");
  });
  it("applying a FEN clears prior move history", () => {
    submitUci("e2e4");
    expect(getBoard().getAttribute("data-move-count")).toBe("1");
    setFen("4k3/8/8/8/8/8/8/4K3 w - - 0 1");
    expect(getBoard().getAttribute("data-move-count")).toBe("0");
    expect(getBoard().getAttribute("data-last-move")).toBe("");
    expect(getBoard().getAttribute("data-move-history")).toBe("");
  });
});
