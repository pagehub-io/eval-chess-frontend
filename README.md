# Chess Frontend

A pure-frontend chess web application built with Vite, TypeScript, and chess.js.

## Features

- Legal move validation using chess.js
- FEN position loading
- UCI move input
- Checkmate, stalemate, and draw detection
- 50-move rule support
- En passant and castling
- Promotion (queen, rook, bishop, knight)

## Requirements

- Node.js 18+ (or Docker)
- npm

## Running Locally

### Using Make (recommended)
```bash
make up
```

### Using npm directly
```bash
npm install
npm run dev
```

### Using Docker Compose
```bash
docker-compose up
```

The app will be available at http://localhost:8004

## Testing

```bash
make test
```

Or run the chess.js verification:
```bash
node test.mjs
```

## DOM Contract

The app exposes the following DOM elements for testing:

### Board Element
```html
<div data-testid="board"
     data-fen="<current FEN>"
     data-turn="white|black"
     data-status="in_progress|white_won|black_won|draw"
     data-move-count="<number>"
     data-last-move="<uci>"
     data-move-history="<space-separated ucis>">
</div>
```

### Input Elements
- `<input data-testid="fen-input" />` - FEN position input
- `<input data-testid="uci-input" />` - UCI move input

### Button Elements
- `<button data-testid="apply-fen">` - Load FEN position
- `<button data-testid="submit-move">` - Submit UCI move
- `<button data-testid="reset-startpos">` - Reset to starting position

## Behavior

### apply-fen Button
Validates and loads the FEN from `fen-input`. If invalid, state remains unchanged.

### submit-move Button
Parses UCI from `uci-input` and attempts to play the move. Legal moves update the board; illegal moves leave state unchanged.

### reset-startpos Button
Resets the board to the standard starting position.

## UCI Format

Moves are in UCI format: `<from><to>[promotion]`

Examples:
- `e2e4` - pawn to e4
- `e1g1` - kingside castle
- `e7e8q` - pawn promotion to queen

## Tech Stack

- Vite 8
- TypeScript 6 (strict mode)
- chess.js 1.4
- Vanilla JavaScript (no framework)
