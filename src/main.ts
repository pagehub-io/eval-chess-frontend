import { Chess } from 'chess.js';
import './style.css';

class ChessApp {
  private chess: Chess;
  private moveHistory: string[] = [];
  private boardEl: HTMLDivElement;
  private fenInput: HTMLInputElement;
  private uciInput: HTMLInputElement;

  constructor() {
    this.chess = new Chess();

    const app = document.querySelector<HTMLDivElement>('#app')!;
    app.innerHTML = `
      <div class="container">
        <h1>Chess App</h1>

        <div class="controls">
          <div class="control-group">
            <label for="fen-input">FEN Position:</label>
            <input type="text" data-testid="fen-input" id="fen-input" />
            <button data-testid="apply-fen">Set Position</button>
          </div>

          <div class="control-group">
            <label for="uci-input">UCI Move:</label>
            <input type="text" data-testid="uci-input" id="uci-input" />
            <button data-testid="submit-move">Submit</button>
          </div>

          <div class="control-group">
            <button data-testid="reset-startpos">Reset</button>
          </div>
        </div>

        <div data-testid="board" class="board"></div>
      </div>
    `;

    this.boardEl = app.querySelector<HTMLDivElement>('[data-testid="board"]')!;
    this.fenInput = app.querySelector<HTMLInputElement>('[data-testid="fen-input"]')!;
    this.uciInput = app.querySelector<HTMLInputElement>('[data-testid="uci-input"]')!;

    app.querySelector<HTMLButtonElement>('[data-testid="apply-fen"]')!
      .addEventListener('click', () => this.applyFen());

    app.querySelector<HTMLButtonElement>('[data-testid="submit-move"]')!
      .addEventListener('click', () => this.submitMove());

    app.querySelector<HTMLButtonElement>('[data-testid="reset-startpos"]')!
      .addEventListener('click', () => this.resetToStartPos());

    this.updateBoard();
  }

  private applyFen(): void {
    const fen = this.fenInput.value.trim();
    if (!fen) return;

    try {
      const testChess = new Chess();
      testChess.load(fen);

      this.chess = testChess;
      this.moveHistory = [];
      this.updateBoard();
    } catch {
      // Invalid FEN - do nothing
    }
  }

  private submitMove(): void {
    const uciMove = this.uciInput.value.trim();
    if (!uciMove) return;

    const parsedMove = this.parseUci(uciMove);
    if (!parsedMove) return;

    try {
      const move = this.chess.move(parsedMove);
      if (move) {
        this.moveHistory.push(uciMove);
        this.updateBoard();
      }
    } catch {
      // Illegal move - do nothing
    }
  }

  private parseUci(uci: string): { from: string; to: string; promotion?: string } | null {
    if (uci.length < 4) return null;

    const from = uci.substring(0, 2);
    const to = uci.substring(2, 4);
    const promotion = uci.length === 5 ? uci[4] : undefined;

    if (!this.isValidSquare(from) || !this.isValidSquare(to)) {
      return null;
    }

    return { from, to, promotion };
  }

  private isValidSquare(square: string): boolean {
    if (square.length !== 2) return false;
    const file = square[0];
    const rank = square[1];
    return file >= 'a' && file <= 'h' && rank >= '1' && rank <= '8';
  }

  private resetToStartPos(): void {
    this.chess = new Chess();
    this.moveHistory = [];
    this.updateBoard();
  }

  private updateBoard(): void {
    const fen = this.chess.fen();
    const turn = this.chess.turn() === 'w' ? 'white' : 'black';
    const status = this.getGameStatus();
    const moveCount = this.moveHistory.length.toString();
    const lastMove = this.moveHistory.length > 0
      ? this.moveHistory[this.moveHistory.length - 1]
      : '';
    const moveHistoryStr = this.moveHistory.join(' ');

    this.boardEl.setAttribute('data-fen', fen);
    this.boardEl.setAttribute('data-turn', turn);
    this.boardEl.setAttribute('data-status', status);
    this.boardEl.setAttribute('data-move-count', moveCount);
    this.boardEl.setAttribute('data-last-move', lastMove);
    this.boardEl.setAttribute('data-move-history', moveHistoryStr);

    this.renderBoard();
  }

  private getGameStatus(): string {
    if (this.chess.isCheckmate()) {
      return this.chess.turn() === 'w' ? 'black_won' : 'white_won';
    }

    if (this.chess.isDraw() || this.chess.isStalemate() ||
        this.chess.isThreefoldRepetition() || this.chess.isInsufficientMaterial()) {
      return 'draw';
    }

    return 'in_progress';
  }

  private getPieceSymbol(type: string, color: string): string {
    const pieces: Record<string, Record<string, string>> = {
      'w': { 'p': '♙', 'n': '♘', 'b': '♗', 'r': '♖', 'q': '♕', 'k': '♔' },
      'b': { 'p': '♟', 'n': '♞', 'b': '♝', 'r': '♜', 'q': '♛', 'k': '♚' },
    };
    return pieces[color]?.[type] || '';
  }

  private renderBoard(): void {
    const board = this.chess.board();
    let html = '<div class="chess-grid">';

    for (let rank = 7; rank >= 0; rank--) {
      for (let file = 0; file < 8; file++) {
        const piece = board[rank][file];
        const isLight = (rank + file) % 2 === 0;
        const squareClass = isLight ? 'square light' : 'square dark';

        const pieceChar = piece ? this.getPieceSymbol(piece.type, piece.color) : '';
        html += `<div class="${squareClass}">${pieceChar}</div>`;
      }
    }

    html += '</div>';

    const status = this.boardEl.getAttribute('data-status');
    if (status !== 'in_progress') {
      const statusText = status === 'white_won' ? 'White wins!' :
                         status === 'black_won' ? 'Black wins!' :
                         'Draw!';
      html += `<div class="game-over">${statusText}</div>`;
    }

    this.boardEl.innerHTML = html;
  }
}

new ChessApp();
