import { Chess } from 'chess.js';
const PIECES = {
    w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' },
    b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' },
};
let game = new Chess();
let moveCount = 0;
let moveHistory = [];
let lastMove = '';
function getStatus() {
    if (game.isCheckmate()) {
        // current turn is the loser; the one who just moved won
        return game.turn() === 'w' ? 'black_won' : 'white_won';
    }
    if (game.isDraw()) {
        return 'draw';
    }
    return 'in_progress';
}
function renderBoard() {
    const grid = document.getElementById('board-grid');
    grid.innerHTML = '';
    const position = game.board();
    // board()[0] = rank 8 (top), board()[7] = rank 1 (bottom)
    for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
            const cell = document.createElement('div');
            cell.className = `cell ${(rank + file) % 2 === 0 ? 'light' : 'dark'}`;
            const piece = position[rank][file];
            if (piece) {
                cell.textContent = PIECES[piece.color][piece.type];
            }
            grid.appendChild(cell);
        }
    }
}
function updateAttributes() {
    const board = document.getElementById('board');
    board.dataset.fen = game.fen();
    board.dataset.turn = game.turn() === 'w' ? 'white' : 'black';
    board.dataset.status = getStatus();
    board.dataset.moveCount = String(moveCount);
    board.dataset.lastMove = lastMove;
    board.dataset.moveHistory = moveHistory.join(' ');
    const statusBar = document.getElementById('status-bar');
    const status = getStatus();
    statusBar.textContent =
        status === 'in_progress'
            ? `Turn: ${game.turn() === 'w' ? 'White' : 'Black'} | Moves: ${moveCount}`
            : `Game over: ${status} | Moves: ${moveCount}`;
}
function update() {
    updateAttributes();
    renderBoard();
}
function parseUci(raw) {
    const s = raw.trim().toLowerCase();
    if (s.length < 4 || s.length > 5)
        return null;
    const from = s.slice(0, 2);
    const to = s.slice(2, 4);
    if (!/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to))
        return null;
    if (s.length === 5) {
        const promo = s[4];
        if (!/^[qrbn]$/.test(promo))
            return null;
        return { from, to, promotion: promo };
    }
    return { from, to };
}
document.addEventListener('DOMContentLoaded', () => {
    update();
    const fenInput = document.querySelector('[data-testid="fen-input"]');
    const uciInput = document.querySelector('[data-testid="uci-input"]');
    document
        .querySelector('[data-testid="apply-fen"]')
        .addEventListener('click', () => {
        const fen = fenInput.value.trim();
        if (!fen)
            return;
        try {
            const candidate = new Chess(fen);
            // Swap only after successful parse
            game = candidate;
            moveCount = 0;
            moveHistory = [];
            lastMove = '';
            update();
        }
        catch {
            // Invalid FEN — leave state unchanged
        }
    });
    document
        .querySelector('[data-testid="submit-move"]')
        .addEventListener('click', () => {
        const parsed = parseUci(uciInput.value);
        if (!parsed)
            return;
        try {
            const result = game.move({
                from: parsed.from,
                to: parsed.to,
                promotion: parsed.promotion,
            });
            // chess.js v1 throws on illegal moves; reaching here means success
            const uci = result.from + result.to + (result.promotion ?? '');
            moveCount++;
            moveHistory.push(uci);
            lastMove = uci;
            update();
        }
        catch {
            // Illegal move — do nothing
        }
    });
    document
        .querySelector('[data-testid="reset-startpos"]')
        .addEventListener('click', () => {
        game = new Chess();
        moveCount = 0;
        moveHistory = [];
        lastMove = '';
        update();
    });
});
