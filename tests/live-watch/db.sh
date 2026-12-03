#!/usr/bin/env bash
# Run one SQL query on the MyBibleGem Supabase project ONLY (zosmfpridatotdrvbqrx).
# Usage: SUPA_HANDLE=custom-cred:<uuid>@api.supabase.com tests/live-watch/db.sh "select 1"
# The access token is injected by the credential proxy; it is never printed or stored here.
set -euo pipefail
: "${SUPA_HANDLE:?set SUPA_HANDLE to the api.supabase.com credential handle}"
SQL="${1:?pass the SQL as the first argument}"
BODY=$(python3 -c 'import json,sys;print(json.dumps({"query":sys.argv[1]}))' "$SQL")
pplx credentials run "$SUPA_HANDLE" -- curl -sS -w '\nHTTP %{http_code}\n' -X POST \
  "https://api.supabase.com/v1/projects/zosmfpridatotdrvbqrx/database/query" \
  -H "Content-Type: application/json" --data "$BODY"
