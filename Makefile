.PHONY: up test

up:
	docker compose up --build -d

test:
	npm test
