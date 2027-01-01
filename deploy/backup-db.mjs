// Nightly copy of the chat database (familychatui-backup.timer, as the app's own user).
//   node backup-db.mjs <database> <backup folder> [copies to keep]
// VACUUM INTO makes a consistent copy while the app keeps writing. The copy is checked before older ones go.
import { createReadStream, createWriteStream, mkdirSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

const [source, folder, keepArg = "14"] = process.argv.slice(2);
if (!source || !folder) throw new Error("usage: backup-db.mjs <database> <backup folder> [copies to keep]");
const keep = Number(keepArg);
if (!Number.isInteger(keep) || keep < 1) throw new Error("copies to keep must be 1 or more");
statSync(source); // a wrong path must fail, not back up an empty new database

// Readable by the owner and the group (the admin user, for the off-server copy) only.
process.umask(0o027);
mkdirSync(folder, { recursive: true });
const stamp = new Date().toISOString().slice(0, 16).replace(/[-:]/g, "").replace("T", "-");
const plain = path.join(folder, `.copy-${process.pid}.sqlite`);
const packed = `${plain}.gz`;
const target = path.join(folder, `familychatui-${stamp}.sqlite.gz`);

try {
  const db = new DatabaseSync(source);
  db.exec("PRAGMA busy_timeout = 30000");
  db.prepare("VACUUM INTO ?").run(plain);
  db.close();

  const copy = new DatabaseSync(plain, { readOnly: true });
  const { integrity_check: check } = copy.prepare("PRAGMA integrity_check").get();
  const { chats, messages } = copy.prepare("SELECT (SELECT COUNT(*) FROM chats) AS chats, (SELECT COUNT(*) FROM messages) AS messages").get();
  copy.close();
  if (check !== "ok") throw new Error(`the copy is damaged: ${check}`);

  await pipeline(createReadStream(plain), createGzip(), createWriteStream(packed));
  renameSync(packed, target);
  const old = readdirSync(folder).filter((f) => /^familychatui-\d{8}-\d{4}\.sqlite\.gz$/.test(f)).sort().slice(0, -keep);
  for (const name of old) rmSync(path.join(folder, name));
  console.log(`Backed up ${chats} chats, ${messages} messages to ${target} (${Math.round(statSync(target).size / 1024)} KB); removed ${old.length} old`);
} finally {
  rmSync(plain, { force: true });
  rmSync(packed, { force: true });
}
