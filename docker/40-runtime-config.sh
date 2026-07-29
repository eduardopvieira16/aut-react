#!/bin/sh
set -eu

AUTH_MODE="${AUTH_MODE:-api}"
API_BASE_URL="${API_BASE_URL:-/api}"
ENABLE_DEVTOOLS_DETERRENT="${ENABLE_DEVTOOLS_DETERRENT:-false}"

if [ "$AUTH_MODE" != "api" ]; then
  echo "ERROR: AUTH_MODE deve ser 'api' no container de produção." >&2
  exit 1
fi

case "$ENABLE_DEVTOOLS_DETERRENT" in
  true|false) ;;
  *)
    echo "ERROR: ENABLE_DEVTOOLS_DETERRENT deve ser 'true' ou 'false'." >&2
    exit 1
    ;;
esac

json_escape() {
  printf '%s' "$1" \
    | tr -d '\r\n' \
    | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g'
}

mkdir -p \
  /tmp/nginx/client_temp \
  /tmp/nginx/proxy_temp \
  /tmp/nginx/fastcgi_temp \
  /tmp/nginx/uwsgi_temp \
  /tmp/nginx/scgi_temp

chown -R nginx:nginx /tmp/nginx

cat > /tmp/runtime-config.js <<EOF_CONFIG
window.__APP_CONFIG__ = Object.freeze({
  AUTH_MODE: "$(json_escape "$AUTH_MODE")",
  API_BASE_URL: "$(json_escape "$API_BASE_URL")",
  ENABLE_DEVTOOLS_DETERRENT: "$(json_escape "$ENABLE_DEVTOOLS_DETERRENT")"
});
EOF_CONFIG

chmod 0444 /tmp/runtime-config.js
