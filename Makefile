.PHONY: install dev up down build preview test typecheck clean logs

install:
	npm install

dev: install
	npm run dev

build: install
	npm run build

preview: build
	npm run preview

up:
	docker compose up --build -d

down:
	docker compose down

logs:
	docker compose logs -f

test: install
	npm run test

typecheck: install
	npm run typecheck

clean:
	rm -rf node_modules dist .vite
