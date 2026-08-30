/**
 * Estado global de sesiones.
 * Las sesiones se leen una vez de SQLite y se mantienen en memoria: el volumen
 * es chico (cientos/miles de filas) y asi las metricas y el grafico se
 * recalculan al instante sin ir a la base en cada render.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import * as repo from '../db/sessionsRepo';

const SessionsContext = createContext(null);

export function SessionsProvider({ children }) {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const rows = await repo.listSessions();
      setSessions(rows);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addSession = useCallback(
    async (input) => {
      const id = await repo.createSession(input);
      await refresh();
      return id;
    },
    [refresh]
  );

  const editSession = useCallback(
    async (id, input) => {
      await repo.updateSession(id, input);
      await refresh();
    },
    [refresh]
  );

  const removeSession = useCallback(
    async (id) => {
      await repo.deleteSession(id);
      await refresh();
    },
    [refresh]
  );

  const removeAllSessions = useCallback(async () => {
    await repo.deleteAllSessions();
    await refresh();
  }, [refresh]);

  const importSessions = useCallback(
    async (rows) => {
      const result = await repo.bulkInsertSessions(rows);
      await refresh();
      return result;
    },
    [refresh]
  );

  const value = useMemo(
    () => ({
      sessions,
      isLoading,
      error,
      refresh,
      addSession,
      editSession,
      removeSession,
      removeAllSessions,
      importSessions,
    }),
    [
      sessions,
      isLoading,
      error,
      refresh,
      addSession,
      editSession,
      removeSession,
      removeAllSessions,
      importSessions,
    ]
  );

  return <SessionsContext.Provider value={value}>{children}</SessionsContext.Provider>;
}

export function useSessions() {
  const context = useContext(SessionsContext);
  if (!context) {
    throw new Error('useSessions debe usarse dentro de <SessionsProvider>');
  }
  return context;
}
