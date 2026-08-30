/**
 * Acceso a SQLite local (expo-sqlite). Todo vive en el telefono:
 * no hay backend ni conexion de red.
 */

import * as SQLite from 'expo-sqlite';

export const DATABASE_NAME = 'moneygame.db';
const DATABASE_VERSION = 1;

let dbPromise = null;

/** Singleton: una sola conexion para toda la app. */
export function getDatabase() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DATABASE_NAME).then(async (db) => {
      await migrate(db);
      return db;
    });
  }
  return dbPromise;
}

async function migrate(db) {
  const row = await db.getFirstAsync('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) return;

  if (currentVersion === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';
      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY NOT NULL,
        date TEXT NOT NULL,
        points REAL NOT NULL,
        stakes TEXT,
        duration_min INTEGER,
        notes TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions (date);
    `);
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

/** Fila de SQLite -> objeto de dominio en camelCase. */
export function rowToSession(row) {
  return {
    id: row.id,
    date: row.date,
    points: row.points,
    stakes: row.stakes,
    durationMin: row.duration_min,
    notes: row.notes,
    createdAt: row.created_at,
  };
}
