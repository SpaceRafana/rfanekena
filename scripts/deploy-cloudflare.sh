#!/usr/bin/env bash
# Envoie public/ dans Workers KV puis publie le worker. Besoin de CLOUDFLARE_API_TOKEN.
set -e
ACC=5123452e995df427f7c148b4f937d466; NS=84e50793e59142b39a601600daf879c6
API=https://api.cloudflare.com/client/v4/accounts/$ACC/storage/kv/namespaces/$NS
cd "$(dirname "$0")/.."
find public -type f ! -path 'public/__grok/*' ! -name '.assetsignore' | while read f; do
  key=${f#public/}
  code=$(curl -s -o /tmp/kvput.json -w '%{http_code}' -X PUT "$API/values/$(python3 -c 'import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1],safe=""))' "$key")" -H 'Content-Type: application/octet-stream' --data-binary @"$f")
  echo "$code $key"; [ "$code" = 200 ] || { cat /tmp/kvput.json; exit 1; }
done
CLOUDFLARE_ACCOUNT_ID=$ACC npx -y wrangler@latest deploy
