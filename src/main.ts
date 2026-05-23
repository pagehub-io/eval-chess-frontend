import { Chess } from 'chess.js';

const PIECE_SYMBOLS: Record<string, string> = {
  'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙',
  'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟',
};

class ChessApp {
  private game: Chess;
  private boardElement: HTMLElement;
  private fenInput: HTMLInputElement;
  private uciInput: HTMLInputElement;
  private moveHistory: string[] = [];

  constructor() {
    this.game = new Chess();
    this.boardElement = document.getElementById('board')!;
    this.fenInput = document.getElementById('fen-input') as HTMLInputElement;
    this.uciInput = document.getElementById('uci-input') as HTMLInputElement;

    this.setupEventListeners();
    this.render();
  }

  private setupEventListeners(): void {
    const applyFenBtn = document.querySelector('[data-testid="apply-fen"]') as HTMLButtonElement;
    const submitMoveBtn = document.querySelector('[data-testid="submit-move"]') as HTMLButtonElement;
    const resetBtn = document.querySelector('[data-testid="reset-startpos"]') as HTMLButtonElement;

    applyFenBtn.addEventListener('click', () => this.handleApplyFen());
    submitMoveBtn.addEventListener('click', () => this.handleSubmitMove());
    resetBtn.addEventListener('click', () => this.handleReset());
  }

  private handleApplyFen(): void {
    const fen = this.fenInput.value.trim();
    if (!fen) return;

    try {
      const testGame = new Chess(fen);
      this.game = testGame;
      this.moveHistory = [];
      this.render();
    } catch (e) {
      // Invalid FEN - do nothing, leave state unchanged
    }
  }

  private handleSubmitMove(): void {
    const uci = this.uciInput.value.trim().toLowerCase();
    if (!uci || uci.length < 4) return;

    const from = uci.substring(0, 2);
    const to = uci.substring(2, 4);
    const promotion = uci.length === 5 ? uci[4] : undefined;

    try {
      const move = this.game.move({ from, to, promotion });
      if (move) {
        this.moveHistory.push(uci);
        this.render();
      }
    } catch (e) {
      // Illegal move - do nothing, leave state unchanged
    }
  }

  private handleReset(): void {
    this.game = new Chess();
    this.moveHistory = [];
    this.render();
  }

  private getStatus(): string {
    if (this.game.isCheckmate()) {
      return this.game.turn() === 'w' ? 'black_won' : 'white_won';
    }
    if (this.game.isDraw() || this.game.isStalemate() || this.game.isThreefoldRepetition() || this.game.isInsufficientMaterial()) {
      return 'draw';
    }
    return 'in_progress';
  }

  private render(): void {
    const fen = this.game.fen();
    const turn = this.game.turn() === 'w' ? 'white' : 'black';
    const status = this.getStatus();
    const moveCount = this.moveHistory.length;
    const lastMove = this.moveHistory.length > 0 ? this.moveHistory[this.moveHistory.length - 1] : '';
    const moveHistoryStr = this.moveHistory.join(' ');

    this.boardElement.setAttribute('data-fen', fen);
    this.boardElement.setAttribute('data-turn', turn);
    this.boardElement.setAttribute('data-status', status);
    this.boardElement.setAttribute('data-move-count', String(moveCount));
    this.boardElement.setAttribute('data-last-move', lastMove);
    this.boardElement.setAttribute('data-move-history', moveHistoryStr);

    this.renderBoard();
    this.updateStatusDisplay(turn, status, moveCount);
  }

  private renderBoard(): void {
    this.boardElement.innerHTML = '';
    const board = this.game.board();

    for (let rank = 7; rank >= 0; rank--) {
      for (let file = 0; file < 8; file++) {
        const square = document.createElement('div');
        square.className = 'square';

        const isLight = (rank + file) % 2 === 0;
        square.classList.add(isLight ? 'light' : 'dark');

        const piece = board[rank][file];
        if (piece) {
          const pieceKey = piece.color === 'w' ? piece.type.toUpperCase() : piece.type;
          const symbol = PIECE_SYMBOLS[pieceKey];
          square.textContent = symbol;
        }

        this.boardElement.appendChild(square);
      }
    }
  }

  private updateStatusDisplay(turn: string, status: string, moveCount: number): void {
    const turnDisplay = document.getElementById('turn-display')!;
    const statusDisplay = document.getElementById('status-display')!;
    const moveCountDisplay = document.getElementById('move-count-display')!;

    turnDisplay.textContent = turn;
    statusDisplay.textContent = status;
    moveCountDisplay.textContent = String(moveCount);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new ChessApp());
} else {
  new ChessApp();
}
