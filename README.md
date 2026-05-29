# eval-chess-frontend

A **pure-frontend** chess web app — Vite + TypeScript (strict) with
[`chess.js`](https://github.com/jhlywa/chess.js) for all rule enforcement.
No backend, no database, no API server: every bit of state lives in the
browser. Runs on **port 8004** (8003 is reserved for `eval-chess-backend`).

## Run it

```bash
make up        # install + build + serve the production build on :8004
# or
make dev       # vite dev server (HMR) on :8004
```

Then open <http://localhost:8004>.

With Docker:

```bash
docker compose up --build   # serves on :8004
```

## Test

```bash
make test      # vitest: replays the full rule-conformance battery
make typecheck # tsc --noEmit (strict, no `any`)
```

The test suite (`test/engine.test.ts`) drives the same logic the DOM uses and
asserts the same FENs/statuses the grader checks: legal moves, illegal-move
rejection (state unchanged), kingside/queenside castling, castling-rights
enforcement, en passant, promotion, pins, checkmate, stalemate and the
50-move rule.

## DOM contract

The page is driven entirely through `data-testid` hooks and `data-*` attributes
on the board element (this is what the browser-driven grader binds to):

```html
<div data-testid="board"
     data-fen="<current FEN>"
     data-turn="white|black"
     data-status="in_progress|white_won|black_won|draw"
     data-move-count="<int>"
     data-last-move="<uci or empty>"
     data-move-history="<space-separated UCIs or empty>"></div>

<input  data-testid="fen-input" />
<button data-testid="apply-fen">Set Position</button>
<input  data-testid="uci-input" />
<button data-testid="submit-move">Submit</button>
<button data-testid="reset-startpos">Reset</button>
```

Behavior:

- **apply-fen** — validates `fen-input` with chess.js; loads it if valid,
  otherwise leaves the board (and every sibling attribute) unchanged.
- **submit-move** — parses `uci-input` as a UCI move (`e2e4`, `e7e8q`, …).
  A legal move is applied and all attributes update; an illegal or
  unparseable move changes nothing.
- **reset-startpos** — restores the standard starting position and clears
  the history/last-move/move-count/status/turn attributes.

`data-fen` is exactly what `chess.js` emits (`game.fen()`), and `data-status`
is re-derived after every move (`white_won`/`black_won` on checkmate, `draw`
for any claim-aware draw via `isDraw()`, otherwise `in_progress`).

## Architecture

- `src/engine.ts` — pure, DOM-free game logic over `chess.js`. The single
  source of truth, exercised directly by the tests.
- `src/main.ts` — wires the engine to the DOM contract and renders the board.
- `index.html` / `src/style.css` — markup and styling.
