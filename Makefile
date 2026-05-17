.PHONY: up test install build clean

up:
	@if [ ! -d node_modules ]; then npm install; fi
	npm run build
	node server.js

test:
	@if [ ! -d node_modules ]; then npm install; fi
	npm test

install:
	npm install

build:
	@if [ ! -d node_modules ]; then npm install; fi
	npm run build

clean:
	rm -rf node_modules dist
