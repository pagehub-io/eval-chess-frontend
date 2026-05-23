.PHONY: up test install

install:
	npm install

up: install
	npm run dev

test: install
	npm run test
