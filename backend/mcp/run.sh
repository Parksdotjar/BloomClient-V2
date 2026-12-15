#!/bin/sh
set -eu
cd /opt/delight-mcp
docker build -t delight-public-mcp:1.0.0 .
docker network create --internal --subnet 172.18.0.0/28 delight-mcp
docker run --detach --name delight-public-mcp --restart unless-stopped --network delight-mcp --read-only --cap-drop ALL --security-opt no-new-privileges --memory 160m --cpus .4 --pids-limit 48 --log-opt max-size=2m --log-opt max-file=2 --ip 172.18.0.2 delight-public-mcp:1.0.0
sleep 2
curl --max-time 5 -sS -o /dev/null -w '%{http_code}' http://172.18.0.2:8080/mcp
