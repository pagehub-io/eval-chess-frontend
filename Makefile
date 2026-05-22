.PHONY: up test install build

install:
	npm install

build: install
	npm run build

up: install
	npm run dev

test: install
	npm run test
