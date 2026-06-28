import Database from "better-sqlite3";
import { ensureDataDirs, DB_PATH } from "./paths";

let db: Database.Database | null = null;

function initSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS songs (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL UNIQUE,
      title TEXT,
      artist TEXT,
      album TEXT,
      release_date TEXT,
      duration INTEGER,
      genres TEXT,
      popularity INTEGER,
      spotify_id TEXT,
      album_cover_path TEXT,
      artist_image_path TEXT,
      artist_id TEXT,
      album_id TEXT,
      youtube_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_songs_artist ON songs(artist);
    CREATE INDEX IF NOT EXISTS idx_songs_album ON songs(album);
    CREATE INDEX IF NOT EXISTS idx_songs_created_at ON songs(created_at);
  `);
}

export function getDb(): Database.Database {
  if (!db) {
    ensureDataDirs();
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    initSchema(db);
  }
  return db;
}
