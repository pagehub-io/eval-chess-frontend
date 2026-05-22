.PHONY: up test build

up:
	npm ci --ignore-scripts || npm install
	npm run build
	node server.cjs

test:
	npm ci --ignore-scripts || npm install
	npm run test

build:
	npm ci --ignore-scripts || npm install
	npm run build
