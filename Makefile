# eval-chess-frontend — pure-frontend chess app on :8004
# (8003 is reserved for eval-chess-backend).

.PHONY: install up dev test build preview docker-up docker-down clean

PORT := 8004

# Install deps (idempotent: skips if node_modules already present).
install:
	@test -d node_modules || npm install

# Primary entrypoint: build the app and serve the production bundle on :8004.
up: install build
	npm run preview

# Hot-reloading dev server on :8004 (for local iteration).
dev: install
	npm run dev

# Run unit tests (replays the grading fixture through the engine).
test: install
	npm run test

# Type-check + production build into dist/.
build: install
	npm run build

# Serve an already-built bundle on :8004.
preview:
	npm run preview

# Containerized serve on :8004.
docker-up:
	docker compose up --build

docker-down:
	docker compose down

clean:
	rm -rf node_modules dist
