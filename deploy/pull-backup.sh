#!/usr/bin/env bash
# Runs on the owner's Mac (daily, through launchd: install-mac-backup.sh): keeps copies of the chat database off
# the server. Uses its own key, which can only read the newest backup.
#   pull-backup.sh <user@host> <key> [folder] [copies to keep]
set -euo pipefail
HOST="${1:?user@host}"
KEY="${2:?ssh key}"
DIR="${3:-$HOME/Backups/familychatui}"
KEEP="${4:-30}"

umask 077
mkdir -p "$DIR"
tmp="$(mktemp -d "$DIR/.pull.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT

ssh -T -i "$KEY" -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=20 -o ServerAliveInterval=15 "$HOST" >"$tmp/stream"
name="$(head -n 1 "$tmp/stream")"
[[ "$name" =~ ^familychatui-[0-9]{8}-[0-9]{4}\.sqlite\.gz$ ]] || { printf 'Unexpected answer from the server\n' >&2; exit 1; }
tail -n +2 "$tmp/stream" >"$tmp/$name"
gunzip -c "$tmp/$name" >"$tmp/check.sqlite"
[[ "$(sqlite3 "$tmp/check.sqlite" 'PRAGMA integrity_check')" == ok ]] || { printf 'The copy is damaged\n' >&2; exit 1; }
mv "$tmp/$name" "$DIR/$name"

find "$DIR" -maxdepth 1 -name 'familychatui-*.sqlite.gz' | sort -r | tail -n "+$((KEEP + 1))" | while IFS= read -r old; do rm -- "$old"; done
printf '%s saved %s\n' "$(date '+%F %T')" "$DIR/$name"
