-- 小红书采集平台数据库 Schema

CREATE TABLE IF NOT EXISTS auth_session (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cookie_data TEXT NOT NULL,
  nickname TEXT,
  avatar_url TEXT,
  status TEXT DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  keyword TEXT NOT NULL,
  task_type TEXT DEFAULT 'manual',
  schedule_cron TEXT,
  status TEXT DEFAULT 'pending',
  filters_json TEXT,
  collected_count INTEGER DEFAULT 0,
  error_message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER,
  xhs_note_id TEXT,
  title TEXT,
  content TEXT,
  author_name TEXT,
  author_id TEXT,
  author_avatar TEXT,
  cover_url TEXT,
  note_url TEXT,
  note_type TEXT DEFAULT 'normal',
  like_count INTEGER DEFAULT 0,
  collect_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  share_count INTEGER DEFAULT 0,
  publish_time TEXT,
  collected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  tags TEXT,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_notes_task_id ON notes(task_id);
CREATE INDEX IF NOT EXISTS idx_notes_xhs_id ON notes(xhs_note_id);
CREATE INDEX IF NOT EXISTS idx_notes_like ON notes(like_count);
CREATE INDEX IF NOT EXISTS idx_notes_publish ON notes(publish_time);

CREATE TABLE IF NOT EXISTS rewrites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  note_id INTEGER,
  source_content TEXT,
  rewritten_content TEXT,
  style TEXT,
  model TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS scheduled_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  keyword TEXT NOT NULL,
  cron_expression TEXT NOT NULL,
  filters_json TEXT,
  is_active INTEGER DEFAULT 1,
  last_run_at DATETIME,
  next_run_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
