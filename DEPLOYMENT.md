# Deployment Notes

## Running for Eval

The app is configured to run on port 8004 as required by the eval.

### Quick Start
```bash
make up
```

This will:
1. Install dependencies via `npm install`
2. Start the Vite dev server on `http://localhost:8004`

### Docker
```bash
docker-compose up
```

The app will be available at `http://localhost:8004`.

### Eval Environment Variables
The eval expects:
- `eval-chess-frontend_url`: `http://localhost:8004`
- `pagehub-browser_url`: `http://localhost:4010`

### Verification
Check the server is running:
```bash
curl http://localhost:8004
```

All required `data-testid` attributes should be present:
- `fen-input`, `apply-fen`
- `uci-input`, `submit-move`
- `reset-startpos`
- `board` (with data-fen, data-turn, data-status, data-move-count, data-last-move, data-move-history)
