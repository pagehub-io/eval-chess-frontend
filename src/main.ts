import { Chess } from "chess.js";

interface AppState {
  game: Chess;
  moveHistory: string[];
}

function deriveStatus(game: Chess): string {
  if (game.isCheckmate()) {
    const loserTurn = game.turn();
    return loserTurn === "w" ? "black_won" : "white_won";
  }
  if (game.isDraw()) {
    return "draw";
  }
  return "in_progress";
}

function deriveTurn(game: Chess): string {
  return game.turn() === "w" ? "white" : "black";
}

function parseUci(uci: string): { from: string; to: string; promotion?: string } | null {
  const trimmed = uci.trim().toLowerCase();
  if (trimmed.length < 4 || trimmed.length > 5) return null;

  const from = trimmed.slice(0, 2);
  const to = trimmed.slice(2, 4);
  const promotion = trimmed.length === 5 ? trimmed[4] : undefined;

  const fileRegex = /^[a-h]$/;
  const rankRegex = /^[1-8]$/;

  if (
    !fileRegex.test(from[0]!) ||
    !rankRegex.test(from[1]!) ||
    !fileRegex.test(to[0]!) ||
    !rankRegex.test(to[1]!)
  ) {
    return null;
  }

  if (promotion && !["q", "r", "b", "n"].includes(promotion)) {
    return null;
  }

  return { from, to, promotion };
}

function syncDom(state: AppState, boardEl: HTMLDivElement): void {
  const { game, moveHistory } = state;
  boardEl.setAttribute("data-fen", game.fen());
  boardEl.setAttribute("data-turn", deriveTurn(game));
  boardEl.setAttribute("data-status", deriveStatus(game));
  boardEl.setAttribute("data-move-count", String(moveHistory.length));
  boardEl.setAttribute("data-last-move", moveHistory.length > 0 ? moveHistory[moveHistory.length - 1]! : "");
  boardEl.setAttribute("data-move-history", moveHistory.join(" "));
  renderBoard(game, boardEl);
}

function renderBoard(game: Chess, boardEl: HTMLDivElement): void {
  boardEl.innerHTML = "";
  const table = document.createElement("table");
  table.style.borderCollapse = "collapse";

  const board = game.board();
  for (let rank = 0; rank < 8; rank++) {
    const tr = document.createElement("tr");
    for (let file = 0; file < 8; file++) {
      const td = document.createElement("td");
      td.style.width = "50px";
      td.style.height = "50px";
      td.style.textAlign = "center";
      td.style.verticalAlign = "middle";
      td.style.fontSize = "32px";
      td.style.backgroundColor = (rank + file) % 2 === 0 ? "#f0d9b5" : "#b58863";

      const piece = board[rank]?.[file];
      if (piece) {
        td.textContent = pieceToUnicode(piece.type, piece.color);
      }
      tr.appendChild(td);
    }
    table.appendChild(tr);
  }
  boardEl.appendChild(table);
}

function pieceToUnicode(type: string, color: string): string {
  const map: Record<string, string> = {
    wk: "♔", wq: "♕", wr: "♖", wb: "♗", wn: "♘", wp: "♙",
    bk: "♚", bq: "♛", br: "♜", bb: "♝", bn: "♞", bp: "♟",
  };
  return map[color + type] ?? "?";
}

function init(): void {
  const app = document.getElementById("app")!;

  const boardEl = document.createElement("div");
  boardEl.setAttribute("data-testid", "board");

  const controls = document.createElement("div");
  controls.style.marginTop = "16px";

  const fenInput = document.createElement("input");
  fenInput.setAttribute("data-testid", "fen-input");
  fenInput.type = "text";
  fenInput.placeholder = "Enter FEN";
  fenInput.style.width = "400px";

  const applyFenBtn = document.createElement("button");
  applyFenBtn.setAttribute("data-testid", "apply-fen");
  applyFenBtn.textContent = "Set Position";

  const uciInput = document.createElement("input");
  uciInput.setAttribute("data-testid", "uci-input");
  uciInput.type = "text";
  uciInput.placeholder = "Enter UCI move (e.g. e2e4)";
  uciInput.style.width = "200px";

  const submitMoveBtn = document.createElement("button");
  submitMoveBtn.setAttribute("data-testid", "submit-move");
  submitMoveBtn.textContent = "Submit";

  const resetBtn = document.createElement("button");
  resetBtn.setAttribute("data-testid", "reset-startpos");
  resetBtn.textContent = "Reset";

  controls.appendChild(fenInput);
  controls.appendChild(applyFenBtn);
  controls.appendChild(document.createElement("br"));
  controls.appendChild(uciInput);
  controls.appendChild(submitMoveBtn);
  controls.appendChild(document.createElement("br"));
  controls.appendChild(resetBtn);

  app.appendChild(boardEl);
  app.appendChild(controls);

  const state: AppState = {
    game: new Chess(),
    moveHistory: [],
  };

  syncDom(state, boardEl);

  applyFenBtn.addEventListener("click", () => {
    const fen = fenInput.value.trim();
    if (!fen) return;
    try {
      const testGame = new Chess(fen);
      state.game = testGame;
      state.moveHistory = [];
      syncDom(state, boardEl);
    } catch {
      // invalid FEN — do nothing
    }
  });

  submitMoveBtn.addEventListener("click", () => {
    const uciStr = uciInput.value.trim();
    const parsed = parseUci(uciStr);
    if (!parsed) return;

    try {
      const result = state.game.move({
        from: parsed.from,
        to: parsed.to,
        promotion: parsed.promotion,
      });
      if (result) {
        state.moveHistory.push(uciStr.toLowerCase());
        syncDom(state, boardEl);
      }
    } catch {
      // illegal move — do nothing
    }
  });

  resetBtn.addEventListener("click", () => {
    state.game = new Chess();
    state.moveHistory = [];
    syncDom(state, boardEl);
  });
}

export { init };

if (typeof window !== "undefined" && document.getElementById("app")) {
  init();
}
