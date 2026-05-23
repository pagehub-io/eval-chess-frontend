.PHONY: up test install build down

install:
	npm install

up:
	-docker-compose down 2>/dev/null || true
	docker-compose up -d --build
	sleep 3
	@# Set up port forwarding inside pagehub-browser container (localhost:8004 -> eval-chess-frontend:8004)
	-docker exec -d pagehub-browser-pagehub-browser-1 python3 -c "import socket,threading;f=lambda s,d:exec('while 1:\\n try:\\n  x=s.recv(4096)\\n  if not x:break\\n  d.sendall(x)\\n except:break') or s.close() or d.close();h=lambda c:(lambda v:(threading.Thread(target=f,args=(c,v)).start(),threading.Thread(target=f,args=(v,c)).start()))(socket.create_connection(('eval-chess-frontend',8004)));s=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(('0.0.0.0',8004));s.listen(5);exec('while 1:c,_=s.accept();threading.Thread(target=h,args=(c,)).start()')" 2>/dev/null || true
	sleep 1

down:
	docker-compose down

test: install
	npm run test

build: install
	npm run build
