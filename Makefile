.PHONY: dev check build test update-data

dev:
	npm run dev

check:
	npm run check

build:
	npm run build

test: check build

update-data:
	npm install @hefty-studios/arena-game-data@latest
	npm run build
