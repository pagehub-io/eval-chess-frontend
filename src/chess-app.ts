import { Chess, validateFen } from "chess.js";

const STARTPOS = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const UCI_RE = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/;

type Status = "in_progress" | "white_won" | "black_won" | "draw";

interface AppState {
  game: Chess;
  history: string[];
  lastMove: string;
}

interface BoardEls {
  board: HTMLDivElement;
  squares: HTMLDivElement;
  fenInput: HTMLInputElement;
  applyFen: HTMLButtonElement;
  uciInput: HTMLInputElement;
  submitMove: HTMLButtonElement;
  reset: HTMLButtonElement;
}

const PIECE_GLYPHS: Record<string, string> = {
  P: "♙",
  N: "♘",
  B: "♗",
  R: "♖",
  Q: "♕",
  K: "♔",
  p: "♟",
  n: "♞",
  b: "♝",
  r: "♜",
  q: "♛",
  k: "♚",
};

function deriveStatus(game: Chess): Status {
  if (game.isCheckmate()) {
    return game.turn() === "w" ? "black_won" : "white_won";
  }
  if (game.isDraw() || game.isStalemate() || game.isInsufficientMaterial() || game.isThreefoldRepetition() || game.isDrawByFiftyMoves()) {
    return "draw";
  }
  return "in_progress";
}

function deriveTurn(game: Chess): "white" | "black" {
  return game.turn() === "w" ? "white" : "black";
}

function isValidFen(fen: string): boolean {
  try {
    return validateFen(fen).ok;
  } catch {
    return false;
  }
}

function tryLoad(fen: string): Chess | null {
  if (!isValidFen(fen)) {
    return null;
  }
  try {
    return new Chess(fen);
  } catch {
    return null;
  }
}

interface ParsedUci {
  from: string;
  to: string;
  promotion?: string;
}

function parseUci(raw: string): ParsedUci | null {
  const m = UCI_RE.exec(raw.trim().toLowerCase());
  if (!m) return null;
  const result: ParsedUci = { from: m[1], to: m[2] };
  if (m[3]) result.promotion = m[3];
  return result;
}

function uciOfMove(from: string, to: string, promotion?: string): string {
  return `${from}${to}${promotion ?? ""}`;
}

function renderSquares(container: HTMLDivElement, fen: string): void {
  container.replaceChildren();
  const placement = fen.split(" ")[0] ?? "";
  const ranks = placement.split("/");
  for (let r = 0; r < 8; r++) {
    const rank = ranks[r] ?? "";
    let file = 0;
    for (const ch of rank) {
      if (/\d/.test(ch)) {
        const n = parseInt(ch, 10);
        for (let i = 0; i < n; i++) {
          container.appendChild(makeSquare(file, r, ""));
          file++;
        }
      } else {
        container.appendChild(makeSquare(file, r, ch));
        file++;
      }
    }
  }
}

function makeSquare(file: number, rank: number, piece: string): HTMLDivElement {
  const sq = document.createElement("div");
  const fileChar = "abcdefgh".charAt(file);
  const rankChar = String(8 - rank);
  const algebraic = `${fileChar}${rankChar}`;
  const isLight = (file + rank) % 2 === 0;
  sq.className = `square ${isLight ? "light" : "dark"}`;
  sq.dataset.square = algebraic;
  sq.setAttribute("data-testid", `square-${algebraic}`);
  if (piece) {
    const span = document.createElement("span");
    span.className = "piece";
    span.textContent = PIECE_GLYPHS[piece] ?? piece;
    sq.appendChild(span);
  }
  return sq;
}

function syncBoard(state: AppState, els: BoardEls): void {
  const game = state.game;
  const fen = game.fen();
  els.board.setAttribute("data-fen", fen);
  els.board.setAttribute("data-turn", deriveTurn(game));
  els.board.setAttribute("data-status", deriveStatus(game));
  els.board.setAttribute("data-move-count", String(state.history.length));
  els.board.setAttribute("data-last-move", state.lastMove);
  els.board.setAttribute("data-move-history", state.history.join(" "));
  renderSquares(els.squares, fen);
}

export function mountChessApp(root: HTMLElement): void {
  root.replaceChildren();

  const title = document.createElement("h1");
  title.textContent = "Chess";
  root.appendChild(title);

  const board = document.createElement("div");
  board.setAttribute("data-testid", "board");
  board.className = "board";
  root.appendChild(board);

  const controls = document.createElement("div");
  controls.className = "controls";
  root.appendChild(controls);

  const fenRow = document.createElement("div");
  fenRow.className = "row";
  const fenInput = document.createElement("input");
  fenInput.type = "text";
  fenInput.setAttribute("data-testid", "fen-input");
  fenInput.placeholder = "FEN";
  fenInput.autocomplete = "off";
  fenInput.spellcheck = false;
  const applyFen = document.createElement("button");
  applyFen.type = "button";
  applyFen.setAttribute("data-testid", "apply-fen");
  applyFen.textContent = "Set Position";
  fenRow.append(fenInput, applyFen);
  controls.appendChild(fenRow);

  const uciRow = document.createElement("div");
  uciRow.className = "row";
  const uciInput = document.createElement("input");
  uciInput.type = "text";
  uciInput.setAttribute("data-testid", "uci-input");
  uciInput.placeholder = "UCI (e.g. e2e4, e7e8q)";
  uciInput.autocomplete = "off";
  uciInput.spellcheck = false;
  const submitMove = document.createElement("button");
  submitMove.type = "button";
  submitMove.setAttribute("data-testid", "submit-move");
  submitMove.textContent = "Submit";
  uciRow.append(uciInput, submitMove);
  controls.appendChild(uciRow);

  const resetRow = document.createElement("div");
  resetRow.className = "row";
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.setAttribute("data-testid", "reset-startpos");
  resetBtn.textContent = "Reset";
  resetRow.append(resetBtn);
  controls.appendChild(resetRow);

  const els: BoardEls = {
    board,
    squares: board,
    fenInput,
    applyFen,
    uciInput,
    submitMove,
    reset: resetBtn,
  };

  const state: AppState = {
    game: new Chess(STARTPOS),
    history: [],
    lastMove: "",
  };

  syncBoard(state, els);

  applyFen.addEventListener("click", () => {
    const raw = fenInput.value.trim();
    const next = tryLoad(raw);
    if (next === null) {
      return;
    }
    state.game = next;
    state.history = [];
    state.lastMove = "";
    syncBoard(state, els);
  });

  submitMove.addEventListener("click", () => {
    const parsed = parseUci(uciInput.value);
    if (parsed === null) {
      return;
    }
    try {
      const moveArg: { from: string; to: string; promotion?: string } = {
        from: parsed.from,
        to: parsed.to,
      };
      if (parsed.promotion) moveArg.promotion = parsed.promotion;
      const move = state.game.move(moveArg);
      if (!move) return;
      const uci = uciOfMove(move.from, move.to, move.promotion);
      state.history.push(uci);
      state.lastMove = uci;
      syncBoard(state, els);
    } catch {
      // illegal move — leave state unchanged
    }
  });

  resetBtn.addEventListener("click", () => {
    state.game = new Chess(STARTPOS);
    state.history = [];
    state.lastMove = "";
    syncBoard(state, els);
  });
}

export const _internals = {
  STARTPOS,
  deriveStatus,
  deriveTurn,
  parseUci,
  tryLoad,
  isValidFen,
};
