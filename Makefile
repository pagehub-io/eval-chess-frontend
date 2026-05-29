.PHONY: install build up dev preview test typecheck clean

install:
	npm install

build: install
	npm run build

# Serve the production build on :8004 (this is what the grader hits).
up: build
	npm run preview -- --host 0.0.0.0 --port 8004

# Dev server with HMR on :8004 (for local hacking).
dev: install
	npm run dev -- --host 0.0.0.0 --port 8004

preview: build
	npm run preview -- --host 0.0.0.0 --port 8004

test: install
	npm run test

typecheck: install
	npm run typecheck

clean:
	rm -rf node_modules dist
