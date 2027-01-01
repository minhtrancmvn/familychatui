#!/usr/bin/env bash
# Sets up the daily off-server copy on a Mac: installs pull-backup.sh and a launchd job (10:00, or when the Mac
# next wakes). Run it again to update. To stop: launchctl bootout gui/$(id -u)/familychatui-backup
#   install-mac-backup.sh <user@host> <key>
set -euo pipefail
HOST="${1:?user@host}"
KEY="${2:?ssh key}"
BIN="$HOME/Library/Application Support/familychatui/pull-backup.sh"
PLIST="$HOME/Library/LaunchAgents/familychatui-backup.plist"
LOG="$HOME/Library/Logs/familychatui-backup.log"

mkdir -p "$(dirname "$BIN")" "$(dirname "$PLIST")"
install -m 700 "$(cd "$(dirname "$0")" && pwd)/pull-backup.sh" "$BIN"
cat >"$PLIST" <<XML
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>familychatui-backup</string>
  <key>ProgramArguments</key><array><string>$BIN</string><string>$HOST</string><string>$KEY</string></array>
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>10</integer><key>Minute</key><integer>0</integer></dict>
  <key>StandardOutPath</key><string>$LOG</string>
  <key>StandardErrorPath</key><string>$LOG</string>
</dict></plist>
XML
plutil -lint "$PLIST"
launchctl bootout "gui/$(id -u)/familychatui-backup" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
launchctl kickstart "gui/$(id -u)/familychatui-backup"
printf 'Installed. Log: %s\n' "$LOG"
