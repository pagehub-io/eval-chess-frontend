.PHONY: up test build

up:
	npm install
	npm run build
	docker compose down 2>/dev/null || true
	docker compose up -d
	@if [ -f /tmp/chess-host-server.pid ]; then kill $$(cat /tmp/chess-host-server.pid) 2>/dev/null || true; rm -f /tmp/chess-host-server.pid; fi
	@nohup python3 -m http.server --directory dist 8004 > /dev/null 2>&1 & echo $$! > /tmp/chess-host-server.pid
	@until curl -sf http://localhost:8004/ > /dev/null 2>&1; do sleep 0.2; done

test:
	npm install && npm test

build:
	npm install && npm run build
