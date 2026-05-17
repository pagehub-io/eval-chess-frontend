.PHONY: up test install clean

up:
	npm install
	npm run dev

test:
	npm test

install:
	npm install

build:
	npm run build

clean:
	rm -rf node_modules dist
