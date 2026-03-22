import type { Client } from '@libsql/client'

let initialized = false

export const initSchema = async (client: Client) => {
  if (initialized) return
  initialized = true

  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS login_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      session_token TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      slug TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      template_type TEXT NOT NULL DEFAULT 'generic',
      orientation TEXT NOT NULL DEFAULT 'portrait',
      title TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      published_at INTEGER
    );`,
    `CREATE UNIQUE INDEX IF NOT EXISTS cards_slug_idx ON cards (slug);`,
    `CREATE TABLE IF NOT EXISTS card_assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      card_id INTEGER NOT NULL,
      asset_type TEXT NOT NULL,
      asset_key TEXT NOT NULL,
      position_x REAL NOT NULL DEFAULT 0,
      position_y REAL NOT NULL DEFAULT 0,
      scale REAL NOT NULL DEFAULT 1,
      rotation REAL NOT NULL DEFAULT 0,
      layer INTEGER NOT NULL DEFAULT 0
    );`,
    `CREATE TABLE IF NOT EXISTS game_configs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      card_id INTEGER NOT NULL,
      answer TEXT NOT NULL,
      hint_1 TEXT NOT NULL DEFAULT '',
      hint_2 TEXT NOT NULL DEFAULT '',
      success_title TEXT NOT NULL DEFAULT 'You got it!',
      success_message TEXT NOT NULL DEFAULT 'Surprise!'
    );`,
    `CREATE TABLE IF NOT EXISTS uploads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      card_id INTEGER NOT NULL,
      blob_url TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );`
  ]

  for (const statement of statements) {
    await client.execute(statement)
  }
}
