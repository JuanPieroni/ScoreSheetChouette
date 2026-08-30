/**
 * Serializacion / parseo de CSV para el respaldo.
 * Formato: fecha,puntos,stakes,duracion_min,notas
 */

import { isValidISODate } from './format';

export const CSV_HEADERS = ['fecha', 'puntos', 'stakes', 'duracion_min', 'notas'];

function escapeCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function sessionsToCsv(sessions) {
  const lines = [CSV_HEADERS.join(',')];
  for (const session of sessions) {
    lines.push(
      [
        session.date,
        session.points,
        escapeCell(session.stakes),
        session.durationMin ?? '',
        escapeCell(session.notes),
      ].join(',')
    );
  }
  return lines.join('\n');
}

/** Parser de CSV que respeta comillas dobles y saltos de linea dentro de celdas. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  const pushCell = () => {
    row.push(cell);
    cell = '';
  };
  const pushRow = () => {
    pushCell();
    if (row.some((value) => value.trim() !== '')) rows.push(row);
    row = [];
  };

  const clean = String(text || '').replace(/^\uFEFF/, ''); // saca BOM de Excel

  for (let i = 0; i < clean.length; i += 1) {
    const char = clean[i];

    if (inQuotes) {
      if (char === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
      continue;
    }

    if (char === '"') inQuotes = true;
    else if (char === ',' || char === ';') pushCell();
    else if (char === '\n') pushRow();
    else if (char === '\r') continue;
    else cell += char;
  }
  if (cell !== '' || row.length) pushRow();

  return rows;
}

function normalizeHeader(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/** Acepta coma o punto como separador decimal y el signo adelante. */
function parsePoints(value) {
  const text = String(value || '').trim().replace(/\s/g, '').replace(',', '.');
  if (!text) return null;
  const num = Number(text);
  return Number.isFinite(num) ? num : null;
}

function parseMinutes(value) {
  const text = String(value || '').trim();
  if (!text) return null;
  const num = Math.round(Number(text.replace(',', '.')));
  return Number.isFinite(num) && num > 0 ? num : null;
}

/**
 * Convierte el CSV en sesiones validas.
 * Devuelve { sessions, invalidRows } — las filas con fecha o puntos invalidos
 * se descartan y se cuentan para poder avisarle al usuario.
 */
export function csvToSessions(text) {
  const rows = parseCsv(text);
  if (!rows.length) return { sessions: [], invalidRows: 0 };

  const headerRow = rows[0].map(normalizeHeader);
  const hasHeader = headerRow.includes('fecha') || headerRow.includes('date');

  const indexOf = (...names) => {
    for (const name of names) {
      const index = headerRow.indexOf(name);
      if (index !== -1) return index;
    }
    return -1;
  };

  // Sin encabezado se asume el orden por defecto de las columnas.
  const cols = hasHeader
    ? {
        date: indexOf('fecha', 'date'),
        points: indexOf('puntos', 'points'),
        stakes: indexOf('stakes', 'nivel'),
        duration: indexOf('duracion_min', 'duracion', 'duration', 'minutos'),
        notes: indexOf('notas', 'notes'),
      }
    : { date: 0, points: 1, stakes: 2, duration: 3, notes: 4 };

  const sessions = [];
  let invalidRows = 0;

  for (const row of rows.slice(hasHeader ? 1 : 0)) {
    const date = String(row[cols.date] || '').trim();
    const points = parsePoints(row[cols.points]);

    if (!isValidISODate(date) || points === null) {
      invalidRows += 1;
      continue;
    }

    const stakes = cols.stakes >= 0 ? String(row[cols.stakes] || '').trim() : '';
    const notes = cols.notes >= 0 ? String(row[cols.notes] || '').trim() : '';

    sessions.push({
      date,
      points,
      stakes: stakes || null,
      durationMin: cols.duration >= 0 ? parseMinutes(row[cols.duration]) : null,
      notes: notes || null,
    });
  }

  return { sessions, invalidRows };
}
