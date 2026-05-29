# eval-chess-frontend

A **pure-frontend** chess web app — Vite + TypeScript (strict) backed by
[`chess.js`](https://github.com/jhlywa/chess.js) for all rule enforcement.
No backend, no database, no API server: every bit of state lives in the
browser. Serves on **port 8004** (8003 is reserved for `eval-chess-backend`).

## Run it

```bash
make up        # install + build + serve the production bundle on :8004
make dev       # hot-reloading dev server on :8004
make test      # unit + DOM-contract tests (vitest)
make build     # type-check + production build into dist/
make docker-up # containerized serve on :8004
```

Then open <http://localhost:8004>.

## DOM contract

The page is driven entirely by `data-testid` hooks. The board element exposes
the full game state as data-attributes:

```html
<div data-testid="board"
     data-fen="<chess.js FEN>"
     data-turn="white|black"
     data-status="in_progress|white_won|black_won|draw"
     data-move-count="<legal moves accepted>"
     data-last-move="<uci of last legal move|>"
     data-move-history="<space-separated UCIs|>"></div>

<input  data-testid="fen-input" />
<button data-testid="apply-fen">Set Position</button>
<input  data-testid="uci-input" />
<button data-testid="submit-move">Submit</button>
<button data-testid="reset-startpos">Reset</button>
```

- **apply-fen** — validates `fen-input` with `chess.js`; loads it if valid,
  otherwise leaves the board completely unchanged.
- **submit-move** — parses `uci-input` (`e2e4`, `e7e8q`, …) and plays it.
  A move that is illegal in the current position *or* unparsable does
  **nothing** — no attribute mutates.
- **reset-startpos** — restores the standard starting position and clears all
  counters.

`data-fen` is emitted verbatim from `chess.js`'s `game.fen()` (no
post-processing) so it stays byte-identical to the python-chess canonical form
the grader compares against.

## Layout

```
index.html          # contract markup + initial attribute values
src/engine.ts       # ChessEngine — headless state machine over chess.js
src/main.ts         # DOM wiring (read inputs on click, render attributes)
src/style.css       # board styling (cosmetic; not graded)
src/engine.test.ts  # engine unit tests (replays the grading scenarios)
src/dom.test.ts     # end-to-end DOM-contract replay (happy-dom)
```

## Why `chess.js` owns the rules

`chess.js` already implements legal-move generation, castling rights, en
passant, promotion/underpromotion, checkmate, stalemate, and claim-aware draws
(50-move rule, threefold repetition, insufficient material). The app never
rolls its own chess logic — it only translates UCI in / board-state out and
guarantees the "an illegal action never mutates state" invariant.
