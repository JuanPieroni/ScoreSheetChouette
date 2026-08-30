/** Consultas de la tabla `sessions`. Unica capa que escribe SQL. */

import { getDatabase, rowToSession } from './database';

function nullIfEmpty(value) {
  const text = value === null || value === undefined ? '' : String(value).trim();
  return text === '' ? null : text;
}

function toMinutes(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : null;
}

export async function listSessions() {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT * FROM sessions ORDER BY date ASC, id ASC');
  return rows.map(rowToSession);
}

export async function getSession(id) {
  const db = await getDatabase();
  const row = await db.getFirstAsync('SELECT * FROM sessions WHERE id = ?', [Number(id)]);
  return row ? rowToSession(row) : null;
}

export async function createSession(session) {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO sessions (date, points, stakes, duration_min, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      session.date,
      Number(session.points),
      nullIfEmpty(session.stakes),
      toMinutes(session.durationMin),
      nullIfEmpty(session.notes),
      new Date().toISOString(),
    ]
  );
  return result.lastInsertRowId;
}

export async function updateSession(id, session) {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE sessions
        SET date = ?, points = ?, stakes = ?, duration_min = ?, notes = ?
      WHERE id = ?`,
    [
      session.date,
      Number(session.points),
      nullIfEmpty(session.stakes),
      toMinutes(session.durationMin),
      nullIfEmpty(session.notes),
      Number(id),
    ]
  );
}

export async function deleteSession(id) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM sessions WHERE id = ?', [Number(id)]);
}

export async function deleteAllSessions() {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM sessions');
}

/**
 * Inserta en lote salteando duplicados.
 * Una sesion se considera duplicada si coincide fecha + puntos + duracion,
 * asi reimportar el mismo CSV no ensucia el historial.
 */
export async function bulkInsertSessions(sessions) {
  const db = await getDatabase();
  let added = 0;
  let skipped = 0;

  await db.withTransactionAsync(async () => {
    for (const session of sessions) {
      const duration = toMinutes(session.durationMin);
      const existing = await db.getFirstAsync(
        `SELECT id FROM sessions
          WHERE date = ? AND points = ? AND IFNULL(duration_min, -1) = ?`,
        [session.date, Number(session.points), duration ?? -1]
      );

      if (existing) {
        skipped += 1;
        continue;
      }

      await db.runAsync(
        `INSERT INTO sessions (date, points, stakes, duration_min, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          session.date,
          Number(session.points),
          nullIfEmpty(session.stakes),
          duration,
          nullIfEmpty(session.notes),
          new Date().toISOString(),
        ]
      );
      added += 1;
    }
  });

  return { added, skipped };
}
