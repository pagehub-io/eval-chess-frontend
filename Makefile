.PHONY: up down test install build

up:
	docker compose up --build -d

down:
	docker compose down

test:
	npm test

install:
	npm install

build:
	npm run build
