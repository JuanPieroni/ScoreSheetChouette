/**
 * Respaldo del historial: exporta a CSV y lo comparte con el sistema
 * (WhatsApp, Drive, mail…), e importa un CSV elegido por el usuario.
 * Sin red: todo pasa por el sistema de archivos del telefono.
 */

import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { csvToSessions, sessionsToCsv } from '../utils/csv';
import { sortSessions } from '../utils/stats';
import { todayISO } from '../utils/format';

function buildFileName() {
  return `money-game-${todayISO()}.csv`;
}

/**
 * Escribe el CSV en cache y abre la hoja de compartir.
 * @returns {Promise<{ shared: boolean, count: number }>}
 */
export async function exportSessionsToCsv(sessions) {
  const ordered = sortSessions(sessions);
  const csv = sessionsToCsv(ordered);

  const file = new File(Paths.cache, buildFileName());
  if (file.exists) file.delete();
  file.create();
  file.write(csv);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    return { shared: false, count: ordered.length, uri: file.uri };
  }

  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/csv',
    dialogTitle: 'Respaldo de sesiones',
    UTI: 'public.comma-separated-values-text',
  });

  return { shared: true, count: ordered.length, uri: file.uri };
}

async function readTextFromUri(uri) {
  try {
    return new File(uri).textSync();
  } catch (error) {
    // Algunos proveedores de Android devuelven URIs que la API nueva no lee
    // directamente; la API legacy sigue funcionando como respaldo.
    const legacy = await import('expo-file-system/legacy');
    return legacy.readAsStringAsync(uri);
  }
}

/**
 * Abre el selector de archivos y devuelve las sesiones parseadas.
 * @returns {Promise<{ canceled: boolean, sessions: Array, invalidRows: number }>}
 */
export async function pickSessionsFromCsv() {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['text/csv', 'text/comma-separated-values', 'application/csv', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets?.length) {
    return { canceled: true, sessions: [], invalidRows: 0 };
  }

  const text = await readTextFromUri(result.assets[0].uri);
  const { sessions, invalidRows } = csvToSessions(text);
  return { canceled: false, sessions, invalidRows };
}
