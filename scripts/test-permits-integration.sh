#!/usr/bin/env bash
# Exercise the versioned permit API in a disposable local environment.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
for tool in git uv pg_ctl initdb curl node; do
  command -v "$tool" >/dev/null || { echo "Missing $tool on PATH" >&2; exit 1; }
done
work=$(mktemp -d /tmp/rs-permits.XXXXXXXX)
cleanup() {
  if [[ -n ${api_pid:-} ]]; then
    kill "$api_pid" 2>/dev/null || true
    wait "$api_pid" 2>/dev/null || true
  fi
  if [[ -f "$work/db/postmaster.pid" ]]; then
    pg_ctl -D "$work/db" -m fast stop >/dev/null || return 1
  fi
  rm -rf "$work"
}
trap cleanup EXIT
trap 'exit 130' INT TERM

revision=a4b928ab8d35d860a893b56a5b1dedc58d655a3c
source_repo=${RS_LEGACY_REPO:-$work/source}
if [[ -z ${RS_LEGACY_REPO:-} ]]; then
  git init -q "$source_repo"
  git -C "$source_repo" remote add origin https://github.com/schaeleursli/RoutSurvey_Monile_Web_V01.git
  git -C "$source_repo" config remote.origin.promisor true
  git -C "$source_repo" config remote.origin.partialclonefilter blob:none
  git -C "$source_repo" fetch --depth 1 --filter=blob:none origin "$revision"
fi
git -C "$source_repo" archive "$revision" apps/web/backend/app apps/web/backend/pyproject.toml \
  apps/web/server/package.json apps/web/server/src/domains/permits | tar -x -C "$work"
(
  cd "$work"
  # Match the patch's normalized blank lines in this copy only.
  node -e 'const fs = require("node:fs"), path = "apps/web/backend/app/services/permits_service.py"; fs.writeFileSync(path,fs.readFileSync(path,"utf8").replace(/^[ \t]+$/gm, ""))'
  git apply --unidiff-zero "$root/tests/integration/legacy-permits.patch"
)
uv venv --python 3.12 "$work/venv"
export PATH="$work/venv/bin:$PATH"
uv pip install --python "$work/venv/bin/python" -r "$work/apps/web/backend/pyproject.toml"
initdb -A trust --locale=C -E UTF8 -D "$work/db" >/dev/null
# The socket lives inside the owner-only temporary directory. No TCP listener.
pg_ctl -D "$work/db" -o "-h '' -k $work -p 55469" -l "$work/postgres.log" start
export DEBUG=false
export DATABASE_URL="postgresql+asyncpg://$(id -un)@/postgres?host=$work&port=55469"
export RS_TEST_PERMIT_PORT=$(python -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1])')
(
  cd "$work/apps/web/backend"
  python - <<'PY'
import asyncio
from app.db.models import Base
from app.db.session import engine

# Older models declare identical indexes both inline and in __table_args__.
for table in Base.metadata.tables.values():
    seen = {}
    for index in list(table.indexes):
        if index.name in seen:
            original = seen[index.name]
            assert list(original.columns) == list(index.columns) and original.unique == index.unique
            table.indexes.remove(index)
        else:
            seen[index.name] = index

async def initialize():
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
    await engine.dispose()

asyncio.run(initialize())
PY
  exec python -m uvicorn app.main:app --host 127.0.0.1 --port "$RS_TEST_PERMIT_PORT"
) &
api_pid=$!
curl --retry 20 --retry-connrefused --retry-delay 1 --silent --fail \
  "http://127.0.0.1:$RS_TEST_PERMIT_PORT/openapi.json" >/dev/null
kill -0 "$api_pid"
E2E_MODE=mock node_modules/.bin/playwright test --workers=1 "$@"
