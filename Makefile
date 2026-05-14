SHELL := /bin/bash

PORT ?= 8004

.PHONY: install build up down test dev clean

node_modules:
	npm install

install: node_modules

dist/index.html: node_modules $(shell find src -type f 2>/dev/null) index.html tsconfig.json vite.config.ts package.json
	npm run build

build: dist/index.html

up: build
	npx vite preview --host 0.0.0.0 --port $(PORT) --strictPort

dev: node_modules
	npx vite --host 0.0.0.0 --port $(PORT) --strictPort

down:
	@true

test: node_modules
	npm test

clean:
	rm -rf dist node_modules
