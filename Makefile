.PHONY: up test build clean install serve

install:
	npm install

build: install
	npm run build

serve: build
	cd dist && python3 -m http.server 8004

up: serve

test:
	npm test

clean:
	rm -rf node_modules dist
