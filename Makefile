.PHONY: install build up dev preview test clean docker-up docker-down

install:
	npm install

build: install
	npm run build

dev: install
	npm run dev

preview: build
	npm run preview

up: build
	npm run preview

test: install
	npm test

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down

clean:
	rm -rf node_modules dist
