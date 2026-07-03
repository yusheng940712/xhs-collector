import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));

let db = null;

export function initDB() {
  // 确保 data 目录存在
  const dataDir = join(__dirname, '..', 'data');
  mkdirSync(dataDir, { recursive: true });

  const dbPath = process.env.DB_PATH || join(dataDir, 'xhs_collector.db');
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // 执行 schema
  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
  db.exec(schema);

  console.log('[DB] SQLite initialized at:', dbPath);
  return db;
}

export function getDB() {
  if (!db) {
    return initDB();
  }
  return db;
}

export function closeDB() {
  if (db) {
    db.close();
    db = null;
  }
}
