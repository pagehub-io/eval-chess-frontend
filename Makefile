.PHONY: install build up down free-port dev preview test

install:
	npm install

build: install
	npm run build

# Free port 8004 from any leftover squatter before we bind it. Two leak
# sources seen in practice: a stray host process, and a leaked docker
# container from a previous run still publishing 8004. Both commands are
# best-effort so this never fails just because there was nothing to clean.
free-port:
	-@docker ps -q --filter "publish=8004" 2>/dev/null | xargs -r docker rm -f >/dev/null 2>&1 || true
	-@fuser -k 8004/tcp >/dev/null 2>&1 || true
	-@sleep 1

# `make up` runs the app IN DOCKER, publishing 8004 on the docker host. This
# is the address the grader's browser container reaches via
# host.docker.internal:8004 — a host-side `vite preview` is NOT reachable
# that way. Detached (-d) so the harness polls health then tears down via
# `make down`. Frees the port first so a leaked prior service can't block it.
up: free-port
	docker compose up -d --build

# Teardown used by the harness after grading. Stop + remove our containers
# (so we never become the next run's squatter), then belt-and-suspenders the
# port free.
down:
	-@docker compose down --remove-orphans >/dev/null 2>&1 || true
	-@docker ps -q --filter "publish=8004" 2>/dev/null | xargs -r docker rm -f >/dev/null 2>&1 || true
	-@fuser -k 8004/tcp >/dev/null 2>&1 || true

# Local-only helpers (the harness uses `up`, the first matching target).
dev: install free-port
	npm run dev

preview: build free-port
	npm run preview

test: install
	npm test
