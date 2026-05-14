.PHONY: install up build preview test docker-up docker-down clean

# Install dependencies (idempotent).
install:
	npm install

# Start the dev server on :8004 (the canonical grader entrypoint).
up: install
	npm run dev -- --host 0.0.0.0 --port 8004

# Production build into ./dist.
build: install
	npm run build

# Serve the production build on :8004 (preview server).
preview: build
	npm run preview -- --host 0.0.0.0 --port 8004 --strictPort

# Run the unit test suite (vitest, headless).
test: install
	npm test

# Bring the dockerized app up on :8004 (foreground).
docker-up:
	docker compose up --build

docker-down:
	docker compose down

clean:
	rm -rf node_modules dist
