#!/bin/sh
# MCP local de AdSense de storiesbehindsongs.com (solo lectura, AdSense
# Management API v2).
#
# No usa service accounts: la API de AdSense no las soporta. Lee el `.env` del
# repo (ADSENSE_OAUTH_CLIENT_ID / SECRET / REFRESH_TOKEN_PATH / ACCOUNT_ID /
# SITE_DOMAIN) y habla JSON-RPC 2.0 por stdio con Node.
#
# Uso: scripts/adsense-mcp.sh
set -eu

DIR="$(cd "$(dirname "$0")" && pwd)"
exec node "$DIR/adsense-mcp.mjs" "$@"
