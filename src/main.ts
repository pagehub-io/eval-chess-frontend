import { Chess } from "chess.js";

let game = new Chess();
let moveHistory: string[] = [];

function deriveStatus(g: Chess): string {
  if (g.isCheckmate()) {
    return g.turn() === "w" ? "black_won" : "white_won";
  }
  if (g.isDraw()) {
    return "draw";
  }
  return "in_progress";
}

function deriveTurn(g: Chess): string {
  return g.turn() === "w" ? "white" : "black";
}

function syncBoard(): void {
  const board = document.getElementById("board")!;
  board.setAttribute("data-fen", game.fen());
  board.setAttribute("data-turn", deriveTurn(game));
  board.setAttribute("data-status", deriveStatus(game));
  board.setAttribute("data-move-count", String(moveHistory.length));
  board.setAttribute("data-last-move", moveHistory.length > 0 ? moveHistory[moveHistory.length - 1] : "");
  board.setAttribute("data-move-history", moveHistory.join(" "));
  renderPieces();
}

function renderPieces(): void {
  const boardGrid = document.querySelector("#board .board-grid") as HTMLDivElement;
  boardGrid.innerHTML = "";

  const fenParts = game.fen().split(" ")[0];
  const rows = fenParts.split("/");

  const pieceSymbols: Record<string, string> = {
    K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
    k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟",
  };

  for (let rank = 0; rank < 8; rank++) {
    const row = rows[rank];
    let file = 0;
    for (const ch of row) {
      if (ch >= "1" && ch <= "8") {
        for (let i = 0; i < parseInt(ch); i++) {
          const sq = document.createElement("div");
          sq.className = `square ${(rank + file) % 2 === 0 ? "light" : "dark"}`;
          boardGrid.appendChild(sq);
          file++;
        }
      } else {
        const sq = document.createElement("div");
        sq.className = `square ${(rank + file) % 2 === 0 ? "light" : "dark"}`;
        sq.textContent = pieceSymbols[ch] || ch;
        boardGrid.appendChild(sq);
        file++;
      }
    }
  }
}

function parseUci(uci: string): { from: string; to: string; promotion?: string } | null {
  const trimmed = uci.trim().toLowerCase();
  if (trimmed.length < 4 || trimmed.length > 5) return null;

  const from = trimmed.substring(0, 2);
  const to = trimmed.substring(2, 4);
  const promotion = trimmed.length === 5 ? trimmed[4] : undefined;

  const validSquare = (s: string): boolean =>
    s.length === 2 && s[0] >= "a" && s[0] <= "h" && s[1] >= "1" && s[1] <= "8";

  if (!validSquare(from) || !validSquare(to)) return null;
  if (promotion && !"qrbn".includes(promotion)) return null;

  return { from, to, promotion };
}

function handleApplyFen(): void {
  const fenInput = document.getElementById("fen-input") as HTMLInputElement;
  const fen = fenInput.value.trim();
  if (!fen) return;

  try {
    const testGame = new Chess(fen);
    game = testGame;
    moveHistory = [];
    syncBoard();
  } catch {
    // invalid FEN — do nothing
  }
}

function handleSubmitMove(): void {
  const uciInput = document.getElementById("uci-input") as HTMLInputElement;
  const parsed = parseUci(uciInput.value);
  if (!parsed) return;

  try {
    const result = game.move({
      from: parsed.from,
      to: parsed.to,
      promotion: parsed.promotion,
    });
    if (result) {
      const uciStr = parsed.from + parsed.to + (parsed.promotion || "");
      moveHistory.push(uciStr);
      syncBoard();
    }
  } catch {
    // illegal move — do nothing
  }
}

function handleReset(): void {
  game = new Chess();
  moveHistory = [];
  syncBoard();
}

document.getElementById("apply-fen")!.addEventListener("click", handleApplyFen);
document.getElementById("submit-move")!.addEventListener("click", handleSubmitMove);
document.getElementById("reset-startpos")!.addEventListener("click", handleReset);

renderPieces();
