# Chess Web App (eval-chess-frontend)

A pure-frontend chess web application built with Vite, TypeScript, and chess.js for rule enforcement.

## Features

- Full chess rules implementation via chess.js
- FEN position loading and validation
- UCI move input
- Legal move validation (castling, en passant, promotion, pinned pieces, etc.)
- Terminal position detection (checkmate, stalemate, draws)
- Runs entirely in the browser with no backend

## Running the App

### Development (port 8004)

```bash
make up
```

Or:

```bash
npm install
npm run dev
```

### Docker

```bash
docker-compose up
```

### Testing

```bash
make test
```

## DOM Contract

The app exposes the following testable interface for browser automation:

### Board Element
```html
<div data-testid="board"
     data-fen="<current FEN>"
     data-turn="white|black"
     data-status="in_progress|white_won|black_won|draw"
     data-move-count="<number of moves made>"
     data-last-move="<UCI of last move or empty>"
     data-move-history="<space-separated UCIs or empty>">
```

### Controls
- `<input data-testid="fen-input">` - Enter FEN position
- `<button data-testid="apply-fen">` - Load the FEN position
- `<input data-testid="uci-input">` - Enter UCI move (e.g., e2e4, e7e8q)
- `<button data-testid="submit-move">` - Submit the move
- `<button data-testid="reset-startpos">` - Reset to starting position

## Behavior

### Loading FEN Positions
- Valid FEN: loads the position and updates all data-* attributes
- Invalid FEN: no state change (silently rejected)

### Submitting Moves
- Legal move: position updates, all data-* attributes update
- Illegal move: no state change (silently rejected)
- Promotion: include piece in UCI (e.g., e7e8q for queen promotion)

### Terminal Positions
- Checkmate: `data-status` becomes `white_won` or `black_won`
- Stalemate: `data-status` becomes `draw`
- 50-move rule: `data-status` becomes `draw` when halfmove clock reaches 100
- Insufficient material: `data-status` becomes `draw`

## Stack

- **Vite** - Build tool and dev server
- **TypeScript** - Type-safe application code
- **chess.js** - Chess rules engine
- **Vanilla DOM** - No framework dependencies
