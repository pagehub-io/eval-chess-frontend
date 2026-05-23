.PHONY: up down test install build dev

install:
	npm install

dev:
	npm run dev

build:
	npm run build

up:
	docker compose up --build -d
	@echo "Waiting for service to be ready..."
	@until curl -s http://localhost:8004 > /dev/null 2>&1; do sleep 1; done
	@echo "Service is ready on port 8004"

down:
	docker compose down

test:
	npm test
