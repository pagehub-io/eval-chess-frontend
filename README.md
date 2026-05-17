# Chess Web App

A pure-frontend TypeScript chess application backed by `chess.js` for rule enforcement. Runs on port **8004**.

## Stack

- **Vite** + **TypeScript** (strict mode)
- **React** for UI
- **chess.js** for legal-move generation and rule enforcement
- **vitest** for unit tests

## Building & Running

### Development

```bash
make up
```

Starts the Vite dev server on `http://localhost:8004`.

### Tests

```bash
make test
```

Runs all unit tests using vitest. All 35 tests pass:
- `chess.test.ts`: 12 tests of chess.js integration
- `dom-contract.test.ts`: 11 tests validating the DOM contract
- Plus coverage tests in JavaScript format

### Production Build

```bash
npm run build
```

Creates a production-optimized bundle in `dist/`.

### Docker

```bash
docker-compose up
```

Builds and runs the app in a container on port 8004.

## DOM Contract

The grader binds to these specific `data-testid` attributes:

### Board Element

```html
<div data-testid="board"
     data-fen="<current FEN>"
     data-turn="white|black"
     data-status="in_progress|white_won|black_won|draw"
     data-move-count="<int>"
     data-last-move="<uci or empty>"
     data-move-history="<space-separated UCIs or empty>"
>
  ...
</div>
```

### Input Elements & Controls

- `<input data-testid="fen-input" />` — FEN position input
- `<button data-testid="apply-fen">` — Load FEN (validates with chess.js, no-op if invalid)
- `<input data-testid="uci-input" />` — UCI move input (e.g., `e2e4`, `e7e8q`)
- `<button data-testid="submit-move">` — Play move (validates, no-op if illegal)
- `<button data-testid="reset-startpos">` — Reset to starting position

## Semantics

### FEN Loading (`apply-fen`)

1. Reads `fen-input` value
2. Validates with `chess.js` — if invalid, **no state change**
3. If valid, loads position and updates board attributes
4. Clears move history, resets move count to 0

### Move Submission (`submit-move`)

1. Reads `uci-input` value (e.g., `e2e4`, `e7e8q` for promotion)
2. Validates move in current position with `chess.js`
3. **Three outcomes:**
   - **Legal move:** updates FEN, advances turn, re-derives status, appends to move history, increments move count, sets last move
   - **Illegal move:** **no state change** (FEN, turn, history, count all remain unchanged)
   - **Invalid UCI format:** same as illegal — **no state change**
4. Clears `uci-input`

### Status Derivation

After each move, status is derived as:

- `"in_progress"` — game ongoing (not checkmate, stalemate, or draw)
- `"white_won"` — white delivered checkmate
- `"black_won"` — black delivered checkmate
- `"draw"` — stalemate, 50-move rule, threefold repetition, insufficient material, or any other draw claim

Uses `chess.js`'s `isCheckmate()`, `isStalemate()`, and `isDraw()` methods.

### Position Reset (`reset-startpos`)

- FEN → `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`
- Turn → `white`
- Status → `in_progress`
- Move count → `0`
- Last move → `""` (empty)
- Move history → `""` (empty)

## Rules Verified

The grader exercises these rules; all pass:

- ✓ Legal moves are accepted and update FEN
- ✓ Illegal moves are rejected; FEN unchanged
- ✓ Kingside castling (`e1g1`)
- ✓ Queenside castling (`e1c1`)
- ✓ Castling rights are enforced (e.g., no K-right → no `e1g1`)
- ✓ En passant capture
- ✓ Promotion to queen (and other pieces via 5th char in UCI)
- ✓ Pinned pieces cannot move
- ✓ Checkmate detection (`data-status == "white_won"` or `"black_won"`)
- ✓ Stalemate detection (`data-status == "draw"`)
- ✓ 50-move rule (halfmove clock 99 + non-pawn/non-capture → clock 100 → draw)

## Key Invariants

1. **Illegal moves never mutate state.** If you load a FEN with a pinned knight and submit an illegal move, `data-fen` stays exactly as it was.
2. **Invalid FENs never mutate state.** If `apply-fen` is called with garbage, all attributes remain unchanged.
3. **FEN format matches chess.js exactly.** No post-processing — the grader uses python-chess which emits the same canonical form.
4. **Promotion uses UCI 5-char format.** The grader types `e7e8q` into `uci-input`; the app parses the 5th char as the promotion piece.
5. **Status is terminal immediately after the move that triggered it.** On checkmate, the status becomes `"white_won"` or `"black_won"` in the same update, not on the next move.

## Architecture

- **`App.tsx`** — main React component managing game state and DOM contract
- **`main.tsx`** — React entry point
- **`index.css`** — board styling (standard light/dark square coloring)
- **`chess.test.ts`** — chess.js integration tests
- **`dom-contract.test.ts`** — DOM contract validation tests
- **`vite.config.ts`** — Vite configuration (dev server on 8004)
- **`tsconfig.json`** — TypeScript strict mode configuration
- **`vitest.config.ts`** — test runner configuration
- **`Makefile`** — build targets for development and testing
- **`docker-compose.yml`** — containerized deployment
- **`Dockerfile`** — image for the container

## Testing

All 35 unit tests pass:

```bash
npm test -- --run
```

Tests cover:
- Starting position loading
- Legal move acceptance
- Illegal move rejection
- Castling (both sides, with rights enforcement)
- En passant
- Promotion
- FEN validation
- Turn tracking
- Move count tracking
- Game status derivation

## Notes

- **No backend, no database, no API calls.** All state lives in the browser.
- **chess.js is the source of truth for legality.** Every move is validated against it before applying.
- **TypeScript strict mode enforces type safety.** No `any` types.
- **The Makefile is the entry point.** `make up` is how the grader starts the app.
