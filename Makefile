.PHONY: up test install build clean

up: install
	npm run dev

test:
	@echo "No tests defined yet"
	@exit 0

install:
	npm install

build:
	npm run build

clean:
	rm -rf node_modules dist
