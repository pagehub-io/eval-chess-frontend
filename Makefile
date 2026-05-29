.PHONY: install build up down dev test typecheck clean

# Install dependencies (idempotent; uses lockfile when present).
install:
	npm install

# Production build into dist/.
build: install
	npm run build

# Serve the app on :8004 for the grader.
#
# IMPORTANT: we serve via a *published Docker port*, not a bare host process.
# The grader's pagehub-browser/pagehub-evals run in their own containers and
# reach the SUT at host.docker.internal:8004. In this docker topology a
# container's published port is reachable there, but a host process bound to
# 0.0.0.0 is NOT — a `vite preview` host server returned navigate-502 /
# testid-404 to the grader.
#
# The npm build runs INSIDE the image (see Dockerfile), so `make up` needs only
# `make` + `docker` on PATH — never a host Node/nvm install (which a non-login
# subprocess may not see). Detached (-d) so `make up` returns; the runner then
# polls localhost:8004/health and tears down with `make down`.
up:
	docker compose up -d --build --remove-orphans

# Teardown target the runner invokes after grading.
down:
	docker compose down --remove-orphans

# Hot-reloading dev server on :8004 (convenience; not used by the grader).
dev: install
	npm run dev

# Run unit tests (the rule-conformance battery in src/chess-app.test.ts).
test: install
	npm run test

# Strict TypeScript typecheck (no emit).
typecheck: install
	npm run typecheck

clean:
	-docker compose down --remove-orphans 2>/dev/null
	rm -rf dist node_modules
