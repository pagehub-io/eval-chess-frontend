.PHONY: up test install

install:
	npm install

up: install
	npx vite --host 0.0.0.0 --port 8004 --strictPort

test: install
	npx vitest run
