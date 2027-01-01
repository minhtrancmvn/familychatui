#!/usr/bin/env bash
# Sends the newest database backup to whoever connects. It is the forced command of the off-server backup key
# (see setup-host.sh), so that key can read backups and do nothing else. First line: the file's name.
set -euo pipefail
latest="$(find /var/backups/familychatui -maxdepth 1 -name 'familychatui-*.sqlite.gz' -printf '%f\n' | sort | tail -n 1)"
[[ -n "$latest" ]] || { printf 'No backup yet\n' >&2; exit 1; }
printf '%s\n' "$latest"
exec cat "/var/backups/familychatui/$latest"
